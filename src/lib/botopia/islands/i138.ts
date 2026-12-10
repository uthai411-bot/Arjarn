// Island 138 "Branchwood Grove" (Y2, island 1 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Balanced search trees: why BSTs get tall, rotations, AVL balance, and B-tree node splitting
// Strands: ALG, DAT, PRG. Theme: forest. Full brief: docs/botopia-islands.json ("138").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 138.
//   1. Tutorial (NEW_KIND:predict, predict-output): Count mode: insert 1..30 into a plain BST; predict the height (30). Then insert in balanced order and predict again.
//   2. Practice (py2, write-program): Write rotate_left and rotate_right on node objects; print the in-order list and height before and after.
//   3. Twist (py2, write-program): Insert 40 sorted keys with AVL rebalancing; print the final height (must be at most 6).
//   4. Debug (py2, fix-bug): Heights are not updated after a rotation, and the double-rotation case is missing. Fix both; testlab-style hidden tests.
//   5. Boss (py2, mini-project): Insert 25 keys into a B-tree of order 3, printing each split; Nano walks to the leaf that holds the target key.
import type { LevelDef } from "../levels.ts";

export const ISLAND_138: LevelDef[] = [];
