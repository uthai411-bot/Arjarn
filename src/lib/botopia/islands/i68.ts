// Island 68 "Indent Inlet" (G7, island 1 of 11: Python World 1: Real Python, Variables and Logic).
// Topic: Your first real Python: robot moves, for-range loops, while loops, indentation and reading error messages
// Strands: PRG, DBG. Theme: mine. Full brief: docs/botopia-islands.json ("68").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 68.
//   1. Tutorial (py2, faded-copy): A Smart City program is shown beside its Python twin; the starter is the Python twin minus its last 2 lines. Finish it so Nano reaches the flag, then change one number so Nano goes 2 tiles further on map 2.
//   2. Practice (py2, parsons): 6 correct lines out of order with indentation removed (no distractors). Order and indent them so Nano collects 3 gears on a zigzag tunnel.
//   3. Twist (py2, test-cases): The same program must pass 2 test maps with different tunnel lengths and a rock in a different place: swap the for-loop for while not at_flag(): plus if rock_ahead(): mine(). The fixed for-loop is a mustFail.
//   4. Debug (py2, fix-bug): The program first fails with an IndentationError, then with a NameError ('foward'). A hint shows how the line number points to the bug. Fix them one at a time.
//   5. Boss (py2, write-program): A mine staircase with rocks and steps on 2 test maps: at most 8 lines (par star) using one loop, if rock_ahead(): mine(), and jump().
import type { LevelDef } from "../levels.ts";

export const ISLAND_68: LevelDef[] = [];
