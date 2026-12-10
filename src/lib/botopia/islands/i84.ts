// Island 84 "Decision Tree Grove" (G8, island 10 of 11: Python World 2: Functions, Lists, Text and Data).
// Topic: Decision trees as nested ifs, and accuracy as correct out of total
// Strands: AI, ALG, DAT, IMP. Theme: forest. Full brief: docs/botopia-islands.json ("84").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 84.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a 'will it rain?' tree as nested if/else on cloudy and windy. Predict the labels for 3 example days. The learn card shows a worked 'which question splits best' count.
//   2. Practice (py2, write-program): classify(legs, wings) returns 'bird', 'insect' or 'mammal'; run it on a list of tuples and print the labels and accuracy.
//   3. Twist (chat, test-cases): Chat lab: a ranger chatbot meets tricky sentences ('I am not happy'). The target is below 100% on purpose; the AI card asks why rules miss meaning.
//   4. Debug (py2, fix-bug): A tree has two branches swapped, so accuracy over 8 examples prints 5/8. Trace which fail and fix it to 8/8.
//   5. Boss (py2, mini-project): For each feature, count how many examples a one-question tree gets right with a majority label; print the best feature and its accuracy.
import type { LevelDef } from "../levels.ts";

export const ISLAND_84: LevelDef[] = [];
