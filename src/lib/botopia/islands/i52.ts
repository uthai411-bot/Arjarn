// Island 52 "Homecoming Hollow" (G5, island 1 of 10: Big Bots 2: Counting, Data, Logic and Bits).
// Topic: Welcome back: warm up loops, until, if/else and binary after the break
// Strands: PRG, DBG, REP, IMP. Theme: forest. Full brief: docs/botopia-islands.json ("52").
// Levels (briefs):
//   1. Tutorial (NEW_KIND:predict, predict-output): End-tile + facing mode: read-only 'repeat 2 [repeat 3 [forward], right]'. Tap the stop tile and choose the final facing.
//   2. Practice (blocks, write-program): A hollow log tunnel with 3 rocks: write 'until at_flag: if rock_ahead mine; forward' from an empty board.
//   3. Twist (blocks, parsons): A shuffled line-following program (until, if/else, three moves). Reorder it to follow the forest trail on 2 test maps.
//   4. Debug (blocks, fix-bug): A mining loop uses path_ahead where rock_ahead is needed. One fix.
//   5. Boss (blocks, mini-project): Leaf Trail: collect 4 gears on a trail with jumps and rocks; one program for 2 maps (par star).
//
// Adaptations (the engine is the judge):
// - Level 1: a predict level asks ONE thing, so it asks for the stop tile (end_tile). The final facing is
//   talked through in the hints instead of being a second question.
// - Level 2: Mine with no rock ahead stops the run ("nodig"), so "mine(); forward()" loses (a mustFail). The
//   open check (reach + until + if) also makes the If the lesson asks for required.
// - Level 3: a Parsons puzzle in blocks = a starter that holds exactly the solution's blocks with the three
//   move blocks in the wrong slots.
// - Levels 4 and 5: Mine with no rock ahead stops the run, so a program must check for a rock first. Level 5:
//   Jump only moves up one step or down (on flat ground Nano hops in place), so the trail needs
//   "if path ahead: Forward, else: Jump"; Jump-only and mine-every-step programs are mustFail.
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

