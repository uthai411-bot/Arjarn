// Island 30 "Pattern Grove" (G2, island 2 of 8: Little Bots 2: Loops and Patterns).
// Topic: Repeat a pattern: put several blocks inside one repeat
// Strands: PRG, MTH, ALG. Theme: forest. Full brief: docs/botopia-islands.json ("30").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 30.
//   1. Tutorial (blocks, faded-copy): A forest staircase: starter repeat 3 [F _]; the child adds J inside the loop.
//   2. Practice (blocks, parsons): Pieces F, J and repeat are given out of order; assemble repeat 4 [F J] for a taller staircase.
//   3. Twist (blocks, write-program): Zigzag between tree rows: repeat 3 [F L F R] to the flag (revisits Twirl Garden turns).
//   4. Debug (blocks, fix-bug): The loop body is [J F] instead of [F J], so Nano bumps the first step. Swap the two blocks inside the loop.
//   5. Boss (blocks, write-program): A rocky stair: repeat [M F J] clears and climbs 3 times with gears on the landings (par 4 star).
// Note: the engine has no Parsons (drag-pieces) mode, so the Practice level gives the pieces as a
// starter instead: a Jump, a Forward and an empty Repeat, out of order. The child moves both
// blocks into the Repeat and puts them in the right order (same idea: build the pattern from parts).
import type { AiCard, LevelDef } from "../levels.ts";

const card = (title: string, body: string, question: string, options: string[], answer: number, why: string): AiCard => ({
  title,
  body,
  question,
  options,
  answer,
  why,
});

