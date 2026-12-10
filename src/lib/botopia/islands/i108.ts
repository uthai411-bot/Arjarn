// Island 108 "Revision Rocks" (G11, island 6 of 12: Code Craft 2: Data Structures, Objects and Data).
// Topic: Review: Big-O, dictionaries, stacks, queues, recursion and hashing
// Strands: DBG, ALG, PRG. Theme: mine. Full brief: docs/botopia-islands.json ("108").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 108.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: 4 snippets (deque order, stack undo, dict counting, memo calls). Predict each.
//   2. Practice (py2, trace-table): Print the call stack (as a list) at each call and return of fact(4).
//   3. Twist (py2, write-program): For sum_to(n), print 'if sum_to(k) is right then sum_to(k+1) is right' checks for k = 0..5 by comparing with the formula.
//   4. Debug (py2, fix-bug): A memo is created inside the function (so it never helps), and a queue uses pop(0) on a big map (step budget). Fix both.
//   5. Boss (py2, mini-project): Count rock types with a dict, keep the last 3 seen on a stack for undo, and print the most common type; Nano mines it.
import type { LevelDef } from "../levels.ts";

export const ISLAND_108: LevelDef[] = [];
