// Checks Botopia School course files in public/school/ against src/lib/school/AUTHORING.md, then writes
// public/school/index.json (which courses have content). Usage:
//   npm run verify:school               every course file
//   npm run verify:school -- g3-math    one or more courses (index.json is still rebuilt from all files)
// Any error exits non-zero.
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { loadPyodide } from "pyodide";
import { COURSES } from "../src/lib/school/catalog.ts";

const ROOT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const DIR = join(ROOT, "public", "school");
const byId = new Map(COURSES.map((c) => [c.id, c]));
// SCHOOL_PARTIAL=1: a course still being written (a few units): skip the unit/topic count rules and do not touch index.json
const PARTIAL = process.env.SCHOOL_PARTIAL === "1";

let py = null;
async function python() {
  if (!py) {
    py = await loadPyodide();
    py.runPython("from fractions import Fraction\nimport math");
  }
  return py;
}

function parseNumber(raw) {
  const s = String(raw).trim().replace(/,/g, "").replace(/−/g, "-");
  const mixed = s.match(/^(-?\d+)\s+(\d+)\/(\d+)$/);
  if (mixed) {
    const w = Number(mixed[1]);
    const f = Number(mixed[2]) / Number(mixed[3]);
    return w < 0 ? w - f : w + f;
  }
  const frac = s.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** Numbers in a rich-text string ([[a/b]], [[w a/b]], 1,200, 2.5, -3, a/b). */
function numbersIn(text) {
  const out = [];
  const s = String(text)
    .replace(/\[\[(-?\d+) (\d+)\/(\d+)\]\]/g, (_, w, a, b) => ` ${Number(w) + Number(a) / Number(b)} `)
    .replace(/\[\[(-?[\d.]+)\/([\d.]+)\]\]/g, (_, a, b) => ` ${Number(a) / Number(b)} `)
    .replace(/−/g, "-");
  for (const m of s.matchAll(/-?\d{1,3}(?:,\d{3})+(?:\.\d+)?|-?\d+(?:\.\d+)?(?:\/\d+(?:\.\d+)?)?/g)) {
    const raw = m[0].replace(/,/g, "");
    if (raw.includes("/")) {
      const [a, b] = raw.split("/").map(Number);
      if (b) out.push(a / b);
    } else out.push(Number(raw));
  }
  return out;
}

const close = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
const thaiSeg = new Intl.Segmenter("th", { granularity: "word" });
// Thai has few spaces, so count dictionary words with Intl.Segmenter.
const words = (s) => {
  const t = String(s).replace(/\[\[[^\]]*\]\]/g, "x");
  if (!/[\u0E00-\u0E7F]/.test(t)) return t.split(/\s+/).filter(Boolean).length;
  let n = 0;
  for (const seg of thaiSeg.segment(t)) if (seg.isWordLike) n++;
  return n;
};

