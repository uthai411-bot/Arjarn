// Island 35 "Keep-Going Caves" (G2, island 7 of 8: Little Bots 2: Loops and Patterns).
// Topic: Repeat until at flag: keep going without counting
// Strands: PRG, ALG, SYS. Theme: mine. Full brief: docs/botopia-islands.json ("35").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 35.
//   1. Tutorial (blocks, faded-copy): A long cave tunnel: starter until [ ] with an empty body; the child adds F. Palette adds the 'until flag' loop.
//   2. Practice (blocks, test-cases): Three test tunnels of 3, 6 and 9 tiles. repeat 3 [F] fails on two of them (mustFail) and until [F] passes all three.
//   3. Twist (blocks, write-program): Staircases of unknown height on 2 test maps: until [F J] (revisits Pattern Grove).
//   4. Debug (blocks, fix-bug): until [F M] should be [M F], so Nano bumps the first rock on test map B. Swap them.
//   5. Boss (blocks, write-program): Three rocky caves of different lengths with a repeated rock-then-step pattern; one until loop must pass them all.
import type { LevelDef } from "../levels.ts";

export const ISLAND_35: LevelDef[] = [];
