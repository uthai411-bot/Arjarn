// Botopia — Island 1 "Sprout Isle" (Phase 1). Pure data + parser, no browser APIs, no path
// aliases: scripts/verify-botopia.mjs imports this file directly with Node.
//
// Map legend
//   heights:  '.' = water (0), '1'..'9' = number of blocks in that column (Nano stands on top)
//   objects:  'N' 'E' 'S' 'W'  Nano's start and facing
//             'F' flag          'G' gear Nano must collect      'L' Lost Gear (avatar collectible)
//             'P' player start  'B' build spot (water; the player places one block there)
//             'Q' ore block on top of the column (the player mines it for building)
//             'T' tree          'f' flowers (decoration)        '.' nothing

export type Cmd = "F" | "L" | "R" | "J";
/** 0 = north (-z), 1 = east (+x), 2 = south (+z), 3 = west (-x) */
export type Dir = 0 | 1 | 2 | 3;

export interface AiCard {
  title: string;
  body: string;
  question: string;
  options: string[];
  answer: number;
  why: string;
}

export interface BotLevel {
  n: number;
  title: string;
  tag: "Tutorial" | "Practice" | "Twist" | "Debug" | "Boss";
  mission: string;
  learn: string;
  heights: string[];
  objects: string[];
  palette: Cmd[];
  /** Fewest blocks that can solve the level (checked by verify:botopia). */
  par: number;
  /** Debug levels start with this (buggy) program already in the editor. */
  starter?: Cmd[];
  /** Top height of a build spot once a block is placed on it. */
  buildHeight?: number;
  hints: [string, string, string];
  ai: AiCard;
}

export const CMD_LABEL: Record<Cmd, string> = {
  F: "Move forward",
  L: "Turn left",
  R: "Turn right",
  J: "Jump forward",
};

export const ISLAND1: BotLevel[] = [
  {
    n: 1,
    title: "Wake Up, Nano!",
    tag: "Tutorial",
    mission:
      "Nano is a brand-new robot. It can't do anything until you give it a program. Get Nano to the flag!",
    learn: "A program is a list of instructions that runs in order.",
    heights: [
      "...........",
      "..1111111..",
      ".111111111.",
      ".111111111.",
      ".111111112.",
      "..1111123..",
      "...........",
    ],
    objects: [
      "...........",
      "..T.....T..",
      "..P........",
      "...E...F...",
      "...........",
      ".....f..L..",
      "...........",
    ],
    palette: ["F"],
    par: 4,
    hints: [
      "Count the squares between Nano and the flag.",
      "Nano is already facing the flag. You only need Move forward blocks.",
      "Use 4 Move forward blocks, then press Run.",
    ],
    ai: {
      title: "Sense → Think → Act",
      body:
        "Every robot does three things. It SENSES the world with sensors. It THINKS about what to do with its program. Then it ACTS: its motors make it move. You just wrote Nano's 'think' part!",
      question: "Which part of Nano is the ACT part?",
      options: ["The motors and wheels", "The program you wrote", "The light sensor"],
      answer: 0,
      why: "Motors and wheels make Nano move. Moving is acting.",
    },
  },
  {
    n: 2,
    title: "Turn the Corner",
    tag: "Practice",
    mission: "Trees are in the way! Teach Nano to turn so it can walk around them to the flag.",
    learn: "Direction matters. Left and right depend on which way the robot is facing.",
    heights: [
      "..........",
      ".11111111.",
      ".11111112.",
      ".11111113.",
      ".11111111.",
      ".11111111.",
      "..........",
    ],
    objects: [
      "..........",
      ".E...T....",
      ".P..T.....",
      "...T....L.",
      "......F...",
      "..........",
      "..........",
    ],
    palette: ["F", "L", "R"],
    par: 10,
    hints: [
      "Imagine you are Nano. Which way are you facing after each turn?",
      "Walk one step, go down past the trees, then turn towards the flag.",
      "Move forward, turn right, move forward 3 times, turn left, then move forward 4 times.",
    ],
    ai: {
      title: "Robots do exactly what you say",
      body:
        "Nano never guesses what you mean. If you say 'turn right' but you meant left, Nano turns right! Computers follow instructions exactly, one by one, in order.",
      question: "Your robot turned the wrong way. What is the most likely reason?",
      options: [
        "The robot was being naughty",
        "The program had the wrong instruction",
        "The robot was tired",
      ],
      answer: 1,
      why: "Robots have no feelings and don't get tired. They follow the program, so the mistake is in the program.",
    },
  },
  {
    n: 3,
    title: "Gears on the Hill",
    tag: "Twist",
    mission:
      "Nano needs 2 gears to fix the island's windmill. Collect both gears, then jump up the hill to the flag.",
    learn: "Plan the order of your steps. Some moves need a new instruction: Jump.",
    heights: [
      "..........",
      ".11111111.",
      ".11111111.",
      ".11112222.",
      ".11112222.",
      ".11111111.",
      ".11111111.",
      "..........",
    ],
    objects: [
      "..........",
      ".S........",
      "..........",
      ".G........",
      "...G....F.",
      "..........",
      "...P....T.",
      "..........",
    ],
    palette: ["F", "L", "R", "J"],
    par: 11,
    hints: [
      "Nano can't walk up a step. Jump forward climbs one block.",
      "Both gears are on the way to the hill if you go down first, then turn towards the hill.",
      "Move forward 3 times, turn left, move forward 3 times, jump up the hill, then move forward 3 times.",
    ],
    ai: {
      title: "Is every robot an AI?",
      body:
        "No! Nano follows your steps one by one. It doesn't learn and it doesn't make its own choices. That's a robot without AI. An AI can learn from examples and decide things by itself. You'll train Nano's AI brain on later islands!",
      question: "Which machine uses AI?",
      options: [
        "A toy car that always drives forward 3 steps",
        "A robot vacuum that learns the shape of your room",
        "A music box that plays the same song",
      ],
      answer: 1,
      why: "The vacuum learns from what it senses and changes what it does. The others always do the same thing.",
    },
  },
  {
    n: 4,
    title: "Bug Busters",
    tag: "Debug",
    mission:
      "Oh no! Someone wrote a program for Nano, but it has a bug and Nano falls in the water. Find the bug and fix it.",
    learn: "Debugging: run the program, watch where it goes wrong, and fix that step.",
    heights: [
      "..........",
      ".1111.....",
      ".1111.....",
      ".1112222..",
      "....222...",
      "....222...",
      "....22223.",
      "..........",
    ],
    objects: [
      "..........",
      ".E........",
      "..P.......",
      "..........",
      "..........",
      "..........",
      "......F.L.",
      "..........",
    ],
    palette: ["F", "L", "R", "J"],
    starter: ["F", "F", "R", "F", "F", "R", "J", "F", "F", "R", "F", "F", "F"],
    par: 12,
    hints: [
      "Press Run and watch carefully. On which block does Nano go the wrong way?",
      "After Nano walks down to the step, it should face the hill (east), not the water.",
      "Change the second 'Turn right' to 'Turn left'.",
    ],
    ai: {
      title: "Bugs and debugging",
      body:
        "A bug is a mistake in a program. Debugging means finding it and fixing it. Engineers watch what the robot does, find the exact step where it went wrong, and change only that step.",
      question: "Nano fell into the water on step 7. What should you check first?",
      options: ["Step 7 and the steps just before it", "Delete the whole program", "Step 1 only"],
      answer: 0,
      why: "The problem shows up at step 7, so the bug is at step 7 or a little before it.",
    },
  },
  {
    n: 5,
    title: "The Broken Bridge",
    tag: "Boss",
    mission:
      "The bridge across the river is broken! Mine 3 glowing ore blocks, place them on the glowing spots to build a bridge, then program Nano across to the flag.",
    learn: "Engineers build, test and improve. Your bridge and your program both have to work.",
    heights: [
      "............",
      ".111...1111.",
      ".111...1221.",
      ".111...1221.",
      ".111...1111.",
      ".111...1111.",
      ".111...1123.",
      "............",
    ],
    objects: [
      "............",
      ".QQQ........",
      ".Q.......F..",
      "..P.........",
      "..........T.",
      ".E..BBB.....",
      "..........L.",
      "............",
    ],
    palette: ["F", "L", "R", "J"],
    buildHeight: 1,
    par: 12,
    hints: [
      "First build the bridge: tap an ore block to mine it, then tap a glowing spot on the river.",
      "With the bridge built, Nano walks across, then turns and jumps up the hill.",
      "Move forward 8 times to cross, turn left, move forward, jump up the hill, then move forward once more.",
    ],
    ai: {
      title: "Engineers test and improve",
      body:
        "Real engineers rarely get it right the first time. They plan, build, test and improve, again and again. AI engineers work the same way: they test their AI, find its mistakes and make it better.",
      question: "What do engineers do after a test fails?",
      options: ["Give up", "Find what went wrong and improve the design", "Blame the robot"],
      answer: 1,
      why: "A failed test is useful information. It shows what to improve next.",
    },
  },
];

