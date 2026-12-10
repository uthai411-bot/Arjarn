// Island 36 "Parade Plaza" (G2, island 8 of 8: Little Bots 2: Loops and Patterns).
// Topic: Festival: loops, patterns, until, swarms and pixel codes together
// Strands: PRG, REP, DES, IMP. Theme: city. Full brief: docs/botopia-islands.json ("36").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 36.
//   1. Tutorial (NEW_KIND:predict, predict-output): Tap mode: repeat 3 [F F L] drives a parade float. Tap the tile where the float ends.
//   2. Practice (NEW_KIND:bits, write-program): Bits, rle mode: write the colour code for a 5x3 parade banner (stripes and a star).
//   3. Twist (blocks, write-program): Three marching robots use one looped program to collect gears in formation across the plaza.
//   4. Debug (blocks, fix-bug): The parade program uses repeat 4 where test map B is longer. Switch to the 'until flag' loop.
//   5. Boss (blocks, mini-project): Parade route on 2 test maps: until loop + pattern + Mine, collecting all gears to the stage. Any correct program wins; then an open showcase stage.
// Little Bots (G2): every level is little: true (picture blocks, read aloud, tiny words).
// Practice note: a warm-up stripes banner (first row done) comes before the 5x3 stripes-and-star banner.
// Twist note: the game only draws the gears of the main map, so the gears sit on Nano's lane; the two
// other robots march the same steps beside it (one looped program for the whole swarm).
// Debug note: Nano stops the moment it reaches the flag, so a too-big Repeat never "overshoots". Map B
// is 12 tiles long, more than the 10 dots a little Repeat can hold. Nested Repeats or "Repeat 10 then two
// Forwards" would still reach both flags, so check.uses asks for Until (those tricks are in mustFail).
// Boss note: one level cannot hold a second "showcase" stage, so the boss itself is the open stage:
// any program wins that uses Until and brings Nano to the stage with every gear (check.uses).
import type { AiCard, LevelDef } from "../levels.ts";

const card = (title: string, body: string, question: string, options: string[], answer: number, why: string): AiCard => ({
  title,
  body,
  question,
  options,
  answer,
  why,
});

// Twist: grandstand steps going up to the stage (every lane has the same steps).
const STEPS = [
  "..........",
  ".11223344.",
  ".11223344.",
  ".11223344.",
  ".11223344.",
  ".11223344.",
  ".11223344.",
  ".11223344.",
  "..........",
];

// Boss: one city square for both parade routes.
const SQUARE = [
  ".........",
  ".1111111.",
  ".1111111.",
  ".1111111.",
  ".1111111.",
  ".1111111.",
  ".1111111.",
  ".1111111.",
  ".1111111.",
  ".........",
];

