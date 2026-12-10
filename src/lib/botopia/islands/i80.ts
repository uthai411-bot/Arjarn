// Island 80 "Soundwave Shore" (G8, island 6 of 11: Python World 2: Functions, Lists, Text and Data).
// Topic: Sound and images as data: samples, file size, and lossy vs lossless
// Strands: REP, SYS, MTH, IMP. Theme: harbor. Full brief: docs/botopia-islands.json ("80").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 80.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: wave = [0,3,5,3,0,-3,-5,-3]; print(len(wave)), print(max(wave)), print(wave[2:5]). Predict.
//   2. Practice (py2, write-program): Print the size in KB (// 1024) of a 640x480 24-bit image and of 3 s of 44100 Hz 16-bit mono sound (bits // 8 // 1024). 2 maps.
//   3. Twist (py2, write-program): Compress [0,0,0,5,5,1] to '3x0 2x5 1x1', decompress it, and print True if it equals the original (revisits Pixel Patch).
//   4. Debug (py2, fix-bug): A shrinker should keep every second sample with wave[::2] but uses wave[1::3]; the restored length is wrong. Fix it; the AI card asks what was lost forever.
//   5. Boss (py2, mini-project): Given 4 tracks (rate, bits, seconds), print each size and the total, then which track fits a 200 KB limit after halving the sample rate.
import type { LevelDef } from "../levels.ts";

export const ISLAND_80: LevelDef[] = [];
