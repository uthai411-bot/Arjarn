// Island 130 "Counting Coves" (Y1, island 6 of 13: University Year 1: Foundations of Computer Science).
// Topic: Counting: product and sum rules, permutations, combinations, pigeonhole and inclusion-exclusion
// Strands: MTH, ALG. Theme: harbor. Full brief: docs/botopia-islands.json ("130").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 130.
//   1. Tutorial (NEW_KIND:predict, predict-output): Count mode: 3 boats, 4 routes, 2 times of day. Predict the number of trips, then a loop lists them all.
//   2. Practice (py2, write-program): Write choose(n, k) with Pascal's rule and memo; print rows 0-10 of Pascal's triangle and check against a brute-force subset count for small n.
//   3. Twist (py2, write-program): Given 13 birthdays-by-month lists, print the first repeated month and explain on the AI card why 13 people always share one.
//   4. Debug (py2, fix-bug): An 'all pairs' counter counts (a, b) and (b, a) and pairs a with itself. Fix it to n*(n-1)//2 and check by brute force.
//   5. Boss (py2, mini-project): For 4 password rules, compute the number of possible passwords (inclusion-exclusion for 'at least one digit') and how many guesses per second would need how many years (integers).
import type { LevelDef } from "../levels.ts";

export const ISLAND_130: LevelDef[] = [];
