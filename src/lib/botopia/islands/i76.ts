// Island 76 "Festival Flats" (G7, island 11 of 11: Python World 1: Real Python, Variables and Logic).
// Topic: G7 capstone: design brief, success criteria and versions in a small Python program
// Strands: DES, PRG, DBG, IMP. Theme: city. Full brief: docs/botopia-islands.json ("76").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 76.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a 3-point brief and a 10-line booth program. Predict what it prints, then tick which criteria it meets (it misses criterion 3).
//   2. Practice (py2, parsons): Lines of a pattern printer (while, %, if/else) are out of order. Arrange them so lanterns print 'on off on off on' for n = 5.
//   3. Twist (py2, write-program): Nano walks a street lighting lanterns on crystal tiles, counts them and prints the count in binary for the scoreboard.
//   4. Debug (py2, fix-bug): The mission shows Version 1 (works); the starter is Version 2, where one changed line broke the child price. Fix it so old and new tests pass.
//   5. Boss (py2, mini-project): Inputs age, day, is_member: compute the price with elif/and/or and print a 3-line receipt. Hidden normal, boundary and invalid maps.
import type { LevelDef } from "../levels.ts";

export const ISLAND_76: LevelDef[] = [];
