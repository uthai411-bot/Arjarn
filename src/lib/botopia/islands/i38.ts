// Island 38 "Bumpy Quarry" (G3, island 2 of 8: Little Bots 3: Tricks, Sensors and Signals).
// Topic: If rock ahead, then mine: Nano decides with a sensor
// Strands: PRG, SYS, DBG. Theme: mine. Full brief: docs/botopia-islands.json ("38").
//   1. Tutorial (blocks, faded-copy): A quarry track: starter until [ if rock_ahead [ ] ; F ]; the child drops M into the if. Palette adds if + rock_ahead.
//   2. Practice (blocks, test-cases): Three test maps with rocks in different places; the same if-program must pass all three while the child watches it choose.
//   3. Twist (blocks, write-program): Make My Move = [if rock_ahead [M]; F], repeat it along a rocky track, then Jump until the flag up the steps (revisits Jump and fn).
//   4. Debug (blocks, fix-bug): F was put inside the if, so Nano only moves when a rock is there and yawns at an empty tile. Drag F out of the if.
//   5. Boss (blocks, write-program): A long quarry with rocks and gears on 3 test maps. One program using until, if and fn (par star).
//
// Note on the If: Mine with no rock ahead stops the run ("nodig") and an empty If does not count
// for the open check, so "mine every step" and "Mine under an empty If" both lose. Every level still
// uses the open check `check: { reach: true, uses: [...] }` so the If (the lesson) is part of the win,
// and lists those shortcuts in mustFail. Twist: Jump only moves up one step or down (on flat ground
// Nano hops in place), so it is no longer a do-everything move. My Move = [if rock [M]; F] runs the
// rocky flat part (Repeat 6), then "until flag: Jump" climbs the steps. "Until flag: Jump" alone hops
// forever, and "until flag: My Move" bumps at the first step: both are mustFail.
import type { AiCard, LevelDef } from "../levels.ts";

const card = (title: string, body: string, question: string, options: string[], answer: number, why: string): AiCard => ({
  title,
  body,
  question,
  options,
  answer,
  why,
});

const SOLVE = "while not at_flag():\n    if rock_ahead():\n        mine()\n    forward()";
const MINE_ALWAYS = "while not at_flag():\n    mine()\n    forward()";
const ONLY_FORWARD = "while not at_flag():\n    forward()";
const MY_MOVE = "def my_move():\n    if rock_ahead():\n        mine()\n    forward()\n\n";
const MY_JUMP = "def my_move():\n    if rock_ahead():\n        mine()\n    jump()\n\n";

