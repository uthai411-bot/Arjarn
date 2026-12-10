// Island 142 "Terrace Tables" (Y2, island 5 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Dynamic programming in one dimension: from memoised recursion to tables
// Strands: ALG, MTH. Theme: farm. Full brief: docs/botopia-islands.json ("142").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 142.
//   1. Tutorial (py2, faded-copy): The worked memoised stair-count function is shown; fill the bottom-up table version and print ways for n = 1..20.
//   2. Practice (py2, write-program): Fewest coins for amounts 1..50 with coins [1, 5, 7]; print the table row and one optimal set.
//   3. Twist (py2, write-program): Print the length and one longest increasing subsequence of terrace heights (ties: earliest).
//   4. Debug (py2, fix-bug): The table is one cell too short and the base case uses 1 instead of 0 for amount 0. Fix both.
//   5. Boss (py2, mini-project): Choose non-adjacent terraces for the biggest harvest (house-robber DP); print the total and chosen terraces; Nano harvests them.
import type { LevelDef } from "../levels.ts";

export const ISLAND_142: LevelDef[] = [];
