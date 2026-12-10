// Island 65 "Hiccup Hollow" (G6, island 9 of 11: Big Bots 3: Functions, Bytes and First Python).
// Topic: Error messages are clues: syntax errors stop the program, logic errors make it do the wrong thing
// Strands: DBG, PRG, SEC, SYS. Theme: mine. Full brief: docs/botopia-islands.json ("65").
// Levels:
//   1. Tutorial (typed-blocks, fix-bug): Guided: 'for i in range(4)' has no colon. The error names line 1; hint 1 explains how to read it. (Confirm the typed-blocks parser reports the line.)
//   2. Practice (typed-blocks, fix-bug): The program calls fowrard() and Rigth(). Use the error messages to fix both names.
//   3. Twist (typed-blocks, test-cases): The program runs without errors but fails test map 2 (a rock right at the start). Trace it and fix the order of checks.
//   4. Debug (typed-blocks, fix-bug): A def + while program has a missing colon and a turn on the wrong branch. Fix syntax first, then logic; the AI card asks which was which.
//   5. Boss (typed-blocks, mini-project): Hollow Escape: type a program that wins 3 test maps (normal, no rocks, flag behind a bend).
//
// Notes: the typed-blocks parser stops at the first error and names its line ("Line 1: this line needs a
// colon ( : ) at the end." / "Line 2: I don't know "fowrard()". Did you mean forward()?"), so the two
// fix-bug levels start from starters that do not parse. The verifier cannot run a starter that does not
// parse, so the Twist and Debug levels list the realistic logic-bug versions in mustFail.
import type { LevelDef, MapSpec } from "../levels.ts";

/** A mine map drawn as a picture: '#' rock wall, ' ' tunnel floor, any other letter is an object on the
 *  floor (E/N/S/W Nano, F flag, R rock to mine, P player start, L Lost Gear). A ring of water goes round it. */
