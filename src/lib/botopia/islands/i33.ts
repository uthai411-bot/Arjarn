// Island 33 "Pixel Patch" (G2, island 5 of 8: Little Bots 2: Loops and Patterns).
// Topic: Pictures are tiny squares (pixels) that can be written as a colour code
// Strands: REP, MTH, PRG. Theme: farm. Full brief: docs/botopia-islands.json ("33").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 33.
//   1. Tutorial (NEW_KIND:bits, faded-copy): Bits, pixels mode: a 3x3 grid with code rows of colour icons. The ghost paints the first row and the child paints the rest.
//   2. Practice (NEW_KIND:bits, fill-gap): Bits, rle mode: decode a 4x4 heart from rows written as colour icon plus dots (red 2, white 2). This is the run-length idea.
//   3. Twist (NEW_KIND:bits, write-program): Look at a 4x4 flower and build its code rows by picking colours and dot counts (the reverse direction).
//   4. Debug (NEW_KIND:bits, fix-bug): A 4x4 smiley code paints a wonky eye. Tap the wrong code item and correct its colour or count.
//   5. Boss (blocks, write-program): Gears lie in an arrow-shaped pattern on a 2x5 field. Nano collects every gear with repeat blocks (par star).
import type { LevelDef } from "../levels.ts";

export const ISLAND_33: LevelDef[] = [];
