// Island 152 "Process Pier" (Y3, island 1 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Operating systems: processes, shortest-job-first, multi-level feedback queues and aging
// Strands: SYS, ALG. Theme: harbor. Full brief: docs/botopia-islands.json ("152").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 152.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: 4 jobs with arrival and burst under non-preemptive SJF. Predict the timeline string and the average wait x10.
//   2. Practice (py2, write-program): Simulate shortest-remaining-time-first tick by tick; print the Gantt string and waits.
//   3. Twist (py2, write-program): Three queues with quanta 1, 2 and 4; demote jobs that use a full quantum; print the timeline.
//   4. Debug (py2, fix-bug): A long job never runs because short jobs keep arriving. Add aging (boost after 10 ticks) and fix a wait counter that counts running time.
//   5. Boss (py2, mini-project): For 3 workloads, run FCFS, RR and MLFQ and print the best average wait for each; Nano's jobs then run in that order.
import type { LevelDef } from "../levels.ts";

export const ISLAND_152: LevelDef[] = [];
