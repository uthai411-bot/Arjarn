// g4-math Round 4 (exam style), 16 questions per topic. Rounds 2 and 3 stay as they are.
//   node scripts/gen-rounds/g4-math-r4.mjs   then   npm run verify:school -- g4-math
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, applyRounds, rng } from "./lib.mjs";
import { t01, t02, t03, t04, t05 } from "./g4-math-r4-a.mjs";
import { t06, t07, t08, t09, t10 } from "./g4-math-r4-b.mjs";
import { t11, t12, t13, t14 } from "./g4-math-r4-c.mjs";

const T = { t01, t02, t03, t04, t05, t06, t07, t08, t09, t10, t11, t12, t13, t14 };
const course = JSON.parse(readFileSync(join(ROOT, "public", "school", "g4-math.json"), "utf8"));
const used = new Set();
for (const u of course.units)
  for (const t of u.topics) {
    for (const q of [...t.practice, ...t.check]) used.add(String(q.stem).trim().toLowerCase());
    (t.levels ?? []).forEach((l, i) => { if (i < 2) for (const q of l.practice) used.add(String(q.stem).trim().toLowerCase()); });
  }
const N = 17;
const banks = {};
const notes = [];
for (const [id, temps] of Object.entries(T)) {
  const r = rng([...("g4-math-r4" + id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 11));
  const out = [];
  let k = 0, guard = 0;
  while (out.length < N && guard++ < 6000) {
    const q = temps[k++ % temps.length](r);
    if (!q) continue;
    if (q.kind === "choice" && q.options.length !== 4) continue;
    const key = String(q.stem).trim().toLowerCase();
    if (used.has(key)) continue;
    used.add(key);
    out.push(q);
  }
  const typed = out.filter((q) => q.kind !== "choice").length;
  if (typed * 2 < out.length) notes.push(`${id}: ${typed}/${out.length} typed`);
  if (out.length < 15) notes.push(`${id}: only ${out.length} questions`);
  banks[id] = { 4: out };
}
applyRounds("g4-math", banks);
if (notes.length) console.log("CHECK:", notes.join("; "));
