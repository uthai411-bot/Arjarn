// Island 151 "Guildhall Isle" (Y2, island 14 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Team software practice: version control (diffs, merges, bisect), code review and continuous integration in Nano's Town
// Strands: DES, DBG, PRG, IMP. Theme: hall. Full brief: docs/botopia-islands.json ("151").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 151.
//   1. Tutorial (py2, faded-copy): The worked line-diff (LCS from Lattice Loft) is given; print +/- lines for 3 file pairs.
//   2. Practice (py2, write-program): Given base, ours and theirs, merge line lists; print the result or CONFLICT markers.
//   3. Twist (py2, write-program): test_ok(commit) is an expensive oracle; find the first bad commit among 150 by halving (linear scan is a mustFail).
//   4. Debug (NEW_KIND:predict, predict-output): Tap-lines mode: a feature pull request with 2 seeded issues (missing test, broken invariant). Tap both, then fix them in the Boss.
//   5. Boss (NEW_KIND:project, mini-project): Project kind: merge a 'night market' feature into Nano's Town, fix the reviewed issues, and keep the CI test suite green.
import type { LevelDef } from "../levels.ts";

export const ISLAND_151: LevelDef[] = [];
