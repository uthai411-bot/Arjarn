// Island 32 "Marble Maze" (G2, island 4 of 8: Little Bots 2: Loops and Patterns).
// Topic: Review: repeat, patterns, shortcuts and G1 actions mixed together
// Strands: PRG, DBG, DAT, SEC. Theme: maze. Full brief: docs/botopia-islands.json ("32").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 32.
//   1. Tutorial (NEW_KIND:predict, predict-output): Tap mode: repeat 2 [F F R] on a marble maze. Tap where Nano stops, then watch with Step.
//   2. Practice (blocks, parsons): Shuffled F, rep, J and M pieces for a rocky stair maze; assemble the looped program.
//   3. Twist (sort, write-program): Picture sort lab: marbles go into baskets by colour, then the rule must change to size (revisits Basket Barn).
//   4. Debug (blocks, fix-bug): The loop body is missing its J, so Nano stops at the first step. Add J inside the loop.
//   5. Boss (blocks, write-program): A maze with rock stairs, a corner and 3 gears. Use loops to meet the par star.
//
// Adaptations (the engine has no Parsons or two-stage sort mode):
//   - Practice: the "shuffled pieces" are the starter program, with the right blocks in the wrong order.
//     The child drags them into the looped order.
//   - Twist: the starter is the old colour rule (sorted by colour, like Basket Barn). The new job is
//     sorting by size, so the child must change the rule from colour to size.
import type { LevelDef } from "../levels.ts";

