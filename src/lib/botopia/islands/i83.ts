// Island 83 "Sibling Studio" (G8, island 9 of 11: Python World 2: Functions, Lists, Text and Data).
// Topic: Breather island: no new idea. Build, share and remix levels, and work with a partner robot
// Strands: DES, PRG, IMP. Theme: meadow. Full brief: docs/botopia-islands.json ("83").
//   1. Tutorial (py2, write-program): Creator-style: write a Python program that solves a map you then 'publish' to the family hub (checked: it wins, uses a loop and a helper).
//   2. Practice (team, mini-project): Two robots share a one-lane bridge: whoever reaches it first crosses while the other waits (a first look at taking turns with shared things).
//   3. Twist (py2, refactor-to-par): An old G4 block solution is shown; rewrite it in Python in 6 lines or fewer (parRequired).
//   4. Debug (py2, fix-bug): A sibling's program has one bug; fix it, then choose the kindest helpful review comment on the AI card.
//   5. Boss (py2, mini-project): Any program that collects all gears on the studio map wins; stars for using a list and a helper.
//
// Adaptations:
// - Practice: island levels cannot run the Team Island engine (two programs, wait( ), collisions), so it is
//   a py2 swarm: Nano and Bolt run the SAME program, each with its own data (me, mine, theirs, bridge).
//   py2 has no wait( ), but every print( ) takes one step of time, so the robot that gives way waits by
//   printing "wait" once per step. The printed lines are checked, so the turn-taking rule is what wins.
// - Boss: the engine has no custom stars, so the open check makes "a list and a helper" the showcase rule
//   (check.uses ["list", "def"]); any route that collects every gear and uses them wins.
import type { LevelDef } from "../levels.ts";
import { grid, trail } from "./trail.ts";

// Tutorial: a growing staircase (2, 3, 4) with a gear on every landing
const STAIRS = trail({ moves: "E2 S2 E3 S3 E4 S4", marks: { 4: "G", 10: "G", 17: "G" } });

// Practice: one-lane bridge over the river (column 5, rows 6-8). Nano comes from the north, Bolt
// from the south. Bolt is 4 steps from the bridge, Nano 5, so Bolt crosses first.
const BRIDGE_HEIGHTS = [
  "...........",
  ".111111111.",
  ".111111111.",
  ".111111111.",
  ".111111111.",
  ".111111111.",
  ".....1.....",
  ".....1.....",
  ".....1.....",
  ".111111111.",
  ".111111111.",
  ".111111111.",
  ".111111111.",
  ".111111111.",
  "...........",
  ".11........",
];
const bridgeObjects = (nano: boolean) => [
  "...........",
  nano ? ".T...S...T." : ".T.......T.",
  "...f.....f.",
  ".T.......T.",
  "........f..",
  nano ? "..........." : "..F........",
  "...........",
  "...........",
  "...........",
  nano ? "........F.." : "...........",
  ".f.......f.",
  ".T.....T...",
  nano ? "...f......." : "...f.N.....",
  ".T.......T.",
  "...........",
  ".P.........",
];

const GO = "def go(n):\n    for i in range(n):\n        forward()";
const DRIVE = "go(mine + bridge)\nleft()\ngo(3)";

// Twist: four identical steps down the hill, each with a gear on the landing
const STEPS = trail({ moves: "E3 S1 E3 S1 E3 S1 E3 S1", marks: { 4: "G", 8: "G", 12: "G" } });
const OLD_STEP = "for i in range(3):\n    forward()\nright()\nforward()\nleft()";

// Debug: Pip's "Snail Shell" maps, always turning right; legs come from the map's data
const snail = (moves: string) => {
  const legs = moves.split(" ").map((m) => Number(m.slice(1)));
  return trail({ moves, vars: { legs } });
};
const SNAIL = [snail("E3 S2 W4 N1"), snail("E2 S2 W4 N4 E6"), snail("E5 S3 W2 N1")];
const WALK = "def walk(n):\n    for i in range(n):\n        forward()";

