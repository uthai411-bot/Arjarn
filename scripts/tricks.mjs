// Memory and exam tricks for maths topics ("🪄 Trick time").
//   node scripts/tricks.mjs check [course ...]    validates content-review/tricks/<course>.json
//   node scripts/tricks.mjs merge [course ...]    validates, then writes each topic's `tricks` into public/school/<course>.json
//   node scripts/tricks.mjs dump <course> <topic>  prints a topic's goals, tricks and every question with its answer
//   node scripts/tricks.mjs exam <course> [topic …] validates the exam coach files content-review/tricks/exam/<course>/<topic>.json
// merge also writes each topic's `exam` (spot, traps, check, try) when its file is there. Brief: content-review/tricks/exam/BRIEF.md
// File: { "t05": [ { name, emoji, say, steps[2-4], example {q, steps}, when, why, class: Beat[], proof: [[python, value], ...] } ] }
// `proof` holds the sums behind the trick; every one is worked out here and it is not published.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadPyodide } from "pyodide";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(ROOT, "content-review", "tricks");
const [cmd, ...want] = process.argv.slice(2);
if (!["check", "merge", "exam", "dump"].includes(cmd)) throw new Error("usage: tricks.mjs check|merge [course ...] | exam <course> [topic ...] | dump <course> <topic>");
if (cmd === "dump") {
  const [id, tid] = want;
  const t = JSON.parse(readFileSync(join(ROOT, "public", "school", `${id}.json`), "utf8")).units.flatMap((u) => u.topics).find((x) => x.id === tid);
  const cut = (s) => String(s ?? "").replace(/<svg[\s\S]*?<\/svg>/g, "[picture]").replace(/\s+/g, " ");
  const q = (x) => `- ${cut(x.stem)}${x.figure || x.svg ? " [has a picture]" : ""}${x.choices || x.options ? ` {${(x.choices ?? x.options).map(cut).join(" | ")}}` : ""} → ${cut([].concat(x.answer ?? x.accept ?? x.accepted ?? x.answers ?? []).join(" / "))}`;
  console.log(`${t.id} ${t.title}\nGOALS\n${t.goals.join("\n")}\nTRICKS\n${JSON.stringify((t.tricks ?? []).map(({ class: c, ...k }) => ({ ...k, class: c.map((b) => b.text ?? { ask: b.ask, options: b.options, answer: b.answer, yes: b.yes, no: b.no }) })), null, 1)}\nQUESTIONS`);
  for (const x of [...t.practice, ...t.check, ...(t.levels ?? []).flatMap((l) => l.practice ?? [])]) console.log(q(x));
  process.exit(0);
}
const only = cmd === "exam" ? want.splice(1) : [];
const ids = want.length ? want : readdirSync(DIR).filter((f) => /^g\d+-.*\.json$/.test(f)).map((f) => f.slice(0, -5));
const py = await loadPyodide();
const proofErrors = (proof) => {
  const out = [];
  for (const [sum, value] of proof ?? []) {
    let got;
    try { got = Number(py.runPython(`float(${sum})`)); } catch { out.push(`proof ${sum} does not run`); continue; }
    if (Math.abs(got - Number(value)) > 1e-6 * Math.max(1, Math.abs(got))) out.push(`proof ${sum} is ${got}, not ${value}`);
  }
  return out;
};
/** The exam coach part of a topic: how to spot the question, traps, a quick check, three questions to try. */
function examErrors(e, trickNames, young) {
  const out = [];
  const str = (v) => typeof v === "string" && v.trim();
  if (!(e?.spot?.length >= 2 && e.spot.length <= 5) || !e.spot.every((x) => str(x.see) && str(x.use))) out.push("spot needs 2–5 { see, use }");
  if (!(e?.traps?.length >= 2 && e.traps.length <= 3) || !e.traps.every((x) => str(x.wrong) && str(x.fix))) out.push("traps needs 2–3 { wrong, fix }");
  if (!str(e?.check)) out.push("needs check");
  if (e?.try?.length !== 3) out.push("try needs 3 questions");
  for (const [i, x] of (e?.try ?? []).entries()) {
    if (!str(x.q) || !(x.options?.length === 4 || (young && x.options?.length === 3)) || new Set(x.options).size !== x.options.length || !Number.isInteger(x.answer) || x.answer < 0 || x.answer >= x.options.length) out.push(`try ${i + 1}: needs q, ${young ? "3 or 4" : 4} different options and an answer index`);
    if (!(x.steps?.length >= 2 && x.steps.length <= 4)) out.push(`try ${i + 1}: needs 2–4 steps`);
    if (x.trick && !trickNames.includes(x.trick)) out.push(`try ${i + 1}: no trick called "${x.trick}"`);
  }
  if (new Set((e?.try ?? []).map((x) => x.answer)).size < 2) out.push("try: put the answers in different positions");
  if (!(e?.proof?.length >= 3)) out.push("proof needs a sum for each try question");
  const bad = /\[\[(?!(-?\d+ )?-?[\w.]+\/[\w.]+\]\])/.exec(JSON.stringify({ ...e, proof: 0 }));
  if (bad) out.push(`a fraction is not written [[a/b]]: ${JSON.stringify({ ...e, proof: 0 }).slice(bad.index, bad.index + 25)}`);
  return [...out, ...proofErrors(e?.proof)];
}
const examFile = (id, tid) => join(DIR, "exam", id, `${tid}.json`);
const plain = (s) => s.replace(/\[\[(-?\d+ )?([\w.-]+)\/([\w.]+)\]\]/g, "$1$2 over $3").replace(/\*\*|__/g, "");
const words = (s) => plain(s).split(/\s+/).filter(Boolean).length;
/** One trick on its own: every part is there, the spoken lines are short and without signs, the sums are right. */
function trickErrors(k, limit, lang) {
  const out = [];
  const bad = (m) => out.push(`"${k.name}": ${m}`);
  for (const f of ["name", "emoji", "say", "when", "why"]) if (typeof k[f] !== "string" || !k[f].trim()) bad(`needs ${f}`);
  if (!Array.isArray(k.steps) || k.steps.length < 2 || k.steps.length > 4) bad("needs 2–4 steps");
  if (!k.example?.q || !k.example?.steps?.length) bad("needs an example with steps");
  if (!Array.isArray(k.class) || k.class.length < 3 || k.class.length > 6) bad("class needs 3–6 lines");
  else {
    if (!k.class.some((b) => b.ask)) bad("class needs a quick question");
    if (!k.class.some((b) => b.show)) bad("class needs a board (show)");
    for (const b of k.class) {
      if (b.who !== "teacher") bad("only the teacher speaks in class");
      if (b.ask && (!(b.options?.length >= 2 && b.options.length <= 4) || !(b.answer >= 0 && b.answer < b.options.length) || !b.yes || !b.no)) bad("class question needs 2–4 options, answer, yes and no");
      for (const s of [b.text, b.ask, b.yes, b.no]) {
        if (!s) continue;
        if (lang === "en" && words(s) > limit + 4) bad(`${words(s)} words in one spoken line (limit ${limit + 4}): ${s.slice(0, 50)}`);
        if (/[×÷=<>%²³√+−]/.test(plain(s))) bad(`a sign in a spoken line, write the word: ${s.slice(0, 60)}`);
      }
    }
  }
  const frac = /\[\[(?!(-?\d+ )?-?[\w.]+\/[\w.]+\]\])/.exec(JSON.stringify({ ...k, proof: 0, class: k.class?.map((b) => ({ ...b, show: 0 })) }));
  if (frac) bad("a fraction is not written [[a/b]]");
  if (!Array.isArray(k.proof) || !k.proof.length) bad("needs proof sums");
  for (const m of proofErrors(k.proof)) bad(m);
  return out;
}
let errors = 0;
for (const id of ids) {
  const file = join(ROOT, "public", "school", `${id}.json`);
  const raw = readFileSync(file, "utf8");
  const course = JSON.parse(raw);
  const topics = new Map(course.units.flatMap((u) => u.topics).map((t) => [t.id, t]));
  const data = existsSync(join(DIR, `${id}.json`)) ? JSON.parse(readFileSync(join(DIR, `${id}.json`), "utf8")) : {};
  const grade = Number(/^g(\d+)/.exec(id)[1]);
  const limit = grade <= 2 ? 20 : grade <= 4 ? 24 : 30;
  if (cmd === "exam") {
    for (const tid of only.length ? only : Object.keys(data)) {
      if (!existsSync(examFile(id, tid))) { errors++; console.log(`✗ ${id} ${tid}: no exam file`); continue; }
      let f;
      try { f = JSON.parse(readFileSync(examFile(id, tid), "utf8")); } catch (e) { errors++; console.log(`✗ ${id} ${tid}: ${e.message}`); continue; }
      const now = data[tid] ?? [];
      const list = topics.has(tid) ? examErrors(f.exam, [...now.map((k) => k.name), ...(f.newTricks ?? []).map((k) => k.name)], grade <= 2) : ["no such topic"];
      for (const x of f.edits ?? []) {
        const k = now.find((t) => t.name === x.trick);
        const at = String(x.path).split(".").reduce((o, key) => o?.[key], k);
        if (!k) list.push(`edit: no trick "${x.trick}"`);
        else if (x.old === null ? !Array.isArray(at) : at !== x.old && at !== x.new) list.push(`edit ${x.trick} ${x.path}: old text does not match`);
      }
      for (const k of f.newTricks ?? []) list.push(...trickErrors(k, limit, course.lang));
      const total = now.length + (f.newTricks ?? []).filter((k) => !k.replaces && !now.some((t) => t.name === k.name)).length;
      if (total < 1 || total > 3) list.push(`${total} tricks: a topic needs 1–3`);
      for (const m of list) { errors++; console.log(`✗ ${id} ${tid}: ${m}`); }
    }
    continue;
  }
  const names = new Set();
  let n = 0;
  for (const [tid, tricks] of Object.entries(data)) {
    const bad = (m) => (errors++, console.log(`✗ ${id} ${tid}: ${m}`));
    if (!topics.has(tid)) { bad("no such topic"); continue; }
    if (!Array.isArray(tricks) || tricks.length < 1 || tricks.length > 3) { bad("needs 1–3 tricks"); continue; }
    for (const k of tricks) {
      n++;
      if (names.has(k.name)) bad(`"${k.name}": name used twice in the course`);
      names.add(k.name);
      for (const m of trickErrors(k, limit, course.lang)) bad(m);
    }
    if (existsSync(examFile(id, tid))) for (const m of examErrors(JSON.parse(readFileSync(examFile(id, tid), "utf8")).exam, tricks.map((k) => k.name), grade <= 2)) bad(`exam: ${m}`);
  }
  if (cmd === "merge" && !errors) {
    for (const [tid, tricks] of Object.entries(data)) topics.get(tid).tricks = tricks.map(({ proof, ...k }) => k);
    for (const tid of Object.keys(data))
      if (existsSync(examFile(id, tid))) {
        const { proof, ...exam } = JSON.parse(readFileSync(examFile(id, tid), "utf8")).exam;
        topics.get(tid).exam = exam;
      }
    let out = JSON.stringify(course, null, 2);
    if (raw.includes("\r\n")) out = out.replace(/\n/g, "\r\n");
    writeFileSync(file, out);
  }
  console.log(`${id}: ${Object.keys(data).length} topics, ${n} tricks${cmd === "merge" && !errors ? ", merged" : ""}`);
}
console.log(errors ? `${errors} error(s)` : "tricks ok");
process.exit(errors ? 1 : 0);
