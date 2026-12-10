// Island 25 "Pebble Pit" (G1, island 5 of 8: Little Bots 1: Steps in Order).
// Topic: Mine clears a rock in front of Nano
// Strands: PRG, SYS, ALG. Theme: mine. Full brief: docs/botopia-islands.json ("25").
//   1. Tutorial (blocks, faded-copy): A rock blocks a tunnel. Starter: F M F, the child adds the last F. Palette: F, L, R, J, M.
//   2. Practice (blocks, fill-gap): Two test maps share the starter F _ F: one has a rock and one a ledge. The child drops M or J into the gap for each.
//   3. Twist (blocks, write-program): A tunnel with 2 rocks and one corner, and a gear hidden behind the second rock. At most 7 blocks.
//   4. Debug (blocks, fix-bug): M is one step too early, so Nano mines air (it shrugs) and then bumps the rock. Drag M one place later.
//   5. Boss (blocks, write-program): A mini-mine with 2 rocks, a step up, a corner and 2 gears. At most 8 blocks using F, L, R, J and M.
//
// Map key: 'H' is the tunnel wall, 'R' a rock Nano can mine, '2' in heights a step up, 'P' the player's ledge.
import type { AiCard, LevelDef, Pal } from "../levels.ts";

const PAL: Pal[] = ["F", "L", "R", "J", "M"];

const card = (title: string, body: string, question: string, options: string[], answer: number, why: string): AiCard => ({
  title,
  body,
  question,
  options,
  answer,
  why,
});

