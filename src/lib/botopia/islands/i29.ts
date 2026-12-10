// Island 29 "Echo Meadow" (G2, island 1 of 8: Little Bots 2: Loops and Patterns).
// Topic: Repeat block: do the same step again (dots show how many times)
// Strands: PRG, MTH. Theme: meadow. Full brief: docs/botopia-islands.json ("29").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 29.
//   1. Tutorial (blocks, faded-copy): Both runs look the same: F F F F and repeat 4 [F]. The starter has the repeat block with an empty body; the child drops F inside. Palette: F, L, R, rep.
//   2. Practice (blocks, fill-gap): A repeat block is given. On 3 straight meadows (3, 5 and 4 tiles, test maps) the child sets the dot count.
//   3. Twist (blocks, refactor-to-par): The working long program F F F F F R F F F must fit Nano's backpack of 5 blocks (parRequired): repeat 5 [F], R, repeat 3 [F].
//   4. Debug (blocks, fix-bug): The repeat has 4 dots but the path is 3 tiles, so Nano rolls past the flag. Fix the dot count.
//   5. Boss (blocks, write-program): A meadow with two long straights and one corner, with gears along the way. Use two repeats (par 5 star).
// Little Bots (G2): every level is a picture-block level (little: true).
// Practice note: the brief asks for 3 straight test maps of 3, 5 and 4 tiles, but one program must win on
// every test map, and a Repeat with fixed dots cannot fit three different lengths. So the three meadows are
// three legs of one path (3, 5 and 4 tiles, joined by turns): the turns are given and the child sets each
// Repeat's dots, which keeps the "set the count" idea.
// Debug note: Nano wins the moment it rolls onto the flag, so on a straight road it can never roll "past the
// flag". Instead the first road is 3 tiles and then turns: with 4 dots Nano rolls past the corner into the pond.
// Boss note: the Boss turns LEFT (the Twist and Debug turn right), so the child must still pick the turn.
import type { AiCard, LevelDef } from "../levels.ts";

const card = (title: string, body: string, question: string, options: string[], answer: number, why: string): AiCard => ({
  title,
  body,
  question,
  options,
  answer,
  why,
});

