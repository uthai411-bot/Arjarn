// Island 36 "Parade Plaza" (G2, island 8 of 8: Little Bots 2: Loops and Patterns).
// Topic: Festival: loops, patterns, until, swarms and pixel codes together
// Strands: PRG, REP, DES, IMP. Theme: city. Full brief: docs/botopia-islands.json ("36").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 36.
//   1. Tutorial (NEW_KIND:predict, predict-output): Tap mode: repeat 3 [F F L] drives a parade float. Tap the tile where the float ends.
//   2. Practice (NEW_KIND:bits, write-program): Bits, rle mode: write the colour code for a 5x3 parade banner (stripes and a star).
//   3. Twist (blocks, write-program): Three marching robots use one looped program to collect gears in formation across the plaza.
//   4. Debug (blocks, fix-bug): The parade program uses repeat 4 where test map B is longer. Switch to the 'until flag' loop.
//   5. Boss (blocks, mini-project): Parade route on 2 test maps: until loop + pattern + Mine, collecting all gears to the stage. Any correct program wins; then an open showcase stage.
import type { LevelDef } from "../levels.ts";

export const ISLAND_36: LevelDef[] = [];
