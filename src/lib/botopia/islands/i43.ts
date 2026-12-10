// Island 43 "Bug Detective Hall" (G3, island 7 of 8: Little Bots 3: Tricks, Sensors and Signals).
// Topic: Debugging routine: read, predict, test, change one thing. Remix a friend's program and give credit
// Strands: DBG, DES, IMP. Theme: hall. Full brief: docs/botopia-islands.json ("43").
//   1. Tutorial (NEW_KIND:predict, predict-output): Tap mode: a 6-block program with a trick. Tap the end tile, then check with Step (the first half of the routine).
//   2. Practice (blocks, fix-bug): A program passes test map A but fails B because it counts (repeat 4) where the hall lengths differ. Change one thing.
//   3. Twist (blocks, refactor-to-par): NPC Pip's working program is given. Change it so Nano also collects 2 new gears, keeping Pip's My Move. A credit sticker shows Pip's name.
//   4. Debug (blocks, fix-bug): The if checks at_flag instead of rock_ahead, so Nano bumps rocks. Swap the sensor.
//   5. Boss (blocks, test-cases): A program passes 2 of 3 test maps. Run each map, see which fails, then fix the program so all three pass.
//
// Adaptations:
// - Level 3: the engine has no credit-sticker object, so Pip's credit is in the mission ("Made by Pip")
//   and in the AI card. Pip's My Move is given in the starter; the par (7) is only reached by keeping it
//   (the same path without My Move needs 10 blocks; Repeat is not offered).
// - Level 5: the bug is a moved block inside Pip's My Move (forward before the rock check), so the
//   program only breaks on the map where a rock sits right in front of Nano at the start.
import type { AiCard, LevelDef } from "../levels.ts";

const card = (title: string, body: string, question: string, options: string[], answer: number, why: string, whyEach?: string[]): AiCard => ({
  title,
  body,
  question,
  options,
  answer,
  why,
  ...(whyEach ? { whyEach } : {}),
});

/** A straight hall: a wall row, the walk row, a wall row. */
const hall = (walk: string) => {
  const w = walk.length;
  return {
    heights: ["1".repeat(w), "1".repeat(w), "1".repeat(w)],
    objects: ["H".repeat(w), walk, "H".repeat(w)],
  };
};

