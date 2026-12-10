// Island 47 "Fork Falls" (G4, island 6 of 10: Big Bots 1: Words, Loops and Decisions).
// Topic: Choosing the right tool: repeat N, until, while or if, and testing edge-case maps
// Strands: PRG, ALG, DBG, DES. Theme: maze. Full brief: docs/botopia-islands.json ("47").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 47.
//   1. Tutorial (NEW_KIND:predict, predict-output): Choose mode: three read-only programs (repeat 5, until at_flag, while path_ahead) on 3 waterfall maps. Tap the one that wins all maps, then watch the others fail.
//   2. Practice (blocks, test-cases): One program must win on 3 maps: rocks in different places, NO rocks at all, and the flag right in front of Nano. Write it from an empty board.
//   3. Twist (blocks, write-program): A path that bends right twice, with rocks on it: 'until at_flag: if rock_ahead: mine; if/else path_ahead: forward else right'. 2 test maps.
//   4. Debug (blocks, fix-bug): The rock check sits before the loop, so only the first rock is mined and Nano is stuck at the second. Move the If inside the loop.
//   5. Boss (blocks, mini-project): Waterfall Run: gears, rocks and bends in different places on 3 test maps (one edge case). One program must collect everything (par star).
import type { LevelDef } from "../levels.ts";

export const ISLAND_47: LevelDef[] = [];
