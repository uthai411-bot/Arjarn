// Island 21 "Hello Meadow" (G1, island 1 of 8: Little Bots 1: Steps in Order).
// Topic: A program is steps in order: meet the Forward block
// Strands: PRG, ALG, SYS. Theme: meadow. Full brief: docs/botopia-islands.json ("21").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 21.
//   1. Tutorial (blocks, faded-copy): A ghost hand shows Nano rolling 2 tiles to the flag on a 1x4 path. The starter already has 1 Forward block; the child adds the last one. Palette: F only.
//   2. Practice (blocks, write-program): Three tiny straight paths of 3, 4 and 5 tiles (test maps); dots under the flag show the distance. The child places the right number of F blocks for each.
//   3. Twist (blocks, write-program): A gear sits on the path just before the flag; Nano picks it up by rolling over it, so gears are learned with no new block. 4-tile path.
//   4. Debug (blocks, fix-bug): The given program has 4 F blocks but the flag is 3 tiles away, so Nano rolls past and says 'oops'. Tap the extra block to remove it (it glows after one miss).
//   5. Boss (blocks, mini-project): A 5-tile meadow path with 2 gears. The child builds the whole program alone (par 5 is a star only). Confetti and Nano's happy dance.
//
// Adaptations (World 1 stops the moment Nano reaches the flag, so extra Forward blocks never lose):
//   - Practice: one program must win every test map, so paths of 3, 4 and 5 tiles would all be won by 5 blocks
//     and the counting would be lost. Instead all three paths are 3 tiles long but face three different ways
//     (east, north, west): the child counts the tiles and learns Forward always rolls the way Nano faces.
//   - Debug: 4 Forward blocks on a 3-tile path would still win (Nano stops on the flag). The bug is the other
//     way round: the program has one Forward block too FEW, so Nano stops short and the child adds the
//     missing block (the gap glows after one miss). Same idea: the number of steps matters.
//     (A backpack rule (parRequired) can't rescue the brief: the verifier needs the starter itself to lose a map.)
import type { AiCard, LevelDef } from "../levels.ts";

const card = (title: string, body: string, question: string, options: string[], answer: number, why: string): AiCard => ({
  title,
  body,
  question,
  options,
  answer,
  why,
});

export const ISLAND_21: LevelDef[] = [
  {
    little: true,
    kind: "code",
    title: "Two Steps Home",
    tag: "Tutorial",
    theme: "meadow",
    mission: "Hi, Nano! The flag is 2 tiles away. One Forward block is ready. Add one more and press Run!",
    learn: "A program is a list of steps. Nano does them one by one.",
    heights: ["......", ".1111.", "......"],
    objects: ["......", ".E.F..", "......"],
    palette: ["F"],
    par: 2,
    starter: "forward()",
    solution: "forward()\nforward()",
    hints: ["Count the tiles from Nano to the flag.", "Each Forward block rolls Nano 1 tile.", "Add 1 more Forward block. Then you have 2."],
    ai: card(
      "Robots follow steps",
      "Nano does not think by itself. It only does the steps you give it, one by one.",
      "Who tells Nano what to do?",
      ["🧒 You do", "🤖 Nano", "🌙 The moon"],
      0,
      "You give Nano the steps. Nano just follows them.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Three Little Paths",
    tag: "Practice",
    theme: "meadow",
    mission: "Three paths! Nano faces a new way on each one. Count the tiles. One program must work on all three.",
    learn: "Count the tiles, then use one Forward for each tile.",
    heights: ["......", ".1111.", "......"],
    objects: ["......", ".E..F.", "......"],
    tests: [
      {
        heights: ["...", ".1.", ".1.", ".1.", ".1.", "..."],
        objects: ["...", ".F.", "...", "...", ".N.", "..."],
      },
      {
        heights: ["111111", "111111", "111111"],
        objects: ["f..f..", ".F..W.", "..f..f"],
      },
    ],
    palette: ["F"],
    par: 3,
    solution: "forward()\nforward()\nforward()",
    hints: ["Look at all three paths. Count the tiles on each.", "Every path has the same number of tiles.", "Each path is 3 tiles. Use 3 Forward blocks."],
    ai: card(
      "Same steps, same job",
      "A robot does the same steps the same way, every time. It does not get bored and it does not skip a step.",
      "You give Nano 3 steps. How many does it do?",
      ["✅ Just three", "🔟 Ten", "🤷 It picks"],
      0,
      "Nano does just the steps you give it. Not more and not less.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Gear on the Way",
    tag: "Twist",
    theme: "meadow",
    mission: "A gear is on the path! Nano grabs it when it rolls over it. Get the gear, then the flag.",
    learn: "A goal on the way: roll over the gear to pick it up.",
    heights: ["111", "111", "111", "111", "111"],
    objects: ["fF.", ".G.", "T.f", "...", "fNT"],
    palette: ["F"],
    par: 4,
    solution: "forward()\nforward()\nforward()\nforward()",
    hints: ["The gear is on the way to the flag.", "Count the tiles up to the flag. The gear is one of them.", "Use 4 Forward blocks."],
    ai: card(
      "Steps, not wishes",
      "Nano gets the gear only because your steps roll it there. Nano has no wishes. It just follows steps.",
      "Why does Nano get the gear?",
      ["⚙️ Rolled over", "💭 Wanted it"],
      0,
      "Your steps took Nano over the gear. Robots follow steps. They do not want things.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "One Step Short",
    tag: "Debug",
    theme: "farm",
    mission: "Oops! Nano stops before the flag. One block is missing. Find it and add it!",
    learn: "Too few steps and Nano stops short. Every step counts.",
    heights: ["11111", "11111", "11111"],
    objects: ["CCC..", "E..F.", "CCC.."],
    palette: ["F"],
    par: 3,
    starter: "forward()\nforward()",
    solution: "forward()\nforward()\nforward()",
    hints: ["Press Run. Where does Nano stop?", "Count the tiles to the flag. Count the blocks too.", "The flag is 3 tiles away. Add 1 more Forward."],
    ai: card(
      "Robots can't guess",
      "Nano will not fix a mistake by itself. If a step is missing, Nano just stops. You must add the step.",
      "A step is missing. What does Nano do?",
      ["🛑 It stops", "🧠 It guesses"],
      0,
      "Robots do not guess what you mean. They only do the steps they have.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Meadow Gear Run",
    tag: "Boss",
    theme: "meadow",
    mission: "Big day! Roll down the hill, grab both gears and reach the flag. You build it all!",
    learn: "Plan all the steps in order, from start to flag.",
    heights: ["11211", "11111", "11111", "11111", "11111", "11111"],
    objects: ["T.S.f", "f...T", "..G..", "T...f", "..G..", "f.F.T"],
    palette: ["F"],
    par: 5,
    solution: "forward()\nforward()\nforward()\nforward()\nforward()",
    hints: ["Nano can roll down the little hill. No new block!", "Count every tile from Nano to the flag.", "There are 5 tiles. Use 5 Forward blocks."],
    ai: card(
      "Steps in order",
      "Your morning has steps: wake up, brush, eat. Nano has steps too. Robots do them in the order you give.",
      "Nano's steps are mixed up. What happens?",
      ["😵 Mixed up", "✨ All fixed"],
      0,
      "Robots follow the order you give. Mixed-up steps make a mixed-up job.",
    ),
  },
];
