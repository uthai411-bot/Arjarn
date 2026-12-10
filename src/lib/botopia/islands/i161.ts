// Island 161 "Confusion Cove" (Y3, island 10 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Evaluating models: confusion matrices, precision, recall, overfitting, cross-validation and fairness metrics
// Strands: AI, DAT, IMP. Theme: harbor. Full brief: docs/botopia-islands.json ("161").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 161.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: 10 labels and predictions. Predict the 4 cells.
//   2. Practice (py2, write-program): Print precision and recall as reduced fractions for a spam filter on 3 datasets.
//   3. Twist (py2, write-program): kNN with k = 1 vs k = 7: print train and test accuracy (integers out of 100).
//   4. Debug (py2, fix-bug): The model is tested on data it trained on, and recall divides by predicted positives. Fix both.
//   5. Boss (py2, mini-project): For a loan model on word-list data (cap raised to 200 items), print error rates per group and whether the gap exceeds 10 points; the AI card asks what should happen next.
import type { LevelDef } from "../levels.ts";

export const ISLAND_161: LevelDef[] = [];
