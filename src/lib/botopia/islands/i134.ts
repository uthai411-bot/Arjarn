// Island 134 "Matrix Meadows" (Y1, island 10 of 13: University Year 1: Foundations of Computer Science).
// Topic: Linear algebra: vectors, matrices, matrix-vector and matrix-matrix products, transformations, and solving small systems
// Strands: MTH, ALG, AI. Theme: meadow. Full brief: docs/botopia-islands.json ("134").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 134.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: dot([1,2,3],[4,5,6]) and a 2x2 matrix times a vector. Predict both.
//   2. Practice (py2, write-program): Write matmul(A, B) and check (AB)C == A(BC) on 3 small integer cases.
//   3. Twist (py2, write-program): Integer 90-degree rotation matrices turn Nano's facing vector; apply a list of turns and print the final facing, then drive it.
//   4. Debug (py2, fix-bug): matmul uses B[i][k] instead of B[k][j], and a 3x2 times 2x3 crashes. Fix both (floats on; round to 2 places).
//   5. Boss (py2, mini-project): Solve 3 small linear systems by Gaussian elimination with rounding to 2 places (CPython-checked); print the solution or 'NO UNIQUE SOLUTION'.
import type { LevelDef } from "../levels.ts";

export const ISLAND_134: LevelDef[] = [];
