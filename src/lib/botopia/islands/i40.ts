// Island 40 "Puzzle Pier" (G3, island 4 of 8: Little Bots 3: Tricks, Sensors and Signals).
// Topic: Review: tricks, if-sensor, until loops and binary mixed together
// Strands: PRG, DBG, SEC. Theme: harbor. Full brief: docs/botopia-islands.json ("40").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 40.
//   1. Tutorial (NEW_KIND:predict, predict-output): Tap mode: until [if rock_ahead [M]; F] runs on a pier with 2 rocks. Tap the tile where the second rock gets mined.
//   2. Practice (blocks, parsons): Assemble the shuffled pieces of a My Move + until + if program for a rocky pier.
//   3. Twist (blocks, write-program): Copycat Docks returns with rocks in random places: the swarm program now needs an if.
//   4. Debug (blocks, fix-bug): The My Move call sits outside the loop, so Nano stops early. Move it inside the until.
//   5. Boss (blocks, write-program): A pier with rocks, a stair and 3 gears on 3 test maps. One program using fn, if and until.
import type { LevelDef } from "../levels.ts";

export const ISLAND_40: LevelDef[] = [];
