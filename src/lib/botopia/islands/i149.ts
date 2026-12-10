// Island 149 "Automaton Alley" (Y2, island 12 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Automata and computability: NFAs, the subset construction, regex to NFA, DFA minimisation, Turing machines and the halting problem
// Strands: MTH, ALG. Theme: maze. Full brief: docs/botopia-islands.json ("149").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 149.
//   1. Tutorial (py2, faded-copy): The worked NFA runner keeps a set of current states; finish the accept check and test 8 strings.
//   2. Practice (py2, write-program): Convert a 3-state NFA to a DFA; print the DFA states as sorted tuples and its table.
//   3. Twist (py2, write-program): Build NFAs for a, ab, a|b and a* and combine them for (a|b)*abb; test 10 strings.
//   4. Debug (py2, fix-bug): The partition refinement never splits accepting from non-accepting states. Fix it; print the minimal state count.
//   5. Boss (NEW_KIND:predict, predict-output): Text view: a program that would decide halting is fed to itself. Choose which outcome is impossible on the AI card; Nano's alley gate opens on the right answer.
import type { LevelDef } from "../levels.ts";

export const ISLAND_149: LevelDef[] = [];
