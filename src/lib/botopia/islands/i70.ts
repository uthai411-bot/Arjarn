// Island 70 "Boolean Brook" (G7, island 5 of 11: Python World 1: Real Python, Variables and Logic).
// Topic: Booleans True/False, not, truth tables, and gates AND, OR, NOT and XOR
// Strands: SYS, MTH, PRG. Theme: forest. Full brief: docs/botopia-islands.json ("70").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: nested loops over (False, True) print 'a b a and b'. Predict the 4 lines; a sibling question asks for the OR table.
//   2. Practice (py2, fill-gap): door = ___ and not ___. Fill the 2 blanks so the printed 4-row truth table matches.
//   3. Twist (py2, test-cases): safe = path_ahead() and not rock_ahead() decides whether Nano moves, mines or turns; 2 forest maps.
//   4. Debug (py2, fix-bug): A 'one or the other but not both' gate is written as a or b, so one row is wrong. Find the row and fix it to (a or b) and not (a and b).
//   5. Boss (py2, mini-project): Brook locks: each lock is a gate over two sensor readings stored in variables. Nano reads them at each lock, prints the truth value, and passes only the open ones to reach the flag on 2 maps.
//
// Adaptations (the verifier is the judge):
// - Tutorial: a predict level has one ask, so the "sibling" OR-table question is the AI card's question
//   (two transistor switches side by side make an OR gate).
// - Practice: one map's output must differ from the others, so the 4 rows of the truth table are 4 maps.
//   Each map gives key and alarm; the door decides the fork (open: left through the gate, shut: straight on).
// - Twist: in Nano's world path_ahead() is already False in front of a rock, so "path_ahead() and not
//   rock_ahead()" could never differ from path_ahead(). The level uses the mirror rule
//   blocked = not path_ahead() and not rock (blocked by water, not by a rock), checked first, where the
//   "and not rock" really matters: without it Nano turns away from rocks instead of mining them.
// - Boss: lists come later in the course, so the two readings come from the lock tile itself:
//   big = n > 4 and even = n % 2 == 0 (revisits %). The lock is an XOR gate: open turns Nano
//   left across the brook, shut sends it right along the bank. The maps hold all 4 rows of the table.
import type { LevelDef } from "../levels.ts";
import { grid, trail, trails } from "./trail.ts";

