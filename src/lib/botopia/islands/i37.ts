// Island 37 "Trick Tree Hollow" (G3, island 1 of 8: Little Bots 3: Tricks, Sensors and Signals).
// Topic: Teach Nano a trick (My Move function) once, then use it many times
// Strands: PRG, ALG, DES. Theme: forest. Full brief: docs/botopia-islands.json ("37").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 37.
//   1. Tutorial (blocks, faded-copy): A tree-root stair: My Move = [F J] is defined; the main program calls it twice and the child adds the third call. Palette adds fn.
//   2. Practice (blocks, fill-gap): The main program (My Move, R, My Move, R, My Move) is given. Fill the My Move body so Nano walks a square path.
//   3. Twist (blocks, refactor-to-par): A long program repeats the chunk [F F L] in 3 places with a jump in between. Fit the backpack (parRequired) by using fn.
//   4. Debug (blocks, fix-bug): The My Move body has a wrong turn, so Nano goes wrong 3 times. Fix the trick once and it is fixed everywhere.
//   5. Boss (blocks, write-program): A spiral climb inside a hollow tree: design My Move [F F J R] and call it with repeat to reach the top flag (par star).
//
// Notes on the build:
// - Practice: par 8 is the given main (5 blocks) + a 3-block My Move. A child who moves the Right turn
//   into the trick (My Move x3 = 7 blocks) also wins with the star; that is the Twist's idea, met early.
// - Twist: the jump that sits "in between" each [F F L] chunk is part of the trick ([F F L J]), and the
//   last jump lands on the flag, so the long program is exactly 3 copies of one chunk (12 blocks) and
//   the backpack (7) only fits it as My Move + 3 calls. Repeat is left out of the palette on purpose:
//   Repeat 3 [F F L J] (5 blocks) would make the trick pointless here, and the Boss brings Repeat back.
// - Boss: a trick of [F F J R] repeated alone would fit Repeat without My Move, so the climb ends with
//   a branch walk (Forward, Left) and one more My Move. Now the trick beats Repeat alone (9 blocks vs 10).
import type { LevelDef } from "../levels.ts";

const MY_MOVE_FJ = "def my_move():\n    forward()\n    jump()\n\n";

