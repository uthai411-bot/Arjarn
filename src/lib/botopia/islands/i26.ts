// Island 26 "Wobble Maze" (G1, island 6 of 8: Little Bots 1: Steps in Order).
// Topic: Bugs are clues: step one block at a time to find where Nano goes wrong
// Strands: DBG, ALG, IMP. Theme: maze. Full brief: docs/botopia-islands.json ("26").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 26.
//   1. Tutorial (blocks, trace): A lineOnly maze with a given 5-block program. The child presses Step; Nano stops where its trail leaves the green path, and that block glows. Swap it. (Needs the littleBots Step button.)
//   2. Practice (NEW_KIND:predict, predict-output): Tap mode: a 6-block program on a maze path. The child taps the tile where Nano will first leave the path, then checks with Step.
//   3. Twist (blocks, fix-bug): One block is missing (a forgotten F before a turn). Find where and add it; a rock on the route revisits the Pebble Pit mine/jump choice.
//   4. Debug (blocks, fix-bug): A 7-block program with a jump, a turn and a mine has one wrong turn. Find it with Step and fix it.
//   5. Boss (blocks, write-program): A lineOnly maze with 2 dead ends. Write about 8 blocks that follow the path tiles to the flag; Step is available to check.
import type { LevelDef } from "../levels.ts";

export const ISLAND_26: LevelDef[] = [];
