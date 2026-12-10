// Island 60 "Recipe Ridge" (G6, island 2 of 11: Big Bots 3: Functions, Bytes and First Python).
// Topic: Give a skill a number: one block like Climb(3) works for any size
// Strands: PRG, ALG, DES, MTH. Theme: mine. Full brief: docs/botopia-islands.json ("60").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 60.
//   1. Tutorial (blocks, fill-gap): Walk(n) is already defined as 'repeat n [forward]'. Fill the calls Walk(3), right, Walk(5) to reach the flag. (Needs the named-block-with-number engine feature.)
//   2. Practice (blocks, write-program): Define Climb(n) = 'repeat n [jump]', then climb ridges of height 2, 1 and 3 by calling it between turns.
//   3. Twist (blocks, refactor-to-par): A 22-block program has mine-forward chunks of length 2, 4 and 3. Fit an 8-block backpack (parRequired) with Dig(n).
//   4. Debug (blocks, fix-bug): Climb(n) uses 'repeat 3' instead of 'repeat n', so only the 3-high ridge works. Fix the definition, not the calls (checked on 2 maps).
//   5. Boss (blocks, mini-project): Ridge Relay: walk square loops of size 2, 3 and 4 collecting gears, using Square(n) built from Walk(n); the counter shows squares done.
//
// Notes on small changes to the briefs (so the lesson really needs the number block):
//   - Practice: a fourth ridge (height 2) is added after 2, 1 and 3. With only three ridges, plain Repeat
//     blocks tie the par; with four, climb(n) is the only way to reach the par star.
//   - Twist: the 22-block program also has one step in front of the first rock and one step after the
//     last rock (every dug square holds a real rock), so the backpack is 10 blocks, not 8. Plain Repeat
//     blocks need 13, so the backpack still needs dig(n).
import type { LevelDef } from "../levels.ts";

