// Island 87 "Scope Springs" (G9, island 2 of 12: Python World 3: Structure, Search and Safety).
// Topic: Which box does a name point to? Local vs global, shared lists (aliasing), pure functions and assert
// Strands: PRG, DBG, DES. Theme: forest. Full brief: docs/botopia-islands.json ("87").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 87.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a global x, a function that sets x = 10 inside, and b = a; b.append(3). Predict every printed line.
//   2. Practice (py2, write-program): A spec plus 4 assert lines for water_level(rain, drain) are given; write the function until it prints 'ALL PASS'.
//   3. Twist (NEW_KIND:testlab, test-cases): Testlab kill mode: spring_volume() has 4 hidden mutants (zero, negative, large, swapped). Write at most 6 cases that kill them all.
//   4. Debug (py2, fix-bug): add_spring(name, springs) appends to the caller's list, so two maps share state. Make it pure: copy, add and return the new list.
//   5. Boss (py2, refactor-to-par): A fountain program changes 3 globals everywhere. Refactor into pure functions; hidden tests call them directly, within a line budget (parRequired).
import type { LevelDef } from "../levels.ts";

export const ISLAND_87: LevelDef[] = [];
