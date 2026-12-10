// Island 178 "Diploma Docks" (Y4, island 14 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Final-year project in Nano's Town: choose a track, write a spec, build, test, evaluate and present
// Strands: DES, PRG, DBG, SEC, IMP, AI. Theme: harbor. Full brief: docs/botopia-islands.json ("178").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 178.
//   1. Tutorial (NEW_KIND:testlab, test-cases): Choose a track (route-planning service, secure chat relay, learning tutor). Testlab kill mode: write cases for 6 success criteria that kill every mutant.
//   2. Practice (NEW_KIND:project, write-program): Project kind: define module interfaces and stubs; the read-only grader checks signatures and the first unit tests.
//   3. Twist (NEW_KIND:project, refactor-to-par): Profile with step counts, replace a slow part with the right algorithm or index, and keep every test green within the budget.
//   4. Debug (NEW_KIND:project, fix-bug): Seeded issues in the track (one injection, one crash on bad input). Find and fix both; hidden attack maps must print BLOCKED.
//   5. Boss (NEW_KIND:project, mini-project): Finish the track, print every success criterion as MET or NOT MET, and choose answers for a short reflection on the AI card. Nano sails Botopia's whole archipelago to the graduation flag.
import type { LevelDef } from "../levels.ts";

export const ISLAND_178: LevelDef[] = [];
