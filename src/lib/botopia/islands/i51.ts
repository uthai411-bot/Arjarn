// Island 51 "Carnival Cove" (G4, island 10 of 10: Big Bots 1: Words, Loops and Decisions).
// Topic: Grade 4 festival: plan a ride with requirements, build it, test it with a friend, improve it
// Strands: DES, PRG, ALG, IMP, SYS. Theme: hall. Full brief: docs/botopia-islands.json ("51").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 51.
//   1. Tutorial (blocks, write-program): Ride Requirements: the checklist UI ticks 'all 3 gears', 'finish on the flag' and '8 blocks or fewer' (parRequired), built from the engine's existing checks.
//   2. Practice (blocks, write-program): Mirror Maze ride: a general until + if/else program gets through a hedge maze on 2 test maps.
//   3. Twist (team, mini-project): Bumper Buddies: two robots must cross a narrow bridge one at a time; one uses Wait blocks so the other goes first. Players take driver/navigator roles.
//   4. Debug (blocks, fix-bug): A friend's remixed coaster program has one bug in its nested loops. Fix it; the AI card asks how to credit the original maker.
//
// Adaptation (Twist): solo levels have no robot-to-robot bumps, and a swarm runs ONE shared program,
// so "one car uses Wait blocks, the other doesn't" can't be built or checked here (Team Island's
// two-program levels do that). Instead the two bumper cars queue in single file on a one-wide bridge
// and share one sensor program: the queue keeps them one at a time, and the pair-programming roles
// (driver places blocks, navigator watches both cars, then swap) are in the mission and hints.
import type { LevelDef, MapSpec } from "../levels.ts";

/** Hedge maze from text rows: '#' hedge, '.' path, 'S' Nano (facing dir), 'F' flag.
 *  Adds a water border and the player's little island below. */
function hedgeMaze(rows: string[], dir: "N" | "E" | "S" | "W"): MapSpec {
  const w = rows[0].length + 2;
  const water = ".".repeat(w);
  const heights = [water, ...rows.map((r) => "." + "1".repeat(r.length) + "."), water, ".11" + ".".repeat(w - 3), water];
  const objects = [
    water,
    ...rows.map((r) => "." + [...r].map((c) => (c === "#" ? "H" : c === "S" ? dir : c)).join("") + "."),
    water,
    ".P." + ".".repeat(w - 3),
    water,
  ];
  return { heights, objects };
}

/** The same maze seen in a mirror: left and right swap. */
const mirror = (rows: string[]) => rows.map((r) => [...r].reverse().join(""));

const MAZE = [
  "S..#...##",
  "##.#.#.##",
  "...#.#.##",
  "##...#...",
  "######.##",
  "######..F",
];

const MAIN_MAZE = hedgeMaze(MAZE, "E");
const MIRROR_MAZE = hedgeMaze(mirror(MAZE), "W");

// Bumper Buddies: one map, two cars in single file. Car 1 waits at the front of the queue, car 2
// starts 3 squares behind it, so the shared program always keeps them apart.
const BUMPER_HEIGHTS = [
  ".........",
  ".111111..",
  "......1..",
  "......1..",
  "......1..",
  "..11111..",
  "..11111..",
  "..111....",
  ".........",
];