export const ISLAND_43: LevelDef[] = [
  {
    kind: "predict",
    little: true,
    title: "Read and Guess",
    tag: "Tutorial",
    theme: "hall",
    mission: "Read Pip's blocks. Where will Nano stop? Tap that tile. Then tap Step to check!",
    learn: "A bug detective reads first, then guesses, then checks.",
    view: "blocks",
    program: "def my_move():\n    forward()\n    forward()\n    right()\nmy_move()\nmy_move()\nforward()",
    ask: "end_tile",
    choices: ["0,2", "1,2", "2,2"],
    heights: ["111", "111", "111"],
    objects: ["E..", "...", "F.."],
    hints: [
      "Put your finger on Nano. Move it one block at a time.",
      "My Move is 2 steps and a turn. Nano does it 2 times.",
      "2 My Moves means 2 turns. Which way does Nano face for the last step?",
    ],
    ai: card(
      "Ask your friend",
      "Pip shared this program with you. If a part is hard to read, you can ask Pip. Friends help each other learn.",
      "You do not get Pip's My Move. What can you do?",
      ["🙋 Ask Pip", "🙈 Skip it"],
      0,
      "Pip made it, so Pip can explain it. Asking is smart, and then you both learn.",
    ),
  },
  {
    kind: "code",
    little: true,
    title: "Long Hall, Short Hall",
    tag: "Practice",
    theme: "hall",
    mission: "Pip's program works in Hall A but not in Hall B. The halls are not the same size. Change one block!",
    learn: "If the halls are not the same size, repeat until the flag.",
    ...hall("E...F"),
    tests: [hall("E.....F")],
    palette: ["F", "rep", "until"],
    par: 2,
    starter: "for i in range(4):\n    forward()",
    solution: "while not at_flag():\n    forward()",
    hints: [
      "Run it. Watch Hall B. Where does Nano stop?",
      "Repeat 4 does 4 steps. Hall B needs more.",
      "Swap Repeat 4 for Repeat until flag.",
    ],
    ai: card(
      "Driver and navigator",
      "Two friends can code together. The driver moves the blocks. The navigator watches and helps. Then you swap!",
      "Who moves the blocks?",
      ["🚗 Driver", "🧭 Navigator"],
      0,
      "The driver moves the blocks. The navigator looks for bugs. Take turns!",
    ),
  },
  {
    kind: "code",
    little: true,
    title: "Pip's Stairs Remix",
    tag: "Twist",
    theme: "hall",
    mission: "Made by Pip! Pip's My Move climbs the stairs. Now the hall turns. Keep Pip's trick. Get 2 gears and the flag.",
    learn: "A remix keeps a friend's trick and adds something new.",
    heights: ["1112223", "......3", "......3", "......4"],
    objects: ["E......", "......G", "......G", "......F"],
    palette: ["F", "J", "L", "R", "fn"],
    par: 7,
    starter: "def my_move():\n    forward()\n    forward()\n    jump()\nmy_move()\nmy_move()",
    solution: "def my_move():\n    forward()\n    forward()\n    jump()\nmy_move()\nmy_move()\nright()\nmy_move()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "def my_move():\n    jump()\n    jump()\n    jump()\nmy_move()\nmy_move()\nright()\nmy_move()",
    ],
    hints: [
      "Run Pip's program. Where does Nano stop now?",
      "Nano must turn to go down the new hall.",
      "Add a right turn, then one more My Move.",
    ],
    ai: card(
      "Say whose idea it was",
      "When you change a friend's game, that is a remix. It is kind to say: this idea came from my friend.",
      "You remix Pip's game. What do you say?",
      ["🙌 Pip's idea", "🤫 Say nothing", "😎 All mine"],
      0,
      "Pip made the trick, so say so. Giving credit is fair and kind.",
    ),
  },
  {
    kind: "code",
    little: true,
    title: "Bump! Wrong Sensor",
    tag: "Debug",
    theme: "hall",
    mission: "Nano bumps into rocks! The If looks for the wrong thing. Find it and fix it.",
    learn: "Change one thing, then test again. The If must check the right sensor.",
    ...hall("E..R.R.F"),
    tests: [hall("ER...RF")],
    palette: ["F", "M", "until", "if"],
    conds: ["rockAhead", "atFlag"],
    par: 4,
    starter: "while not at_flag():\n    if at_flag():\n        mine()\n    forward()",
    solution: "while not at_flag():\n    if rock_ahead():\n        mine()\n    forward()",
    mustFail: [
      // Mine at every step: Mine with no rock ahead stops the run
      "while not at_flag():\n    mine()\n    forward()",
    ],
    hints: [
      "Tap Step. Does Nano ever mine?",
      "Look at the If block. What does it look for?",
      "Swap the flag sensor in the If for the rock sensor.",
    ],
    ai: card(
      "Swap seats",
      "You were the driver. Now let your friend drive, and you be the navigator. A navigator has fresh eyes for bugs!",
      "You fixed the bug as driver. What next?",
      ["🔄 Swap seats", "🙅 Keep driving"],
      0,
      "Taking turns is fair. Both friends learn to drive and to spot bugs.",
    ),
  },
  {
    kind: "code",
    little: true,
    title: "Which Map Breaks?",
    tag: "Boss",
    theme: "hall",
    mission: "Pip's Rock Hop works on 2 maps, but 1 map breaks it. Test every map. Find the bad one, then fix it!",
    learn: "Test every map. One bad map shows the bug.",
    ...hall("E..R..F"),
    tests: [
      {
        heights: ["111", "111", "111", "111", "111", "111", "111", "111"],
        objects: ["HSH", "H.H", "H.H", "H.H", "HRH", "HRH", "H.H", "HFH"],
      },
      hall("ER...F"),
    ],
    palette: ["F", "M", "until", "if", "fn"],
    conds: ["rockAhead", "atFlag"],
    par: 5,
    starter: "def my_move():\n    forward()\n    if rock_ahead():\n        mine()\nwhile not at_flag():\n    my_move()",
    solution: "def my_move():\n    if rock_ahead():\n        mine()\n    forward()\nwhile not at_flag():\n    my_move()",
    mustFail: [
      // Mine at every step: Mine with no rock ahead stops the run
      "def my_move():\n    mine()\n    forward()\nwhile not at_flag():\n    my_move()",
    ],
    hints: [
      "Run it. Watch each map. Which one goes bump?",
      "On that map the rock is right next to Nano at the start.",
      "In My Move, check for a rock first. Then move forward.",
    ],
    ai: card(
      "Fix it, then say thanks",
      "You fixed Pip's Rock Hop. Pip made the trick, and you made it better. You can both be proud!",
      "Who gets the credit?",
      ["🤝 Both", "😎 Only me", "🙈 Nobody"],
      0,
      "Pip made the trick and you fixed it. Say both names!",
    ),
  },
];
