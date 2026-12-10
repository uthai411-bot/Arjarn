// Island 73 "Hex Hollow" (G7, island 8 of 11: Python World 1: Real Python, Variables and Logic).
// Topic: Binary and hexadecimal with // and %, built as text with str()
// Strands: REP, MTH, PRG. Theme: mine. Full brief: docs/botopia-islands.json ("73").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 73.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: n = 13; bits = ''; while n > 0: bits = str(n % 2) + bits; n = n // 2. Predict '1101'; sibling vars n = 6 and 255.
//   2. Practice (py2, fill-gap): Fill hex_digit(d): return str(d) when d < 10, then an elif chain for 'A'..'F'. Print the digits for 7, 10, 15 (3 maps).
//   3. Twist (py2, write-program): Print an RGB colour (inputs r, g, b, e.g. 255, 128, 0) as 'FF8000' using // 16, % 16 and hex_digit (revisits Byte Bazaar RGB).
//   4. Debug (py2, fix-bug): The binary converter adds the new bit to the end instead of the front and stops at n > 1, so 13 prints '011'. Fix both.
//   5. Boss (py2, mini-project): Crystal tunnel of 8 tiles: on_crystal() = 1, plain = 0. Build the value while walking and print it in decimal and hex at the flag (e.g. '178 = B2'). 2 maps.
import type { LevelDef } from "../levels.ts";

export const ISLAND_73: LevelDef[] = [];
