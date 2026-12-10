// Island 165 "Greedy Glade" (Y4, island 1 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Greedy algorithms and exchange arguments: interval scheduling, fractional knapsack and Huffman coding
// Strands: ALG, MTH. Theme: forest. Full brief: docs/botopia-islands.json ("165").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 165.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: sort activities by finish time and pick greedily. Predict the chosen list.
//   2. Practice (py2, write-program): Take items by value per weight (fractions as reduced strings); print the total value.
//   3. Twist (NEW_KIND:testlab, test-cases): Testlab break mode: find an input where 'take the largest coin first' differs from the DP reference.
//   4. Debug (py2, fix-bug): Interval scheduling sorts by start time and Huffman merges the two largest nodes. Fix both.
//   5. Boss (py2, mini-project): Build Huffman codes with heap entries (freq, order, node), 0 to the lower-order child; print the codes and total bits; Nano decodes a bit-route.
import type { LevelDef } from "../levels.ts";

export const ISLAND_165: LevelDef[] = [];
