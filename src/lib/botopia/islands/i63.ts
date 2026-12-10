// Island 63 "Reading Reef" (G6, island 6 of 11: Big Bots 3: Functions, Bytes and First Python).
// Topic: Read Python-shaped code before you write it: for, def, while and if in typed form
// Strands: PRG, DBG, ALG. Theme: harbor. Full brief: docs/botopia-islands.json ("63").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 63.
//   1. Tutorial (NEW_KIND:predict, predict-output): End-tile mode, typed view: 'for i in range(3): forward(); right()'. Tap the stop tile, then watch each line light up.
//   2. Practice (NEW_KIND:predict, trace-table): Table mode, typed view: a while/if-else program on 5 steps. Fill 'if' or 'else' for each step.
//   3. Twist (typed-blocks, parsons): A block program is shown; drag the shuffled typed lines (indentation fixed) into the matching order. No typing yet.
//   4. Debug (NEW_KIND:predict, predict-output): Tap-lines mode, typed view: a working program and a broken copy; tap the one line that differs and breaks it.
//   5. Boss (NEW_KIND:predict, predict-output): Count mode, typed view: a def + while + if program on 2 maps. Predict how many gears Nano collects on each map, then watch.
//
// Adaptations (the engine cannot build every brief word for word):
// - Practice: a trace table needs printed rows, and typed (block) views cannot print, so this level
//   uses the py2 view. The program is still a short while / if-else; the hidden tracing copy only adds
//   one print per step.
// - Twist: there is no drag-the-lines (Parsons) editor yet, so this is a typed code level whose
//   starter holds the right lines, already indented, in a mixed-up order. The child moves the lines
//   into the order of the block program described in the mission; no new words are needed.
//   par is a rule (parRequired), so a straight list of forward() lines cannot win: the child must
//   rebuild the same function the blocks use. Swapped turns are a mustFail too.
// - Debug: a predict level shows one program, so the working version is told in words (mission and
//   hints) and the child taps the one copied line that changed.
// - Boss: a "count" question can only run one map (extra maps are for metric "fails"), so the boss
//   counts gears on one bigger spiral pier with side spurs the program never visits.
import type { LevelDef } from "../levels.ts";

