// Island 136 "Chance Cliffs" (Y1, island 12 of 13: University Year 1: Foundations of Computer Science).
// Topic: Probability: sample spaces, conditional probability, Bayes, expected value and simulation with a given random generator
// Strands: MTH, DAT, AI. Theme: meadow. Full brief: docs/botopia-islands.json ("136").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 136.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a loop lists both dice outcomes and counts sums of 7. Predict the fraction (reduced with your gcd).
//   2. Practice (py2, write-program): From a table of 2 features, print P(A given B) as a reduced fraction for 3 questions.
//   3. Twist (py2, write-program): A test is 99% sensitive and 95% specific, disease rate 1 in 100: print P(ill given positive) as a fraction and as per-thousand.
//   4. Debug (py2, fix-bug): An expected-winnings function forgets to weight by probability and divides by the wrong total. Fix it; answers are reduced fractions.
//   5. Boss (py2, mini-project): For 3 cliff routes with risk tables, print the expected time of each (fraction), simulate 200 climbs with the given LCG, and Nano takes the best route.
import type { LevelDef } from "../levels.ts";

export const ISLAND_136: LevelDef[] = [];
