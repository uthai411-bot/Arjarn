// Island 57 "Packet Pier" (G5, island 8 of 10: Big Bots 2: Counting, Data, Logic and Bits).
// Topic: Messages travel in small packets with addresses, and routers pass them along
// Strands: NET, ALG, SYS. Theme: harbor. Full brief: docs/botopia-islands.json ("57").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 57.
//   1. Tutorial (blocks, faded-copy): First Packet: Nano is a packet on cable tiles (lineOnly) from a house to the server flag; the starter is until + if/else with one branch empty.
//   2. Practice (blocks, test-cases): The same router program must deliver on 3 cable networks with different bends.
//   3. Twist (blocks, test-cases): The same router program meets a network where one cable is cut (a wall) and a detour exists; adjust the check order so it still delivers on all maps.
//   4. Debug (blocks, fix-bug): The router checks path_right before path_ahead, so packets take a long detour and miss the server on map 2. Reorder the checks.
//   5. Boss (blocks, mini-project): A jam (rock) blocks one cable and must be mined; one program must win 3 test networks.
import type { LevelDef } from "../levels.ts";

export const ISLAND_57: LevelDef[] = [];
