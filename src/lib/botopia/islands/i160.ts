// Island 160 "Gradient Grove" (Y3, island 9 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Machine learning maths: loss functions, gradients, gradient descent and linear regression
// Strands: AI, MTH. Theme: forest. Full brief: docs/botopia-islands.json ("160").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 160.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode (fixed-point x10000 integers, or floats with CPython cross-check): MSE of a guess line on 4 points. Predict.
//   2. Practice (py2, write-program): Fit y = w*x + b to 8 points; print w, b and loss every 10 steps (rounded to 3 places).
//   3. Twist (py2, write-program): Try learning rates 0.001, 0.01 and 0.5; print whether each converges or blows up.
//   4. Debug (py2, fix-bug): The update adds the gradient instead of subtracting it, and the bias gradient forgets the 2/n factor. Fix both.
//   5. Boss (py2, mini-project): Train on 20 grove records, test on 8 hidden ones, print test MSE; Nano walks to the predicted best tree.
import type { LevelDef } from "../levels.ts";

export const ISLAND_160: LevelDef[] = [];
