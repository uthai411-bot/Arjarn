// Island 148 "Register Reef" (Y2, island 11 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Memory up close: addresses, pointers, stack frames, caches, and how a buffer overflow hijacks a program
// Strands: SYS, SEC, PRG. Theme: harbor. Full brief: docs/botopia-islands.json ("148").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 148.
//   1. Tutorial (NEW_KIND:predict, predict-output): Text view: a 10-line C function with pointers and an array, with a py2 reference. Predict its printed output.
//   2. Practice (py2, write-program): Build a linked list inside a RAM list (value, next address); walk and print it.
//   3. Twist (py2, write-program): Simulate a 4-line direct-mapped cache for row-by-row and column-by-column array walks; print the hit counts.
//   4. Debug (py2, fix-bug): Copying a 10-byte name into an 8-byte buffer overwrites the saved return address; print the final pc, then add a bounds check so the attack map prints SAFE.
//   5. Boss (py2, mini-project): Run nested calls on a RAM stack with frames; print each frame and return value; the return values drive Nano out of the reef.
import type { LevelDef } from "../levels.ts";

export const ISLAND_148: LevelDef[] = [];
