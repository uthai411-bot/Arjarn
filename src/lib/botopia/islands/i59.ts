// Island 59 "Maker Meadow" (G5, island 10 of 10: Big Bots 2: Counting, Data, Logic and Bits).
// Topic: Grade 5 science fair: collect data, sort it, train Nano, program the show, as a team
// Strands: DES, DAT, AI, PRG, ALG. Theme: meadow. Full brief: docs/botopia-islands.json ("59").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 59.
//   1. Tutorial (sort, write-program): Survey Stand: favourite-fruit survey with sweetness and crunch. Sort into 3 groups; the conclusion is an AI-card multiple choice.
//   2. Practice (train, write-program): Prize Pumpkin Judge: add at most 4 examples to reach 90% on the test set.
//   3. Twist (team, mini-project): Stage Crew: one robot collects lights while the other waits, then both reach their flags without bumping.
//   4. Debug (blocks, fix-bug): The robot dance show has a wrong nested-loop count and an If with the wrong sensor.
//   5. Boss (blocks, mini-project): Grand Show: search two rows for 3 gears, mining crates, ending on the stage; the counter shows crates checked. 3 test maps.
import type { LevelDef } from "../levels.ts";

export const ISLAND_59: LevelDef[] = [];
