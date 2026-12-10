// Island 45 "Nesting Nook" (G4, island 3 of 10: Big Bots 1: Words, Loops and Decisions).
// Topic: Loops inside loops: squares, terraces and rows of trees
// Strands: PRG, ALG, MTH. Theme: farm. Full brief: docs/botopia-islands.json ("45").
//   1. Tutorial (blocks, fill-gap): A square orchard with a gear at each corner. Starter: outer 'repeat 4 [ _ , right]'; the child puts 'repeat 3 [forward]' inside (palette F R rep).
//   2. Practice (blocks, write-program): Rice terraces: each is 2 steps forward then a jump, 4 terraces to the top flag. Build from an empty board (par 4 star).
//   3. Twist (NEW_KIND:predict, predict-output): Count mode: read-only 'repeat 3 [repeat 4 [forward], right]'. Predict how many times forward runs (12), then watch the counter tick.
//   4. Debug (blocks, fix-bug): The square-walk program has its turn inside the inner loop, so Nano spins in place. Move one block to the outer loop.
//   5. Boss (blocks, refactor-to-par): Orchard Harvest: 9 gears in 3 rows of 3 on a 3-terrace staircase. Nano's backpack holds 7 blocks (parRequired), so only a Repeat inside a Repeat fits.
import type { LevelDef } from "../levels.ts";

