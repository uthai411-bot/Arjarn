// Island 133 "Flip-Flop Foundry" (Y1, island 9 of 13: University Year 1: Foundations of Computer Science).
// Topic: Sequential logic: latches, flip-flops, registers, a clock, a counter and a datapath, up to a tiny gate-level CPU
// Strands: SYS, REP, MTH. Theme: mine. Full brief: docs/botopia-islands.json ("133").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 133.
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode: a gate-level SR latch over 6 input pairs. Fill Q after each tick.
//   2. Practice (py2, write-program): Simulate a D flip-flop that copies D only on the clock edge; build a 4-bit register and print its value each tick.
//   3. Twist (py2, write-program): Chain 4 flip-flops into a counter; print 0..15 in binary and the wrap to 0.
//   4. Debug (py2, fix-bug): The register updates on every tick, not only on the edge, and the counter's carry is wired to the wrong bit. Fix both.
//   5. Boss (py2, mini-project): Connect your ALU, registers and a program counter; run an 8-instruction program whose OUT codes move Nano out of the foundry.
import type { LevelDef } from "../levels.ts";

export const ISLAND_133: LevelDef[] = [];
