// Island 72 "Countdown Cove" (G7, island 7 of 11: Python World 1: Real Python, Variables and Logic).
// Topic: while loops with counters and accumulators; testing with normal, boundary and invalid data
// Strands: PRG, NET, DBG. Theme: harbor. Full brief: docs/botopia-islands.json ("72").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 72.
//   1. Tutorial (NEW_KIND:predict, predict-output): Count mode: ttl = 5; while ttl > 0: print('hop', ttl); ttl = ttl - 1. Predict how many lines print. The learn card names the three test kinds: normal, boundary, invalid.
//   2. Practice (py2, fill-gap): Nano walks the dock counting router tiles until at_flag(). Fill the start, condition and increment, then print 'hops: N' (2 maps).
//   3. Twist (py2, write-program): Each router tile has a delay number(). Add delays and reduce ttl each hop (ttl is an input). Print 'DELIVERED in X ms' or 'DROPPED at hop N'.
//   4. Debug (py2, fix-bug): Two bugs: a missing ttl = ttl - 1 triggers the step-limit clue; then while hops <= routers prints one hop too many.
//   5. Boss (py2, write-program): Write deliver(ttl, routers) returning 'DELIVERED', 'DROPPED' or 'INVALID' (ttl < 0). 4 hidden maps (normal, boundary ttl == routers, zero, invalid) show the failing input.
import type { LevelDef } from "../levels.ts";

export const ISLAND_72: LevelDef[] = [];