export const ISLAND_63: LevelDef[] = [
  {
    kind: "predict",
    title: "Patrol Loop",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "Nano walks a little patrol loop on the pier. Read the typed program, then tap the tile where Nano will stop. After that, watch each line light up as it runs.",
    learn: "Read a for loop line by line: the indented lines run once for every round.",
    question: "Where will Nano stop?",
    view: "typed",
    program: "for i in range(3):\n    forward()\n    right()",
    ask: "end_tile",
    choices: ["2,1", "3,1", "2,2", "3,2"],
    heights: ["......", ".1111.", ".1111.", ".1111.", "......"],
    objects: ["......", "..E...", "......", "....F.", "......"],
    hints: [
      "range(3) means the two indented lines run 3 times. Follow Nano round by round.",
      "Each round is one step forward, then a quarter turn to the right. Draw it with your finger.",
      "Round 1 goes east, round 2 goes south, round 3 goes west. Three rounds is not a full square, so Nano does not get home.",
    ],
    ai: {
      title: "Code is read more than written",
      body:
        "Programmers spend much more time reading code than writing it. They read to find bugs, to add new ideas and to learn from other people. That is why code is written for people too, not only for computers.",
      question: "Why is it smart to read a program before you run it?",
      options: [
        "So I know what it should do and can spot surprises",
        "Because reading makes the computer faster",
        "There is no reason, just press Run",
      ],
      answer: 0,
      why: "When you know what a program should do, you notice at once when it does something else. That is how bugs get caught early.",
    },
  },
  {
    kind: "predict",
    title: "Which Branch Runs?",
    tag: "Practice",
    theme: "harbor",
    mission:
      "Nano walks along the dock until a crate is in the way. Each time round the while loop, only ONE branch runs: the if part or the else part. Fill in the table: which branch runs at each step?",
    learn: "In an if / else, the test picks exactly one branch each time the loop goes round.",
    question: "Fill in the empty rows: step number, then if or else.",
    view: "py2",
    program:
      "step = 0\nwhile not at_flag():\n    step = step + 1\n    if path_ahead():\n        forward()\n    else:\n        left()",
    reference:
      'step = 0\nwhile not at_flag():\n    step = step + 1\n    if path_ahead():\n        forward()\n        print(step, "if")\n    else:\n        left()\n        print(step, "else")',
    ask: "table",
    table: { cols: ["step", "branch"], fill: [1, 2, 3, 4] },
    heights: [".......", ".11111.", ".11111.", ".11111.", "......."],
    objects: [".......", "...F.f.", ".....T.", ".E..H..", "......."],
    hints: [
      "Before each step, look at the tile in front of Nano. Is it free, or is a crate or water in the way?",
      "Free tile: the if branch runs and Nano moves. Blocked: the else branch runs and Nano turns left without moving.",
      "Step 1 is done for you (if). Keep checking the tile ahead: the else branch runs only when the crate blocks Nano. After the turn, check again.",
    ],
    ai: {
      title: "Made to be read",
      body:
        "Python was created by Guido van Rossum and first came out in 1991. He wanted code that is easy for people to read. In Python, the spaces at the start of a line (indentation) show which lines belong inside a loop or an if.",
      question: "In Python, how do you show that a line belongs inside the else part?",
      options: [
        "Indent it under the else: line",
        "Write it in capital letters",
        "Put it at the very end of the file",
      ],
      answer: 0,
      why: "Indentation is how Python groups lines. Lines indented under else: run only when the else branch runs.",
    },
  },
  {
    kind: "code",
    title: "Blocks to Lines",
    tag: "Twist",
    theme: "harbor",
    python: true,
    mission:
      "Captain Kit built a block program: a sail(n) function that repeats forward n times, then sail 3, turn left, sail 2, turn right, sail 4. Its typed lines got mixed up! Move the lines into the right order. You do not need any new words.",
    learn: "A block program and its typed Python are the same program: each block becomes one line, and blocks inside become indented lines.",
    heights: ["..........", "....11111.", "....1.....", ".1111.....", ".........."],
    objects: ["..........", "........F.", "..........", ".E........", ".........."],
    palette: ["F", "L", "R", "rep", "fn"],
    par: 7,
    parRequired: true,
    starter: "sail(2)\n    for i in range(n):\nright()\nsail(4)\n        forward()\nleft()\ndef sail(n):\nsail(3)",
    solution: "def sail(n):\n    for i in range(n):\n        forward()\n\nsail(3)\nleft()\nsail(2)\nright()\nsail(4)",
    mustFail: [
      "forward()\nforward()\nforward()\nleft()\nforward()\nforward()\nright()\nforward()\nforward()\nforward()\nforward()",
      "def sail(n):\n    for i in range(n):\n        forward()\n\nsail(3)\nright()\nsail(2)\nleft()\nsail(4)",
    ],
    hints: [
      "Start with the function: the def line comes first, and its indented lines go right under it.",
      "Inside the function, the for line comes before the forward() line, which is indented one step more.",
      "After the function: sail(3), left(), sail(2), right(), sail(4), in the same order as the blocks.",
    ],
    ai: {
      title: "Two ways to read one program",
      body:
        "Block editors like Scratch and Blockly were made so that code is easy to read. Blockly, made by Google, can even turn a block program into typed code such as Python or JavaScript. Same program, two ways to read it.",
      question: "A block program is turned into typed Python. What does the typed version do?",
      options: [
        "Exactly the same thing as the blocks",
        "Something different every time",
        "Nothing, only blocks can run",
      ],
      answer: 0,
      why: "Blocks and typed lines are two views of one program. The computer does the same steps either way.",
    },
  },
  {
    kind: "predict",
    title: "The Copied Line",
    tag: "Debug",
    theme: "harbor",
    mission:
      "The harbor crew has a route-follower that works: if the way ahead is free, go forward; if not, turn toward the free side. Nano's hand-made copy has ONE changed line, and now Nano turns back and forth in a corner. Tap the line that is wrong.",
    learn: "To find a copying bug, read each if line together with the action under it: do they agree?",
    question: "Tap the one line that was copied wrong.",
    view: "typed",
    program:
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        if path_right():\n            left()\n        else:\n            right()",
    ask: "tap_lines",
    bugLines: [5],
    fixes: ["if path_left():"],
    heights: [".........", ".1111....", "....1....", "....1111.", "........."],
    objects: [".........", ".E.......", ".........", ".......F.", "........."],
    hints: [
      "Read the program like a sentence: if this is true, then do that. Which sentence sounds odd?",
      "Look at the inner if: it checks one side, but the turn under it goes to the other side.",
      "The copy says if path_right(): left(). The working program checks path_left() before it turns left().",
    ],
    ai: {
      title: "A second pair of eyes",
      body:
        "In many software teams, another programmer reads every change before it joins the main program. This is called code review, and it catches lots of bugs before users ever see them. Code written by an AI helper needs the same careful reading.",
      question: "An AI helper writes some code for your game. What is the best next step?",
      options: [
        "Read it and test it before you trust it",
        "Paste it in without looking",
        "Delete all of your own code",
      ],
      answer: 0,
      why: "AI helpers can make mistakes, just like people. Reading and testing the code is how you catch them.",
    },
  },
  {
    kind: "predict",
    title: "Gear Count Spiral",
    tag: "Boss",
    theme: "harbor",
    mission:
      "Boss time! Nano follows the spiral pier with a function, a while loop and an if / else. Some gears sit on little side piers. Read the whole program and predict: how many gears will Nano collect? Then watch.",
    learn: "Read a whole program: find the function, see when the loop calls it, and follow the if / else at every tile.",
    question: "How many gears will Nano collect?",
    view: "typed",
    program:
      "def step_or_turn():\n    if path_ahead():\n        forward()\n    else:\n        right()\n\nwhile not at_flag():\n    step_or_turn()",
    ask: "count",
    metric: "gears",
    heights: [
      "....1....",
      ".1111111.",
      ".......1.",
      ".1111..1.",
      ".1.....11",
      ".1111111.",
      "...1.....",
    ],
    objects: [
      "....G....",
      ".E.G.....",
      ".........",
      "..G.F..G.",
      "........G",
      ".....G...",
      "...G.....",
    ],
    hints: [
      "step_or_turn() does one thing each time: step forward if it can, or turn right if it can't. Nano never turns left.",
      "A side pier only gets visited if Nano turns into it. When the way ahead is free, Nano walks straight past.",
      "Follow the pier: east, then south, then west, then north, then east to the flag. Count only the gears on that path, not the ones on the side piers.",
    ],
    ai: {
      title: "Names that tell a story",
      body:
        "People read code, and now AI coding helpers read it too: they look at the code around them to guess what comes next. Clear names like sail or step_or_turn help every reader understand a program faster.",
      question: "Which function name tells a reader the most about what it does?",
      options: ["def f():", "def step_or_turn():", "def x2():"],
      answer: 1,
      why: "step_or_turn says what the function does, so a reader understands it without opening it. That is the name Nano uses on this pier. Short names like f or x2 hide the idea.",
    },
  },
];
