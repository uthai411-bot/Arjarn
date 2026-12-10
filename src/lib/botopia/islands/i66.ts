// Island 66 "Webpage Weir" (G6, island 10 of 11: Big Bots 3: Functions, Bytes and First Python).
// Topic: How a web page loads: a request travels to the server and many response packets come back
// Strands: NET, SEC, ALG, SYS. Theme: maze. Full brief: docs/botopia-islands.json ("66").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 66.
//   1. Tutorial (typed-blocks, faded-copy): The request packet travels cables from a laptop to the web-server flag with hop(n) calls and a turn; the starter misses the last call.
//   2. Practice (typed-blocks, test-cases): A page is split into 3 packets on 3 cable routes at once (swarm). One while + if/else program must deliver them all.
//   3. Twist (NEW_KIND:predict, predict-output): End-tile mode, typed view: the read-only response program on the return network. Tap where the response arrives; the AI card explains DNS.
//   4. Debug (typed-blocks, fix-bug): 'while path_ahead(): forward()' never ends on a ring cable (the friendly step-limit clue fires). Change it to 'while not at_flag()' with the right check.
//   5. Boss (typed-blocks, mini-project): Page Load: deliver the request around a broken link (a rock to mine) with hop(n) plus decisions on 3 test networks.
import type { LevelDef } from "../levels.ts";

export const ISLAND_66: LevelDef[] = [];
