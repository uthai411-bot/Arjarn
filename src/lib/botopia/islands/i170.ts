// Island 170 "Toolbox Terrace" (Y4, island 6 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Review: greedy, divide and conquer, flow, hardness and game search; estimation and choosing an approach
// Strands: DBG, ALG, MTH, PRG. Theme: farm. Full brief: docs/botopia-islands.json ("170").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 170.
//   1. Tutorial (NEW_KIND:predict, predict-output): Choose mode: 4 problem cards; pick greedy, DP, flow or search, then see reference solutions run.
//   2. Practice (py2, write-program): For 5 algorithms and sizes, print whether each fits 20k ticks (estimate first, then measure).
//   3. Twist (py2, trace-table): Print alpha and beta at each node of a small tree.
//   4. Debug (NEW_KIND:testlab, test-cases): Testlab break mode: find an input where a 'greedy matching' is not maximum.
//   5. Boss (py2, mini-project): Solve a harvest plan that needs DP for selection and flow for delivery; Nano completes the plan.
import type { LevelDef } from "../levels.ts";

export const ISLAND_170: LevelDef[] = [];
