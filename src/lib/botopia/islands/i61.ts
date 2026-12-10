// Island 61 "Driftwood Docks" (G6, island 4 of 11: Big Bots 3: Functions, Bytes and First Python).
// Topic: Review: functions, parameters, events, and testing a trained model
// Strands: PRG, AI, DBG, IMP. Theme: forest. Full brief: docs/botopia-islands.json ("61").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 61.
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode: read-only Walk(2), right, Walk(3), Climb(1). Fill the tile after each call, then run.
//   2. Practice (blocks, parsons): A shuffled starter mixes the inside of Hop(n) and the main calls. Rebuild both parts to cross the docks.
//   3. Twist (train, test-cases): Driftwood or Shell? Add examples, then reach 85% on a hidden exam set you never trained on.
//   4. Debug (chat, fix-bug): The dock shop bot answers 'opening times' to 'can I return this?'. Remove the overlapping keyword and set the fallback.
//   5. Boss (blocks, mini-project): Dock Delivery: Walk(n) plus while/if-else reach 3 piers on 2 test maps, collecting crates.
import type { LevelDef } from "../levels.ts";

export const ISLAND_61: LevelDef[] = [];