export const ISLAND_52: LevelDef[] = [
  {
    kind: "predict",
    title: "Welcome Back Loop",
    tag: "Tutorial",
    theme: "forest",
    mission:
      "Welcome back to Botopia! Nano is stretching its wheels after the holidays. Read the loops, then tap the tile where Nano will stop.",
    learn: "A loop inside a loop runs its whole inner part again on every round of the outer loop.",
    view: "blocks",
    program: "for i in range(2):\n    for i in range(3):\n        forward()\n    right()",
    ask: "end_tile",
    question: "Where will Nano stop? Keep track of which way Nano faces after each turn!",
    // right answer 4,4; one outer round only; inner loop read as 2; three outer rounds
    choices: ["4,1", "3,3", "4,4", "1,4"],
    heights: [
      "........",
      ".111111.",
      ".111111.",
      ".111111.",
      ".111111.",
      "........",
      ".11.....",
    ],
    objects: [
      "........",
      ".E....T.",
      "..f.....",
      "......T.",
      ".....fF.",
      "........",
      ".P......",
    ],
    hints: [
      "Start with the inner loop. What does Repeat 3 make Nano do?",
      "One round of the outer loop is 3 steps forward and then one right turn. The outer loop does that 2 times.",
      "Round 1: 3 steps east, then turn to face south. Round 2: 3 steps south, then turn to face west. Turning does not move Nano.",
    ],
    ai: {
      title: "Making or scrolling?",
      body:
        "Some screen time is for making things: coding a game, drawing or writing a story. Some is for watching an endless feed. Both use a screen, but making things grows your skills.",
      question: "Which one is creative screen time?",
      options: ["Building a level in Botopia", "Scrolling short videos for an hour", "Letting autoplay run until bedtime"],
      answer: 0,
      why: "When you build, you are the one making the choices and learning. A feed makes the choices for you.",
    },
  },
  {
    kind: "code",
    title: "The Hollow Tunnel",
    tag: "Practice",
    theme: "forest",
    mission:
      "Nano must get through a tunnel of old trees, but 3 rocks block the way. Start from an empty board and write one program for both tunnels. Mine only when a rock is ahead!",
    learn: "An If inside a loop checks again on every round, so Nano mines only when a rock is really there.",
    heights: [
      "............",
      ".1111111111.",
      ".1111111111.",
      ".1111111111.",
      "............",
      ".11.........",
    ],
    objects: [
      "............",
      ".TTTTTTTTTT.",
      ".E.R..RR..F.",
      ".TTTTTTTTTT.",
      "............",
      ".Pf.........",
    ],
    tests: [
      {
        heights: [".....", ".111.", ".111.", ".111.", ".111.", ".111.", ".111.", ".111.", ".....", ".11.."],
        objects: [".....", ".TST.", ".TRT.", ".T.T.", ".TRT.", ".TRT.", ".T.T.", ".TFT.", ".....", ".P..."],
      },
    ],
    palette: ["F", "L", "R", "M", "until", "if"],
    conds: ["pathAhead", "rockAhead"],
    par: 4,
    solution: "while not at_flag():\n    if rock_ahead():\n        mine()\n    forward()",
    check: { reach: true, uses: ["until", "if"] },
    mustFail: [
      "while not at_flag():\n    forward()",
      "while not at_flag():\n    mine()\n    forward()",
    ],
    hints: [
      "The two tunnels are different lengths. Which loop stops by itself at the flag?",
      "Inside 'Repeat until at the flag', Nano should mine only if a rock is in front. After that, it steps.",
      "Repeat until at the flag: If rock ahead: Mine. Then Move forward, inside the loop but outside the If.",
    ],
    ai: {
      title: "Feeds with no bottom",
      body:
        "Many apps use endless scrolling and autoplay. There is no last page, so there is no natural place to stop. Like a loop with no 'until', it just keeps going.",
      question: "A feed never ends. What is a smart way to stop?",
      options: [
        "Wait until the feed runs out",
        "Choose a stopping point before you start, like 'after 2 videos'",
        "Keep going until someone makes you stop",
      ],
      answer: 1,
      why: "An endless feed never runs out. You can give yourself an 'until', just like Nano's loop.",
    },
  },
  {
    kind: "code",
    title: "Mixed-Up Trail",
    tag: "Twist",
    theme: "forest",
    mission:
      "Nano wrote a trail-following program over the holidays, but the three move blocks got mixed up! Put each move in the right place so Nano follows the forest trail on both maps.",
    learn: "The right blocks in the wrong places still make a wrong program. Each move must sit under the check it matches.",
    ...trails(
      { moves: "E3 N2 E3 S4 E2", marks: { 5: "G", 12: "G" } },
      { moves: "N2 W3 N2 E5 S1", marks: { 3: "G", 9: "G" } },
    ),
    palette: ["F", "L", "R", "until", "ifelse"],
    conds: ["pathAhead", "pathLeft", "pathRight"],
    starter:
      "while not at_flag():\n    if path_ahead():\n        right()\n    else:\n        if path_left():\n            forward()\n        else:\n            left()",
    par: 6,
    solution:
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            left()\n        else:\n            right()",
    mustFail: [
      "while not at_flag():\n    if path_ahead():\n        right()\n    else:\n        if path_left():\n            forward()\n        else:\n            left()",
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        if path_left():\n            right()\n        else:\n            left()",
    ],
    hints: [
      "All the blocks you need are already here. Run it once and watch where Nano goes wrong.",
      "Read each check out loud. 'If path ahead' should be followed by a step, and 'If path on the left' by a turn to that side.",
      "If path ahead: Move forward. Else: If path on the left: Turn left, else: Turn right.",
    ],
    ai: {
      title: "How the feed picks",
      body:
        "A recommender is an AI that picks what you see next. It learns from what you click, what you like and how long you watch. The more you watch one kind of video, the more of it you get.",
      question: "You watch lots of cat videos. What will the AI most likely show you next?",
      options: ["More cat videos", "Only maths lessons", "Nothing at all"],
      answer: 0,
      why: "The AI learns from your watching. Lots of cat videos teaches it to show you even more cat videos.",
    },
  },
  {
    kind: "code",
    title: "Digging at Air",
    tag: "Debug",
    theme: "forest",
    mission:
      "Nano's mining program has one bug. Nano swings its pickaxe at empty air and never takes a step! Fix one block so Nano mines the rocks, walks and turns at the corners on both maps.",
    learn: "Each If must ask the right question. Mine needs 'rock ahead', not 'path ahead'.",
    ...trails(
      { moves: "E4 S4 W3", marks: { 2: "R", 6: "R", 10: "R" } },
      { moves: "N3 E5 S3", marks: { 1: "R", 6: "R", 9: "R" } },
    ),
    palette: ["F", "L", "R", "M", "until", "if", "ifelse"],
    conds: ["pathAhead", "pathLeft", "pathRight", "rockAhead"],
    starter:
      "while not at_flag():\n    if path_ahead():\n        mine()\n    else:\n        if path_ahead():\n            forward()\n        else:\n            right()",
    par: 6,
    solution:
      "while not at_flag():\n    if rock_ahead():\n        mine()\n    else:\n        if path_ahead():\n            forward()\n        else:\n            right()",
    mustFail: [
      // the bug as written
      "while not at_flag():\n    if path_ahead():\n        mine()\n    else:\n        if path_ahead():\n            forward()\n        else:\n            right()",
      // changed the wrong If: the second sensor instead of the first
      "while not at_flag():\n    if path_ahead():\n        mine()\n    else:\n        if rock_ahead():\n            forward()\n        else:\n            right()",
      // swapped the moves instead of fixing the sensor: walks into the first rock
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        if path_ahead():\n            mine()\n        else:\n            right()",
    ],
    hints: [
      "Press Run and watch Nano closely. Does it ever take a step?",
      "Look at the first If. It asks 'is the path clear?' and then mines. Which sensor should come before Mine?",
      "Change the first 'If path ahead' to 'If rock ahead'. Leave every other block alone.",
    ],
    ai: {
      title: "Pings that pull you back",
      body:
        "Notifications, like pings, badges and red dots, are made to grab your attention and pull you back into an app. You can switch many of them off, or ask a grown-up to help.",
      question: "You are doing homework and your tablet keeps pinging. What helps most?",
      options: ["Turn off notifications or use a focus mode", "Check every ping right away", "Turn the sound up louder"],
      answer: 0,
      why: "Every ping breaks your focus. Turning them off helps you keep your mind on your work and finish it.",
    },
  },
  {
    kind: "code",
    title: "Leaf Trail",
    tag: "Boss",
    theme: "forest",
    mission:
      "Leaf Trail! The trail turns, climbs and drops, and rocks sit on it. Collect all 4 gears and reach the flag. One program must win on both maps. Can you do it in 10 blocks?",
    learn: "A big program is small ideas joined together: a loop, a few If checks and the right move.",
    heights: [
      ".............",
      ".............",
      ".....332233..",
      ".....3....2..",
      ".....3....2..",
      ".....2....1..",
      ".11222....1..",
      ".............",
      ".11..........",
    ],
    objects: [
      ".............",
      ".............",
      "........RG...",
      ".....G.......",
      "..........R..",
      "..........G..",
      ".ER.G.....F..",
      ".............",
      ".Pf..........",
    ],
    tests: [
      {
        heights: [
          ".............",
          ".3...........",
          ".3...212333..",
          ".2...2.......",
          ".2...3.......",
          ".22333.......",
          ".............",
          ".11..........",
        ],
        objects: [
          ".............",
          ".S...........",
          ".R......GRF..",
          ".....G.......",
          ".G...........",
          "...GR........",
          ".............",
          ".P...........",
        ],
      },
    ],
    palette: ["F", "L", "R", "J", "M", "until", "if", "ifelse"],
    conds: ["pathAhead", "pathLeft", "pathRight", "rockAhead"],
    par: 10,
    solution:
      "while not at_flag():\n    if path_left():\n        left()\n    if path_right():\n        right()\n    if rock_ahead():\n        mine()\n    if path_ahead():\n        forward()\n    else:\n        jump()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "while not at_flag():\n    if path_left():\n        left()\n    if path_right():\n        right()\n    if rock_ahead():\n        mine()\n    if path_ahead():\n        jump()\n    else:\n        jump()",
      // Forward can't climb the steps
      "while not at_flag():\n    if path_left():\n        left()\n    if path_right():\n        right()\n    if rock_ahead():\n        mine()\n    forward()",
      // Jump as the only move: on flat ground it only hops in place
      "while not at_flag():\n    if path_left():\n        left()\n    if path_right():\n        right()\n    if rock_ahead():\n        mine()\n    jump()",
      // forgot the rocks
      "while not at_flag():\n    if path_left():\n        left()\n    if path_right():\n        right()\n    if path_ahead():\n        forward()\n    else:\n        jump()",
      // mines at every step
      "while not at_flag():\n    if path_left():\n        left()\n    if path_right():\n        right()\n    mine()\n    if path_ahead():\n        forward()\n    else:\n        jump()",
    ],
    hints: [
      "Think about one square at a time: does Nano need to turn? Is a rock in the way? Then move.",
      "Forward can't climb a step, but Jump can. On flat ground Jump only hops in place, so use If / else: path ahead? Forward. If not, Jump.",
      "Repeat until at the flag: If path left: Turn left. If path right: Turn right. If rock ahead: Mine. If path ahead: Forward, else: Jump.",
    ],
    ai: {
      title: "Your screen time plan",
      body:
        "You choose how to use your screen time. Making, learning and talking with people you love often leave you feeling better than endless scrolling. A plan helps you choose.",
      question: "After school you have 30 minutes of screen time. What would you choose?",
      options: [
        "Build or code something new",
        "Video call a friend or a grandparent",
        "Watch one show I picked, then stop",
        "Scroll a feed and see what comes",
      ],
      answer: -1,
      why: "There is no single right answer. The best screen time is time you chose on purpose.",
      whyEach: [
        "Making things grows your skills, and you can be proud of what you built.",
        "Talking with people you care about is one of the best uses of a screen.",
        "Choosing one show and a stopping point means you are in charge, not the autoplay.",
        "Feeds are built to keep you there. If you scroll, set a timer first so you decide when to stop.",
      ],
    },
  },
];
