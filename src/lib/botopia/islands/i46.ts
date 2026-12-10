// Island 46 "Daisy Dell" (G4, island 4 of 10: Big Bots 1: Words, Loops and Decisions).
// Topic: Review day: sequences, loops and nested loops in new places
// Strands: PRG, DBG, ALG, IMP. Theme: meadow. Full brief: docs/botopia-islands.json ("46").
//   1. Tutorial (NEW_KIND:predict, predict-output): End-tile mode: read-only 'repeat 3 [forward, forward, right]' on a picnic lawn. Tap where Nano stops, then watch it run with each block lighting up.
//   2. Practice (blocks, parsons): A starter with 6 correct blocks in shuffled order (repeat, forward, jump, left...). Drag them into order. No extra blocks.
//   3. Twist (blocks, test-cases): Two meadow maps with the same 4-zig pattern but different scenery and gear spots; one nested-loop program must win both.
//   4. Debug (blocks, fix-bug): Nano stops one step before the blanket: the repeat count is 4 but should be 5. Fix the single number.
//   5. Boss (blocks, mini-project): Lakeside Loop: collect 4 gears around a pond with two small hills and end on the flag (par star at 8 blocks).
// AI / society thread: healthy tech habits (eye breaks, posture, moving, good stopping points, bedtime).
import type { LevelDef } from "../levels.ts";

