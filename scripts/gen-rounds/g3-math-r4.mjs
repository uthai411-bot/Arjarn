// Round 4 (exam style) for g3-math, all 14 topics. Rounds 2 and 3 are left as they are (applyRounds keeps them).
//   node scripts/gen-rounds/g3-math-r4.mjs   then   npm run verify:school -- g3-math
import { applyRounds } from "./lib.mjs";
import { buildR4 } from "./g3-math-r4-lib.mjs";
import * as A from "./g3-math-r4-a.mjs";
let B = {};
try { B = await import("./g3-math-r4-b.mjs"); } catch (e) { if (!String(e.message).includes("g3-math-r4-b")) throw e; }
const seedOf = (id) => [...("g3-math-r4" + id)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 11);
const banks = {};
import { readFileSync } from "node:fs";
const used = new Set();
{ const course = JSON.parse(readFileSync(new URL("../../public/school/g3-math.json", import.meta.url), "utf8"));
  for (const u of course.units) for (const t of u.topics) for (const q of [...t.practice, ...t.check, ...(t.levels ?? []).slice(0, 2).flatMap((l) => l.practice)]) used.add(String(q.stem).trim().toLowerCase()); }
for (const [id, fns] of Object.entries({ ...A, ...B })) if (/^t\d\d$/.test(id)) banks[id] = { 4: buildR4(id, fns, seedOf(id), used) };
if (process.env.DUMP) { for (const [id, b] of Object.entries(banks)) { console.log("##", id); b[4].forEach((q, i) => console.log(`${i + 1}. [${q.kind}] ${q.stem}\n    => ${q.kind === "choice" ? q.options.map((o, k) => (k === q.answer ? "*" : "") + o).join(" | ") : q.kind === "number" ? q.answer : q.answers[0]}`)); } }
else applyRounds("g3-math", banks);
