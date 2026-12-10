// Island 44 "Bridge Builders Fair" (G3, island 8 of 8: Little Bots 3: Tricks, Sensors and Signals).
// Topic: Little Bots graduation: plan, build bridges, and program with tricks, ifs and loops
// Strands: PRG, DES, ALG, DBG. Theme: meadow. Full brief: docs/botopia-islands.json ("44").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 44.
//   1. Tutorial (blocks, faded-copy): The avatar collects ore and builds 2 bridge blocks (tap-to-place). Nano crosses the river with My Move; the starter misses the last call.
//   2. Practice (blocks, parsons): Assemble a shuffled festival program with fn, until and if.
//   3. Twist (blocks, write-program): Three robots in 3 lanes have rocks in different places. One program with if rock_ahead brings them all home.
//   4. Debug (blocks, fix-bug): A long fair program has one bug inside My Move (J where F is needed). Use Step to find and fix it.
//   5. Boss (blocks, mini-project): Grand bridge route on 2 test maps: build bridges, mine rocks, climb steps and collect gears using fn, until and if. Many solutions work. Then an open showcase stage, and Creator Mode unlocks every Little Bots block.
//
// Adaptations (the engine is the judge):
// - Practice (parsons): code levels have no shuffle mode, so the starter holds every right block in a
//   mixed-up order and the child drags them into place.
// - Debug: My Move has Forward where a Jump is needed, so Nano bumps into the first step. (Since Jump
//   now hops in place on flat ground, the brief's "J where F is needed" would also fail; the level
//   keeps the Forward bug.)
// - Boss: the player's bridge only exists on the main map, so test map 2 has a stone bridge already.
//   The open showcase is the Boss itself (check: reach the flag using My Move, Repeat until and If, so
//   many programs win), and every Little Bots block is in its palette.
// - Twist: Mine with no rock ahead stops the run, so "repeat until flag: mine, forward" (no If) loses.
//   An open check (uses: if) also makes the If part of the win, and that program is a mustFail.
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

// Boss: the same route shape on both maps (3 steps east, turn left, go to the flag), but the rocks,
// steps and gears are in new places. Every tile on the route is a step up or down (the bridges are
// height 2 between height-3 land), because Jump only moves up one step or down: on flat ground it
// hops in place. So My Move = [if rock [M]; J] climbs the whole bumpy route.
const BOSS_MAIN = {
  heights: ["1114112", "1113111", ".......", "1113111", ".......", "1113111", "1112111", "2121111"],
  objects: ["...F..L", "...G...", "...B...", "...R.f.", "...B...", "...R...", ".....QQ", "ER...P."],
};
const BOSS_TEST = {
  heights: ["1111111", "1114111", "1113111", "...2...", "...3...", "1112111", "1113111", "1212111"],
  objects: [".......", "...F...", ".......", "...R...", ".......", "...G.f.", ".......", "E.R..P."],
};

// Twist: three dock lanes. Every robot sees all the rocks; each map has its own robot and flag.
const DOCK_HEIGHTS = ["11111111", ".......1", "11111111", ".......1", "11111111"];
const dock = (lane: number): string[] =>
  ["..R..R..", ".......P", "....R...", "........", ".R.R...."].map((row, z) =>
    z === lane ? `E${row.slice(1, 6)}F${row.slice(7)}` : row,
  );

