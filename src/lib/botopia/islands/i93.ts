// Island 93 "Register Refinery" (G9, island 10 of 12: Python World 3: Structure, Search and Safety).
// Topic: A toy CPU: memory list, PC and ACC registers, and the fetch-decode-execute loop
// Strands: SYS, REP, ALG. Theme: city. Full brief: docs/botopia-islands.json ("93").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 93.
//   1. Tutorial (py2, trace-table): A working simulator runs ['LOAD 5','ADD 3','PRINT','HALT']. Print 'PC instruction ACC' each cycle, then the output.
//   2. Practice (py2, write-program): Using LOAD, ADD, SUB, STORE, PRINT and HALT, print 7 + 8 - 2 and store it at address 9; the memory dump is checked.
//   3. Twist (NEW_KIND:predict, predict-output): Output mode: the ACC keeps (acc + n) % 256. Predict the ACC after ADD 200, ADD 100.
//   4. Debug (py2, fix-bug): The PC is not increased after normal instructions (step-limit clue), and STORE writes to the wrong address. Fix both.
//   5. Boss (py2, mini-project): An OUT instruction sends 1 = forward, 2 = left to Nano. Write a straight-line program that walks Nano to the flag, then print the memory dump in hex.
import type { LevelDef } from "../levels.ts";

export const ISLAND_93: LevelDef[] = [];
