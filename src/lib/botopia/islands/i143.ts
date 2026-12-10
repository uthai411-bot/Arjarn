// Island 143 "Lattice Loft" (Y2, island 6 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Dynamic programming in two dimensions: grid paths, LCS, edit distance and 0/1 knapsack, with reconstruction
// Strands: ALG, MTH, DAT. Theme: hall. Full brief: docs/botopia-islands.json ("143").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 143.
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode: number of paths in a 4x4 grid with 2 blocked cells. Fill the table.
//   2. Practice (py2, write-program): Print the LCS length and one LCS of two commands strings (ties: prefer the up move).
//   3. Twist (py2, write-program): Print edit distances for 4 word pairs and the list of operations for the first.
//   4. Debug (py2, fix-bug): The backtrack walks the table in the wrong direction and stops at row 1. Fix it so the printed path is optimal.
//   5. Boss (py2, mini-project): Pack the loft's cart (capacity 20) from 12 items: print best value and items, then Nano collects exactly those gears.
import type { LevelDef } from "../levels.ts";

export const ISLAND_143: LevelDef[] = [];
