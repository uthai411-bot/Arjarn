// Island 77 "Helper Hamlet" (G8, island 1 of 11: Python World 2: Functions, Lists, Text and Data).
// Topic: def with parameters in Python: split a task into named helper functions
// Strands: PRG, DES, ALG. Theme: meadow. Full brief: docs/botopia-islands.json ("77").
//   1. Tutorial (NEW_KIND:predict, predict-output): End-tile mode, py2 view: def step(n) and def turn_around() make a hamlet tour read like a story. Tap where Nano ends.
//   2. Practice (py2, fill-gap): The main code calls square_walk(3) and square_walk(2). Write the body so Nano traces both squares and collects corner gears.
//   3. Twist (py2, refactor-to-par): A 24-line program with repeated patterns must shrink to 10 lines or fewer (parRequired) with two helpers taking parameters; 2 test maps.
//   4. Debug (py2, fix-bug): A function is called before its def (NameError); then the helper ignores its steps parameter. A hard-coded version is a mustFail on map 2.
//   5. Boss (py2, mini-project): Mail run: deliver(steps, turn) where turn is 'L' or 'R', plus a main sequence that delivers to 3 houses; 2 hamlet layouts.
import type { LevelDef } from "../levels.ts";
import { grid, trails } from "./trail.ts";

// Twist: the long "before" program. Each stair is 6 lines (walk size, turn left, walk size, turn right),
// and the hamlet has 4 stairs, so it is 24 lines. It reaches the flag on both maps but is over par.
const STAIR_FLAT = "for i in range(size):\n    forward()\nleft()\nfor i in range(size):\n    forward()\nright()";
const STAIRS_24 = [STAIR_FLAT, STAIR_FLAT, STAIR_FLAT, STAIR_FLAT].join("\n");

// Debug: Nano's Python (py2) lets a top-level function be called from a line above its def, so a
// "called before def" NameError can't be built here. The starter keeps the same lesson with the other
// classic NameError: the helper was renamed (walk_leg -> leg) but the call still uses the old name.
// The mission and hints still teach that real Python needs the def to run before the call.
const LEG_FIXED =
  "def hop(steps):\n    for i in range(steps):\n        forward()\n\ndef leg(steps):\n    hop(steps)\n    right()\n\n";

