// Island 51 "Carnival Cove" (G4, island 10 of 10: Big Bots 1: Words, Loops and Decisions).
// Topic: Grade 4 festival: plan a ride with requirements, build it, test it with a friend, improve it
// Strands: DES, PRG, ALG, IMP, SYS. Theme: hall. Full brief: docs/botopia-islands.json ("51").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 51.
//   1. Tutorial (blocks, write-program): Ride Requirements: the checklist UI ticks 'all 3 gears', 'finish on the flag' and '8 blocks or fewer' (parRequired), built from the engine's existing checks.
//   2. Practice (blocks, write-program): Mirror Maze ride: a general until + if/else program gets through a hedge maze on 2 test maps.
//   3. Twist (team, mini-project): Bumper Buddies: two robots must cross a narrow bridge one at a time; one uses Wait blocks so the other goes first. Players take driver/navigator roles.
//   4. Debug (blocks, fix-bug): A friend's remixed coaster program has one bug in its nested loops. Fix it; the AI card asks how to credit the original maker.
//   5. Boss (blocks, mini-project): Grand Parade: rocks, hills, turns, 6 gears and a build spot for the avatar's bridge. Many solutions; par stars for short ones.
import type { LevelDef } from "../levels.ts";

export const ISLAND_51: LevelDef[] = [];
