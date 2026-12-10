// Island 69 "Remainder Ranch" (G7, island 3 of 11: Python World 1: Real Python, Variables and Logic).
// Topic: Whole-number maths: // and %, and turning numbers into text with str() and int()
// Strands: PRG, MTH, DBG. Theme: farm. Full brief: docs/botopia-islands.json ("69").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode, py2 view: eggs = 17, box = 6, print(eggs // box), print(eggs % box). Predict both lines; a sibling question uses 29 eggs.
//   2. Practice (py2, trace-table): A 5-line program updates a and b with +, *, // and %. Add print(a, b) after each line so the output is the trace table.
//   3. Twist (py2, test-cases): Crop rows: Nano reads number() on each tile; if n % 2 == 0 it turns left, else right. The same program must work on 3 test maps.
//   4. Debug (py2, fix-bug): A crate counter crashes with 'Crates: ' + 5, then prints 2.5 crates (floats on for this level). Fix with str() and //. Expected: 'Crates: 2 Left: 3'.
//   5. Boss (py2, mini-project): Given total_seconds (3 test maps, e.g. 7507), print '2 h 5 min 7 s', then walk minutes % 10 steps to the barn flag.
//
// Build notes:
//   - Tutorial: a predict level asks one question, so the "sibling question" with 29 eggs is the second half
//     of the same program (eggs = 29 is set again and printed again). The child predicts all four lines.
//   - Practice, Debug and Boss read their numbers from map variables (vars) and run on 3 maps, so a
//     typed-in answer cannot pass. The programs walk to the flag at the end, because a World 2 program
//     must finish on the flag.
//   - Twist: number() is 0 on a plain tile, and 0 is even, so the program must only turn on tiles that
//     really have a number. Each corner has a dead-end stub, so just following the road does not work.
//   - Boss: at_flag() is switched off (py2Ban), so Nano must walk exactly minutes % 10 steps. The road
//     goes on past the barn, so walking the wrong number of steps misses it.
//   - Boss: the clock reading arrives as text (clock = "7507"), so the child also needs int() - the only
//     place on the island where text is turned back into a number (objective: str() AND int()).
import type { LevelDef } from "../levels.ts";
import { grid, trails } from "./trail.ts";

