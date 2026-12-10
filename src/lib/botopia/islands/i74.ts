// Island 74 "Rewind Rapids" (G7, island 9 of 11: Python World 1: Real Python, Variables and Logic).
// Topic: Review 2: while counters, booleans, binary and hex mixed together
// Strands: DBG, PRG, ALG. Theme: maze. Full brief: docs/botopia-islands.json ("74").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 74.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a 9-line loop that prints only numbers where n % 3 == 0 and stops at a counter. Predict the lines.
//   2. Practice (py2, parsons): The lines of a decimal-to-binary function are shuffled (no distractors). Arrange them; 3 test numbers.
//   3. Twist (py2, test-cases): while not at_flag() and steps < limit: Nano must stop at the flag on map 1 and at the limit on map 2; print why it stopped.
//   4. Debug (py2, fix-bug): A rapids loop uses or where and is needed, so Nano never stops at the limit. Fix it.
//   5. Boss (py2, write-program): Read number() tiles along the rapids, add them up, print the total in binary and hex at the flag. 2 maps.
import type { LevelDef } from "../levels.ts";

export const ISLAND_74: LevelDef[] = [];