export const ISLAND_37: LevelDef[] = [
  {
    little: true,
    kind: "code",
    title: "Root Stairs",
    tag: "Tutorial",
    theme: "forest",
    mission: "Nano knows a new trick: My Move! It steps, then jumps. Use it one more time to climb the roots.",
    learn: "A trick is a set of steps with a name. Teach it once, use it many times.",
    heights: [".11....1.", ".1122334.", "..1..23.."],
    objects: [".T.....T.", ".E.....F.", "..f..T..."],
    palette: ["F", "J", "fn"],
    par: 5,
    starter: MY_MOVE_FJ + "my_move()\nmy_move()",
    solution: MY_MOVE_FJ + "my_move()\nmy_move()\nmy_move()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "def my_move():\n    jump()\n    jump()\n\nmy_move()\nmy_move()\nmy_move()",
    ],
    hints: [
      "Press Run. How far does Nano get?",
      "Each My Move climbs one root. One root is left.",
      "Add one more My Move block at the end.",
    ],
    ai: {
      title: "Recipes reuse steps",
      body: "A soup recipe says 'chop' many times. You learn to chop once, then you just chop again. Apps reuse code the same way.",
      question: "You know how to chop. The recipe says chop again. What do you do?",
      options: ["🥕 Chop again", "📖 Learn again"],
      answer: 0,
      why: "You already know the trick, so you just do it again. Apps call the same code again too.",
    },
  },
  {
    little: true,
    kind: "code",
    title: "Pond Square",
    tag: "Practice",
    theme: "forest",
    mission: "The main steps are ready, but My Move is empty! Fill it so Nano walks around the pond to the flag.",
    learn: "One trick can make each side of a square.",
    heights: ["......", ".1111.", ".1..1.", ".1..1.", ".1111.", "......"],
    objects: ["......", ".E....", ".T....", ".T....", ".F....", "......"],
    palette: ["F", "L", "R", "fn"],
    par: 8,
    starter: "def my_move():\n    pass\n\nmy_move()\nright()\nmy_move()\nright()\nmy_move()",
    solution: "def my_move():\n    forward()\n    forward()\n    forward()\n\nmy_move()\nright()\nmy_move()\nright()\nmy_move()",
    hints: [
      "Each My Move walks one side of the pond.",
      "Count the tiles on one side, after Nano's tile.",
      "Put 3 Forward blocks inside My Move.",
    ],
    ai: {
      title: "Write once, use a lot",
      body: "Many web pages have the same Like button. Coders write the button code once and use it on every page.",
      question: "Ten pages need a Like button. What do coders do?",
      options: ["⭐ Write once", "😩 Copy everywhere"],
      answer: 0,
      why: "They write it once and reuse it. Less work, and every button works the same.",
    },
  },
  {
    little: true,
    kind: "code",
    title: "Log Hop Loop",
    tag: "Twist",
    theme: "forest",
    mission: "This long program works, but the backpack holds only 7 blocks! Find the part that repeats and make it My Move.",
    learn: "Find the steps that come again. Make them one trick to save blocks.",
    heights: ["1.....", ".1121.", ".2..1.", "....2.", "..111.", ".....1"],
    objects: ["f.....", "......", ".F....", "......", "..E...", ".....T"],
    palette: ["F", "L", "R", "J", "fn"],
    par: 7,
    parRequired: true,
    starter: "forward()\nforward()\nleft()\njump()\nforward()\nforward()\nleft()\njump()\nforward()\nforward()\nleft()\njump()",
    solution: "def my_move():\n    forward()\n    forward()\n    left()\n    jump()\n\nmy_move()\nmy_move()\nmy_move()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "def my_move():\n    jump()\n    jump()\n    left()\n    jump()\n\nmy_move()\nmy_move()\nmy_move()",
      "forward()\nforward()\nleft()\njump()\nforward()\nforward()\nleft()\njump()\nforward()\nforward()\nleft()\njump()",
    ],
    hints: [
      "Read the blocks. Do you see the same steps again?",
      "Forward, Forward, Left, Jump comes 3 times.",
      "Put those 4 blocks in My Move. Then use My Move 3 times.",
    ],
    ai: {
      title: "Short code is easy to read",
      body: "Short code is easier to read and check. A cake recipe says 'mix well' and does not list every stir.",
      question: "Which program is easier for a friend to read?",
      options: ["📜 Long list", "⭐ Short trick"],
      answer: 1,
      why: "A short trick with a good name is easy to read. Coders make code short so friends can help.",
    },
  },
  {
    little: true,
    kind: "code",
    title: "Wrong Way Roots",
    tag: "Debug",
    theme: "forest",
    mission: "Nano goes down the roots with My Move, but it falls in the water! One turn in the trick is wrong. Fix it.",
    learn: "Fix the trick once and every My Move is fixed.",
    heights: ["......", ".44...", "..33..", "1..22.", "11..1.", "......"],
    objects: ["......", ".E....", "......", "T.....", "fT..F.", "......"],
    palette: ["F", "L", "R", "fn"],
    par: 7,
    starter: "def my_move():\n    forward()\n    left()\n    forward()\n    left()\n\nmy_move()\nmy_move()\nmy_move()",
    solution: "def my_move():\n    forward()\n    right()\n    forward()\n    left()\n\nmy_move()\nmy_move()\nmy_move()",
    hints: [
      "Tap Step. Watch the first turn in My Move.",
      "Nano must turn toward the flag. Which turn does that?",
      "Change the first Left in My Move to Right.",
    ],
    ai: {
      title: "Fix once, fixed everywhere",
      body: "Many apps share the same small code. When a coder fixes a bug in it, every place that uses it gets better at once.",
      question: "A trick has a bug. Where do you fix it?",
      options: ["⭐ The trick", "🔁 Every call"],
      answer: 0,
      why: "The calls just use the trick. Fix the trick once and all the calls work.",
    },
  },
  {
    little: true,
    kind: "code",
    title: "Hollow Tree Climb",
    tag: "Boss",
    theme: "forest",
    mission: "Climb around inside the hollow tree! Make a trick, repeat it, then walk the branch to the top flag.",
    learn: "Big jobs get easy when you make a trick and repeat it.",
    heights: ["11.......", "....1112.", ".......2.", ".5444..2.", "....4333.", "........."],
    objects: ["Tf.......", "....E....", ".........", ".F.......", ".........", "........."],
    palette: ["F", "L", "R", "J", "rep", "fn"],
    par: 9,
    solution: "def my_move():\n    forward()\n    forward()\n    jump()\n    right()\n\nfor i in range(3):\n    my_move()\nforward()\nleft()\nmy_move()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "def my_move():\n    jump()\n    jump()\n    jump()\n    right()\n\nfor i in range(3):\n    my_move()\njump()\nleft()\nmy_move()",
    ],
    hints: [
      "Each side of the hollow is step, step, jump, then turn.",
      "Make My Move: Forward, Forward, Jump, Right. Repeat it 3 times.",
      "After the Repeat: Forward, Left, and one more My Move.",
    ],
    ai: {
      title: "Good names help",
      body: "Coders give each trick a clear name, like 'chop' or 'stir' in a recipe. Then anyone can read the code.",
      question: "What is a good name for a trick that cuts carrots?",
      options: ["🥕 Chop", "🌀 Blob"],
      answer: 0,
      why: "'Chop' tells you what the trick does. A clear name makes code easy to read.",
    },
  },
];
