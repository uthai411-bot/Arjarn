// Island 48 "Bit Bay" (G4, island 7 of 10: Big Bots 1: Words, Loops and Decisions).
// Topic: Binary: 5 on/off cards count from 0 to 31
// Strands: REP, MTH, SYS, SEC. Theme: harbor. Full brief: docs/botopia-islands.json ("48").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 48.
//   1. Tutorial (NEW_KIND:bits, fill-gap): Lamps mode: 4 lighthouse lamps worth 1, 2, 4, 8 with dots. Make 5, 9, 12 and 15; the first two targets have one lamp already lit.
//   2. Practice (NEW_KIND:bits, write-program): A 16 card is added and the dots hide. Make 19, 26 and 31, then read 3 lit boats and type their numbers.
//   3. Twist (blocks, test-cases): A row of 5 posts worth 16..1, where a rock on a post means 1. One 'until at_flag: if rock_ahead: mine; forward' program clears 3 fence maps; the AI card asks which number the last fence showed.
//   4. Debug (NEW_KIND:bits, fix-bug): The ship's lamps should say 22 but make 18. Flip the one wrong lamp; then a second signal (13 shown as 15).
//   5. Boss (NEW_KIND:bits, mini-project): Read 3 incoming lamp signals, then answer each with its number plus one (lit as lamps). The AI card shows letters can be numbers too (A=1...), a preview of Byte Bazaar.
import type { LevelDef } from "../levels.ts";

export const ISLAND_48: LevelDef[] = [];
