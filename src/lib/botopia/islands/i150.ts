// Island 150 "Semaphore Square" (Y2, island 13 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Concurrency: interleavings, race conditions, locks, deadlock and producer-consumer
// Strands: SYS, ALG, DBG. Theme: city. Full brief: docs/botopia-islands.json ("150").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 150.
//   1. Tutorial (NEW_KIND:predict, predict-output): Count mode: two threads with 3 steps each. Predict how many schedules exist (20), then list them.
//   2. Practice (py2, write-program): Run every schedule of two increment threads; print the final values and how many lose an update.
//   3. Twist (py2, write-program): Add acquire and release steps; rerun all schedules and print that every final value is correct.
//   4. Debug (py2, fix-bug): Two threads take locks A and B in opposite order. Detect the cycle in the wait-for graph, then fix the lock order.
//   5. Boss (py2, mini-project): A bounded buffer of size 3 with producer and consumer threads under a given schedule; print the buffer log; Nano carries the consumed crates.
import type { LevelDef } from "../levels.ts";

export const ISLAND_150: LevelDef[] = [];
