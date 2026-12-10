// Island 137 "Jamboree Isle" (Y1, island 13 of 13: University Year 1: Foundations of Computer Science).
// Topic: Year 1 module project in Nano's Town: a text adventure engine with rooms, items and a command parser
// Strands: DES, PRG, DBG, IMP. Theme: city. Full brief: docs/botopia-islands.json ("137").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 137.
//   1. Tutorial (NEW_KIND:testlab, test-cases): Testlab kill mode: for parse(command) write cases that kill 5 mutants (case, extra spaces, unknown verb, missing object, empty).
//   2. Practice (NEW_KIND:project, write-program): Project kind: rooms.py editable; move between rooms from a command list given in vars (there is no input()); tests check the room path.
//   3. Twist (NEW_KIND:project, write-program): Add take/drop/use with a dict of items; the read-only engine calls your functions; 6 tests must pass.
//   4. Debug (NEW_KIND:project, fix-bug): A teammate renamed a function your module calls; resolve the 'conflict' shown as two versions so all tests pass.
//   5. Boss (NEW_KIND:project, mini-project): Finish an adventure that the read-only grader plays with 3 scripted command lists; reaching the treasure room makes Nano walk to the isle's flag.
import type { LevelDef } from "../levels.ts";

export const ISLAND_137: LevelDef[] = [];