export const ISLAND_25: LevelDef[] = [
  // 1. Tutorial: the faded copy. Three blocks are given (F M F); the child adds the last Forward.
  {
    little: true,
    kind: "code",
    title: "Rock in the Tunnel",
    tag: "Tutorial",
    theme: "mine",
    mission: "A rock blocks the tunnel! Mine makes it go away. Three blocks are ready. Add one more to reach the flag.",
    learn: "Mine clears the rock in front of Nano.",
    heights: [
      ".......", //
      ".11111.",
      ".11111.",
      ".11111.",
      ".......",
      ".11....",
    ],
    objects: [
      ".......", //
      ".HHHHH.",
      ".E.RFH.",
      ".HHHHH.",
      ".......",
      ".P.....",
    ],
    palette: PAL,
    par: 4,
    starter: "forward()\nmine()\nforward()",
    solution: "forward()\nmine()\nforward()\nforward()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "jump()\nmine()\njump()\njump()",
    ],
    hints: [
      "Tap Run. Where does Nano stop?",
      "Nano stops one tile before the flag.",
      "Add one more Forward at the end.",
    ],
    ai: card(
      "In and out",
      "A keyboard puts things INTO a computer. A screen gives things OUT. In is input. Out is output.",
      "Which one is an input?",
      ["⌨️ Keyboard", "🖥️ Screen"],
      0,
      "You type on a keyboard. That puts things into the computer, so it is an input.",
    ),
  },
  // 2. Practice: Mine or Jump? The brief has two test maps that need different blocks in one gap, but one
  // program must win every test map in this engine. So both things sit in ONE tunnel: first a rock, then a
  // ledge. The starter is F F F and the child drops Mine and Jump into the two gaps. mustFail checks that
  // swapping them (or using Mine twice) loses.
  {
    little: true,
    kind: "code",
    title: "Mine or Jump?",
    tag: "Practice",
    theme: "mine",
    mission: "A rock and a step are in the tunnel! Put Mine or Jump in each gap. Look at what is in front.",
    learn: "Look at what is in front. A rock needs Mine. A step needs Jump.",
    heights: [
      "........", //
      ".111111.",
      ".111221.",
      ".111111.",
      "........",
      ".11.....",
    ],
    objects: [
      "........", //
      ".HHHHHH.",
      ".E.R.FH.",
      ".HHHHHH.",
      "........",
      ".P......",
    ],
    palette: PAL,
    par: 5,
    starter: "forward()\nforward()\nforward()",
    solution: "forward()\nmine()\nforward()\njump()\nforward()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "jump()\nmine()\njump()\njump()\njump()",
      "forward()\njump()\nforward()\nmine()\nforward()",
      "forward()\nmine()\nforward()\nmine()\nforward()",
      "forward()\njump()\nforward()\njump()\nforward()",
    ],
    hints: [
      "What is in front of Nano after one step?",
      "Rock: use Mine. Step: use Jump.",
      "Forward, Mine, Forward, Jump, Forward.",
    ],
    ai: card(
      "Nano's eyes",
      "Nano has eyes in front. They are inputs. They tell Nano if a rock or a step is there.",
      "Which part of Nano is an input?",
      ["👀 Eyes", "⛏️ Drill"],
      0,
      "Eyes bring in what is in front of Nano, so they are an input. The drill does work, so it is an output.",
    ),
  },
  // 3. Twist: two rocks around a corner, with a gear hidden behind the second rock (7 blocks).
  {
    little: true,
    kind: "code",
    title: "Gear Behind the Rock",
    tag: "Twist",
    theme: "mine",
    mission: "Two rocks and a corner! A gear hides behind the second rock. Get the gear, then the flag.",
    learn: "Mine, then go. Turn at the corner, then mine again.",
    heights: [
      ".....", //
      ".111.",
      ".111.",
      ".111.",
      "1111.",
      "1111.",
      ".....",
      ".11..",
    ],
    objects: [
      ".....", //
      ".HFH.",
      ".HGH.",
      ".HRH.",
      "HERH.",
      "HHHH.",
      ".....",
      ".P...",
    ],
    palette: PAL,
    par: 7,
    solution: "mine()\nforward()\nleft()\nmine()\nforward()\nforward()\nforward()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "mine()\njump()\nleft()\nmine()\njump()\njump()\njump()",
    ],
    hints: [
      "The first rock is right in front of Nano.",
      "Mine it and go. Then turn left to face the next rock.",
      "Mine, Forward, Left, Mine, then Forward 3 times.",
    ],
    ai: card(
      "Nano's drill",
      "Your blocks go IN to Nano. Then Nano's drill digs OUT in the tunnel. It does the work you asked for.",
      "Is the drill an input or an output?",
      ["📥 Input", "📤 Output"],
      1,
      "The drill does something out in the world, so it is an output.",
    ),
  },
  // 4. Debug: Mine is one place too early. Nano mines air (it shrugs), then bumps the rock.
  {
    little: true,
    kind: "code",
    title: "Too Soon!",
    tag: "Debug",
    theme: "mine",
    mission: "Nano mines too soon! It digs air, then bumps the rock. Move Mine to the right place.",
    learn: "The right block at the wrong time is a bug too.",
    heights: [
      "1111.", //
      "1111.",
      ".111.",
      ".111.",
      ".111.",
      ".111.",
      ".....",
      ".11..",
    ],
    objects: [
      "HHHH.", //
      "HE.H.",
      ".HGH.",
      ".HRH.",
      ".HFH.",
      ".HHH.",
      ".....",
      ".P...",
    ],
    palette: PAL,
    par: 6,
    starter: "forward()\nright()\nmine()\nforward()\nforward()\nforward()",
    solution: "forward()\nright()\nforward()\nmine()\nforward()\nforward()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "jump()\nright()\njump()\nmine()\njump()\njump()",
    ],
    hints: [
      "Tap Step. Watch when Nano mines.",
      "Nano mines when no rock is in front yet.",
      "Move Mine one place later, after the next Forward.",
    ],
    ai: card(
      "Wrong in, wrong out",
      "A computer does just what the blocks say. If the steps go in wrong, the moves come out wrong.",
      "Nano dug air. Why?",
      ["📝 Wrong order", "😴 Nano slept"],
      0,
      "The blocks were in the wrong order. Fix the order, and Nano gets it right.",
    ),
  },
  // 5. Boss: a mini-mine with 2 rocks, a step up, a corner and 2 gears (8 blocks).
  {
    little: true,
    kind: "code",
    title: "Pebble Pit Run",
    tag: "Boss",
    theme: "mine",
    mission: "The big mine! Two rocks, a step, a corner and two gears. Get both gears, then the flag.",
    learn: "Mix Mine, Jump, Turn and Forward in the right order.",
    heights: [
      "111111.", //
      "111121.",
      "...121.",
      "...121.",
      "...111.",
      ".......",
      ".11....",
    ],
    objects: [
      "HHHHHH.", //
      "HERGGH.",
      "...HRH.",
      "...HFH.",
      "...HHH.",
      ".......",
      ".P.....",
    ],
    palette: PAL,
    par: 8,
    solution: "mine()\nforward()\nforward()\njump()\nright()\nmine()\nforward()\nforward()",
    mustFail: [
      // Jump everywhere: on flat ground Jump only hops in place
      "mine()\njump()\njump()\njump()\nright()\nmine()\njump()\njump()",
    ],
    hints: [
      "Go one bit at a time. What is in front now?",
      "Rock: Mine. Step: Jump. Corner: Turn right.",
      "Mine, Forward, Forward, Jump, Right, Mine, Forward, Forward.",
    ],
    ai: card(
      "In comes, out goes",
      "A mic hears you. A camera sees you. A speaker talks back. Inputs come in. Outputs go out.",
      "Which one is an output?",
      ["🔊 Speaker", "🎤 Mic", "📷 Camera"],
      0,
      "A speaker sends sound out to you, so it is an output. A mic and a camera take things in.",
    ),
  },
];
