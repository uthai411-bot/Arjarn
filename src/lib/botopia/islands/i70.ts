// Island 70 "Boolean Brook" (G7, island 5 of 11: Python World 1: Real Python, Variables and Logic).
// Topic: Booleans True/False, not, truth tables, and gates AND, OR, NOT and XOR
// Strands: SYS, MTH, PRG. Theme: forest. Full brief: docs/botopia-islands.json ("70").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 70.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: nested loops over (False, True) print 'a b a and b'. Predict the 4 lines; a sibling question asks for the OR table.
//   2. Practice (py2, fill-gap): door = ___ and not ___. Fill the 2 blanks so the printed 4-row truth table matches.
//   3. Twist (py2, test-cases): safe = path_ahead() and not rock_ahead() decides whether Nano moves, mines or turns; 2 forest maps.
//   4. Debug (py2, fix-bug): A 'one or the other but not both' gate is written as a or b, so one row is wrong. Find the row and fix it to (a or b) and not (a and b).
//   5. Boss (py2, mini-project): Brook locks: each lock is a gate over two sensor readings stored in variables. Nano reads them at each lock, prints the truth value, and passes only the open ones to reach the flag on 2 maps.
import type { LevelDef } from "../levels.ts";

export const ISLAND_70: LevelDef[] = [];
