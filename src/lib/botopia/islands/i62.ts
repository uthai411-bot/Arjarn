// Island 62 "Byte Bazaar" (G6, island 5 of 11: Big Bots 3: Functions, Bytes and First Python).
// Topic: 8 bits make a byte; letters are bytes too (ASCII)
// Strands: REP, SYS, MTH. Theme: city. Full brief: docs/botopia-islands.json ("62").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 62.
//   1. Tutorial (NEW_KIND:bits, fill-gap): Price tags in binary: read 3 tags, then write prices 77, 150 and 255. The first tag is guided.
//   2. Practice (NEW_KIND:bits, write-program): Letters mode with an ASCII table (65 = A). Decode the shop sign 'HI', then encode 'CAT' as three bytes.
//   3. Twist (NEW_KIND:bits, write-program): RGB mode: match 3 lantern colours by setting the R, G and B bytes (revisits Pixel Palace pixels).
//   4. Debug (NEW_KIND:bits, fix-bug): A shopkeeper wrote binary prices backwards. Fix two tags so they show 12 and 200.
//   5. Boss (NEW_KIND:bits, mini-project): Bazaar Banner: encode a 4-letter shop name in ASCII, then light the lamps for how many bytes it uses with its 3-byte colour (7). The AI card compares this with a 1 MB photo.
import type { LevelDef } from "../levels.ts";

export const ISLAND_62: LevelDef[] = [];