export const ISLAND_70: LevelDef[] = [
  {
    kind: "predict",
    title: "Truth Table Trail",
    tag: "Tutorial",
    theme: "forest",
    mission:
      "Welcome to Boolean Brook! Here every question has only two answers: True or False. This program tries every pair of True and False and prints a AND b. Predict all 4 lines before Nano runs it.",
    learn: "A boolean is True or False. a and b is True only when BOTH are True. A truth table lists every pair of inputs with the answer.",
    question: "What will the program print? Write all 4 lines, in order.",
    view: "py2",
    program: "for a in (False, True):\n    for b in (False, True):\n        print(a, b, a and b)",
    ask: "output",
    heights: ["11111"],
    objects: ["E...F"],
    hints: [
      "The outer loop picks a, the inner loop picks b. For each a, the inner loop runs twice. That makes 4 lines.",
      "The order of the pairs is: False False, False True, True False, True True. Each line prints a, then b, then a and b.",
      "and is True only when both are True, so only the last line ends in True: True True True. The first three end in False.",
    ],
    ai: {
      title: "Switches that think",
      body:
        "A computer chip is packed with transistors: tiny switches that are either on (True) or off (False). The first one was built in 1947 at Bell Labs. Two switches in a row (in series) only let power through when BOTH are on. That is an AND gate.",
      question: "Now the OR table: two switches side by side (in parallel). When does the lamp light up?",
      options: ["Only when both switches are on", "When at least one switch is on", "Only when both switches are off"],
      answer: 1,
      why: "Power can flow through either switch, so one is enough. That is OR: True when at least one input is True. Its 4 rows (False False, False True, True False, True True) give False, True, True, True.",
    },
  },
  {
    kind: "code",
    title: "The Forest Gate",
    tag: "Practice",
    theme: "forest",
    python: true,
    py2: true,
    py2Tags: ["logic", "var", "print"],
    mission:
      "The forest gate opens when Nano has the key and the alarm is NOT ringing. Fill the two blanks in the door line. Open door: Nano turns left through the gate. Shut door: Nano walks straight on. Four maps, four rows of the truth table!",
    learn: "You can store a condition in a variable: door = key and not alarm. not flips True to False and False to True.",
    ...grid(["F....", ".####", ".####", "S...."], "E", { vars: { key: true, alarm: false }, out: ["True False True"] }),
    tests: [
      grid([".#####", ".#####", "S....F"], "E", { vars: { key: true, alarm: true }, out: ["True True False"] }),
      grid([".###", ".###", ".###", ".###", "S..F"], "E", { vars: { key: false, alarm: false }, out: ["False False False"] }),
      grid([".######", ".######", ".######", "S.....F"], "E", { vars: { key: false, alarm: true }, out: ["False True False"] }),
    ],
    palette: ["F", "L", "while", "if"],
    conds: ["pathAhead"],
    par: 6,
    starter: "door = ___ and not ___\nprint(key, alarm, door)\nif door:\n    left()\nwhile path_ahead():\n    forward()",
    solution: "door = key and not alarm\nprint(key, alarm, door)\nif door:\n    left()\nwhile path_ahead():\n    forward()",
    mustFail: [
      "door = alarm and not key\nprint(key, alarm, door)\nif door:\n    left()\nwhile path_ahead():\n    forward()",
      "door = key and alarm\nprint(key, alarm, door)\nif door:\n    left()\nwhile path_ahead():\n    forward()",
      "door = key or not alarm\nprint(key, alarm, door)\nif door:\n    left()\nwhile path_ahead():\n    forward()",
    ],
    hints: [
      "Read the rule out loud: the door opens when Nano has the key, and the alarm is not ringing.",
      "The first blank is the thing that must be True. The second blank is the thing that must be False, because not flips it.",
      "door = key and not alarm",
    ],
    ai: {
      title: "Gates from switches",
      body:
        "In the simplest picture, an AND gate is two transistor switches in series, and a NOT gate (an inverter) flips on to off. With AND, OR and NOT you can build ANY logic at all, and a modern chip is made of billions of transistors wired into these little gates.",
      question: "Which gate turns True into False and False into True?",
      options: ["AND", "OR", "NOT"],
      answer: 2,
      why: "NOT has one input and flips it. In Python it is the word not, like not alarm.",
    },
  },
  {
    kind: "code",
    title: "Rock or River?",
    tag: "Twist",
    theme: "forest",
    python: true,
    py2: true,
    py2Tags: ["logic", "var"],
    mission:
      "Two winding forest paths with rocks on them. At every step, store two booleans: rock (is a rock ahead?) and blocked (water ahead, and it is NOT a rock). Blocked: turn to the open side. Rock: mine it. Otherwise: walk on. One program, both maps!",
    learn: "A sensor gives a boolean you can store: rock = rock_ahead(). Read the sensors again on every step, because the answer changes as Nano moves.",
    ...trails(
      { moves: "E4 N3 E3 S4 E2", marks: { 2: "R", 9: "R", 12: "R" } },
      { moves: "S2 W4 S3 E5 N2", marks: { 4: "R", 8: "R", 12: "R" } },
    ),
    palette: ["F", "L", "R", "M", "while", "ifelse"],
    conds: ["pathAhead", "pathLeft", "rockAhead", "atFlag"],
    par: 12,
    solution:
      "while not at_flag():\n    rock = rock_ahead()\n    blocked = not path_ahead() and not rock\n    if blocked:\n        if path_left():\n            left()\n        else:\n            right()\n    elif rock:\n        mine()\n    else:\n        forward()",
    mustFail: [
      // reads the sensors only once, before the loop: the variables never change
      "rock = rock_ahead()\nblocked = not path_ahead() and not rock\nwhile not at_flag():\n    if blocked:\n        if path_left():\n            left()\n        else:\n            right()\n    elif rock:\n        mine()\n    else:\n        forward()",
      // forgets "and not rock": a rock counts as blocked, so Nano turns away instead of mining
      "while not at_flag():\n    rock = rock_ahead()\n    blocked = not path_ahead()\n    if blocked:\n        if path_left():\n            left()\n        else:\n            right()\n    elif rock:\n        mine()\n    else:\n        forward()",
    ],
    hints: [
      "Start with while not at_flag(): and read the sensors as the first lines INSIDE the loop, so they are fresh on every step.",
      "rock = rock_ahead(). Then blocked must be True only when there is no path ahead AND it is not because of a rock: use not twice.",
      "blocked = not path_ahead() and not rock. Then: if blocked, turn left if path_left() else right; elif rock, mine(); else forward().",
    ],
    ai: {
      title: "Billions in your pocket",
      body:
        "A modern phone chip holds around 20 billion transistors, each far smaller than a bacterium. They switch on and off billions of times every second. Every app, game and AI helper on the phone is these switches flipping.",
      question: "Why can a tiny chip do so much work?",
      options: ["Each transistor is a tiny brain that thinks", "Billions of tiny switches flip incredibly fast", "It downloads every answer from the internet"],
      answer: 1,
      why: "Each switch only knows on or off, but billions of them, flipping billions of times a second, add up to huge power.",
    },
  },
  {
    kind: "code",
    title: "The Both-Bells Bug",
    tag: "Debug",
    theme: "forest",
    python: true,
    py2: true,
    py2Tags: ["logic", "print"],
    mission:
      "Stepping-stone dance! For each row of the 'one or the other, but not both' table (XOR), Nano steps forward on True and turns left on False. But the gate was written as a or b, and Nano splashes into the brook. Find the wrong row and fix the gate.",
    learn: "XOR means one or the other, but not both: (a or b) and not (a and b). Plain or is also True when both are True.",
    ...grid(["F#.", ".#.", "S.."], "E", {
      out: ["False False False", "False True True", "True False True", "True True False"],
    }),
    palette: ["F", "L", "rep", "ifelse"],
    par: 8,
    starter:
      "for a in (False, True):\n    for b in (False, True):\n        one = a or b\n        print(a, b, one)\n        if one:\n            forward()\n        else:\n            left()",
    solution:
      "for a in (False, True):\n    for b in (False, True):\n        one = (a or b) and not (a and b)\n        print(a, b, one)\n        if one:\n            forward()\n        else:\n            left()",
    mustFail: [
      "for a in (False, True):\n    for b in (False, True):\n        one = a or b\n        print(a, b, one)\n        if one:\n            forward()\n        else:\n            left()",
      // brackets forgotten: this means (a or b) and (not a) and b
      "for a in (False, True):\n    for b in (False, True):\n        one = (a or b) and not a and b\n        print(a, b, one)\n        if one:\n            forward()\n        else:\n            left()",
      "for a in (False, True):\n    for b in (False, True):\n        one = a and b\n        print(a, b, one)\n        if one:\n            forward()\n        else:\n            left()",
    ],
    hints: [
      "Run it and read the printed table. Three rows are right for 'one but not both'. Which row is wrong?",
      "The last row, True True, prints True, but with both bells ringing the answer must be False. So or alone is not enough.",
      "Change the gate line to: one = (a or b) and not (a and b)",
    ],
    ai: {
      title: "Chips add with XOR",
      body:
        "Every time a computer adds numbers, gates do the work. A half adder adds two bits: the sum bit is a XOR b and the carry bit is a AND b. Chain adders together and you can add any numbers.",
      question: "A half adder adds 1 + 1. What is the sum bit (a XOR b)?",
      options: ["0, and the carry is 1", "1, and the carry is 0", "2"],
      answer: 0,
      why: "1 XOR 1 is 0, and 1 AND 1 is 1, so the answer is carry 1, sum 0: that is 10, which is 2 in binary.",
    },
  },
  {
    kind: "code",
    title: "Brook Locks",
    tag: "Boss",
    theme: "forest",
    python: true,
    py2: true,
    py2Tags: ["logic", "var", "print"],
    mission:
      "Boss! Nano follows the brook, mining rocks on the way. Where the path ends, Nano stands on a lock tile with a number n. Store two readings: big = n > 4 and even = n % 2 == 0. The lock is open when exactly ONE reading is True (XOR). Print n and the lock's value. Open: turn left across the brook. Shut: turn right along the bank.",
    learn: "Store sensor readings in boolean variables, combine them with a gate, then let that one boolean decide what to do.",
    ...trail({
      moves: "E3 S2 E3 S2 E2",
      marks: { 2: "R", 3: "6", 5: "2", 7: "R", 8: "1", 10: "7", 11: "R" },
      out: ["6 False", "2 True", "1 False", "7 True"],
    }),
    tests: [
      trail({
        moves: "N3 W3 N2 E4 N2",
        marks: { 3: "4", 5: "R", 6: "8", 8: "3", 10: "R", 12: "5" },
        out: ["4 True", "8 False", "3 False", "5 True"],
      }),
    ],
    palette: ["F", "L", "R", "M", "while", "ifelse"],
    conds: ["pathAhead", "rockAhead", "atFlag"],
    par: 15,
    solution:
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    elif path_ahead():\n        forward()\n    else:\n        n = number()\n        big = n > 4\n        even = n % 2 == 0\n        is_open = (big or even) and not (big and even)\n        print(n, is_open)\n        if is_open:\n            left()\n        else:\n            right()",
    mustFail: [
      // OR instead of XOR: the "both True" locks (6 and 8) open by mistake
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    elif path_ahead():\n        forward()\n    else:\n        n = number()\n        big = n > 4\n        even = n % 2 == 0\n        is_open = big or even\n        print(n, is_open)\n        if is_open:\n            left()\n        else:\n            right()",
      // AND instead of XOR
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    elif path_ahead():\n        forward()\n    else:\n        n = number()\n        big = n > 4\n        even = n % 2 == 0\n        is_open = big and even\n        print(n, is_open)\n        if is_open:\n            left()\n        else:\n            right()",
      // steers correctly but forgets to print the lock values
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    elif path_ahead():\n        forward()\n    else:\n        n = number()\n        big = n > 4\n        even = n % 2 == 0\n        is_open = (big or even) and not (big and even)\n        if is_open:\n            left()\n        else:\n            right()",
    ],
    hints: [
      "Use while not at_flag(): with three cases: a rock ahead (mine), a path ahead (forward), or neither, which means Nano is on a lock.",
      "On a lock: n = number(), big = n > 4, even = n % 2 == 0. XOR is (big or even) and not (big and even).",
      "Store the XOR in is_open, then print(n, is_open), then if is_open: left() else: right().",
    ],
    ai: {
      title: "From switches to AI",
      body:
        "AI chips, like the graphics chips that train chatbots, hold tens of billions (some over a hundred billion) of transistors doing huge numbers of sums at once. However clever an AI seems, deep down it is gates like yours: switches turning on and off by fixed rules.",
      question: "When an AI program runs, what is the chip really doing?",
      options: [
        "Feeling and thinking like a person",
        "Flipping billions of tiny switches by fixed rules",
        "Asking a human for every answer",
      ],
      answer: 1,
      why: "The chip only switches transistors on and off. The smart-looking behaviour comes from the rules and data the AI was built with, so people still need to check what it says.",
    },
  },
];
