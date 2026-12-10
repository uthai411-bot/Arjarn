// Island 31 "Shortcut Steps" (G2, island 3 of 8: Little Bots 2: Loops and Patterns).
// Topic: Compare two programs: which uses fewer blocks, which walks fewer tiles
// Strands: ALG, DES, MTH. Theme: hall. Full brief: docs/botopia-islands.json ("31").
// The 5 levels (briefs):
//   1. Tutorial (NEW_KIND:predict, predict-output): Choose mode: program A (10 blocks, no loop) and program B (with a repeat) both reach the flag. Tap the one with fewer blocks, then the one whose trail is shorter.
//   2. Practice (blocks, write-program): Reach the flag around a pillar in the hall; the par star is for the fewest blocks.
//   3. Twist (NEW_KIND:predict, predict-output): Choose mode: three ghost programs collect 3 gears in different orders. Tap the one that walks the fewest tiles, then watch all three race.
//   4. Debug (blocks, fix-bug): A 'shortcut' program heads into a wall. Fix one turn so Nano uses the open doorway.
//   5. Boss (blocks, write-program): A hall with two doors to the flag. Write the route that walks fewer tiles (checked on 2 test maps where the long door is a dead end).
//
// Adaptations (the engine has no "pick one of two programs" question, and Little Bots predict levels
// may only ask end_tile, facing or choose):
//   1. Tutorial: the mission names program A (10 blocks, no loop); the child reads program B (a Repeat,
//      6 blocks) and taps where it stops: the same flag, so B does the same job with fewer blocks.
//   3. Twist: one "shortcut ghost" walks the fewest tiles but skips a gear; the child picks its outcome
//      (win / missed a gear / fall). Fewest tiles only counts when the whole job is done.
//   5. Boss: "Repeat until flag" is only taught on island 35, so the route uses Repeat N. The verifier
//      needs test maps that take different moves, so one test hall has a gear in the near doorway.
//      The long-door route wins the main map but is a mustFail: on both test maps it is a dead end.
import type { AiCard, LevelDef } from "../levels.ts";

const card = (title: string, body: string, question: string, options: string[], answer: number, why: string): AiCard => ({
  title,
  body,
  question,
  options,
  answer,
  why,
});

