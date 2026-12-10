// Island 24 "Picnic Point" (G1, island 4 of 8: Little Bots 1: Steps in Order).
// Topic: Review: forward, turns and jumps; predict before you run
// Strands: PRG, ALG, DBG, SEC. Theme: harbor. Full brief: docs/botopia-islands.json ("24").
//   1. Tutorial (NEW_KIND:predict, predict-output): Tap mode: the read-only program F F R F is shown on a dock map. The child taps the tile where Nano will stop, then watches it run in Step mode. A wrong tap replays gently, then asks again on a sibling map.
//   2. Practice (blocks, parsons): Five shuffled blocks (F, F, L, J, F) for a dock path with a turn and a step. Drag them into order.
//   3. Twist (blocks, write-program): The Twirl Garden boss path flipped left to right. The child notices every turn must swap and writes the program.
//   4. Debug (blocks, fix-bug): A program for a path with a ledge is missing its J, so Nano stops below the step. Add the missing block in the right place.
//   5. Boss (blocks, write-program): Deliver 3 picnic gears along the pier with one turn and one jump: 7-8 blocks, optional par star.
// Notes: the Tutorial asks for the end tile on one dock map with 3 picture choices (a predict level has
// no "sibling map" retry, so a wrong tap just lets the child try again on the same map). The Practice
// "parsons" level gives the five blocks as a shuffled starter that the child drags into order.
// The Twist cannot show the Twirl Garden map next to its mirror, so it starts with the blocks for a
// right-turning garden (F F R F F R F F); the child sees they fail here and swaps every turn.
import type { LevelDef } from "../levels.ts";

const F = "forward()";
const L = "left()";
const R = "right()";
const J = "jump()";
const prog = (...steps: string[]) => steps.join("\n");

