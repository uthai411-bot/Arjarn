// Island 86 "Grid Glen" (G9, island 1 of 12: Python World 3: Structure, Search and Safety).
// Topic: 2D lists (grids): rows, columns and nested loops; images as grids
// Strands: PRG, REP, ALG. Theme: meadow. Full brief: docs/botopia-islands.json ("86").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 86.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: grid = [[0,1,0],[1,1,1],[0,1,0]] printed as '#' and '.'. Predict the picture.
//   2. Practice (py2, fill-gap): Fill the blanks to count lit pixels and print grid[r][c] for 3 coordinates; 2 grids of different sizes.
//   3. Twist (py2, write-program): Flip an image with row[::-1] and invert it (1 - pixel); print both.
//   4. Debug (py2, fix-bug): grid[c][r] works on a square image but raises IndexError on a 3x5 one. Fix the swapped indexes.
//   5. Boss (py2, mini-project): Nano sweeps a 4x4 glen row by row reading number() into a 2D list. Print the map and the (row, col) of the highest tile; 2 maps.
import type { LevelDef } from "../levels.ts";

export const ISLAND_86: LevelDef[] = [];