export const ISLAND_45: LevelDef[] = [
  {
    kind: "code",
    title: "Round the Orchard",
    tag: "Tutorial",
    theme: "farm",
    mission:
      "Nano stands on one corner of a square orchard. There is a gear on each of the other 3 corners. Walk all the way round, grab the gears and stop at the gate flag!",
    learn: "A Repeat can go inside another Repeat. The inside loop runs all the way through each time the outside loop goes round once.",
    heights: [
      "........",
      ".111111.",
      ".111111.",
      ".111111.",
      ".111111.",
      ".111111.",
      "........",
    ],
    objects: [
      "........",
      ".E..G.C.",
      ".FTT..C.",
      "..TT.P..",
      ".G..G.f.",
      "...C..L.",
      "........",
    ],
    palette: ["F", "R", "rep"],
    par: 4,
    starter: "for i in range(4):\n    right()",
    solution: "for i in range(4):\n    for j in range(3):\n        forward()\n    right()",
    mustFail: [
      "for i in range(4):\n    forward()\n    right()",
      "for i in range(4):\n    right()\n    for j in range(3):\n        forward()",
      "for i in range(4):\n    for j in range(3):\n        forward()\n        right()",
    ],
    hints: [
      "Each side of the orchard is the same: walk, then turn. How many steps is one side?",
      "One side is 3 steps. Put a small Repeat inside the big Repeat, above Turn right. What goes inside it?",
      "Repeat 4 times: (Repeat 3 times: Move forward), then Turn right.",
    ],
    ai: {
      title: "Robot tractors drive in loops",
      body:
        "Some tractors can drive by themselves. They use GPS to know where they are. They drive down a row, turn at the end, and do it again and again. That is a loop, just like yours!",
      question: "A robot tractor ploughs row after row. What is that like in a program?",
      options: ["A loop that repeats the same steps", "One single step", "A random guess each time"],
      answer: 0,
      why: "The tractor does the same steps for every row, so its program uses a loop.",
    },
  },
  // Brief adapted: "2 steps forward then a jump" in a straight line could be solved by Repeat 12 [Jump]
  // back when Jump also walked on flat ground (now it hops in place there), so no inner loop was needed. Here the terraces wrap round a hill:
  // walk 3, turn left, jump up. The turn keeps Jump apart from the walking, so the inner Repeat is
  // what gets the par star (Repeat 3 [Repeat 3 [forward], left, jump] = 5 blocks; one Repeat = 6).
  {
    kind: "code",
    title: "Terrace Hill",
    tag: "Practice",
    theme: "farm",
    mission:
      "Rice terraces wrap round this little hill like a ribbon. Climb them to the flag on the top terrace. Build your program from an empty board!",
    learn: "Find the part that repeats, then find the part that repeats inside it.",
    heights: [
      "........",
      ".33333..",
      ".33332..",
      "..4442..",
      "..4442..",
      "..4442..",
      "..11111.",
      "........",
    ],
    objects: [
      "........",
      ".CLCCT..",
      ".F......",
      "..TTT...",
      "..TPT...",
      "..TTT...",
      "..E...T.",
      "........",
    ],
    palette: ["F", "L", "R", "J", "rep"],
    par: 5,
    solution: "for i in range(3):\n    for j in range(3):\n        forward()\n    left()\n    jump()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "for i in range(3):\n    for j in range(3):\n        jump()\n    left()\n    jump()",
      "for i in range(3):\n    for j in range(3):\n        forward()\n    jump()\n    left()",
      "for i in range(3):\n    for j in range(4):\n        forward()\n    left()\n    jump()",
    ],
    hints: [
      "Watch one terrace. What does Nano do on it, and what does it do at the end?",
      "On each terrace Nano walks 3 steps. At the end it turns left, then jumps up to the next terrace.",
      "Repeat 3 times: (Repeat 3 times: Move forward), Turn left, Jump forward.",
    ],
    ai: {
      title: "Drones that look after rice",
      body:
        "In many countries, small drones fly over rice fields. They spray water, plant food, or medicine that keeps bugs away. A drone flies along one row, moves over, and flies the next row. Row after row, the same pattern repeats.",
      question: "Why does the drone fly the same pattern again and again?",
      options: ["So every part of the field gets sprayed", "Because it is bored", "So it can get lost"],
      answer: 0,
      why: "Repeating the row pattern means no part of the field is missed.",
    },
  },
  {
    kind: "predict",
    title: "Tractor Count",
    tag: "Twist",
    theme: "farm",
    mission:
      "The tractor program is locked, so you can only read it. How many times will Move forward run? Work it out in your head first, then watch Nano check your answer.",
    learn: "In a loop inside a loop, the inside blocks run outside times inside.",
    question: "How many squares will Nano move?",
    view: "blocks",
    program: "for i in range(3):\n    for j in range(4):\n        forward()\n    right()",
    ask: "count",
    metric: "moves",
    heights: [
      "........",
      ".111111.",
      ".1...11.",
      ".1...11.",
      ".1...11.",
      ".111111.",
      "........",
    ],
    objects: [
      "........",
      ".E....C.",
      ".C....C.",
      ".f....P.",
      ".C....C.",
      ".F....f.",
      "........",
    ],
    hints: [
      "Look at the inside loop first. How many steps does it make each time?",
      "The inside loop makes 4 steps. The outside loop runs it 3 times.",
      "3 times 4 steps: add 4 + 4 + 4.",
    ],
    ai: {
      title: "Input, process, output",
      body:
        "A smart farm sprinkler works in three parts. INPUT: a sensor feels if the soil is dry. PROCESS: a small computer decides what to do. OUTPUT: the water turns on. Many farm machines work this way.",
      question: "In the smart sprinkler, which part is the INPUT?",
      options: ["The sensor feels that the soil is dry", "The water comes out", "The plants grow taller"],
      answer: 0,
      why: "The input is the information that goes into the machine. Here it is the soil sensor reading.",
    },
  },
  {
    kind: "code",
    title: "Hen House Loop",
    tag: "Debug",
    theme: "farm",
    mission:
      "Nano should walk round the hen house and fix the 3 broken fence gears. But it turns after every step and bumps into the hen house! Move one block to fix it.",
    learn: "Where a block sits matters. A block in the inside loop runs many more times than a block in the outside loop.",
    heights: [
      "........",
      ".111111.",
      ".111111.",
      ".111111.",
      ".111111.",
      ".111111.",
      "........",
    ],
    objects: [
      "........",
      ".E.G..C.",
      "..HHH.C.",
      ".FHHHGP.",
      "..HHH.f.",
      "...G..L.",
      "........",
    ],
    palette: ["F", "L", "R", "rep"],
    par: 4,
    starter: "for i in range(4):\n    for j in range(4):\n        forward()\n        right()",
    solution: "for i in range(4):\n    for j in range(4):\n        forward()\n    right()",
    mustFail: [
      "for i in range(4):\n    for j in range(4):\n        forward()\n        right()",
      "for i in range(4):\n    for j in range(4):\n        forward()\nright()",
      "for i in range(4):\n    right()\n    for j in range(4):\n        forward()",
    ],
    hints: [
      "Press Run and watch. After how many steps does Nano turn?",
      "Turn right is inside the small loop, so Nano turns after every single step. It should turn only at a corner.",
      "Drag Turn right out of the inside Repeat, so it sits under it in the outside Repeat.",
    ],
    ai: {
      title: "When machines get it wrong",
      body:
        "A robot lawn mower follows its pattern exactly. If the pattern has a mistake, it may miss a strip of grass every time. The machine can't see the mistake. People check the path and fix the program.",
      question: "A robot mower keeps missing one strip of grass. What should the farmer do?",
      options: ["Check its pattern and fix the mistake", "Buy more grass", "Shout at the mower"],
      answer: 0,
      why: "The mower does exactly what its program says, so the fix is in the program.",
    },
  },
  {
    kind: "code",
    title: "Orchard Harvest",
    tag: "Boss",
    theme: "farm",
    mission:
      "Harvest time! 9 gears sit in 3 rows on the orchard terraces. Collect them all and reach the flag at the top. Nano's backpack only holds 7 blocks!",
    learn: "Plan with nested loops: the outside loop is one whole terrace, and the inside loop is the steps along it.",
    heights: [
      ".............",
      ".66666666666.",
      ".55555555555.",
      ".44444444444.",
      ".33333333333.",
      ".22222222222.",
      ".11111111111.",
      ".............",
    ],
    objects: [
      ".............",
      ".T.T.T.T.TFL.",
      ".T.T.T..GGGT.",
      ".C.C.C...C.C.",
      ".T.T.GGGT.T..",
      ".CPC.C.C.C.C.",
      ".EGGGT.T.T...",
      ".............",
    ],
    palette: ["F", "L", "R", "J", "rep"],
    par: 7,
    parRequired: true,
    solution: "for i in range(3):\n    for j in range(3):\n        forward()\n    left()\n    jump()\n    jump()\n    right()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "for i in range(3):\n    for j in range(3):\n        jump()\n    left()\n    jump()\n    jump()\n    right()",
      "for i in range(3):\n    forward()\n    forward()\n    forward()\n    left()\n    jump()\n    jump()\n    right()",
      "for i in range(3):\n    for j in range(3):\n        forward()\n    left()\n    jump()\n    right()",
    ],
    hints: [
      "Look at one row of gears. What does Nano do along the row, and what does it do to climb to the next row?",
      "Along a row: 3 Move forward. To climb: Turn left, Jump forward twice, Turn right. Do that 3 times.",
      "Repeat 3 times: (Repeat 3 times: Move forward), Turn left, Jump forward, Jump forward, Turn right.",
    ],
    ai: {
      title: "Counting the work",
      body:
        "A seed planter drives over a field. It plants 10 rows, and each row gets 20 seeds. The farmer can work out the total fast: 10 times 20 is 200 seeds. That is outside times inside, like your loops!",
      question: "A drone sprays 4 rows. Each row has 5 trees. How many trees get sprayed?",
      options: ["9", "20", "45"],
      answer: 1,
      why: "4 rows times 5 trees in each row is 20 trees. The outside loop is the rows, the inside loop is the trees.",
    },
  },
];
