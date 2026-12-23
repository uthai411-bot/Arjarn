// Checks every Satit-prep file in public/prep/<subject>/ and rebuilds index.json.
//
//   npm run verify:prep                 all subjects
//   npm run verify:prep -- math         one subject
//   npm run verify:prep -- math 7 8     only these set numbers (index.json is not rewritten)
//
// What it checks (any failure exits non-zero):
// - topics.json: unique ids, grade 4–6, at least 3 points and 1 worked example per topic.
// - each set: right id/number/level/time/question count for its subject; unique question ids;
//   every topic and passage reference exists; 4 distinct non-empty options; a valid answer;
//   a worked solution of at least 2 steps; tables are rectangular; figures are plain SVG.
// - answer balance per set: each choice letter is the answer for 10–40% of choice questions,
//   and never 4 or more times in a row.
// - math: every question has `check` (Python) and `value`; Python's result equals `value`;
//   `value` is a number in the correct option and is not the leading number of any other option.
//   Number (fill-in) questions: Python's result equals the answer.
// - no two questions in a subject share the same stem (copy-paste guard).
// - blind review: if content-review/prep/<set>.json exists (answers from a solver that never saw
//   the key), every answer must agree; disagreements are listed for a human to settle.
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { loadPyodide } from "pyodide";

const ROOT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const PREP = join(ROOT, "public", "prep");
const REVIEW = join(ROOT, "content-review", "prep");

export const SPEC = {
  math: { questions: 25, minutes: 60 },
  science: { questions: 50, minutes: 50 },
  english: { questions: 50, minutes: 50 },
  // English Program (EP) track: same subjects, papers entirely in English.
  "ep-math": { questions: 30, minutes: 60 },
  "ep-science": { questions: 40, minutes: 50 },
  "ep-english": { questions: 60, minutes: 75 },
};
/** "ep-math" → "math": the subject kind decides which content rules apply. */
const kindOf = (subject) => subject.replace(/^ep-/, "");
const levelOf = (n) => (n > 200 ? 5 : n > 100 ? 4 : n <= 20 ? 1 : n <= 80 ? 2 : 3);
// Level 4 = "Olympiad stretch" sets (numbers 101+): exam-sized papers with marks that add up to 100.
// Numbers 101–110 build on grade 4, 111–120 on grade 5, 121–130 on grade 6 (131+ reserved).
// `tiers` = the exact mark values the paper must contain (count x marks); they add up to 100.
export const LEVEL4 = {
  math: { questions: 25, minutes: 90, tiers: [[10, 2.5], [10, 4.5], [5, 6]], minNumber: 0.6, minSolution: 4, minHints: 2 },
  science: { questions: 40, minutes: 90, tiers: [[16, 1.25], [16, 2.5], [8, 5]], minNumber: 0, minSolution: 3, minHints: 1 },
  english: { questions: 30, minutes: 90, tiers: [[10, 2], [10, 3], [10, 5]], minNumber: 0, minSolution: 3, minHints: 1 },
};
// Level 5 = "O-NET ป.6 mock" papers (numbers 201+), Thai programme only. They re-use questions already in
// the banks (so they skip the duplicate check) and follow the NIETS paper shape: question count, minutes and
// the marks per question, adding up to 100. Math: items 1-11 choice at 6.5, items 12-15 fill-in at 7.125.
export const LEVEL5 = {
  math: { questions: 15, minutes: 60, tiers: [[11, 6.5], [4, 7.125]], numbers: 4 },
  science: { questions: 20, minutes: 60, tiers: [[20, 5]], numbers: 0 },
  english: { questions: 32, minutes: 60, tiers: [[32, 3.125]], numbers: 0 },
};
const gradeOfL4 = (n) => (n >= 101 && n <= 110 ? 4 : n >= 111 && n <= 120 ? 5 : n >= 121 && n <= 130 ? 6 : null);
const pad = (n) => String(n).padStart(3, "0");

