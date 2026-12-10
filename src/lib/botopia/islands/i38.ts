// Island 38 "Bumpy Quarry" (G3, island 2 of 8: Little Bots 3: Tricks, Sensors and Signals).
// Topic: If rock ahead, then mine: Nano decides with a sensor
// Strands: PRG, SYS, DBG. Theme: mine. Full brief: docs/botopia-islands.json ("38").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 38.
//   1. Tutorial (blocks, faded-copy): A quarry track: starter until [ if rock_ahead [ ] ; F ]; the child drops M into the if. Palette adds if + rock_ahead.
//   2. Practice (blocks, test-cases): Three test maps with rocks in different places; the same if-program must pass all three while the child watches it choose.
//   3. Twist (blocks, write-program): Make My Move = [if rock_ahead [M]; F] and use it with until on a rocky track that ends in steps (revisits Jump and fn).
//   4. Debug (blocks, fix-bug): F was put inside the if, so Nano only moves when a rock is there and yawns at an empty tile. Drag F out of the if.
//   5. Boss (blocks, write-program): A long quarry with rocks and gears on 3 test maps. One program using until, if and fn (par star).
import type { LevelDef } from "../levels.ts";

export const ISLAND_38: LevelDef[] = [];
