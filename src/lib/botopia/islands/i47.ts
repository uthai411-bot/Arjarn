// Island 47 "Fork Falls" (G4, island 6 of 10: Big Bots 1: Words, Loops and Decisions).
// Topic: Choosing the right tool: repeat N, until, while or if, and testing edge-case maps
// Strands: PRG, ALG, DBG, DES. Theme: maze. Full brief: docs/botopia-islands.json ("47").
// Levels:
//   1. Tutorial (NEW_KIND:predict, predict-output): Choose mode: three read-only programs (repeat 5, until at_flag, while path_ahead) on 3 waterfall maps. Tap the one that wins all maps, then watch the others fail.
//   2. Practice (blocks, test-cases): One program must win on 3 maps: rocks in different places, NO rocks at all, and the flag right in front of Nano. Write it from an empty board.
//   3. Twist (blocks, write-program): A path that bends right twice, with rocks on it: 'until at_flag: if rock_ahead: mine; if/else path_ahead: forward else right'. 2 test maps.
//   4. Debug (blocks, fix-bug): The rock check sits before the loop, so only the first rock is mined and Nano is stuck at the second. Move the If inside the loop.
//   5. Boss (blocks, mini-project): Waterfall Run: gears, rocks and bends in different places on 3 test maps (one edge case). One program must collect everything (par star).
//
// Adaptations (the engine is the judge):
// - Tutorial: a predict level shows ONE program, so there is no "pick one of three programs" mode. The level
//   shows Plan A (repeat 5) on 3 waterfall ledges of different lengths and asks on how many it FAILS; the
//   mission, hints and learn line compare it with 'repeat until at the flag'.
// - Practice, Twist, Debug, Boss: Mine with no rock ahead stops the run ("nodig"), so "always mine" loses;
//   these levels also use the open check (check.uses) so the program must use the Repeat until and If
//   blocks, and an empty If does not count. The mining-at-every-step tricks are now mustFail programs.
//   The pool deck on the Boss's main map stops the 7-block wall followers ("turn left whenever you can").
// - Debug: Jump only moves up one step or down (on flat ground Nano hops in place), so the waterfall is
//   a pure staircase: every tile is one step up, and "until flag: if rock [M]; J" climbs it.
import type { LevelDef } from "../levels.ts";
import { grid, trail, trails } from "./trail.ts";