export const ISLAND_29: LevelDef[] = [
  {
    little: true,
    kind: "code",
    title: "Echo Steps",
    tag: "Tutorial",
    theme: "meadow",
    mission: "Four Forward blocks, or one Repeat with 4 dots? Both make the same walk! Put Forward inside Repeat.",
    learn: "Repeat does the step inside it again. The dots say how many times.",
    heights: ["1111111", "1111111", "1111111"],
    objects: ["P.f..T.", ".E...F.", "..f..f."],
    palette: ["F", "L", "R", "rep"],
    par: 2,
    starter: "for i in range(4):\n    pass",
    solution: "for i in range(4):\n    forward()",
    hints: [
      "Look at the Repeat block. It is empty inside.",
      "Repeat needs a step to do. Which step goes to the flag?",
      "Drop one Forward inside the Repeat with 4 dots.",
    ],
    ai: card(
      "Never bored",
      "A robot can do the same job again and again. It never gets bored or tired!",
      "Who can do one job 1000 times and not get bored?",
      ["🤖 A robot", "🧒 A kid"],
      0,
      "Computers never get bored. They can do the same step thousands of times.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Three Meadows",
    tag: "Practice",
    theme: "meadow",
    mission: "Nano must cross three meadows. The Repeat blocks are ready. Set the dots for each meadow!",
    learn: "Give Repeat one dot for each tile Nano must roll.",
    heights: [
      "..........",
      ".1111.....",
      "....1.....",
      "....1..11.",
      "....1.....",
      "....1.....",
      "....11111.",
      "..........",
      ".11.......",
    ],
    objects: [
      "..........",
      ".E........",
      "..........",
      ".......ff.",
      "..........",
      "..........",
      "........F.",
      "..........",
      ".P........",
    ],
    palette: ["F", "L", "R", "rep"],
    par: 8,
    starter: "for i in range(2):\n    forward()\nright()\nfor i in range(2):\n    forward()\nleft()\nfor i in range(2):\n    forward()",
    solution: "for i in range(3):\n    forward()\nright()\nfor i in range(5):\n    forward()\nleft()\nfor i in range(4):\n    forward()",
    hints: [
      "Count the tiles from Nano to the first corner.",
      "Each Repeat gets one dot for each tile Nano rolls on that meadow.",
      "Set the dots to 3, then 5, then 4.",
    ],
    ai: card(
      "Robots at work",
      "A factory robot can paint the same car door again and again, all day long.",
      "What job fits a robot best?",
      ["🔁 Same job", "🎨 New art"],
      0,
      "Robots are great at doing the same job many times. People are great at new ideas.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Nano's Backpack",
    tag: "Twist",
    theme: "farm",
    mission: "This program works, but it has 9 blocks. Nano's backpack holds only 5! Make it short with Repeat.",
    learn: "Repeat makes a long program short. Same walk, fewer blocks.",
    heights: [".........", ".1111111.", ".1111111.", ".1111111.", ".1111111.", ".........", ".11......"],
    objects: [".........", ".E.....T.", "..CCC....", "..CCC....", "......F..", ".........", ".P......."],
    palette: ["F", "L", "R", "rep"],
    par: 5,
    parRequired: true,
    starter: "forward()\nforward()\nforward()\nforward()\nforward()\nright()\nforward()\nforward()\nforward()",
    solution: "for i in range(5):\n    forward()\nright()\nfor i in range(3):\n    forward()",
    mustFail: [
      "forward()\nforward()\nforward()\nforward()\nforward()\nright()\nforward()\nforward()\nforward()",
      "for i in range(5):\n    forward()\nright()\nforward()\nforward()\nforward()",
    ],
    hints: [
      "Look for Forward blocks in a row. Repeat can hold them.",
      "Five Forward blocks fit in one Repeat. Do it after the turn too.",
      "Repeat 5 Forward, turn right, then Repeat 3 Forward.",
    ],
    ai: card(
      "Short and smart",
      "Coders use Repeat so programs stay short. A short program is easy to read and fix.",
      "Which program is easier to read?",
      ["📜 Long one", "✂️ Short one"],
      1,
      "A short program has fewer blocks to check, so it is easier to read and fix.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "One Dot Too Many",
    tag: "Debug",
    theme: "meadow",
    mission: "Nano rolls past the corner and lands in the pond! A Repeat has too many dots. Find the bug and fix it.",
    learn: "The dots must match the path. One dot too many takes Nano too far.",
    heights: [".......", ".1111..", "....1..", "...111.", ".......", ".11...."],
    objects: [".......", ".E.....", ".......", "...fFf.", ".......", ".P....."],
    palette: ["F", "L", "R", "rep"],
    par: 5,
    starter: "for i in range(4):\n    forward()\nright()\nfor i in range(2):\n    forward()",
    solution: "for i in range(3):\n    forward()\nright()\nfor i in range(2):\n    forward()",
    hints: [
      "Tap Step and watch where Nano goes too far.",
      "Count the tiles from Nano to the corner. Then count the dots.",
      "Take one dot away, so the first Repeat goes 3 times.",
    ],
    ai: card(
      "Fast counting",
      "A computer can count to a million in less than a second! But it counts only what you tell it.",
      "Nano went too far. What was wrong?",
      ["🔢 The dots", "🛞 The wheels"],
      0,
      "Nano did just what the dots said. Fix the count and Nano stops on the flag.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Gear Meadow Run",
    tag: "Boss",
    theme: "meadow",
    mission: "Two long roads and one corner, with gears on the way! Build it all by yourself with two Repeats.",
    learn: "Use one Repeat for each long road, with a turn in between.",
    heights: [
      "..........",
      ".11111111.",
      "........1.",
      "..11....1.",
      "..11....1.",
      "........1.",
      "........1.",
      "........1.",
      "..........",
      ".......11.",
    ],
    objects: [
      "..........",
      ".F.G..G...",
      "..........",
      "..ff......",
      "..Tf....G.",
      "..........",
      "..........",
      "........N.",
      "..........",
      "........P.",
    ],
    palette: ["F", "L", "R", "rep"],
    par: 5,
    solution: "for i in range(6):\n    forward()\nleft()\nfor i in range(7):\n    forward()",
    hints: [
      "Count the tiles from Nano up to the corner. Then on to the flag.",
      "Use one Repeat, then a turn, then one more Repeat.",
      "Repeat 6 Forward, turn left, then Repeat 7 Forward.",
    ],
    ai: card(
      "Thousands of times",
      "A computer can repeat one step thousands of times, very fast. Your Repeat block does that too!",
      "How many times can a computer repeat a step?",
      ["✋ Only 5", "🚀 Many thousands"],
      1,
      "Computers can repeat a step thousands of times, even millions, and never get bored.",
    ),
  },
];
