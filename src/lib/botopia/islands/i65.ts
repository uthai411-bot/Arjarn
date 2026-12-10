// Island 65 "Hiccup Hollow" (G6, island 9 of 11: Big Bots 3: Functions, Bytes and First Python).
// Topic: Error messages are clues: syntax errors stop the program, logic errors make it do the wrong thing
// Strands: DBG, PRG, SEC, SYS. Theme: mine. Full brief: docs/botopia-islands.json ("65").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 65.
//   1. Tutorial (typed-blocks, fix-bug): Guided: 'for i in range(4)' has no colon. The error names line 1; hint 1 explains how to read it. (Confirm the typed-blocks parser reports the line.)
//   2. Practice (typed-blocks, fix-bug): The program calls fowrard() and Rigth(). Use the error messages to fix both names.
//   3. Twist (typed-blocks, test-cases): The program runs without errors but fails test map 2 (a rock right at the start). Trace it and fix the order of checks.
//   4. Debug (typed-blocks, fix-bug): A def + while program has a missing colon and a turn on the wrong branch. Fix syntax first, then logic; the AI card asks which was which.
//   5. Boss (typed-blocks, mini-project): Hollow Escape: type a program that wins 3 test maps (normal, no rocks, flag behind a bend).
import type { LevelDef } from "../levels.ts";

export const ISLAND_65: LevelDef[] = [];
