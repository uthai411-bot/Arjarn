// Island 113 "Join Junction" (G11, island 11 of 12: Code Craft 2: Data Structures, Objects and Data).
// Topic: Linking tables: joins on a key, and GROUP BY with counts and sums
// Strands: DAT, PRG, NET. Theme: city. Full brief: docs/botopia-islands.json ("113").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 113.
//   1. Tutorial (py2, faded-copy): trains (station_id) and stations (id, name). The SQL JOIN is shown beside a nested-loop Python version with one blank. Print 'train station' rows.
//   2. Practice (py2, refactor-to-par): The nested-loop join runs out of ticks on a 150 x 150 map (mustFail). Build a dict index first; identical output.
//   3. Twist (NEW_KIND:predict, predict-output): Text view (SQL GROUP BY with COUNT and SUM) with a py2 reference: predict the result rows.
//   4. Debug (py2, fix-bug): The join uses 'stationId' instead of 'station_id' (KeyError), and the count adds 1 per station instead of per train. Fix both.
//   5. Boss (py2, mini-project): Join passengers, tickets and trains, group revenue by line, and print the result as JSON-style text ({"line": "Red", "revenue": 120}); Nano walks to the busiest platform.
import type { LevelDef } from "../levels.ts";

export const ISLAND_113: LevelDef[] = [];
