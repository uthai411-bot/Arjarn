// Island 146 "Grammar Gulch" (Y2, island 9 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Grammars and parsing: tokenising, BNF, recursive-descent parsing and expression trees
// Strands: PRG, MTH, ALG. Theme: mine. Full brief: docs/botopia-islands.json ("146").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 146.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: tokenize('12+3*(4-1)'). Predict the token list.
//   2. Practice (py2, write-program): Given expr := term (('+'|'-') term)*, write parse_expr and parse_term for + - * / (integer) and print the tree as nested tuples.
//   3. Twist (py2, write-program): Evaluate parsed trees; print results for 5 expressions (depth limit raised to 100).
//   4. Debug (py2, fix-bug): The parser treats 8-3-2 as 8-(3-2) and multiplies before parentheses. Fix both.
//   5. Boss (py2, mini-project): Parse 'repeat 3 { forward; if rock { mine } }' style programs into trees and run them on Nano on 2 maps.
import type { LevelDef } from "../levels.ts";

export const ISLAND_146: LevelDef[] = [];
