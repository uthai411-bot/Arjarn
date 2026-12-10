// Island 140 "Bridgewright Bay" (Y2, island 3 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Union-find and minimum spanning trees (Kruskal and Prim)
// Strands: ALG, DAT. Theme: harbor. Full brief: docs/botopia-islands.json ("140").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 140.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: 6 unions on 8 islands, then 3 'same group?' questions. Predict the answers.
//   2. Practice (py2, write-program): Add path compression and union by size; print the number of parent steps for 100 find calls before and after.
//   3. Twist (py2, write-program): Edges are (cost, a, b) tuples; print the MST edges in the order chosen and the total cost. Nano then walks the pre-built bridge route.
//   4. Debug (py2, fix-bug): Kruskal forgets to check find(a) != find(b), and edges are sorted by the first island instead of cost. Fix both.
//   5. Boss (py2, mini-project): Run Prim with heapq on the same bay; print both totals (equal) and the edges, ties broken by (cost, a, b).
import type { LevelDef } from "../levels.ts";

export const ISLAND_140: LevelDef[] = [];
