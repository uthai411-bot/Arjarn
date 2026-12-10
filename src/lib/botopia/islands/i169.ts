// Island 169 "Minimax Moor" (Y4, island 5 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Game search: minimax, alpha-beta pruning and evaluation functions
// Strands: AI, ALG. Theme: meadow. Full brief: docs/botopia-islands.json ("169").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 169.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a hand-drawn game tree with leaf scores. Predict the root value.
//   2. Practice (py2, write-program): Tic-tac-toe boards with 5 or fewer empty cells: print the best move (ties by lowest cell index) and its value.
//   3. Twist (py2, write-program): Add pruning; print nodes visited with and without pruning on the same boards.
//   4. Debug (py2, fix-bug): The maximiser and minimiser are swapped at odd depths and the win check misses diagonals. Fix both.
//   5. Boss (py2, mini-project): Write an evaluation function for a 4x4 connect-three variant at depth 3; beat the provided bot on 3 starting positions; Nano marches to the winning square.
import type { LevelDef } from "../levels.ts";

export const ISLAND_169: LevelDef[] = [];
