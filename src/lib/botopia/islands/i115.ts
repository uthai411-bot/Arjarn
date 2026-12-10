// Island 115 "Lambda Lagoon" (G12, island 1 of 12: Code Craft 3: Paths, Machines and Safety (exam year)).
// Topic: Functional style: lambda, comprehensions and pure functions
// Strands: PRG, ALG. Theme: harbor. Full brief: docs/botopia-islands.json ("115").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 115.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a loop that builds squares of even catches and its one-line comprehension. Predict both results.
//   2. Practice (py2, fill-gap): Fill 3 lambdas: sort catches by (weight desc, name), keep fresh ones, map to 'name:weight'.
//   3. Twist (py2, refactor-to-par): A 20-line loop-heavy report must fit 8 lines (parRequired) with comprehensions and sorted; identical output.
//   4. Debug (py2, fix-bug): def add(x, items=[]) shares one list across calls, and a comprehension filters with = logic reversed. Test maps call twice. (If py2 cannot model mutable defaults, the first bug becomes an aliasing bug.)
//   5. Boss (py2, mini-project): Sensor rows: parse, drop invalid, convert to tenths of a degree (integers), group by bay with a dict comprehension, top 3 by sorted key; Nano sails to the cleanest bay.
import type { LevelDef } from "../levels.ts";

export const ISLAND_115: LevelDef[] = [];
