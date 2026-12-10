// Island 85 "Makers' Market" (G8, island 11 of 11: Python World 2: Functions, Lists, Text and Data).
// Topic: G8 capstone: split a project into functions, test a teammate's helper, and integrate
// Strands: DES, PRG, DBG, IMP. Theme: city. Full brief: docs/botopia-islands.json ("85").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 85.
//   1. Tutorial (py2, write-program): tasks = list of [name, state]; move 3 tasks between 'todo', 'doing' and 'done', then print the three columns.
//   2. Practice (NEW_KIND:testlab, test-cases): Testlab kill mode: spec for discount(price, qty). Write at most 5 cases (input + expected) that catch 3 broken versions (boundary at 10, negative, rounding).
//   3. Twist (py2, write-program): A teammate's compute_total(orders) is locked with a description. Write receipt(orders) that uses it and prints neat lines.
//   4. Debug (py2, fix-bug): One part returns prices in satang and the other expects baht, so totals are 100 times too big. Fix it at the boundary; each part's own checks still pass.
//   5. Boss (py2, mini-project): Orders like 'mango 3': parse(), a price lookup from (item, price) tuples, total and best-seller functions, a day report. One hidden map has an unknown item.
import type { LevelDef } from "../levels.ts";

export const ISLAND_85: LevelDef[] = [];
