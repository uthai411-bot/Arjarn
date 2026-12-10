// Island 58 "Keystone Keep" (G5, island 9 of 10: Big Bots 2: Counting, Data, Logic and Bits).
// Topic: Security rules: judge passwords and messages with if-rules; two locks are safer than one
// Strands: SEC, IMP, ALG, DAT. Theme: city. Full brief: docs/botopia-islands.json ("58").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 58.
//   1. Tutorial (sort, fill-gap): Passwords as features (length, digits, symbols, isCommonWord 0/1). Starter rule: length < 8 is weak; add rules so 3-random-word passwords land in 'strong'.
//   2. Practice (sort, write-program): Messages have urgentWords, unknownSender (0/1) and asksPassword (0/1). Sort them into 'safe' and 'ask an adult'.
//   3. Twist (sort, write-program): Features passwordOK and codeOK: 'passwordOK < 1 -> deny; codeOK < 1 -> deny; otherwise allow'. 2FA as rule order.
//   4. Debug (sort, fix-bug): The 'safe' rule sits first, so a message asking for a password is marked safe. Reorder and fix one wrong number.
//   5. Boss (sort, mini-project): Keep's Inbox: 24 messages into 'safe', 'ask an adult' and 'block and report'. Bonus star for 4 rules or fewer.
import type { LevelDef } from "../levels.ts";

export const ISLAND_58: LevelDef[] = [];
