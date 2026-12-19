// Round 4 (exam style) for g2-math. Rounds 2 and 3 stay (applyRounds only writes the rounds present in the banks).
//   node scripts/gen-rounds/g2-math-r4.mjs   then   npm run verify:school -- g2-math
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, rng, applyRounds } from "./lib.mjs";
import { t01, t02, t03, t04, t05 } from "./g2-math-r4-a.mjs";
import { t06, t07, t08, t09, t10 } from "./g2-math-r4-b.mjs";
import { t11, t12, t13, t14 } from "./g2-math-r4-c.mjs";

const T = { t01, t02, t03, t04, t05, t06, t07, t08, t09, t10, t11, t12, t13, t14 };
const course = JSON.parse(readFileSync(join(ROOT, "public", "school", "g2-math.json"), "utf8"));
// stems already in the course (practice, check, rounds 2 and 3); round 4 itself is rewritten
const used = new Set();
for (const u of course.units)
  for (const t of u.topics) {
    for (const q of [...t.practice, ...t.check]) used.add(String(q.stem).trim().toLowerCase());
    (t.levels ?? []).forEach((l, i) => { if (i < 2) for (const q of l.practice) used.add(String(q.stem).trim().toLowerCase()); });
  }
const N = 17;
const banks = {};
let typedShort = [];
for (const [id, temps] of Object.entries(T)) {
  const r = rng([...("g2-math-r4" + id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 11));
  const out = [];
  let k = 0, guard = 0;
  while (out.length < N && guard++ < 6000) {
    const q = temps[k++ % temps.length](r);
    if (!q) continue;
    const key = String(q.stem).trim().toLowerCase();
    if (used.has(key)) continue;
    used.add(key);
    out.push(q);
  }
  const typed = out.filter((q) => q.kind !== "choice").length;
  if (typed * 2 < out.length) typedShort.push(`${id}: ${typed}/${out.length} typed`);
  if (out.length < 15) typedShort.push(`${id}: only ${out.length} questions`);
  banks[id] = { 4: out };
}
applyRounds("g2-math", banks);
if (typedShort.length) console.log("CHECK:", typedShort.join("; "));
