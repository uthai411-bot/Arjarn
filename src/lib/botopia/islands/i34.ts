// Island 34 "Copycat Docks" (G2, island 6 of 8: Little Bots 2: Loops and Patterns).
// Topic: One program, many robots, and test maps: the same program must work everywhere
// Strands: PRG, DBG, ALG. Theme: harbor. Full brief: docs/botopia-islands.json ("34").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 34.
//   1. Tutorial (blocks, faded-copy): Three robots on three parallel docks; one program repeat 3 [F] moves them all. Starter: repeat with an empty body.
//   2. Practice (blocks, write-program): Three same-shaped L docks start in different rows. Write one program (repeat + turn) that brings every robot home.
//   3. Twist (blocks, test-cases): Three test maps look different (steps down in different places), but each has a rock at tile 3. One program must pass all three.
//      (Mine with no rock ahead now stops the run, so "mine before every step" is a mustFail.)
//   4. Debug (blocks, fix-bug): The starter wins test map A but fails map B, shown side by side. Find the one block that only worked by luck and fix it.
//   5. Boss (blocks, write-program): Four robots deliver gears to four dock flags with one program (par star).
//
// Notes on building these:
// - The verifier wants the robots / test maps to make different moves, so each set of docks has
//   steps down (a "drop" is still one Forward) or gears in different places. The program stays the same.
// - Boss: a swarm only draws the first robot's gears, so the four gear docks are four test maps
//   (one robot per dock, run one after another) instead of one shared swarm map.
import type { AiCard, LevelDef } from "../levels.ts";

const card = (title: string, body: string, question: string, options: string[], answer: number, why: string): AiCard => ({
  title,
  body,
  question,
  options,
  answer,
  why,
});

// ---------------------------------------------------------------- 1. Tutorial: three parallel docks
// A shore on the left (x 0) and three docks. Dock 2 and dock 3 step down, so the robots look
// different while they run, but each one needs exactly 3 Forwards.
const TUT_H = ["22222", "2....", "22211", "2....", "22111"];

// ---------------------------------------------------------------- 2. Practice: three L docks
// Same L shape (3 along, turn right, 3 down), each dock starts one row lower than the last.
const L_H = [
  "1111..........",
  "...1.2222.....",
  "...1....1.2211",
  "...1....1....1",
  "........1....1",
  ".............1",
];

// ---------------------------------------------------------------- 4. Debug: map A and map B
const DBG_OBJ = ["E...", "....", "...F"];

// ---------------------------------------------------------------- 5. Boss: four gear docks
// Route on every dock: 4 along (east), turn left, 2 up (north) to the flag.

