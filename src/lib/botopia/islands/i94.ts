// Island 94 "Data Detective Dock" (G9, island 11 of 12: Python World 3: Structure, Search and Safety).
// Topic: Honest numbers: mean vs median, outliers, chance vs exact probability, and text bar charts
// Strands: DAT, MTH, IMP, AI. Theme: harbor. Full brief: docs/botopia-islands.json ("94").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 94.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: ages = [12, 13, 13, 14, 90]; print sum(ages) // len(ages) and the middle of sorted(ages). Predict both.
//   2. Practice (py2, write-program): Print the median of 3 lists (odd and even lengths; for even, print the two middle values), integers only.
//   3. Twist (py2, write-program): A provided LCG x = (a*x + c) % m rolls a die 120 times. Count each face, print a '*' bar chart, and the exact expected count (20).
//   4. Debug (py2, fix-bug): The average also counts rows marked invalid and uses the wrong length. Fix both (integer //).
//   5. Boss (py2, mini-project): A month-to-temperature dict: print mean, median, the hottest month and a bar chart, then a rule-based conclusion line (ALERT or OK).
import type { LevelDef } from "../levels.ts";

export const ISLAND_94: LevelDef[] = [];