export const ISLAND_69: LevelDef[] = [
  // 1. Tutorial: predict the output of // and %
  {
    kind: "predict",
    title: "Egg Boxes",
    tag: "Tutorial",
    theme: "farm",
    mission:
      "Welcome to Remainder Ranch! The hens laid eggs, and each box holds 6. Read the program and predict all four lines it prints: first for 17 eggs, then for 29 eggs.",
    learn: "// gives how many FULL groups fit (17 // 6 is 2). % gives what is LEFT OVER (17 % 6 is 5).",
    view: "py2",
    program: "eggs = 17\nbox = 6\nprint(eggs // box)\nprint(eggs % box)\neggs = 29\nprint(eggs // box)\nprint(eggs % box)",
    ask: "output",
    question: "What does this program print? Write one line for each print.",
    heights: ["11111", "1...1", "11111"],
    objects: ["E.C.F", "C...C", "f.C.f"],
    hints: [
      "Count in sixes: 6, 12, 18. How many sixes fit into 17 without going over?",
      "Two boxes hold 12 eggs, so 17 // 6 is 2. The eggs that do not fit are 17 - 12. Do the same for 29.",
      "For 17 eggs: 2 full boxes and 5 left. For 29 eggs: 4 full boxes (24 eggs) and 29 - 24 left over.",
    ],
    ai: {
      title: "Whole numbers inside a computer",
      body:
        "A computer chip has a part that does maths on whole numbers (integers) and a separate part for decimal numbers. Whole-number maths is exact: 17 // 6 is always 2 and 17 % 6 is always 5. Programs use // and % to share things into groups, like eggs into boxes or players into teams.",
      question: "29 players split into teams of 6. Which line tells you how many players are left without a team?",
      options: ["29 % 6", "29 // 6", "29 * 6"],
      answer: 0,
      why: "29 // 6 is 4 full teams, and 29 % 6 is the 5 players left over. % always gives the remainder.",
    },
  },
  // 2. Practice: a trace table made of print lines
  {
    kind: "code",
    title: "Feed Bucket Trace",
    tag: "Practice",
    theme: "farm",
    python: true,
    py2: true,
    py2Tags: ["var", "print"],
    mission:
      "The farmer's feed program changes a and b five times. Each map gives a and b different starting numbers. Add print(a, b) after each of the five maths lines, so the output becomes a trace table with one row per line.",
    learn: "Tracing means following a program one line at a time and writing down every variable after each line.",
    ...trails(
      { moves: "E3", vars: { a: 7, b: 3 }, out: ["10 3", "10 30", "7 30", "7 2", "9 2"] },
      { moves: "S4", vars: { a: 5, b: 5 }, out: ["10 5", "10 50", "12 50", "12 1", "13 1"] },
      { moves: "E5", vars: { a: 6, b: 2 }, out: ["8 2", "8 16", "4 16", "4 2", "6 2"] },
    ),
    palette: ["F", "while"],
    par: 12,
    starter: "a = a + b\nb = a * b\na = b // 4\nb = b % 7\na = a + b\nwhile not at_flag():\n    forward()",
    solution:
      "a = a + b\nprint(a, b)\nb = a * b\nprint(a, b)\na = b // 4\nprint(a, b)\nb = b % 7\nprint(a, b)\na = a + b\nprint(a, b)\nwhile not at_flag():\n    forward()",
    mustFail: [
      // only printing at the end: the table has one row instead of five
      "a = a + b\nb = a * b\na = b // 4\nb = b % 7\na = a + b\nprint(a, b)\nwhile not at_flag():\n    forward()",
      // printing BEFORE each line: every row is one step behind
      "print(a, b)\na = a + b\nprint(a, b)\nb = a * b\nprint(a, b)\na = b // 4\nprint(a, b)\nb = b % 7\nprint(a, b)\na = a + b\nwhile not at_flag():\n    forward()",
    ],
    hints: [
      "Each row of the table shows a and b just AFTER one maths line has run. Five maths lines means five rows.",
      "Put print(a, b) on its own line straight under line 1, under line 2, and so on. Do not indent it.",
      "The pattern is: a = a + b, then print(a, b), then b = a * b, then print(a, b) ... and the while loop stays at the end.",
    ],
    ai: {
      title: "One small step at a time",
      body:
        "A computer does maths one tiny step at a time, but billions of steps each second. An AI model like a chatbot does billions of multiplications and additions to write a single word. Many AI chips even use smaller, less exact numbers on purpose, because that makes them much faster.",
      question: "Why do programmers write a trace table?",
      options: [
        "To see the value of every variable after each line and find where it goes wrong",
        "To make the program run faster",
        "Because Python cannot run without one",
      ],
      answer: 0,
      why: "A trace table shows the program's memory after every step, so you can spot the exact line where a value stops being what you expected.",
    },
  },
  // 3. Twist: % 2 decides the turn on three crop-row maps
  {
    kind: "code",
    title: "Odd Rows, Even Rows",
    tag: "Twist",
    theme: "farm",
    python: true,
    py2: true,
    py2Tags: ["logic", "var"],
    mission:
      "The crop rows have number tiles at every corner. The farmer's rule: on an EVEN number turn left, on an ODD number turn right. Plain tiles have no number, so keep going straight there. One program must work on all 3 fields.",
    learn: "n % 2 is 0 when n is even and 1 when n is odd. It is the classic test for even and odd numbers.",
    ...trails(
      { moves: "E3 S2 E2 N2 E2", marks: { 3: "5", 5: "4", 7: "8", 9: "1" }, stubs: true },
      { moves: "S2 E3 S2 W2", marks: { 2: "6", 5: "3", 7: "9" }, stubs: true },
      { moves: "E2 N3 E3 S2", marks: { 2: "2", 5: "7", 8: "1" }, stubs: true },
    ),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 7,
    solution: "while not at_flag():\n    forward()\n    n = number()\n    if n % 2 == 1:\n        right()\n    elif n > 0:\n        left()",
    mustFail: [
      // forgets that a plain tile gives 0, and 0 is even: Nano turns left on every plain tile
      "while not at_flag():\n    forward()\n    n = number()\n    if n % 2 == 0:\n        left()\n    else:\n        right()",
      // learns single numbers by heart instead of the even / odd rule
      "while not at_flag():\n    forward()\n    n = number()\n    if n == 2:\n        left()\n    elif n == 1:\n        right()",
      // just follows the road: the stubs at the corners trap it
      "while not at_flag():\n    if path_ahead():\n        forward()\n    elif path_left():\n        left()\n    else:\n        right()",
    ],
    hints: [
      "Store number() in a variable n after each step. An odd number leaves 1 when you divide it by 2.",
      "Careful: a plain tile gives number() == 0, and 0 % 2 is 0, so 0 looks even. Only turn left when n is even AND bigger than 0.",
      "Inside the loop: forward(), n = number(), then if n % 2 == 1: right(), elif n > 0: left().",
    ],
    ai: {
      title: "Even or odd? Just look at the last bit",
      body:
        "Computers store numbers in binary, using only 0 and 1. Every even number ends in 0 in binary and every odd number ends in 1. So n % 2 is super fast for a computer: it only has to look at the very last bit. Six is 110 and seven is 111.",
      question: "A number in binary ends in 1. What do you know about it?",
      options: ["It is odd", "It is even", "It is bigger than 100"],
      answer: 0,
      why: "The last binary digit is the ones place. If it is 1, dividing by 2 leaves a remainder of 1, so the number is odd.",
    },
  },
  // 4. Debug: text + number crash, and / gives a decimal
  {
    kind: "code",
    title: "Crate Counter Crash",
    tag: "Debug",
    theme: "farm",
    python: true,
    py2: true,
    py2Tags: ["string", "float"],
    // floats are on for this level (uni mode), so eggs / size really gives 2.5, as in real Python
    py2Mode: "uni",
    mission:
      "The packing shed counts full crates of eggs and the eggs left over. On the first map it should print Crates: 2 Left: 3, but the program crashes! Fix it so it works on all 3 maps. There are two bugs.",
    learn: "You cannot add text and a number: use str(5) to turn 5 into \"5\". And / can give a decimal like 2.5, but // gives whole crates.",
    ...trails(
      { moves: "E3", vars: { eggs: 15, size: 6 }, out: ["Crates: 2 Left: 3"] },
      { moves: "S2", vars: { eggs: 23, size: 4 }, out: ["Crates: 5 Left: 3"] },
      { moves: "E5", vars: { eggs: 20, size: 8 }, out: ["Crates: 2 Left: 4"] },
    ),
    palette: ["F", "while"],
    par: 5,
    starter:
      'crates = eggs / size\nspare = eggs % size\nprint("Crates: " + crates + " Left: " + spare)\nwhile not at_flag():\n    forward()',
    solution:
      'crates = eggs // size\nspare = eggs % size\nprint("Crates: " + str(crates) + " Left: " + str(spare))\nwhile not at_flag():\n    forward()',
    mustFail: [
      // fixes the crash with str() but keeps /, so it prints Crates: 2.5
      'crates = eggs / size\nspare = eggs % size\nprint("Crates: " + str(crates) + " Left: " + str(spare))\nwhile not at_flag():\n    forward()',
      // fixes / but still adds text and numbers
      'crates = eggs // size\nspare = eggs % size\nprint("Crates: " + crates + " Left: " + spare)\nwhile not at_flag():\n    forward()',
    ],
    hints: [
      "Run it and read the error. Python will not join text and a number with +. Then think: can a crate be half full?",
      "Bug 1 is on line 3: wrap each number in str( ) before you join it to text. Bug 2 shows up after that: 15 / 6 is 2.5, but a half crate is not full.",
      "Line 1: crates = eggs // size (int(eggs / size) also works). Line 3: print(\"Crates: \" + str(crates) + \" Left: \" + str(spare)).",
    ],
    ai: {
      title: "Why dividing can give a decimal",
      body:
        "In Python 3, / always gives a decimal number (a float), even 6 / 3 gives 2.0. Floats are stored in binary, so some decimals cannot be stored exactly: 0.1 + 0.2 prints 0.30000000000000004! That is why money and counting programs often use whole numbers with // and %.",
      question: "You are counting full egg crates. Which operator should you use?",
      options: ["// because a crate is full or not, so you need a whole number", "/ because decimals are always more exact", "* because it is faster"],
      answer: 0,
      why: "// throws away the part that does not fill a whole crate, which is exactly what counting full crates needs. % then tells you what is left.",
    },
  },
  // 5. Boss: seconds into hours, minutes and seconds, then walk minutes % 10 steps
  {
    kind: "code",
    title: "Barn Clock",
    tag: "Boss",
    theme: "farm",
    python: true,
    py2: true,
    py2Tags: ["var", "string"],
    py2Ban: ["at_flag"],
    mission:
      "Boss! The barn clock only counts seconds, and it sends them as text in clock, like \"7507\". Turn it into a number, then print the time like 2 h 5 min 7 s. Then fog rolls in, so at_flag() is switched off: walk exactly minutes % 10 steps to reach the barn flag.",
    learn: "int(\"7507\") turns text into a number you can do maths with. Then // and % split the total into hours, minutes and seconds.",
    tests: [
      grid(["S..F.....", "........."], "E", { vars: { clock: "5023" }, out: ["1 h 23 min 43 s"] }),
      grid(["S", ".", ".", ".", ".", ".", ".", "F", ".", "."], "S", { vars: { clock: "2827" }, out: ["0 h 47 min 7 s"] }),
    ],
    ...grid(["S....F....."], "E", { vars: { clock: "7507" }, out: ["2 h 5 min 7 s"] }),
    palette: ["F", "while"],
    par: 7,
    solution:
      'total_seconds = int(clock)\nhours = total_seconds // 3600\nminutes = total_seconds % 3600 // 60\nseconds = total_seconds % 60\nprint(str(hours) + " h " + str(minutes) + " min " + str(seconds) + " s")\nfor i in range(minutes % 10):\n    forward()',
    mustFail: [
      // forgets int(): clock is text, and text cannot be divided
      'hours = clock // 3600\nminutes = clock % 3600 // 60\nseconds = clock % 60\nprint(str(hours) + " h " + str(minutes) + " min " + str(seconds) + " s")\nfor i in range(minutes % 10):\n    forward()',
      // forgets to take the hours away first: 7507 // 60 is 125 minutes
      'total_seconds = int(clock)\nhours = total_seconds // 3600\nminutes = total_seconds // 60\nseconds = total_seconds % 60\nprint(str(hours) + " h " + str(minutes) + " min " + str(seconds) + " s")\nfor i in range(minutes % 10):\n    forward()',
      // walks all the minutes instead of minutes % 10, and goes past the barn
      'total_seconds = int(clock)\nhours = total_seconds // 3600\nminutes = total_seconds % 3600 // 60\nseconds = total_seconds % 60\nprint(str(hours) + " h " + str(minutes) + " min " + str(seconds) + " s")\nfor i in range(minutes):\n    forward()',
      // uses % 3600 for the seconds, so the minutes are counted twice
      'total_seconds = int(clock)\nhours = total_seconds // 3600\nminutes = total_seconds % 3600 // 60\nseconds = total_seconds % 3600\nprint(str(hours) + " h " + str(minutes) + " min " + str(seconds) + " s")\nfor i in range(minutes % 10):\n    forward()',
    ],
    hints: [
      "clock is text, so first make a number: total_seconds = int(clock). One hour is 3600 seconds and one minute is 60. Which operator tells you how many whole hours fit?",
      "hours = total_seconds // 3600. The seconds left after the hours are total_seconds % 3600; divide those with // 60 for the minutes. The last seconds are total_seconds % 60.",
      "Join with str(): str(hours) + \" h \" + str(minutes) + \" min \" + str(seconds) + \" s\". Then for i in range(minutes % 10): forward().",
    ],
    ai: {
      title: "Computers count time in seconds",
      body:
        "Most computers store time as one big number: the seconds since 1 January 1970, called Unix time. To show a clock, they split that number with // and %, just like you did. Old systems that store it in 32 bits will run out of room on 19 January 2038, so engineers are updating them now.",
      question: "Why do computers store time as one number of seconds?",
      options: [
        "One number is easy to store, compare and do maths with, and // and % turn it into hours and minutes",
        "Because computers cannot show hours",
        "Because seconds are the only unit in the world",
      ],
      answer: 0,
      why: "Subtracting two second counts gives the time between them straight away. When people need to read it, // and % split it into hours, minutes and seconds.",
    },
  },
];
