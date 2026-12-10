// Island 118 "Waypoint Woods" (G12, island 5 of 12: Code Craft 3: Paths, Machines and Safety (exam year)).
// Topic: Weighted shortest paths: priority queues, Dijkstra and A*
// Strands: ALG, AI, MTH. Theme: forest. Full brief: docs/botopia-islands.json ("118").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 118.
//   1. Tutorial (py2, faded-copy): heapq pushes (priority, task); then complete Dijkstra on a 5-node trail graph and print every distance. Entries are (dist, row, col) so ties are canonical.
//   2. Practice (py2, write-program): '.' grass costs 1, 'm' mud costs 3. Print the cheapest cost, rebuild the route and drive Nano; it beats the BFS route shown in the learn panel.
//   3. Twist (py2, write-program): Add h = Manhattan distance; print cost and expanded cells for Dijkstra and A*: same cost, fewer expansions.
//   4. Debug (py2, fix-bug): Nodes are marked done when pushed instead of popped, and heap entries are (node, dist) so they sort by name.
//   5. Boss (py2, mini-project): Visit 4 waypoints in a given order: sum the A* legs, print each leg's cost and expansions, and drive the route.
import type { LevelDef } from "../levels.ts";

export const ISLAND_118: LevelDef[] = [];
