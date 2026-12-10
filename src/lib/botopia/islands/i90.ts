// Island 90 "Oops Outpost" (G9, island 7 of 12: Python World 3: Structure, Search and Safety).
// Topic: Errors you can catch: try/except, raise and clear error messages
// Strands: DBG, PRG, SEC. Theme: mine. Full brief: docs/botopia-islands.json ("90").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 90.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: int('12a') wrapped in try/except ValueError printing 'Please type a number'. Predict the output for '12', '12a' and ''.
//   2. Practice (py2, write-program): A list of typed answers: convert each with try/except and print the total of the good ones and how many were skipped.
//   3. Twist (py2, write-program): Write set_speed(n) that raises ValueError('speed must be 1-5') outside 1-5; the caller catches it and prints the message.
//   4. Debug (py2, fix-bug): A bare except hides a typo (NameError) as 'bad input'. Narrow it to except ValueError and fix the typo.
//   5. Boss (py2, mini-project): Commands like 'walk 3' or 'turn X' arrive as strings: parse, validate, raise and catch clear errors, and run only valid commands on Nano. 2 maps.
import type { LevelDef } from "../levels.ts";

export const ISLAND_90: LevelDef[] = [];
