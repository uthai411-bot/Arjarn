// Island 96 "Prediction Pond" (G10, island 1 of 11: Code Craft 1: Tracing, Sorting, Codes and Objects).
// Topic: Trace tables, predicting output, and writing tests as predictions
// Strands: DBG, PRG, ALG. Theme: meadow. Full brief: docs/botopia-islands.json ("96").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 96.
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode: an 8-line loop over nums = [4,7,2,9] updates total and count; the first two rows are filled. Complete the table in your head.
//   2. Practice (NEW_KIND:predict, predict-output): Text view (OCR-style pseudocode: 'for i = 0 to len-1 ... next i') with a py2 reference. Predict the tallest tower and its index, then translate it in the next level.
//   3. Twist (NEW_KIND:testlab, test-cases): Testlab kill mode: steps_to_flag(moves) counts 'F' letters. Write up to 5 cases (normal, empty, all turns, lowercase) that kill 3 mutants.
//   4. Debug (py2, fix-bug): A binary search has 'while lo < hi' (misses the last item) and 'lo = mid' (loops forever). Add print(lo, mid, hi), fix both, and Nano walks the found index.
//   5. Boss (py2, mini-project): final_position(moves) simulates x, y and facing for strings like 'FFRFLF' with a direction dict; print the predicted cell, then the real Nano must land on it.
import type { LevelDef } from "../levels.ts";

export const ISLAND_96: LevelDef[] = [];
