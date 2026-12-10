// Island 110 "Capsule Cove" (G11, island 8 of 12: Code Craft 2: Data Structures, Objects and Data).
// Topic: Encapsulation: objects that protect their own data and raise specific errors
// Strands: PRG, DES, SEC. Theme: harbor. Full brief: docs/botopia-islands.json ("110").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 110.
//   1. Tutorial (py2, faded-copy): Worked GearBank keeps _gears private-by-convention; withdraw(n) raises ValueError when n is too big or negative. Add deposit(n) with the same care.
//   2. Practice (py2, write-program): Run a list of bank requests; catch ValueError per request, print a friendly message and continue.
//   3. Twist (py2, write-program): class OutOfGears(Exception); raise it from withdraw and catch it separately from ValueError.
//   4. Debug (py2, fix-bug): A getter returns the internal list (so callers can change it) and a bare except hides a typo. Return a copy and narrow the except.
//   5. Boss (py2, mini-project): A Ferry class with seats: book() and cancel() raise clear errors for full, missing or invalid seats; run the day's requests and print the log.
import type { LevelDef } from "../levels.ts";

export const ISLAND_110: LevelDef[] = [];
