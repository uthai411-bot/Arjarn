// Island 35 "Keep-Going Caves" (G2, island 7 of 8: Little Bots 2: Loops and Patterns).
// Topic: Repeat until at flag: keep going without counting
// Strands: PRG, ALG, SYS. Theme: mine. Full brief: docs/botopia-islands.json ("35").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 35.
//   1. Tutorial (blocks, faded-copy): A long cave tunnel: starter until [ ] with an empty body; the child adds F. Palette adds the 'until flag' loop.
//   2. Practice (blocks, test-cases): Three test tunnels of 3, 6 and 9 tiles. repeat 3 [F] fails on two of them (mustFail) and until [F] passes all three.
//   3. Twist (blocks, write-program): Staircases of unknown height on 2 test maps: until [F J] (revisits Pattern Grove).
//   4. Debug (blocks, fix-bug): until [F M F] should be [M F F] (a rock, then a gap, over and over), so Nano bumps the first rock. Move Mine to the top.
//      (Mine with no rock ahead stops the run, so until [M F] is a mustFail.)
//   5. Boss (blocks, write-program): Three rocky caves of different lengths with a repeated rock-then-step pattern; one until loop must pass them all.
import type { AiCard, LevelDef } from "../levels.ts";

const card = (title: string, body: string, question: string, options: string[], answer: number, why: string): AiCard => ({
  title,
  body,
  question,
  options,
  answer,
  why,
});

// Map notes: the higher columns beside a tunnel are the cave walls; '.' is an underground pool.

