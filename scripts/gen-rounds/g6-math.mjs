// g6-math Rounds 2, 3 (core, challenge) and 4 (exam style). Run: node scripts/gen-rounds/g6-math.mjs
//   then: npm run -s verify:school -- g6-math
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, writeRounds, applyRounds, rng } from "./lib.mjs";
import { T, MIX, fixQ } from "./g6-math-lib.mjs";

const D = {};
for (const f of ["a", "b", "c"]) {
  try { Object.assign(D, await import(`./g6-math-${f}.mjs`)); } catch (e) { if (e.code !== "ERR_MODULE_NOT_FOUND") throw e; }
}
const PRIOR = D.PRIOR ?? [];
const ids = Object.keys(D).filter((k) => /^t\d\d$/.test(k)).sort();

// Rounds 2 and 3
const G = {};
for (const id of ids) { const t2 = T(...D[id][2]), t3 = T(...D[id][3]); G[id] = { 2: (r) => fixQ(t2(r)), 3: (r) => fixQ(t3(r)) }; }
writeRounds("g6-math", G);

// Round 4
const course = JSON.parse(readFileSync(join(ROOT, "public", "school", "g6-math.json"), "utf8"));
const used = new Set();
for (const u of course.units)
  for (const t of u.topics) {
    for (const q of [...t.practice, ...t.check]) used.add(String(q.stem).trim().toLowerCase());
    (t.levels ?? []).forEach((l, i) => { if (i < 2) for (const q of l.practice) used.add(String(q.stem).trim().toLowerCase()); });
  }
const N = 17;
const banks = {};
const notes = [];
ids.forEach((id, ti) => {
  const earlier = ids.slice(0, ti);
  const pool = earlier.length ? earlier.flatMap((e) => [...D[e][2], ...D[e][3], ...D[e][3]]) : PRIOR;
  const mix = (r) => r.pick(pool)(r);
  const temps = D[id][4].map((f) => (f === MIX ? mix : f));
  const r = rng([...("g6-math-r4" + id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 11));
  const out = [];
  let k = 0, guard = 0;
  while (out.length < N && guard++ < 8000) {
    let q;
    try { q = temps[k++ % temps.length](r); } catch (e) { throw new Error(`${id} R4 template ${(k - 1) % temps.length}: ${e.message}`); }
    if (!q) continue;
    fixQ(q);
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
});
applyRounds("g6-math", banks);
if (notes.length) console.log("CHECK:", notes.join("; "));