export const ISLAND_24: LevelDef[] = [
  {
    kind: "predict",
    little: true,
    title: "Where Will Nano Stop?",
    tag: "Tutorial",
    theme: "harbor",
    mission: "Read the blocks first. Then tap the tile where Nano will stop. Is it the flag?",
    learn: "Think first: follow each block with your finger, then run.",
    view: "blocks",
    program: prog(F, F, R, F),
    ask: "end_tile",
    choices: ["3,0", "2,1", "3,1"],
    heights: ["11111", "..11.", "..1.."],
    objects: ["E....", "...F.", "....."],
    hints: [
      "Put your finger on Nano. Move it one tile for each Forward.",
      "After two Forwards, Nano turns right. A turn does not move it.",
      "One more Forward after the turn. Nano stops next to the flag!",
    ],
    ai: {
      title: "The picnic basket",
      body: "Some things about you are like food in a closed picnic basket: your name, home, school and password. Keep the lid shut online.",
      question: "Which one is a secret to keep?",
      options: ["🔑 Password", "🌈 Fav colour"],
      answer: 0,
      why: "Your password is a secret key. Keep it in the closed basket!",
    },
  },
  {
    kind: "code",
    little: true,
    title: "Mixed-Up Dock",
    tag: "Practice",
    theme: "harbor",
    mission: "Oh no, the blocks got mixed up! Drag them into the right order so Nano gets to the flag.",
    learn: "Order matters. The same blocks in a new order do a new thing.",
    heights: ["..2", "..2", "111"],
    objects: ["..F", "...", "E.."],
    palette: ["F", "L", "J"],
    par: 5,
    starter: prog(J, F, L, F, F),
    solution: prog(F, F, L, J, F),
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "jump()\njump()\nleft()\njump()\njump()",
    ],
    hints: [
      "What does Nano need to do first? Look at the dock.",
      "Roll to the end of the dock. Then turn left.",
      "Forward, Forward, Left, Jump, Forward.",
    ],
    ai: {
      title: "Names stay home",
      body: "A game may ask for a name. Use a fun nickname, not your real full name.",
      question: "What name is good for a game?",
      options: ["🦖 Dino Kid", "📛 Full name"],
      answer: 0,
      why: "A nickname is fun, and your real name stays safe in the basket.",
    },
  },
  {
    kind: "code",
    little: true,
    title: "Mirror Garden",
    tag: "Twist",
    theme: "city",
    mission: "These blocks fit a garden that turns right. This garden is its mirror twin! Fix them to get 3 gears.",
    learn: "In a mirror, left and right swap places.",
    heights: [".....", ".111.", ".111.", ".111.", "....."],
    objects: [".....", ".STF.", ".GTG.", "..G..", "....."],
    palette: ["F", "L", "R"],
    par: 8,
    starter: prog(F, F, R, F, F, R, F, F),
    solution: prog(F, F, L, F, F, L, F, F),
    mustFail: [prog(F, F, R, F, F, R, F, F), prog(F, F, L, F, F, R, F, F)],
    hints: [
      "Tap Run. Where does Nano go the wrong way?",
      "In a mirror, every Right turn becomes a Left turn.",
      "Swap both Right blocks for Left blocks.",
    ],
    ai: {
      title: "Where do you live?",
      body: "Your home address is only for people you know and trust in real life. Do not type it in a game or a chat.",
      question: "A game chat asks where you live. What do you do?",
      options: ["🤐 Keep it", "🏠 Tell it"],
      answer: 0,
      why: "Keep the basket closed! Your home stays a secret online.",
    },
  },
  {
    kind: "code",
    little: true,
    title: "Stuck at the Step",
    tag: "Debug",
    theme: "harbor",
    mission: "Nano bumps into a step and stops. One block is missing! Add it in the right place.",
    learn: "A missing block is a bug too. Step shows where Nano gets stuck.",
    heights: ["11..", ".1..", ".2..", ".22."],
    objects: ["E...", "....", "....", "..F."],
    palette: ["F", "L", "R", "J"],
    par: 7,
    starter: prog(F, R, F, F, L, F),
    solution: prog(F, R, F, J, F, L, F),
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "jump()\nright()\njump()\njump()\njump()\nleft()\njump()",
    ],
    hints: [
      "Tap Step. Where does Nano get stuck?",
      "The tall tile needs a Jump, not a Forward.",
      "Add Jump just before the third Forward.",
    ],
    ai: {
      title: "Oops? Tell a grown-up",
      body: "If you typed your name or school by mistake, that is OK. Tell a grown-up you trust. They can help fix it.",
      question: "You shared your school by mistake. What now?",
      options: ["🗣️ Tell grown-up", "🙈 Hide it"],
      answer: 0,
      why: "Telling a grown-up is brave. They help you fix it, like fixing a bug.",
    },
  },
  {
    kind: "code",
    little: true,
    title: "Picnic Delivery",
    tag: "Boss",
    theme: "harbor",
    mission: "Bring 3 picnic gears down the pier to the flag! Roll, jump and turn. Can you do it in 7 blocks?",
    learn: "Forward, turns and jumps work together in one program.",
    heights: ["....2", "....2", "11122"],
    objects: ["....F", "....G", "EG.G."],
    palette: ["F", "L", "R", "J"],
    par: 7,
    solution: prog(F, F, J, F, L, F, F),
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "jump()\njump()\njump()\njump()\nleft()\njump()\njump()",
    ],
    hints: [
      "Point at each tile on the pier. Is it tall or flat?",
      "Jump up the step. Turn left at the end of the pier.",
      "Forward 2, Jump, Forward, Left, Forward 2.",
    ],
    ai: {
      title: "Robots and secrets",
      body: "Chat robots and apps can keep what you type. So keep your secrets in the basket, even with a friendly robot.",
      question: "A chat robot asks for your password. What do you do?",
      options: ["🧺 Keep it", "💬 Type it"],
      answer: 0,
      why: "Never give your password to a chat robot. Only a grown-up you trust may help with it.",
    },
  },
];
