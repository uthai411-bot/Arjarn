// Rounds 2, 3 and 4 for the new g1-math topics t15-t21.
//   node scripts/gen-rounds/g1-math-new.mjs   (topics)   then   node scripts/gen-rounds/g1-math-new-rounds.mjs
import { rng, fill, usedStems } from "./g1-math-new-lib.mjs";
import { applyRounds } from "./lib.mjs";
import A from "./g1-math-new-a.mjs";
import B from "./g1-math-new-b.mjs";
import C from "./g1-math-new-c.mjs";

const makers = { ...A, ...B, ...C };
const ids = Object.keys(makers);
const used = usedStems("g1-math", ids);
const banks = {};
for (const id of ids) {
  banks[id] = {};
  for (const round of [2, 3, 4]) {
    const seed = [...(id + round)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 11);
    const r = rng(seed);
    const qs = fill(r, used, makers[id][round], 25);
    banks[id][round] = qs;
    const typed = qs.filter((q) => q.kind !== "choice").length;
    console.log(`${id} R${round}: ${qs.length} questions (${typed} typed)`);
  }
}
applyRounds("g1-math", banks);