export const ISLAND_34: LevelDef[] = [
  {
    little: true,
    kind: "code",
    title: "Three Little Docks",
    tag: "Tutorial",
    theme: "harbor",
    swarm: true,
    mission: "Three robots share ONE program! Put Forward inside the Repeat. Watch all three copy it.",
    learn: "One program can move many robots at the same time.",
    heights: TUT_H,
    objects: [".E..F", ".....", ".....", ".....", "....."],
    tests: [
      { heights: TUT_H, objects: [".....", ".....", ".E..F", ".....", "....."] },
      { heights: TUT_H, objects: [".....", ".....", ".....", ".....", ".E..F"] },
    ],
    palette: ["F", "rep"],
    par: 2,
    starter: "for i in range(3):\n    pass",
    solution: "for i in range(3):\n    forward()",
    hints: ["Look at the Repeat block. It is empty!", "Each robot needs 3 steps to its flag.", "Put one Forward inside the Repeat with 3 dots."],
    ai: card(
      "One message, many computers",
      "You made one program, and three robots got it. Computers do this too. One message can go to many computers at once.",
      "Your teacher sends one message to the class chat. Who gets it?",
      ["👥 Everyone", "🧍 Just one"],
      0,
      "One message can travel to many computers at once. So everyone in the chat gets it!",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Copycat Corners",
    tag: "Practice",
    theme: "harbor",
    swarm: true,
    mission: "Three robots stand on three L docks. Write ONE program that takes every robot to its flag.",
    learn: "Docks with the same shape can share one program.",
    heights: L_H,
    objects: [
      "E.............",
      "..............",
      "..............",
      "...F..........",
      "..............",
      "..............",
    ],
    tests: [
      {
        heights: L_H,
        objects: [
          "..............",
          ".....E........",
          "..............",
          "..............",
          "........F.....",
          "..............",
        ],
      },
      {
        heights: L_H,
        objects: [
          "..............",
          "..............",
          "..........E...",
          "..............",
          "..............",
          ".............F",
        ],
      },
    ],
    palette: ["F", "L", "R", "rep"],
    par: 5,
    solution: "for i in range(3):\n    forward()\nright()\nfor i in range(3):\n    forward()",
    hints: [
      "All three docks have the same shape. Plan just one!",
      "Go along, turn right, then go down.",
      "Repeat 3 Forward. Turn right. Repeat 3 Forward.",
    ],
    ai: card(
      "Where do websites live?",
      "A website is not inside your tablet. It lives on another computer far away, called a server. Your tablet asks it for the page.",
      "Where does a website live?",
      ["🖥️ A server", "📱 My tablet"],
      0,
      "Websites live on server computers. Your tablet sends a message and the server sends the page back.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Rock on Every Dock",
    tag: "Twist",
    theme: "harbor",
    mission: "Three test maps! They look different, but each one has a rock. Make ONE program that wins on all three.",
    learn: "Test your program on every map. Mine only where a rock is.",
    heights: [".......", "1111111", "......."],
    objects: [".......", "E..R..F", "......."],
    tests: [
      { heights: [".......", "2221111", "......."], objects: [".......", "E..R..F", "......."] },
      { heights: [".......", "3332211", "......."], objects: [".......", "E..R..F", "......."] },
    ],
    palette: ["F", "M", "rep"],
    par: 5,
    solution: "for i in range(2):\n    forward()\nmine()\nfor i in range(4):\n    forward()",
    mustFail: [
      "for i in range(6):\n    forward()",
      "for i in range(6):\n    mine()\n    forward()",
    ],
    hints: [
      "Tap each map. Where is the rock on each one?",
      "Roll 2, then Mine the rock. Mining where there is no rock stops Nano!",
      "Repeat 2 Forward, then Mine, then Repeat 4 Forward.",
    ],
    ai: card(
      "Test on many tablets",
      "Apps are tested on many phones and tablets before they are sent out. Each one is a bit different, like your three maps.",
      "Your game works on one tablet. What should you do before sharing it?",
      ["🧪 Test more", "🚀 Just send"],
      0,
      "Other tablets can be different. Testing on many shows that it works for everyone.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Lucky Forward",
    tag: "Debug",
    theme: "harbor",
    mission: "This program wins on map A but bumps on map B. One block only worked by luck. Fix it!",
    learn: "A program that wins on one map may just be lucky. Test it on more maps.",
    heights: ["2222", "...1", "...1"],
    objects: DBG_OBJ,
    tests: [{ heights: ["1111", "...2", "...1"], objects: DBG_OBJ }],
    palette: ["F", "R", "J", "rep"],
    par: 5,
    starter: "for i in range(3):\n    forward()\nright()\nforward()\nforward()",
    solution: "for i in range(3):\n    forward()\nright()\njump()\nforward()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "for i in range(3):\n    jump()\nright()\njump()\njump()",
      "for i in range(3):\n    forward()\nright()\nforward()\nforward()",
    ],
    hints: [
      "Run it. Watch map B. Where does Nano bump?",
      "Map B has a high box after the turn. Forward can't go up.",
      "Change the Forward after the turn to Jump. Jump can go up or down.",
    ],
    ai: card(
      "Lucky is not the same as right",
      "A website can work on one computer just by luck. Coders try it on many computers to find hidden bugs early.",
      "A program worked one time. Is it surely right?",
      ["🍀 Maybe luck", "💯 Surely right"],
      0,
      "One win can be luck. Test on more maps or computers to be sure it really works.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Gear Delivery Day",
    tag: "Boss",
    theme: "harbor",
    mission: "Four docks, four gears, ONE program! Grab the gear and reach the flag on every dock. Watch out for the rock!",
    learn: "A good program works on every test map.",
    heights: ["......", "....1.", "....1.", "11111."],
    objects: ["......", "....F.", "....G.", "E.R..."],
    tests: [
      { heights: ["......", "....1.", "....1.", "22211."], objects: ["......", "....F.", "......", "EGR..."] },
      { heights: ["......", "....1.", "....1.", "11111."], objects: ["......", "....F.", "......", "E.RG.."] },
      { heights: ["......", "....1.", "....1.", "22222."], objects: ["......", "....F.", "......", "E.R.G."] },
    ],
    palette: ["F", "L", "R", "M", "rep"],
    par: 7,
    solution: "forward()\nmine()\nfor i in range(3):\n    forward()\nleft()\nfor i in range(2):\n    forward()",
    mustFail: [
      "for i in range(4):\n    forward()\nleft()\nfor i in range(2):\n    forward()",
      "for i in range(4):\n    mine()\n    forward()\nleft()\nfor i in range(2):\n    mine()\n    forward()",
      "for i in range(4):\n    mine()\n    forward()\nleft()\nfor i in range(2):\n    forward()",
    ],
    hints: [
      "Tap all 4 maps. Where is the rock on each dock?",
      "The rock is in the same place on every dock. Mine only there!",
      "Forward, Mine, Repeat 3: Forward. Turn left. Repeat 2: Forward.",
    ],
    ai: card(
      "One update, many tablets",
      "When a game gets an update, one new program goes to millions of tablets at once. A bug in it goes to every tablet too!",
      "One update goes to many tablets. Why test it first?",
      ["🐞 Stop bugs", "🎨 More colour"],
      0,
      "A bug in one program gets copied to every tablet. Testing first keeps everyone's game working.",
    ),
  },
];
