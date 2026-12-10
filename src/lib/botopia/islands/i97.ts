// Island 97 "Merge Mill" (G10, island 3 of 11: Code Craft 1: Tracing, Sorting, Codes and Objects).
// Topic: Merge sort: divide and conquer, and comparing how sorts grow
// Strands: ALG, MTH, DBG. Theme: mine. Full brief: docs/botopia-islands.json ("97").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 97.
//   1. Tutorial (py2, faded-copy): A worked merge of two sorted cart lists with pointers i and j; the only blank is the leftover-append at the end.
//   2. Practice (py2, parsons): A correct merge_sort as 7 shuffled lines (base case, mid, two calls, return merge); the merge helper is given. Order and indent.
//   3. Twist (py2, trace-table): Add a comparison counter to bubble sort and merge sort; print 'n bubble merge' for n = 8, 16, 32.
//   4. Debug (py2, fix-bug): Base case 'len(xs) == 0' recurses forever on 1 item, and merge forgets the right list's leftovers (an odd-length map exposes it).
//   5. Boss (py2, mini-project): Sort carts (name, gold) by gold descending then name using a def key function; check it equals your merge sort with a before(a, b) helper, print the top 3, and Nano mines at the winner's tile.
import type { LevelDef } from "../levels.ts";

export const ISLAND_97: LevelDef[] = [];
