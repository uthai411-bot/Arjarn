// Island 104 "Harvest Hackathon" (G10, island 11 of 11: Code Craft 1: Tracing, Sorting, Codes and Objects).
// Topic: Team project: requirements, test plan, build, evaluate; the start of the living codebase 'Nano's Town'
// Strands: DES, DBG, PRG, IMP, AI. Theme: farm. Full brief: docs/botopia-islands.json ("104").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 104.
//   1. Tutorial (NEW_KIND:testlab, test-cases): Testlab kill mode: 'eggs cost 4 coins; 10 or more get 10% off'. Write cases for price() (normal, boundary 9 and 10, invalid -1) that kill 3 mutants.
//   2. Practice (py2, write-program): Orders arrive as strings: print 'OK' or 'INVALID: reason' for each (non-numbers, negatives, zero, unknown products).
//   3. Twist (py2, write-program): For a new customer, find the past customer with the nearest tastes (sum of differences) and recommend their favourite stall; the AI card asks why 3 customers is too few data.
//   4. Debug (py2, fix-bug): The mission shows commits v1, v2, v3 of price(); v3 broke the boundary at 10. Restore v2's logic for that line while keeping v3's new feature.
//   5. Boss (NEW_KIND:project, mini-project): Project kind: the market module of the living codebase (stall.py editable, orders.py read-only, tests.py growing). Make the day's report pass all 8 tests; Nano delivers the prize to the top stall.
import type { LevelDef } from "../levels.ts";

export const ISLAND_104: LevelDef[] = [];
