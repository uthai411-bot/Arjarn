// Island 22 "Twirl Garden" (G1, island 2 of 8: Little Bots 1: Steps in Order).
// Topic: Turn Left and Turn Right (colour arrows) change where Nano faces
// Strands: PRG, MTH, ALG. Theme: city. Full brief: docs/botopia-islands.json ("22").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 22.
//   1. Tutorial (blocks, faded-copy): On an L-shaped rooftop-garden path Nano first spins in place, so the child sees a turn does not move it. Starter: F F R, the child adds the last F. Palette: F, L, R.
//   2. Practice (blocks, fill-gap): Starter F F _ F F with one empty slot on two test maps (one bends left, one bends right). The child drops L or R into the gap for each.
//   3. Twist (blocks, write-program): A zigzag path with a gear at each corner. The child writes the program alone in at most 6 blocks.
//   4. Debug (blocks, fix-bug): The given program turns L where it should turn R, so Nano bumps a flower tree. Tap the wrong turn and swap it.
//   5. Boss (blocks, write-program): A U-shaped path around a 3x3 tree bed with 3 gears: 7-8 blocks to the flag, optional par star.
import type { LevelDef } from "../levels.ts";

export const ISLAND_22: LevelDef[] = [];