function cave(pic: string[]): MapSpec {
  const w = pic[0].length + 2;
  const ring = ".".repeat(w);
  return {
    heights: [ring, ...pic.map((r) => "." + "1".repeat(r.length) + "."), ring],
    objects: [ring, ...pic.map((r) => "." + r.replace(/#/g, "H").replace(/ /g, ".") + "."), ring],
  };
}

// Twist: one program, three tunnels. Every bend turns left.
const TWIST_1 = cave([
  "#########",
  "#F  R   #",
  "####### #",
  "#######R#",
  "####### #",
  "#E  R   #",
  "#########",
  "  P   L  ",
]);
// a rock right at the door, and an open side tunnel to Nano's left (a dead end)
const TWIST_2 = cave([
  "#########",
  "#F     ##",
  "###### ##",
  "###### ##",
  "######R##",
  "##    N##",
  "#########",
]);
const TWIST_3 = cave([
  "#########",
  "#   R  W#",
  "# #######",
  "#R#####F#",
  "# ##### #",
  "#   R   #",
  "#########",
]);

// Boss: normal (rocks, left and right bends), no rocks, flag behind a bend
const BOSS_1 = cave([
  "###########",
  "#####  R  #",
  "##### ### #",
  "#####R### #",
  "##### ### #",
  "#E R  ###F#",
  "###########",
  "  P     L  ",
]);
const BOSS_2 = cave([
  "###########",
  "#S##    ###",
  "# ## ## ###",
  "# ## ## ###",
  "# ## ## ###",
  "#    ##  F#",
  "###########",
]);
// (no rock straight after a bend: path_left()/path_right() see a rock as "no path", so a rock there would let
// a left-first program win and an equally good right-first program lose)
const BOSS_3 = cave([
  "#########",
  "#E  R  ##",
  "###### ##",
  "####F  ##",
  "#########",
]);

export const ISLAND_65: LevelDef[] = [
  {
    kind: "code",
    title: "Colon Cave",
    tag: "Tutorial",
    theme: "mine",
    python: true,
    mission:
      "Welcome to Hiccup Hollow! This program should dig Nano through the rocky tunnel, but it won't even start. Press Run, read the red error message, and fix the program.",
    learn: "A syntax error stops a program before it runs. The message tells you the line number and what is wrong.",
    ...cave([
      "##########",
      "ER R R RF#",
      "##########",
      "  P    L  ",
    ]),
    palette: ["F", "L", "R", "M", "rep"],
    par: 4,
    starter: "for i in range(4)\n    mine()\n    forward()\n    forward()",
    solution: "for i in range(4):\n    mine()\n    forward()\n    forward()",
    mustFail: [
      // Mine at every step: Mine with no rock ahead stops the run
      "for i in range(4):\n    mine()\n    forward()\n    mine()\n    forward()",
    ],
    hints: [
      "Read the red message from the start. \"Line 1\" tells you WHERE the problem is. The words after it tell you WHAT is wrong.",
      "In Python, a line that starts a loop, like for, must end with a colon ( : ). Look at the very end of line 1.",
      "Change line 1 to  for i in range(4):  and press Run again.",
    ],
    ai: {
      title: "What is malware?",
      body:
        "Malware means \"bad software\": programs made on purpose to cause harm. A virus copies itself into other files, and ransomware locks your files and asks for money. Malware tries to hide: it does not show you error messages, it just quietly does bad things.",
      question: "Which of these is malware?",
      options: [
        "A game with a typo that makes it crash",
        "A program made to secretly copy your passwords",
        "A slow, old drawing app",
      ],
      answer: 1,
      why: "Malware is made to do harm on purpose. A buggy or slow program is annoying, but it is not trying to hurt you.",
    },
  },
  {
    kind: "code",
    title: "Typo Stairs",
    tag: "Practice",
    theme: "mine",
    python: true,
    mission:
      "Nano wants to climb the zigzag stairs out of the mine, but two command names are misspelt. Run the program, read each error message, and fix the names one at a time.",
    learn: "A name must be spelt exactly right, with the same capital and small letters. Fix one error, then run again to find the next.",
    heights: [
      "........",
      ".....5..",
      "....44..",
      "...33...",
      "..22....",
      ".11.....",
      ".111111.",
      "........",
    ],
    objects: [
      "........",
      ".....F..",
      "........",
      "........",
      "........",
      ".E......",
      "..P...L.",
      "........",
    ],
    palette: ["F", "L", "R", "J", "rep", "fn"],
    par: 6,
    starter: "def zig():\n    fowrard()\n    left()\n    jump()\n    Rigth()\n\nfor i in range(4):\n    zig()",
    solution: "def zig():\n    forward()\n    left()\n    jump()\n    right()\n\nfor i in range(4):\n    zig()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "def zig():\n    jump()\n    left()\n    jump()\n    right()\n\nfor i in range(4):\n    zig()",
    ],
    hints: [
      "Run it and read the message. Which line does it name, and which word does Nano not know?",
      "Python only knows names spelt exactly right, and capital letters count: Right() is not the same as right(). After one fix, run again: the next message shows the next bug.",
      "Line 2 should be forward() and line 5 should be right().",
    ],
    ai: {
      title: "Spot the fake name",
      body:
        "Tricksters make fake websites and apps with names that are ALMOST right, like \"rnicrosoft\" or \"g00gle\". A download from a fake place can hide malware. Check names as carefully as you checked fowrard!",
      question: "You want a new game. Where is the safest place to download it?",
      options: [
        "The official app store, from the real game maker",
        "A site called free-g4mes-download that a pop-up showed you",
        "A file a stranger sent in a chat",
      ],
      answer: 0,
      why: "Official stores check apps for malware, and the real maker's name is spelt right. Pop-ups and strangers' files are common ways malware spreads.",
    },
  },
  {
    kind: "code",
    title: "Rock at the Door",
    tag: "Twist",
    theme: "mine",
    python: true,
    mission:
      "This program has no error message and wins Map 1 and Map 3. But on Map 2 a rock blocks the door and Nano gets lost. Trace what Nano does, then fix the order of the checks so it wins all three maps.",
    learn: "A logic error has no message: the program runs but does the wrong thing. Test many maps to find it, and check the order of your if questions.",
    ...TWIST_1,
    tests: [TWIST_2, TWIST_3],
    palette: ["F", "L", "R", "M", "while", "ifelse"],
    conds: ["pathAhead", "pathLeft", "rockAhead", "atFlag"],
    par: 6,
    starter:
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            mine()",
    solution:
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        if rock_ahead():\n            mine()\n        else:\n            left()",
    mustFail: [
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            mine()",
    ],
    hints: [
      "Run it and watch Map 2. What does Nano do first, when the rock is right in front of it?",
      "On Map 2 the side tunnel on the left is open, so path_left() is True and Nano turns away before it ever thinks about the rock. Then it gets stuck in a dead end.",
      "Swap the inner checks: if rock_ahead(): mine(), else: left(). Ask about the rock before you turn.",
    ],
    ai: {
      title: "Why updates matter",
      body:
        "Programmers keep finding logic bugs after a program is shipped, just like your Map 2. Some bugs let malware sneak in, so companies send updates that fix them. In 2017 the WannaCry ransomware hit more than 200,000 computers. A fix had come out two months before, but those computers were not updated.",
      question: "Your tablet says: \"Update ready: fixes a security problem.\" What is the best choice?",
      options: [
        "Ignore it, the tablet works fine",
        "Install it soon (ask an adult if you are not sure)",
        "Turn off updates so it never asks again",
      ],
      answer: 1,
      why: "Security updates close holes that attackers already know about. Updating quickly is one of the easiest ways to stay safe.",
    },
  },
  {
    kind: "code",
    title: "Two Bugs Deep",
    tag: "Debug",
    theme: "mine",
    python: true,
    mission:
      "Deep in the hollow, this program has TWO bugs. First fix the syntax error so it runs. Then watch Nano to find the logic error: a turn hiding in the wrong branch.",
    learn: "Fix syntax errors first, so the program can run. Then find logic errors by watching what the program really does.",
    ...cave([
      "#########",
      "#  R    #",
      "# ##### #",
      "# #  F#R#",
      "# # ### #",
      "#N#   R #",
      "#########",
      " P     L ",
    ]),
    palette: ["F", "L", "R", "M", "while", "ifelse", "fn"],
    conds: ["pathAhead", "pathRight", "rockAhead", "atFlag"],
    par: 7,
    starter:
      "def dig():\n    if path_ahead():\n        forward()\n    else:\n        if rock_ahead():\n            right()\n        else:\n            mine()\n\nwhile not at_flag()\n    dig()",
    solution:
      "def dig():\n    if path_ahead():\n        forward()\n    else:\n        if rock_ahead():\n            mine()\n        else:\n            right()\n\nwhile not at_flag():\n    dig()",
    mustFail: [
      "def dig():\n    if path_ahead():\n        forward()\n    else:\n        if rock_ahead():\n            right()\n        else:\n            mine()\n\nwhile not at_flag():\n    dig()",
    ],
    hints: [
      "Syntax first: run it and read which line the message names. What is missing at the end of that line?",
      "Now it runs, but at the first corner Nano digs at a wall and never turns. Look at the else branches inside dig(): which one turns, and which one digs?",
      "Add : after while not at_flag(). Inside dig() it should be: if rock_ahead(): mine(), else: right().",
    ],
    ai: {
      title: "Which bug was which?",
      body:
        "The missing colon was easy to find: Python stopped and showed a message. The turn in the wrong branch was sneaky: the program ran without any message, but did the wrong thing. Attackers hunt for sneaky bugs like that, which is why programmers test so much.",
      question: "In this level, which bug was the LOGIC error?",
      options: [
        "The missing colon after while not at_flag()",
        "The right() and mine() in the wrong branches",
        "Both were syntax errors",
      ],
      answer: 1,
      why: "The colon was a syntax error: it stopped the program before it ran. The swapped right() and mine() were a logic error: the program ran but Nano did the wrong thing.",
    },
  },
  {
    kind: "code",
    title: "Hollow Escape",
    tag: "Boss",
    theme: "mine",
    python: true,
    mission:
      "Time to escape Hiccup Hollow! Type ONE program by yourself that wins all three tunnels: one with rocks, one with no rocks, and one with the flag hiding behind a bend. Read every error, test every map.",
    learn: "Real programmers write, run, read the errors, test and fix, again and again, until the program works everywhere.",
    ...BOSS_1,
    tests: [BOSS_2, BOSS_3],
    palette: ["F", "L", "R", "M", "while", "ifelse", "fn"],
    conds: ["pathAhead", "pathLeft", "pathRight", "rockAhead", "atFlag"],
    par: 8,
    solution:
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    else:\n        if path_ahead():\n            forward()\n        else:\n            if path_left():\n                left()\n            else:\n                right()",
    mustFail: [
      // forgets the rocks: works in the empty tunnel only
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()",
      // the Twist program: only ever turns left
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        if rock_ahead():\n            mine()\n        else:\n            left()",
    ],
    hints: [
      "Nano must handle three things: rocks, open tunnel, and bends to the left AND to the right. Start with while not at_flag():",
      "Ask about the rock first. If there is no rock, move forward when the path is clear. If not, use path_left() to choose which way to turn.",
      "while not at_flag(): if rock_ahead(): mine(), else: if path_ahead(): forward(), else: if path_left(): left(), else: right().",
    ],
    ai: {
      title: "Backups beat ransomware",
      body:
        "Ransomware locks your files and asks for money to unlock them. Paying is risky: criminals may not unlock anything. The best defence is a backup: a copy of your files kept somewhere else, like a separate drive or a cloud account, made often.",
      question: "Ransomware locks all the photos on a family laptop. What helps the most?",
      options: [
        "A backup of the photos made last week, kept on a separate drive",
        "Paying the attackers quickly",
        "Restarting the laptop many times",
      ],
      answer: 0,
      why: "With a backup you can wipe the laptop and get your photos back. Paying helps criminals and may not work, and restarting does not unlock anything.",
    },
  },
];
