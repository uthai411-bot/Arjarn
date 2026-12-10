// Island 105 "Growth Gardens" (G11, island 1 of 12: Code Craft 2: Data Structures, Objects and Data).
// Topic: Big-O: counting steps and how programs grow
// Strands: ALG, MTH, DBG. Theme: meadow. Full brief: docs/botopia-islands.json ("105").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 105.
//   1. Tutorial (NEW_KIND:predict, predict-output): Count mode: a single loop, a nested loop and a halving loop. Predict the count for n = 4, 8, 16; the reveal names O(n), O(n^2), O(log n).
//   2. Practice (py2, write-program): For n in 1, 2, 4 ... 64 print n, halvings, n*halvings and n*n, with '*' bars scaled for n*n.
//   3. Twist (py2, refactor-to-par): A nested-loop duplicate-seed checker passes the small map but runs out of ticks on a 1500-seed map (collection cap raised; nested loops are a mustFail). Rewrite it with a set.
//   4. Debug (py2, fix-bug): A 'binary search' uses lo = lo + 1 and a wrong loop condition, so it is secretly linear. The step counter must stay under 12 for n = 1500.
//   5. Boss (py2, mini-project): For 5 mystery functions, count steps at n = 10 and 20, print each ratio and your Big-O guess; Nano walks to the slowest-growing plot.
import type { LevelDef } from "../levels.ts";

export const ISLAND_105: LevelDef[] = [];
