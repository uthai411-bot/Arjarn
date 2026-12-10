// Island 95 "Milestone Mesa" (G9, island 12 of 12: Python World 3: Structure, Search and Safety).
// Topic: G9 capstone: the software lifecycle: requirements, tests first, build, changing requirements, code review
// Strands: DES, PRG, DBG, SEC, IMP. Theme: city. Full brief: docs/botopia-islands.json ("95").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 95.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: 3 requirements for borrowing a bike and 4 asserts; predict which requirement number each assert checks.
//   2. Practice (NEW_KIND:testlab, test-cases): Testlab kill mode: from the written rules for return_bike(), write cases that kill 4 mutants (late by one day, negative day, wrong fee, missing bike).
//   3. Twist (py2, write-program): Mid-level the mayor adds late fees: extend the functions so new tests pass and all old tests still pass.
//   4. Debug (NEW_KIND:predict, predict-output): Tap-lines mode: a teammate's 25-line pull request has 2 seeded issues (off-by-one due day, missing validation). Tap both lines; the Boss then uses the fixed code.
//   5. Boss (py2, mini-project): A city bike system with dicts: book(), return_bike() and report() validate with try/except and raise. Hidden maps include invalid and attacker-style inputs and show the failing input.
import type { LevelDef } from "../levels.ts";

export const ISLAND_95: LevelDef[] = [];
