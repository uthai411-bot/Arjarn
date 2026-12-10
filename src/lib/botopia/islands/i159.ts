// Island 159 "Request Relay" (Y3, island 8 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Review: the web stack end to end: DNS hierarchy, HTTP, REST APIs and JSON
// Strands: NET, PRG, DAT. Theme: city. Full brief: docs/botopia-islands.json ("159").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 159.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a resolver walks root, '.th' and 'botopia.th' servers with a cache. Predict the queries made for 3 names.
//   2. Practice (py2, write-program): Map 'GET /ships/7' and 'POST /ships' to handler functions and print status codes and bodies.
//   3. Twist (py2, write-program): Write to_json and from_json for dicts of strings, ints and lists (no json module); round-trip 4 values.
//   4. Debug (py2, fix-bug): A handler returns 200 for a missing ship and builds JSON with single quotes. Fix both.
//   5. Boss (py2, mini-project): Trace one page load: DNS, HTTP request, REST handler, query, JSON response; print every hop; Nano relays the reply.
import type { LevelDef } from "../levels.ts";

export const ISLAND_159: LevelDef[] = [];
