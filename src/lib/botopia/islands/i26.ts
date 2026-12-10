// Island 26 "Wobble Maze" (G1, island 6 of 8: Little Bots 1: Steps in Order).
// Topic: Bugs are clues: step one block at a time to find where Nano goes wrong
// Strands: DBG, ALG, IMP. Theme: maze. Full brief: docs/botopia-islands.json ("26").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 26.
//   1. Tutorial (blocks, trace): A lineOnly maze with a given 5-block program. The child presses Step; Nano stops where its trail leaves the green path, and that block glows. Swap it. (Needs the littleBots Step button.)
//   2. Practice (NEW_KIND:predict, predict-output): Tap mode: a 6-block program on a maze path. The child taps the tile where Nano will first leave the path, then checks with Step.
//   3. Twist (blocks, fix-bug): One block is missing (a forgotten F before a turn). Find where and add it; a rock on the route revisits the Pebble Pit mine/jump choice.
//   4. Debug (blocks, fix-bug): A 7-block program with a jump, a turn and a mine has one wrong turn. Find it with Step and fix it.
//   5. Boss (blocks, write-program): A lineOnly maze with 2 dead ends. Write about 8 blocks that follow the path tiles to the flag; Step is available to check.
//
// Notes on the build:
// - Little Bots get the Step button on every code level. The glowing "wrong block" is shown on Debug
//   levels only, so the Tutorial teaches the swap with Step and a mission that says "watch Nano"
//   (the glow itself comes back on level 4).
// - On a lineOnly map Nano stops on the last path tile before it would step off, so the Practice
//   level asks for that tile ("where does Nano get stuck?") with the end_tile question.
// - Maps are x = column (left to right), z = row (top to bottom).
import type { LevelDef } from "../levels.ts";

