// Island 125 "Freshers' Wharf" (Y1, island 1 of 13: University Year 1: Foundations of Computer Science).
// Topic: Orientation: professional Python habits: style, docstrings, small functions, reading a stack trace, aliasing
// Strands: PRG, DBG, DES, IMP. Theme: harbor. Full brief: docs/botopia-islands.json ("125").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 125.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode with a traceback view: three nested calls end in a KeyError. Tap which function and line caused it, then predict what a fixed version prints.
//   2. Practice (py2, refactor-to-par): A 40-line route-planning script must become 5 functions with docstrings; hidden tests call each one (parRequired on the longest function's length).
//   3. Twist (py2, write-program): Make a grid copy so editing the copy leaves the original unchanged (row lists too); print both after 3 edits.
//   4. Debug (py2, fix-bug): b = a; b.append(x) changes the caller's route, and a nested list is copied with list(grid) (shallow). Fix both so 2 test maps stay independent.
//   5. Boss (py2, mini-project): Refactor a messy wharf-inventory program into tested functions; the golden output must stay identical and 6 hidden unit checks must pass.
import type { LevelDef } from "../levels.ts";

export const ISLAND_125: LevelDef[] = [];
