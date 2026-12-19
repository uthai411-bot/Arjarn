// Round 4 (exam style) for g5-math. Rounds 2 and 3 stay (applyRounds keeps them).
//   node scripts/gen-rounds/g5-math-r4.mjs   then   npm run verify:school -- g5-math      (DUMP=1 to preview)
import { applyRounds } from "./lib.mjs";
import { buildR4 } from "./g5-math-r4-lib.mjs";
import * as A from "./g5-math-r4-a.mjs";
import * as B from "./g5-math-r4-b.mjs";
import { readFileSync } from "node:fs";
const seedOf = (id) => [...("g5-math-r4" + id)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 11);
const banks = {};
const used = new Set();
{ const course = JSON.parse(readFileSync(new URL("../../public/school/g5-math.json", import.meta.url), "utf8"));
  for (const u of course.units) for (const t of u.topics) for (const q of [...t.practice, ...t.check, ...(t.levels ?? []).slice(0, 2).flatMap((l) => l.practice)]) used.add(String(q.stem).trim().toLowerCase()); }
for (const [id, fns] of Object.entries({ ...A, ...B })) if (/^t\d\d$/.test(id)) banks[id] = { 4: buildR4(id, fns, seedOf(id), used) };
if (process.env.DUMP) { for (const [id, b] of Object.entries(banks)) { console.log("##", id, b[4].length); b[4].forEach((q, i) => console.log(`${i + 1}. [${q.kind}] ${q.stem.replace(/\n/g, " / ")}\n    => ${q.kind === "choice" ? q.options.map((o, k) => (k === q.answer ? "*" : "") + o).join(" | ") : q.kind === "number" ? q.answer : q.answers[0]}`)); } }
else applyRounds("g5-math", banks);
