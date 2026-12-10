// Island 120 "Timeslice Tower" (G12, island 7 of 12: Code Craft 3: Paths, Machines and Safety (exam year)).
// Topic: Sharing the CPU: first-come-first-served and round robin, and why two programs sharing data can clash
// Strands: SYS, ALG, PRG. Theme: hall. Full brief: docs/botopia-islands.json ("120").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 120.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: processes (name, burst) run in order; predict the timeline string 'AAABBC' and each waiting time.
//   2. Practice (py2, write-program): Quantum 2 with a deque: print the Gantt string and the total waiting time (integers); compare with FCFS.
//   3. Twist (py2, write-program): Two workers each do read x, add 1, write x. List all 6 interleavings (recursively) and print the final x for each; some lose an update.
//   4. Debug (py2, fix-bug): An unfinished process is not re-queued, and the clock adds a full quantum even when a job finishes early.
//   5. Boss (py2, mini-project): Process objects hold robot moves; schedule them round robin so the interleaved moves get Nano past the guards; print the log.
import type { LevelDef } from "../levels.ts";

export const ISLAND_120: LevelDef[] = [];
