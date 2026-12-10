// Island 164 "Workshop Wharf" (Y3, island 13 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Software engineering workshop: requirements, user stories, estimation, test plans and a team sprint in Nano's Town
// Strands: DES, DBG, PRG, IMP. Theme: harbor. Full brief: docs/botopia-islands.json ("164").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 164.
//   1. Tutorial (NEW_KIND:testlab, test-cases): Testlab kill mode: from 3 user stories for a ferry timetable, write cases that kill 6 mutants.
//   2. Practice (py2, write-program): Given task sizes and a team's past speed, print a sprint plan that fits the capacity (greedy by priority, ties by name).
//   3. Twist (NEW_KIND:project, write-program): Project kind: a reported bug in the timetable module: write a failing regression test first, then fix it.
//   4. Debug (NEW_KIND:project, fix-bug): A test depends on the order of a dict built from user input and on a shared global. Make it deterministic.
//   5. Boss (NEW_KIND:project, mini-project): Project kind: deliver the 'ferry alerts' feature end to end with tests and a review checklist; Nano runs the first ferry.
import type { LevelDef } from "../levels.ts";

export const ISLAND_164: LevelDef[] = [];
