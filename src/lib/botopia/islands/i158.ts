// Island 158 "Query Quay" (Y3, island 7 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Databases: relational model, reading SQL, normalisation, indexes, NULL and constraints
// Strands: DAT, PRG, SEC. Theme: city. Full brief: docs/botopia-islands.json ("158").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 158.
//   1. Tutorial (NEW_KIND:predict, predict-output): Text view: a SELECT with JOIN, GROUP BY and HAVING with a py2 reference. Predict the rows.
//   2. Practice (py2, write-program): Use the provided select(rows, where_fn, order_key) to answer 5 questions over ship and cargo tables.
//   3. Twist (py2, write-program): Split a flat orders table into customers, orders and items; print the new tables and show the update anomaly is gone.
//   4. Debug (py2, fix-bug): A count treats None as a value, and an insert accepts an order for a missing customer. Fix both with explicit checks.
//   5. Boss (py2, mini-project): Answer 150 lookups on a 200-row table with a dict index inside the tick budget (a scan is a mustFail); print the answers; Nano loads the matched crates.
import type { LevelDef } from "../levels.ts";

export const ISLAND_158: LevelDef[] = [];