export const ISLAND_46: LevelDef[] = [
  // 1. Tutorial: predict where a loop leaves Nano (three sides of a square on the picnic lawn).
  {
    kind: "predict",
    title: "Picnic Lawn Guess",
    tag: "Tutorial",
    theme: "meadow",
    mission:
      "Welcome to Daisy Dell! Read Nano's loop first, then tap the letter on the square where you think Nano will stop. After that, watch each block light up as Nano runs.",
    learn: "Read a loop one round at a time to predict where the robot stops.",
    question: "Where will Nano stop? Tap a letter.",
    view: "blocks",
    program: "for i in range(3):\n    forward()\n    forward()\n    right()",
    ask: "end_tile",
    choices: ["1,3", "3,3", "1,1", "3,1"],
    heights: ["111111", "111111", "111111", "111111", "111111"],
    objects: ["..f..F", ".E...T", "P.....", "......", "f..f.."],
    hints: [
      "Put your finger on Nano. Follow the blocks inside the loop, one round at a time.",
      "One round is: two steps, then turn right. The loop does that round 3 times.",
      "Three rounds walk three sides of a square. Nano stops on the fourth corner, two squares from its start.",
    ],
    ai: {
      title: "Rest your eyes: 20-20-20",
      body:
        "When we stare at a screen, we blink less and our eyes get tired and dry. Eye doctors suggest the 20-20-20 rule: every 20 minutes, look at something about 6 metres (20 feet) away for 20 seconds.",
      question: "You have played for 20 minutes. What is a good eye break?",
      options: [
        "Look out of the window at a far tree for 20 seconds",
        "Hold the screen closer to your face",
        "Switch to a different screen for a while",
      ],
      answer: 0,
      why: "Looking far away lets the eye muscles relax. A closer screen or another screen keeps them working hard.",
    },
  },

  // 2. Practice: Parsons puzzle. The starter has exactly the 6 blocks of the answer, shuffled.
  {
    kind: "code",
    title: "Daisy Hill Shuffle",
    tag: "Practice",
    theme: "meadow",
    mission:
      "A gust of wind mixed up Nano's program! All 6 blocks are here, but in the wrong order. Drag them into the right order so Nano climbs Daisy Hill to the flag.",
    learn: "Order matters, inside a loop and outside it.",
    heights: [
      "..........",
      ".11223344.",
      ".11223344.",
      ".11223344.",
      "..........",
    ],
    objects: [
      "..........",
      "..f.....F.",
      ".E........",
      ".P..f.T...",
      "..........",
    ],
    palette: ["F", "J", "L", "rep"],
    par: 6,
    starter: "left()\nfor i in range(3):\n    forward()\n    jump()\nforward()\nforward()",
    solution: "forward()\nfor i in range(3):\n    jump()\n    forward()\nleft()\nforward()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "jump()\nfor i in range(3):\n    jump()\n    jump()\nleft()\njump()",
    ],
    hints: [
      "Look at the hill first. Where does Nano need to jump, and where does it walk?",
      "Nano walks one step before the first jump. On each terrace it jumps up, then walks one step.",
      "Order: Move forward, then Repeat 3 with Jump then Move forward inside, then Turn left, then Move forward.",
    ],
    ai: {
      title: "Sit like a robot builder",
      body:
        "Good posture helps your back and neck. Sit back in your chair with your feet flat on the floor. Keep the screen about an arm's length away, with the top of the screen near your eye level.",
      question: "Which is the healthiest way to use a tablet?",
      options: [
        "Hunched over with the tablet low on your lap",
        "Sitting back, feet flat, screen near eye level",
        "Lying on your tummy in bed with the screen close",
      ],
      answer: 1,
      why: "Sitting back with the screen near eye level keeps your neck straight, so it doesn't get sore.",
    },
  },

  // 3. Twist: one nested-loop program must win two maps with the same zig-zag road.
  //    Map 1 is an open meadow (other routes work there); map 2 is a boardwalk over a pond.
  //    (Adapted: the verifier needs maps that differ, so map 1 shows no road; only the gear spots and the
  //    boardwalk tell the child the zig shape.)
  {
    kind: "code",
    title: "Two Meadows, One Program",
    tag: "Twist",
    theme: "meadow",
    mission:
      "Nano has two jobs today: an open meadow and a zig-zag boardwalk over a pond. The gears are in different places, but the same zig-zag trip can win both. Write ONE program that wins on both maps!",
    learn: "A good program works on every map, not just the one you tested.",
    heights: [
      "...............",
      ".1111111111111.",
      ".1111111111111.",
      ".1111111111111.",
      ".1111111111111.",
      ".1111111111111.",
      "...............",
    ],
    objects: [
      "...............",
      "...T.f.T.....F.",
      ".P........G....",
      ".f..........T..",
      "....G.......f..",
      ".E........f....",
      "...............",
    ],
    tests: [
      {
        heights: [
          "...............",
          "..11.........1.",
          "..1.......1111.",
          ".......1111....",
          "....1111...11..",
          ".1111..........",
          "...............",
        ],
        objects: [
          "...............",
          "..Tf.........F.",
          "..f............",
          ".........G.....",
          "...........fP..",
          ".E.G...........",
          "...............",
        ],
      },
    ],
    palette: ["F", "L", "R", "rep"],
    par: 6,
    solution: "for i in range(4):\n    for j in range(3):\n        forward()\n    left()\n    forward()\n    right()",
    // the "it worked on map 1" program: a different zig shape that cuts across the open meadow,
    // but steps into the pond on the boardwalk map
    mustFail: ["for i in range(4):\n    forward()\n    left()\n    forward()\n    right()\n    forward()\n    forward()"],
    hints: [
      "Tap the map buttons. On the meadow Nano can walk anywhere, but the boardwalk has only one road. That road shows you the pattern.",
      "One zig is: three steps, turn left, one step, turn right. The road has 4 zigs.",
      "Put Repeat 3 [Move forward] inside Repeat 4, then add Turn left, Move forward, Turn right.",
    ],
    ai: {
      title: "Move your body",
      body:
        "Sitting still for a long time is not good for growing bodies. A short break every half hour or so to stretch, walk or drink some water helps your body. It helps your brain think better when you come back, too.",
      question: "You are stuck on a level and feel grumpy. What could help most?",
      options: [
        "Keep pressing Run faster and faster",
        "Take a 5-minute stretch break, then look again",
        "Play for another hour without stopping",
      ],
      answer: 1,
      why: "A short break calms you down. Lots of coders find the answer right after a walk or a stretch!",
    },
  },

  // 4. Debug: off-by-one repeat. Nano stops one square before the picnic blanket.
  {
    kind: "code",
    title: "One Step Short",
    tag: "Debug",
    theme: "meadow",
    mission:
      "Nano climbs the hill and walks down to the flag by the picnic blanket, but it stops one square too early! Find the wrong number and fix it.",
    learn: "Off-by-one: a repeat count that is one too small or too big is a very common bug.",
    heights: [
      ".......",
      ".12233.",
      ".11113.",
      ".11113.",
      ".11112.",
      ".11112.",
      ".11111.",
      ".......",
    ],
    objects: [
      ".......",
      ".E.....",
      "..f.T..",
      ".P.....",
      "...f...",
      "..T....",
      ".....F.",
      ".......",
    ],
    palette: ["F", "J", "R", "rep"],
    par: 6,
    starter: "for i in range(2):\n    jump()\n    forward()\nright()\nfor i in range(4):\n    forward()",
    solution: "for i in range(2):\n    jump()\n    forward()\nright()\nfor i in range(5):\n    forward()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "for i in range(2):\n    jump()\n    jump()\nright()\nfor i in range(5):\n    jump()",
    ],
    hints: [
      "Run it and watch where Nano stops. How far is it from the flag?",
      "The climb is fine. Count the squares from the hilltop corner down to the flag.",
      "There are 5 squares to walk after the turn, but the last loop only repeats 4 times. Change 4 to 5.",
    ],
    ai: {
      title: "A good stopping point",
      body:
        "Many apps and games are made to keep you playing: the next video starts by itself, and streaks ask you to come back every day. A healthy habit is to pick your stopping point before you start, like 'after this island'.",
      question: "When is a good time to stop playing?",
      options: [
        "In the middle of a tricky level",
        "When you finish the level or island you planned",
        "Never, because there is always one more level",
      ],
      answer: 1,
      why: "Stopping after a finished level feels good, your progress is saved, and you planned it yourself.",
    },
  },

  // 5. Boss: Lakeside Loop. A loop of 2 equal rounds ends where it starts and Nano cannot start on the flag,
  //    so Nano first steps onto the picnic flag (it only counts with all 4 gears), goes round the pond
  //    over two small hills collecting 4 gears, and comes back to the flag.
  {
    kind: "code",
    title: "Lakeside Loop",
    tag: "Boss",
    theme: "meadow",
    mission:
      "Boss time! Step onto the picnic flag, then walk all the way round the pond. Collect all 4 gears, jump over the two small hills, and finish back on the flag. The flag only counts when you have all 4 gears. Can you do it in 8 blocks?",
    learn: "Find the part of the trip that repeats, and put loops inside loops to make it short.",
    heights: [
      ".........",
      "..11.....",
      ".........",
      "..121....",
      "..1.1..1.",
      "..1.1.11.",
      ".1121....",
      ".........",
    ],
    objects: [
      ".........",
      "..Tf.....",
      ".........",
      "...G.....",
      "....G..f.",
      "..G...PT.",
      ".EFG.....",
      ".........",
    ],
    palette: ["F", "J", "L", "R", "rep"],
    par: 8,
    solution:
      "forward()\nfor i in range(2):\n    jump()\n    forward()\n    left()\n    for j in range(3):\n        forward()\n    left()",
    // forgetting the first step onto the flag: Nano bumps into the first hill
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "jump()\nfor i in range(2):\n    jump()\n    jump()\n    left()\n    for j in range(3):\n        jump()\n    left()",
      "for i in range(2):\n    jump()\n    forward()\n    left()\n    for j in range(3):\n        forward()\n    left()",
    ],
    hints: [
      "Trace the trip with your finger. The first half of the loop and the second half look the same.",
      "Half a loop is: jump onto a hill, step down, turn left, walk 3 squares, turn left. Do not forget the first step onto the flag.",
      "Move forward, then Repeat 2 with: Jump, Move forward, Turn left, Repeat 3 [Move forward], Turn left.",
    ],
    ai: {
      title: "My healthy tech loop",
      body:
        "Healthy tech habits are like a loop you repeat every day: play, rest your eyes, move, and stop at a good point. Screens late at night can make it harder to fall asleep, so many families switch them off about an hour before bed.",
      question: "Which healthy tech habit will you try this week?",
      options: [
        "The 20-20-20 eye break",
        "A stretch break every half hour",
        "Screens off an hour before bed",
      ],
      answer: -1,
      whyEach: [
        "Great! Set a timer and look far away for 20 seconds every 20 minutes.",
        "Great! Stand up, stretch and drink some water, then come back fresh.",
        "Great! A calm hour without screens helps you fall asleep and wake up ready.",
      ],
      why: "Every one of these is a healthy habit. Pick one, try it all week, then add another!",
    },
  },
];
