// Island 55 "Paper Kite Cliffs" (G5, island 5 of 10: Big Bots 2: Counting, Data, Logic and Bits).
// Topic: Mid-year review: counting, binary, data rules and AND in new places
// Strands: ALG, REP, DAT, PRG, IMP. Theme: mine. Full brief: docs/botopia-islands.json ("55").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 55.
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode: read-only linear search along a ledge. Fill the counter value and gears found after each of 4 checks.
//   2. Practice (NEW_KIND:bits, write-program): Kite tails carry 5-bit numbers: read 3 of them and make 2 (no dots).
//   3. Twist (sort, write-program): Kites fly when wind > 3 AND wind < 8. Two rules in the right order.
//   4. Debug (blocks, fix-bug): A cliff-climbing program with repeat + jump has a wrong count and a jump in the wrong place.
//   5. Boss (blocks, mini-project): Kite Rescue: collect 4 kites up a 3-level cliff with rocks; one program for 2 maps; the counter must show kites rescued.
import type { LevelDef } from "../levels.ts";

export const ISLAND_55: LevelDef[] = [];
