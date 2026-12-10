// Island 64 "Typewriter Tides" (G6, island 8 of 11: Big Bots 3: Functions, Bytes and First Python).
// Topic: Review in typed blocks: read, order and translate Python
// Strands: PRG, DBG, ALG, SYS. Theme: harbor. Full brief: docs/botopia-islands.json ("64").
//   1. Tutorial (NEW_KIND:predict, predict-output): End-tile mode, typed view: def step(): forward(); forward() / for i in range(3): step(); right(). Tap the stop tile.
//   2. Practice (typed-blocks, parsons): Shuffled typed lines (def, for, while, if/else) whose indentation must also be set, so Nano reaches the lighthouse.
//   3. Twist (typed-blocks, write-program): A block program (until at_flag, if rock_ahead mine, forward) is shown. Type it in Python; it must win 2 maps.
//   4. Debug (typed-blocks, fix-bug): mine() is not indented under the if, so Nano mines on every step. Fix the indentation.
//   5. Boss (typed-blocks, mini-project): Tide Run: def, a for loop and while/if-else collect 4 gears on 2 test maps; par counts lines.
//
// Adaptations (the engine cannot build these exactly):
// - Practice: there is no drag-the-lines Parsons kind for typed Python, so the starter holds the
//   10 lines shuffled and with no indentation. The child puts them in order and indents them.
//   (A non-Debug starter is only shown as text, so it does not need to run.)
// - Debug: in Nano's world mine() on an empty square does nothing, so "mines on every step" cannot
//   make Nano lose, and real Python refuses an if with no indented line under it. The indentation bug
//   is kept but moved to the other line of the pair: forward() is wrongly indented under the if, so
//   Nano only moves after it digs a rock and soon stands still.
// - Boss: typed-blocks par counts blocks (each line that does something; def and else lines are free).
//   The open check makes sure the program really uses def, a for loop, while and if / else.
// - Practice, Twist and Debug also have an open check (the features the level teaches), because mine()
//   on an empty square does nothing: "mine() then forward() on every step" would otherwise win with
//   fewer blocks than par and skip the if.
import type { LevelDef } from "../levels.ts";
import { trail, trails } from "./trail.ts";

