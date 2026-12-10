// Island 101 "Gate Garden" (G10, island 8 of 11: Code Craft 1: Tracing, Sorting, Codes and Objects).
// Topic: Boolean algebra: De Morgan's laws and 3-input circuits, ending in a half adder
// Strands: MTH, SYS, PRG. Theme: maze. Full brief: docs/botopia-islands.json ("101").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 101.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: not (a and b) and (not a) or (not b) printed side by side for all 4 rows. Predict the rows and whether they always match.
//   2. Practice (py2, fill-gap): Fill Q = (A and B) or not C as 0/1 logic and print all 8 rows in order.
//   3. Twist (py2, test-cases): 'Forward if path ahead and no rock, otherwise turn right' as one expression of path_ahead() and rock_ahead(), driving Nano through a hedge maze on 2 maps.
//   4. Debug (py2, fix-bug): XOR is written as (a or b), and not(a and b) was 'simplified' to (not a and not b). Print both tables side by side and fix both.
//   5. Boss (py2, mini-project): For bits a and b print 'a b -> sum carry' (sum = XOR, carry = AND), then use it to add two 1-bit sensor readings that tell Nano how many steps to take.
import type { LevelDef } from "../levels.ts";

export const ISLAND_101: LevelDef[] = [];
