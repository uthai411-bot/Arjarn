// Island 141 "Course Crag" (Y2, island 4 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Directed acyclic graphs: topological sort, cycle detection, and the critical path
// Strands: ALG, DAT. Theme: mine. Full brief: docs/botopia-islands.json ("141").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 141.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a course prerequisite dict and Kahn's algorithm with a min-heap. Predict the printed order.
//   2. Practice (py2, write-program): Order the mine's build tasks; print the order or 'CYCLE'.
//   3. Twist (py2, write-program): DFS with white/grey/black colours; print the cycle found (smallest start first).
//   4. Debug (py2, fix-bug): In-degrees are counted on the wrong end of each edge, and the queue is not refilled. Fix both.
//   5. Boss (py2, mini-project): Tasks have durations: print the earliest finish time and the critical path; Nano mines the crag tasks in that order.
import type { LevelDef } from "../levels.ts";

export const ISLAND_141: LevelDef[] = [];