export const ISLAND_60: LevelDef[] = [
  {
    kind: "code",
    title: "Walk Any Tunnel",
    tag: "Tutorial",
    theme: "mine",
    mission:
      "The miners left Nano a recipe block: walk(n). It walks n steps, and you choose n! Call walk(3), turn right, then call walk(5) to reach the flag.",
    learn: "A block with a number (an input) does the same job for any size: walk(3) and walk(5) use one recipe.",
    heights: [
      "........",
      ".1111...",
      "....1...",
      "....1...",
      "....1...",
      "....1...",
      "....1...",
      "........",
      ".112....",
      "........",
    ],
    objects: [
      "........",
      ".E......",
      "........",
      "........",
      "........",
      "........",
      "....F...",
      "........",
      ".P.L....",
      "........",
    ],
    palette: ["F", "L", "R", "rep", "fn"],
    par: 5,
    starter: "def walk(n):\n    for i in range(n):\n        forward()",
    solution: "def walk(n):\n    for i in range(n):\n        forward()\n\nwalk(3)\nright()\nwalk(5)",
    hints: [
      "Count the steps: how far to the corner, and how far from the corner to the flag?",
      "The first tunnel is 3 steps and the second is 5. Put the number inside the brackets: walk(3).",
      "Under the recipe, add: walk(3), Turn right, walk(5).",
    ],
    ai: {
      title: "A recipe with a number",
      body:
        "A pancake recipe can say: use 1 egg for each person. The steps stay the same, only the number changes. Code works the same way: walk(n) is one recipe, and n says how big the job is.",
      question: "Why is walk(n) better than two blocks called walk_three and walk_five?",
      options: [
        "It makes Nano walk faster",
        "One recipe works for any number of steps",
        "It uses more blocks, so it looks harder",
      ],
      answer: 1,
      why: "With an input, you write the steps once and choose the size each time you call it.",
    },
  },
  {
    kind: "code",
    title: "Four Ridges Up",
    tag: "Practice",
    theme: "mine",
    mission:
      "Four rocky ridges lead up to the peak: 2 steps high, then 1, then 3, then 2. Make your own block climb(n) that jumps n times, then use it after each turn.",
    learn: "You can make your own block with an input: def climb(n) uses n inside, so climb(1) and climb(3) both work.",
    heights: [
      ".........",
      ".123.....",
      "...4567..",
      "......8..",
      "......9..",
      ".........",
      ".112.....",
      ".........",
    ],
    objects: [
      ".........",
      ".E.......",
      ".........",
      ".........",
      "......F..",
      ".........",
      ".P.L.....",
      ".........",
    ],
    palette: ["F", "L", "R", "J", "rep", "fn"],
    par: 9,
    solution:
      "def climb(n):\n    for i in range(n):\n        jump()\n\nclimb(2)\nright()\nclimb(1)\nleft()\nclimb(3)\nright()\nclimb(2)",
    hints: [
      "Each ridge is just some jumps in a row. Only the number of jumps changes.",
      "Make a block climb with an input n. Inside it, put a Repeat n with Jump forward.",
      "climb(n) = Repeat n: Jump. Then: climb(2), Turn right, climb(1), Turn left, climb(3), Turn right, climb(2).",
    ],
    ai: {
      title: "Libraries: shelves of ready blocks",
      body:
        "Programmers share useful functions in collections called libraries. Python comes with many, like math and random. AI apps are built on big libraries too, so nobody has to write everything from zero.",
      question: "What is a code library?",
      options: [
        "A room full of paper books about coding",
        "A collection of ready functions that programs can use",
        "A program that only runs on Sundays",
      ],
      answer: 1,
      why: "A library is a shelf of tested functions. You call them by name, just like climb(3).",
    },
  },
  {
    kind: "code",
    title: "Backpack Tunnels",
    tag: "Twist",
    theme: "mine",
    night: true,
    mission:
      "This 22-block program digs through the rocks, but Nano's backpack only holds 10 blocks! Make dig(n) and shrink the program until it fits.",
    learn: "When the same chunk repeats with different sizes, one block with an input replaces them all.",
    heights: [
      "..........",
      ".1111.....",
      "....1.....",
      "....1.....",
      "....1.....",
      "....11111.",
      "..........",
      ".112......",
      "..........",
    ],
    objects: [
      "..........",
      ".E.RR.....",
      "....R.....",
      "....R.....",
      "....R.....",
      "....RRRRF.",
      "..........",
      ".P.L......",
      "..........",
    ],
    palette: ["F", "L", "R", "M", "rep", "fn"],
    par: 10,
    parRequired: true,
    starter:
      "forward()\nmine()\nforward()\nmine()\nforward()\nright()\nmine()\nforward()\nmine()\nforward()\nmine()\nforward()\nmine()\nforward()\nleft()\nmine()\nforward()\nmine()\nforward()\nmine()\nforward()\nforward()",
    solution:
      "def dig(n):\n    for i in range(n):\n        mine()\n        forward()\n\nforward()\ndig(2)\nright()\ndig(4)\nleft()\ndig(3)\nforward()",
    mustFail: [
      // Mine at every step: Mine with no rock ahead stops the run
      "def dig(n):\n    for i in range(n):\n        mine()\n        forward()\n\nmine()\nforward()\ndig(2)\nright()\ndig(4)\nleft()\ndig(3)\nmine()\nforward()",
      "forward()\nmine()\nforward()\nmine()\nforward()\nright()\nmine()\nforward()\nmine()\nforward()\nmine()\nforward()\nmine()\nforward()\nleft()\nmine()\nforward()\nmine()\nforward()\nmine()\nforward()\nforward()",
      "forward()\nfor i in range(2):\n    mine()\n    forward()\nright()\nfor i in range(4):\n    mine()\n    forward()\nleft()\nfor i in range(3):\n    mine()\n    forward()\nforward()",
    ],
    hints: [
      "Look for the pair that comes back again and again. How many times in each tunnel?",
      "Mine + Move forward happens 2 times, then 4, then 3. Three Repeat loops still need 13 blocks, so make one block with an input.",
      "dig(n) = Repeat n: Mine, Move forward. Then: forward, dig(2), Turn right, dig(4), Turn left, dig(3), forward.",
    ],
    ai: {
      title: "Open-source code",
      body:
        "Open-source code is shared so anyone can read it, use it and improve it. Python itself is open source. Many people around the world fix and improve the same code together.",
      question: "What makes code open source?",
      options: [
        "It is secret and only the company can see it",
        "Anyone can read it, use it and help improve it",
        "It only works when the computer is open",
      ],
      answer: 1,
      why: "Open source means the code is shared openly, usually with a license that says how you may use it.",
    },
  },
  {
    kind: "code",
    title: "Stuck at Three",
    tag: "Debug",
    theme: "mine",
    mission:
      "The climb(n) recipe has a bug: it works on the 3-high ridge, then Nano jumps too far. Fix the recipe, not the calls. It must work on both ridges!",
    learn: "If a block ignores its input, every call does the same thing. Use n inside the block, not a fixed number.",
    heights: [
      "........",
      ".1234...",
      "....5...",
      "....67..",
      "........",
      ".112....",
      "........",
    ],
    objects: [
      "........",
      ".E......",
      "........",
      ".....F..",
      "........",
      ".P.L....",
      "........",
    ],
    tests: [
      {
        heights: [
          "........",
          ".....1..",
          ".....2..",
          ".....3..",
          "...654..",
          "...7....",
          "........",
        ],
        objects: [
          "........",
          ".....S..",
          "........",
          "........",
          "....G...",
          "...F....",
          "........",
        ],
      },
    ],
    palette: ["F", "L", "R", "J", "rep", "fn"],
    par: 7,
    starter: "def climb(n):\n    for i in range(3):\n        jump()\n\nclimb(3)\nright()\nclimb(2)\nleft()\nclimb(1)",
    solution: "def climb(n):\n    for i in range(n):\n        jump()\n\nclimb(3)\nright()\nclimb(2)\nleft()\nclimb(1)",
    hints: [
      "Press Run and watch: climb(3) is fine. What goes wrong on climb(2)?",
      "climb(2) still jumps 3 times. Look at the Repeat inside the recipe: which number does it use?",
      "Inside climb, change Repeat 3 to Repeat n, so it jumps as many times as the call asks.",
    ],
    ai: {
      title: "One bug, many programs",
      body:
        "In 2021, people found a serious bug in Log4j, a free library that keeps logs. Millions of programs used it. Its helpers fixed the library once, and then every program could get the fix just by updating to the new version.",
      question: "A shared library has a bug. Where is the best place to fix it?",
      options: [
        "In the library itself, so every program gets the fix",
        "Change every program that calls it, one by one",
        "Nowhere, bugs fix themselves",
      ],
      answer: 0,
      why: "Fix it once in the library and every program that updates gets the fix, just like fixing climb(n) fixes every call.",
    },
  },
  {
    kind: "code",
    title: "Ridge Relay",
    tag: "Boss",
    theme: "mine",
    mission:
      "Relay race! Walk around three rock ridges: a square of size 2, then 3, then 4. Grab each gear, count every square you finish, and run to the flag. The counter must say 3.",
    learn: "A block can call another block: square(n) calls walk(n), so the number goes along inside.",
    heights: [
      "..................",
      ".11111111111111111",
      ".131.1331.13331...",
      ".111.1331.13331...",
      ".....1111.13331...",
      "..........11111...",
      "..................",
      ".112..............",
      "..................",
    ],
    objects: [
      "..................",
      ".E..............F.",
      "..................",
      ".G................",
      ".....G............",
      "..........G.......",
      "..................",
      ".P.L..............",
      "..................",
    ],
    palette: ["F", "L", "R", "rep", "fn", "count"],
    counterGoal: 3,
    par: 12,
    solution:
      "def walk(n):\n    for i in range(n):\n        forward()\n\ndef square(n):\n    for i in range(4):\n        walk(n)\n        right()\n    counter += 1\n\nsquare(2)\nwalk(4)\nsquare(3)\nwalk(5)\nsquare(4)\nwalk(6)",
    mustFail: [
      "def walk(n):\n    for i in range(n):\n        forward()\n\ndef square(n):\n    for i in range(4):\n        walk(n)\n        right()\n\nsquare(2)\nwalk(4)\nsquare(3)\nwalk(5)\nsquare(4)\nwalk(6)",
      "def walk(n):\n    for i in range(n):\n        forward()\n    counter += 1\n\ndef square(n):\n    for i in range(4):\n        walk(n)\n        right()\n\nsquare(2)\nwalk(4)\nsquare(3)\nwalk(5)\nsquare(4)\nwalk(6)",
    ],
    hints: [
      "Every square is 4 times: walk one side, then turn right. Only the side length changes.",
      "Make walk(n) first. Then make square(n): Repeat 4 with walk(n) and Turn right, and add 1 to the counter after the Repeat.",
      "square(2), walk(4), square(3), walk(5), square(4), walk(6). Put counter += 1 in square, not in walk.",
    ],
    ai: {
      title: "Give credit to the authors",
      body:
        "Open-source code is a gift from real people. Most licenses ask you to keep the authors' names and the license with the code. Saying who made it is fair, just like naming the chef of a recipe.",
      question: "You use a free walk() block that Mia shared online. What should you do?",
      options: [
        "Say you wrote it yourself",
        "Keep Mia's name and say thank you",
        "Delete her name so the code looks clean",
      ],
      answer: 1,
      why: "Giving credit is honest and often required by the license. It also helps others find the author.",
    },
  },
];
