// Island 106 "Pancake Pantry" (G11, island 3 of 12: Code Craft 2: Data Structures, Objects and Data).
// Topic: Stacks and queues: push, pop, enqueue, dequeue
// Strands: ALG, PRG, SYS. Theme: hall. Full brief: docs/botopia-islands.json ("106").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 106.
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode: operations ['push 3','push 5','pop','push 2'] on a pancake stack; fill the stack after each.
//   2. Practice (py2, write-program): Nano's move log has 'U' for undo, which pops the last move. Build the final move stack and run it to the pantry flag.
//   3. Twist (py2, write-program): For recipe strings like '([]{})' or '(]', print OK or 'ERROR at i' using a stack and a dict of pairs.
//   4. Debug (py2, fix-bug): A customer queue serves with pop() instead of popleft(), and serving an empty queue crashes. Fix both.
//   5. Boss (py2, mini-project): Kitchen sim: orders wait in a deque, clean plates sit on a stack; each tick serves one order. Print who was served and their wait; print 'WASH' when plates run out.
import type { LevelDef } from "../levels.ts";

export const ISLAND_106: LevelDef[] = [];
