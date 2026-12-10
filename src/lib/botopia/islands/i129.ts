// Island 129 "Midterm Market" (Y1, island 5 of 13: University Year 1: Foundations of Computer Science).
// Topic: Review: closures, proofs, induction and recursion mixed together
// Strands: DBG, ALG, MTH, PRG. Theme: city. Full brief: docs/botopia-islands.json ("129").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 129.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a closure counter, a fold and a tagged-tree function. Predict each output.
//   2. Practice (py2, trace-table): Print the invariant check for binary search (lo <= target index <= hi) at every step on 3 lists.
//   3. Twist (NEW_KIND:testlab, test-cases): Testlab break mode: find an input where a 'fast median' differs from the reference.
//   4. Debug (NEW_KIND:predict, predict-output): Tap-lines mode: a 30-line pull request has 2 seeded issues (mutating an argument, missing base case). Tap both; then fix them in the next level.
//   5. Boss (py2, fix-bug): Fix the two issues from the review level; hidden tests must pass.
import type { LevelDef } from "../levels.ts";

export const ISLAND_129: LevelDef[] = [];
