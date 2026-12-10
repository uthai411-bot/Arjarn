// Island 124 "Capstone Cape" (G12, island 12 of 12: Code Craft 3: Paths, Machines and Safety (exam year)).
// Topic: NEA-style project in Nano's Town: spec, tests first, modules, profiling, evaluation
// Strands: DES, DBG, PRG, SEC, IMP. Theme: harbor. Full brief: docs/botopia-islands.json ("124").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 124.
//   1. Tutorial (NEW_KIND:testlab, test-cases): Choose a track (ferry booking, route planner, quiz). Testlab kill mode: write cases for 5 success criteria that kill every mutant.
//   2. Practice (NEW_KIND:project, write-program): Project kind: build the track's core classes in Nano's Town (one file editable, the rest read-only) until the unit tests pass; add one integration test.
//   3. Twist (NEW_KIND:project, refactor-to-par): A 180-booking map runs out of ticks: count steps per function, replace the list scan with a dict index; then the client adds a waitlist (deque). All old tests stay green.
//   4. Debug (NEW_KIND:project, fix-bug): Two modules pass their own tests but disagree (minutes vs hours, 0- vs 1-indexed seats). Your integration test reveals both.
//   5. Boss (NEW_KIND:project, mini-project): Finish the track: salted login, validated bookings with a waitlist, the cheapest route by Dijkstra, and a daily report; print each criterion as MET or NOT MET. Nano sails the planned route.
import type { LevelDef } from "../levels.ts";

export const ISLAND_124: LevelDef[] = [];
