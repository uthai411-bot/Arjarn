// Island 107 "Hash Hollow" (G11, island 5 of 12: Code Craft 2: Data Structures, Objects and Data).
// Topic: Hash tables from scratch, and storing passwords as salted hashes
// Strands: ALG, SEC, PRG. Theme: maze. Full brief: docs/botopia-islands.json ("107").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 107.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: h(word) = sum of ord values % 8 for 5 cave names. Predict each bucket and spot the collision.
//   2. Practice (py2, fill-gap): buckets is a list of 8 lists of [key, value]. Fill put (update if present) and get (None if missing); answer 5 lookups.
//   3. Twist (py2, write-program): Put 40 words into tables using len(w) % 8 and (h * 31 + ord(c)) % 8; print bucket sizes and the longest chain for each.
//   4. Debug (NEW_KIND:testlab, test-cases): Testlab kill mode: write put/get cases that kill 3 broken tables (resize keeps % 8, duplicate key appended, get on missing crashes).
//   5. Boss (py2, mini-project): With the provided toy_hash(text), register users as (salt, toy_hash(salt + password)). Print login results and show two users with the same password get different stored hashes; on a correct login Nano enters the vault.
import type { LevelDef } from "../levels.ts";

export const ISLAND_107: LevelDef[] = [];
