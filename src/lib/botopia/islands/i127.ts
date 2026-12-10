// Island 127 "Proof Plateau" (Y1, island 3 of 13: University Year 1: Foundations of Computer Science).
// Topic: Proofs and counterexamples: direct proof, contradiction, invariants, and why one counterexample is enough
// Strands: MTH, ALG, DBG. Theme: mine. Full brief: docs/botopia-islands.json ("127").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 127.
//   1. Tutorial (py2, faded-copy): 'n*n + n + 41 is always prime': the worked checker loops n from 0; finish it so it prints the first counterexample (n = 40).
//   2. Practice (py2, write-program): Insert assert lines that check 'the left part is sorted' after each step of insertion sort; all 3 test lists must pass without assertion errors.
//   3. Twist (py2, write-program): Nano moves like a knight on a huge board (coordinates near 10^6). Print REACHABLE or IMPOSSIBLE in one step count using colour parity; BFS runs out of ticks (mustFail).
//   4. Debug (NEW_KIND:testlab, test-cases): Testlab break mode: the claim 'this max_gap function is correct' is false. Find an input where it differs from the reference.
//   5. Boss (py2, mini-project): For every board up to 6x6, check that the domino tiling claim holds by computing it; print the table and the general rule as a sentence choice on the AI card.
import type { LevelDef } from "../levels.ts";

export const ISLAND_127: LevelDef[] = [];
