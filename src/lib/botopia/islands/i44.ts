// Island 44 "Bridge Builders Fair" (G3, island 8 of 8: Little Bots 3: Tricks, Sensors and Signals).
// Topic: Little Bots graduation: plan, build bridges, and program with tricks, ifs and loops
// Strands: PRG, DES, ALG, DBG. Theme: meadow. Full brief: docs/botopia-islands.json ("44").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 44.
//   1. Tutorial (blocks, faded-copy): The avatar collects ore and builds 2 bridge blocks (tap-to-place). Nano crosses the river with My Move; the starter misses the last call.
//   2. Practice (blocks, parsons): Assemble a shuffled festival program with fn, until and if.
//   3. Twist (blocks, write-program): Three robots in 3 lanes have rocks in different places. One program with if rock_ahead brings them all home.
//   4. Debug (blocks, fix-bug): A long fair program has one bug inside My Move (J where F is needed). Use Step to find and fix it.
//   5. Boss (blocks, mini-project): Grand bridge route on 2 test maps: build bridges, mine rocks, climb steps and collect gears using fn, until and if. Many solutions work. Then an open showcase stage, and Creator Mode unlocks every Little Bots block.
import type { LevelDef } from "../levels.ts";

export const ISLAND_44: LevelDef[] = [];