export const ISLAND_51: LevelDef[] = [
  {
    kind: "code",
    title: "Ride Requirements",
    tag: "Tutorial",
    theme: "hall",
    mission:
      "Welcome to the Carnival Cove festival! Every ride has a checklist: collect all 3 gears, finish on the flag, and use 8 blocks or fewer. Build the Corkscrew Climb so it ticks all three!",
    learn: "Requirements are a checklist. A program is only done when it meets every item on the list.",
    heights: [
      ".......",
      ".1.....",
      ".11222.",
      "..1112.",
      "..1113.",
      "..1113.",
      ".44433.",
      ".......",
    ],
    objects: [
      ".......",
      ".S.....",
      "....G..",
      "..f....",
      "...P...",
      ".....G.",
      ".FG....",
      ".......",
    ],
    palette: ["F", "L", "R", "J", "rep"],
    par: 8,
    parRequired: true,
    solution:
      "forward()\nleft()\nfor i in range(3):\n    forward()\n    jump()\n    forward()\n    forward()\n    right()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "jump()\nleft()\nfor i in range(3):\n    jump()\n    jump()\n    jump()\n    jump()\n    right()",
      // reaches the flag with all 3 gears, but it is 16 blocks long: the checklist says 8 or fewer
      "forward()\nleft()\nforward()\njump()\nforward()\nforward()\nright()\nforward()\njump()\nforward()\nforward()\nright()\nforward()\njump()\nforward()\nforward()",
    ],
    hints: [
      "Read the checklist first: 3 gears, end on the flag, 8 blocks or fewer.",
      "After the first 2 steps, the three sides of the ride look the same. Find the moves for one side, then repeat them.",
      "Move forward, turn left, then Repeat 3 times: forward, jump, forward, forward, turn right.",
    ],
    ai: {
      title: "Who owns a new ride?",
      body:
        "When you make something new, like a drawing, a song or a program, you own the copyright. It happens by itself the moment you make it. Copyright means other people need your OK to copy it.",
      question: "You designed a brand-new ride program today. Who owns the copyright?",
      options: ["You, the maker", "The first person who sees it", "Nobody, until you pay for it"],
      answer: 0,
      why: "Copyright belongs to the maker as soon as the work is made. You don't need to fill in a form.",
    },
  },
  {
    kind: "code",
    title: "Mirror Maze",
    tag: "Practice",
    theme: "maze",
    mission:
      "The Mirror Maze has two hedge mazes, and the second one is a mirror image of the first. Write ONE program that gets Nano through both mazes to the flag.",
    learn: "A general program uses sensors and if/else, so it works on any maze, even a mirror image.",
    ...MAIN_MAZE,
    tests: [MIRROR_MAZE],
    palette: ["F", "L", "R", "until", "ifelse"],
    conds: ["pathAhead", "pathLeft", "atFlag"],
    par: 6,
    solution:
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()",
    mustFail: [
      // only ever turns one way: fine at some corners, lost at the others
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        left()",
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        right()",
    ],
    hints: [
      "Run your program, then look at Map 2. It is the same maze, flipped like a mirror!",
      "Go forward when the path is clear. At a corner, check left: if there is a path, turn left, else turn right.",
      "Repeat until flag: if path ahead, Move forward, else (if path left, Turn left, else Turn right).",
    ],
    ai: {
      title: "Creative Commons",
      body:
        "Some makers want to share. A Creative Commons license is a short note that says what others may do with a work. The license called CC BY means: you may use it, as long as you give the maker credit.",
      question: "A maze picture online has a CC BY license. What must you do if you use it?",
      options: ["Give the maker credit", "Nothing at all", "Say that you made it"],
      answer: 0,
      why: "BY means you say who the work is by. CC BY lets you use the work if you credit the maker.",
    },
  },
  {
    kind: "code",
    title: "Bumper Buddies",
    tag: "Twist",
    theme: "hall",
    swarm: true,
    mission:
      "Two bumper cars must cross the narrow bridge one at a time, and they share ONE program. Work as a pair: the driver places the blocks, the navigator watches both cars. Swap jobs after every run!",
    learn: "Pair programming: the driver builds, the navigator checks. One sensor program can steer two cars safely.",
    heights: BUMPER_HEIGHTS,
    objects: [
      ".........",
      "....E....",
      ".........",
      ".........",
      ".........",
      "..F......",
      "..HHHHH..",
      "...Pf....",
      ".........",
    ],
    tests: [
      {
        heights: BUMPER_HEIGHTS,
        objects: [
          ".........",
          ".E.......",
          ".........",
          ".........",
          ".........",
          "...F.....",
          "..HHHHH..",
          ".........",
          ".........",
        ],
      },
    ],
    palette: ["F", "L", "R", "until", "ifelse"],
    conds: ["pathAhead", "atFlag"],
    par: 4,
    solution: "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        right()",
    mustFail: [
      // car 1's moves, typed in step by step: car 2 starts further back and ends in the water
      "forward()\nforward()\nright()\nforward()\nforward()\nforward()\nforward()\nright()\nforward()\nforward()\nforward()\nforward()",
    ],
    hints: [
      "Navigator: say out loud what each car sees at the end of the top road and at the end of the bridge.",
      "Both cars only ever turn right. Drive while the road ahead is clear, and turn right when it isn't.",
      "Repeat until flag: if path ahead, Move forward, else Turn right.",
    ],
    ai: {
      title: "Credit the whole team",
      body:
        "When two people code together, both of them made the program. Good teams write every maker's name on their work, and they swap jobs so everyone learns.",
      question: "You and your navigator built this program together. Whose name goes on it?",
      options: ["Both names", "Only the driver's name", "Only the person who talked most"],
      answer: 0,
      why: "You both made it, so you both get the credit. Giving credit is fair and kind.",
    },
  },
  {
    kind: "code",
    title: "Remix Coaster",
    tag: "Debug",
    theme: "hall",
    mission:
      "Mia remixed Leo's Hump Coaster, but now the cart flies off the track! Her program has one bug in its nested loops. Find it and fix it.",
    learn: "In nested loops, where a block sits matters: inside the inner loop it repeats far more often.",
    heights: [
      ".........",
      "..12121..",
      "......2..",
      "......1..",
      "......2..",
      ".112121..",
      ".1.......",
      ".........",
    ],
    objects: [
      ".........",
      "..F..G...",
      ".........",
      ".........",
      ".........",
      ".E...G...",
      ".P.......",
      ".........",
    ],
    palette: ["F", "L", "R", "J", "rep"],
    par: 6,
    starter: "forward()\nfor i in range(3):\n    for j in range(2):\n        jump()\n        forward()\n        left()",
    solution: "forward()\nfor i in range(3):\n    for j in range(2):\n        jump()\n        forward()\n    left()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "jump()\nfor i in range(3):\n    for j in range(2):\n        jump()\n        jump()\n    left()",
    ],
    hints: [
      "Run it and watch closely. After how many humps does the cart turn?",
      "The cart should turn once per side, after BOTH humps. Which loop is Turn left inside?",
      "Move Turn left out of the inner loop, so it sits in the outer loop right after the inner loop.",
    ],
    ai: {
      title: "How to credit a remix",
      body:
        "A remix is a new work built from someone else's. A good credit names the maker and the work, and says what you changed. Scratch even adds a remix credit for you.",
      question: "Which is the best credit for Mia's fixed coaster?",
      options: [
        "Remix of 'Hump Coaster' by Leo. Mia fixed the turns.",
        "Mia's coaster, all her own work.",
        "Thanks, internet!",
      ],
      answer: 0,
      why: "It names the original maker and the work, and it says what changed. That is fair to Leo and to Mia.",
    },
  },
  {
    kind: "code",
    title: "Grand Parade",
    tag: "Boss",
    theme: "hall",
    mission:
      "The Grand Parade closes the festival! Build the bridge with an ore block, then send Nano around the route: mine the rocks, ride over the hills and collect all 6 gears before the flag.",
    learn: "Big projects combine everything: find the repeating part, then loop it (and loop inside it).",
    heights: [
      ".........",
      ".112121..",
      "......1..",
      "...11.2..",
      "...12....",
      "......2..",
      ".121211..",
      ".........",
    ],
    objects: [
      ".........",
      ".ERG.G...",
      "......R..",
      "...QQ.G..",
      "...PL.B..",
      "......G..",
      ".FG.GR...",
      ".........",
    ],
    palette: ["F", "L", "R", "J", "M", "rep", "until", "ifelse", "fn"],
    conds: ["rockAhead", "pathAhead", "atFlag"],
    buildHeight: 1,
    par: 7,
    solution:
      "for i in range(3):\n    mine()\n    forward()\n    for j in range(2):\n        jump()\n        forward()\n    right()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "for i in range(3):\n    mine()\n    jump()\n    for j in range(2):\n        jump()\n        jump()\n    right()",
      // Mine at every step: Mine with no rock ahead stops the run
      "for i in range(3):\n    mine()\n    forward()\n    for j in range(2):\n        jump()\n        mine()\n        forward()\n    right()",
    ],
    hints: [
      "Build the bridge first: mine an ore block on the stage, then place it on the glowing spot.",
      "Each side of the parade is the same: mine the rock, step in, ride over 2 hills, then turn right.",
      "Repeat 3 times: mine, forward, Repeat 2 times (jump, forward), then turn right.",
    ],
    ai: {
      title: "AI, art and credit",
      body:
        "AI picture tools learn from millions of pictures that people made. Many artists say they should be asked first and get credit. When you use AI help, it is honest to say so.",
      question: "Your parade poster was made with help from an AI tool. What should you write on it?",
      options: ["Made with help from an AI tool", "I drew it all myself", "Nothing at all"],
      answer: 0,
      why: "Being honest about AI help is fair to your audience and to the people whose work the AI learned from.",
    },
  },
];
