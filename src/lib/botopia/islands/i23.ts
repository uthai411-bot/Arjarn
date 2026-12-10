// Island 23 "Hop Hill" (G1, island 3 of 8: Little Bots 1: Steps in Order).
// Topic: Jump climbs Nano up one step
// Strands: PRG, MTH, DES. Theme: forest. Full brief: docs/botopia-islands.json ("23").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 23.
//   1. Tutorial (blocks, faded-copy): Nano must step onto a one-block ledge with the flag on top. Starter: F J, the child adds the last F. Palette: F, J.
//   2. Practice (blocks, parsons): Blocks J, F, F, J for a 2-step staircase are given scrambled; the child drags them into order. No extra blocks.
//   3. Twist (blocks, write-program): A staircase that turns at the top, with a gear on the landing (about F J F R J F). Palette: F, L, R, J.
//   4. Debug (blocks, fix-bug): The given program uses F where a step needs J, so Nano bumps the step. Tap the block and swap it for J.
//   5. Boss (blocks, mini-project): The avatar taps the ore, then taps the build spot to place a bridge over a stream (tap-to-place). Then the child programs Nano across the bridge and up two steps (about 6 blocks).
import type { LevelDef } from "../levels.ts";

export const ISLAND_23: LevelDef[] = [];
