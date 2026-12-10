// Island 100 "Checksum Creek" (G10, island 7 of 11: Code Craft 1: Tracing, Sorting, Codes and Objects).
// Topic: Error detection (parity bits and checksums) and how long a transfer takes
// Strands: NET, REP, SEC, DBG. Theme: harbor. Full brief: docs/botopia-islands.json ("100").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 100.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a function adds an even-parity bit to '1011001'. Predict the 8-bit result for 3 inputs.
//   2. Practice (py2, write-program): For a list of received 8-bit strings, print the index of every byte whose parity is wrong.
//   3. Twist (py2, write-program): sum of ord(c) % 256 for each packet; compare with the attached value and print OK or CORRUPT.
//   4. Debug (py2, fix-bug): Two bugs: it compares the int checksum to the string field, and range(1, len) skips packet 0 (a map corrupts packet 0).
//   5. Boss (py2, mini-project): Packets (seq, data, checksum): discard corrupt ones, print resends, rebuild the good ones in order, and print transfer time = bits // bandwidth. Nano follows the delivered route.
import type { LevelDef } from "../levels.ts";

export const ISLAND_100: LevelDef[] = [];
