// Island 23 "Hop Hill" (G1, island 3 of 8: Little Bots 1: Steps in Order).
// Topic: Jump climbs Nano up one step
// Strands: PRG, MTH, DES. Theme: forest. Full brief: docs/botopia-islands.json ("23").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 23.
//   1. Tutorial (blocks, faded-copy): Nano must step onto a one-block ledge with the flag on top. Starter: F J, the child adds the last F. Palette: F, J.
//   2. Practice (blocks, parsons): Blocks J, F, F, J for a 2-step staircase are given scrambled; the child drags them into order. No extra blocks.
//   3. Twist (blocks, write-program): A staircase that turns at the top, with a gear on the landing (about F J F R J F). Palette: F, L, R, J.
//   4. Debug (blocks, fix-bug): The given program uses F where a step needs J, so Nano bumps the step. Tap the block and swap it for J.
//   5. Boss (blocks, mini-project): The avatar taps the ore, then taps the build spot to place a bridge over a stream (tap-to-place). Then the child programs Nano across the bridge and up two steps (about 6 blocks).
import type { AiCard, LevelDef } from "../levels.ts";

// Map legend: see levels.ts. Rows run north to south; 'E' is Nano facing east.
// Practice note: the engine has no Parsons (drag-only) mode, so the Practice level gives the four
// blocks J F F J as a scrambled starter. The child drags them into order; nothing extra is needed.

const card = (title: string, body: string, question: string, options: string[], answer: number, why: string): AiCard => ({
  title,
  body,
  question,
  options,
  answer,
  why,
});

export const ISLAND_23: LevelDef[] = [
  {
    little: true,
    kind: "code",
    title: "Up on the Ledge",
    tag: "Tutorial",
    theme: "forest",
    mission: "A ledge is in the way! Forward and Jump are ready. Add one more block to reach the flag.",
    learn: "Jump climbs Nano up one step.",
    heights: ["11111", "11221", "11111"],
    objects: ["..T..", "E..F.", "P...f"],
    palette: ["F", "J"],
    par: 3,
    starter: "forward()\njump()",
    solution: "forward()\njump()\nforward()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "jump()\njump()\njump()",
    ],
    hints: [
      "Tap Run and watch where Nano stops.",
      "Nano is up on the ledge. The flag is one more tile.",
      "Add one Forward block at the end.",
    ],
    ai: card(
      "Plan first",
      "Engineers make a plan before they build. You can plan too: look at the path and count the tiles first.",
      "What is good to do before you build?",
      ["📝 Plan it", "🙈 Just guess"],
      0,
      "A plan helps you get it right. Look, count, then build!",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Stair Shuffle",
    tag: "Practice",
    theme: "forest",
    mission: "The blocks got all mixed up! Drag them into the right order so Nano can climb the stairs.",
    learn: "Order matters: Jump for a step up, Forward for flat ground.",
    heights: [".12223.", ".12223.", ".12223."],
    objects: [".T...T.", ".E...F.", ".P....."],
    palette: ["F", "J"],
    par: 4,
    starter: "forward()\njump()\njump()\nforward()",
    solution: "jump()\nforward()\nforward()\njump()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "jump()\njump()\njump()\njump()",
    ],
    hints: [
      "Look at the first tile. Is it flat, or a step up?",
      "Start with Jump. Then roll along the flat top.",
      "The order is Jump, Forward, Forward, Jump.",
    ],
    ai: card(
      "Draw your path",
      "Before you code, trace Nano's path with your finger. Say 'up' or 'flat' for each tile. That is a plan!",
      "How can you plan Nano's path?",
      ["👉 Trace it", "😴 Nap"],
      0,
      "Tracing the path shows each step, so you know which block comes next.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Turn at the Top",
    tag: "Twist",
    theme: "forest",
    mission: "Climb up, grab the gear at the top, then turn and climb again to reach the flag!",
    learn: "Jump and Turn blocks work together in one plan.",
    heights: ["111111", "112221", "...3..", "...33."],
    objects: ["TP.f.T", "E..G..", "......", "...FT."],
    palette: ["F", "L", "R", "J"],
    par: 6,
    solution: "forward()\njump()\nforward()\nright()\njump()\nforward()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "jump()\njump()\njump()\nright()\njump()\njump()",
    ],
    hints: [
      "Trace the path with your finger first.",
      "Get the gear, then turn right to face the next step.",
      "Forward, Jump, Forward, Turn Right, Jump, Forward.",
    ],
    ai: card(
      "Plans show turns",
      "Houses and bridges start as drawings. The drawing shows where things go up and where they turn.",
      "What shows where a house will go?",
      ["📐 A drawing", "🎲 Dice roll"],
      0,
      "A drawing is a plan. Builders look at it so every part goes in the right place.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Bump on the Hill",
    tag: "Debug",
    theme: "forest",
    mission: "Nano bumps into a step and stops! One block is wrong. Find it and fix it.",
    learn: "Use Jump to go up a step. Forward can roll down.",
    heights: ["1122111", "1233211", "1122111"],
    objects: ["T.....T", "E....F.", "P..f..T"],
    palette: ["F", "L", "R", "J"],
    par: 5,
    starter: "jump()\nforward()\nforward()\nforward()\nforward()",
    solution: "jump()\njump()\nforward()\nforward()\nforward()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "jump()\njump()\njump()\njump()\njump()",
    ],
    hints: [
      "Tap Step. Watch where Nano bumps.",
      "Nano bumps on a step up. A step up needs a Jump.",
      "Swap the first Forward for a Jump.",
    ],
    ai: card(
      "Check the plan",
      "When something goes wrong, engineers look at their plan again. They find the one wrong part and fix it.",
      "Nano bumped a step. What do you check?",
      ["🔍 That step", "🎨 The colours"],
      0,
      "The bump shows you where to look. Check the block for that step.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Bridge to the Top",
    tag: "Boss",
    theme: "forest",
    mission: "Tap the ore, then tap the glowing spot to make a bridge. Then help Nano cross and climb!",
    learn: "Plan the path, build the bridge, then code Nano to cross and climb.",
    heights: ["11.1233", "11.1233", "11.1233", "11.1111"],
    objects: ["Q.....T", ".......", "E.B...F", "P..f..."],
    buildHeight: 1,
    palette: ["F", "L", "R", "J"],
    par: 6,
    solution: "forward()\nforward()\nforward()\njump()\njump()\nforward()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "jump()\njump()\njump()\njump()\njump()\njump()",
    ],
    hints: [
      "Build the bridge first: tap the ore, then the glowing water.",
      "Cross the bridge with Forward. Then climb the steps.",
      "Forward 3 times, Jump 2 times, then Forward once.",
    ],
    ai: card(
      "Plan, build, test",
      "Engineers plan, then build, then test. You planned the bridge, built it, and Nano tested it!",
      "What do engineers do first?",
      ["📝 Plan", "🧱 Build", "🧪 Test"],
      0,
      "First a plan, then the build, then a test to check it works.",
    ),
  },
];
