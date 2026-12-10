// Island 131 "Asymptote Atoll" (Y1, island 7 of 13: University Year 1: Foundations of Computer Science).
// Topic: Formal growth: O, Theta and Omega, loop analysis, recurrences by unrolling, space complexity, and the sorting lower bound
// Strands: ALG, MTH. Theme: meadow. Full brief: docs/botopia-islands.json ("131").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 131.
//   1. Tutorial (py2, faded-copy): Find c and n0 so 3n + 10 <= c*n for all n >= n0; the checker loops to 1000 and prints the first failure or OK.
//   2. Practice (NEW_KIND:predict, predict-output): Count mode: 4 loop shapes (i doubling, j from i to n, nested halving). Predict step counts for n = 16 and 32.
//   3. Twist (py2, write-program): Write T(n) recursively for merge sort's recurrence and print T(n) and n*log2(n) (integer) for powers of two.
//   4. Debug (py2, fix-bug): A 'constant space' reverse builds a new list, and a recursive sum uses O(n) stack. Rewrite both to O(1) extra space and check with the provided memory counter.
//   5. Boss (py2, mini-project): Print n! and the number of yes/no questions needed (ceil log2 n!) for n = 1..12, and compare with merge sort's measured comparisons.
import type { LevelDef } from "../levels.ts";

export const ISLAND_131: LevelDef[] = [];