export const ISLAND_64: LevelDef[] = [
  {
    kind: "predict",
    title: "Read the Tide Chart",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "Welcome to Typewriter Tides! The harbor master typed this Python program for Nano. Read it line by line, then tap the square where Nano will stop.",
    learn: "Reading code means following it exactly: each call to step() runs both of its forward() lines.",
    view: "typed",
    program: "def step():\n    forward()\n    forward()\n\nfor i in range(3):\n    step()\n    right()",
    ask: "end_tile",
    question: "Where will Nano stop?",
    choices: ["1,3", "3,3", "3,1", "1,2"],
    heights: [".......", ".11111.", ".11111.", ".11111.", ".......", ".11...."],
    objects: [".......", ".E.....", "..H..F.", ".......", ".......", ".P....."],
    hints: [
      "def step(): only teaches Nano a new word. Nothing moves until step() is called.",
      "Each round of the loop: step() moves Nano 2 squares, then right() turns it. The loop runs 3 rounds.",
      "Trace it: 2 squares east, turn, 2 squares south, turn, 2 squares west, turn. Nano ends 2 squares below its start.",
    ],
    ai: {
      title: "Computers read every letter",
      body:
        "A person can guess what you meant, even with a typo. A computer cannot. Python reads your code exactly as it is typed, letter by letter and space by space.",
      question: "You type forwrd() instead of forward(). What does Python do?",
      options: [
        "It guesses you meant forward() and moves",
        "It stops with an error because it doesn't know the name forwrd",
        "It moves Nano backwards",
      ],
      answer: 1,
      why: "Python only knows the exact names it was given. A misspelled name is an unknown name, so it stops and shows a NameError.",
    },
  },
  {
    kind: "code",
    title: "Lighthouse Shuffle",
    tag: "Practice",
    theme: "harbor",
    python: true,
    mission:
      "A wave knocked the harbor's program off the desk! All 10 lines are there, but they are mixed up and have lost their spaces. Put them in order and indent them so Nano climbs the steps and digs its way to the lighthouse.",
    learn: "In Python the order of lines and the spaces in front of them are both part of the program.",
    heights: ["..............", ".112233444444.", "..............", ".11..........."],
    objects: ["..............", ".E.......R.RF.", "..............", ".P............"],
    palette: ["F", "J", "M", "rep", "until", "ifelse", "fn"],
    conds: ["rockAhead", "atFlag"],
    par: 8,
    check: { reach: true, uses: ["fn", "rep", "until", "ifelse"] },
    starter:
      "while not at_flag():\nforward()\ndef climb():\nelse:\nmine()\nfor i in range(3):\njump()\nif rock_ahead():\nclimb()\nforward()",
    solution:
      "def climb():\n    forward()\n    jump()\n\nfor i in range(3):\n    climb()\nwhile not at_flag():\n    if rock_ahead():\n        mine()\n    else:\n        forward()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "def climb():\n    jump()\n    jump()\n\nfor i in range(3):\n    climb()\nwhile not at_flag():\n    if rock_ahead():\n        mine()\n    else:\n        jump()",
      // jump() lost its indent, so it is no longer part of climb()
      "def climb():\n    forward()\njump()\nfor i in range(3):\n    climb()\nwhile not at_flag():\n    if rock_ahead():\n        mine()\n    else:\n        forward()",
      // the two branches swapped: Nano only moves when a rock is in the way
      "def climb():\n    forward()\n    jump()\n\nfor i in range(3):\n    climb()\nwhile not at_flag():\n    if rock_ahead():\n        forward()\n    else:\n        mine()",
      // shortcut that skips the if / else: digging on every step reaches the flag but leaves lines out
      "def climb():\n    forward()\n    jump()\n\nfor i in range(3):\n    climb()\nwhile not at_flag():\n    mine()\n    forward()",
    ],
    hints: [
      "A def must come before you call it. Start with def climb(): and decide which two lines belong inside it.",
      "climb() is one stair: forward() then jump(). Call it 3 times with a for loop. Then a while loop digs through the rocks with if / else.",
      "def climb(): forward(), jump(). Then for i in range(3): climb(). Then while not at_flag(): if rock_ahead(): mine(), else: forward(). Indent with 4 spaces per level.",
    ],
    ai: {
      title: "Spaces that mean something",
      body:
        "Most languages, like C, Java and JavaScript, use curly brackets { } to show which lines belong together, and the spaces are only for people. Python uses the spaces themselves, so they are part of the program.",
      question: "Why does Python care how many spaces are in front of a line?",
      options: [
        "To make the code look pretty, nothing else",
        "The spaces tell Python which lines are inside a loop, an if or a def",
        "More spaces make the program run faster",
      ],
      answer: 1,
      why: "Indentation is how Python groups lines. Move a line left or right and it belongs to a different part of the program.",
    },
  },
  {
    kind: "code",
    title: "Blocks to Python",
    tag: "Twist",
    theme: "harbor",
    python: true,
    mission:
      "An old harbor robot left this block program on a note: Repeat until at flag [ If rock ahead [ Mine ], Forward ]. Type it in Python. It must clear rocks on two different piers.",
    learn: "Blocks and Python can say the same thing: a block inside another block becomes a line indented under it.",
    ...trails({ moves: "E7", marks: { 2: "R", 3: "R", 6: "R" } }, { moves: "N10", marks: { 1: "R", 5: "R", 8: "R" } }),
    palette: ["F", "M", "until", "if"],
    conds: ["rockAhead", "atFlag"],
    par: 4,
    check: { reach: true, uses: ["until", "if"] },
    solution: "while not at_flag():\n    if rock_ahead():\n        mine()\n    forward()",
    mustFail: [
      // counted the first pier instead of using Repeat until
      "for i in range(7):\n    if rock_ahead():\n        mine()\n    forward()",
      // forgot the If block, so Nano bumps the first rock
      "while not at_flag():\n    forward()",
      // left the If out and digs on every step: reaches the flag, but it is not the block program
      "while not at_flag():\n    mine()\n    forward()",
    ],
    hints: [
      "Repeat until at flag is a while loop in Python: while not at_flag():",
      "The If block sits inside the loop, so indent it 4 spaces. Mine sits inside the If, so indent it 8 spaces.",
      "while not at_flag(): then (4 spaces) if rock_ahead(): then (8 spaces) mine(), then (4 spaces) forward().",
    ],
    ai: {
      title: "Translating code",
      body:
        "Programs are translated all the time. A compiler or interpreter turns Python into instructions the chip understands. AI helpers can now translate code from one language to another, but they can make mistakes, so people still check the result.",
      question: "An AI helper translates your block program into Python. What should you do next?",
      options: [
        "Trust it and share it right away",
        "Read it and test it on more than one map",
        "Delete the block program",
      ],
      answer: 1,
      why: "A translation can look right and still be wrong. Reading and testing on different maps is how you find out.",
    },
  },
  {
    kind: "code",
    title: "The Stuck Dredger",
    tag: "Debug",
    theme: "harbor",
    python: true,
    mission:
      "Nano is clearing rocks from the dock. It digs the first rock, takes one step... and then just stands there! One line has the wrong indentation. Find it and fix it.",
    learn: "Moving a line in or out by 4 spaces changes when it runs: inside an if, it only runs when the test is True.",
    ...trail({ moves: "E6 S4", marks: { 1: "R", 4: "R", 8: "R" } }),
    palette: ["F", "L", "R", "M", "rep", "if", "fn"],
    conds: ["rockAhead"],
    par: 8,
    check: { reach: true, uses: ["fn", "rep", "if"] },
    starter:
      "def clear_step():\n    if rock_ahead():\n        mine()\n        forward()\n\nfor i in range(6):\n    clear_step()\nright()\nfor i in range(4):\n    clear_step()",
    solution:
      "def clear_step():\n    if rock_ahead():\n        mine()\n    forward()\n\nfor i in range(6):\n    clear_step()\nright()\nfor i in range(4):\n    clear_step()",
    mustFail: [
      // forward() pulled out too far: it left clear_step() and runs only once
      "def clear_step():\n    if rock_ahead():\n        mine()\nforward()\n\nfor i in range(6):\n    clear_step()\nright()\nfor i in range(4):\n    clear_step()",
      // "fixed" by deleting the if: digging on every step hides the bug instead of fixing the indentation
      "def clear_step():\n    mine()\n    forward()\n\nfor i in range(6):\n    clear_step()\nright()\nfor i in range(4):\n    clear_step()",
    ],
    hints: [
      "Press Run and watch: Nano only moves right after it digs. What happens when there is no rock?",
      "Look inside clear_step(). Which lines are indented under if rock_ahead():? Should Nano only step when it sees a rock?",
      "forward() has 8 spaces, so it is inside the if. Give it 4 spaces so it lines up with the if and runs every time.",
    ],
    ai: {
      title: "A bug hiding in the spaces",
      body:
        "In 2014, a security check in Apple's software was skipped because of one extra line. The line was indented as if it belonged to an if, but in that language (C) spaces don't group lines, so it ran every time.",
      question: "What is the lesson from that bug?",
      options: [
        "Indentation should always match what the code really does",
        "Bugs only happen to beginners",
        "Spaces never matter in any language",
      ],
      answer: 0,
      why: "People read the spaces, computers read the rules. When they disagree, bugs hide. Python makes the spaces the rule, so what you see is what runs.",
    },
  },
  {
    kind: "code",
    title: "Tide Run",
    tag: "Boss",
    theme: "harbor",
    python: true,
    mission:
      "The tide is coming in! Nano must race along two winding harbor walls, grab all 4 gears on each, and reach the flag. Write ONE program with a def, a for loop, a while loop and an if / else.",
    learn: "def, for, while and if / else work together: a function that reads the road, repeated by a loop.",
    ...trails(
      { moves: "E4 S2 E3 N3 E2", marks: { 3: "G", 6: "G", 8: "G", 11: "G" } },
      { moves: "S3 E5 S2 W3 S2", marks: { 2: "G", 6: "G", 10: "G", 13: "G" } },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    conds: ["pathAhead", "pathLeft", "atFlag"],
    par: 7,
    check: { reach: true, uses: ["fn", "rep", "while", "ifelse"] },
    solution:
      "def leg():\n    while path_ahead():\n        forward()\n    if path_left():\n        left()\n    else:\n        right()\n\nfor i in range(5):\n    leg()",
    mustFail: [
      // always turns right: fine for one corner, wrong for the others
      "def leg():\n    while path_ahead():\n        forward()\n    right()\n\nfor i in range(5):\n    leg()",
      // one leg short: Nano stops before the flag
      "def leg():\n    while path_ahead():\n        forward()\n    if path_left():\n        left()\n    else:\n        right()\n\nfor i in range(4):\n    leg()",
      // reaches the flag, but without a def or a for loop
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()",
    ],
    hints: [
      "Both walls have 4 corners, so each run is 5 straight parts. Write one function for one straight part and its corner.",
      "def leg(): drive with while path_ahead(): forward(). At the corner use if path_left(): left() else: right(). Then call leg() in a for loop.",
      "def leg(): while path_ahead(): forward(), then if path_left(): left(), else: right(). Then for i in range(5): leg().",
    ],
    ai: {
      title: "Should code be forgiving?",
      body:
        "Chatbots can understand messy sentences full of typos. Python cannot: it wants exact code. Some people wish languages guessed what you meant. Others say a guess could quietly do the wrong thing.",
      question: "Should Python guess what you meant when your code has a mistake?",
      options: [
        "Yes, it should always guess",
        "No, it should stop and show the error",
        "Only for small mistakes, and it should tell you what it changed",
      ],
      answer: -1,
      why: "There is no perfect answer. Clear errors keep programs safe and predictable, while helpful suggestions save time. Many code editors mix both: they suggest a fix, and you choose.",
      whyEach: [
        "Easy for beginners, but a wrong guess could run the wrong code without anyone noticing, which is risky for things like banks or cars.",
        "Safe and predictable: nothing runs until the code is exactly right, but beginners may feel stuck more often.",
        "A middle way: small fixes save time, and telling you about them keeps you in charge. Many editors already work like this.",
      ],
    },
  },
];
