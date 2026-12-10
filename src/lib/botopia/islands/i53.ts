// Island 53 "Tally Trail" (G5, island 2 of 10: Big Bots 2: Counting, Data, Logic and Bits).
// Topic: A counter remembers a number: count steps to compare programs, and linear search checks each spot in turn
// Strands: ALG, MTH, PRG. Theme: maze. Full brief: docs/botopia-islands.json ("53").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 53.
//   1. Tutorial (blocks, faded-copy): NEW counter block (set to 0 / change by 1, shown on Nano's screen). Count the gears Nano collects; the starter has 'set counter 0' and the child adds 'change by 1' after each pickup. The level checks the final counter.
//   2. Practice (blocks, write-program): Count every forward Nano makes until the flag on 2 maps; the counter must equal the real number of moves.
//   3. Twist (NEW_KIND:predict, predict-output): Choose mode: the same search program on 3 maps where the lost gear is first, middle or last. Tap the map that needs the most moves, then watch the counters.
//   4. Debug (blocks, fix-bug): The search uses 'repeat 4' instead of 'until at_flag', so it fails when the gear is far. Fix the loop.
//   5. Boss (blocks, mini-project): Search Party: check two rows of crates (turn at the end of row 1) until the flag is found, mining crates, with the counter showing crates checked. 3 test maps.
import type { LevelDef } from "../levels.ts";

export const ISLAND_53: LevelDef[] = [];
