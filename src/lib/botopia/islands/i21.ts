// Island 21 "Hello Meadow" (G1, island 1 of 8: Little Bots 1: Steps in Order).
// Topic: A program is steps in order: meet the Forward block
// Strands: PRG, ALG, SYS. Theme: meadow. Full brief: docs/botopia-islands.json ("21").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 21.
//   1. Tutorial (blocks, faded-copy): A ghost hand shows Nano rolling 2 tiles to the flag on a 1x4 path. The starter already has 1 Forward block; the child adds the last one. Palette: F only.
//   2. Practice (blocks, write-program): Three tiny straight paths of 3, 4 and 5 tiles (test maps); dots under the flag show the distance. The child places the right number of F blocks for each.
//   3. Twist (blocks, write-program): A gear sits on the path just before the flag; Nano picks it up by rolling over it, so gears are learned with no new block. 4-tile path.
//   4. Debug (blocks, fix-bug): The given program has 4 F blocks but the flag is 3 tiles away, so Nano rolls past and says 'oops'. Tap the extra block to remove it (it glows after one miss).
//   5. Boss (blocks, mini-project): A 5-tile meadow path with 2 gears. The child builds the whole program alone (par 5 is a star only). Confetti and Nano's happy dance.
import type { LevelDef } from "../levels.ts";

export const ISLAND_21: LevelDef[] = [];
