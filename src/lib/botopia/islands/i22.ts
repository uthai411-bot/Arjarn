// Island 22 "Twirl Garden" (G1, island 2 of 8: Little Bots 1: Steps in Order).
// Topic: Turn Left and Turn Right (colour arrows) change where Nano faces
// Strands: PRG, MTH, ALG. Theme: city. Full brief: docs/botopia-islands.json ("22").
//   1. Tutorial (blocks, faded-copy): On an L-shaped rooftop-garden path Nano first spins in place, so the child sees a turn does not move it. Starter: F F R, the child adds the last F. Palette: F, L, R.
//   2. Practice (blocks, fill-gap): Starter F F _ F F with one empty slot on two test maps (one bends left, one bends right). The child drops L or R into the gap for each.
//   3. Twist (blocks, write-program): A zigzag path with a gear at each corner. The child writes the program alone in at most 6 blocks.
//   4. Debug (blocks, fix-bug): The given program turns L where it should turn R, so Nano bumps a flower tree. Tap the wrong turn and swap it.
//   5. Boss (blocks, write-program): A U-shaped path around a 3x3 tree bed with 3 gears: 7-8 blocks to the flag, optional par star.
import type { AiCard, LevelDef } from "../levels.ts";

const card = (title: string, body: string, question: string, options: string[], answer: number, why: string): AiCard => ({
  title,
  body,
  question,
  options,
  answer,
  why,
});

