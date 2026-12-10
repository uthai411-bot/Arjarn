// Island 155 "Kernel Keep" (Y3, island 4 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Review: scheduling, memory and files, plus deadlock avoidance with the banker's algorithm
// Strands: SYS, DBG, ALG. Theme: hall. Full brief: docs/botopia-islands.json ("155").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 155.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: an MLFQ step, an LRU fault count and a path resolution. Predict each.
//   2. Practice (py2, write-program): Given allocation, max and available, print a safe order or 'UNSAFE'.
//   3. Twist (py2, trace-table): Print TLB contents after each of 8 accesses.
//   4. Debug (py2, fix-bug): A banker's check forgets to release resources after a process finishes, and the scheduler double-counts the wait. Fix both.
//   5. Boss (py2, mini-project): Run processes that request memory pages and files; print the scheduler log, faults and any deadlock; Nano escapes the keep.
import type { LevelDef } from "../levels.ts";

export const ISLAND_155: LevelDef[] = [];
