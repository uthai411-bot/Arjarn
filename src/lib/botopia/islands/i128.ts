// Island 128 "Bramble Burrow" (Y1, island 4 of 13: University Year 1: Foundations of Computer Science).
// Topic: Induction and recursion on structures: trees as tagged tuples, structural induction, backtracking search
// Strands: MTH, ALG, PRG. Theme: forest. Full brief: docs/botopia-islands.json ("128").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 128.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: t = ('node', ('leaf', 3), ('node', ('leaf', 4), ('leaf', 5))). Predict size(t), depth(t) and total(t).
//   2. Practice (py2, write-program): Write mirror(t) and leaves(t) for tagged trees; print the results for 3 trees.
//   3. Twist (py2, write-program): For count_nodes, print the check 'nodes = leaves * 2 - 1' on 10 full trees, then pick the induction argument on the AI card.
//   4. Debug (py2, fix-bug): A tree function forgets the leaf case (TypeError deep in recursion) and adds the root twice. Fix both.
//   5. Boss (py2, mini-project): Place N queens on an N x N bramble field (N up to 6) by backtracking; print the number of solutions and the first one; Nano walks to the first queen.
import type { LevelDef } from "../levels.ts";

export const ISLAND_128: LevelDef[] = [];
