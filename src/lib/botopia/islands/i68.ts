// Island 68 "Indent Inlet" (G7, island 1 of 11: Python World 1: Real Python, Variables and Logic).
// Topic: Your first real Python: robot moves, for-range loops, while loops, indentation and reading error messages
// Strands: PRG, DBG. Theme: mine. Full brief: docs/botopia-islands.json ("68").
// Level briefs:
//   1. Tutorial (py2, faded-copy): A Smart City program is shown beside its Python twin; the starter is the Python twin minus its last 2 lines. Finish it so Nano reaches the flag, then change one number so Nano goes 2 tiles further on map 2.
//   2. Practice (py2, parsons): 6 correct lines out of order with indentation removed (no distractors). Order and indent them so Nano collects 3 gears on a zigzag tunnel.
//   3. Twist (py2, test-cases): The same program must pass 2 test maps with different tunnel lengths and a rock in a different place: swap the for-loop for while not at_flag(): plus if rock_ahead(): mine(). The fixed for-loop is a mustFail.
//   4. Debug (py2, fix-bug): The program first fails with an IndentationError, then with a NameError ('foward'). A hint shows how the line number points to the bug. Fix them one at a time.
//   5. Boss (py2, write-program): A mine staircase with rocks and steps on 2 test maps: at most 11 lines (par star) using one loop, if rock_ahead(): mine(), and forward() / jump() chosen with path_ahead().
//
// Adaptations (the engine judges one program on every map, and a starter must parse):
//   1. One program can't be "finished" and then "changed" for a second map, so the mine is simply 2 tiles longer
//      than the Smart City twin: finish the last 2 lines AND change tunnel = 3 to tunnel = 5 (the old number is a mustFail).
//   2. There is no drag-the-lines Parsons editor, so the 6 scrambled lines come as # comments with no indentation;
//      the child types them in order and indents them. A print after the loop makes the indent of the last line matter.
//   4. A starter with a real IndentationError can't be loaded (it must parse), so bug 1 is the indentation mistake
//      Python CAN'T catch: forward() pushed out of its loop (Nano runs into water). Bug 2 is the real NameError 'foward'.
import type { LevelDef } from "../levels.ts";
import { trail, trails } from "./trail.ts";

// Jump only moves up one step or down (on flat ground Nano hops in place), so each lap steps with
// forward() when the path is clear and jump() when it is not (a step up).
const TURNS = "while not at_flag():\n    if rock_ahead():\n        mine()\n    if path_left():\n        left()\n    if path_right():\n        right()\n";
const STAIRS = TURNS + "    if path_ahead():\n        forward()\n    else:\n        jump()";

const DEBUG_FIXED = "for i in range(4):\n    if rock_ahead():\n        mine()\n    forward()\nleft()\njump()\nforward()";

