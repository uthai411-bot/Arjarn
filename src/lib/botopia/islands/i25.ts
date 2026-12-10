// Island 25 "Pebble Pit" (G1, island 5 of 8: Little Bots 1: Steps in Order).
// Topic: Mine clears a rock in front of Nano
// Strands: PRG, SYS, ALG. Theme: mine. Full brief: docs/botopia-islands.json ("25").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 25.
//   1. Tutorial (blocks, faded-copy): A rock blocks a tunnel. Starter: F M F, the child adds the last F. Palette: F, L, R, J, M.
//   2. Practice (blocks, fill-gap): Two test maps share the starter F _ F: one has a rock and one a ledge. The child drops M or J into the gap for each.
//   3. Twist (blocks, write-program): A tunnel with 2 rocks and one corner, and a gear hidden behind the second rock. At most 7 blocks.
//   4. Debug (blocks, fix-bug): M is one step too early, so Nano mines air (it shrugs) and then bumps the rock. Drag M one place later.
//   5. Boss (blocks, write-program): A mini-mine with 2 rocks, a step up, a corner and 2 gears. At most 8 blocks using F, L, R, J and M.
import type { LevelDef } from "../levels.ts";

export const ISLAND_25: LevelDef[] = [];