// Boss: the studio floor, two walls and four gears
const STUDIO = grid(["S..G...", ".#####.", ".G...G.", ".#####.", "G..F..."], "E");

export const ISLAND_83: LevelDef[] = [
  {
    kind: "code",
    title: "Publish to the Hub",
    tag: "Tutorial",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["param"],
    mission:
      "Welcome to Sibling Studio! You built this staircase level for your little sister Pip. Before it can go on the family hub, prove it can be beaten: write a solution that grabs every gear and ends on the flag, using a for loop and your own helper function.",
    learn: "A helper with a parameter, like walk(n), does a job of any size. A loop that changes n each time turns a growing pattern into a few lines.",
    ...STAIRS,
    palette: ["F", "L", "R", "rep", "fn"],
    par: 8,
    check: { reach: true, uses: ["for", "def"] },
    solution: "def walk(n):\n    for i in range(n):\n        forward()\n\nfor n in range(2, 5):\n    walk(n)\n    right()\n    walk(n)\n    left()",
    mustFail: [
      "forward()\nforward()\nright()\nforward()\nforward()\nleft()\nforward()\nforward()\nforward()\nright()\nforward()\nforward()\nforward()\nleft()\nforward()\nforward()\nforward()\nforward()\nright()\nforward()\nforward()\nforward()\nforward()",
      "for n in range(2, 5):\n    for i in range(n):\n        forward()\n    right()\n    for i in range(n):\n        forward()\n    left()",
    ],
    hints: [
      "Look at the stairs: each step is a walk east, then a walk south. How long is each step?",
      "The steps are 2, then 3, then 4 long. Write def walk(n): with a for loop inside, and let n grow with for n in range(2, 5):",
      "Inside for n in range(2, 5): call walk(n), right(), walk(n), left(). Put def walk(n): with for i in range(n): forward() above it.",
    ],
    ai: {
      title: "Share levels, not secrets",
      body:
        "When you publish a level, other people see its name and your creator name. Good creators share the fun part and keep personal details, like a home address, school or phone number, private.",
      question: "You publish a level for your family hub. Which name is the safest to use?",
      options: ["Pip at 12 Rose Street", "Staircase of Gears", "Call Pip on 081 234 5678"],
      answer: 1,
      why: "A fun name tells players about the level and gives away nothing private. Addresses and phone numbers should never go in a shared level.",
    },
  },
  {
    kind: "code",
    title: "One Lane Bridge",
    tag: "Practice",
    theme: "meadow",
    python: true,
    py2: true,
    swarm: true,
    py2Tags: ["var", "logic"],
    mission:
      "Nano and its partner robot Bolt both need to cross the river, but the bridge has room for only one robot. Both robots run YOUR program, each with its own data. The robot nearer the bridge goes first. The other waits until the bridge is clear. There is no wait button here: each print(\"wait\") takes one step of time.",
    learn: "When two workers share one thing, they need a fair rule for taking turns: the first to arrive goes first, and the other waits until it is free.",
    heights: BRIDGE_HEIGHTS,
    objects: bridgeObjects(true),
    vars: { me: "Nano", mine: 5, theirs: 4, bridge: 3 },
    out: ["wait", "wait", "wait", "wait", "wait", "wait", "wait"],
    tests: [
      {
        heights: BRIDGE_HEIGHTS,
        objects: bridgeObjects(false),
        vars: { me: "Bolt", mine: 4, theirs: 5, bridge: 3 },
        out: ["Bolt goes first"],
      },
    ],
    palette: ["F", "L", "R", "rep", "ifelse", "fn"],
    par: 11,
    solution: `${GO}\n\nif mine < theirs:\n    print(me, "goes first")\nelse:\n    for i in range(theirs + bridge):\n        print("wait")\n${DRIVE}`,
    mustFail: [
      `${GO}\n\nprint(me, "goes first")\n${DRIVE}`,
      `${GO}\n\nif me == "Nano":\n    print(me, "goes first")\nelse:\n    for i in range(theirs + bridge):\n        print("wait")\n${DRIVE}`,
      `${GO}\n\nif mine < theirs:\n    print(me, "goes first")\nelse:\n    for i in range(theirs):\n        print("wait")\n${DRIVE}`,
    ],
    hints: [
      "Each robot knows mine (its steps to the bridge), theirs (the other robot's steps) and bridge (how long the bridge is). Who gets there first?",
      "If mine < theirs, print(me, \"goes first\"). Otherwise wait: the other robot needs theirs steps to reach the bridge and bridge more steps to cross it.",
      "else: for i in range(theirs + bridge): print(\"wait\"). Then every robot drives: go(mine + bridge), left(), go(3).",
    ],
    ai: {
      title: "Robots that take turns",
      body:
        "Warehouse robots and self-driving cars share aisles, lanes and crossings. They follow clear rules for who goes first, decided by people before the robots ever start, so nobody crashes and nobody waits forever.",
      question: "Two robots reach a one-lane bridge. Which rule is fair and safe?",
      options: ["The bigger robot always pushes ahead", "The first to arrive goes first, the other waits", "Both go at once and hope for the best"],
      answer: 1,
      why: "First come, first served is simple, fair and easy to check. Pushing ahead is unfair, and going together causes crashes.",
    },
  },
  {
    kind: "code",
    title: "Remix the Old Code",
    tag: "Twist",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["algo"],
    mission:
      "In Grade 4 you solved these steps with blocks. Here is that old program, written out in Python: 20 lines! Nano's new backpack holds only 6 lines. Remix it so it does the same walk in 6 lines or fewer.",
    learn: "Refactoring means making code shorter and clearer without changing what it does. A loop inside a loop can replace a pattern that repeats.",
    ...STEPS,
    palette: ["F", "L", "R", "rep", "fn"],
    par: 6,
    parRequired: true,
    starter: [OLD_STEP, OLD_STEP, OLD_STEP, OLD_STEP].join("\n"),
    solution: "for i in range(4):\n    for j in range(3):\n        forward()\n    right()\n    forward()\n    left()",
    mustFail: [
      [OLD_STEP, OLD_STEP, OLD_STEP, OLD_STEP].join("\n"),
      `def stair():\n    for j in range(3):\n        forward()\n    right()\n    forward()\n    left()\n\nfor i in range(4):\n    stair()`,
    ],
    hints: [
      "Run the old program and watch: the same 5 lines happen again and again. How many times?",
      "The 5-line step repeats 4 times. Put it inside for i in range(4): and indent it. A helper def would cost extra lines here.",
      "for i in range(4): then, indented, for j in range(3): forward(), then right(), forward(), left().",
    ],
    ai: {
      title: "Give credit when you remix",
      body:
        "Remixing is how many creators learn. On Scratch, a remixed project automatically links back to the original and thanks its creator. AI tools that learn from other people's work raise the same question: who should get the credit?",
      question: "Your remix is based on your cousin's old level. What should you do when you share it?",
      options: ["Say you made it all yourself", "Credit your cousin: \"Remix of Hill Steps by Sam\"", "Hide the old level so nobody sees it"],
      answer: 1,
      why: "Saying where an idea came from is honest and kind. It also helps others find the original.",
    },
  },
  {
    kind: "code",
    title: "Pip's Snail Shell",
    tag: "Debug",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["list", "param"],
    mission:
      "Pip made a Snail Shell level: Nano walks each leg in the list legs, then turns right. Her program works on paper, but Nano always stops short of the flag. Find her one bug and fix it, then help her with a kind review.",
    learn: "range(len(legs)) gives every position in a list, from 0 up to the last one. A kind review names the exact line and suggests a fix.",
    ...SNAIL[0],
    tests: SNAIL.slice(1),
    palette: ["F", "L", "R", "rep", "fn"],
    par: 6,
    starter: `${WALK}\n\nfor i in range(len(legs) - 1):\n    walk(legs[i])\n    right()`,
    solution: `${WALK}\n\nfor i in range(len(legs)):\n    walk(legs[i])\n    right()`,
    mustFail: [
      `${WALK}\n\nfor i in range(len(legs) - 1):\n    walk(legs[i])\n    right()`,
      `${WALK}\n\nwalk(3)\nright()\nwalk(2)\nright()\nwalk(4)\nright()\nwalk(1)`,
    ],
    hints: [
      "Watch where Nano stops. Which leg of the shell does it never walk?",
      "The loop runs once for each number in range(len(legs) - 1). For a list of 4 legs, that is only 0, 1 and 2.",
      "Change the loop line to for i in range(len(legs)): so the last leg is walked too.",
    ],
    ai: {
      title: "Kind, helpful reviews",
      body:
        "Programmers check each other's code in code reviews. A good review is kind and specific: it says what works, points to the exact line, and suggests a fix. AI tools can also suggest review comments, but a person should read them first.",
      question: "Which review comment for Pip is the kindest AND the most helpful?",
      options: [
        "This is wrong. Do it again.",
        "Nice helper! Line 5 uses range(len(legs) - 1), so the last leg is skipped. Try range(len(legs)).",
        "Looks great, no problems!",
      ],
      answer: 1,
      why: "It praises what works, names the exact line, explains why it fails and suggests a fix. \"Looks great\" is kind, but it doesn't help Pip find the bug.",
    },
  },
  {
    kind: "code",
    title: "Studio Showcase",
    tag: "Boss",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["list", "param"],
    mission:
      "Boss! The Studio Showcase is on. Plan your own route through the studio: collect all 4 gears, then finish on the flag. Any route wins, as long as you show off a list and your own helper function, so your sister can read and remix it.",
    learn: "A plan stored as data (a list of legs and turns) plus one helper that does each leg makes a program that is short and easy to change.",
    ...STUDIO,
    palette: ["F", "L", "R", "rep", "ifelse", "fn"],
    par: 11,
    check: { reach: true, uses: ["list", "def"] },
    solution:
      'def walk(n):\n    for i in range(n):\n        forward()\n\nlegs = [6, 2, 6, 2, 3]\nturns = ["right", "right", "left", "left", "stop"]\nfor i in range(len(legs)):\n    walk(legs[i])\n    if turns[i] == "right":\n        right()\n    elif turns[i] == "left":\n        left()',
    mustFail: [
      "for i in range(6):\n    forward()\nright()\nforward()\nforward()\nright()\nfor i in range(6):\n    forward()\nleft()\nforward()\nforward()\nleft()\nfor i in range(3):\n    forward()",
      "def walk(n):\n    for i in range(n):\n        forward()\n\nlegs = [4, 3]\nright()\nwalk(legs[0])\nleft()\nwalk(legs[1])",
    ],
    hints: [
      "Draw your route first. A snake works well: along the top, down the right side, back along the middle, down the left side.",
      "Write the snake as data: legs = [6, 2, 6, 2, 3] and a list of turns. A helper walk(n) does each leg.",
      "for i in range(len(legs)): walk(legs[i]), then turn right if turns[i] == \"right\", or left if it is \"left\".",
    ],
    ai: {
      title: "A good teammate checks the code",
      body:
        "AI coding helpers can write code in seconds, but they make mistakes too. Good teammates read, test and understand code before they share it, whether a friend, an AI or they themselves wrote it.",
      question: "An AI helper suggests code for your showcase. What should you do before you publish?",
      options: ["Publish it straight away", "Read it, run it and make sure you understand it", "Never use any help at all"],
      answer: 1,
      why: "Help is fine, but you are responsible for what you share. Reading and testing catches mistakes before your sister finds them.",
    },
  },
];
