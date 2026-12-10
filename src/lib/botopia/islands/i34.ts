// Island 34 "Copycat Docks" (G2, island 6 of 8: Little Bots 2: Loops and Patterns).
// Topic: One program, many robots, and test maps: the same program must work everywhere
// Strands: PRG, DBG, ALG. Theme: harbor. Full brief: docs/botopia-islands.json ("34").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 34.
//   1. Tutorial (blocks, faded-copy): Three robots on three parallel docks; one program repeat 3 [F] moves them all. Starter: repeat with an empty body.
//   2. Practice (blocks, write-program): Three same-shaped L docks start in different rows. Write one program (repeat + turn) that brings every robot home.
//   3. Twist (blocks, test-cases): Three test maps share a route, but only some have a rock at tile 3. Include M so the same program passes all three (mining air is harmless).
//   4. Debug (blocks, fix-bug): The starter wins test map A but fails map B, shown side by side. Find the one block that only worked by luck and fix it.
//   5. Boss (blocks, write-program): Four robots deliver gears to four dock flags with one program (par star).
import type { LevelDef } from "../levels.ts";

export const ISLAND_34: LevelDef[] = [];
