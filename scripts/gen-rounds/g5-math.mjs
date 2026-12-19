// g5-math Rounds 2 and 3 (EP maths G5). Run: node scripts/gen-rounds/g5-math.mjs
import { writeRounds } from "./lib.mjs";
const G = {};
for (const f of ["a", "b", "c", "d"]) {
  try { Object.assign(G, await import(`./g5-math-${f}.mjs`)); } catch (e) { if (e.code !== "ERR_MODULE_NOT_FOUND") throw e; }
}
for (const k of Object.keys(G)) if (!/^t\d\d$/.test(k)) delete G[k];
writeRounds("g5-math", G);
