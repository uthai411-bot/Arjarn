// Island 29 "Echo Meadow" (G2, island 1 of 8: Little Bots 2: Loops and Patterns).
// Topic: Repeat block: do the same step again (dots show how many times)
// Strands: PRG, MTH. Theme: meadow. Full brief: docs/botopia-islands.json ("29").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 29.
//   1. Tutorial (blocks, faded-copy): Both runs look the same: F F F F and repeat 4 [F]. The starter has the repeat block with an empty body; the child drops F inside. Palette: F, L, R, rep.
//   2. Practice (blocks, fill-gap): A repeat block is given. On 3 straight meadows (3, 5 and 4 tiles, test maps) the child sets the dot count.
//   3. Twist (blocks, refactor-to-par): The working long program F F F F F R F F F must fit Nano's backpack of 5 blocks (parRequired): repeat 5 [F], R, repeat 3 [F].
//   4. Debug (blocks, fix-bug): The repeat has 4 dots but the path is 3 tiles, so Nano rolls past the flag. Fix the dot count.
//   5. Boss (blocks, write-program): A meadow with two long straights and one corner, with gears along the way. Use two repeats (par 5 star).
import type { LevelDef } from "../levels.ts";

export const ISLAND_29: LevelDef[] = [];
