// Island 27 "Basket Barn" (G1, island 7 of 8: Little Bots 1: Steps in Order).
// Topic: Sort things by one attribute (colour, shape, size) with a picture rule
// Strands: DAT, AI, MTH. Theme: farm. Full brief: docs/botopia-islands.json ("27").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 27.
//   1. Tutorial (sort, faded-copy): Sort lab in picture mode: features are 0/1 icons (isRed, isRound, isBig), rules shown as icons, 6 items. The ghost builds 'red to the left basket'; the child repeats it with a new fruit set.
//   2. Practice (sort, write-program): Round vs long vegetables: pick the shape icon to make one rule that sorts 6 items.
//   3. Twist (sort, write-program): The same fruits must now be sorted by size and the old colour rule fails. Swap the attribute. The voiced AI card asks which basket has more.
//   4. Debug (sort, fix-bug): The given rule sends green apples into the red basket because its colour icon is wrong. Tap the rule and fix it.
//   5. Boss (sort, mini-project): Harvest day: about 8 items into 3 baskets (red fruit, green fruit, everything else) with 2 rules in the right order.
import type { LevelDef } from "../levels.ts";

export const ISLAND_27: LevelDef[] = [];
