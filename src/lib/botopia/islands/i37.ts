// Island 37 "Trick Tree Hollow" (G3, island 1 of 8: Little Bots 3: Tricks, Sensors and Signals).
// Topic: Teach Nano a trick (My Move function) once, then use it many times
// Strands: PRG, ALG, DES. Theme: forest. Full brief: docs/botopia-islands.json ("37").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 37.
//   1. Tutorial (blocks, faded-copy): A tree-root stair: My Move = [F J] is defined; the main program calls it twice and the child adds the third call. Palette adds fn.
//   2. Practice (blocks, fill-gap): The main program (My Move, R, My Move, R, My Move) is given. Fill the My Move body so Nano walks a square path.
//   3. Twist (blocks, refactor-to-par): A long program repeats the chunk [F F L] in 3 places with a jump in between. Fit the backpack (parRequired) by using fn.
//   4. Debug (blocks, fix-bug): The My Move body has a wrong turn, so Nano goes wrong 3 times. Fix the trick once and it is fixed everywhere.
//   5. Boss (blocks, write-program): A spiral climb inside a hollow tree: design My Move [F F J R] and call it with repeat to reach the top flag (par star).
import type { LevelDef } from "../levels.ts";

export const ISLAND_37: LevelDef[] = [];
