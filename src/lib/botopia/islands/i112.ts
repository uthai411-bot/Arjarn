// Island 112 "Opcode Quarry" (G11, island 10 of 12: Code Craft 2: Data Structures, Objects and Data).
// Topic: Assembly language with branches: loops at machine level and addressing modes
// Strands: SYS, REP, ALG. Theme: mine. Full brief: docs/botopia-islands.json ("112").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 112.
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode, text view (assembly) with a py2 simulator reference: a 7-instruction countdown. Fill PC and ACC each cycle.
//   2. Practice (py2, write-program): Write a countdown from 5 to 0 with BRZ and BRA for the given run(program) simulator; OUT each value.
//   3. Twist (py2, refactor-to-par): Multiply by repeated addition under a 40-cycle par (parRequired).
//   4. Debug (py2, fix-bug): The loop branches to the wrong address (cycle-limit clue) and forgets to STA the decremented counter.
//   5. Boss (py2, mini-project): Add immediate (#5), direct (5) and indirect (@5) operands to the simulator; run a program whose OUT codes (1 forward, 2 left, 3 right, 4 mine) drive Nano out of the quarry.
import type { LevelDef } from "../levels.ts";

export const ISLAND_112: LevelDef[] = [];
