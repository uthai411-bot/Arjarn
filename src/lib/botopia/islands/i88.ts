// Island 88 "Checkpoint Cliffs" (G9, island 5 of 12: Python World 3: Structure, Search and Safety).
// Topic: Review: grids, scope, recursion and searching in mixed puzzles
// Strands: DBG, ALG, PRG, IMP. Theme: maze. Full brief: docs/botopia-islands.json ("88").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 88.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: countdown(n) prints n before its recursive call and returns n + the call's result. Predict lines and the returned value.
//   2. Practice (py2, parsons): Shuffled binary-search lines with one paired distractor (mid = (low + high) / 2 vs // 2); 3 test lists.
//   3. Twist (py2, trace-table): A nested loop adds grid[r][c] when r == c. Print 'r c total' each step for a 3x3 grid, then the total.
//   4. Debug (py2, fix-bug): A recursive sum is missing its base case (RecursionError clue), and a linear search returns -1 in the else on the first miss.
//   5. Boss (py2, mini-project): Cliff grid of ledge heights: for each row, find the first ledge >= target with a search function, print (row, col) or 'none', then Nano climbs to the last checkpoint found.
import type { LevelDef } from "../levels.ts";

export const ISLAND_88: LevelDef[] = [];
