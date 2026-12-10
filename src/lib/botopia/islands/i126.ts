// Island 126 "Closure Cay" (Y1, island 2 of 13: University Year 1: Foundations of Computer Science).
// Topic: Functions as values: higher-order functions, closures, reduce/fold and currying
// Strands: PRG, ALG, MTH. Theme: forest. Full brief: docs/botopia-islands.json ("126").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 126.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: make_counter() returns a function that adds 1 to a captured count; predict the prints of two separate counters. (Needs closures in the py2 upgrade.)
//   2. Practice (py2, write-program): Write fold(f, start, xs) and use it to compute sum, max and a reversed list; print all three.
//   3. Twist (py2, write-program): Write compose(f, g) and add(a) returning a function of b; build a pipeline that turns Nano's raw command list into moves.
//   4. Debug (py2, fix-bug): A loop builds 3 step functions with lambda: i, so all print 2. Fix with a default argument or a maker function. (If py2 lacks late binding, this level becomes 'sorted key returns the wrong field'.)
//   5. Boss (py2, mini-project): Write my_map, my_filter and take(n, gen-like closure) to process a stream of sensor readings and drive Nano to the cay's flag.
import type { LevelDef } from "../levels.ts";

export const ISLAND_126: LevelDef[] = [];