export const ISLAND_36: LevelDef[] = [
  {
    little: true,
    kind: "predict",
    title: "Float Loop",
    tag: "Tutorial",
    theme: "city",
    mission: "Nano drives the parade float! Read the Repeat. Where will the float stop? Tap that tile.",
    learn: "Do the steps inside Repeat, then do them again. Count each round.",
    view: "blocks",
    program: "for i in range(3):\n    forward()\n    forward()\n    left()",
    ask: "end_tile",
    choices: ["3,4", "3,2", "1,2"],
    heights: [".......", ".11111.", ".11111.", ".11111.", ".11111.", ".11111.", "......."],
    objects: [".......", ".....F.", ".......", "..f....", ".E...H.", ".....P.", "......."],
    hints: [
      "Put your finger on Nano. Move it one step at a time.",
      "One round: go 2 tiles, then turn left. Do it 3 times.",
      "After 3 rounds the float has gone round 3 sides of a square.",
    ],
    ai: card(
      "Pop-ups want clicks",
      "A pop-up is a box that jumps onto the screen. Many pop-ups want you to tap, so they can sell you things.",
      "A pop-up says: Tap for a prize! What do you do?",
      ["🙋 Ask first", "👆 Tap fast"],
      0,
      "Prize pop-ups are often tricks. Stop and ask an adult before you tap.",
    ),
  },
  {
    little: true,
    kind: "bits",
    title: "Banner Code",
    tag: "Practice",
    theme: "city",
    mission: "Make the code for the parade banners! Each chip says a colour and how many in a row.",
    learn: "A colour code says a colour and how many. Short code, same picture!",
    labels: "dots",
    heights: [".......", ".11111.", ".11111.", ".11111.", "......."],
    objects: [".......", ".H...H.", "...P...", ".f...f.", "......."],
    rounds: [
      {
        mode: "rle",
        task: "encode",
        palette: ["white", "red", "blue"],
        picture: ["11111", "22222", "11111"],
        runs: [[[1, 5]], [[2, 5]], [[1, 5]]],
        starter: [[[1, 5]], [], []],
        say: "Row 1 is done. Make the code for the blue and red rows.",
      },
      {
        mode: "rle",
        task: "encode",
        palette: ["white", "red", "yellow", "blue"],
        picture: ["11111", "00200", "33333"],
        runs: [[[1, 5]], [[0, 2], [2, 1], [0, 2]], [[3, 5]]],
        say: "Now the star banner. The middle row has three chips.",
      },
    ],
    hints: [
      "Look at one row. Which colour comes first?",
      "Count the same colours that sit side by side.",
      "Middle row: white 2, yellow 1, white 2.",
    ],
    ai: card(
      "Ads are pictures too",
      "Ads on a screen are made of tiny coloured dots, like your banner. Bright colours help them grab your eyes!",
      "Why are ads so bright?",
      ["👀 Get taps", "🎁 Give gifts"],
      0,
      "Ads want you to look and tap. Bright colours are a trick to catch your eye.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Marching Steps",
    tag: "Twist",
    theme: "city",
    swarm: true,
    mission: "Three robots march up the steps side by side. They share ONE program! Nano grabs the gears.",
    learn: "One loop can lead a whole team. Every robot runs the same blocks.",
    heights: STEPS,
    objects: [
      "..........",
      ".f......P.",
      ".E.G.G.F..",
      "........H.",
      "..........",
      "........H.",
      "..........",
      ".f.....f..",
      "..........",
    ],
    tests: [
      {
        heights: STEPS,
        objects: ["..........", "..........", "..........", "..........", ".E.....F..", "..........", "..........", "..........", ".........."],
      },
      {
        heights: STEPS,
        objects: ["..........", "..........", "..........", "..........", "..........", "..........", ".E.....F..", "..........", ".........."],
      },
    ],
    palette: ["F", "L", "R", "J", "rep"],
    par: 3,
    solution: "for i in range(3):\n    forward()\n    jump()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "for i in range(3):\n    jump()\n    jump()",
    ],
    hints: [
      "Look at the steps. Flat, then up. Flat, then up.",
      "Forward on the flat tile. Jump up the step.",
      "Repeat 3 times: Forward, then Jump.",
    ],
    ai: card(
      "Kind words travel",
      "One message online can reach many people, like one program in many robots. Kind words spread, and mean words do too.",
      "Your friend shares a funny picture. What do you write?",
      ["😊 Nice words", "😠 Mean words"],
      0,
      "Kind words make people feel good. Write online what you would say face to face.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Long Avenue",
    tag: "Debug",
    theme: "city",
    mission: "Repeat 4 works on the short street, but Nano stops early on the long one! Fix the loop.",
    learn: "Until keeps going until the flag. It fits short roads and long roads.",
    heights: ["...............", ".11111.........", ".11111.........", ".11111.........", "..............."],
    objects: ["...............", ".H.f.H.........", ".E...F.........", ".P.f...........", "..............."],
    tests: [
      {
        heights: ["...............", ".1111111111111.", ".1111111111111.", ".1111111111111.", "..............."],
        objects: ["...............", ".H.f.H.f.H.f.H.", ".E...........F.", ".f...f...f...f.", "..............."],
      },
    ],
    palette: ["F", "L", "R", "rep", "until"],
    par: 2,
    check: { reach: true, uses: ["until"] },
    starter: "for i in range(4):\n    forward()",
    solution: "while not at_flag():\n    forward()",
    mustFail: ["for i in range(4):\n    forward()", "for i in range(10):\n    forward()", "for i in range(3):\n    for j in range(4):\n        forward()", "for i in range(10):\n    forward()\nforward()\nforward()"],
    hints: [
      "Run it and watch the long street. Where does Nano stop?",
      "The long street has too many tiles for the dots.",
      "Swap Repeat for the Until flag loop. Keep Forward inside.",
    ],
    ai: card(
      "Not sure? Stop!",
      "Some buttons look like part of a game, but they are ads. If you are not sure, it is fine to stop and ask.",
      "A big button says DOWNLOAD. You are not sure. What now?",
      ["✋ Stop, ask", "👆 Tap it"],
      0,
      "Big shiny buttons can be ads. Stop and ask an adult, just like you stop to find a bug.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Parade to the Stage",
    tag: "Boss",
    theme: "city",
    mission: "Boxes block the parade! Mine them, grab every gear and reach the stage. Make it work on both maps!",
    learn: "Until plus a pattern works on long and short routes. Mine clears the boxes.",
    heights: SQUARE,
    objects: [
      ".........",
      ".H..f..P.",
      ".H.......",
      "......F..",
      "......R..",
      "....GR...",
      "....R....",
      "..GR.....",
      ".ER......",
      ".........",
    ],
    tests: [
      {
        heights: SQUARE,
        objects: [
          ".........",
          ".H..f....",
          ".H.......",
          ".....F...",
          "....GR...",
          "....R....",
          "..ER.....",
          ".........",
          ".........",
          ".........",
        ],
      },
    ],
    palette: ["F", "L", "R", "M", "rep", "until"],
    par: 6,
    check: { reach: true, uses: ["until"] },
    solution: "while not at_flag():\n    mine()\n    forward()\n    left()\n    forward()\n    right()",
    mustFail: [
      "for i in range(5):\n    mine()\n    forward()\n    left()\n    forward()\n    right()",
      "while not at_flag():\n    forward()\n    left()\n    forward()\n    right()",
      "while not at_flag():\n    mine()\n    forward()\n    left()\n    mine()\n    forward()\n    right()",
    ],
    hints: [
      "The route goes like stairs: right, up, right, up.",
      "A box sits on every step to the right. Mine it, then roll.",
      "Until flag: Mine, Forward, Left, Forward, Right.",
    ],
    ai: card(
      "Tell an adult",
      "The internet is like a big festival. Be kind, ask before you tap, and tell an adult if something feels wrong.",
      "Someone online is mean to you. What do you do?",
      ["🧑 Tell adult", "😠 Be mean", "🤐 Keep secret"],
      0,
      "Tell a grown-up you trust. Do not be mean back, and never keep it a secret.",
    ),
  },
];
