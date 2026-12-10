// Island 67 "Launchpad Lagoon" (G6, island 11 of 11: Big Bots 3: Functions, Bytes and First Python).
// Topic: Grade 6 graduation: requirements, a plan, typed code, partner testing and a launch
// Strands: DES, PRG, ALG, AI, IMP. Theme: meadow. Full brief: docs/botopia-islands.json ("67").
// The 5 level briefs:
//   1. Tutorial (typed-blocks, parsons): A numbered English plan ('1. Until at the pad: 2. If a rock is ahead, mine it...'). Order the shuffled typed lines to match it.
//   2. Practice (typed-blocks, write-program): Fuel Run: 'collect 3 fuel cells', 'finish on the pad', '8 lines or fewer' (parRequired) tick when met; 2 maps.
//   3. Twist (team, mini-project): Two robots load the rocket: one waits at the narrow gate while the other passes, then both reach their pads.
//   4. Debug (typed-blocks, fix-bug): A teammate's launch program has a wrong range() count and a call to an undefined function. Find and fix both.
//   5. Boss (typed-blocks, mini-project): Launch Day: one typed program with def, for, while and if/else guides 3 rocket robots past rocks and bends to 3 pads. An opinion AI card asks what they would build next.
import type { LevelDef } from "../levels.ts";

// ---------------------------------------------------------------- 3. Twist: the narrow gate
// Both robots share these heights (a swarm). Robot 1 goes north through the gate, robot 2 goes south.
// The gate square is one block higher (a doorstep), so both robots must jump into it.
const GATE_HEIGHTS = [
  "...........",
  ".....1.....",
  ".....1111..",
  ".....1.....",
  ".111121111.",
  ".....1.....",
  ".11111.....",
  ".....1.....",
  ".11........",
];

// ---------------------------------------------------------------- 5. Boss: Launch Day
// Three lanes, each with rocks, one bend and a 3-step launch tower at the end. Every map holds every
// rock (only the robot whose lane it is ever reaches it), so the shared 3D island shows them all.
const LAUNCH_HEIGHTS = [
  ".............",
  ".....4321111.",
  "...........1.",
  ".111234....1.",
  ".1.........1.",
  ".1.........1.",
  ".1.432111..1.",
  ".1......1..1.",
  ".1......1..1.",
  ".1..11..1..1.",
  ".............",
];
const LAUNCH_ROCKS = [
  ".............",
  ".........R...",
  ".............",
  "...R.........",
  "...........R.",
  ".............",
  ".R....R....R.",
  "........R....",
  ".............",
  ".............",
  ".............",
];
/** The boss map for one robot: every rock, plus this robot's start and pad. */
const launchMap = (sx: number, sz: number, fx: number, fz: number, extra: Record<string, string> = {}) =>
  LAUNCH_ROCKS.map((row, z) =>
    [...row]
      .map((c, x) => (x === sx && z === sz ? "N" : x === fx && z === fz ? "F" : (extra[`${x},${z}`] ?? c)))
      .join(""),
  );