// names of the small drawings that lesson text may use as {{pic: name}}
const PICS = new Set([...readFileSync(join(ROOT, "src", "lib", "school", "word-pics.ts"), "utf8").matchAll(/^  "?([a-z-]+)"?: '/gm)].map((m) => m[1]));

function checkRich(text, where, errs) {
  if (typeof text !== "string" || !text.trim()) return errs.push(`${where}: empty text`);
  text = text.replace(/\{\{pic:\s*([^}]*?)\s*\}\}/g, (_, n) => {
    if (!PICS.has(n)) errs.push(`${where}: no drawing called "${n}" in word-pics.ts`);
    return "picture";
  });
  // English ladder: inline Thai help {{th: ...}} must be closed, hold Thai letters, and not nest markup
  if (text.includes("{{th:")) {
    const marks = [...text.matchAll(/\{\{th:\s*([^}]*)\}\}/g)];
    if ((text.match(/\{\{/g) ?? []).length !== marks.length || (text.match(/\}\}/g) ?? []).length !== marks.length) errs.push(`${where}: unbalanced {{th: ...}}`);
    for (const m of marks) if (!/[\u0E00-\u0E7F]/.test(m[1]) || /\*\*|__|\[\[/.test(m[1])) errs.push(`${where}: {{th: ...}} must hold plain Thai text`);
  }
  if ((text.match(/\*\*/g) ?? []).length % 2) errs.push(`${where}: unbalanced **`);
  if (/\[\[(?!-?\d+ \d+\/\d+\]\]|-?[\w.]+\/[\w.]+\]\])/.test(text)) errs.push(`${where}: bad [[fraction]]`);
  if (/<\/?[a-z][^>]*>|\$\$|\\frac|\\\(|^#{1,6} /im.test(text)) errs.push(`${where}: HTML, LaTeX or Markdown heading`);
}

/** An SVG drawing with its description, on the class board or on a trick card. */
function checkFigure(f, where, errs) {
  checkSvg(f.svg, where, errs);
  if (typeof f.alt !== "string" || f.alt.length < 5) errs.push(`${where}: figure needs alt text`);
}

function checkSvg(svg, where, errs) {
  if (typeof svg !== "string" || !/^\s*<svg[\s>]/.test(svg)) errs.push(`${where}: figure must start with <svg`);
  else {
    if (!/viewBox=/.test(svg)) errs.push(`${where}: figure needs a viewBox`);
    if (/<script|<image|<foreignObject|on\w+\s*=|javascript:|href\s*=|@import|url\(/i.test(svg)) errs.push(`${where}: figure has scripts, links or images`);
    if (svg.length > 6000) errs.push(`${where}: figure over 6 KB`);
  }
}

const LETTER = /\b(?:answer|option|choice)\s*(?:is\s*)?\(?[A-D]\)?(?![a-z])|(?<![ก-๙])ข้อ\s*[กขคง](?![ก-๙])|(?<![ก-๙])ตอบ\s*[กขคง](?![ก-๙])/i;

/** Fewest check questions per topic (raised from 2 to 5 on 2026-12-24 at the parent's request). */
const CHECK_MIN = Number(process.env.CHECK_MIN ?? 5);

async function checkQuestion(q, where, course, errs) {
  if (!q || typeof q !== "object") return errs.push(`${where}: not an object`);
  checkRich(q.stem, `${where}/stem`, errs);
  checkRich(q.hint, `${where}/hint`, errs);
  for (const f of ["audio", "say"]) if (q[f] !== undefined && (typeof q[f] !== "string" || !q[f].trim() || q[f].length > 200 || /\*\*|__|\{\{|\[\[/.test(q[f]) || /[\u0E00-\u0E7F]/.test(q[f]))) errs.push(`${where}: ${f} must be plain English text up to 200 characters`);
  if (!Array.isArray(q.solution) || q.solution.length < 1 || q.solution.length > 7) errs.push(`${where}: solution needs 1–7 steps`);
  else q.solution.forEach((s, i) => checkRich(s, `${where}/solution${i + 1}`, errs));
  // A question that itself labels its material "Answer A" / "Answer B" may use those labels in the working.
  const ownLabels = /\bAnswer [A-D]\b/.test(String(q.stem ?? "") + " " + (Array.isArray(q.options) ? q.options.join(" ") : ""));
  for (const t of [q.hint, ...(q.solution ?? [])]) if (!ownLabels && typeof t === "string" && LETTER.test(t)) errs.push(`${where}: names an option letter`);
  if (q.figure) checkSvg(q.figure, `${where}/figure`, errs);
  if (q.table) {
    q.table.header?.forEach((h, i) => checkRich(h, `${where}/table h${i}`, errs));
    q.table.rows?.forEach((r, i) => r.forEach((c, j) => checkRich(String(c), `${where}/table ${i},${j}`, errs)));
  }
  if (q.kind === "choice") {
    if (!Array.isArray(q.options) || q.options.length < 3 || q.options.length > 4) return errs.push(`${where}: choice needs 3–4 options`);
    q.options.forEach((o, i) => checkRich(o, `${where}/option${i + 1}`, errs));
    const seen = new Set(q.options.map((o) => (/^en-/.test(course?.id ?? course ?? "") ? String(o).trim() : String(o).trim().toLowerCase())));
    if (seen.size !== q.options.length) errs.push(`${where}: duplicate options`);
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) errs.push(`${where}: answer index out of range`);
    if (q.options.some((o) => /all of the above|none of the above|ถูกทุกข้อ|ผิดทุกข้อ/i.test(o))) errs.push(`${where}: no all/none of the above`);
  } else if (q.kind === "number") {
    if (typeof q.answer !== "string" || parseNumber(q.answer) === null) errs.push(`${where}: number answer "${q.answer}" doesn't parse`);
    if (course.family === "math" && !q.check) errs.push(`${where}: maths number questions need a Python check`);
  } else if (q.kind === "word") {
    if (!Array.isArray(q.answers) || !q.answers.length || q.answers.some((a) => typeof a !== "string" || !a.trim())) errs.push(`${where}: word needs answers`);
  } else if (q.kind === "write") {
    if (!Array.isArray(q.checklist) || q.checklist.length < 3 || q.checklist.length > 5) errs.push(`${where}: write needs a checklist of 3–5 lines`);
    else q.checklist.forEach((c, i) => checkRich(c, `${where}/checklist${i + 1}`, errs));
    checkRich(q.model, `${where}/model`, errs);
    if (q.minWords !== undefined && !(Number.isInteger(q.minWords) && q.minWords >= 1 && q.minWords <= 60)) errs.push(`${where}: minWords must be 1–60`);
  } else errs.push(`${where}: unknown kind ${q.kind}`);

  if (q.check !== undefined || q.value !== undefined) {
    if (typeof q.check !== "string" || typeof q.value !== "string") return errs.push(`${where}: check and value must both be strings`);
    let got;
    try {
      got = Number((await python()).runPython(`float(${q.check})`));
    } catch (err) {
      return errs.push(`${where}: check failed to run: ${String(err.message ?? err).split("\n").slice(-2).join(" ")}`);
    }
    const want = parseNumber(q.value);
    if (want === null) return errs.push(`${where}: value "${q.value}" isn't a number`);
    if (!close(got, want)) errs.push(`${where}: check gives ${got}, value says ${q.value}`);
    if (q.kind === "number") {
      const a = parseNumber(q.answer);
      if (a !== null && !close(a, want)) errs.push(`${where}: answer ${q.answer} ≠ value ${q.value}`);
    } else if (q.kind === "choice") {
      const has = (o) => numbersIn(o).some((n) => close(n, want));
      if (!has(q.options[q.answer] ?? "")) errs.push(`${where}: value ${q.value} not in the correct option`);
      const others = q.options.filter((o, i) => i !== q.answer && has(o));
      if (others.length) errs.push(`${where}: value ${q.value} also appears in a wrong option`);
    }
  }
}

async function verifyCourse(id) {
  const errs = [];
  const warns = [];
  const course = byId.get(id);
  if (!course) return { errs: [`${id}: not in the catalog`], warns, topics: 0 };
  const data = JSON.parse(readFileSync(join(DIR, `${id}.json`), "utf8"));
  if (data.id !== id) errs.push(`${id}: id field is "${data.id}"`);
  if (data.lang !== course.lang) errs.push(`${id}: lang should be ${course.lang}`);
  checkRich(data.intro, `${id}/intro`, errs);
  const units = Array.isArray(data.units) ? data.units : [];
  if (!PARTIAL && (units.length < 3 || units.length > 14)) errs.push(`${id}: needs 3–14 units (has ${units.length})`);
  const topics = units.flatMap((u) => u.topics ?? []);
  const cast = Array.isArray(data.cast) ? data.cast : [];
  const speakers = new Set(["teacher", "narrator", ...cast.map((c) => c?.name)]);
  if (data.cast !== undefined) {
    if (cast.length < 2 || cast.length > (/^en-/.test(id) ? 4 : 3)) errs.push(`${id}: cast needs 2–3 characters (ladder: up to 4)`);
    cast.forEach((c, k) => {
      if (!c?.name || !c?.emoji || !c?.role) errs.push(`${id}/cast${k + 1}: needs name, emoji and role`);
    });
  }
  // +4 over the authoring guide for an extra worksheet-practice unit (e.g. g6-math u6).
  // English courses also carry a "Grammar Power-up" and a "Word Ladder" unit (6 topics each, up to 7 in G10–12).
  const [lo, hi] = course.grade >= 10 ? [10, 30] : [8, 60];
  if (!PARTIAL && (topics.length < lo || topics.length > hi)) errs.push(`${id}: needs ${lo}–${hi} topics (has ${topics.length})`);
  units.forEach((u, i) => {
    if (u.id !== `u${i + 1}`) errs.push(`${id}: unit ${i + 1} id should be u${i + 1}`);
    checkRich(u.title, `${id}/${u.id}/title`, errs);
    if (!u.topics?.length) errs.push(`${id}/${u.id}: no topics`);
  });
  const qids = new Set();
  const stems = new Map();
  const minWords = course.grade <= 2 ? 80 : course.grade <= 5 ? 180 : course.grade <= 9 ? 300 : 450;
  for (const [i, t] of topics.entries()) {
    const w = `${id}/${t.id}`;
    // Topic ids are permanent keys (children's saves use them), so lessons may be re-ordered without renumbering: tNN and unique.
    if (!/^t\d{2}$/.test(t.id) || topics.findIndex((x) => x.id === t.id) !== i) errs.push(`${w}: topic id must be tNN and unique`);
    checkRich(t.title, `${w}/title`, errs);
    if (!Array.isArray(t.goals) || t.goals.length < 2 || t.goals.length > 4) errs.push(`${w}: needs 2–4 goals`);
    else t.goals.forEach((g, j) => checkRich(g, `${w}/goal${j + 1}`, errs));
    if (typeof t.standard !== "string" || t.standard.length < 8) errs.push(`${w}: needs a standard`);
    const blocks = Array.isArray(t.lesson) ? t.lesson : [];
    if (blocks.length < 3 || blocks.length > 20) errs.push(`${w}: lesson needs 3–20 blocks`);
    if (!blocks.some((b) => b.type === "text")) errs.push(`${w}: lesson needs a text block`);
    if (!blocks.some((b) => b.type === "example")) errs.push(`${w}: lesson needs a worked example`);
    let n = 0;
    for (const [j, b] of blocks.entries()) {
      const bw = `${w}/lesson${j + 1}`;
      if (b.type === "text" || b.type === "tip" || b.type === "think") {
        checkRich(b.text, bw, errs);
        n += words(b.text ?? "");
      } else if (b.type === "example") {
        checkRich(b.title, `${bw}/title`, errs);
        if (!b.steps?.length) errs.push(`${bw}: example needs steps`);
        else b.steps.forEach((s, k) => (checkRich(s, `${bw}/step${k + 1}`, errs), (n += words(s))));
      } else if (b.type === "terms") {
        if (!b.terms?.length) errs.push(`${bw}: terms empty`);
        else b.terms.forEach((x, k) => (checkRich(x.term, `${bw}/term${k + 1}`, errs), checkRich(x.meaning, `${bw}/meaning${k + 1}`, errs), (n += words(x.meaning ?? ""))));
      } else if (b.type === "table") {
        if (!b.table?.header?.length || !b.table?.rows?.length) errs.push(`${bw}: table needs header and rows`);
        else b.table.rows.forEach((r) => r.forEach((c) => (n += words(String(c)))));
      } else if (b.type === "figure") {
        checkSvg(b.svg, bw, errs);
        if (typeof b.alt !== "string" || b.alt.length < 5) errs.push(`${bw}: figure needs alt text`);
      } else errs.push(`${bw}: unknown block type ${b.type}`);
    }
    if (n < minWords) warns.push(`${w}: lesson is short (${n} words, aim ≥ ${minWords})`);
    if (t.story === undefined) warns.push(`${w}: no story yet`);
    else {
      if (!t.quest || typeof t.quest !== "string" || t.quest.length > 40) errs.push(`${w}: needs a quest name (≤ 40 chars)`);
      for (const part of ["hook", "ending"]) {
        const lines = t.story?.[part];
        if (!Array.isArray(lines) || lines.length < 1 || lines.length > 6) errs.push(`${w}: story ${part} needs 1–6 lines`);
        else
          lines.forEach((l, k) => {
            if (!speakers.has(l?.who)) errs.push(`${w}/story/${part}${k + 1}: unknown speaker "${l?.who}"`);
            checkRich(l?.text, `${w}/story/${part}${k + 1}`, errs);
          });
      }
      if (!Array.isArray(t.facts) || t.facts.length < 1 || t.facts.length > 2) errs.push(`${w}: needs 1–2 facts`);
      else t.facts.forEach((f, k) => checkRich(f, `${w}/fact${k + 1}`, errs));
    }
    const MOODS = new Set(["hype", "excited", "curious", "suspense", "calm", "sad"]);
    if (t.episode !== undefined) {
      if (!Array.isArray(t.episode) || t.episode.length < 15 || t.episode.length > 45) errs.push(`${w}: episode needs 15–45 lines`);
      else
        t.episode.forEach((l, k) => {
          const at = `${w}/episode${k + 1}`;
          if (!speakers.has(l?.who)) errs.push(`${at}: unknown speaker "${l?.who}"`);
          checkRich(l?.text, at, errs);
          if (l?.mood !== undefined && !MOODS.has(l.mood)) errs.push(`${at}: unknown mood "${l.mood}"`);
        });
      if (!t.teach) errs.push(`${w}: an episode needs a class (teach) after it`);
    }
    if (t.watch !== undefined) {
      const wt = t.watch;
      if (!wt.mission || !wt.move) errs.push(`${w}: watch needs a mission and a move break`);
      if (!Array.isArray(wt.questions) || wt.questions.length < 2 || wt.questions.length > 4) errs.push(`${w}: watch needs 2–4 questions`);
      else
        wt.questions.forEach((x, k) => {
          if (!x.ask || !x.yes || !x.no || !Array.isArray(x.options) || x.options.length < 2 || !(x.answer >= 0 && x.answer < x.options.length))
            errs.push(`${w}/watch${k + 1}: needs ask, 2+ options, a valid answer, yes and no`);
        });
    }
    if (t.teach === undefined) warns.push(`${w}: no class yet`);
    else if (!Array.isArray(t.teach) || t.teach.length < 15 || t.teach.length > 45) errs.push(`${w}: class needs 15–45 beats`);
    else {
      const VIS = new Set(["big", "blocks", "line", "table", "emoji", "figure"]);
      let asks = 0;
      if (!("part" in (t.teach[0] ?? {}))) errs.push(`${w}/class: should start with a part`);
      t.teach.forEach((b, k) => {
        const at = `${w}/class${k + 1}`;
        if (b && "part" in b) return checkRich(b.part, at, errs);
        if (!speakers.has(b?.who)) errs.push(`${at}: unknown speaker "${b?.who}"`);
        if ("ask" in (b ?? {})) {
          asks++;
          checkRich(b.ask, at, errs);
          if (!Array.isArray(b.options) || b.options.length < 2 || b.options.length > 4) errs.push(`${at}: ask needs 2–4 options`);
          else b.options.forEach((o) => checkRich(o, at, errs));
          if (!Number.isInteger(b.answer) || b.answer < 0 || b.answer >= (b.options?.length ?? 0)) errs.push(`${at}: bad answer index`);
          if (!b.yes || !b.no) errs.push(`${at}: ask needs yes and no replies`);
        } else checkRich(b?.text, at, errs);
        if (b?.mood !== undefined && !MOODS.has(b.mood)) errs.push(`${at}: unknown mood "${b.mood}"`);
        if (b?.show && !VIS.has(b.show.type)) errs.push(`${at}: unknown picture type "${b.show.type}"`);
        if (b?.show?.type === "figure") checkFigure(b.show, at, errs);
        if (b?.show?.type === "table" && !(b.show.table?.header?.length && b.show.table?.rows?.length)) errs.push(`${at}: table picture needs table.header and table.rows`);
        if (b?.show?.type === "blocks" && ![b.show.h, b.show.t, b.show.o].every((x) => Number.isInteger(x) && x >= 0 && x <= 20)) errs.push(`${at}: blocks need whole numbers 0–20`);
        if (b?.show?.type === "line" && !(b.show.to > b.show.from && b.show.step > 0 && (b.show.to - b.show.from) / b.show.step <= 60)) errs.push(`${at}: bad number line`);
      });
      if (asks < 3) errs.push(`${w}: class needs at least 3 check-in questions`);
    }
    if (t.lecture !== undefined) {
      const L = t.lecture;
      if (!Array.isArray(L) || L.length < 30 || L.length > 80) errs.push(`${w}: lecture needs 30–80 beats`);
      else {
        const VIS2 = new Set(["big", "blocks", "line", "table", "emoji", "figure"]);
        if (!("part" in L[0])) errs.push(`${w}/lecture: should start with a part`);
        const partIdx = L.map((b, k) => ("part" in b ? k : -1)).filter((k) => k >= 0);
        if (partIdx.length < 3 || partIdx.length > 6) errs.push(`${w}/lecture: needs 3–6 parts (has ${partIdx.length})`);
        const covered = new Set();
        partIdx.forEach((k, pi) => {
          const end = pi + 1 < partIdx.length ? partIdx[pi + 1] : L.length;
          const body = L.slice(k + 1, end);
          const isRecap = pi === partIdx.length - 1;
          const goals = L[k].goals ?? [];
          if (!isRecap && !goals.length) errs.push(`${w}/lecture part ${pi + 1}: needs goals (which of the topic's goals it teaches)`);
          for (const g of goals) {
            if (!Number.isInteger(g) || g < 1 || g > (t.goals?.length ?? 0)) errs.push(`${w}/lecture part ${pi + 1}: goal ${g} does not exist`);
            covered.add(g);
          }
          if (!isRecap) {
            if (!body.some((b) => "ask" in b)) errs.push(`${w}/lecture part ${pi + 1}: needs a check-in question for the child`);
            if (!body.some((b) => b.show)) errs.push(`${w}/lecture part ${pi + 1}: needs a picture or board (show)`);
          }
        });
        (t.goals ?? []).forEach((_, gi) => {
          if (!covered.has(gi + 1)) errs.push(`${w}/lecture: goal ${gi + 1} is not taught by any part`);
        });
        let asks = 0;
        L.forEach((b, k) => {
          const at = `${w}/lecture${k + 1}`;
          if ("part" in b) return checkRich(b.part, at, errs);
          if (b.who !== "teacher") errs.push(`${at}: the teacher-led class has only the teacher speaking (got "${b.who}")`);
          if ("ask" in b) {
            asks++;
            checkRich(b.ask, at, errs);
            if (!Array.isArray(b.options) || b.options.length < 2 || b.options.length > 4) errs.push(`${at}: ask needs 2–4 options`);
            else b.options.forEach((o) => checkRich(o, at, errs));
            if (!Number.isInteger(b.answer) || b.answer < 0 || b.answer >= (b.options?.length ?? 0)) errs.push(`${at}: bad answer index`);
            if (!b.yes || !b.no) errs.push(`${at}: ask needs yes and no replies`);
          } else checkRich(b.text, at, errs);
          if (b.mood !== undefined && !MOODS.has(b.mood)) errs.push(`${at}: unknown mood "${b.mood}"`);
          if (b.show && !VIS2.has(b.show.type)) errs.push(`${at}: unknown picture type "${b.show.type}"`);
          if (b.show?.type === "figure") checkFigure(b.show, at, errs);
          if (b.show?.type === "table" && !(b.show.table?.header?.length && b.show.table?.rows?.length)) errs.push(`${at}: table picture needs table.header and table.rows`);
          if (b.show?.type === "blocks" && ![b.show.h, b.show.t, b.show.o].every((x) => Number.isInteger(x) && x >= 0 && x <= 20)) errs.push(`${at}: blocks need whole numbers 0–20`);
          if (b.show?.type === "line" && !(b.show.to > b.show.from && b.show.step > 0 && (b.show.to - b.show.from) / b.show.step <= 60)) errs.push(`${at}: bad number line`);
        });
        if (asks < 8) errs.push(`${w}/lecture: needs at least 8 check-in questions (has ${asks})`);
        if (!t.teach) errs.push(`${w}: a lecture still needs the story class (teach)`);
      }
    }
    if (t.exam !== undefined) {
      const e = t.exam;
      for (const s of [...(e.spot ?? []).flatMap((x) => [x.see, x.use]), ...(e.traps ?? []).flatMap((x) => [x.wrong, x.fix]), e.check]) checkRich(s, `${w}/exam`, errs);
      if (e.try?.length !== 3) errs.push(`${w}/exam: needs 3 questions to try`);
      for (const x of e.try ?? []) {
        for (const s of [x.q, ...x.options, ...x.steps]) checkRich(s, `${w}/exam/try`, errs);
        if (!(x.options.length === 4 || (course.grade <= 2 && x.options.length === 3)) || !(x.answer >= 0 && x.answer < x.options.length)) errs.push(`${w}/exam/try: needs 4 options and an answer`);
        if (x.trick && !t.tricks?.some((k) => k.name === x.trick)) errs.push(`${w}/exam/try: no trick called "${x.trick}"`);
      }
    }
    if (t.tricks !== undefined) {
      if (!Array.isArray(t.tricks) || t.tricks.length < 1 || t.tricks.length > 3) errs.push(`${w}: tricks needs 1–3 entries`);
      else
        for (const k of t.tricks) {
          const at = `${w}/trick "${k?.name}"`;
          for (const f of ["name", "emoji", "say", "when", "why"]) checkRich(k?.[f], `${at}/${f}`, errs);
          if (!k?.example?.steps?.length || !(k?.steps?.length >= 2)) { errs.push(`${at}: needs steps and an example`); continue; }
          for (const s of [...k.steps, k.example.q, ...k.example.steps]) checkRich(s, at, errs);
          if (!Array.isArray(k.class) || !k.class.some((b) => b.ask)) { errs.push(`${at}: needs class lines with a question`); continue; }
          if (k.figure) checkFigure(k.figure, `${at}/figure`, errs);
          for (const b of k.class) {
            if (b.show?.type === "figure") checkFigure(b.show, `${at}/class`, errs);
            if (b.who !== "teacher") errs.push(`${at}: only the teacher speaks`);
            checkRich(b.ask ?? b.text, at, errs);
            if (b.ask && (!(b.options?.length >= 2 && b.options.length <= 4) || !Number.isInteger(b.answer) || b.answer < 0 || b.answer >= b.options.length || !b.yes || !b.no)) errs.push(`${at}: bad question`);
          }
        }
    }
    const practice = Array.isArray(t.practice) ? t.practice : [];
    const check = Array.isArray(t.check) ? t.check : [];
    // From Grade 3 up a practice set may hold up to 15 questions (the parent's 10–15 per level).
    const maxPractice = course.grade >= 3 ? 15 : 8;
    if (practice.length < 5 || practice.length > maxPractice) errs.push(`${w}: needs 5–${maxPractice} practice questions`);
    if (check.length < CHECK_MIN) errs.push(`${w}: needs at least ${CHECK_MIN} check questions (has ${check.length})`);
    for (const [k, q] of practice.entries()) {
      if (q.id !== `${t.id}-p${k + 1}`) errs.push(`${w}: practice ${k + 1} id should be ${t.id}-p${k + 1}`);
      await checkQuestion(q, `${w}/${q.id}`, course, errs);
    }
    for (const [k, q] of check.entries()) {
      if (q.id !== `${t.id}-c${k + 1}`) errs.push(`${w}: check ${k + 1} id should be ${t.id}-c${k + 1}`);
      await checkQuestion(q, `${w}/${q.id}`, course, errs);
    }
    for (const q of [...practice, ...check]) {
      if (qids.has(q.id)) errs.push(`${w}: duplicate question id ${q.id}`);
      qids.add(q.id);
      const key = String(q.stem).trim().toLowerCase() + (/^en-(pre|a1|a2|b1|b2)$/.test(id) ? "|" + JSON.stringify([q.audio ?? "", q.hint ?? "", q.options ?? q.answer ?? q.answers ?? ""]).toLowerCase() : ""); // ladder: generic stems are fine when audio/options differ
      if (stems.has(key)) errs.push(`${w}/${q.id}: same stem as ${stems.get(key)}`);
      else stems.set(key, q.id);
    }
    // Extra practice rounds: [Round 2 core, Round 3 challenge, Round 4 exam style], 10–30 questions each, ids tNN-L2-pK / -L3- / -L4-.
    if (t.levels !== undefined) {
      if (!Array.isArray(t.levels) || t.levels.length < 1 || t.levels.length > 3) errs.push(`${w}: levels needs 1–3 rounds (Round 2 core, 3 challenge, 4 exam style)`);
      else
        for (const [li, lvl] of t.levels.entries()) {
          const n = li + 2;
          const lp = Array.isArray(lvl?.practice) ? lvl.practice : [];
          if (lp.length < 10 || lp.length > 30) errs.push(`${w}: round ${n} needs 10–30 questions (has ${lp.length})`);
          for (const [k, q] of lp.entries()) {
            if (q.id !== `${t.id}-L${n}-p${k + 1}`) errs.push(`${w}: round ${n} question ${k + 1} id should be ${t.id}-L${n}-p${k + 1}`);
            await checkQuestion(q, `${w}/${q.id}`, course, errs);
            if (qids.has(q.id)) errs.push(`${w}: duplicate question id ${q.id}`);
            qids.add(q.id);
            const key = String(q.stem).trim().toLowerCase() + (/^en-(pre|a1|a2|b1|b2)$/.test(id) ? "|" + JSON.stringify([q.audio ?? "", q.hint ?? "", q.options ?? q.answer ?? q.answers ?? ""]).toLowerCase() : ""); // ladder: generic stems are fine when audio/options differ
            if (stems.has(key)) errs.push(`${w}/${q.id}: same stem as ${stems.get(key)}`);
            else stems.set(key, q.id);
          }
        }
    }
    const kinds = new Set(practice.map((q) => q.kind));
    if (practice.length >= 5 && kinds.size === 1 && course.family !== "english" && course.family !== "thai" && course.family !== "social") warns.push(`${w}: practice is all ${[...kinds][0]}`);
    const pos = practice.filter((q) => q.kind === "choice").map((q) => q.answer);
    if (pos.length >= 4 && new Set(pos).size === 1) warns.push(`${w}: every choice answer is option ${pos[0] + 1}`);
  }
  return { errs, warns, topics: topics.length, units: units.length };
}

const files = existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith(".json") && f !== "index.json" && f !== "en-placement.json") : [];
const want = process.argv.slice(2);
const ids = want.length ? want : files.map((f) => f.replace(/\.json$/, ""));
let bad = 0;
const index = { courses: {} };
const done = new Map();
for (const id of ids) {
  if (!files.includes(`${id}.json`)) {
    console.log(`✗ ${id}: no file`);
    bad++;
    continue;
  }
  const r = await verifyCourse(id);
  done.set(id, r);
  if (r.errs.length) {
    bad++;
    console.log(`✗ ${id}: ${r.errs.length} errors`);
    for (const e of r.errs.slice(0, 60)) console.log(`   ${e}`);
  } else console.log(`✓ ${id}: ${r.topics} topics`);
  for (const w of r.warns.slice(0, 20)) console.log(`   ⚠ ${w}`);
}
if (PARTIAL) process.exit(bad ? 1 : 0);
// The index lists every file that passes, so a broken course never shows up in the app.
for (const f of files) {
  const id = f.replace(/\.json$/, "");
  const r = done.get(id) ?? (await verifyCourse(id));
  if (!r.errs.length) index.courses[id] = { topics: r.topics, units: r.units };
}
if (existsSync(DIR)) writeFileSync(join(DIR, "index.json"), JSON.stringify(index) + "\n");
console.log(`${Object.keys(index.courses).length} courses ready of ${COURSES.length} in the catalog.`);
bad += verifyMaps(Object.keys(index.courses));
process.exit(bad ? 1 : 0);

// Course map overlays (public/school/map/<course>.json, see src/lib/school/map.ts): a picture, a short
// label and real prerequisites per topic. Errors for broken overlays; a ready course without one is a
// warning (the map falls back to the subject's picture, the topic title and all open).
function verifyMaps(ready) {
  const MAP = join(DIR, "map");
  const LANDS = new Set(["meadow", "forest", "jungle", "sea", "beach", "river", "island", "mountain", "desert", "snow", "volcano", "space", "sky", "city", "castle", "cave", "farm", "garden", "lab", "temple"]);
  const graphemes = new Intl.Segmenter("und", { granularity: "grapheme" });
  const len = (t) => [...graphemes.segment(String(t))].length;
  const mapFiles = existsSync(MAP) ? readdirSync(MAP).filter((f) => f.endsWith(".json")) : [];
  let failed = 0;
  let locked = 0;
  let open = 0;
  for (const f of mapFiles) {
    const id = f.replace(/\.json$/, "");
    const errs = [];
    const warns = [];
    let m;
    try {
      m = JSON.parse(readFileSync(join(MAP, f), "utf8"));
    } catch (err) {
      errs.push(`not valid JSON: ${err.message}`);
    }
    const coursePath = join(DIR, `${id}.json`);
    if (m && !existsSync(coursePath)) errs.push(`no course file public/school/${id}.json`);
    if (m && existsSync(coursePath)) {
      if (m.course !== id) errs.push(`course field is "${m.course}"`);
      const c = JSON.parse(readFileSync(coursePath, "utf8"));
      const units = Array.isArray(c.units) ? c.units : [];
      const order = units.flatMap((u) => (u.topics ?? []).map((t) => t.id));
      const at = new Map(order.map((t, i) => [t, i]));
      for (const [uid, u] of Object.entries(m.units ?? {})) {
        if (!units.some((x) => x.id === uid)) errs.push(`units.${uid}: no such unit`);
        if (u?.land !== undefined && !LANDS.has(u.land)) errs.push(`units.${uid}: unknown land "${u.land}"`);
        if (u?.icon !== undefined && (typeof u.icon !== "string" || !u.icon.trim() || len(u.icon) > 2)) errs.push(`units.${uid}: icon should be one emoji`);
      }
      const topics = m.topics && typeof m.topics === "object" ? m.topics : {};
      if (!m.topics) errs.push("no topics");
      for (const [tid, t] of Object.entries(topics)) {
        const w = `topics.${tid}`;
        if (!at.has(tid)) {
          errs.push(`${w}: no such topic in the course`);
          continue;
        }
        if (t.icon !== undefined && (typeof t.icon !== "string" || !t.icon.trim() || len(t.icon) > 2)) errs.push(`${w}: icon should be one emoji`);
        if (t.img !== undefined && (typeof t.img !== "string" || !/^\/school\/map\/art\/[\w./-]+\.(png|webp|svg|jpg)$/.test(t.img) || !existsSync(join(ROOT, "public", t.img)))) errs.push(`${w}: img must be an existing file under /school/map/art/`);
        for (const k of ["label", "labelTh"]) {
          if (t[k] === undefined) continue;
          if (typeof t[k] !== "string" || !t[k].trim()) errs.push(`${w}: empty ${k}`);
          else if (len(t[k]) > 22) errs.push(`${w}: ${k} "${t[k]}" is over 22 characters`);
        }
        if (t.labelTh !== undefined && !/[\u0E00-\u0E7F]/.test(t.labelTh)) errs.push(`${w}: labelTh has no Thai`);
        if (t.needs !== undefined) {
          if (!Array.isArray(t.needs)) errs.push(`${w}: needs must be a list`);
          else
            for (const n of t.needs) {
              if (!at.has(n)) errs.push(`${w}: needs ${n}, which isn't in the course`);
              else if (at.get(n) >= at.get(tid)) errs.push(`${w}: needs ${n}, which isn't an earlier topic`);
            }
          if (new Set(t.needs).size !== t.needs.length) errs.push(`${w}: needs lists a topic twice`);
        }
      }
      // cycles (impossible while needs only point backwards, but checked on their own)
      const state = new Map();
      const visit = (tid, path) => {
        if (state.get(tid) === 1) return errs.push(`needs cycle: ${[...path, tid].join(" → ")}`);
        if (state.get(tid) === 2) return;
        state.set(tid, 1);
        for (const n of topics[tid]?.needs ?? []) if (at.has(n)) visit(n, [...path, tid]);
        state.set(tid, 2);
      };
      for (const tid of Object.keys(topics)) visit(tid, []);
      const missing = order.filter((t) => !topics[t]);
      if (missing.length) warns.push(`no picture/label for ${missing.join(", ")} (falls back to the subject picture)`);
      const nLocked = order.filter((t) => topics[t]?.needs?.length).length;
      locked += nLocked;
      open += order.length - nLocked;
    }
    if (errs.length) {
      failed++;
      console.log(`✗ map/${id}: ${errs.length} errors`);
      for (const e of errs.slice(0, 40)) console.log(`   ${e}`);
    }
    for (const w of warns) console.log(`   ⚠ map/${id}: ${w}`);
  }
  const without = ready.filter((id) => !mapFiles.includes(`${id}.json`));
  for (const id of without) console.log(`   ⚠ map/${id}: ready course has no map overlay (subject picture, all open)`);
  console.log(`Course maps: ${mapFiles.length - failed}/${mapFiles.length} overlays OK; ${locked} topics with prerequisites, ${open} open from the start; ${without.length} ready course(s) without an overlay.`);
  return failed;
}
