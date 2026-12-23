// Checks teacher-led class files before they are merged into a course.
//   node scripts/check-lecture.mjs g2-math            (every content-review/lecture/g2-math/tNN.json)
//   node scripts/check-lecture.mjs g2-math t05 t07    (only those topics)
// Same rules as verify-school ("lecture") plus spoken-line length and fraction syntax. Exit 1 on any error.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const [courseId, ...only] = process.argv.slice(2);
if (!courseId) throw new Error("usage: check-lecture.mjs <course> [topic ...]");
const course = JSON.parse(readFileSync(join(ROOT, "public", "school", `${courseId}.json`), "utf8"));
const grade = Number(/^g(\d+)/.exec(courseId)[1]);
const limit = grade <= 2 ? 16 : grade <= 4 ? 20 : 26;
const dir = join(ROOT, "content-review", "lecture", courseId);
const topics = Object.fromEntries(course.units.flatMap((u) => u.topics).map((t) => [t.id, t]));
const ids = (only.length ? only : existsSync(dir) ? readdirSync(dir).filter((f) => /^t\d+\.json$/.test(f)).map((f) => f.slice(0, -5)) : []).sort();
const MOODS = new Set(["hype", "excited", "curious", "suspense", "calm", "sad"]);
const VIS = new Set(["big", "blocks", "line", "table", "emoji"]);
const words = (s) => s.replace(/\[\[[^\]]*\]\]/g, "x").trim().split(/\s+/).filter(Boolean).length;
let errors = 0;
let warns = 0;
const bad = (id, m) => (errors++, console.log(`✗ ${courseId} ${id}: ${m}`));
const warn = (id, m) => (warns++, console.log(`warn ${courseId} ${id}: ${m}`));

function rich(id, at, s) {
  if (typeof s !== "string" || !s.trim()) return bad(id, `${at}: empty or not text`);
  for (const m of s.match(/\[\[[^\]]*\]\]/g) ?? []) if (!/^\[\[(-?\d+ )?-?[\w.]+\/[\w.]+\]\]$/.test(m)) bad(id, `${at}: bad fraction ${m} (use [[3/4]] or [[2 3/4]], digits only)`);
  if (/\[\[(?![^\]]*\]\])/.test(s) || /(?<!\])\]\](?!\])/.test(s) && !/\[\[/.test(s)) bad(id, `${at}: unbalanced [[ ]]`);
}
function spoken(id, at, s, max) {
  const t = s.replace(/\[\[(-?\d+ )?([\w.-]+)\/([\w.]+)\]\]/g, "$1$2 over $3").replace(/\*\*|__/g, "");
  if (/[×÷=<>%²³]|\bcm2\b/.test(t)) warn(id, `${at}: symbol in spoken text, write the word (times, divided by, per cent, squared): "${t.slice(0, 50)}"`);
  if (/\d{7,}/.test(t)) warn(id, `${at}: very long number`);
  if (words(t) > max) warn(id, `${at}: ${words(t)} words (limit ${max}): "${t.slice(0, 40)}…"`);
}

