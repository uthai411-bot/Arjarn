// Island 42 "Teach-a-Bot Orchard" (G3, island 6 of 8: Little Bots 3: Tricks, Sensors and Signals).
// Topic: Learning from examples: a machine that learns can make mistakes, and more examples help
// Strands: AI, DAT, IMP. Theme: farm. Full brief: docs/botopia-islands.json ("42").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 42.
//   1. Tutorial (train, faded-copy): Train lab in picture mode (fruit icons on size and colour axes). Three examples are placed; the child places the fourth and a new fruit is guessed by its nearest neighbour.
//   2. Practice (train, write-program): Add labelled examples until all 5 test fruits are guessed correctly.
//   3. Twist (train, write-program): A new fruit type (kiwi) arrives and Nano guesses wrong; add a few kiwi examples until it guesses right.
//   4. Debug (train, fix-bug): Only one example per group, so guesses near the middle go wrong. Add examples near the border until the test fruits pass.
//   5. Boss (sort, mini-project): Sort the same fruits with picture rules in the sort lab (revisits Basket Barn). The voiced AI card asks: which way was easier, rules or examples?
import type { LevelDef } from "../levels.ts";

export const ISLAND_42: LevelDef[] = [];
