// Island 114 "Discovery Fair" (G11, island 12 of 12: Code Craft 2: Data Structures, Objects and Data).
// Topic: Data-science project in sprints: clean, analyse, chart honestly, conclude; extend Nano's Town
// Strands: DAT, AI, DES, MTH, IMP. Theme: meadow. Full brief: docs/botopia-islands.json ("114").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 114.
//   1. Tutorial (py2, faded-copy): Remove blanks, impossible ages and duplicate visitor ids (a set of seen ids); print kept and dropped with reasons.
//   2. Practice (py2, write-program): Mean, median, mode and range of waiting times; money stays in integer satang. A float demo prints 0.1 + 0.2 (floats on, CPython-checked) to show why.
//   3. Twist (py2, write-program): Two text bar charts: one scaled from 0, one cut to start at 90. Print which is honest; print 'WARNING: biased sample' if one age group is over 70%.
//   4. Debug (NEW_KIND:predict, predict-output): Tap-lines mode: teammate v1 and v2; tap the 2 changed lines that broke the even-length median and the mean's divisor.
//   5. Boss (NEW_KIND:project, mini-project): Project kind: add a dashboard module to Nano's Town that reads the market data from G10, prints stats per stall and a chart, and passes the growing test suite.
import type { LevelDef } from "../levels.ts";

export const ISLAND_114: LevelDef[] = [];
