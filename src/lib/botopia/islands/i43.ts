// Island 43 "Bug Detective Hall" (G3, island 7 of 8: Little Bots 3: Tricks, Sensors and Signals).
// Topic: Debugging routine: read, predict, test, change one thing. Remix a friend's program and give credit
// Strands: DBG, DES, IMP. Theme: hall. Full brief: docs/botopia-islands.json ("43").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 43.
//   1. Tutorial (NEW_KIND:predict, predict-output): Tap mode: a 6-block program with a trick. Tap the end tile, then check with Step (the first half of the routine).
//   2. Practice (blocks, fix-bug): A program passes test map A but fails B because it counts (repeat 4) where the hall lengths differ. Change one thing.
//   3. Twist (blocks, refactor-to-par): NPC Pip's working program is given. Change it so Nano also collects 2 new gears, keeping Pip's My Move. A credit sticker shows Pip's name.
//   4. Debug (blocks, fix-bug): The if checks at_flag instead of rock_ahead, so Nano bumps rocks. Swap the sensor.
//   5. Boss (blocks, test-cases): A program passes 2 of 3 test maps. Run each map, see which fails, then fix the program so all three pass.
import type { LevelDef } from "../levels.ts";

export const ISLAND_43: LevelDef[] = [];
