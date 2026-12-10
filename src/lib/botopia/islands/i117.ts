// Island 117 "Basecamp Bluff" (G12, island 4 of 12: Code Craft 3: Paths, Machines and Safety (exam year)).
// Topic: Review: functional style, adders, BFS and earlier data structures
// Strands: DBG, ALG, PRG. Theme: meadow. Full brief: docs/botopia-islands.json ("117").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 117.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a comprehension, a two's-complement conversion, a BFS visit order. Predict each.
//   2. Practice (py2, parsons): Shuffled BFS lines with a paired distractor (pop() vs popleft()).
//   3. Twist (py2, trace-table): Print the carry after each bit of 0110 1011 + 0011 0110.
//   4. Debug (py2, fix-bug): BFS marks cells visited when popped (duplicates in the queue) and a sorted() key uses the wrong field. Fix both.
//   5. Boss (py2, mini-project): Filter supply records with comprehensions, find the nearest supply tent with BFS, and Nano walks there.
import type { LevelDef } from "../levels.ts";

export const ISLAND_117: LevelDef[] = [];
