// Island 177 "Raster Range" (Y4, island 13 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Graphics and human-computer interaction: rasterising lines, colour and contrast, and accessible interface design
// Strands: REP, DES, MTH, IMP. Theme: meadow. Full brief: docs/botopia-islands.json ("177").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 177.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: draw a line from (0,0) to (7,3) on a grid. Predict the filled cells.
//   2. Practice (py2, write-program): Rasterise a triangle outline and fill it with scanlines; print the grid.
//   3. Twist (py2, write-program): Compute contrast ratios (x100 integers) using the provided sRGB-to-linear table; print PASS for at least 4.5:1.
//   4. Debug (py2, fix-bug): Steep lines skip cells and negative slopes draw backwards. Fix both.
//   5. Boss (py2, mini-project): A UI spec is a list of dicts (size, fg, bg, countdown, preTicked); print every violation (touch target under 48, contrast under 4.5, timers, pre-ticked consent); Nano paints the fixed screen.
import type { LevelDef } from "../levels.ts";

export const ISLAND_177: LevelDef[] = [];