export const ISLAND_38: LevelDef[] = [
  {
    little: true,
    kind: "code",
    title: "Rock or No Rock?",
    tag: "Tutorial",
    theme: "mine",
    mission: "Rocks block the quarry track! Put Mine inside the If, so Nano digs only when a rock is ahead.",
    learn: "If checks first. Nano mines only when its sensor sees a rock.",
    heights: ["11111111", "11111111", "........"],
    objects: ["HHHHHHHH", "E.R...RF", "........"],
    palette: ["F", "M", "until", "if"],
    conds: ["rockAhead"],
    par: 4,
    starter: "while not at_flag():\n    if rock_ahead():\n        pass\n    forward()",
    solution: SOLVE,
    check: { reach: true, uses: ["until", "if"] },
    mustFail: [ONLY_FORWARD, MINE_ALWAYS],
    hints: [
      "Press Go. Where does Nano get stuck?",
      "The If box is empty. What should Nano do at a rock?",
      "Drag Mine into the If box.",
    ],
    ai: card(
      "Nano's rock sensor",
      "A sensor helps a robot notice the world. Nano's rock sensor looks at the tile in front and says yes or no.",
      "How does Nano know a rock is ahead?",
      ["📡 A sensor", "🔮 Magic"],
      0,
      "Nano's sensor checks the tile in front. Then the If can choose what to do.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Three Quarries",
    tag: "Practice",
    theme: "mine",
    mission: "Three quarries, rocks in new spots! Make ONE program that works on all three maps.",
    learn: "One If program works on every map, because Nano checks each tile.",
    heights: ["1111111111", "1111111111", ".........."],
    objects: ["HHHHHHHHHH", "E.RR...F..", ".........."],
    tests: [
      { heights: ["1111111111", "1111111111", ".........."], objects: ["HHHHHHHHHH", "ER..G..R.F", ".........."] },
      { heights: ["1111111111", "1111111111", ".........."], objects: ["HHHHHHHHHH", "E....RGF..", ".........."] },
    ],
    palette: ["F", "M", "until", "if"],
    conds: ["rockAhead"],
    par: 4,
    solution: SOLVE,
    check: { reach: true, uses: ["until", "if"] },
    mustFail: [ONLY_FORWARD, MINE_ALWAYS, "while not at_flag():\n    forward()\n    if rock_ahead():\n        mine()"],
    hints: [
      "Rocks are in new spots on each map. Counting steps won't work.",
      "Keep going until the flag. Check for a rock each time.",
      "Until flag: If rock, Mine. Then Forward.",
    ],
    ai: card(
      "Sensors are inputs",
      "An input is what goes into a computer. Sensors are inputs. A mic takes in sound. A camera takes in light.",
      "Which one is an input?",
      ["🎤 Microphone", "🔊 Speaker"],
      0,
      "A microphone takes sound in, so it is an input. A speaker sends sound out.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Climb the Quarry",
    tag: "Twist",
    theme: "mine",
    mission: "Rocks, then steps up! My Move: if rock, mine, then roll. Use it on the flat part, then Jump up.",
    learn: "Put an If inside My Move. Forward rolls on flat ground. Jump climbs a step.",
    heights: ["1111111234", "1111111234", ".........."],
    objects: ["HHHHHHHHHH", "E.R..RG..F", ".........."],
    palette: ["F", "J", "M", "rep", "until", "if", "fn"],
    conds: ["rockAhead"],
    par: 7,
    solution: MY_MOVE + "for i in range(6):\n    my_move()\nwhile not at_flag():\n    jump()",
    check: { reach: true, uses: ["until", "if", "fn"] },
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "def my_move():\n    if rock_ahead():\n        mine()\n    jump()\n\nfor i in range(6):\n    my_move()\nwhile not at_flag():\n    jump()",
      MY_MOVE + "while not at_flag():\n    my_move()",
      "while not at_flag():\n    jump()",
      MY_JUMP + "while not at_flag():\n    my_move()",
      "def my_move():\n    mine()\n    forward()\n\nfor i in range(6):\n    my_move()\nwhile not at_flag():\n    jump()",
      "for i in range(6):\n    if rock_ahead():\n        mine()\n    forward()\nwhile not at_flag():\n    jump()",
    ],
    hints: [
      "Forward can't climb a step. Which move can?",
      "My Move: If rock, Mine. Then Forward. Repeat it 6 times.",
      "Then Repeat until flag: Jump.",
    ],
    ai: card(
      "Doors that see you",
      "Many shop doors have a motion sensor. It notices you walk close. Then the door opens by itself.",
      "What does an automatic door sense?",
      ["🚶 You moving", "🍦 Ice cream", "🎵 A song"],
      0,
      "The door's sensor notices someone moving near it. That input tells the door to open.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Sleepy Nano",
    tag: "Debug",
    theme: "mine",
    mission: "Nano digs one rock, then stops and yawns! One block is in the wrong place. Find it and fix it!",
    learn: "Only blocks inside the If wait for a rock. Forward must be outside.",
    heights: ["11.", "11.", "11.", "11.", "11.", "11.", "11.", "11.", "11."],
    objects: ["HF.", "H..", "H..", "HR.", "HR.", "HG.", "H..", "HR.", "HN."],
    palette: ["F", "M", "until", "if"],
    conds: ["rockAhead"],
    par: 4,
    starter: "while not at_flag():\n    if rock_ahead():\n        mine()\n        forward()",
    solution: SOLVE,
    check: { reach: true, uses: ["until", "if"] },
    mustFail: ["while not at_flag():\n    if rock_ahead():\n        mine()\n        forward()", MINE_ALWAYS],
    hints: [
      "Tap Step. Where does Nano stop?",
      "Forward is inside the If. It only runs at a rock.",
      "Drag Forward out of the If, under it.",
    ],
    ai: card(
      "Screens feel touch",
      "A phone screen has a touch sensor. It feels where your finger is, and the phone does what you tap.",
      "What does a phone screen sense?",
      ["👆 Your finger", "👃 A smell"],
      0,
      "A touch screen senses your finger. Touch is an input, like sound and light.",
    ),
  },
  {
    little: true,
    kind: "code",
    title: "Round the Big Quarry",
    tag: "Boss",
    theme: "mine",
    mission: "Drive round the big quarry on 3 maps! Get every gear, mine the rocks, and stop at the flag.",
    learn: "Until, If and My Move work as a team. One short program fits every map.",
    heights: [".......", ".11111.", ".1...1.", ".1...1.", ".1...1.", ".11111.", "......."],
    objects: [".......", ".E.RG..", ".....R.", ".......", ".....F.", ".......", "......."],
    tests: [
      {
        heights: [".......", ".11111.", ".1...1.", ".1...1.", ".1...1.", ".11111.", "......."],
        objects: [".......", ".ER....", ".......", ".....R.", ".......", "..FR.G.", "......."],
      },
      {
        heights: [".......", ".11111.", ".1...1.", ".1...1.", ".1...1.", ".11111.", "......."],
        objects: [".......", ".E..R..", ".....G.", ".F.....", ".....R.", ".R.G...", "......."],
      },
    ],
    palette: ["F", "L", "R", "M", "until", "if", "fn"],
    conds: ["rockAhead"],
    par: 9,
    solution: MY_MOVE + "while not at_flag():\n    my_move()\n    my_move()\n    my_move()\n    my_move()\n    right()",
    check: { reach: true, uses: ["until", "if"] },
    mustFail: [
      MY_MOVE + "while not at_flag():\n    my_move()",
      MY_MOVE + "while not at_flag():\n    my_move()\n    my_move()\n    my_move()\n    my_move()\n    left()",
      "def my_move():\n    mine()\n    forward()\n\nwhile not at_flag():\n    my_move()\n    my_move()\n    my_move()\n    my_move()\n    right()",
    ],
    hints: [
      "Each side of the quarry takes 4 moves. Then turn.",
      "Make My Move: If rock, Mine. Then Forward.",
      "Until flag: My Move 4 times, then Right.",
    ],
    ai: card(
      "Sensors everywhere",
      "Sensors are a computer's inputs: light, sound and touch. A street light has a light sensor for the dark.",
      "It gets dark and a street light turns on. Which sensor?",
      ["💡 Light", "👂 Sound", "👆 Touch"],
      0,
      "A light sensor notices the dark. That input tells the street light to switch on.",
    ),
  },
];
