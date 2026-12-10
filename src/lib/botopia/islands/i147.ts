// Island 147 "Compiler Quarry" (Y2, island 10 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: A tiny compiler: expression trees to stack-machine code, variables, and a simple optimiser
// Strands: PRG, SYS, ALG. Theme: mine. Full brief: docs/botopia-islands.json ("147").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 147.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: run PUSH 2, PUSH 3, ADD, PUSH 4, MUL on a stack VM. Predict the stack after each step.
//   2. Practice (py2, write-program): Compile parsed trees to stack code with a post-order walk; run them on the VM; outputs must match the evaluator.
//   3. Twist (py2, write-program): Add LOAD x and STORE x with an environment dict; compile 'a = 2; b = a * 3 + 1' and print b.
//   4. Debug (py2, fix-bug): SUB and DIV pop operands in the wrong order, and STORE leaves the value on the stack. Fix both.
//   5. Boss (py2, mini-project): Fold constant sub-trees before code generation; print instruction counts before and after; the compiled robot program drives Nano.
import type { LevelDef } from "../levels.ts";

export const ISLAND_147: LevelDef[] = [];
