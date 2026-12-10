// Island 71 "Tracer's Labyrinth" (G7, island 6 of 11: Python World 1: Real Python, Variables and Logic).
// Topic: Review: trace, predict, shorten and fix using everything so far in Python
// Strands: DBG, PRG, ALG, IMP. Theme: maze. Full brief: docs/botopia-islands.json ("71").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 71.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a 10-line program mixing variables, % and if/elif. Type the printed lines you expect.
//   2. Practice (py2, trace-table): total = 0; for i in range(1, 5): total = total + i * 2. Print 'i total' each round, then the final total.
//   3. Twist (py2, refactor-to-par): A working 20-line program walks Nano through 4 identical rooms. Shrink it to 8 lines or fewer (parRequired) with a def plus a for loop.
//   4. Debug (py2, fix-bug): The wall-follower checks path_left() after path_ahead(), so Nano loops (the step-limit message is framed as a clue). Reorder the branches.
//   5. Boss (py2, write-program): A labyrinth with turn signs and number tiles: read sign() and number() to steer and count, then print the total steps at the flag. 2 test maps.
import type { LevelDef } from "../levels.ts";

export const ISLAND_71: LevelDef[] = [];