export const ISLAND_47: LevelDef[] = [
  {
    kind: "predict",
    title: "Plan A at the Falls",
    tag: "Tutorial",
    theme: "maze",
    mission:
      "Plan A says: Repeat 5 times, move forward. Here are 3 waterfall ledges of different lengths. Nano stops the moment it reaches a flag. On how many ledges will Plan A FAIL?",
    learn: "Repeat 5 always stops after 5 steps. Repeat until at the flag keeps going as long as the path needs.",
    view: "blocks",
    program: "for i in range(5):\n    forward()",
    ask: "count",
    metric: "fails",
    ...trails({ moves: "E5" }, { moves: "E8" }, { moves: "N3" }),
    hints: [
      "Count the squares from Nano to the flag on each ledge.",
      "Plan A walks 5 squares at most, and Nano stops as soon as it reaches the flag. So a short ledge is fine.",
      "A ledge fails only if it is longer than 5 squares. The ledges have 5, 8 and 3 squares. How many are too long?",
    ],
    ai: {
      title: "Plans in plain words",
      body:
        "Before they write code, programmers often write pseudocode: the plan in plain words that looks a bit like code, like 'repeat until at the flag: move forward'. It is not a real programming language, so everyone on the team can read it.",
      question: "What is pseudocode?",
      options: [
        "A plan in plain words that looks a bit like code",
        "A secret code that only robots can read",
        "A program that makes computers faster",
      ],
      answer: 0,
      why: "Pseudocode is a plan written in plain words. You can check the plan before you build the real program.",
    },
  },
  {
    kind: "code",
    title: "Edge-Case Ledges",
    tag: "Practice",
    theme: "maze",
    mission:
      "Mining costs energy, so Nano only mines when its sensor sees a rock. Use Repeat until and an If to build ONE program that wins on all 3 ledges: rocks in odd places, no rocks at all, and a flag right in front of Nano.",
    learn: "Test a program on edge cases: no rocks, one step to go, and rocks side by side.",
    ...trails(
      { moves: "E8", marks: { 1: "R", 4: "R", 5: "R" } },
      { moves: "S6" },
      { moves: "E1" },
    ),
    palette: ["F", "L", "R", "M", "rep", "until", "while", "if"],
    conds: ["pathAhead", "rockAhead"],
    check: { reach: true, uses: ["until", "if"] },
    par: 4,
    solution: "while not at_flag():\n    if rock_ahead():\n        mine()\n    forward()",
    mustFail: [
      "while path_ahead():\n    forward()",
      "while not at_flag():\n    forward()",
      "while not at_flag():\n    mine()\n    forward()",
    ],
    hints: [
      "Think about each ledge. Should Nano mine on the ledge with no rocks? How many steps when the flag is right in front?",
      "Inside 'Repeat until at the flag', check for a rock first. Mine only if there is one, then move forward.",
      "Repeat until at the flag: (If rock ahead: Mine), then Move forward.",
    ],
    ai: {
      title: "Plan for the tricky cases",
      body:
        "A good plan works in every case: 'until at the flag: if rock ahead: mine, then move forward'. People who build robots and AI also list tricky cases, like a dark road or an empty box, and test the plan on each one.",
      question: "Which ledge is an 'edge case' for this level?",
      options: ["The ledge with no rocks at all", "A ledge that looks just like the first one", "A ledge with a nice waterfall"],
      answer: 0,
      why: "An edge case is an unusual case at the edge of what can happen. No rocks at all is one: does the plan still work?",
    },
  },
  {
    kind: "code",
    title: "Hairpin Falls",
    tag: "Twist",
    theme: "maze",
    mission:
      "This path bends RIGHT two times, with rocks on it. Here is the plan in pseudocode: until at the flag, if rock ahead: mine. If path ahead: forward, else: turn right. Build it with blocks for both maps!",
    learn: "Use If alone when there is nothing to do otherwise. Use If / else when you must pick one of two things.",
    ...trails(
      { moves: "E4 S3 W4", marks: { 2: "R", 6: "R", 9: "R" } },
      { moves: "S2 W4 N3", marks: { 1: "R", 4: "R", 8: "R" } },
    ),
    palette: ["F", "L", "R", "M", "until", "if", "ifelse"],
    conds: ["pathAhead", "rockAhead"],
    check: { reach: true, uses: ["until", "if", "ifelse"] },
    par: 6,
    solution:
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    if path_ahead():\n        forward()\n    else:\n        right()",
    mustFail: [
      // Mine at every step: Mine with no rock ahead stops the run
      "while not at_flag():\n    mine()\n    if path_ahead():\n        forward()\n    else:\n        right()",
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        right()",
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    forward()",
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    if path_ahead():\n        forward()\n    else:\n        left()",
    ],
    hints: [
      "Read the plan one line at a time. Which words become a loop, and which become If blocks?",
      "Two checks go inside the loop. First an If for the rock (nothing to do if there is no rock). Then an If / else: path ahead or not?",
      "Repeat until at the flag: (If rock ahead: Mine), then (If path ahead: Move forward, else: Turn right).",
    ],
    ai: {
      title: "AI that plans step by step",
      body:
        "Researchers found that when you ask an AI chatbot to work through a problem step by step, like a plan, it often gets harder questions right. A step-by-step plan helps people for the same reason.",
      question: "Why can a step-by-step plan help with a hard problem?",
      options: ["It breaks a big problem into small steps", "It makes the computer run faster", "It hides the mistakes"],
      answer: 0,
      why: "Small steps are easier to get right and easier to check, for people and for AI.",
    },
  },
  {
    kind: "code",
    title: "Stuck at Rock Two",
    tag: "Debug",
    theme: "maze",
    mission:
      "Nano climbs the waterfall steps with Jump. It mines the first rock, but then it gets stuck at the second rock. One block is in the wrong place. Find it and move it!",
    learn: "A check before a loop runs only once. Put it inside the loop to check at every step.",
    heights: [
      "............",
      ".123456789..",
      "............",
      ".11.........",
    ],
    objects: [
      "............",
      ".ER..R..RF..",
      "............",
      ".P..........",
    ],
    tests: [
      {
        heights: [
          "............",
          "..12345678..",
          "............",
          ".11.........",
        ],
        objects: [
          "............",
          "..ER.R..RF..",
          "............",
          ".P..........",
        ],
      },
    ],
    palette: ["F", "L", "R", "J", "M", "until", "if"],
    conds: ["pathAhead", "rockAhead"],
    check: { reach: true, uses: ["until", "if"] },
    starter: "if rock_ahead():\n    mine()\nwhile not at_flag():\n    jump()",
    par: 4,
    solution: "while not at_flag():\n    if rock_ahead():\n        mine()\n    jump()",
    mustFail: ["while not at_flag():\n    mine()\n    jump()", "while not at_flag():\n    jump()"],
    hints: [
      "Press Run and watch: where does Nano stop? How many rocks did it mine?",
      "The If block checks for a rock only once, before the loop starts. Rock two comes later.",
      "Drag the If block (with Mine inside it) into the Repeat until loop, above Jump.",
    ],
    ai: {
      title: "Fix the plan first",
      body:
        "'If rock ahead: mine, then until at the flag: jump' and 'until at the flag: if rock ahead: mine, jump' use the same words in a different order, and they do different things. A mistake found in the plan is much easier to fix than one found in a finished program.",
      question: "When is the easiest time to fix a mistake?",
      options: ["In the plan, before you build", "After lots of people use the program", "Never, mistakes fix themselves"],
      answer: 0,
      why: "Changing a few words in a plan is quick. Fixing a finished program that people already use takes much more work.",
    },
  },
  {
    kind: "code",
    title: "Waterfall Run",
    tag: "Boss",
    theme: "maze",
    mission:
      "The big Waterfall Run! Paths bend left AND right, rocks block the way (mine only when you see one), and the flag waits in the middle of a wide pool deck. Get every gear and reach the flag on all 3 maps.",
    learn: "Put decisions inside a loop. The order of the checks matters: rock first, then straight, then left or right.",
    // main map: a 3x3 pool deck with the flag in the middle, so "always turn left when you can" (a wall
    // follower) circles the edge of the deck forever, while "straight first" walks in to the flag
    ...grid(["###...###", "###R#R...", "###.#G.F.", "SRG.##..."], "E"),
    tests: [
      trail({ moves: "N2 W3 N2 E4", marks: { 1: "R", 4: "R", 6: "G", 9: "R", 10: "G" } }),
      trail({ moves: "W6", marks: { 1: "R", 2: "R", 4: "G" } }),
    ],
    palette: ["F", "L", "R", "M", "until", "if", "ifelse"],
    conds: ["pathAhead", "pathLeft", "pathRight", "rockAhead"],
    check: { reach: true, uses: ["until", "if", "ifelse"] },
    par: 8,
    solution:
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()",
    mustFail: [
      // Mine at every step: Mine with no rock ahead stops the run
      "while not at_flag():\n    mine()\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()",
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    if path_ahead():\n        forward()\n    else:\n        right()",
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()",
      "while not at_flag():\n    mine()\n    if path_left():\n        left()\n    if path_ahead():\n        forward()\n    else:\n        right()",
    ],
    hints: [
      "Start from your Hairpin Falls plan. What is new here? Look at the left bends and the pool deck.",
      "Check 'path ahead' BEFORE the sides, so Nano walks straight into the pool deck. In the else part, add another If / else: path on the left? Turn left, else turn right.",
      "Repeat until at the flag: (If rock ahead: Mine), then (If path ahead: Move forward, else: (If path on the left: Turn left, else: Turn right)).",
    ],
    ai: {
      title: "An AI draft is not the final plan",
      body:
        "Some AI tools can write pseudocode or code for you. But they can make mistakes, like forgetting the left bends or the rocks. A good programmer reads the plan and tests it on tricky maps before trusting it.",
      question: "An AI tool writes a plan for your Waterfall Run. What should you do?",
      options: ["Read it and test it on all the maps", "Use it without looking at it", "Delete it without reading it"],
      answer: 0,
      why: "AI tools can be helpful, but they can be wrong. You are the programmer, so you check and test the plan.",
    },
  },
];
