// Memory and exam tricks for maths topics ("🪄 Trick time").
//   node scripts/tricks.mjs check [course ...]    validates content-review/tricks/<course>.json
//   node scripts/tricks.mjs merge [course ...]    validates, then writes each topic's `tricks` into public/school/<course>.json
// File: { "t05": [ { name, emoji, say, steps[2-4], example {q, steps}, when, why, class: Beat[], proof: [[python, value], ...] } ] }
// `proof` holds the sums behind the trick; every one is worked out here and it is not published.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadPyodide } from "pyodide";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(ROOT, "content-review", "tricks");
const [cmd, ...want] = process.argv.slice(2);
if (!["check", "merge"].includes(cmd)) throw new Error("usage: tricks.mjs check|merge [course ...]");
const ids = want.length ? want : readdirSync(DIR).filter((f) => /^g\d+-.*\.json$/.test(f)).map((f) => f.slice(0, -5));
const py = await loadPyodide();
const plain = (s) => s.replace(/\[\[(-?\d+ )?([\w.-]+)\/([\w.]+)\]\]/g, "$1$2 over $3").replace(/\*\*|__/g, "");
const words = (s) => plain(s).split(/\s+/).filter(Boolean).length;
let errors = 0;
for (const id of ids) {
  const file = join(ROOT, "public", "school", `${id}.json`);
  const raw = readFileSync(file, "utf8");
  const course = JSON.parse(raw);
  const topics = new Map(course.units.flatMap((u) => u.topics).map((t) => [t.id, t]));
  const data = JSON.parse(readFileSync(join(DIR, `${id}.json`), "utf8"));
  const grade = Number(/^g(\d+)/.exec(id)[1]);
  const limit = grade <= 2 ? 20 : grade <= 4 ? 24 : 30;
  const names = new Set();
  let n = 0;
  for (const [tid, tricks] of Object.entries(data)) {
    const bad = (m) => (errors++, console.log(`✗ ${id} ${tid}: ${m}`));
    if (!topics.has(tid)) { bad("no such topic"); continue; }
    if (!Array.isArray(tricks) || tricks.length < 1 || tricks.length > 3) { bad("needs 1–3 tricks"); continue; }
    for (const k of tricks) {
      n++;
      const at = `"${k.name}"`;
      for (const f of ["name", "emoji", "say", "when", "why"]) if (typeof k[f] !== "string" || !k[f].trim()) bad(`${at}: needs ${f}`);
      if (names.has(k.name)) bad(`${at}: name used twice in the course`);
      names.add(k.name);
      if (!Array.isArray(k.steps) || k.steps.length < 2 || k.steps.length > 4) bad(`${at}: needs 2–4 steps`);
      if (!k.example?.q || !k.example?.steps?.length) bad(`${at}: needs an example with steps`);
      if (!Array.isArray(k.class) || k.class.length < 3 || k.class.length > 6) bad(`${at}: class needs 3–6 lines`);
      else {
        if (!k.class.some((b) => b.ask)) bad(`${at}: class needs a quick question`);
        if (!k.class.some((b) => b.show)) bad(`${at}: class needs a board (show)`);
        for (const b of k.class) {
          for (const s of [b.text, b.ask, b.yes, b.no]) {
            if (!s) continue;
            if (course.lang === "en" && words(s) > limit + 4) bad(`${at}: ${words(s)} words in one spoken line (limit ${limit + 4}): ${s.slice(0, 50)}`);
            if (/[×÷=<>%²³√+−]/.test(plain(s))) bad(`${at}: a sign in a spoken line, write the word: ${s.slice(0, 60)}`);
          }
        }
      }
      if (!Array.isArray(k.proof) || !k.proof.length) bad(`${at}: needs proof sums`);
      for (const [sum, value] of k.proof ?? []) {
        let got;
        try { got = Number(py.runPython(`float(${sum})`)); } catch (e) { bad(`${at}: proof ${sum} does not run`); continue; }
        if (Math.abs(got - Number(value)) > 1e-6 * Math.max(1, Math.abs(got))) bad(`${at}: proof ${sum} is ${got}, not ${value}`);
      }
    }
  }
  if (cmd === "merge" && !errors) {
    for (const [tid, tricks] of Object.entries(data)) topics.get(tid).tricks = tricks.map(({ proof, ...k }) => k);
    let out = JSON.stringify(course, null, 2);
    if (raw.includes("\r\n")) out = out.replace(/\n/g, "\r\n");
    writeFileSync(file, out);
  }
  console.log(`${id}: ${Object.keys(data).length} topics, ${n} tricks${cmd === "merge" && !errors ? ", merged" : ""}`);
}
console.log(errors ? `${errors} error(s)` : "tricks ok");
process.exit(errors ? 1 : 0);
