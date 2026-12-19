import { writeRounds } from "./lib.mjs";
import { t01, t02, t03, t04, t05 } from "./g4-math-a.mjs";
const G = { t01, t02, t03, t04, t05 };
try { const b = await import("./g4-math-b.mjs"); Object.assign(G, b.default ?? b); } catch (e) { if (e.code !== "ERR_MODULE_NOT_FOUND") throw e; }
try { const b = await import("./g4-math-c.mjs"); Object.assign(G, b.default ?? b); } catch (e) { if (e.code !== "ERR_MODULE_NOT_FOUND") throw e; }
writeRounds("g4-math", G);
