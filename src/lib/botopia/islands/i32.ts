// Island 32 "Marble Maze" (G2, island 4 of 8: Little Bots 2: Loops and Patterns).
// Topic: Review: repeat, patterns, shortcuts and G1 actions mixed together
// Strands: PRG, DBG, DAT, SEC. Theme: maze. Full brief: docs/botopia-islands.json ("32").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 32.
//   1. Tutorial (NEW_KIND:predict, predict-output): Tap mode: repeat 2 [F F R] on a marble maze. Tap where Nano stops, then watch with Step.
//   2. Practice (blocks, parsons): Shuffled F, rep, J and M pieces for a rocky stair maze; assemble the looped program.
//   3. Twist (sort, write-program): Picture sort lab: marbles go into baskets by colour, then the rule must change to size (revisits Basket Barn).
//   4. Debug (blocks, fix-bug): The loop body is missing its J, so Nano stops at the first step. Add J inside the loop.
//   5. Boss (blocks, write-program): A maze with rock stairs, a corner and 3 gears. Use loops to meet the par star.
import type { LevelDef } from "../levels.ts";

export const ISLAND_32: LevelDef[] = [];