export const ISLAND_26: LevelDef[] = [
  // 1. Tutorial: a ready-made 5-block program with one wrong turn on a glowing path.
  {
    little: true,
    kind: "code",
    title: "Off the Path!",
    tag: "Tutorial",
    theme: "maze",
    lineOnly: true,
    mission: "Nano must stay on the path. Tap Step to go one block at a time. Find the wrong turn and swap it!",
    learn: "Step runs one block at a time, so you can see where Nano goes wrong.",
    heights: ["11111", "11111", "11111", "11111"],
    objects: [
      ".....",
      "Ell..",
      "H.l.H",
      "..F..",
    ],
    palette: ["F", "L", "R"],
    par: 5,
    starter: "forward()\nforward()\nleft()\nforward()\nforward()",
    solution: "forward()\nforward()\nright()\nforward()\nforward()",
    hints: [
      "Tap Step. Watch Nano after each block.",
      "Nano turns at the corner. Which way is the path?",
      "Swap the Left block for a Right block.",
    ],
    ai: {
      title: "Stop and tell",
      body: "Sometimes a game or video online feels bad or scary. That is not your fault. Stop and tell a grown-up you trust.",
      question: "Something online feels scary. What do you do?",
      options: ["🛑 Stop, tell", "🙈 Hide it"],
      answer: 0,
      why: "Stop, then tell a grown-up you trust. They can help you, just like Step helps you find a bug.",
    },
  },

  // 2. Practice: read a 6-block program and predict where Nano gets stuck (it leaves the path).
  {
    little: true,
    kind: "predict",
    title: "Where Does It Stop?",
    tag: "Practice",
    theme: "maze",
    lineOnly: true,
    mission: "Read Nano's blocks. One block sends Nano off the path! Tap the tile where Nano gets stuck.",
    learn: "You can find a bug by reading the blocks one by one.",
    heights: ["11111", "11111", "11111", "11111"],
    objects: [
      "Ell..",
      "H.l.H",
      "..llF",
      "H....",
    ],
    view: "blocks",
    program: "forward()\nforward()\nright()\nforward()\nleft()\nforward()",
    ask: "end_tile",
    question: "Where does Nano get stuck?",
    choices: ["2,1", "2,2", "4,2"],
    hints: [
      "Put your finger on Nano. Move it one tile for each Forward.",
      "After the Right turn, Nano goes down one tile, then turns left.",
      "The last Forward leaves the path. Nano stops just below the corner.",
    ],
    ai: {
      title: "Trusted grown-ups",
      body: "A trusted grown-up is someone who keeps you safe, like a parent or a teacher. A person you only met online is not one.",
      question: "Who is a trusted grown-up?",
      options: ["👩‍🏫 My teacher", "👤 Online stranger"],
      answer: 0,
      why: "A parent or a teacher is a trusted grown-up. Someone you only know online is a stranger.",
    },
  },

  // 3. Twist: one Forward is missing before the turn; a rock to mine and a step to jump revisit Pebble Pit.
  {
    little: true,
    kind: "code",
    title: "The Lost Step",
    tag: "Twist",
    theme: "maze",
    mission: "Nano bumps a hedge! One Forward block is missing. Tap Step to find the spot, then add it.",
    learn: "A bug can be a missing block. Step shows where it should go.",
    heights: ["1111", "1111", "1221", "1111"],
    objects: [
      "SHHH",
      "RHHH",
      "..FH",
      "HHHH",
    ],
    palette: ["F", "L", "R", "J", "M"],
    par: 6,
    starter: "mine()\nforward()\nleft()\njump()\nforward()",
    solution: "mine()\nforward()\nforward()\nleft()\njump()\nforward()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "mine()\njump()\njump()\nleft()\njump()\njump()",
    ],
    hints: [
      "Tap Step. Where does Nano turn?",
      "Nano turns one tile too soon. It needs one more step down.",
      "Add a Forward block just before the Left block.",
    ],
    ai: {
      title: "Tricky pop-ups",
      body: "A box pops up: 'You win a prize! Tap now!' Pop-ups like this can be tricks.",
      question: "A pop-up says you won a prize. What do you do?",
      options: ["🛑 Ask grown-ups", "👆 Tap it"],
      answer: 0,
      why: "Do not tap. Stop and ask a grown-up you trust. Real prizes do not pop up like that.",
    },
  },

  // 4. Debug: 7 blocks with a jump, a mine and one wrong turn (the wrong block glows after a failed run).
  {
    little: true,
    kind: "code",
    title: "Hedge Hop",
    tag: "Debug",
    theme: "maze",
    mission: "Nano jumps, mines a rock and turns. One block is wrong! Step to find it, then fix it.",
    learn: "Check one block at a time. The first wrong block is the bug.",
    heights: ["11121", "11121", "11221", "11111"],
    objects: [
      "HHHFH",
      "HHH.H",
      "E..RH",
      "HHHHH",
    ],
    palette: ["F", "L", "R", "J", "M"],
    par: 7,
    starter: "forward()\njump()\nmine()\nforward()\nright()\nforward()\nforward()",
    solution: "forward()\njump()\nmine()\nforward()\nleft()\nforward()\nforward()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "jump()\njump()\nmine()\njump()\nleft()\njump()\njump()",
    ],
    hints: [
      "Tap Step. Stop when Nano bumps a hedge.",
      "The jump and the mine work. Which way is the flag after the rock?",
      "Swap the Right block for a Left block.",
    ],
    ai: {
      title: "Mean messages",
      body: "Sometimes a message online is mean or makes you feel bad. Do not send a mean one back.",
      question: "You get a mean message. What do you do?",
      options: ["🗣️ Tell grown-ups", "😠 Be mean", "🤐 Keep secret"],
      answer: 0,
      why: "Tell a grown-up you trust. Being mean back or keeping it secret does not help you.",
    },
  },

  // 5. Boss: write the program yourself on a path with 2 dead ends.
  {
    little: true,
    kind: "code",
    title: "Wobble Maze",
    tag: "Boss",
    theme: "maze",
    lineOnly: true,
    mission: "Walk the maze path to the flag! Two paths are dead ends. Write your blocks, then Step to check.",
    learn: "Plan the path, write the blocks, and Step to check each one.",
    heights: ["111111", "111111", "111111", "111111", "111111"],
    objects: [
      "Ellll.",
      "H.l..H",
      "..l...",
      "..llF.",
      "H.l..H",
    ],
    palette: ["F", "L", "R"],
    par: 9,
    solution: "forward()\nforward()\nright()\nforward()\nforward()\nforward()\nleft()\nforward()\nforward()",
    hints: [
      "Trace the path with your finger, from Nano to the flag.",
      "Do not go straight on at the corners. Those paths end.",
      "2 Forward, Right, 3 Forward, Left, 2 Forward.",
    ],
    ai: {
      title: "You are not in trouble",
      body: "If you see a scary video or picture, telling a grown-up is brave. You did the right thing.",
      question: "You tell a grown-up about a scary video. Are you in trouble?",
      options: ["😊 No", "😟 Yes"],
      answer: 0,
      why: "You are not in trouble. Telling helps the grown-up keep you safe, and that is a good thing.",
    },
  },
];