const args = process.argv.slice(2);
const subjects = args[0] && SPEC[args[0]] ? [args[0]] : Object.keys(SPEC);
const only = args.slice(1).map(Number).filter((n) => n >= 1 && n <= 999);

let py = null;
async function python() {
  if (!py) {
    py = await loadPyodide();
    py.runPython("from fractions import Fraction\nimport math");
  }
  return py;
}

/** Numbers that appear in a rich-text string ([[a/b]], "2 3/4", 1,200, 2.5, -3). */
function numbersIn(text) {
  const out = [];
  const s = text.replace(/\[\[(-?\d+) (\d+)\/(\d+)\]\]/g, (_, w, a, b) => ` ${Number(w) + Number(a) / Number(b)} `)
    .replace(/\[\[(-?[\d.]+)\/([\d.]+)\]\]/g, (_, a, b) => ` ${Number(a) / Number(b)} `);
  for (const m of s.matchAll(/-?\d{1,3}(?:,\d{3})+(?:\.\d+)?|-?\d+(?:\.\d+)?(?:\/\d+(?:\.\d+)?)?/g)) {
    const raw = m[0].replace(/,/g, "");
    if (raw.includes("/")) {
      const [a, b] = raw.split("/").map(Number);
      if (b) out.push(a / b);
    } else out.push(Number(raw));
  }
  return out;
}

function parseValue(v) {
  const nums = numbersIn(String(v));
  return nums.length === 1 ? nums[0] : null;
}

const close = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
const norm = (s) => String(s).replace(/\s+/g, " ").trim().toLowerCase();

function checkSvg(svg, where, errs) {
  if (!/^\s*<svg[\s>]/.test(svg)) errs.push(`${where}: figure must start with <svg`);
  if (!/viewBox=/.test(svg)) errs.push(`${where}: figure needs a viewBox`);
  if (/<script|on\w+\s*=|javascript:|href\s*=\s*["']https?:/i.test(svg)) errs.push(`${where}: figure has script or external links`);
}

function checkRich(text, where, errs) {
  if (typeof text !== "string" || !text.trim()) errs.push(`${where}: empty text`);
  else if ((text.match(/\*\*/g) ?? []).length % 2) errs.push(`${where}: unbalanced **`);
  else if (/\[\[(?!-?\d+ \d+\/\d+\]\]|-?[\w.]+\/[\w.]+\]\])/.test(text)) errs.push(`${where}: bad [[fraction]]`);
}

