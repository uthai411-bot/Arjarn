// Island 50 "Glitch Gulch" (G4, island 9 of 10: Big Bots 1: Words, Loops and Decisions).
// Topic: Bug hunting: predict, test, change one thing, run again
// Strands: DBG, PRG, DES, SYS. Theme: mine. Full brief: docs/botopia-islands.json ("50").
//   1. Tutorial (NEW_KIND:predict, predict-output): Tap-lines mode: a read-only program meant to reach the flag. Predict the stop tile; when Run differs, the step where it went wrong lights up, and the child taps that block.
//   2. Practice (blocks, fix-bug): A mining program has a wrong turn and a wrong repeat count. Hint 1 says 'fix one, run again'.
//   3. Twist (blocks, test-cases): The given program works on map A, but map B has the flag first and map C has no rocks. Change it so all 3 maps win.
//   4. Debug (blocks, fix-bug): A nested-loop tunnel digger has a block in the wrong loop and a missing Mine. Fix them one at a time.
//   5. Boss (blocks, mini-project): Gulch Rescue: write from scratch a program that wins 3 test maps (normal, zero rocks, rocks back-to-back) and collects every gear.
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

// Adaptations (the engine is the judge):
// - Tutorial: a predict level asks one question, so it is a tap_lines level. The mission asks the child to
//   picture the stop tile first; a wrong tap replays the run step by step and the failing block lights red.
// - Twist: Nano wins the moment it steps on the flag, so a "flag right in front" map can never break a
//   program that walks forward. The breaking maps are "the rocks start later" and "no rocks at all"; the
//   flag-in-front map is kept as a 4th edge case that must keep working after the fix.
// - Mine with no rock ahead stops the run ("nodig"), so the robust programs look first (rock sensor);
//   the old "mine every step" programs are mustFail.
// - Practice: Nano wins on the flag, and a mine-then-move loop can't end on the flag (there is no rock
//   on it), so the cart-track program ends with one plain Move forward.

