// Island 168 "Hardness Hollow" (Y4, island 4 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Hard problems: P vs NP, reductions, NP-completeness, and approximation algorithms
// Strands: ALG, MTH. Theme: mine. Full brief: docs/botopia-islands.json ("168").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 168.
//   1. Tutorial (py2, faded-copy): The worked 2-approximation for vertex cover picks both ends of an uncovered edge; print the cover and compare with the brute-force optimum on 3 small graphs.
//   2. Practice (py2, write-program): Verify proposed solutions for subset-sum and 3-colouring in one pass; print VALID or INVALID.
//   3. Twist (py2, write-program): Turn an independent-set instance into a vertex-cover instance (complement) and check both answers agree on 4 graphs.
//   4. Debug (py2, fix-bug): A subset-sum search tries all 2^n subsets on n = 25 and runs out of ticks; prune with a running-sum bound so the given instances pass.
//   5. Boss (py2, mini-project): Colour an exam-clash graph; print the minimum number of colours by trying orders in a fixed order, and the greedy count; Nano mines in colour order.
import type { LevelDef } from "../levels.ts";

export const ISLAND_168: LevelDef[] = [];
