// Island 102 "Record Vault" (G10, island 9 of 11: Code Craft 1: Tracing, Sorting, Codes and Objects).
// Topic: Tables of records and queries: SELECT, WHERE, ORDER BY, and primary keys
// Strands: DAT, PRG, SEC. Theme: mine. Full brief: docs/botopia-islands.json ("102").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 102.
//   1. Tutorial (py2, faded-copy): The miners table is a list of dicts. 'SELECT name FROM miners WHERE gems > 5' is shown beside its Python twin with one blank. Print the names.
//   2. Practice (py2, fill-gap): Fill the key function and reverse argument for ORDER BY gems DESC; print 'name gems' for the top 3.
//   3. Twist (NEW_KIND:predict, predict-output): Text view (SQL) with a py2 reference: "SELECT id FROM ore WHERE kind = 'gold' ORDER BY weight". Predict the result rows.
//   4. Debug (py2, fix-bug): where() compares '5' (text from CSV) with 5, and duplicate ids silently overwrite in the index. Fix the conversion and print 'DUPLICATE id 7'.
//   5. Boss (py2, mini-project): Run query dicts like {'select': [...], 'where': ('kind', '=', 'gem'), 'order': 'weight'}; values containing a quote are rejected (an injection preview). The first row's spot number tells Nano which rock to mine.
import type { LevelDef } from "../levels.ts";

export const ISLAND_102: LevelDef[] = [];
