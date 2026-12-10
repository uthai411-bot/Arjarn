// Island 139 "Priority Pier" (Y2, island 2 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Heaps from scratch: sift up and down, heapsort, and the Dijkstra invariant; Bellman-Ford for negative edges
// Strands: ALG, DAT. Theme: harbor. Full brief: docs/botopia-islands.json ("139").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 139.
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode: push 5 numbers into a min-heap list; fill the list after each push.
//   2. Practice (py2, write-program): Write push and pop with sift-up and sift-down; heapsort 30 numbers and print the comparison count.
//   3. Twist (py2, write-program): A ferry graph with one negative edge (a tailwind): Dijkstra gives a wrong answer (shown), Bellman-Ford gives the right one; print distances.
//   4. Debug (py2, fix-bug): Children are computed as 2i and 2i+1 for a 0-indexed list, and pop forgets to move the last item to the root. Fix both.
//   5. Boss (py2, mini-project): Run Bellman-Ford on 3 pier networks: print distances or 'NEGATIVE CYCLE'; Nano sails the shortest valid route.
import type { LevelDef } from "../levels.ts";

export const ISLAND_139: LevelDef[] = [];
