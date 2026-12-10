// Island 24 "Picnic Point" (G1, island 4 of 8: Little Bots 1: Steps in Order).
// Topic: Review: forward, turns and jumps; predict before you run
// Strands: PRG, ALG, DBG, SEC. Theme: harbor. Full brief: docs/botopia-islands.json ("24").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 24.
//   1. Tutorial (NEW_KIND:predict, predict-output): Tap mode: the read-only program F F R F is shown on a dock map. The child taps the tile where Nano will stop, then watches it run in Step mode. A wrong tap replays gently, then asks again on a sibling map.
//   2. Practice (blocks, parsons): Five shuffled blocks (F, F, L, J, F) for a dock path with a turn and a step. Drag them into order.
//   3. Twist (blocks, write-program): The Twirl Garden boss path flipped left to right. The child notices every turn must swap and writes the program.
//   4. Debug (blocks, fix-bug): A program for a path with a ledge is missing its J, so Nano stops below the step. Add the missing block in the right place.
//   5. Boss (blocks, write-program): Deliver 3 picnic gears along the pier with one turn and one jump: 7-8 blocks, optional par star.
import type { LevelDef } from "../levels.ts";

export const ISLAND_24: LevelDef[] = [];
