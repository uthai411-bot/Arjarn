// Island 28 "Sunny Fair" (G1, island 8 of 8: Little Bots 1: Steps in Order).
// Topic: Festival: forward, turn, jump, mine and debugging together
// Strands: PRG, DBG, DES, NET. Theme: meadow. Full brief: docs/botopia-islands.json ("28").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 28.
//   1. Tutorial (NEW_KIND:predict, predict-output): Tap mode: a 6-block fair-ride program with 3 ghost trails. Tap the trail Nano will really take, then watch.
//   2. Practice (blocks, parsons): Seven shuffled blocks (F, F, R, J, M, F, L) for a fair route; Step helps to check.
//   3. Twist (blocks, write-program): A gear hunt with rocks, a ledge and a stream that needs an avatar bridge. Any order of collecting the 3 gears is fine.
//   4. Debug (blocks, fix-bug): An 8-block parade route uses M where a J is needed. Find it with Step and fix it.
//   5. Boss (blocks, mini-project): Grand finale: an 8-10 block route using F, L, R, J and M to reach the stage with 3 gears. Afterwards an open 'make Nano dance' stage where any program passes (open checker).
import type { LevelDef } from "../levels.ts";

export const ISLAND_28: LevelDef[] = [];