export const ISLAND_31: LevelDef[] = [
  // 1. Tutorial: same flag, fewer blocks
  {
    kind: "predict",
    little: true,
    title: "Long or Short?",
    tag: "Tutorial",
    theme: "hall",
    mission: "Program A has 10 blocks. Program B has a Repeat and only 6 blocks. Where does B stop? Tap the tile!",
    learn: "Two programs can reach the same flag. Fewer blocks is quicker to build.",
    question: "Where does Nano stop?",
    view: "blocks",
    program: "for i in range(2):\n    forward()\n    forward()\n    right()\n    forward()\n    left()",
    ask: "end_tile",
    choices: ["3,2", "5,2", "5,3"],
    heights: ["1111111", "1111111", "1111111", "1111111", "1111111"],
    objects: ["HHHHHHH", "HE..H.H", "H.....H", "H....FH", "HHHHHHH"],
    hints: [
      "The Repeat does its blocks two times.",
      "One round: two steps, turn, one step, then turn back.",
      "Two rounds take Nano down two steps. It stops on the flag!",
    ],
    ai: card(
      "Map apps",
      "A map app on a phone finds a way to go. It looks at many ways and compares them, like you compare programs.",
      "How does a map app pick a way?",
      ["🔍 Compares ways", "🎲 Picks any"],
      0,
      "A map app checks many ways, then shows you the best one it found.",
    ),
  },

  // 2. Practice: fewest blocks around a pillar
  {
    kind: "code",
    little: true,
    title: "Round the Pillar",
    tag: "Practice",
    theme: "hall",
    mission: "A big pillar is in the way! Go round it to the flag. Get the star with just 4 blocks.",
    learn: "Find the part that comes back again. Put it in a Repeat to use fewer blocks.",
    heights: [".....", ".111.", ".111.", ".111.", "....."],
    objects: [".....", ".E...", ".HH..", ".F...", "....."],
    palette: ["F", "L", "R", "rep"],
    par: 4,
    solution: "for i in range(3):\n    forward()\n    forward()\n    right()",
    hints: [
      "Trace the way with your finger. What do you do again and again?",
      "Two steps, then a turn right. Then the same again!",
      "Repeat 3: Forward, Forward, Right.",
    ],
    ai: card(
      "Short or fast?",
      "A short road can be slow if it is full of cars. A longer road with no cars can be faster.",
      "The short road has a big jam. Which way may be faster?",
      ["🚗 Short, jam", "🛣️ Long, empty"],
      1,
      "Map apps check for jams. A longer road with no jam can get you there first.",
    ),
  },

  // 3. Twist: the fewest tiles only counts if the job is done
  {
    kind: "predict",
    little: true,
    title: "Shortest Way?",
    tag: "Twist",
    theme: "hall",
    mission: "This program takes the shortest way to the flag. Does Nano get all 3 gears? Guess, then watch!",
    learn: "The shortest way is only best if it still does the whole job.",
    question: "What happens to Nano?",
    view: "blocks",
    program: "for i in range(4):\n    forward()\nright()\nforward()\nforward()",
    ask: "choose",
    choices: ["win", "gears", "fall"],
    heights: ["........", ".111111.", ".11.111.", ".111111.", "........"],
    objects: ["........", ".E.G.G..", "........", "..G..F..", "........"],
    hints: [
      "Put your finger on Nano. Follow each step.",
      "Count the gears it walks on. Is one left behind?",
      "It gets the 2 top gears. The low gear is left behind!",
    ],
    ai: card(
      "Stops on the way",
      "A map app must take you to every stop you need, like the shop. The shortest way may skip it!",
      "You need milk on the way home. Which way is best?",
      ["🏃 Skip shop", "🥛 Get milk"],
      1,
      "The best way does the whole job. Skipping the shop is short, but you get no milk!",
    ),
  },

  // 4. Debug: the "shortcut" turns too soon and hits a wall
  {
    kind: "code",
    little: true,
    title: "Too-Soon Turn",
    tag: "Debug",
    theme: "hall",
    mission: "Nano tried a shortcut and hit a wall! Move one turn so Nano goes through the open door.",
    learn: "A shortcut that bumps into a wall is no shortcut. Fix the one wrong block.",
    heights: ["1111111", "1111111", "1111111", "1111111", "1111111", "1111111"],
    objects: ["HHHHHHH", "HS.H..H", "H..H..H", "H....FH", "H..H..H", "HHHHHHH"],
    palette: ["F", "L", "R", "rep"],
    par: 5,
    starter: "forward()\nleft()\nforward()\nfor i in range(4):\n    forward()",
    solution: "forward()\nforward()\nleft()\nfor i in range(4):\n    forward()",
    hints: [
      "Tap Step. Where does Nano bump into the wall?",
      "The door is one row lower. Nano turns one step too soon.",
      "Move Left down: Forward, Forward, then Left.",
    ],
    ai: card(
      "Closed roads",
      "Sometimes a road is closed. Map apps hear about it and find a new way round.",
      "The road is closed. What should the map app do?",
      ["🔁 New way", "🚧 Go anyway"],
      0,
      "A good map app finds a new way, just like you found the open door.",
    ),
  },

  // 5. Boss: two doors, take the one with fewer tiles (the long door is a dead end on the test maps)
  {
    kind: "code",
    little: true,
    title: "Two Doors",
    tag: "Boss",
    theme: "hall",
    mission: "Two doors lead to the flag. Take the door with fewer tiles! One program must work in all 3 halls.",
    learn: "Count the tiles to compare two ways. The way with fewer tiles is shorter.",
    heights: ["111111111", "111111111", "111111111", "111111111", "111111111", "111111111", "111111111"],
    objects: ["HHHHHHHHH", "HE......H", "H.......H", "HHH.HHH.H", "H.......H", "H..F....H", "HHHHHHHHH"],
    tests: [
      {
        heights: ["111111111", "111111111", "111111111", "111111111", "111111111", "111111111", "111111111"],
        objects: ["HHHHHHHHH", "HE......H", "H.......H", "HHH.HHH.H", "H.....H.H", "H..F..HHH", "HHHHHHHHH"],
      },
      {
        heights: ["111111111", "111111111", "111111111", "111111111", "111111111", "111111111", "111111111"],
        objects: ["HHHHHHHHH", "HE......H", "H.......H", "HHHGHHH.H", "H.....H.H", "H..F..H.H", "HHHHHHHHH"],
      },
    ],
    palette: ["F", "L", "R", "rep"],
    par: 5,
    solution: "forward()\nforward()\nright()\nfor i in range(4):\n    forward()",
    mustFail: [
      // the long door: it wins the first hall, but walks 14 tiles and is a dead end in the others
      "for i in range(6):\n    forward()\nright()\nfor i in range(4):\n    forward()\nright()\nfor i in range(4):\n    forward()",
      // the near door, but the tiles were counted wrong: Nano stops one tile before the flag
      "forward()\nforward()\nright()\nfor i in range(3):\n    forward()",
    ],
    hints: [
      "Count the tiles to each door. Which door is closer?",
      "Look at all 3 halls. The far door is a dead end in two of them!",
      "Forward, Forward, Right, then Repeat 4: Forward.",
    ],
    ai: card(
      "How apps know",
      "Map apps learn how busy a road is from many phones in cars. Then they guess the fastest way.",
      "How does a map app know a road is busy?",
      ["📱 Car phones", "🔮 Magic"],
      0,
      "Phones in cars share how fast they move. Slow phones on a road mean a jam.",
    ),
  },
];
