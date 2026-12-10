// Island 10 "Logic Lighthouse" (World 2, Grade 7): elif, comparing text with ==, and / or, and a maze-solving algorithm.
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

export const ISLAND_10: LevelDef[] = [
  {
    kind: "code",
    title: "Elif Crossroads",
    tag: "Tutorial",
    python: true,
    py2: true,
    py2Tags: ["logic"],
    mission:
      "The lighthouse roads twist and turn. Teach Nano to choose between THREE options: go forward if it can, else turn left if there's a road on the left, else turn right. One program for all 3 roads.",
    learn: "if / elif / else checks the conditions in order and does only the FIRST one that is True.",
    ...trails({ moves: "E3 S2 W2 S2 E4 N1 E2" }, { moves: "S2 E3 N4 E2 S1" }, { moves: "E2 N2 W3 N2 E5" }),
    palette: ["F", "L", "R", "while", "ifelse"],
    conds: ["pathAhead", "pathLeft", "atFlag"],
    par: 7,
    solution: "while not at_flag():\n    if path_ahead():\n        forward()\n    elif path_left():\n        left()\n    else:\n        right()",
    hints: [
      "There are three choices: forward, left or right. if and else only give you two, so you need elif in the middle.",
      "Check path_ahead() first. Only if that is False, check path_left(). If both are False, the road must go right.",
      "while not at_flag():  if path_ahead(): forward()  elif path_left(): left()  else: right()",
    ],
    ai: {
      title: "Rules in order",
      body:
        "Early AI systems were long lists of rules: if this, elif that, else something else. They were called expert systems. They work well when people can write every rule, but the real world has too many situations!",
      question: "In an if / elif / else, how many of the blocks run?",
      options: ["Only the first one whose condition is True", "All the ones that are True", "Always all three"],
      answer: 0,
      why: "Python checks each condition from the top and runs only the first True one. If none is True, the else block runs.",
    },
  },
  {
    kind: "code",
    title: "Old and New Signs",
    tag: "Practice",
    python: true,
    py2: true,
    py2Tags: ["logic"],
    mission:
      "This harbor has two kinds of signs! Old arrow signs say \"left\" or \"right\". New turn codes say 3 (left) or 1 (right). Turn left at a left sign OR a code 3, and right at a right sign OR a code 1.",
    learn: "or is True when at least one side is True. Use == to compare: sign() == \"left\" compares two pieces of text.",
    ...trails(
      { moves: "E3 S3 E2 N2 E3", corners: "mixed", stubs: true },
      { moves: "S2 E4 N4 W2 N1", corners: "mixed", stubs: true },
      { moves: "E2 S2 E2 S2 W5", corners: "mixed", stubs: true },
    ),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 6,
    solution:
      'while not at_flag():\n    if sign() == "left" or number() == 3:\n        left()\n    elif sign() == "right" or number() == 1:\n        right()\n    forward()',
    hints: [
      "Each corner has ONE kind of sign. Your if needs to check both kinds: the arrow sign or the code.",
      'sign() gives the text "left", "right" or "" (nothing). Compare it with == and two quote marks around the word.',
      'if sign() == "left" or number() == 3: left()  elif sign() == "right" or number() == 1: right()  then forward() after the if, every lap.',
    ],
    ai: {
      title: "Many ways to say the same thing",
      body:
        "People can say 'turn left', 'go left' or point with a hand. An AI has to understand that different inputs can mean the same thing. That is one of the hardest parts of building AI that understands people.",
      question: 'When is  sign() == "left" or number() == 3  True?',
      options: ["When there is a left sign, or a code 3, or both", "Only when there is a left sign AND a code 3", "Never"],
      answer: 0,
      why: "or needs just one side to be True. So either kind of sign is enough for Nano to turn left.",
    },
  },
  {
    kind: "code",
    title: "Wind-Blown Signs",
    tag: "Twist",
    python: true,
    py2: true,
    py2Tags: ["logic"],
    mission:
      "A storm turned some signs around! A few signs now point at the sea. Only follow a sign if there is really a road that way: turn left only when the sign says left AND there's a path on the left.",
    learn: "and is True only when BOTH sides are True. It lets Nano double-check information before trusting it.",
    ...trails(
      { moves: "E3 N3 E3 S2 E2", corners: "signs", marks: { 1: "<", 5: ">", 12: "<" }, branches: [{ at: 3, moves: "E2" }, { at: 9, moves: "E2" }] },
      { moves: "S2 E4 N2 E2", corners: "signs", marks: { 1: ">", 4: ">", 9: "<" }, branches: [{ at: 2, moves: "S2" }, { at: 6, moves: "E2" }] },
      { moves: "E2 S3 E3 N1 E2", corners: "signs", marks: { 3: "<", 6: ">" }, branches: [{ at: 2, moves: "E2" }, { at: 5, moves: "S1" }] },
    ),
    palette: ["F", "L", "R", "while", "ifelse"],
    conds: ["pathLeft", "pathRight", "atFlag"],
    par: 6,
    solution:
      'while not at_flag():\n    if sign() == "left" and path_left():\n        left()\n    elif sign() == "right" and path_right():\n        right()\n    forward()',
    hints: [
      "Some signs point at water. Some crossings have roads both ahead and to the side, so you can't just follow the road either.",
      "A sign is only true if there is a path that way too. Check both with and.",
      'if sign() == "left" and path_left(): left()  elif sign() == "right" and path_right(): right()  then forward().',
    ],
    ai: {
      title: "Don't trust one source",
      body:
        "AI can be fooled by a wrong input, like a sticker on a road sign. Safe robots double-check: a self-driving car compares its camera with its map and other sensors before it acts.",
      question: 'When is  sign() == "left" and path_left()  True?',
      options: ["Only when the sign says left AND there is a path on the left", "When either one is true", "Whenever there is a sign"],
      answer: 0,
      why: "and needs both sides to be True. A blown sign pointing at water fails the second check, so Nano ignores it.",
    },
  },
  {
    kind: "code",
    title: "Case of the Capital L",
    tag: "Debug",
    python: true,
    py2: true,
    py2Tags: ["logic"],
    mission:
      "This sign-following program looks right, but Nano keeps getting lost. There are two bugs. One is about how Python compares text. Look very carefully at every letter!",
    learn: 'Python compares text exactly: "Left" and "left" are different, because a capital letter is a different character.',
    ...trails(
      { moves: "E2 S2 E3 N4 E2", corners: "signs", stubs: true },
      { moves: "S3 E2 N1 E3 S2", corners: "signs", stubs: true },
      { moves: "E4 N2 W2 N2 E4", corners: "signs", stubs: true },
    ),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 6,
    starter: 'while not at_flag():\n    if sign() == "Left":\n        left()\n    elif sign() == "right":\n        left()\n    forward()',
    solution: 'while not at_flag():\n    if sign() == "left":\n        left()\n    elif sign() == "right":\n        right()\n    forward()',
    hints: [
      "Run it and watch the first corner. Does Nano turn at all? Does it turn the right way?",
      'sign() gives "left" in small letters. Is that what line 2 compares with? And what does line 5 do at a right sign?',
      'Change "Left" to "left" on line 2, and change left() to right() on line 5.',
    ],
    ai: {
      title: "Computers are very exact",
      body:
        "To a computer, every letter is a number code, and a capital L has a different code from a small l. AI that reads text has to learn that 'Left', 'LEFT' and 'left' mean the same word.",
      question: 'Why was  sign() == "Left"  never True?',
      options: ['sign() gives "left" with a small l, and Python compares text exactly', "Signs can't be compared", "Because of the elif"],
      answer: 0,
      why: "Text comparison checks every character, and capital and small letters are different characters.",
    },
  },
  {
    kind: "code",
    title: "Lighthouse Maze",
    tag: "Boss",
    python: true,
    py2: true,
    py2Tags: ["logic"],
    mission:
      "Boss! Three dark mazes with rocks and dead ends. Use a famous algorithm, the RIGHT-HAND RULE: keep your right hand on the wall. If there's a road on the right, turn right and step. Else go forward. Else turn left. Mine any rock in the way!",
    learn: "An algorithm is a step-by-step plan that always works. The right-hand rule solves any maze without loops.",
    ...trails(
      {
        moves: "E4 S4 W2 S2 E5",
        marks: { 3: "R", 13: "R" },
        branches: [{ at: 2, moves: "N2" }, { at: 6, moves: "W2" }, { at: 15, moves: "S2" }],
      },
      {
        moves: "S3 E3 N2 E3 S5 W2",
        marks: { 10: "R", 13: "R" },
        branches: [{ at: 2, moves: "W2" }, { at: 5, moves: "S2" }, { at: 14, moves: "E2" }],
      },
      {
        moves: "E2 N3 E4 S6 W3",
        marks: { 4: "R", 17: "R" },
        branches: [{ at: 1, moves: "S2" }, { at: 7, moves: "N2" }, { at: 12, moves: "W2" }],
      },
    ),
    palette: ["F", "L", "R", "M", "while", "ifelse"],
    conds: ["pathAhead", "pathRight", "rockAhead", "atFlag"],
    par: 10,
    solution:
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    elif path_right():\n        right()\n        forward()\n    elif path_ahead():\n        forward()\n    else:\n        left()",
    hints: [
      "Four choices, in this order: a rock ahead, a road on the right, a road ahead, or none of them (a dead end or a left corner).",
      "When there's a road on the right, Nano turns right AND steps forward in the same elif, so it doesn't spin on the spot.",
      "while not at_flag(): if rock_ahead(): mine()  elif path_right(): right() and forward()  elif path_ahead(): forward()  else: left()",
    ],
    ai: {
      title: "Search algorithms",
      body:
        "Robot vacuum cleaners, game characters and delivery robots all use search algorithms to find their way. Some AI, like the chess program Deep Blue, searched millions of moves to choose the best one.",
      question: "Why does the right-hand rule find the flag in these mazes?",
      options: ["Following one wall visits every corridor until it reaches the exit", "It guesses randomly", "It knows where the flag is"],
      answer: 0,
      why: "In a maze without loops, keeping one hand on the wall takes you along every corridor, so you must reach the flag in the end.",
    },
  },
];
