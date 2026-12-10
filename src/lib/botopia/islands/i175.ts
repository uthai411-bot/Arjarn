// Island 175 "Refactor Reach" (Y4, island 11 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Professional code quality: refactoring safely with golden tests, design patterns, a mini version-control system, CI and semantic versioning
// Strands: DES, DBG, PRG, IMP. Theme: city. Full brief: docs/botopia-islands.json ("175").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 175.
//   1. Tutorial (py2, refactor-to-par): Refactor a 60-line report function below a line budget (parRequired); the golden output must match exactly.
//   2. Practice (py2, write-program): Replace a long if-chain of robot behaviours with strategy objects and add an observer that logs moves.
//   3. Twist (py2, write-program): Store commits as dicts keyed by toy hash with parent links; implement commit, log and checkout; print the log.
//   4. Debug (py2, fix-bug): test_ok(commit) is an expensive oracle; find the first bad commit among 120 by halving (linear scan is a mustFail), then fix the line it changed.
//   5. Boss (NEW_KIND:project, mini-project): Project kind: prepare Nano's Town release: CI suite green, changelog lines, and the correct semantic version for 3 listed changes.
import type { LevelDef } from "../levels.ts";

export const ISLAND_175: LevelDef[] = [];