export const ISLAND_50: LevelDef[] = [
  {
    kind: "predict",
    title: "The Glitchy Climb",
    tag: "Tutorial",
    theme: "mine",
    mission:
      "This program should take Nano up the ledge and to the flag, but it has one bug. Read it first and picture where Nano will stop. Then tap the wrong block!",
    learn: "Predict before you run. The block where Nano gets stuck is the first place to look for a bug.",
    view: "blocks",
    program: "forward()\njump()\nright()\nforward()\nforward()\nforward()\nforward()",
    ask: "tap_lines",
    bugLines: [4],
    fixes: ["mine()"],
    heights: [
      ".......",
      ".......",
      ".22223.",
      ".1.....",
      ".1.....",
      "...11..",
      ".......",
    ],
    objects: [
      ".......",
      ".......",
      "..R.FL.",
      ".......",
      ".N.....",
      "...P...",
      ".......",
    ],
    hints: [
      "Put your finger on Nano. Move it one block at a time.",
      "After the right turn, what is in front of Nano? Can Nano walk into it?",
      "A rock is in the way. The block just after the turn should be Mine, not Move.",
    ],
    ai: {
      title: "The first real bug",
      body:
        "In 1947, a team working on a giant computer called the Harvard Mark II found a real moth stuck inside it. They taped the moth into their notebook and wrote: 'First actual case of bug being found.' It was funny because engineers already called mistakes 'bugs'.",
      question: "Why was the moth note a joke?",
      options: [
        "Engineers already called mistakes 'bugs'",
        "Moths can write computer programs",
        "The computer was made of wood",
      ],
      answer: 0,
      why: "People said 'bug' for a mistake before 1947. This time the bug was a real insect!",
    },
  },
  {
    kind: "code",
    title: "Two Bugs in the Cart Track",
    tag: "Practice",
    theme: "mine",
    mission:
      "Nano must dig along the cart track and turn down to the flag. This program has TWO bugs. Fix one, run again, then fix the other.",
    learn: "Fix one bug at a time and run again after each fix. Then you know which change helped.",
    heights: [
      ".........",
      ".11111...",
      ".....1...",
      ".....1...",
      ".....112.",
      ".11......",
      ".........",
    ],
    objects: [
      ".........",
      ".ERRRR...",
      ".....R...",
      ".....R...",
      ".....F.L.",
      ".P.......",
      ".........",
    ],
    palette: ["F", "L", "R", "M", "rep"],
    starter: "for i in range(3):\n    mine()\n    forward()\nleft()\nfor i in range(2):\n    mine()\n    forward()\nforward()",
    par: 8,
    solution: "for i in range(4):\n    mine()\n    forward()\nright()\nfor i in range(2):\n    mine()\n    forward()\nforward()",
    mustFail: [
      // Mine at every step: Mine with no rock ahead stops the run
      "for i in range(4):\n    mine()\n    forward()\nright()\nfor i in range(2):\n    mine()\n    forward()\nmine()\nforward()",
    ],
    hints: [
      "Fix one, run again! Watch where Nano goes wrong first.",
      "Count the rocks before the corner. At the corner Nano must face the flag.",
      "Change the first Repeat from 3 to 4. Then change Turn left to Turn right.",
    ],
    ai: {
      title: "Testers keep apps safe",
      body:
        "Big apps and games have testers. Their job is to try every button and find bugs before you do. When they find one, the coders fix it, and the testers check it again.",
      question: "Why do companies pay people to test apps?",
      options: [
        "To find bugs before the users do",
        "To make the app slower",
        "To add more bugs for fun",
      ],
      answer: 0,
      why: "A bug found by a tester can be fixed before it surprises or harms the people who use the app.",
    },
  },
  {
    kind: "code",
    title: "Test Every Tunnel",
    tag: "Twist",
    theme: "mine",
    mission:
      "This program wins on Map 1. But testers made 3 more maps: a long tunnel where the rocks start later, a tunnel with no rocks, and a flag right in front. Change the program so all 4 maps win.",
    learn: "Test the edge cases: no rocks, rocks that start later, a flag right in front. A good program wins them all.",
    ...trails(
      { moves: "E4", marks: { 1: "R", 2: "R", 3: "R" } },
      { moves: "E13", marks: { 4: "R", 5: "R", 9: "R", 10: "R" } },
      { moves: "N4" },
      { moves: "W1" },
    ),
    palette: ["F", "M", "rep", "until", "while"],
    conds: ["rockAhead"],
    starter: "while rock_ahead():\n    mine()\n    forward()\nforward()",
    par: 4,
    solution: "while not at_flag():\n    while rock_ahead():\n        mine()\n    forward()",
    // Map 2 is 13 steps long, more than one Repeat can count (12), so "just count" does not pass the tests.
    mustFail: [
      "for i in range(4):\n    mine()\n    forward()",
      "for i in range(12):\n    mine()\n    forward()",
      "while rock_ahead():\n    mine()\n    forward()\nwhile not at_flag():\n    forward()",
      "while not at_flag():\n    mine()\n    forward()",
    ],
    hints: [
      "Run it on every map. On which maps does Nano stop too soon?",
      "Repeat while rock ahead stops when there is no rock. Counting steps fails on the long tunnel. Nano should only stop at the flag.",
      "Use Repeat until flag. Inside: Repeat while rock ahead: Mine. Then Move forward.",
    ],
    ai: {
      title: "Strange cases matter",
      body:
        "Testers try the strange cases on purpose: an empty box, a very long name, a road with snow. AI is tested the same way, on new examples it has never seen. A program that only works on one map is not finished.",
      question: "A drawing app works with 5 colours. Which test is an edge case?",
      options: [
        "Draw with 0 colours picked",
        "Draw a red circle again",
        "Draw a blue line again",
      ],
      answer: 0,
      why: "Zero colours is the unusual end of the range. Edge cases like this are where bugs like to hide.",
    },
  },
  {
    kind: "code",
    title: "The Terrace Digger",
    tag: "Debug",
    theme: "mine",
    mission:
      "Nano must dig 2 rocks on each terrace, then jump up to the next one, 3 times. The digger program has a missing Mine and a block in the wrong loop. Fix them one at a time.",
    learn: "In nested loops, check which loop each block is in. The inner loop repeats more often.",
    heights: [
      "............",
      "............",
      ".1112223334.",
      "............",
      "..11........",
      "............",
    ],
    objects: [
      "............",
      "............",
      ".ERR.RR.RRF.",
      "............",
      "..P.........",
      "............",
    ],
    palette: ["F", "L", "R", "J", "M", "rep"],
    starter: "for i in range(3):\n    for j in range(2):\n        forward()\n        jump()",
    par: 5,
    solution: "for i in range(3):\n    for j in range(2):\n        mine()\n        forward()\n    jump()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "for i in range(3):\n    for j in range(2):\n        mine()\n        jump()\n    jump()",
    ],
    hints: [
      "Run it. Nano bumps a rock straight away. Which block is missing?",
      "Each terrace has 2 rocks, so the inner loop digs and moves 2 times. How many times should Nano jump on each terrace?",
      "Put Mine before Move forward in the inner loop. Then drag Jump out, so it is in the outer loop only.",
    ],
    ai: {
      title: "Updates fix bugs",
      body:
        "Apps and tablets get updates. Many updates fix bugs that testers or users found, and some close holes that bad people could use. That is why keeping things updated helps keep you safe.",
      question: "Your tablet says an update is ready. What is a good idea?",
      options: [
        "Ask a grown-up, then install it",
        "Never update anything",
        "Install updates from any pop-up website",
      ],
      answer: 0,
      why: "Real updates fix bugs and safety holes. A grown-up can check it is the real update and not a trick.",
    },
  },
  {
    kind: "code",
    title: "Gulch Rescue",
    tag: "Boss",
    theme: "mine",
    mission:
      "Miners lost their gears in the gulch! Write one program that digs rocks, turns at every corner and collects every gear on all 3 test maps: a normal tunnel, a tunnel with no rocks and a tunnel full of rocks.",
    learn: "Write a program that survives the tests: use sensors, not counting, so it works on every map.",
    ...trails(
      { moves: "E3 S2 E3 N3 E2", marks: { 2: "R", 4: "G", 7: "R", 9: "G", 10: "R", 12: "G" } },
      { moves: "S2 W3 S2 E4", marks: { 3: "G", 8: "G", 10: "G" } },
      { moves: "E6 N2 W2", marks: { 1: "R", 2: "R", 3: "R", 4: "R", 5: "R", 6: "R", 7: "G", 9: "G" } },
    ),
    palette: ["F", "L", "R", "M", "rep", "until", "while", "if", "ifelse"],
    conds: ["rockAhead", "pathAhead", "pathLeft", "pathRight"],
    par: 8,
    solution:
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()",
    mustFail: [
      "while not at_flag():\n    mine()\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()",
      "while not at_flag():\n    mine()\n    forward()",
      "while not at_flag():\n    mine()\n    if path_ahead():\n        forward()\n    else:\n        right()",
      "for i in range(3):\n    mine()\n    forward()\nright()\nfor i in range(2):\n    forward()\nleft()\nfor i in range(3):\n    mine()\n    forward()\nleft()\nfor i in range(3):\n    mine()\n    forward()\nright()\nfor i in range(2):\n    forward()",
    ],
    hints: [
      "Start with Repeat until flag. What should Nano do on every step?",
      "If a rock is ahead, Mine. Then Move forward if there is a path. If not, Nano is at a corner: is the path on the left or the right?",
      "Inside Repeat until flag: If rock ahead: Mine. If path ahead: Move forward. Else: if path left, Turn left, else Turn right.",
    ],
    ai: {
      title: "Found a bug? Report it!",
      body:
        "Even big apps and AI helpers have bugs. Good players tell the makers, so the bug gets fixed for everyone. Many companies even thank people who find bugs and report them kindly.",
      question: "You find a bug in a game that lets you get free coins. What is the best thing to do?",
      options: [
        "Tell a grown-up and report it to the makers",
        "Use it to win against other players",
        "Tell everyone how to cheat with it",
      ],
      answer: 0,
      why: "Reporting a bug helps everyone. Using it to cheat is unfair to other players.",
    },
  },
];

