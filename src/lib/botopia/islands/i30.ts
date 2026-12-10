// Island 30 "Pattern Grove" (G2, island 2 of 8: Little Bots 2: Loops and Patterns).
// Topic: Repeat a pattern: put several blocks inside one repeat
// Strands: PRG, MTH, ALG. Theme: forest. Full brief: docs/botopia-islands.json ("30").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 30.
//   1. Tutorial (blocks, faded-copy): A forest staircase: starter repeat 3 [F _]; the child adds J inside the loop.
//   2. Practice (blocks, parsons): Pieces F, J and repeat are given out of order; assemble repeat 4 [F J] for a taller staircase.
//   3. Twist (blocks, write-program): Zigzag between tree rows: repeat 3 [F L F R] to the flag (revisits Twirl Garden turns).
//   4. Debug (blocks, fix-bug): The loop body is [J F] instead of [F J], so Nano bumps the first step. Swap the two blocks inside the loop.
//   5. Boss (blocks, write-program): A rocky stair: repeat [M F J] clears and climbs 3 times with gears on the landings (par 4 star).
import type { LevelDef } from "../levels.ts";

export const ISLAND_30: LevelDef[] = [];
