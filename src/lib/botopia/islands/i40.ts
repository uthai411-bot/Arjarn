// Island 40 "Puzzle Pier" (G3, island 4 of 8: Little Bots 3: Tricks, Sensors and Signals).
// Topic: Review: tricks, if-sensor, until loops and binary mixed together
// Strands: PRG, DBG, SEC. Theme: harbor. Full brief: docs/botopia-islands.json ("40").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 40.
//   1. Tutorial (NEW_KIND:predict, predict-output): Tap mode: until [if rock_ahead [M]; F] runs on a pier with 2 rocks. Tap the tile where the second rock gets mined.
//   2. Practice (blocks, parsons): Assemble the shuffled pieces of a My Move + until + if program for a rocky pier.
//   3. Twist (blocks, write-program): Copycat Docks returns with rocks in random places: the swarm program now needs an if.
//   4. Debug (blocks, fix-bug): The My Move call sits outside the loop, so Nano stops early. Move it inside the until.
//   5. Boss (blocks, write-program): A pier with rocks, a stair and 3 gears on 3 test maps. One program using fn, if and until.
import type { LevelDef } from "../levels.ts";

// My Move for the whole island: "if a rock is ahead, mine it; then step".
const MY_MOVE_F = "def my_move():\n    if rock_ahead():\n        mine()\n    forward()\n\n";
const MY_MOVE_J = "def my_move():\n    if rock_ahead():\n        mine()\n    jump()\n\n";

// Mining an empty tile stops the run ("nodig"), so "mine, then step" with no If loses. The code
// levels also use an open check so the If (and My Move / until where the brief asks) must really be
// in the program; the mustFail lists hold the no-If shortcuts.

// Twist: three docks side by side in one harbor. Every robot sees all the rocks, but each one
// walks only its own dock (water between the docks), and the rocks sit in different places.
const DOCKS_H = ["..........", "1111111111", "..........", "1111111111", "..........", "1111111111", "11........"];
const ROCKS_A = "...R..R...";
const ROCKS_B = ".....R....";
const ROCKS_C = ".R..R...R.";

// Boss: a short flat dock east (rocks in different places: My Move with an If), a turn, then a pier
// where every tile is a step up or down to the lighthouse. Jump only moves up one step or down (on
// flat ground it hops in place), so the pier has no flat tiles and "until flag: Jump" climbs it,
// while a Jump-only My Move hops in place on the dock.
const BOSS_A_H = [".......", "11111..", "....2..", "....3..", "....4..", "....5..", "11....."];
const BOSS_B_H = [".......", "11111..", "....2..", "....3..", "....2..", "....3..", "....4..", "11....."];
const BOSS_C_H = [".......", "11111..", "....2..", "....3..", "11....."];

