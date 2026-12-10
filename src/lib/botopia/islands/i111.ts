// Island 111 "Treehouse Thicket" (G11, island 9 of 12: Code Craft 2: Data Structures, Objects and Data).
// Topic: Linked lists and binary search trees built from node objects
// Strands: ALG, PRG, DAT. Theme: forest. Full brief: docs/botopia-islands.json ("111").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 111.
//   1. Tutorial (py2, faded-copy): Rope bridges are Node(value, next). Walk from head to None printing each value; the worked loop misses the length counter.
//   2. Practice (py2, write-program): Insert at front, insert after a value, delete by relinking; print the list after each operation.
//   3. Twist (py2, write-program): Insert treehouse numbers into a BST (n <= 40), then search 3 numbers printing the path ('50 -> 30 -> 40 found').
//   4. Debug (NEW_KIND:testlab, test-cases): Testlab kill mode: cases that kill 3 broken delete functions (head, last, missing value).
//   5. Boss (py2, mini-project): Build a BST of names, print it in order (sorted) and its height, and Nano climbs that many ledges.
import type { LevelDef } from "../levels.ts";

export const ISLAND_111: LevelDef[] = [];
