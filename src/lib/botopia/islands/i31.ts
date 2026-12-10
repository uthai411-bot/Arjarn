// Island 31 "Shortcut Steps" (G2, island 3 of 8: Little Bots 2: Loops and Patterns).
// Topic: Compare two programs: which uses fewer blocks, which walks fewer tiles
// Strands: ALG, DES, MTH. Theme: hall. Full brief: docs/botopia-islands.json ("31").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 31.
//   1. Tutorial (NEW_KIND:predict, predict-output): Choose mode: program A (10 blocks, no loop) and program B (with a repeat) both reach the flag. Tap the one with fewer blocks, then the one whose trail is shorter.
//   2. Practice (blocks, write-program): Reach the flag around a pillar in the hall; the par star is for the fewest blocks.
//   3. Twist (NEW_KIND:predict, predict-output): Choose mode: three ghost programs collect 3 gears in different orders. Tap the one that walks the fewest tiles, then watch all three race.
//   4. Debug (blocks, fix-bug): A 'shortcut' program heads into a wall. Fix one turn so Nano uses the open doorway.
//   5. Boss (blocks, write-program): A hall with two doors to the flag. Write the route that walks fewer tiles (checked on 2 test maps where the long door is a dead end).
import type { LevelDef } from "../levels.ts";

export const ISLAND_31: LevelDef[] = [];