async function verifySubject(subject) {
  const dir = join(PREP, subject);
  const errs = [];
  const warns = [];
  const topicsPath = join(dir, "topics.json");
  if (!existsSync(topicsPath)) {
    console.log(`${subject}: no topics.json yet`);
    return { errs: [`${subject}: missing topics.json`], sets: 0, questions: 0 };
  }
  const topics = JSON.parse(readFileSync(topicsPath, "utf8"));
  const topicIds = new Set();
  for (const t of topics) {
    const w = `${subject}/topics/${t.id}`;
    if (!/^[a-z0-9-]+$/.test(t.id ?? "")) errs.push(`${w}: bad id`);
    if (topicIds.has(t.id)) errs.push(`${w}: duplicate id`);
    topicIds.add(t.id);
    if (t.subject !== subject) errs.push(`${w}: subject mismatch`);
    if (![4, 5, 6].includes(t.grade)) errs.push(`${w}: grade must be 4–6`);
    if (!t.title?.th || !t.title?.en) errs.push(`${w}: needs th and en title`);
    if (!(t.points?.length >= 3)) errs.push(`${w}: needs 3+ points`);
    if (!(t.examples?.length >= 1)) errs.push(`${w}: needs a worked example`);
    for (const [i, ex] of (t.examples ?? []).entries()) {
      checkRich(ex.question, `${w}/example${i + 1}`, errs);
      if (!(ex.steps?.length >= 1)) errs.push(`${w}/example${i + 1}: needs steps`);
    }
    for (const [i, p] of (t.points ?? []).entries()) checkRich(p, `${w}/point${i + 1}`, errs);
  }

  const files = readdirSync(dir).filter((f) => /^set-\d{3}\.json$/.test(f)).sort();
  const index = [];
  const stems = new Map();
  let questions = 0;
  const topicUse = {};

  for (const file of files) {
    const n = Number(file.slice(4, 7));
    const set = JSON.parse(readFileSync(join(dir, file), "utf8"));
    const sid = `${subject}-${pad(n)}`;
    const spec = SPEC[subject];
    index.push({ number: n, level: set.level, ...(set.grade ? { grade: set.grade } : {}), questions: set.questions?.length ?? 0, timeMinutes: set.timeMinutes });
    // Stems from every set count toward the duplicate check, even when only some sets are checked.
    for (const q of n > 200 ? [] : set.questions ?? []) {
      // Questions on a passage belong to that set's own passage, so they're scoped to the set.
      const key = norm(q.stem) + (q.passage ? `|${sid}|${q.passage}` : "") + (q.table ? JSON.stringify(q.table) : "");
      if (stems.has(key) && stems.get(key) !== q.id) errs.push(`${q.id}: same stem as ${stems.get(key)}`);
      stems.set(key, q.id);
      // Math near-duplicates: same topic and the same numbers in the stem = the same problem reworded.
      if (kindOf(subject) === "math") {
        const nums = (q.stem.replace(/,(?=\d{3})/g, "").match(/\[\[[^\]]+\]\]|\d+(\.\d+)?/g) ?? []).sort();
        if (nums.length >= 3) {
          const nk = `#${q.topic}|${nums.join(" ")}`;
          if (stems.has(nk) && stems.get(nk) !== q.id) errs.push(`${q.id}: same topic and numbers as ${stems.get(nk)} — write a different problem`);
          stems.set(nk, q.id);
        }
      }
    }
    if (only.length && !only.includes(n)) continue;

    const e = [];
    if (set.id !== sid) e.push(`${file}: id should be ${sid}`);
    if (set.subject !== subject) e.push(`${file}: subject should be ${subject}`);
    if (set.number !== n) e.push(`${file}: number should be ${n}`);
    if (set.level !== levelOf(n)) e.push(`${file}: level should be ${levelOf(n)} for set ${n}`);
    const l4 = levelOf(n) === 4 ? LEVEL4[kindOf(subject)] : null;
    if (levelOf(n) === 4 && !l4) e.push(`${file}: no level-4 spec for ${subject} yet`);
    const l5 = levelOf(n) === 5 && !subject.startsWith("ep-") ? LEVEL5[subject] : null;
    if (levelOf(n) === 5 && !l5) e.push(`${file}: no O-NET mock spec for ${subject}`);
    const want = l4 ?? l5 ?? spec;
    if (set.timeMinutes !== want.minutes) e.push(`${file}: timeMinutes should be ${want.minutes}`);
    if (set.questions?.length !== want.questions) e.push(`${file}: needs ${want.questions} questions, has ${set.questions?.length}`);
    if (levelOf(n) === 4) {
      if (set.grade !== gradeOfL4(n)) e.push(`${file}: grade should be ${gradeOfL4(n)} for set ${n}`);
      const total = (set.questions ?? []).reduce((a, q) => a + (q.marks ?? 0), 0);
      if (Math.abs(total - 100) > 0.01) e.push(`${file}: marks add up to ${total}, need 100`);
      const nums = (set.questions ?? []).filter((q) => q.kind === "number").length;
      if (l4 && nums < Math.ceil((set.questions?.length ?? 0) * l4.minNumber)) e.push(`${file}: level-4 papers need at least ${l4.minNumber * 100}% fill-in-number questions (has ${nums})`);
      if (l4) {
        const have = {};
        for (const q of set.questions ?? []) have[q.marks] = (have[q.marks] ?? 0) + 1;
        for (const [c, m] of l4.tiers) if ((have[m] ?? 0) !== c) e.push(`${file}: needs ${c} questions worth ${m} marks (has ${have[m] ?? 0})`);
      }
    }

    if (l5) {
      if (set.grade !== 6) e.push(`${file}: O-NET mocks are grade 6`);
      const total = (set.questions ?? []).reduce((a, q) => a + (q.marks ?? 0), 0);
      if (Math.abs(total - 100) > 0.01) e.push(`${file}: marks add up to ${total}, need 100`);
      const have = {};
      for (const q of set.questions ?? []) have[q.marks] = (have[q.marks] ?? 0) + 1;
      for (const [c, m] of l5.tiers) if ((have[m] ?? 0) !== c) e.push(`${file}: needs ${c} questions worth ${m} marks (has ${have[m] ?? 0})`);
      const nums = (set.questions ?? []).filter((q) => q.kind === "number").length;
      if (nums !== l5.numbers) e.push(`${file}: needs ${l5.numbers} fill-in-number questions (has ${nums})`);
      if (l5.numbers) (set.questions ?? []).forEach((q, i) => {
        if ((q.kind === "number") !== (i >= want.questions - l5.numbers)) e.push(`${file}: fill-in questions must be the last ${l5.numbers}`);
      });
    }

    const passageIds = new Set((set.passages ?? []).map((p) => p.id));
    const usedPassages = new Set();
    for (const p of set.passages ?? []) checkRich(p.text, `${sid}/passage ${p.id}`, e);
    const ids = new Set();
    const answers = [];

    for (const [i, q] of (set.questions ?? []).entries()) {
      const qid = `${sid}-${String(i + 1).padStart(2, "0")}`;
      const w = q.id ?? qid;
      if (q.id !== qid) e.push(`${w}: id should be ${qid}`);
      if (ids.has(q.id)) e.push(`${w}: duplicate id`);
      ids.add(q.id);
      if (!topicIds.has(q.topic)) e.push(`${w}: unknown topic "${q.topic}"`);
      topicUse[q.topic] = (topicUse[q.topic] ?? 0) + 1;
      if (![1, 2, 3].includes(q.difficulty)) e.push(`${w}: difficulty 1–3`);
      checkRich(q.stem, `${w}/stem`, e);
      if (q.passage) {
        if (!passageIds.has(q.passage)) e.push(`${w}: unknown passage ${q.passage}`);
        usedPassages.add(q.passage);
      }
      if (q.table) {
        const width = q.table.header?.length ?? 0;
        if (!width || !q.table.rows?.length || q.table.rows.some((r) => r.length !== width)) e.push(`${w}: table rows must match header`);
      }
      if (q.figure) checkSvg(q.figure, w, e);
      // EP papers: Thai nicknames that are English words read as part of the sentence.
      if (subject === "ep-math" || subject === "ep-science") {
        const m = /(?<![Tt]he )\b(Bee|Ice|Bow|Fern|Gift|Gun|Oat|Mint|Pond|Boss|Tan|Mew|Sun|Bank|Win|Earth|First|Sky|Rain|Snow|Cake|Pie|Book|Golf|Ball|Tree|Leaf|Jelly|Honey|Milk|Beer|Bird|Moon|Star|Rose|Grape|Lemon|Coke|Pepsi|Cream|Ink|Pin|Top|Pop)\b(?='s| [a-z]+s\b| is\b| was\b| has\b| did\b| wants\b)/.exec(q.stem ?? "");
        if (m) e.push(`${w}: name "${m[1]}" is an English word — use another name (AUTHORING-EP.md)`);
      }
      const minSol = levelOf(n) === 4 ? (LEVEL4[kindOf(subject)]?.minSolution ?? 4) : 2;
      if (!(q.solution?.length >= minSol)) e.push(`${w}: solution needs ${minSol}+ steps`);
      if (levelOf(n) === 5) {
        if (typeof q.marks !== "number" || q.marks <= 0) e.push(`${w}: O-NET mock question needs marks`);
      } else if (levelOf(n) === 4) {
        if (typeof q.marks !== "number" || q.marks <= 0) e.push(`${w}: level-4 question needs marks`);
        const minH = LEVEL4[kindOf(subject)]?.minHints ?? 2;
        if (!(q.hints?.length >= minH && q.hints.length <= 3)) e.push(`${w}: level-4 question needs ${minH}–3 hints`);
        for (const [j, h] of (q.hints ?? []).entries()) checkRich(h, `${w}/hint${j + 1}`, e);
        if (q.trap === undefined) e.push(`${w}: level-4 question needs a trap note`);
      } else if (q.marks !== undefined || q.hints !== undefined) e.push(`${w}: marks/hints are for level-4 and O-NET mock sets only`);
      for (const [j, s] of (q.solution ?? []).entries()) checkRich(s, `${w}/solution${j + 1}`, e);
      // Solutions and traps talk about the content, never the option letter, so answers can be
      // re-balanced across A–D without rewriting them.
      for (const t of [...(q.solution ?? []), q.trap ?? ""])
        if (/^\s*(ตอบ|คำตอบ(คือ)?)\s*(ข้อ)?\s*[กขคงABCD][.)]?\s*$|(ตอบข้อ|ตัวเลือก(ที่)?|(?<![\u0E00-\u0E7F])ข้อ|ข้อ(?=\s))\s*[กขคง](?![\u0E00-\u0E7F])|\b[Oo]ption [A-D]\b|^\s*(Answer|The answer is|The correct answer is)\s*:?\s*\(?[A-D]\)?[.)]?\s*$|\b(choice|answer) [A-D]\b(?! [a-z])/i.test(t)) e.push(`${w}: solution/trap names an option letter (say the answer itself)`);

      if (q.kind === "choice") {
        if (q.options?.length !== 4) e.push(`${w}: needs 4 options`);
        else {
          q.options.forEach((o, j) => checkRich(o, `${w}/option${j + 1}`, e));
          if (new Set(q.options.map(norm)).size !== 4) e.push(`${w}: options must differ`);
          if (q.options.some((o) => /ถูกทุกข้อ|ผิดทุกข้อ|all of the above|none of the above/i.test(o))) e.push(`${w}: no "all/none of the above"`);
        }
        if (![0, 1, 2, 3].includes(q.answer)) e.push(`${w}: answer must be 0–3`);
        answers.push(q.answer);
      } else if (q.kind === "number") {
        if (kindOf(subject) !== "math") e.push(`${w}: fill-in numbers are math only`);
        if (parseValue(q.answer) === null) e.push(`${w}: answer "${q.answer}" is not a number`);
      } else e.push(`${w}: kind must be choice or number`);

      if (kindOf(subject) === "math") {
        if (!q.check) e.push(`${w}: math needs a Python check`);
        else {
          // Text mode: when `value` isn't a single plain number (it has words, e.g. "ขาดทุน 5%", or several
          // numbers, e.g. "07:44"), the check must produce exactly that text, the correct option must
          // contain it, and no other option may.
          const textMode = q.kind === "choice" && typeof q.value === "string" &&
            (parseValue(q.value) === null || /[฀-๿A-Za-z]/.test(q.value));
          let got = null;
          try {
            if (textMode) {
              const r = String((await python()).runPython(`str(${q.check})`));
              if (r.trim() !== q.value.trim()) e.push(`${w}: Python gives "${r}", value says "${q.value}"`);
              const opts = q.options ?? [];
              if (opts[q.answer] && !opts[q.answer].includes(q.value)) e.push(`${w}: value "${q.value}" is not in the correct option`);
              opts.forEach((o, j) => {
                if (j !== q.answer && o.includes(q.value)) e.push(`${w}: option ${j + 1} also contains "${q.value}"`);
              });
            } else got = Number((await python()).runPython(`float(${q.check})`));
          } catch (err) {
            e.push(`${w}: check failed to run: ${String(err.message ?? err).split("\n").slice(-2).join(" ")}`);
          }
          if (got !== null && !textMode) {
            if (q.kind === "number") {
              const want = parseValue(q.answer);
              if (want !== null && !close(got, want)) e.push(`${w}: Python gives ${got}, answer says ${q.answer}`);
            } else {
              const v = parseValue(q.value ?? "");
              if (v === null) e.push(`${w}: choice question needs a numeric value`);
              else {
                if (!close(got, v)) e.push(`${w}: Python gives ${got}, value says ${q.value}`);
                const opts = q.options ?? [];
                if (opts[q.answer] && !numbersIn(opts[q.answer]).some((x) => close(x, v))) e.push(`${w}: value ${q.value} is not in the correct option`);
                opts.forEach((o, j) => {
                  if (j !== q.answer && numbersIn(o).length && close(numbersIn(o)[0], v)) e.push(`${w}: option ${j + 1} also leads with ${q.value}`);
                });
              }
            }
          }
        }
      }
    }
    for (const id of passageIds) if (!usedPassages.has(id)) e.push(`${sid}: passage ${id} is not used`);
    if (kindOf(subject) === "science" && levelOf(n) !== 5) {
      const proc = (set.questions ?? []).filter((q) => q.process).length;
      if (proc < 12) e.push(`${sid}: ${proc} questions marked "process": true (need 12+)`);
    }
    if (subject === "ep-math") {
      const ms = (set.questions ?? []).filter((q) => q.multiStep).length;
      const need = levelOf(n) === 1 ? 3 : 5;
      if (ms < need) e.push(`${sid}: ${ms} questions marked "multiStep": true (need ${need}+)`);
    }
    if (subject === "ep-english" && levelOf(n) !== 4) {
      // Cloze passage + 2–3 reading passages; longer B1 texts.
      const ps = set.passages ?? [];
      if (ps.length < 3 || ps.length > 4) e.push(`${sid}: EP English needs 3–4 passages (cloze + reading)`);
      for (const p of ps) {
        const words = p.text.split(/\s+/).filter(Boolean).length;
        if (words < 140 || words > 360) e.push(`${sid}: passage ${p.id} has ${words} words (cloze 150–220, reading 200–350)`);
      }
      const reading = (set.questions ?? []).filter((q) => q.passage).length;
      if (reading < 20 || reading > 28) e.push(`${sid}: ${reading} passage questions (aim 10 cloze + 12–15 reading)`);
    }
    if (l5 && subject === "english") {
      const ps = set.passages ?? [];
      if (ps.length < 1 || ps.length > 2) e.push(`${sid}: O-NET English mock needs 1–2 reading passages`);
      const reading = (set.questions ?? []).filter((q) => q.passage).length;
      if (reading < 6 || reading > 14) e.push(`${sid}: ${reading} reading questions (aim 8–12)`);
    } else if (subject === "english" || (subject === "ep-english" && levelOf(n) === 4)) {
      const ps = set.passages ?? [];
      const l4e = levelOf(n) === 4;
      if (ps.length < 2 || ps.length > (l4e ? 4 : 3)) e.push(`${sid}: English needs 2–${l4e ? 4 : 3} reading passages`);
      for (const p of ps) {
        const words = p.text.split(/\s+/).filter(Boolean).length;
        if (words < 100 || words > (l4e ? 360 : 280)) e.push(`${sid}: passage ${p.id} has ${words} words (aim ${l4e ? "150–320" : "120–250"})`);
      }
      const reading = (set.questions ?? []).filter((q) => q.passage).length;
      if (reading < 10 || reading > (l4e ? 18 : 14)) e.push(`${sid}: ${reading} reading questions (aim ${l4e ? "12–16" : "12"})`);
    }

    // Answer balance.
    const choice = answers.filter((a) => [0, 1, 2, 3].includes(a));
    if (choice.length >= 8) {
      for (let k = 0; k < 4; k++) {
        const share = choice.filter((a) => a === k).length / choice.length;
        if (share < 0.1 || share > 0.4) e.push(`${sid}: answer ${"ABCD"[k]} is ${Math.round(share * 100)}% of answers (keep 10–40%)`);
      }
      let run = 1;
      for (let k = 1; k < choice.length; k++) {
        run = choice[k] === choice[k - 1] ? run + 1 : 1;
        if (run >= 4) {
          e.push(`${sid}: same answer 4+ times in a row (around question ${k + 1})`);
          break;
        }
      }
    }

    // Length cue (warning only): a child shouldn't be able to pick the clearly longest option and win.
    const chq = (set.questions ?? []).filter((q) => q.kind === "choice" && q.options?.length === 4);
    const longest = chq.filter((q) => {
      const len = q.options.map((o) => o.length);
      const other = Math.max(...len.filter((_, i) => i !== q.answer));
      return len[q.answer] > other * 1.2 && len[q.answer] - other >= 4;
    }).length;
    if (chq.length >= 20 && longest / chq.length > 0.3)
      console.log(`warn ${sid}: correct option is clearly the longest in ${longest}/${chq.length} questions (aim ≤ 25%)`);

    // Blind review.
    const reviewPath = join(REVIEW, `${sid}.json`);
    if (existsSync(reviewPath)) {
      const review = JSON.parse(readFileSync(reviewPath, "utf8"));
      (set.questions ?? []).forEach((q, i) => {
        const theirs = review.answers?.[i];
        if (theirs === undefined || theirs === null) return;
        const same = q.kind === "choice" ? theirs === q.answer : close(parseValue(String(theirs)) ?? NaN, parseValue(q.answer) ?? NaN);
        if (!same) e.push(`${q.id}: blind solver answered ${q.kind === "choice" ? "ABCD"[theirs] : theirs}, key says ${q.kind === "choice" ? "ABCD"[q.answer] : q.answer}${review.notes?.[i] ? ` (${review.notes[i]})` : ""}`);
      });
    } else warns.push(sid);

    questions += set.questions?.length ?? 0;
    console.log(`${e.length ? "FAIL" : "ok  "} ${sid}  level ${set.level}  ${set.questions?.length ?? 0} questions${existsSync(reviewPath) ? "  reviewed" : ""}`);
    errs.push(...e);
  }

  const unusedTopics = [...topicIds].filter((t) => !topicUse[t]);
  if (!only.length && files.length >= 10 && unusedTopics.length) errs.push(`${subject}: topics never asked: ${unusedTopics.join(", ")}`);
  if (!only.length) writeFileSync(join(dir, "index.json"), JSON.stringify({ subject, sets: index }, null, 1) + "\n");
  if (warns.length) console.log(`${subject}: ${warns.length} set(s) not blind-reviewed yet`);
  return { errs, sets: only.length ? only.length : files.length, questions };
}

let failed = false;
const summary = [];
for (const s of subjects) {
  const { errs, sets, questions } = await verifySubject(s);
  if (errs.length) {
    failed = true;
    console.log(`\n${s}: ${errs.length} problem(s)`);
    for (const e of errs.slice(0, 80)) console.log(`  - ${e}`);
    if (errs.length > 80) console.log(`  … and ${errs.length - 80} more`);
  }
  summary.push(`${s} ${sets} sets / ${questions} questions`);
}
if (failed) process.exit(1);
console.log(`All prep content verified (${summary.join("; ")}).`);
