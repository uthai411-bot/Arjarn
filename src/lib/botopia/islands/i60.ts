// Island 60 "Recipe Ridge" (G6, island 2 of 11: Big Bots 3: Functions, Bytes and First Python).
// Topic: Give a skill a number: one block like Climb(3) works for any size
// Strands: PRG, ALG, DES, MTH. Theme: mine. Full brief: docs/botopia-islands.json ("60").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 60.
//   1. Tutorial (blocks, fill-gap): Walk(n) is already defined as 'repeat n [forward]'. Fill the calls Walk(3), right, Walk(5) to reach the flag. (Needs the named-block-with-number engine feature.)
//   2. Practice (blocks, write-program): Define Climb(n) = 'repeat n [jump]', then climb ridges of height 2, 1 and 3 by calling it between turns.
//   3. Twist (blocks, refactor-to-par): A 22-block program has mine-forward chunks of length 2, 4 and 3. Fit an 8-block backpack (parRequired) with Dig(n).
//   4. Debug (blocks, fix-bug): Climb(n) uses 'repeat 3' instead of 'repeat n', so only the 3-high ridge works. Fix the definition, not the calls (checked on 2 maps).
//   5. Boss (blocks, mini-project): Ridge Relay: walk square loops of size 2, 3 and 4 collecting gears, using Square(n) built from Walk(n); the counter shows squares done.
import type { LevelDef } from "../levels.ts";

export const ISLAND_60: LevelDef[] = [];
