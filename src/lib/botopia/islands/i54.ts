// Island 54 "Twin Gate Glade" (G5, island 4 of 10: Big Bots 2: Counting, Data, Logic and Bits).
// Topic: AND, OR, NOT: join two checks into one decision
// Strands: ALG, MTH, SYS, DAT. Theme: meadow. Full brief: docs/botopia-islands.json ("54").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 54.
//   1. Tutorial (sort, fill-gap): Jam fruit must be ripe AND soft. Rule 1 sends ripeness < 5 to 'wait'; add rule 2 (softness > 6 to 'jam'); otherwise goes to 'shop'. (The lab has no AND operator, so order does the work.)
//   2. Practice (sort, write-program): Parcels go on the truck if weight > 8 OR size > 7, otherwise on the bike. Build two rules that point to the same basket.
//   3. Twist (blocks, test-cases): T-junction maps where only 'if path_left: if path_right: ...' wins all 3 test maps; a single If is a mustFail.
//   4. Debug (sort, fix-bug): The 'safe to swim' rule uses > where it needs <, so every stormy day says 'swim'. Fix the comparison.
//   5. Boss (sort, mini-project): Glade Gatekeeper: sort tickets into 'ride', 'kids' ride' and 'sorry' using age and height (AND) or a helper pass (OR). Bonus star for 3 rules or fewer; the AI card has a 4-row truth table.
import type { LevelDef } from "../levels.ts";

export const ISLAND_54: LevelDef[] = [];