export const ISLAND_44: LevelDef[] = [
  {
    little: true,
    kind: "code",
    title: "Bridge Day",
    tag: "Tutorial",
    theme: "meadow",
    mission: "Mine 2 ore blocks and build a bridge on the river. Then help Nano cross with My Move!",
    learn: "First plan and build. Then code!",
    heights: ["111..111", "111..111", "111..111", "121..111"],
    objects: ["Q.P.....", "E..BB.F.", "Q......f", ".L......"],
    buildHeight: 1,
    palette: ["F", "fn"],
    par: 5,
    starter: "def my_move():\n    forward()\n    forward()\n\nmy_move()\nmy_move()",
    solution: "def my_move():\n    forward()\n    forward()\n\nmy_move()\nmy_move()\nmy_move()",
    hints: [
      "Tap ore, then tap a glowing spot. Do it 2 times.",
      "My Move goes 2 tiles. Count the tiles to the flag.",
      "The flag is 6 tiles away. Use My Move 3 times.",
    ],
    ai: card(
      "Two jobs",
      "Coders often work in pairs. The driver taps the blocks. The navigator looks at the map and helps plan.",
      "Who looks at the map and plans?",
      ["🗺️ Navigator", "🚗 Driver"],
      0,
      "The navigator looks at the big plan. The driver puts the blocks in.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Festival Parade",
    tag: "Practice",
    theme: "farm",
    mission: "Oh no, the parade blocks are all mixed up! Drag them into the right order so Nano gets to the flag.",
    learn: "Order matters, even in a big program.",
    heights: ["..1..", ".111.", "..1..", "..1..", "..1..", "111.."],
    objects: ["..P..", ".fFf.", ".....", "..R..", ".....", "E.R.."],
    palette: ["F", "L", "M", "until", "if", "fn"],
    conds: ["rockAhead"],
    par: 8,
    starter:
      "def my_move():\n    forward()\n    if rock_ahead():\n        mine()\n\nleft()\nwhile not at_flag():\n    my_move()\nmy_move()\nmy_move()",
    solution:
      "def my_move():\n    if rock_ahead():\n        mine()\n    forward()\n\nmy_move()\nmy_move()\nleft()\nwhile not at_flag():\n    my_move()",
    mustFail: [
      // Mine at every step: Mine with no rock ahead stops the run
      "def my_move():\n    mine()\n    forward()\n\nmy_move()\nmy_move()\nleft()\nwhile not at_flag():\n    my_move()",
    ],
    hints: [
      "Plan the trip first: go 2 tiles, turn, then go up to the flag.",
      "In My Move, Nano must mine the rock BEFORE it moves.",
      "Main: My Move, My Move, Left, then Repeat until flag: My Move.",
    ],
    ai: card(
      "Swap jobs",
      "In a good team, the driver and the navigator swap jobs after a while. Then both of you learn everything.",
      "Should the driver and the navigator swap jobs?",
      ["🔄 Yes, swap", "🚫 Never swap"],
      0,
      "Swap after a bit. Then both friends get to drive and both get to plan.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Three Lane Race",
    tag: "Twist",
    theme: "harbor",
    swarm: true,
    mission: "Three robots run ONE program. Their rocks are in different places. Use If to get all three to their flags!",
    learn: "If rock ahead lets one program work in many places.",
    heights: DOCK_HEIGHTS,
    objects: dock(0),
    tests: [
      { heights: DOCK_HEIGHTS, objects: dock(2) },
      { heights: DOCK_HEIGHTS, objects: dock(4) },
    ],
    palette: ["F", "M", "until", "if"],
    conds: ["rockAhead"],
    par: 4,
    check: { reach: true, uses: ["if"] },
    mustFail: ["while not at_flag():\n    forward()", "while not at_flag():\n    mine()\n    forward()"],
    solution: "while not at_flag():\n    if rock_ahead():\n        mine()\n    forward()",
    hints: [
      "You can't count tiles. The rocks move in each lane!",
      "Let each robot look: is a rock ahead?",
      "Repeat until flag: If rock ahead, Mine. Then Forward.",
    ],
    ai: card(
      "Good teams listen",
      "In a team, every idea counts. When your partner talks, stop and listen. Then you choose together.",
      "Your partner has an idea. What do you do?",
      ["👂 Listen", "🙉 Ignore it"],
      0,
      "Listen first. Your partner may see something you missed!",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Gear Stairs Bug",
    tag: "Debug",
    theme: "forest",
    mission: "Nano wants to climb the fair stairs and grab 2 gears. One block in My Move is wrong. Use Step to find it!",
    learn: "Step helps you find the one wrong block.",
    heights: ["112233.", ".....3.", "111..4.", "111..4.", "12....."],
    objects: ["E..G...", ".......", ".T...G.", ".P...F.", ".L....."],
    palette: ["F", "L", "R", "J", "fn"],
    par: 8,
    starter: "def my_move():\n    forward()\n    forward()\n\nforward()\nmy_move()\nmy_move()\nright()\nforward()\nmy_move()",
    solution: "def my_move():\n    jump()\n    forward()\n\nforward()\nmy_move()\nmy_move()\nright()\nforward()\nmy_move()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "def my_move():\n    jump()\n    jump()\n\njump()\nmy_move()\nmy_move()\nright()\njump()\nmy_move()",
    ],
    hints: [
      "Tap Step and watch. Where does Nano get stuck?",
      "Nano bumps into a step. Forward can't go up!",
      "In My Move, swap the first Forward for Jump.",
    ],
    ai: card(
      "Kind words",
      "Everyone makes bugs. A good navigator says it kindly: Let's look at this part together.",
      "Your partner made a bug. What do you say?",
      ["💬 Let's look", "😠 Bad job"],
      0,
      "Kind words help your team fix bugs fast. Mean words make people sad.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Grand Bridge Fair",
    tag: "Boss",
    theme: "meadow",
    mission: "Build the bridge, then write ONE program for 2 maps. Mine rocks, jump steps, grab gears. Use My Move, Until and If!",
    learn: "Plan, build, then test your program on every map.",
    ...BOSS_MAIN,
    tests: [BOSS_TEST],
    buildHeight: 2,
    palette: ["F", "L", "R", "J", "M", "rep", "until", "if", "fn"],
    conds: ["rockAhead", "atFlag"],
    par: 8,
    check: { reach: true, uses: ["fn", "until", "if"] },
    mustFail: [
      "def my_move():\n    if rock_ahead():\n        mine()\n    forward()\n\nfor i in range(3):\n    my_move()\nleft()\nwhile not at_flag():\n    my_move()",
      "def my_move():\n    jump()\n\nfor i in range(3):\n    my_move()\nleft()\nwhile not at_flag():\n    my_move()",
      "def my_move():\n    mine()\n    jump()\n\nfor i in range(3):\n    my_move()\nleft()\nwhile not at_flag():\n    my_move()",
    ],
    solution:
      "def my_move():\n    if rock_ahead():\n        mine()\n    jump()\n\nfor i in range(3):\n    my_move()\nleft()\nwhile not at_flag():\n    my_move()",
    hints: [
      "Build the bridge first. Then plan: 3 tiles, turn left, go up.",
      "Make My Move: If rock ahead, Mine. Then Jump to climb steps.",
      "Do My Move 3 times, turn Left, then Repeat until flag: My Move.",
    ],
    ai: card(
      "Teams build big things",
      "Big apps and games are made by teams. Some people drive, some plan, and then they swap jobs.",
      "Which team job do you like best?",
      ["🚗 Driver", "🗺️ Navigator", "🔄 Both"],
      -1,
      "Every job matters. Good teams take turns and listen to each other.",
      [
        "Drivers put the blocks in. Remember to listen to your navigator!",
        "Navigators plan and spot bugs. Remember to let your driver try!",
        "Swapping jobs is what real coding pairs do. You learn the most!",
      ],
    ),
  },
];
