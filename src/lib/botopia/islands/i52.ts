// Island 52 "Homecoming Hollow" (G5, island 1 of 10: Big Bots 2: Counting, Data, Logic and Bits).
// Topic: Welcome back: warm up loops, until, if/else and binary after the break
// Strands: PRG, DBG, REP, IMP. Theme: forest. Full brief: docs/botopia-islands.json ("52").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 52.
//   1. Tutorial (NEW_KIND:predict, predict-output): End-tile + facing mode: read-only 'repeat 2 [repeat 3 [forward], right]'. Tap the stop tile and choose the final facing.
//   2. Practice (blocks, write-program): A hollow log tunnel with 3 rocks: write 'until at_flag: if rock_ahead mine; forward' from an empty board.
//   3. Twist (blocks, parsons): A shuffled line-following program (until, if/else, three moves). Reorder it to follow the forest trail on 2 test maps.
//   4. Debug (blocks, fix-bug): A mining loop uses path_ahead where rock_ahead is needed. One fix.
//   5. Boss (blocks, mini-project): Leaf Trail: collect 4 gears on a trail with jumps and rocks; one program for 2 maps (par star).
import type { LevelDef } from "../levels.ts";

export const ISLAND_52: LevelDef[] = [];