export const ISLAND_67: LevelDef[] = [
  // ---------------------------------------------------------------- 1. Tutorial
  // There is no drag-the-lines (Parsons) kind, so the shuffled lines are the starter program: the child
  // moves the typed lines into the plan's order in the editor. The lines are complete; only the order is wrong.
  {
    kind: "code",
    title: "Plan to Program",
    tag: "Tutorial",
    theme: "meadow",
    python: true,
    mission:
      "Welcome to Launchpad Lagoon! Here is the launch plan: 1. Until Nano is at the pad: 2. If a rock is ahead, mine it. 3. If the path ahead is blocked, turn left. 4. Move forward. The lines are typed, but in a mixed-up order. Put them in the plan's order.",
    learn: "A plan in plain English (pseudocode) turns into code line by line, in the same order.",
    heights: [
      ".........",
      ".1111111.",
      ".......1.",
      ".......1.",
      ".1111111.",
      ".........",
      ".11......",
      ".........",
    ],
    objects: [
      ".........",
      ".F..R....",
      ".......R.",
      ".........",
      ".ER......",
      ".........",
      ".PL......",
      ".........",
    ],
    palette: ["F", "L", "M", "while", "if"],
    conds: ["pathAhead", "rockAhead", "atFlag"],
    par: 6,
    starter: "while not at_flag():\n    forward()\n    if not path_ahead():\n        left()\n    if rock_ahead():\n        mine()",
    solution: "while not at_flag():\n    if rock_ahead():\n        mine()\n    if not path_ahead():\n        left()\n    forward()",
    mustFail: [
      // Mine at every step: Mine with no rock ahead stops the run
      "while not at_flag():\n    mine()\n    if not path_ahead():\n        left()\n    forward()",
    ],
    hints: [
      "Run it first. Nano walks into a rock at the very start. Which step in the plan should happen before moving?",
      "The plan's order is: the while line, then the rock check, then the blocked check, then forward(). Keep each line's spaces.",
      "Order: while not at_flag():, then if rock_ahead(): mine(), then if not path_ahead(): left(), then forward() last, all inside the while.",
    ],
    ai: {
      title: "Plan first, then code",
      body:
        "Real programmers often write a plan in plain English before they code. Some AI tools can turn a plan into code too. But the AI mostly follows your plan, so a person must check that the plan is right.",
      question: "Your plan forgets the step 'mine the rock'. An AI turns the plan into code. What will most likely happen?",
      options: [
        "The AI always adds the missing step",
        "The code misses that step too, so Nano bumps the rock",
        "The rock disappears by itself",
      ],
      answer: 1,
      why: "Code can only be as good as the plan. Check your plan before you, or an AI, turn it into code.",
    },
  },

  // ---------------------------------------------------------------- 2. Practice
  // Typed-blocks levels count blocks, not lines (one block per instruction; "else:" is free), so the
  // brief's "8 lines or fewer" backpack is "8 blocks or fewer" here.
  {
    kind: "code",
    title: "Fuel Run",
    tag: "Practice",
    theme: "meadow",
    python: true,
    parRequired: true,
    mission:
      "Fuel Run! The launch team needs ONE program that works on both maps. Requirements: 1. Collect all 3 fuel cells (gears). 2. Finish on the pad (flag). 3. Use 8 blocks or fewer: every command, loop and if counts as one block.",
    learn: "Requirements are a checklist: the program is only done when every item on the list is met.",
    heights: [
      "..........",
      ".11111..1.",
      ".1...1..1.",
      ".1...1..1.",
      ".1...1111.",
      ".1........",
      ".1..111...",
      "..........",
    ],
    objects: [
      "..........",
      "...G....F.",
      ".G........",
      ".....G....",
      ".R.....R..",
      "..........",
      ".N..P.L...",
      "..........",
    ],
    tests: [
      {
        heights: [
          "..........",
          ".111111.1.",
          "......1.1.",
          "..11111...",
          "..1.......",
          "..1.......",
          "..1111111.",
          "..........",
        ],
        objects: [
          "..........",
          ".E.G.R..P.",
          "........L.",
          "...RG.....",
          "..........",
          "..G.......",
          "......R.F.",
          "..........",
        ],
      },
    ],
    palette: ["F", "L", "R", "M", "while", "ifelse"],
    conds: ["pathAhead", "pathLeft", "pathRight", "rockAhead", "atFlag"],
    par: 8,
    solution:
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()",
    mustFail: [
      // Mine at every step: Mine with no rock ahead stops the run
      "while not at_flag():\n    mine()\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()",
      // reaches the pad on both maps, but forward() is written three times: 10 blocks
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n            forward()\n        else:\n            right()\n            forward()",
    ],
    hints: [
      "The two maps are different, so counting squares won't work. Nano has to look around with sensors.",
      "Inside while not at_flag(): mine if a rock is ahead. Then move forward if the path is open, else choose a turn.",
      "while not at_flag(): if rock_ahead(): mine(). if path_ahead(): forward(), else: if path_left(): left(), else: right(). Don't add extra forward() lines.",
    ],
    ai: {
      title: "Who are the users?",
      body:
        "Before building, a team asks: who will use this, and what do they need? The answers become requirements, a checklist. A homework app for students who use screen readers must work with screen readers, or it fails those users.",
      question: "A team is making a homework app. Who should they ask about the requirements?",
      options: ["Only the programmers", "The students and teachers who will use it", "Nobody, just start coding"],
      answer: 1,
      why: "The users know what they need. Asking them first means the app solves their real problems.",
    },
  },

  // ---------------------------------------------------------------- 3. Twist
  // Swarm robots don't block each other in the simulator, so "one waits at the gate" can't be checked.
  // Closest buildable co-op level: two robots run ONE program and pass the narrow gate in opposite
  // directions, each to its own pad; the lanes have different lengths, so only sensors work for both.
  // The gate has a doorstep that needs jump(), so the Tutorial's program can't simply be reused.
  {
    kind: "code",
    title: "The Narrow Gate",
    tag: "Twist",
    theme: "meadow",
    python: true,
    swarm: true,
    mission:
      "Two loader robots share ONE program. Robot 1 carries fuel north through the narrow gate. Robot 2 carries snacks south through the same gate. The gate has a high doorstep, and rocks block the lanes. Get both robots to their own pads!",
    learn: "One program for a team of robots must work for every robot, so test it on each one.",
    heights: GATE_HEIGHTS,
    objects: [
      "...........",
      ".....F.....",
      ".......R...",
      "...........",
      ".HHHH.HHHH.",
      "...........",
      ".E.R.......",
      "...........",
      ".PL........",
    ],
    tests: [
      {
        heights: GATE_HEIGHTS,
        objects: [
          "...........",
          "...........",
          ".......RW..",
          "...........",
          ".HHHH.HHHH.",
          "...........",
          "...R.......",
          ".....F.....",
          "...........",
        ],
      },
    ],
    palette: ["F", "L", "R", "J", "M", "while", "ifelse"],
    conds: ["pathAhead", "pathLeft", "pathRight", "rockAhead", "atFlag"],
    par: 8,
    solution:
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            jump()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    if path_ahead():\n        jump()\n    else:\n        if path_left():\n            left()\n        else:\n            jump()",
      // Mine at every step: Mine with no rock ahead stops the run
      "while not at_flag():\n    mine()\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            jump()",
      // the Tutorial's plan, reused as it is: it turns at the doorstep instead of jumping, and falls
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    if not path_ahead():\n        left()\n    forward()",
    ],
    hints: [
      "The robots walk different distances, so counting squares won't fit both. Run your program and watch where each robot gets stuck.",
      "When the path ahead is not open, a robot is either at a corner (turn) or at the doorstep (jump). path_left() can tell you which one.",
      "while not at_flag(): if rock_ahead(): mine(). Then if path_ahead(): forward(), else: if path_left(): left(), else: jump().",
    ],
    ai: {
      title: "Team roles",
      body:
        "Software teams split the work into roles. A designer plans what users see, a programmer writes code, and a tester tries to break it. AI tools can help every role, but people still decide what to build and check the work.",
      question: "Why do software teams give people different roles?",
      options: [
        "So everyone knows their job and nothing is forgotten",
        "So only one person has to work",
        "Because AI does all the jobs anyway",
      ],
      answer: 0,
      why: "Clear roles mean planning, coding and testing all get done, and everyone can help each other.",
    },
  },

  // ---------------------------------------------------------------- 4. Debug
  {
    kind: "code",
    title: "Review Mo's Launch Code",
    tag: "Debug",
    theme: "meadow",
    python: true,
    mission:
      "Your teammate Mo wrote the program to climb the launch tower. Your job is the code review. Mo's program has TWO bugs: a wrong number in range() and a call to a function that doesn't exist. Find and fix both.",
    learn: "Reviewing a teammate's code means reading every line: check each count and check each name.",
    heights: [
      ".........",
      "......5..",
      "......5..",
      "......5..",
      "......4..",
      ".111123..",
      ".........",
      ".11......",
    ],
    objects: [
      ".........",
      "......F..",
      ".........",
      ".........",
      ".........",
      ".E.......",
      ".........",
      ".PL......",
    ],
    palette: ["F", "L", "R", "J", "rep", "fn"],
    par: 9,
    starter:
      "def climb():\n    for i in range(2):\n        jump()\n\nfor i in range(4):\n    forward()\nclimb()\nleft()\nclimb_up()\nforward()\nforward()",
    solution:
      "def climb():\n    for i in range(2):\n        jump()\n\nfor i in range(3):\n    forward()\nclimb()\nleft()\nclimb()\nforward()\nforward()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "def climb():\n    for i in range(2):\n        jump()\n\nfor i in range(3):\n    jump()\nclimb()\nleft()\nclimb()\njump()\njump()",
    ],
    hints: [
      "Press Run and read the error. Then fix it and run again: the second bug shows up after the first one is gone.",
      "Mo only made one function, climb(). Look for a call with a different name. Then count the flat squares before the first step up.",
      "Change climb_up() to climb(). Nano needs only 3 forward() steps before the stairs, so use range(3), not range(4).",
    ],
    ai: {
      title: "AI helpers can make things up",
      body:
        "AI code helpers are useful, but they sometimes call a function or a library that doesn't exist. Code from an AI needs the same careful review as code from a teammate.",
      question: "An AI helper gives you code that calls a function nobody wrote. What should you do?",
      options: [
        "Trust it, AI is never wrong",
        "Run and test it, and check that every function really exists",
        "Delete the whole project",
      ],
      answer: 1,
      why: "Testing and reading every line catches made-up names, whether a person or an AI wrote the code.",
    },
  },

  // ---------------------------------------------------------------- 5. Boss
  {
    kind: "code",
    title: "Launch Day",
    tag: "Boss",
    theme: "meadow",
    python: true,
    swarm: true,
    check: { reach: true, uses: ["fn", "rep", "while", "ifelse"] },
    mission:
      "Launch Day! Three rocket robots share ONE typed program. Each one drives its lane, mines rocks, takes one bend and climbs a 3-step launch tower to its pad. Requirements: use def, a for loop, a while loop and if / else.",
    learn: "A capstone program mixes every tool: def to reuse, while for unknown lengths, if / else to choose, for to count.",
    heights: LAUNCH_HEIGHTS,
    objects: launchMap(1, 9, 6, 3, { "4,9": "P", "5,9": "L" }),
    tests: [
      { heights: LAUNCH_HEIGHTS, objects: launchMap(8, 9, 3, 6) },
      { heights: LAUNCH_HEIGHTS, objects: launchMap(11, 9, 5, 1) },
    ],
    palette: ["F", "L", "R", "J", "M", "rep", "while", "ifelse", "fn"],
    conds: ["pathAhead", "pathLeft", "pathRight", "rockAhead", "atFlag"],
    par: 11,
    solution:
      "def run_lane():\n    while path_ahead():\n        forward()\n        if rock_ahead():\n            mine()\n\nrun_lane()\nif path_left():\n    left()\nelse:\n    right()\nrun_lane()\nfor i in range(3):\n    jump()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "def run_lane():\n    while path_ahead():\n        jump()\n        if rock_ahead():\n            mine()\n\nrun_lane()\nif path_left():\n    left()\nelse:\n    right()\nrun_lane()\nfor i in range(3):\n    jump()",
      // Mine at every step: Mine with no rock ahead stops the run
      "def run_lane():\n    while path_ahead():\n        forward()\n        mine()\n\nrun_lane()\nif path_left():\n    left()\nelse:\n    right()\nrun_lane()\nfor i in range(3):\n    jump()",
      // follows the lanes but forgets to mine: the rocks stop every robot
      "def run_lane():\n    while path_ahead():\n        forward()\n\nrun_lane()\nif path_left():\n    left()\nelse:\n    right()\nrun_lane()\nfor i in range(3):\n    jump()",
      // always turns left: robot 1's bend goes right, into the water
      "def run_lane():\n    while path_ahead():\n        forward()\n        if rock_ahead():\n            mine()\n\nrun_lane()\nleft()\nrun_lane()\nfor i in range(3):\n    jump()",
    ],
    hints: [
      "Every robot does the same 4 things: drive a lane, take a bend, drive another lane, climb 3 steps. Only the lengths and the turn change.",
      "Make def run_lane(): while path_ahead(): move forward, then mine if a rock is ahead. Call it, turn, call it again, then climb.",
      "def run_lane() as in hint 2. Then: run_lane(), if path_left(): left() else: right(), run_lane(), and for i in range(3): jump().",
    ],
    ai: {
      title: "What will you build next?",
      body:
        "You planned, coded, reviewed and launched as a team. Every good project starts by asking who the users are. Next stop: programs that remember things in variables, so your ideas can grow even bigger.",
      question: "If you could build anything next, what would you build?",
      options: [
        "A game for my friends",
        "A helper robot for my school",
        "An app that helps my family",
      ],
      answer: -1,
      why: "Every idea is a good start. Ask who will use it, write the requirements, then plan, code and test.",
      whyEach: [
        "Your users are your friends: ask them what makes a game fun, and test it with them often.",
        "Your users are students and teachers: find out what job takes too long, and make sure the robot is safe.",
        "Your users are your family: ask what they need help with, and keep their private information safe.",
      ],
    },
  },
];
