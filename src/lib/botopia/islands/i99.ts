// Island 99 "Midway Marsh" (G10, island 6 of 11: Code Craft 1: Tracing, Sorting, Codes and Objects).
// Topic: Review: traces, sorts, ciphers and compression mixed together
// Strands: DBG, ALG, PRG. Theme: maze. Full brief: docs/botopia-islands.json ("99").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 99.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: 4 short snippets (a swap, a Caesar shift, a merge step, a prefix decode). Predict each output.
//   2. Practice (py2, parsons): Shuffled merge lines with one paired distractor (i < len(a) vs i <= len(a)).
//   3. Twist (py2, trace-table): Print the list after each insertion for 6 marsh heights.
//   4. Debug (py2, fix-bug): A program sorts coded names: it decodes with + key instead of - key and sorts before decoding. Fix both.
//   5. Boss (py2, mini-project): Decode Caesar messages, sort them by a number at their start, compress repeated words, and print the final message for Nano to follow.
import type { LevelDef } from "../levels.ts";

export const ISLAND_99: LevelDef[] = [];