export const ISLAND_68: LevelDef[] = [
  {
    kind: "code",
    title: "Blocks to Python",
    tag: "Tutorial",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["var"],
    mission:
      "Welcome to Python World! Here is a blocks program like the ones in Smart City: tunnel = 3, Repeat tunnel [Forward], Jump, Repeat 2 [Forward]. The editor holds its Python twin, but the last 2 lines are missing. This mine tunnel is also 2 tiles LONGER. Add the 2 lines and change one number.",
    learn: "Every block has a Python twin. Repeat 3 becomes  for i in range(3):  and the lines inside it are indented by 4 spaces.",
    heights: ["...........", ".111111222.", ".111111222.", ".111111222.", "..........."],
    objects: ["...........", "...........", ".E.......F.", "...........", "..........."],
    palette: ["F", "J", "rep"],
    par: 6,
    starter: "tunnel = 3\nfor i in range(tunnel):\n    forward()\njump()",
    solution: "tunnel = 5\nfor i in range(tunnel):\n    forward()\njump()\nfor i in range(2):\n    forward()",
    mustFail: ["tunnel = 3\nfor i in range(tunnel):\n    forward()\njump()\nfor i in range(2):\n    forward()"],
    hints: [
      "Read the blocks again: after Jump comes Repeat 2 [Forward]. Which Python lines are still missing?",
      "Add  for i in range(2):  with  forward()  under it, indented by 4 spaces. Then count the tiles before the step.",
      "The flat tunnel is 5 tiles long now, so change the first line to  tunnel = 5.",
    ],
    ai: {
      title: "What is a programming language?",
      body:
        "A programming language is a set of words and rules for giving a computer exact instructions. Blocks and Python are two ways to write the SAME program: blocks are easy to snap together, typed Python is faster to write and to share.",
      question: "Your blocks program and its Python twin both make Nano reach the flag. What is the same about them?",
      options: ["The instructions and their order", "The way they look on the screen", "Nothing at all"],
      answer: 0,
      why: "They look different, but they say the same instructions in the same order, so Nano does exactly the same thing.",
    },
  },
  {
    kind: "code",
    title: "Zigzag Gears",
    tag: "Practice",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["print"],
    mission:
      "A rockfall scrambled Nano's program! All 6 lines are in the editor as # notes, out of order and with no indentation. Put them in the right order, indent the lines that belong inside the loop, and delete the # signs. Nano must grab 3 gears in the zigzag tunnel and then print the message ONCE.",
    learn: "Indentation decides what is inside a loop. Indented lines repeat; the first line back at the left edge runs once, after the loop.",
    ...trail({ moves: "E1 N1 E1 N1 E1 N1", marks: { 1: "G", 3: "G", 5: "G" }, out: ["3 gears!"] }),
    palette: ["F", "L", "R", "rep"],
    par: 6,
    starter: '# right()\n# print("3 gears!")\n# forward()\n# for i in range(3):\n# forward()\n# left()',
    solution: 'for i in range(3):\n    forward()\n    left()\n    forward()\n    right()\nprint("3 gears!")',
    mustFail: [
      'for i in range(3):\n    forward()\n    left()\n    forward()\n    right()\n    print("3 gears!")',
      'for i in range(3):\n    forward()\n    left()\n    forward()\nright()\nprint("3 gears!")',
    ],
    hints: [
      "The for line ends with a colon, so it goes first. Which 4 moves make one zig and one zag?",
      "If Python says the lines inside need to be indented, put 4 spaces in front of every line that should repeat.",
      'Inside the loop: forward, left, forward, right, each with 4 spaces.  print("3 gears!")  goes last with NO spaces, so it runs once.',
    ],
    ai: {
      title: "Python reads the spaces",
      body:
        "Many languages, like C and JavaScript, use { curly brackets } to show which lines belong together. Python uses indentation instead, so the code you see is the structure. Guido van Rossum made Python this way in 1991 so that code is easy to read.",
      question: "In Python, how do you show which lines are inside a loop?",
      options: ["Write them in capital letters", "Indent them under the line with the colon", "Put them on one long line"],
      answer: 1,
      why: "The lines under the colon that are indented (usually 4 spaces) are the loop body. The first line back at the left edge is outside the loop.",
    },
  },
  {
    kind: "code",
    title: "Any Tunnel",
    tag: "Twist",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["logic"],
    mission:
      "This program works in tunnel 1, but tunnel 2 is longer and its rocks are in other places. Fixed numbers only fit one tunnel! Rewrite it so ONE program wins in both: keep going while Nano is not at the flag, and mine a rock whenever one is ahead.",
    learn: "A for loop repeats a fixed number of times. while not at_flag(): keeps going until the job is done, so it fits any length.",
    ...trails({ moves: "E7", marks: { 3: "R" } }, { moves: "E10", marks: { 2: "R", 7: "R" } }),
    palette: ["F", "M", "while", "if"],
    conds: ["rockAhead", "atFlag"],
    par: 4,
    starter: "for i in range(2):\n    forward()\nmine()\nfor i in range(5):\n    forward()",
    solution: "while not at_flag():\n    if rock_ahead():\n        mine()\n    forward()",
    mustFail: [
      "for i in range(2):\n    forward()\nmine()\nfor i in range(5):\n    forward()",
      "for i in range(7):\n    if rock_ahead():\n        mine()\n    forward()",
      "while not at_flag():\n    forward()",
    ],
    hints: [
      "Run it on both maps. Which numbers in the program only fit tunnel 1?",
      "Start with  while not at_flag():  and put the moves for ONE tile inside it.",
      "Inside the loop:  if rock_ahead():  then  mine()  (indented once more), then  forward()  back at the loop's indent.",
    ],
    ai: {
      title: "From Python to machine code",
      body:
        "A computer's chip only understands machine code: tiny instructions stored as 0s and 1s. Python first turns your code into simple steps called bytecode, and the Python interpreter, itself running as machine code, carries out each step.",
      question: "Which language does the computer's chip run directly?",
      options: ["Python", "Machine code", "English"],
      answer: 1,
      why: "The chip only runs machine code. Python is a high-level language, so it has to be translated into simpler steps before the chip can carry it out.",
    },
  },
  {
    kind: "code",
    title: "Read the Red Line",
    tag: "Debug",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["logic"],
    mission:
      "Nano should clear 2 rocks, walk 4 tiles, turn left, jump up the step and reach the flag. This program has TWO bugs. Run it, read what goes wrong and which line it names, fix that bug, then run it again to find the next one.",
    learn: "Fix one bug at a time. An error message names the line, like Line 7: I don't know \"foward()\". A wrong indent may give no message at all: Nano just does the wrong thing.",
    heights: ["........", ".....2..", ".....2..", ".11111..", "........"],
    objects: ["........", ".....F..", "........", ".ERR....", "........"],
    palette: ["F", "L", "J", "M", "rep", "if"],
    conds: ["rockAhead"],
    par: 7,
    starter: "for i in range(4):\n    if rock_ahead():\n        mine()\nforward()\nleft()\njump()\nfoward()",
    solution: DEBUG_FIXED,
    mustFail: [
      "for i in range(4):\n    if rock_ahead():\n        mine()\nforward()\nleft()\njump()\nforward()",
      DEBUG_FIXED.replace(/forward\(\)$/, "foward()"),
    ],
    hints: [
      "Bug 1: Nano walks only ONE tile before it turns. Look at line 4: is forward() inside the loop or outside it?",
      "Indent line 4 by 4 spaces so it repeats. Run again: now Python says Line 7: I don't know \"foward()\". The line number tells you where to look.",
      "Line 4 should be  '    forward()'  (4 spaces), and line 7 should be spelled  forward().",
    ],
    ai: {
      title: "Error messages are clues",
      body:
        "Python reads names exactly, letter by letter, so 'foward' is a new name it has never seen. AI coding helpers make mistakes like this too, and can even invent functions that don't exist. Good programmers always run the code and read the error.",
      question: "Python says: Line 7: I don't know \"foward()\". Where do you look first?",
      options: ["Line 7, for a spelling mistake", "Line 1, the start of the program", "Nowhere: restart the computer"],
      answer: 0,
      why: "The message names the line and the unknown name. Line 7 has 'foward', which should be 'forward'.",
    },
  },
  {
    kind: "code",
    title: "Staircase Shaft",
    tag: "Boss",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["logic"],
    mission:
      "Boss! Climb out of the mine on twisting staircases. They turn left AND right, have steps to jump and rocks to mine, and the two maps are different. Write ONE loop that reaches the flag on both. Can you do it in 11 lines?",
    learn: "One while loop can handle any staircase: in each lap, check for a rock, check for a turn, then step. forward() rolls on flat ground, jump() climbs a step.",
    heights: ["...........", ".....33344.", ".....3.....", ".....2.....", ".11222.....", "..........."],
    objects: ["...........", ".......R.F.", "...........", "...........", ".E..R......", "..........."],
    tests: [
      {
        heights: ["...........", ".22233.....", ".....3.....", ".....2.....", ".....2.....", ".....33445.", "..........."],
        objects: ["...........", ".ER........", "...........", "...........", ".....R.....", ".......R.F.", "..........."],
      },
    ],
    palette: ["F", "L", "R", "J", "M", "while", "if"],
    conds: ["rockAhead", "pathAhead", "pathLeft", "pathRight", "atFlag"],
    par: 11,
    solution: STAIRS,
    mustFail: [
      TURNS + "    forward()",
      // jump() as the only move: on flat ground it hops in place
      TURNS + "    jump()",
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    jump()",
      "while not at_flag():\n    if path_left():\n        left()\n    if path_right():\n        right()\n    if path_ahead():\n        forward()\n    else:\n        jump()",
      // mines at every lap
      "while not at_flag():\n    mine()\n    if path_left():\n        left()\n    if path_right():\n        right()\n    if path_ahead():\n        forward()\n    else:\n        jump()",
    ],
    hints: [
      "Use one  while not at_flag():  loop. In each lap Nano moves exactly one tile.",
      "Inside the loop: if rock_ahead(): mine(). Then turn if there is a path on the left or on the right. Then step: forward() if path_ahead(), else jump() up the step.",
      "Inside the loop: if rock_ahead(): mine() / if path_left(): left() / if path_right(): right() / if path_ahead(): forward() / else: jump(). Indent each body line 4 more spaces.",
    ],
    ai: {
      title: "A ladder of languages",
      body:
        "Programmers work at different levels. Blocks and Python are high-level: close to human ideas. Machine code is low-level: close to the chip. Even an AI that writes Python for you only produces text; it still has to be translated before a chip can run it.",
      question: "Put them in order from closest to people to closest to the chip.",
      options: ["Machine code, Python, blocks", "Blocks, Python, machine code", "Python, machine code, blocks"],
      answer: 1,
      why: "Blocks are the most picture-like, Python is typed but still readable, and machine code is the 0s and 1s the chip runs.",
    },
  },
];