export const ISLAND_77: LevelDef[] = [
  {
    kind: "predict",
    title: "Hamlet Tour",
    tag: "Tutorial",
    theme: "meadow",
    mission:
      "Welcome to Helper Hamlet! Nano's tour guide wrote two helpers, step(n) and turn_around(), so the tour at the bottom reads like a story. Read it line by line and tap the tile where Nano ends.",
    learn:
      "def name(n): gives a job a name. The body only runs when you call it, and n takes the value you put in the brackets, like step(4).",
    view: "py2",
    program:
      "def step(n):\n    for i in range(n):\n        forward()\n\ndef turn_around():\n    left()\n    left()\n\nstep(4)\nturn_around()\nstep(1)\nright()\nstep(2)",
    ask: "end_tile",
    ...grid(
      [
        "H#H#fF", //
        "fH#...",
        "#H#.#C",
        "S....f",
        "fCH#H#",
      ],
      "E",
    ),
    hints: [
      "The two def blocks do nothing on their own. Start reading at step(4), the first line that is not inside a def.",
      "step(4) walks 4 tiles east. turn_around() is two left turns, so Nano now faces west. Then step(1) walks back one tile.",
      "After step(1) Nano faces west. right() from west turns Nano to face north, and step(2) walks two tiles up the lane.",
    ],
    ai: {
      title: "Jobs with names",
      body:
        "Big programs are written by teams. Each person writes small functions with clear names, like step or turn_around, so teammates can use them without reading every line inside. A good name is a promise about what the job does.",
      question: "Why does a name like turn_around() help a teammate?",
      options: ["It makes the program run faster", "They can tell what it does without reading its body", "Python needs long names"],
      answer: 1,
      why: "A clear name explains the job. Teammates can read the main story and trust the helper, the same way you read step(4) without opening it.",
    },
  },
  {
    kind: "code",
    title: "Square Walks",
    tag: "Practice",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["param"],
    mission:
      "The hamlet well has a lawn around it, and the gardener left gears on the corners. The main code already calls square_walk(3) and square_walk(2). Fill in the body of square_walk so Nano walks a square where each side is size tiles long, turning right at each corner.",
    learn:
      "A parameter is a name for the value the caller sends in. The same body walks a big square for square_walk(3) and a small one for square_walk(2).",
    ...grid(
      [
        "F###", //
        "S.GG",
        ".H..",
        "..G.",
        "G..G",
      ],
      "E",
    ),
    palette: ["F", "L", "R", "rep", "fn"],
    par: 9,
    starter: "def square_walk(size):\n    pass  # replace this line with the body\n\nsquare_walk(3)\nsquare_walk(2)\nleft()\nforward()",
    solution:
      "def square_walk(size):\n    for side in range(4):\n        for i in range(size):\n            forward()\n        right()\n\nsquare_walk(3)\nsquare_walk(2)\nleft()\nforward()",
    mustFail: [
      // ignores the parameter: two big squares, so the small square's corner gear is missed
      "def square_walk(size):\n    for side in range(4):\n        for i in range(3):\n            forward()\n        right()\n\nsquare_walk(3)\nsquare_walk(2)\nleft()\nforward()",
      // turns the wrong way and walks off the lawn
      "def square_walk(size):\n    for side in range(4):\n        for i in range(size):\n            forward()\n        left()\n\nsquare_walk(3)\nsquare_walk(2)\nleft()\nforward()",
    ],
    hints: [
      "A square has 4 sides, and every side is size tiles long. Which part repeats 4 times?",
      "Use a loop for the 4 sides. Inside it, walk size tiles with another loop, then turn right at the corner.",
      "for side in range(4): then inside it for i in range(size): forward(), and after that inner loop right().",
    ],
    ai: {
      title: "One recipe, many sizes",
      body:
        "A bakery does not write a new recipe for every cake size. It writes one recipe and changes the amounts. Programmers do the same with parameters: one function serves many callers, and each caller sends the numbers it needs.",
      question: "square_walk(5) is called next. What changes?",
      options: ["You must write a new function", "Only the value of size, so the same body walks a bigger square", "Nothing, it still walks size 3"],
      answer: 1,
      why: "The body is written in terms of size. A new call just sends a new value, so the same code works for every square.",
    },
  },
  {
    kind: "code",
    title: "Stair Shrink",
    tag: "Twist",
    theme: "farm",
    python: true,
    py2: true,
    py2Tags: ["param", "algo"],
    mission:
      "The terrace farm has 4 stairs. The old program climbs them in 24 lines, the same 6 lines copied 4 times. Nano's backpack only holds 10 lines! Write two helpers: hop(n) walks n tiles, and stair(n) uses hop to climb one stair. Then call stair(size) 4 times with a loop.",
    learn:
      "When you see the same lines again and again, give them a name with def. A helper can call another helper, so small jobs build bigger jobs.",
    ...trails(
      { moves: "E2 N2 E2 N2 E2 N2 E2 N2", vars: { size: 2 }, marks: { 4: "G", 12: "G" } },
      { moves: "E3 N3 E3 N3 E3 N3 E3 N3", vars: { size: 3 }, marks: { 6: "G", 18: "G" } },
    ),
    palette: ["F", "L", "R", "rep", "fn"],
    par: 10,
    parRequired: true,
    // The open check can only ask for at least one def, not exactly two helpers; the mission, hints and
    // solution teach hop + stair, and parRequired (10) stops the copied program.
    check: { reach: true, uses: ["def"] },
    starter: STAIRS_24,
    solution:
      "def hop(n):\n    for i in range(n):\n        forward()\n\ndef stair(n):\n    hop(n)\n    left()\n    hop(n)\n    right()\n\nfor i in range(4):\n    stair(size)",
    mustFail: [
      // the copied 24-line program: it climbs, but the backpack only holds 10 lines
      STAIRS_24,
      // a loop with no helpers: short, but this level asks you to name the jobs with def
      "for k in range(4):\n    for i in range(size):\n        forward()\n    left()\n    for i in range(size):\n        forward()\n    right()",
      // helpers that ignore size: right on the small farm only
      "def hop(n):\n    for i in range(2):\n        forward()\n\ndef stair(n):\n    hop(n)\n    left()\n    hop(n)\n    right()\n\nfor i in range(4):\n    stair(size)",
    ],
    hints: [
      "Look at the 24 lines: which 6 lines repeat? And which 3 lines appear twice inside those 6?",
      "hop(n) is a for loop of n forward() calls. stair(n) is hop(n), left(), hop(n), right().",
      "def hop(n): for i in range(n): forward(). def stair(n): hop(n), left(), hop(n), right(). Then for i in range(4): stair(size).",
    ],
    ai: {
      title: "Fix it once",
      body:
        "Programmers have a saying: Don't Repeat Yourself. If the same code is copied in 4 places and it has a bug, someone has to find and fix all 4. In a helper, the fix happens in one place and every caller gets it.",
      question: "The stair code had a bug. How many places do you fix in your helper version?",
      options: ["One place: the helper", "Four places: one per stair", "None, helpers cannot have bugs"],
      answer: 0,
      why: "Every stair runs the same helper, so fixing the helper fixes every stair. Copies can drift apart, but one helper cannot.",
    },
  },
  {
    kind: "code",
    title: "Renamed Helper",
    tag: "Debug",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["param", "list"],
    mission:
      "A teammate renamed the helper walk_leg to leg, and now the hedge maze tour crashes with a NameError. Python can only call a function after a def with that exact name has run. Fix the call, then run again: there is a second bug hiding in hop. It must work on both mazes!",
    learn:
      "A call must match a def that Python has already read, name and all. Inside the body, use the parameter, not a fixed number, or the helper only fits one map.",
    ...trails(
      { moves: "E4 S3 W2", vars: { legs: [4, 3, 2] }, marks: { 4: "G", 7: "G" } },
      { moves: "E3 S4 W3", vars: { legs: [3, 4, 3] }, marks: { 3: "G", 7: "G" } },
    ),
    palette: ["F", "R", "rep", "fn"],
    par: 8,
    starter:
      "def hop(steps):\n    for i in range(3):\n        forward()\n\ndef leg(steps):\n    hop(steps)\n    right()\n\nfor n in legs:\n    walk_leg(n)",
    solution: LEG_FIXED + "for n in legs:\n    leg(n)",
    mustFail: [
      // only the name is fixed: hop still walks 3 tiles whatever steps says
      "def hop(steps):\n    for i in range(3):\n        forward()\n\ndef leg(steps):\n    hop(steps)\n    right()\n\nfor n in legs:\n    leg(n)",
      // hard-coded for maze 1: right there, wrong on maze 2
      LEG_FIXED + "leg(4)\nleg(3)\nleg(2)",
    ],
    hints: [
      "Run it and read the error. Which name does Python not know? Which name does the def use?",
      "Change walk_leg(n) to leg(n). Then watch hop: does it walk steps tiles, or always the same number?",
      "In hop, range(3) ignores steps. Change it to range(steps), and keep the loop over legs so both mazes work.",
    ],
    ai: {
      title: "Names are promises",
      body:
        "In a team, a function's name and parameters are a promise to everyone who calls it. Renaming a helper breaks every call that still uses the old name. That is why teams run tests and review each other's changes before they share them.",
      question: "You rename a helper your teammates use. What should you do?",
      options: ["Rename it quietly and hope", "Update every call and run the tests", "Never rename anything ever"],
      answer: 1,
      why: "Tools can find every call to a name. Update them all, then run the tests to check nothing else broke. Renaming is fine when you finish the job.",
    },
  },
  {
    kind: "code",
    title: "Mail Run",
    tag: "Boss",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["param", "string", "list"],
    mission:
      "Nano is the hamlet's postbot! Write deliver(steps, turn): walk steps tiles to a mailbox gear, then turn left if turn is \"L\" or right if it is \"R\". Each pair in stops is [steps, turn] for one house. Deliver to all 3 houses, then walk home tiles to the post office flag. Two hamlets, one program!",
    learn:
      "Parameters can carry text as well as numbers. A helper that takes both, and calls a smaller helper, turns a whole route into one short story.",
    ...grid(
      [
        "S..GH#F", //
        "#H#.#f.",
        "##HG..G",
        "###H##H",
      ],
      "E",
      { vars: { stops: [[3, "R"], [2, "L"], [3, "L"]], home: 2 } },
    ),
    tests: [
      grid(
        [
          "#HG.GH#", //
          "##.#.##",
          "#f.#.C#",
          "##.#F##",
          "S.G#H##",
        ],
        "E",
        { vars: { stops: [[2, "L"], [4, "R"], [2, "R"]], home: 3 } },
      ),
    ],
    palette: ["F", "L", "R", "rep", "if", "fn"],
    par: 12,
    solution:
      'def walk(n):\n    for i in range(n):\n        forward()\n\ndef deliver(steps, turn):\n    walk(steps)\n    if turn == "L":\n        left()\n    else:\n        right()\n\nfor s in stops:\n    deliver(s[0], s[1])\nwalk(home)',
    mustFail: [
      // ignores the text parameter and always turns right
      "def walk(n):\n    for i in range(n):\n        forward()\n\ndef deliver(steps, turn):\n    walk(steps)\n    right()\n\nfor s in stops:\n    deliver(s[0], s[1])\nwalk(home)",
      // turns before walking: the steps of one house get used with the turn of the next
      'def walk(n):\n    for i in range(n):\n        forward()\n\ndef deliver(steps, turn):\n    if turn == "L":\n        left()\n    else:\n        right()\n    walk(steps)\n\nfor s in stops:\n    deliver(s[0], s[1])\nwalk(home)',
      // hard-coded for the first hamlet only
      'def walk(n):\n    for i in range(n):\n        forward()\n\ndef deliver(steps, turn):\n    walk(steps)\n    if turn == "L":\n        left()\n    else:\n        right()\n\ndeliver(3, "R")\ndeliver(2, "L")\ndeliver(3, "L")\nwalk(2)',
    ],
    hints: [
      "Start with a small helper walk(n) that moves n tiles. deliver can use it first, then decide which way to turn.",
      'Inside deliver: walk(steps), then if turn == "L": left() else: right(). Each stop is a list, so s[0] is the steps and s[1] is the turn.',
      "Main code: for s in stops: deliver(s[0], s[1]). After the loop, walk(home) to reach the post office.",
    ],
    ai: {
      title: "Many hands, one job",
      body:
        "Big AI models are trained on thousands of chips at once. The work is split into parts, each chip handles its share, and the results are joined together. It only works because each part has a clear job and clear inputs, just like deliver(steps, turn).",
      question: "Which job is easiest to split between many helpers?",
      options: [
        "Delivering letters to 1,000 different houses",
        "Telling one joke, where each word depends on the one before",
        "Both are just as easy",
      ],
      answer: 0,
      why: "Each letter can go out on its own, so many postbots can share the work. A joke is one chain where every step waits for the last, so extra helpers do not speed it up.",
    },
  },
];
