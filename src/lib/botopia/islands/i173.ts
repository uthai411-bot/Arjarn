// Island 173 "Parallel Plains" (Y4, island 9 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Parallel computing: work and span, Amdahl's law, MapReduce and parallel prefix sums
// Strands: SYS, ALG. Theme: meadow. Full brief: docs/botopia-islands.json ("173").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 173.
//   1. Tutorial (NEW_KIND:predict, predict-output): Count mode: a task DAG with durations. Predict total work and the longest path.
//   2. Practice (py2, write-program): Print speed-up fractions for 1-16 workers when 10% must run serially.
//   3. Twist (py2, write-program): Word count over 6 'machines' of text: map, shuffle by key, reduce; print the top 5 words.
//   4. Debug (py2, fix-bug): Keys are sent to machines by first letter so one machine is overloaded, and reduce restarts counts per chunk. Fix both.
//   5. Boss (py2, mini-project): Compute prefix sums of 64 harvest numbers in log rounds; print each round's array and the round count; Nano ploughs that many rows.
import type { LevelDef } from "../levels.ts";

export const ISLAND_173: LevelDef[] = [];
