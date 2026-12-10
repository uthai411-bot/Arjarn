// Island 45 "Nesting Nook" (G4, island 3 of 10: Big Bots 1: Words, Loops and Decisions).
// Topic: Loops inside loops: squares, terraces and rows of trees
// Strands: PRG, ALG, MTH. Theme: farm. Full brief: docs/botopia-islands.json ("45").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 45.
//   1. Tutorial (blocks, fill-gap): A square orchard with a gear at each corner. Starter: outer 'repeat 4 [ _ , right]'; the child puts 'repeat 3 [forward]' inside (palette F R rep).
//   2. Practice (blocks, write-program): Rice terraces: each is 2 steps forward then a jump, 4 terraces to the top flag. Build from an empty board (par 4 star).
//   3. Twist (NEW_KIND:predict, predict-output): Count mode: read-only 'repeat 3 [repeat 4 [forward], right]'. Predict how many times forward runs (12), then watch the counter tick.
//   4. Debug (blocks, fix-bug): The square-walk program has its turn inside the inner loop, so Nano spins in place. Move one block to the outer loop.
//   5. Boss (blocks, refactor-to-par): Orchard Harvest: 9 gears in 3 rows of 3 on a 3-terrace staircase. Nano's backpack holds 7 blocks (parRequired), so only a Repeat inside a Repeat fits.
import type { LevelDef } from "../levels.ts";

export const ISLAND_45: LevelDef[] = [];
