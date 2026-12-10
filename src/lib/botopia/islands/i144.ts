// Island 144 "Contract Cove" (Y2, island 7 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Specifications and abstract data types: preconditions, postconditions, representation invariants and testing against a spec
// Strands: PRG, DES, DBG. Theme: harbor. Full brief: docs/botopia-islands.json ("144").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 144.
//   1. Tutorial (py2, faded-copy): The worked spec for withdraw is shown; write the spec and checks for transfer, raising ValueError when preconditions fail.
//   2. Practice (NEW_KIND:testlab, test-cases): Testlab kill mode: from a spec for intersect(a, b) write partition cases that kill 6 mutants.
//   3. Twist (py2, write-program): A Rational ADT stores a reduced fraction with a positive denominator; write check_rep() and call it in every method.
//   4. Debug (NEW_KIND:predict, predict-output): Tap-lines mode: an English spec with 2 ambiguous sentences; tap them, then pick clearer rewrites on the AI card.
//   5. Boss (py2, mini-project): Implement IntervalSet (add, remove, contains) to its spec with a rep invariant; hidden spec tests must pass, and Nano visits the covered tiles.
import type { LevelDef } from "../levels.ts";

export const ISLAND_144: LevelDef[] = [];