export interface Cell {
  x: number;
  z: number;
}

export interface ParsedLevel {
  w: number;
  d: number;
  h: number[][]; // h[z][x]
  nano: Cell & { dir: Dir };
  flag: Cell;
  gears: Cell[];
  lost: Cell | null;
  player: Cell;
  build: Cell[];
  ore: Cell[];
  trees: Cell[];
  flowers: Cell[];
  buildHeight: number;
}

const DIRS: Record<string, Dir> = { N: 0, E: 1, S: 2, W: 3 };

export function parseLevel(level: Pick<BotLevel, "heights" | "objects" | "buildHeight">): ParsedLevel {
  const d = level.heights.length;
  const w = level.heights[0].length;
  const h = level.heights.map((row) => [...row].map((c) => (c === "." ? 0 : Number(c))));
  const out: ParsedLevel = {
    w,
    d,
    h,
    nano: { x: 0, z: 0, dir: 1 },
    flag: { x: 0, z: 0 },
    gears: [],
    lost: null,
    player: { x: 0, z: 0 },
    build: [],
    ore: [],
    trees: [],
    flowers: [],
    buildHeight: level.buildHeight ?? 1,
  };
  level.objects.forEach((row, z) =>
    [...row].forEach((c, x) => {
      if (c in DIRS) out.nano = { x, z, dir: DIRS[c] };
      else if (c === "F") out.flag = { x, z };
      else if (c === "G") out.gears.push({ x, z });
      else if (c === "L") out.lost = { x, z };
      else if (c === "P") out.player = { x, z };
      else if (c === "B") out.build.push({ x, z });
      else if (c === "Q") out.ore.push({ x, z });
      else if (c === "T") out.trees.push({ x, z });
      else if (c === "f") out.flowers.push({ x, z });
    }),
  );
  return out;
}

export const cellKey = (x: number, z: number) => `${x},${z}`;