export const ISLAND_32: LevelDef[] = [
  {
    kind: "predict",
    little: true,
    title: "Marble Run Guess",
    tag: "Tutorial",
    theme: "maze",
    mission: "Read the blocks. Repeat 2 times: go, go, turn right. Tap where Nano stops. Then tap Step to watch!",
    learn: "A loop runs all its blocks, then starts again.",
    view: "blocks",
    program: "for i in range(2):\n    forward()\n    forward()\n    right()",
    ask: "end_tile",
    choices: ["3,3", "3,1", "4,3"],
    heights: [
      ".......",
      ".11111.",
      ".11111.",
      ".11111.",
      ".11111.",
      ".11111.",
      ".......",
    ],
    objects: [
      ".......",
      ".E..H..",
      ".HH.H..",
      ".P...H.",
      ".HHH.H.",
      ".....F.",
      ".......",
    ],
    hints: [
      "Put your finger on Nano. Move it one block at a time.",
      "Round 1: go, go, turn right. Now Nano faces a new way.",
      "Round 2: go 2 more tiles that new way, then turn. Nano stops there.",
    ],
    ai: {
      title: "Three random words",
      body: "A strong password can be three random words, like marble-cloud-taco. It is easy for you to remember and hard to guess.",
      question: "Which password is stronger?",
      options: ["🎲 marble-cloud-taco", "🔢 1234"],
      answer: 0,
      why: "1234 is the first thing a bad guesser tries. Three random words are much harder to guess.",
    },
  },
  {
    kind: "code",
    little: true,
    title: "Rocky Stairs",
    tag: "Practice",
    theme: "mine",
    mission: "Oh no, the blocks got mixed up! Each stair has a rock. Put the blocks back in the right order.",
    learn: "Order matters inside a loop too: mine, then jump, then go.",
    heights: [
      ".........",
      ".1111111.",
      ".1223344.",
      ".1111111.",
      ".........",
    ],
    objects: [
      ".........",
      ".HH.HH.H.",
      ".ER.R.RF.",
      ".P.HH.HH.",
      ".........",
    ],
    palette: ["F", "J", "M", "rep"],
    par: 4,
    starter: "forward()\nfor i in range(3):\n    jump()\n    mine()",
    solution: "for i in range(3):\n    mine()\n    jump()\n    forward()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "for i in range(3):\n    mine()\n    jump()\n    jump()",
      // Mine at every step: Mine with no rock ahead stops the run
      "for i in range(3):\n    mine()\n    jump()\n    mine()\n    forward()",
    ],
    hints: [
      "Look at one stair. What is in Nano's way first?",
      "First mine the rock. Then jump up. Then go one tile.",
      "Repeat 3 dots: Mine, Jump, Forward inside it.",
    ],
    ai: {
      title: "Keep it secret",
      body: "Your password is like the key to your house. Only you and your grown-up should know it.",
      question: "Who can know your password?",
      options: ["🏠 My grown-up", "🧒 My friends", "🌍 Everyone"],
      answer: 0,
      why: "Even good friends should not know it. Only you and your grown-up keep it.",
    },
  },
  {
    kind: "sort",
    little: true,
    title: "Marble Baskets",
    tag: "Twist",
    theme: "farm",
    mission: "Nano sorts the marbles by colour. But now we need big and small! Change the rule to size.",
    learn: "The same things can be sorted in a new way. Just change the rule.",
    heights: ["1111", "1111"],
    objects: ["P...", "...."],
    features: [
      { id: "red", label: "🔴 red", unit: "", step: 1, min: 0, max: 1 },
      { id: "big", label: "🐘 big", unit: "", step: 1, min: 0, max: 1 },
    ],
    baskets: [
      { id: "bigb", label: "Big basket", emoji: "🐘" },
      { id: "smallb", label: "Small basket", emoji: "🐭" },
    ],
    items: [
      { name: "big red marble", emoji: "🔴", f: { red: 1, big: 1 }, truth: "bigb" },
      { name: "small red marble", emoji: "🔴", f: { red: 1, big: 0 }, truth: "smallb" },
      { name: "big blue marble", emoji: "🔵", f: { red: 0, big: 1 }, truth: "bigb" },
      { name: "small blue marble", emoji: "🔵", f: { red: 0, big: 0 }, truth: "smallb" },
      { name: "big red marble", emoji: "🔴", f: { red: 1, big: 1 }, truth: "bigb" },
      { name: "small red marble", emoji: "🔴", f: { red: 1, big: 0 }, truth: "smallb" },
      { name: "big blue marble", emoji: "🔵", f: { red: 0, big: 1 }, truth: "bigb" },
      { name: "small blue marble", emoji: "🔵", f: { red: 0, big: 0 }, truth: "smallb" },
    ],
    target: 1,
    maxRules: 1,
    starter: { rules: [{ feat: "red", op: ">", val: 0, basket: "bigb" }], otherwise: "smallb" },
    solution: { rules: [{ feat: "big", op: ">", val: 0, basket: "bigb" }], otherwise: "smallb" },
    hints: [
      "Some red marbles are small. Colour is not the job now.",
      "Make the rule look at 🐘 big, not at 🔴 red.",
      "Make the rule: if big, Big basket. Else, Small basket.",
    ],
    ai: {
      title: "Not your pet's name",
      body: "Do not use your name or your pet's name as a password. Other people may know them and guess.",
      question: "Is your pet's name a good password?",
      options: ["👍 Yes", "👎 No"],
      answer: 1,
      why: "Friends and strangers can find out your pet's name. Random words are much harder to guess.",
    },
  },
  {
    kind: "code",
    little: true,
    title: "Missing Jump",
    tag: "Debug",
    theme: "maze",
    mission: "Nano bumps into the very first step! One block is missing from the loop. Find it and add it.",
    learn: "If a loop forgets a block, it forgets it every time round.",
    heights: [
      "......",
      ".4431.",
      "...31.",
      ".1221.",
      "......",
    ],
    objects: [
      "......",
      ".F..P.",
      "....L.",
      ".E....",
      "......",
    ],
    palette: ["F", "L", "J", "rep"],
    par: 4,
    starter: "for i in range(3):\n    forward()\n    left()",
    solution: "for i in range(3):\n    jump()\n    forward()\n    left()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "for i in range(3):\n    jump()\n    jump()\n    left()",
    ],
    hints: [
      "Tap Step. Where does Nano stop?",
      "The first tile is one block higher. Forward can't climb.",
      "Put Jump at the top of the loop, before Forward.",
    ],
    ai: {
      title: "Longer is stronger",
      body: "Each new random word makes a password much harder to guess. Adding a word helps, like adding Jump helped Nano.",
      question: "Which is harder to guess?",
      options: ["🐱 cat", "🌙 cat-moon-sock"],
      answer: 1,
      why: "cat-moon-sock has three random words, so a guesser needs many, many more tries.",
    },
  },
  {
    kind: "code",
    little: true,
    title: "Marble Maze Boss",
    tag: "Boss",
    theme: "maze",
    mission: "Climb the rock stairs, turn the corner and roll down. Grab all 3 gears! Use loops for the star.",
    learn: "Loops, mine, jump and turns work together in one program.",
    heights: [
      "........",
      ".122331.",
      ".11113..",
      ".11112..",
      ".11112..",
      ".11111..",
      "........",
    ],
    objects: [
      "........",
      ".ERGRG..",
      ".HHH....",
      ".P.H.G..",
      ".HH.H...",
      "...f.F..",
      "........",
    ],
    palette: ["F", "R", "L", "J", "M", "rep"],
    par: 7,
    solution: "for i in range(2):\n    mine()\n    jump()\n    forward()\nright()\nfor i in range(4):\n    forward()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "for i in range(2):\n    mine()\n    jump()\n    jump()\nright()\nfor i in range(4):\n    jump()",
      // Mine at every step: Mine with no rock ahead stops the run
      "for i in range(2):\n    mine()\n    jump()\n    mine()\n    forward()\nright()\nfor i in range(4):\n    mine()\n    forward()",
    ],
    hints: [
      "Split the trip in two: the stairs, then the road down.",
      "Stairs: Repeat 2 of Mine, Jump, Forward. Then turn right.",
      "Last part: Repeat 4 dots with one Forward inside.",
    ],
    ai: {
      title: "Ask a grown-up",
      body: "Sometimes a message in a game asks for your password. Never type it. Tell your grown-up right away.",
      question: "A game chat asks for your password. What do you do?",
      options: ["🧑 Tell grown-up", "⌨️ Type it"],
      answer: 0,
      why: "Real helpers never ask for your password. Do not type it. Tell your grown-up.",
    },
  },
];