export const ISLAND_30: LevelDef[] = [
  {
    little: true,
    kind: "code",
    title: "Step and Hop",
    tag: "Tutorial",
    theme: "forest",
    mission: "Help Nano climb the forest steps! Forward is in the Repeat. Add Jump inside it too.",
    learn: "A pattern is steps that come again. Put the whole pattern inside Repeat.",
    heights: [
      ".........",
      ".1111111.",
      ".1122334.",
      ".1111111.",
      ".........",
    ],
    objects: [
      ".........",
      ".T.f.T.T.",
      ".E.....F.",
      ".f.T.T.f.",
      ".........",
    ],
    palette: ["F", "J", "rep"],
    par: 3,
    starter: "for i in range(3):\n    forward()",
    solution: "for i in range(3):\n    forward()\n    jump()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "for i in range(3):\n    jump()\n    jump()",
    ],
    hints: [
      "Look at the steps: flat, then up. Flat, then up.",
      "Forward is for flat. Jump is for up.",
      "Put Jump inside Repeat, just after Forward.",
    ],
    ai: card(
      "Patterns are everywhere",
      "A pattern is something that comes again and again. Step, hop, step, hop. Red, blue, red, blue.",
      "Red, blue, red, blue, red... What comes next?",
      ["🔵 Blue", "🟢 Green"],
      0,
      "Red, blue, red, blue... so blue comes next. You found the pattern!",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Tall Tree Stairs",
    tag: "Practice",
    theme: "forest",
    mission: "The pieces fell out of order! Put Forward and Jump inside Repeat to climb the tall stairs.",
    learn: "You can build a loop from parts: first the pattern, then how many times.",
    heights: [
      ".....",
      ".111.",
      ".111.",
      ".222.",
      ".222.",
      ".333.",
      ".333.",
      ".444.",
      ".444.",
      ".555.",
      ".....",
    ],
    objects: [
      ".....",
      "..S..",
      ".T.f.",
      ".....",
      ".f.T.",
      ".....",
      ".T...",
      "...f.",
      ".T.T.",
      "..F..",
      ".....",
    ],
    palette: ["F", "J", "rep"],
    par: 3,
    starter: "jump()\nforward()\nfor i in range(4):\n    pass",
    solution: "for i in range(4):\n    forward()\n    jump()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "for i in range(4):\n    jump()\n    jump()",
    ],
    hints: [
      "Each step is flat, then up. Which two blocks do that?",
      "Move Forward and Jump into Repeat. Forward goes first.",
      "Repeat 4 dots: Forward, then Jump.",
    ],
    ai: card(
      "Traffic light loop",
      "Traffic lights show a pattern: green, yellow, red, and again. A small computer runs this loop all day.",
      "Who makes the traffic lights change?",
      ["💻 A computer", "🐦 A bird"],
      0,
      "A small computer runs the light pattern again and again, all day and all night.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Zigzag Woods",
    tag: "Twist",
    theme: "forest",
    mission: "The trees make a zigzag path! Find the pattern of moves and turns, and put it in Repeat.",
    learn: "Turns can be part of a pattern too.",
    heights: [
      ".......",
      ".11111.",
      ".11111.",
      ".11111.",
      ".11111.",
      ".......",
    ],
    objects: [
      ".......",
      ".TTTFT.",
      ".TT..T.",
      ".T..TT.",
      ".E.TTT.",
      ".......",
    ],
    palette: ["F", "L", "R", "rep"],
    par: 5,
    solution: "for i in range(3):\n    forward()\n    left()\n    forward()\n    right()",
    mustFail: [
      // the turns in the wrong order: Nano zigs down into the water
      "for i in range(3):\n    forward()\n    right()\n    forward()\n    left()",
      // only part of the pattern in the loop
      "for i in range(3):\n    forward()\n    left()",
    ],
    hints: [
      "Watch the path: one step, a turn, one step, a turn back.",
      "Nano goes Forward and turns Left, then Forward and turns Right.",
      "Repeat 3 dots: Forward, Left, Forward, Right.",
    ],
    ai: card(
      "Tile patterns",
      "A big floor has lots of tiles in a pattern. A computer can draw it by making one small piece and repeating it.",
      "How can a computer draw a big tile floor fast?",
      ["🔁 Repeat it", "🐢 Tile-by-tile"],
      0,
      "Make one piece, then repeat it. That is just what your loop does!",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Pond Steps",
    tag: "Debug",
    theme: "forest",
    mission: "Nano hops in place, then stops short of the flag! Two blocks in the loop are swapped. Find them and fix it.",
    learn: "Order inside a loop matters. A wrong order goes wrong every time.",
    heights: [
      ".......",
      "...4...",
      "...3...",
      "..131..",
      "..121..",
      "...2...",
      "...1...",
      "..111..",
      ".......",
    ],
    objects: [
      ".......",
      "...F...",
      ".......",
      "..f.T..",
      "..T.f..",
      ".......",
      ".......",
      "..fNT..",
      ".......",
    ],
    palette: ["F", "J", "rep"],
    par: 3,
    starter: "for i in range(3):\n    jump()\n    forward()",
    solution: "for i in range(3):\n    forward()\n    jump()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "for i in range(3):\n    jump()\n    jump()",
    ],
    hints: [
      "Tap Step. Watch the first Jump. Does Nano move?",
      "First the path is flat, then it goes up. Which block is first?",
      "Swap them: Forward first, then Jump.",
    ],
    ai: card(
      "One wrong note",
      "A song repeats its chorus. If one note is in the wrong place, the chorus sounds wrong every time it comes back.",
      "A loop has one wrong block. How often does it go wrong?",
      ["🔁 Every time", "☝️ Just once"],
      0,
      "A loop repeats everything, even the bug. Fix it once, and every round is right!",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Rocky Stair",
    tag: "Boss",
    theme: "forest",
    mission: "Rocks block the stairs! Grab the gears and reach the flag. Can you do it with one Repeat?",
    learn: "A pattern can have three blocks. Find all three, then repeat them.",
    heights: [
      ".........",
      ".1111111.",
      ".4332211.",
      ".1111111.",
      ".........",
    ],
    objects: [
      ".........",
      ".f.T..T..",
      ".FRGRGRW.",
      "..T..f.T.",
      ".........",
    ],
    palette: ["F", "J", "M", "rep"],
    par: 4,
    solution: "for i in range(3):\n    mine()\n    forward()\n    jump()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "for i in range(3):\n    mine()\n    jump()\n    jump()",
      // walking first: Nano bumps the rock
      "for i in range(3):\n    forward()\n    mine()\n    jump()",
      // forgetting to climb
      "for i in range(3):\n    mine()\n    forward()\n    forward()",
    ],
    hints: [
      "Look at one part: a rock, then a step up.",
      "Mine the rock, go Forward, then Jump up.",
      "Repeat 3 dots: Mine, Forward, Jump.",
    ],
    ai: card(
      "Computers spot patterns",
      "Computers look at lots and lots of examples and spot patterns. Then they can guess what comes next, like you do!",
      "You type 'Happy'. The phone shows 'birthday'. How does it know?",
      ["🔍 Patterns", "🪄 Magic"],
      0,
      "It saw 'Happy birthday' many times before. It spotted the pattern and guessed what comes next!",
    ),
  },
];
