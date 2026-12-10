// Island 46 "Daisy Dell" (G4, island 4 of 10: Big Bots 1: Words, Loops and Decisions).
// Topic: Review day: sequences, loops and nested loops in new places
// Strands: PRG, DBG, ALG, IMP. Theme: meadow. Full brief: docs/botopia-islands.json ("46").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 46.
//   1. Tutorial (NEW_KIND:predict, predict-output): End-tile mode: read-only 'repeat 3 [forward, forward, right]' on a picnic lawn. Tap where Nano stops, then watch it run with each block lighting up.
//   2. Practice (blocks, parsons): A starter with 6 correct blocks in shuffled order (repeat, forward, jump, left...). Drag them into order. No extra blocks.
//   3. Twist (blocks, test-cases): Two meadow maps with the same 4-zig pattern but different scenery and gear spots; one nested-loop program must win both.
//   4. Debug (blocks, fix-bug): Nano stops one step before the blanket: the repeat count is 4 but should be 5. Fix the single number.
//   5. Boss (blocks, mini-project): Lakeside Loop: collect 4 gears around a pond with two small hills and end on the flag (par star at 8 blocks).
import type { LevelDef } from "../levels.ts";

export const ISLAND_46: LevelDef[] = [];
