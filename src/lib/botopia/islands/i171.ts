// Island 171 "Lambda Lake" (Y4, island 7 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Lambda calculus and evaluation: terms, substitution, beta reduction, evaluation strategies and Church numerals
// Strands: MTH, PRG. Theme: harbor. Full brief: docs/botopia-islands.json ("171").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 171.
//   1. Tutorial (NEW_KIND:predict, predict-output): Text view: (\x. x x)(\y. y) with a py2 reducer reference (normal order). Predict each step.
//   2. Practice (py2, write-program): Write subst(term, name, value) with renaming to avoid capture; test 5 cases.
//   3. Twist (py2, write-program): Reduce 4 terms in normal and applicative order; print step counts and which never finishes (step cap).
//   4. Debug (py2, fix-bug): Substitution replaces bound variables inside a lambda with the same name. Fix it.
//   5. Boss (py2, mini-project): Encode 0..5 and plus as term tuples, reduce plus 2 3, and decode the result to 5; Nano takes that many steps.
import type { LevelDef } from "../levels.ts";

export const ISLAND_171: LevelDef[] = [];
