// Island 145 "Crossroads Commons" (Y2, island 8 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Review: trees, heaps, graphs, DP and specs; choosing the right structure for a workload
// Strands: DBG, ALG, DAT, PRG. Theme: city. Full brief: docs/botopia-islands.json ("145").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 145.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a heap pop order, a union-find answer and a DP cell. Predict each.
//   2. Practice (py2, write-program): A mixed workload (inserts, min queries, membership) must run within the tick budget; a plain list is a mustFail.
//   3. Twist (NEW_KIND:testlab, test-cases): Testlab kill mode: cases that kill 4 broken topological sorts.
//   4. Debug (NEW_KIND:predict, predict-output): Tap-lines mode: a 35-line Dijkstra pull request with 2 seeded issues; tap them.
//   5. Boss (py2, mini-project): Plan deliveries with Dijkstra, schedule with a heap, and choose parcels with knapsack; Nano completes the route.
import type { LevelDef } from "../levels.ts";

export const ISLAND_145: LevelDef[] = [];
