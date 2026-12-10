// Island 63 "Reading Reef" (G6, island 6 of 11: Big Bots 3: Functions, Bytes and First Python).
// Topic: Read Python-shaped code before you write it: for, def, while and if in typed form
// Strands: PRG, DBG, ALG. Theme: harbor. Full brief: docs/botopia-islands.json ("63").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 63.
//   1. Tutorial (NEW_KIND:predict, predict-output): End-tile mode, typed view: 'for i in range(3): forward(); right()'. Tap the stop tile, then watch each line light up.
//   2. Practice (NEW_KIND:predict, trace-table): Table mode, typed view: a while/if-else program on 5 steps. Fill 'if' or 'else' for each step.
//   3. Twist (typed-blocks, parsons): A block program is shown; drag the shuffled typed lines (indentation fixed) into the matching order. No typing yet.
//   4. Debug (NEW_KIND:predict, predict-output): Tap-lines mode, typed view: a working program and a broken copy; tap the one line that differs and breaks it.
//   5. Boss (NEW_KIND:predict, predict-output): Count mode, typed view: a def + while + if program on 2 maps. Predict how many gears Nano collects on each map, then watch.
import type { LevelDef } from "../levels.ts";

export const ISLAND_63: LevelDef[] = [];