for (const id of ids) {
  const t = topics[id];
  const f = join(dir, `${id}.json`);
  if (!t) { bad(id, "no such topic in the course"); continue; }
  if (!existsSync(f)) { bad(id, "file missing"); continue; }
  let L;
  try { L = JSON.parse(readFileSync(f, "utf8")); } catch (e) { bad(id, `not valid JSON: ${e.message}`); continue; }
  if (!Array.isArray(L) || L.length < 30 || L.length > 80) { bad(id, `needs 30–80 beats (has ${Array.isArray(L) ? L.length : "none"})`); continue; }
  if (!("part" in L[0])) bad(id, "must start with a part");
  const partIdx = L.map((b, k) => ("part" in b ? k : -1)).filter((k) => k >= 0);
  if (partIdx.length < 3 || partIdx.length > 6) bad(id, `needs 3–6 parts (has ${partIdx.length})`);
  const covered = new Set();
  partIdx.forEach((k, pi) => {
    const end = pi + 1 < partIdx.length ? partIdx[pi + 1] : L.length;
    const body = L.slice(k + 1, end);
    const recap = pi === partIdx.length - 1;
    const goals = L[k].goals ?? [];
    rich(id, `part ${pi + 1}`, L[k].part);
    if (!recap && !goals.length) bad(id, `part ${pi + 1}: needs goals: [..] (1-based goal numbers it teaches)`);
    for (const g of goals) { if (!Number.isInteger(g) || g < 1 || g > t.goals.length) bad(id, `part ${pi + 1}: goal ${g} does not exist`); covered.add(g); }
    if (!recap && !body.some((b) => "ask" in b)) bad(id, `part ${pi + 1}: needs a check-in question`);
    if (!recap && !body.some((b) => b.show)) bad(id, `part ${pi + 1}: needs a picture/board (show)`);
    if (!recap && body.length < 4) warn(id, `part ${pi + 1}: only ${body.length} beats`);
  });
  t.goals.forEach((_, gi) => { if (!covered.has(gi + 1)) bad(id, `goal ${gi + 1} ("${t.goals[gi].slice(0, 40)}") is not taught by any part`); });
  let asks = 0;
  const qs = new Set();
  L.forEach((b, k) => {
    const at = `beat ${k + 1}`;
    if ("part" in b) return;
    if (b.who !== "teacher") bad(id, `${at}: only "teacher" speaks (got "${b.who}")`);
    if (b.mood !== undefined && !MOODS.has(b.mood)) bad(id, `${at}: bad mood "${b.mood}"`);
    if ("ask" in b) {
      asks++;
      rich(id, `${at} ask`, b.ask);
      spoken(id, `${at} ask`, b.ask, limit + 6);
      if (qs.has(b.ask)) bad(id, `${at}: same question asked twice`);
      qs.add(b.ask);
      if (!Array.isArray(b.options) || b.options.length < 2 || b.options.length > 4) bad(id, `${at}: 2–4 options`);
      else {
        b.options.forEach((o, j) => rich(id, `${at} option ${j + 1}`, o));
        if (new Set(b.options).size !== b.options.length) bad(id, `${at}: options must differ`);
      }
      if (!Number.isInteger(b.answer) || b.answer < 0 || b.answer >= (b.options?.length ?? 0)) bad(id, `${at}: bad answer index`);
      if (!b.yes || !b.no) bad(id, `${at}: needs yes and no`);
      else { rich(id, `${at} yes`, b.yes); rich(id, `${at} no`, b.no); spoken(id, `${at} yes`, b.yes, limit + 8); spoken(id, `${at} no`, b.no, limit + 8); }
      if (/\b(the answer is|answer) [A-D]\b/i.test(`${b.yes} ${b.no}`)) bad(id, `${at}: do not name an option letter`);
    } else { rich(id, at, b.text); spoken(id, at, b.text, limit + 4); }
    if (b.show) {
      const s = b.show;
      if (!VIS.has(s.type)) bad(id, `${at}: bad show type ${s.type}`);
      if (s.type === "big") rich(id, `${at} big`, s.text);
      if (s.type === "table" && !(s.table?.header?.length && s.table?.rows?.length && s.table.rows.every((r) => r.length === s.table.header.length))) bad(id, `${at}: table rows must match header width`);
      if (s.type === "blocks" && ![s.h, s.t, s.o].every((x) => Number.isInteger(x) && x >= 0 && x <= 20)) bad(id, `${at}: blocks h/t/o whole numbers 0–20`);
      if (s.type === "line" && !(s.to > s.from && s.step > 0 && (s.to - s.from) / s.step <= 60)) bad(id, `${at}: bad number line`);
      if (s.type === "emoji" && typeof s.text !== "string") bad(id, `${at}: emoji needs text`);
    }
  });
  if (asks < 8) bad(id, `needs 8+ check-in questions (has ${asks})`);
  console.log(`${errors ? "…" : "ok "} ${courseId} ${id}: ${L.length} beats, ${partIdx.length} parts, ${asks} questions`);
}
console.log(`\ncheck-lecture ${courseId}: ${ids.length} topic(s), ${errors} error(s), ${warns} warning(s)`);
process.exit(errors ? 1 : 0);
