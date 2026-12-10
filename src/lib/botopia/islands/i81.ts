// Island 81 "Guess Grotto" (G8, island 7 of 11: Python World 2: Functions, Lists, Text and Data).
// Topic: Halving search: guess the number, count the steps, compare with linear
// Strands: ALG, MTH, PRG. Theme: mine. Full brief: docs/botopia-islands.json ("81").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 81.
//   1. Tutorial (NEW_KIND:predict, predict-output): Count mode: secret = 37, low, high = 1, 100, mid = (low + high) // 2 with 'higher'/'lower'. Predict how many guesses it takes.
//   2. Practice (py2, fill-gap): Complete while low <= high (low = mid + 1, high = mid - 1) so it prints each guess and 'FOUND in N'; 3 secrets.
//   3. Twist (py2, write-program): For secrets 7, 63 and 99, count linear guessing and halving; print 'secret linear halving' rows.
//   4. Debug (py2, fix-bug): low = mid instead of low = mid + 1 sticks on some secrets (step-limit clue). Find the secret that triggers it, then fix the line.
//   5. Boss (py2, mini-project): check(i) is a provided function that costs about 100 ticks per call. Find a target in a sorted list of 200 depths: a linear scan runs out of ticks (mustFail), halving passes. Print each mid checked, or -1.
import type { LevelDef } from "../levels.ts";

export const ISLAND_81: LevelDef[] = [];
