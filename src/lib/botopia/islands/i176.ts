// Island 176 "Firewall Fort" (Y4, island 12 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Web and application security: injection, cross-site scripting, request forgery, timing attacks, fuzzing and threat modelling
// Strands: SEC, DBG, NET. Theme: hall. Full brief: docs/botopia-islands.json ("176").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 176.
//   1. Tutorial (py2, faded-copy): The provided db_query(template, params) toy is shown beside a string-built query; convert 3 handlers and show the attack map now returns no rows.
//   2. Practice (py2, write-program): Escape < > & and quotes in user comments; print the safe page for 5 comments.
//   3. Twist (NEW_KIND:testlab, test-cases): Testlab break mode: a blacklist XSS filter removes '<script>' once; find an input that still produces a script tag.
//   4. Debug (py2, fix-bug): Password compare returns at the first mismatch (timing leak) and the form handler skips the CSRF token. Fix both.
//   5. Boss (py2, mini-project): Fuzz a command parser with 150 generated inputs from the LCG; print crashes found, fix them, then fill a STRIDE table; Nano passes the fort.
import type { LevelDef } from "../levels.ts";

export const ISLAND_176: LevelDef[] = [];
