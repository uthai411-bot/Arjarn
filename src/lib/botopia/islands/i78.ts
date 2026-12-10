// Island 78 "Slice Orchard" (G8, island 3 of 11: Python World 2: Functions, Lists, Text and Data).
// Topic: Strings and slicing [a:b:step], and string methods (upper, lower, strip, split, join, replace)
// Strands: PRG, DAT, IMP. Theme: farm. Full brief: docs/botopia-islands.json ("78").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 78.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: word = 'PINEAPPLE'; print(word[0:4]), print(word[-5:]), print(word[::2]). Predict the 3 lines.
//   2. Practice (py2, write-program): A list of names with stray spaces and mixed case ('  mALi ', 'KHUN '). Print each cleaned to 'Mali', 'Khun'.
//   3. Twist (py2, write-program): Loop over the characters of s = '1011', doubling and adding 1 for '1'; print 11, and 255 for '11111111' (revisits Hex Hollow).
//   4. Debug (py2, fix-bug): A crate-code reader uses code[1:3] instead of code[0:3] and split(' ') on comma lines. Fix both.
//   5. Boss (py2, mini-project): Input lines like 'apple:5' with messy spacing: clean them, print the fruit with most crates and the total, and one summary line with ', '.join(). One hidden map has an empty line.
import type { LevelDef } from "../levels.ts";

export const ISLAND_78: LevelDef[] = [];
