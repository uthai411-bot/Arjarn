// Island 49 "Lantern Lane" (G4, island 8 of 10: Big Bots 1: Words, Loops and Decisions).
// Topic: Review at night: until, if/else, loops and binary in the lantern city
// Strands: PRG, DBG, ALG, IMP, SEC. Theme: city. Full brief: docs/botopia-islands.json ("49").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 49.
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode: read-only 'until at_flag: if/else path_ahead: forward else left' on a street with 4 corners. Fill 'if' or 'else' for each of 6 steps, then run.
//   2. Practice (blocks, parsons): A shuffled starter holds until, if/else, forward, left, right. Reorder it so Nano follows the lantern path (lineOnly).
//   3. Twist (blocks, refactor-to-par): A working 20-block fixed route must become a general until + if/else program that fits a 6-block backpack (parRequired) and also wins a second street.
//   4. Debug (blocks, fix-bug): The program checks path_left but turns right, so Nano walks into a wall. One fix.
//   5. Boss (blocks, mini-project): Lantern Delivery: 3 lantern gears on a winding night path with 2 rocks; one program for 2 test maps (par star).
import type { LevelDef } from "../levels.ts";

export const ISLAND_49: LevelDef[] = [];
