// Island 174 "Wanderer's Wilds" (Y4, island 10 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Learning without labels and learning by doing: k-means clustering, Q-learning in code, and attention intuition
// Strands: AI, DAT, MTH. Theme: forest. Full brief: docs/botopia-islands.json ("174").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 174.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: one assignment and update step on 8 points. Predict the new centres (integers x10).
//   2. Practice (py2, write-program): Run to convergence on 30 points with 3 fixed starting centres; print clusters and sizes.
//   3. Twist (py2, write-program): Tabular Q-learning on a 4x4 grid with the given LCG for exploration; print the learned policy as arrows.
//   4. Debug (py2, fix-bug): The update uses the current state's max instead of the next state's, and epsilon never decays. Fix both.
//   5. Boss (py2, mini-project): Score 6 words against a query with dot products, normalise to percentages, and print the weighted summary vector; Nano walks the policy learned earlier.
import type { LevelDef } from "../levels.ts";

export const ISLAND_174: LevelDef[] = [];
