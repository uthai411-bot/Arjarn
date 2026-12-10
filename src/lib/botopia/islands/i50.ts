// Island 50 "Glitch Gulch" (G4, island 9 of 10: Big Bots 1: Words, Loops and Decisions).
// Topic: Bug hunting: predict, test, change one thing, run again
// Strands: DBG, PRG, DES, SYS. Theme: mine. Full brief: docs/botopia-islands.json ("50").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 50.
//   1. Tutorial (NEW_KIND:predict, predict-output): Tap-lines mode: a read-only program meant to reach the flag. Predict the stop tile; when Run differs, the step where it went wrong lights up, and the child taps that block.
//   2. Practice (blocks, fix-bug): A mining program has a wrong turn and a wrong repeat count. Hint 1 says 'fix one, run again'.
//   3. Twist (blocks, test-cases): The given program works on map A, but map B has the flag first and map C has no rocks. Change it so all 3 maps win.
//   4. Debug (blocks, fix-bug): A nested-loop tunnel digger has a block in the wrong loop and a missing Mine. Fix them one at a time.
//   5. Boss (blocks, mini-project): Gulch Rescue: write from scratch a program that wins 3 test maps (normal, zero rocks, rocks back-to-back) and collects every gear.
import type { LevelDef } from "../levels.ts";

export const ISLAND_50: LevelDef[] = [];
