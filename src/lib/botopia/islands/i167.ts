// Island 167 "Flow Falls" (Y4, island 3 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Network flow: augmenting paths, Ford-Fulkerson with BFS (Edmonds-Karp), min cut, and bipartite matching
// Strands: ALG, DAT. Theme: maze. Full brief: docs/botopia-islands.json ("167").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 167.
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode: one augmentation on a 5-node network. Fill the residual capacities.
//   2. Practice (py2, write-program): Compute max flow on 3 networks; print each augmenting path and the total.
//   3. Twist (py2, write-program): After max flow, print the source side of the min cut and its capacity (equal to the flow).
//   4. Debug (py2, fix-bug): The residual graph forgets reverse edges, so the flow is not maximal. Fix it and a capacity update bug.
//   5. Boss (py2, mini-project): Match 8 robots to 8 jobs they can do using flow; print the pairs (ties by smallest id); Nano walks to its job.
import type { LevelDef } from "../levels.ts";

export const ISLAND_167: LevelDef[] = [];
