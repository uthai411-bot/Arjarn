// Island 41 "Router Roads" (G3, island 5 of 8: Little Bots 3: Tricks, Sensors and Signals).
// Topic: Messages travel as packets through router crossroads: pick a working, short route
// Strands: NET, ALG, PRG. Theme: maze. Full brief: docs/botopia-islands.json ("41").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 41.
//   1. Tutorial (blocks, faded-copy): A packet-bot starts at a computer and must reach the server flag through 2 router crossroads. The starter has the route minus its last 2 blocks.
//   2. Practice (blocks, write-program): Three possible roads to the server; the par star needs the one with the fewest tiles.
//   3. Twist (blocks, write-program): The same network with a wall on the shortest road. Reroute by the next shortest path, so the internet still works.
//   4. Debug (blocks, fix-bug): The packet program turns into a dead end at a router. Fix the one wrong turn.
//   5. Boss (blocks, write-program): Deliver 3 message gears to the server; the repeated 'router hop' [F F R] becomes a My Move (par star).
import type { LevelDef } from "../levels.ts";

export const ISLAND_41: LevelDef[] = [];
