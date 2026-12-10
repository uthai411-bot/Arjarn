// Island 135 "Newton's Knoll" (Y1, island 11 of 13: University Year 1: Foundations of Computer Science).
// Topic: Floating point and numerical methods: rounding error, derivatives by small steps, bisection and Newton's method
// Strands: MTH, ALG, SYS. Theme: mine. Full brief: docs/botopia-islands.json ("135").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 135.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode (floats on, CPython-checked): print 0.1 + 0.2 == 0.3, abs(0.1 + 0.2 - 0.3) < 1e-9 and round(2.675, 2). Predict.
//   2. Practice (py2, write-program): Estimate the slope of the knoll's height function at 3 points with h = 0.001, rounded to 3 places.
//   3. Twist (py2, write-program): Find where the height equals 50 by bisection; print the root to 4 places and the iteration count.
//   4. Debug (py2, fix-bug): Newton's method divides by the derivative at a flat point and never stops. Add a guard and a max-iteration stop.
//   5. Boss (py2, mini-project): Compare bisection and Newton on 3 functions: print iterations to reach tolerance 1e-6 and which wins; Nano climbs to the root's tile.
import type { LevelDef } from "../levels.ts";

export const ISLAND_135: LevelDef[] = [];
