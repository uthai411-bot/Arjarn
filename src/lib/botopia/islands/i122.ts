// Island 122 "Turing Trail" (G12, island 9 of 12: Code Craft 3: Paths, Machines and Safety (exam year)).
// Topic: Finite state machines and simple patterns; a first look at Turing machines
// Strands: MTH, ALG, AI. Theme: meadow. Full brief: docs/botopia-islands.json ("122").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 122.
//   1. Tutorial (py2, faded-copy): A turnstile FSM as {(state, input): next}. Feed an input list, print each state, ACCEPT if it ends 'locked'; the worked loop misses the final check.
//   2. Practice (py2, fill-gap): Fill the transitions of a machine that accepts binary strings ending in '01'; test 8 strings.
//   3. Twist (py2, test-cases): States 'cruise', 'turning', 'done', inputs from sign() and at_flag(); a table-driven loop walks Nano on 2 maps.
//   4. Debug (py2, fix-bug): A pattern matcher for 'a then any b's then c' forgets to reject leftover input and starts in the wrong state.
//   5. Boss (NEW_KIND:predict, predict-output): Trace mode, text view with a py2 simulator reference: a 'binary add 1' machine on '1011'. Predict the final tape; Nano moves as the head. The AI card tells the halting story.
import type { LevelDef } from "../levels.ts";

export const ISLAND_122: LevelDef[] = [];
