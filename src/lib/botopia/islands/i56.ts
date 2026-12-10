// Island 56 "Pixel Palace" (G5, island 6 of 10: Big Bots 2: Counting, Data, Logic and Bits).
// Topic: 8 bits count to 255, and a black-and-white picture is rows of bits
// Strands: REP, MTH, AI, DAT. Theme: hall. Full brief: docs/botopia-islands.json ("56").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 56.
//   1. Tutorial (NEW_KIND:bits, fill-gap): Lamps mode: 32, 64 and 128 are added one at a time. Make 40, 100, 200 and 255.
//   2. Practice (NEW_KIND:bits, write-program): Pixels mode, 8x8: decode rows of 0/1 into a crown, then encode a shown heart as 0/1 rows.
//   3. Twist (blocks, write-program): Gears are placed in a 3x3 pixel square shape; nested repeats collect them all (par star, revisits Nesting Nook).
//   4. Debug (NEW_KIND:bits, fix-bug): Pixels mode: a sprite's row 4 has one flipped bit. Find it from the picture and fix it.
//   5. Boss (NEW_KIND:bits, mini-project): Pixels mode: encode an 8x8 two-colour banner, then read each row as an 8-bit number (lamps) for the palace's 'number banner'. The AI card notes that runs of the same colour can be squeezed (Pixel Patch).
import type { LevelDef } from "../levels.ts";

export const ISLAND_56: LevelDef[] = [];