export const ISLAND_40: LevelDef[] = [
  // The brief asks for until + "tap where the second rock is mined". A predict level can only ask
  // where Nano STOPS, and an until loop always stops on the flag. So the program does My Move 4
  // times instead: Nano stops right on the tile where the second rock was. Same idea, buildable.
  {
    kind: "predict",
    little: true,
    title: "Rock Pier Guess",
    tag: "Tutorial",
    theme: "harbor",
    mission: "Nano does My Move 4 times on a rocky pier. Read the trick, then tap the tile where Nano stops!",
    learn: "Read a program step by step to guess what Nano will do.",
    view: "blocks",
    program: `${MY_MOVE_F}for i in range(4):\n    my_move()`,
    ask: "end_tile",
    choices: ["3,1", "4,1", "8,1"],
    heights: ["11.......", "111111111", "11......."],
    objects: [".........", "E.R.R...F", "P........"],
    hints: [
      "Mining does not move Nano. Only the step moves it.",
      "Each My Move is one step. Count 4 steps on the pier.",
      "Nano stops on the tile where the second rock was.",
    ],
    ai: {
      title: "You won a prize?",
      body: "Some messages say: You won a prize! Tap here! That is often a trick to get your tap.",
      question: "A pop-up says you won a toy. What do you do?",
      options: ["🙋 Ask first", "👆 Tap it"],
      answer: 0,
      why: "Prize pop-ups are often tricks. Stop and ask an adult before you tap.",
    },
  },
  {
    kind: "code",
    little: true,
    title: "Windy Jumble",
    tag: "Practice",
    theme: "harbor",
    mission: "The wind mixed up Nano's blocks! Put each block back where it goes, then walk up the pier.",
    learn: "Order matters: check for a rock first, then step.",
    heights: ["..1..", "..1..", "..1..", "..1..", "..1..", "..1..", "..1..", "11111"],
    objects: ["..F..", ".....", "..R..", ".....", "..R..", "..R..", ".....", "P.N.."],
    palette: ["F", "M", "until", "if", "fn"],
    conds: ["rockAhead"],
    par: 5,
    check: { reach: true, uses: ["fn", "if", "until"] },
    starter: "def my_move():\n    forward()\n\nwhile not at_flag():\n    if rock_ahead():\n        my_move()\n    mine()",
    solution: `${MY_MOVE_F}while not at_flag():\n    my_move()`,
    mustFail: [
      // Mine at every step: Mine with no rock ahead stops the run
      "def my_move():\n    mine()\n    forward()\n\nwhile not at_flag():\n    my_move()",
    ],
    hints: [
      "My Move is the trick. The loop is the main part.",
      "Put If rock and Mine in My Move. Then Forward.",
      "The loop has just one block: My Move.",
    ],
    ai: {
      title: "Free gems?",
      body: "A game says: Download this to get free gems! Some downloads hide bad programs inside.",
      question: "A game says download for free gems. What first?",
      options: ["🙋 Ask first", "⬇️ Download"],
      answer: 0,
      why: "Downloads can hide bad programs. Always ask an adult before you download.",
    },
  },
  {
    kind: "code",
    little: true,
    swarm: true,
    title: "Copycat Docks Again",
    tag: "Twist",
    theme: "harbor",
    mission: "Three robots, one program! The rocks are in new places on each dock. Help every robot reach its flag.",
    learn: "One program with If works on every dock, wherever the rocks are.",
    heights: DOCKS_H,
    objects: ["..........", "E..R..R..F", "..........", ROCKS_B, "..........", ROCKS_C, "P........."],
    tests: [
      { heights: DOCKS_H, objects: ["..........", ROCKS_A, "..........", "E....R...F", "..........", ROCKS_C, "P........."] },
      { heights: DOCKS_H, objects: ["..........", ROCKS_A, "..........", ROCKS_B, "..........", "ER..R...RF", "P........."] },
    ],
    palette: ["F", "M", "until", "if"],
    conds: ["rockAhead"],
    par: 4,
    solution: "while not at_flag():\n    if rock_ahead():\n        mine()\n    forward()",
    check: { reach: true, uses: ["if"] },
    mustFail: ["while not at_flag():\n    forward()", "while not at_flag():\n    mine()\n    forward()"],
    hints: [
      "All three robots run the same blocks. Use the until loop.",
      "Robot 3 has a rock right in front. It must check first!",
      "In the loop: If rock, Mine. Then Forward.",
    ],
    ai: {
      title: "Hurry tricks",
      body: "Tricky messages say HURRY! or ONLY 1 MINUTE! They want you to tap before you think.",
      question: "A message says HURRY, tap now! What is it?",
      options: ["🚩 A trick", "🎁 A gift"],
      answer: 0,
      why: "Rushing you is a trick. Real friends and safe apps let you take your time.",
    },
  },
  {
    kind: "code",
    little: true,
    title: "Stuck at the Start",
    tag: "Debug",
    theme: "harbor",
    mission: "Nano takes one step and then stands still. One block is in the wrong place. Find it and fix it!",
    learn: "A block outside the loop runs only once.",
    heights: ["...........", "11111111111", ".........11"],
    objects: ["...........", "F.R.G.RR.GW", "..........P"],
    palette: ["F", "M", "until", "if", "fn"],
    conds: ["rockAhead"],
    par: 5,
    check: { reach: true, uses: ["fn", "if", "until"] },
    starter: `${MY_MOVE_F}my_move()\nwhile not at_flag():\n    pass`,
    solution: `${MY_MOVE_F}while not at_flag():\n    my_move()`,
    mustFail: [
      // Mine at every step: Mine with no rock ahead stops the run
      "def my_move():\n    mine()\n    forward()\n\nwhile not at_flag():\n    my_move()",
    ],
    hints: [
      "Tap Step. Which block runs only one time?",
      "The until loop is empty. It has no job to do!",
      "Drag My Move inside the until loop.",
    ],
    ai: {
      title: "Keep it secret",
      body: "A message looks like it is from a friend, but it asks for your password. A real friend never asks that.",
      question: "Who can know your password?",
      options: ["👪 Your parent", "📩 Any message"],
      answer: 0,
      why: "Only your parent or carer should know it. Never type it into a message.",
    },
  },
  {
    kind: "code",
    little: true,
    title: "Lighthouse Climb",
    tag: "Boss",
    theme: "harbor",
    mission: "Walk the dock, turn, and climb the pier to the lighthouse! Get 3 gears. One program for 3 maps.",
    learn: "Mix a trick, If, Repeat and until to solve a big job.",
    heights: BOSS_A_H,
    objects: [".......", "E.RG...", "....G..", ".......", "....G..", "....F..", "P......"],
    tests: [
      { heights: BOSS_B_H, objects: [".......", "EG.R...", ".......", "....G..", "....G..", ".......", "....F..", "P......"] },
      { heights: BOSS_C_H, objects: [".......", "EGG.R..", "....G..", "....F..", "P......"] },
    ],
    palette: ["F", "L", "R", "J", "M", "rep", "until", "if", "fn"],
    conds: ["rockAhead"],
    par: 8,
    check: { reach: true, uses: ["fn", "if", "until"] },
    solution: `${MY_MOVE_F}for i in range(4):\n    my_move()\nright()\nwhile not at_flag():\n    jump()`,
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "def my_move():\n    if rock_ahead():\n        mine()\n    jump()\n\nfor i in range(4):\n    my_move()\nright()\nwhile not at_flag():\n    jump()",
      `${MY_MOVE_F}for i in range(4):\n    my_move()\nright()\nwhile not at_flag():\n    my_move()`,
      `${MY_MOVE_J}for i in range(4):\n    my_move()\nright()\nwhile not at_flag():\n    my_move()`,
      "def my_move():\n    jump()\n\nfor i in range(4):\n    my_move()\nright()\nwhile not at_flag():\n    my_move()",
      "def my_move():\n    mine()\n    forward()\n\nfor i in range(4):\n    my_move()\nright()\nwhile not at_flag():\n    jump()",
    ],
    hints: [
      "The dock is always 4 steps. The pier is a different size.",
      "On the pier, every tile is a step up or down. Jump does both!",
      "My Move: If rock, Mine, then Forward. Repeat 4, Right, until: Jump.",
    ],
    ai: {
      title: "Stop, think, ask",
      body: "Tricky messages want a fast tap. A smart plan: stop, think, and ask an adult you trust.",
      question: "A strange message pops up. What is the best plan?",
      options: ["🛑 Stop, ask", "🏃 Tap fast", "🤫 Keep secret"],
      answer: 0,
      why: "Stop, think and ask. Never keep a strange message secret from your grown-ups.",
    },
  },
];
