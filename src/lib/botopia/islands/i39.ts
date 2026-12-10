// Island 39 "Lamp Lane" (G3, island 3 of 8: Little Bots 3: Tricks, Sensors and Signals).
// Topic: Binary lamps: on = 1, off = 0. Lamps worth 4, 2 and 1 make the numbers 0 to 7
// Strands: REP, MTH, SYS. Theme: city. Full brief: docs/botopia-islands.json ("39").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 39.
//   1. Tutorial (NEW_KIND:bits, faded-copy): Bits, lamps mode with 3 cards labelled by dots (4, 2, 1). The ghost lights 4 and 1 to make 5; the child copies it for 3 and 6.
//   2. Practice (NEW_KIND:bits, write-program): Light lamps to match the dot totals 2, 7, 4 and 0. A live read-out shows what the cards make now.
//   3. Twist (blocks, write-program): Gears sit 1, 2 and 4 tiles apart along a street. The program is repeat 1, repeat 2, repeat 4 [F] with pickups between; the voiced AI card says each lamp is worth double.
//   4. Debug (NEW_KIND:bits, fix-bug): A lamp row should show 6 but shows 7. Tap the wrong lamp, then fix a second row.
//   5. Boss (NEW_KIND:bits, mini-project): Read mode: a sequence of 4 lamp rows counting up; the child reads each, then lights the next number and spots the blinking 1-lamp.
import type { LevelDef } from "../levels.ts";

export const ISLAND_39: LevelDef[] = [];
