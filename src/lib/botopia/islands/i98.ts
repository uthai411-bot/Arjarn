// Island 98 "Squeeze Springs" (G10, island 5 of 11: Code Craft 1: Tracing, Sorting, Codes and Objects).
// Topic: Compression: shorter codes for common letters (prefix codes) and dictionary compression
// Strands: REP, ALG, MTH. Theme: forest. Full brief: docs/botopia-islands.json ("98").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 98.
//   1. Tutorial (py2, faded-copy): A table {'e':'0','t':'10',...}: encode a message to a bit string and print its length vs 8 bits per character. The worked loop is given minus the length line.
//   2. Practice (py2, write-program): Read a bit string one bit at a time until it matches a code; print the decoded words, which tell Nano how to turn at each sign.
//   3. Twist (py2, write-program): For 3 pixel rows, print the RLE length and the prefix-code length and which is smaller (revisits Soundwave Shore).
//   4. Debug (py2, fix-bug): The decoder resets its buffer one character late and forgets the final word. A map ending in a long code exposes it.
//   5. Boss (py2, mini-project): Replace repeated words with codes from a dict you build as you go; print the compressed list, its size vs the original, and decompress to check.
import type { LevelDef } from "../levels.ts";

export const ISLAND_98: LevelDef[] = [];