export const ISLAND_22: LevelDef[] = [
  // Nano rolls east, spins right at the corner (the spin does not move it), then one more Forward.
  {
    little: true,
    kind: "code",
    title: "Spin, Then Roll",
    tag: "Tutorial",
    theme: "city",
    mission: "The green Right block spins Nano. It does not move! Watch Nano spin, then add one Forward to reach the flag.",
    learn: "A turn spins Nano in place. Forward moves it.",
    heights: [
      ".......",
      "1111...",
      "1..1.22",
      "11...22",
      ".......",
    ],
    objects: [
      ".......",
      "PE.....",
      "f..F.ff",
      "ff...C.",
      ".......",
    ],
    palette: ["F", "L", "R"],
    par: 4,
    starter: "forward()\nforward()\nright()",
    solution: "forward()\nforward()\nright()\nforward()",
    hints: [
      "Tap Step. Watch Nano spin at the corner.",
      "After the spin, Nano looks at the flag.",
      "Add one Forward at the end.",
    ],
    ai: card(
      "The screen",
      "A computer has parts. The screen shows pictures and words. You can see Nano on a screen right now!",
      "Which part shows pictures?",
      ["🖥️ Screen", "⌨️ Keyboard", "🔊 Speaker"],
      0,
      "The screen shows pictures. The keyboard is for typing, and the speaker makes sound.",
    ),
  },
  // Adapted from the brief: one program must win EVERY test map, so a left-bending map and a
  // right-bending map cannot share one answer. This is one map that bends LEFT (the Tutorial bent
  // right); the starter is F F F F with the gap where the turn belongs.
  {
    little: true,
    kind: "code",
    title: "Which Way?",
    tag: "Practice",
    theme: "city",
    mission: "Nano needs one turn at the corner. Is it purple Left or green Right? Add it where the path bends.",
    learn: "Purple Left and green Right spin Nano different ways. Pick the one that faces the path.",
    heights: [
      ".......",
      "...1.1.",
      "...1.1.",
      "1111...",
      ".......",
    ],
    objects: [
      ".......",
      "...F.H.",
      ".....f.",
      "PE.....",
      ".......",
    ],
    palette: ["F", "L", "R"],
    par: 5,
    starter: "forward()\nforward()\nforward()\nforward()",
    solution: "forward()\nforward()\nleft()\nforward()\nforward()",
    hints: [
      "Run it. Where does Nano fall in?",
      "Be Nano at the corner. Which hand points to the path?",
      "Put purple Left after the second Forward.",
    ],
    ai: card(
      "The keyboard",
      "A keyboard has keys with letters and numbers on them. You press the keys to type words.",
      "Which part helps you type your name?",
      ["🖱️ Mouse", "⌨️ Keyboard", "🔊 Speaker"],
      1,
      "Each key on the keyboard is a letter or a number, so you type with it.",
    ),
  },
  // A staircase zigzag: the first corner turns right, the second turns left. A gear waits on each corner.
  {
    little: true,
    kind: "code",
    title: "Zigzag Gears",
    tag: "Twist",
    theme: "city",
    mission: "The path zigzags like stairs. Grab the gear on each corner, then roll to the flag. Can you do it in 6 blocks?",
    learn: "Two corners need two turns. Each turn faces Nano down the next part.",
    heights: [
      ".....22",
      "1111.22",
      "...11..",
      "11.....",
      ".......",
    ],
    objects: [
      ".....H.",
      "PE.G.Hf",
      "...GF..",
      "ff.....",
      ".......",
    ],
    palette: ["F", "L", "R"],
    par: 6,
    solution: "forward()\nforward()\nright()\nforward()\nleft()\nforward()",
    hints: [
      "Count the corners. Each corner needs a turn.",
      "First corner: turn Right. Next corner: turn Left.",
      "Forward, Forward, Right, Forward, Left, Forward.",
    ],
    ai: card(
      "The mouse",
      "A mouse moves the little arrow on the screen. Click it to pick things. On a tablet, your finger does this job!",
      "Which part moves the arrow on the screen?",
      ["🖱️ Mouse", "🔊 Speaker"],
      0,
      "When you slide the mouse, the arrow on the screen slides too.",
    ),
  },
  // Bug: the first turn is Left, so Nano faces the flower tree and bumps it. Swap it for Right.
  {
    little: true,
    kind: "code",
    title: "Oops, a Tree!",
    tag: "Debug",
    theme: "city",
    mission: "Nano turns the wrong way and bumps a flower tree! Find the wrong turn and swap it.",
    learn: "A bug can be one wrong turn. Swap Left and Right to fix it.",
    heights: [
      ".......",
      "..111..",
      "1111...",
      "...1...",
      "...11..",
      ".......",
    ],
    objects: [
      ".......",
      "..fTf..",
      "PE.....",
      ".......",
      "....F..",
      ".......",
    ],
    palette: ["F", "L", "R"],
    par: 7,
    starter: "forward()\nforward()\nleft()\nforward()\nforward()\nleft()\nforward()",
    solution: "forward()\nforward()\nright()\nforward()\nforward()\nleft()\nforward()",
    hints: [
      "Tap Step. Where does Nano turn the wrong way?",
      "The first turn points Nano at the tree.",
      "Swap the first purple Left for a green Right.",
    ],
    ai: card(
      "The speaker",
      "A speaker makes sounds. Music and Nano's voice come out of the speaker.",
      "Which part lets you hear Nano talk?",
      ["🖥️ Screen", "🔊 Speaker", "🖱️ Mouse"],
      1,
      "Sound comes out of the speaker. The screen shows pictures, but it does not talk.",
    ),
  },
  // A U round a 3x3 tree bed: down to the corner, left, along the bottom, left again, up to the flag.
  {
    little: true,
    kind: "code",
    title: "Round the Garden",
    tag: "Boss",
    theme: "city",
    mission: "Roll around the tree garden in a U shape! Grab all 3 gears on the way to the flag.",
    learn: "Turns and Forwards together take Nano around a corner, and then another.",
    heights: [
      ".......",
      ".11111.",
      ".11111.",
      ".11111.",
      ".11111.",
      ".......",
    ],
    objects: [
      ".......",
      ".PTTT..",
      ".fTTT..",
      ".STTTF.",
      ".G.G.G.",
      ".......",
    ],
    palette: ["F", "L", "R"],
    par: 8,
    solution: "forward()\nleft()\nforward()\nforward()\nforward()\nforward()\nleft()\nforward()",
    hints: [
      "First roll to the corner with the gear.",
      "Both corners need the same turn: Left.",
      "Forward, Left, 4 Forwards, Left, Forward.",
    ],
    ai: card(
      "In and out",
      "Keyboard and mouse put things INTO the computer. Screen and speaker give things OUT to you.",
      "Which part puts your words INTO the computer?",
      ["⌨️ Keyboard", "🖥️ Screen", "🔊 Speaker"],
      0,
      "You type on the keyboard, and your words go in. The screen and speaker give things out to you.",
    ),
  },
];
