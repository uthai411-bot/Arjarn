// Island 77 "Helper Hamlet" (G8, island 1 of 11: Python World 2: Functions, Lists, Text and Data).
// Topic: def with parameters in Python: split a task into named helper functions
// Strands: PRG, DES, ALG. Theme: meadow. Full brief: docs/botopia-islands.json ("77").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 77.
//   1. Tutorial (NEW_KIND:predict, predict-output): End-tile mode, py2 view: def step(n) and def turn_around() make a hamlet tour read like a story. Tap where Nano ends.
//   2. Practice (py2, fill-gap): The main code calls square_walk(3) and square_walk(2). Write the body so Nano traces both squares and collects corner gears.
//   3. Twist (py2, refactor-to-par): A 24-line program with repeated patterns must shrink to 10 lines or fewer (parRequired) with two helpers taking parameters; 2 test maps.
//   4. Debug (py2, fix-bug): A function is called before its def (NameError); then the helper ignores its steps parameter. A hard-coded version is a mustFail on map 2.
//   5. Boss (py2, mini-project): Mail run: deliver(steps, turn) where turn is 'L' or 'R', plus a main sequence that delivers to 3 houses; 2 hamlet layouts.
import type { LevelDef } from "../levels.ts";

export const ISLAND_77: LevelDef[] = [];
