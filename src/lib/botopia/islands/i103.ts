// Island 103 "Blueprint Boulevard" (G10, island 10 of 11: Code Craft 1: Tracing, Sorting, Codes and Objects).
// Topic: Classes and objects: attributes, methods and __init__
// Strands: PRG, DES, SYS. Theme: city. Full brief: docs/botopia-islands.json ("103").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 103.
//   1. Tutorial (py2, faded-copy): Worked class Bot with name, x, y and move(dx, dy); fill the method body, make a bot, move it twice and print its position.
//   2. Practice (py2, fill-gap): class Battery: use(n) never drops below 0, recharge() sets 100. Fill 3 gaps and print the charge after each action.
//   3. Twist (py2, refactor-to-par): Record Vault-style shops as dicts with an is_open check repeated 3 times: refactor into class Shop with is_open(hour). Same output, within a line budget (parRequired).
//   4. Debug (py2, fix-bug): A method uses 'x' instead of 'self.x' (NameError), and cargo = [] is a class attribute so all bots share it (aliasing). Fix both.
//   5. Boss (py2, mini-project): class Driver with go(n), turn(d) and a log; drive Nano down the boulevard from a route list and print the total steps and the log.
import type { LevelDef } from "../levels.ts";

export const ISLAND_103: LevelDef[] = [];