export const ISLAND_35: LevelDef[] = [
  // 1. Tutorial (faded copy): the Until-flag loop is already there with nothing inside.
  {
    little: true,
    kind: "code",
    title: "Long Dark Tunnel",
    tag: "Tutorial",
    theme: "mine",
    mission: "This tunnel is long! The Repeat until flag loop is ready. Put Forward inside it, and Nano keeps going.",
    learn: "Repeat until flag means: keep going, and stop at the flag.",
    heights: [
      "2222222222222",
      "2111111111112",
      "2222222222222",
    ],
    objects: [
      ".............",
      ".E.........F.",
      ".............",
    ],
    palette: ["F", "until"],
    par: 2,
    starter: "while not at_flag():\n    pass",
    solution: "while not at_flag():\n    forward()",
    hints: [
      "The loop is empty. Nano needs a step inside it.",
      "Drag Forward into the Repeat until flag loop.",
      "Repeat until flag: Forward. That is all!",
    ],
    ai: card(
      "Machines know when to stop",
      "Some washing machines check how dirty the water is. They keep washing until it is clean, then stop.",
      "When does that washer stop?",
      ["✨ Clothes clean", "🌙 Night time"],
      0,
      "It checks, and stops when the job is done. Nano does the same at the flag!",
    ),
  },

  // 2. Practice (test cases): three tunnels of 3, 6 and 9 tiles. Counting fits only one of them.
  {
    little: true,
    kind: "code",
    title: "Three Tunnels",
    tag: "Practice",
    theme: "mine",
    mission: "Three tunnels, and each one is a different size! Make ONE program that works in all three.",
    learn: "Counting fits one tunnel. Repeat until flag fits them all.",
    heights: [
      "333333333",
      "322211113",
      "333333333",
    ],
    objects: [
      ".........",
      ".E.....F.",
      ".........",
    ],
    tests: [
      {
        heights: [
          "222",
          "212",
          "212",
          "212",
          "212",
          "222",
        ],
        objects: [
          "...",
          ".S.",
          "...",
          "...",
          ".F.",
          "...",
        ],
      },
      {
        heights: [
          "444444444444",
          "433322211114",
          "444444444444",
        ],
        objects: [
          "............",
          ".E........F.",
          "............",
        ],
      },
    ],
    palette: ["F", "rep", "until"],
    par: 2,
    solution: "while not at_flag():\n    forward()",
    mustFail: ["for i in range(3):\n    forward()", "for i in range(6):\n    forward()"],
    hints: [
      "Try Repeat with 3 dots. Does it work in every tunnel?",
      "The tunnels are not the same size. Don't count!",
      "Repeat until flag: Forward. It fits every tunnel.",
    ],
    ai: card(
      "The kettle knows",
      "A kettle does not count minutes. It heats the water until it boils, and then it clicks off by itself.",
      "Why does the kettle stop?",
      ["💨 Water boils", "🔔 A bell"],
      0,
      "It feels the hot steam and switches off. It stops when the job is done!",
    ),
  },

  // 3. Twist: stairs of unknown height. Adapted from until [F J]: on straight stairs until [J] alone
  // would win (each jump climbs a step) and no pattern would be needed. Zigzag stairs
  // (step, turn, jump, turn) keep the brief's Forward + Jump pattern and make the pattern matter.
  {
    little: true,
    kind: "code",
    title: "Zigzag Stairs",
    tag: "Twist",
    theme: "mine",
    mission: "Climb the zigzag stairs! How tall are they? Nobody knows. Find the pattern and loop it until the flag.",
    learn: "Put a pattern inside Repeat until flag to do it again and again.",
    heights: [
      "......",
      "....4.",
      "...33.",
      "..22..",
      ".11...",
      "......",
    ],
    objects: [
      "......",
      "....F.",
      "......",
      "......",
      ".E....",
      "......",
    ],
    tests: [
      {
        heights: [
          "........",
          ".1......",
          ".12.....",
          "..23....",
          "...34...",
          "....45..",
          ".....56.",
          "........",
        ],
        objects: [
          "........",
          ".S......",
          "........",
          "........",
          "........",
          "........",
          "......F.",
          "........",
        ],
      },
    ],
    palette: ["F", "L", "R", "J", "rep", "until"],
    par: 5,
    solution: "while not at_flag():\n    forward()\n    left()\n    jump()\n    right()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "while not at_flag():\n    jump()\n    left()\n    jump()\n    right()",
      "for i in range(3):\n    forward()\n    left()\n    jump()\n    right()",
      "while not at_flag():\n    forward()\n    jump()",
      "while not at_flag():\n    forward()\n    left()\n    forward()\n    right()",
    ],
    hints: [
      "Every stair is the same. Find the moves for just one stair.",
      "One stair: Forward, turn Left, Jump up, turn Right.",
      "Put those 4 blocks inside Repeat until flag.",
    ],
    ai: card(
      "Robot vacuums go home",
      "A robot vacuum cleans the floor bit by bit. When its battery is low, it stops and drives home to charge.",
      "When does it go home?",
      ["🔋 Battery low", "🍪 Snack time"],
      0,
      "It keeps checking its battery. When it is low, the robot stops and goes to charge.",
    ),
  },

  // 4. Debug: both tunnels repeat "rock, gap" up to the flag. until [F M F] bumps the rock right in
  // front of Nano; until [M F F] wins. Mine with no rock ahead stops the run, so until [M F] (mine
  // before every step) is a mustFail.
  {
    little: true,
    kind: "code",
    title: "Rock Mix-Up",
    tag: "Debug",
    theme: "mine",
    mission: "Nano must mine each rock, then roll on. But it bumps the very first rock! Fix the order.",
    learn: "Order inside a loop matters: Mine first, then step.",
    heights: [
      "2222222222",
      "2111111112",
      "2222222222",
    ],
    objects: [
      "..........",
      "..ER.R.RF.",
      "..........",
    ],
    tests: [
      {
        heights: [
          "222222222",
          "211111112",
          "222222222",
        ],
        objects: [
          ".........",
          ".ER.RF...",
          ".........",
        ],
      },
    ],
    palette: ["F", "M", "until"],
    par: 4,
    starter: "while not at_flag():\n    forward()\n    mine()\n    forward()",
    solution: "while not at_flag():\n    mine()\n    forward()\n    forward()",
    mustFail: [
      // Mine at every step: Mine with no rock ahead stops the run
      "while not at_flag():\n    mine()\n    forward()\n    mine()\n    forward()",
      "while not at_flag():\n    forward()",
      "while not at_flag():\n    mine()\n    forward()",
    ],
    hints: [
      "Run it. Where does Nano bump?",
      "A rock is right in front at the start. Mine must come first.",
      "Move Mine to the top: Mine, Forward, Forward.",
    ],
    ai: card(
      "Steps in the right order",
      "A washing machine washes first and spins last. If it spun first and washed last, the clothes would stay wet!",
      "What must come first?",
      ["🫧 Wash", "🌀 Spin"],
      0,
      "Wash, then spin the water out. Machines need their steps in the right order too.",
    ),
  },

  // 5. Boss: three rocky caves (2, 3 and 4 rock-then-step parts), facing different ways. Every
  // part is a rock to mine, then a step down: Mine, Forward, Right, Forward, Left, until the flag.
  {
    little: true,
    kind: "code",
    title: "Deep Dig",
    tag: "Boss",
    theme: "mine",
    mission: "Dig down deep! Three caves, and each is a different size. Mine the rock, step down, and loop until the flag.",
    learn: "One Repeat until flag loop with a pattern works in every cave.",
    heights: [
      "......",
      ".44...",
      "..33..",
      "...22.",
      "....1.",
      "......",
    ],
    objects: [
      "......",
      ".ER...",
      "...R..",
      "....R.",
      "....F.",
      "......",
    ],
    tests: [
      {
        heights: [
          ".....",
          "..21.",
          ".32..",
          ".3...",
          ".....",
        ],
        objects: [
          ".....",
          "..RF.",
          ".R...",
          ".N...",
          ".....",
        ],
      },
      {
        heights: [
          ".......",
          ".....5.",
          "....45.",
          "...34..",
          "..23...",
          ".12....",
          ".......",
        ],
        objects: [
          ".......",
          ".....S.",
          ".....R.",
          "....R..",
          "...R...",
          ".FR....",
          ".......",
        ],
      },
    ],
    palette: ["F", "L", "R", "J", "M", "rep", "until"],
    par: 6,
    solution: "while not at_flag():\n    mine()\n    forward()\n    right()\n    forward()\n    left()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "while not at_flag():\n    mine()\n    jump()\n    right()\n    jump()\n    left()",
      // Mine at every step: Mine with no rock ahead stops the run
      "while not at_flag():\n    mine()\n    forward()\n    right()\n    mine()\n    forward()\n    left()",
      "for i in range(3):\n    mine()\n    forward()\n    right()\n    forward()\n    left()",
      "while not at_flag():\n    forward()\n    mine()\n    right()\n    forward()\n    left()",
      "while not at_flag():\n    forward()\n    right()\n    forward()\n    left()",
    ],
    hints: [
      "Look at one part of the cave: a rock, then a step down.",
      "One part is: Mine, Forward, Right, Forward, Left.",
      "Repeat until flag: Mine, Forward, Right, Forward, Left.",
    ],
    ai: card(
      "Robot mowers stay in",
      "A robot mower does not count steps. Every garden is a different size! It drives until it feels a wire at the edge, then turns.",
      "What tells the mower to turn?",
      ["〰️ The wire", "🌈 A rainbow"],
      0,
      "It does not count. It keeps going until the wire says turn, just like Nano and the flag!",
    ),
  },
];
