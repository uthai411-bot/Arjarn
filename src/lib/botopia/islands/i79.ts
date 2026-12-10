// Island 79 "Clockwork Caves" (G8, island 5 of 11: Python World 2: Functions, Lists, Text and Data).
// Topic: Review: functions, lists, strings and return in mixed puzzles, with a program-counter preview
// Strands: DBG, PRG, SYS. Theme: maze. Full brief: docs/botopia-islands.json ("79").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 79.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: double(x) returns x*2 and a loop appends double(i) for i in range(4). Predict the printed list.
//   2. Practice (py2, parsons): Shuffled lines of average(nums) with one paired distractor (range(len(nums)+1) vs range(len(nums))). 3 test lists.
//   3. Twist (py2, trace-table): program = ['F','F','L','F']; pc = 0; a while loop fetches program[pc], Nano executes it, pc += 1. Print 'pc command' each tick; Nano must reach the flag.
//   4. Debug (py2, fix-bug): find_heaviest() returns inside the loop on the first item, and a later line reads xs[len(xs)]. Fix both.
//   5. Boss (py2, mini-project): Nano's route is a string like 'FFRFFLF'. Write run(commands) that calls the robot functions, mines when needed and returns gears collected; 2 maps.
import type { LevelDef } from "../levels.ts";

export const ISLAND_79: LevelDef[] = [];
