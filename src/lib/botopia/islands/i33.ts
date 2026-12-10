// Island 33 "Pixel Patch" (G2, island 5 of 8: Little Bots 2: Loops and Patterns).
// Topic: Pictures are tiny squares (pixels) that can be written as a colour code
// Strands: REP, MTH, PRG. Theme: farm. Full brief: docs/botopia-islands.json ("33").
// The 5 levels follow these briefs:
//   1. Tutorial (NEW_KIND:bits, faded-copy): Bits, pixels mode: a 3x3 grid with code rows of colour icons. The ghost paints the first row and the child paints the rest.
//   2. Practice (NEW_KIND:bits, fill-gap): Bits, rle mode: decode a 4x4 heart from rows written as colour icon plus dots (red 2, white 2). This is the run-length idea.
//   3. Twist (NEW_KIND:bits, write-program): Look at a 4x4 flower and build its code rows by picking colours and dot counts (the reverse direction).
//   4. Debug (NEW_KIND:bits, fix-bug): A 4x4 smiley code paints a wonky eye. Tap the wrong code item and correct its colour or count.
//   5. Boss (blocks, write-program): Gears lie in an arrow-shaped pattern on a 2x5 field. Nano collects every gear with repeat blocks (par star).
import type { AiCard, LevelDef } from "../levels.ts";

const card = (title: string, body: string, question: string, options: string[], answer: number, why: string): AiCard => ({
  title,
  body,
  question,
  options,
  answer,
  why,
});

export const ISLAND_33: LevelDef[] = [
  // 1. Tutorial: faded copy. Round 1 has the first row painted and the rest shown as ghost dots,
  // round 2 keeps the painted first row without ghosts, round 3 starts empty.
  {
    kind: "bits",
    title: "Paint the Apple",
    tag: "Tutorial",
    little: true,
    theme: "farm",
    mission: "Each picture has a colour code. Read it row by row and paint the squares!",
    learn: "A picture is tiny squares. A code says the colour of each one.",
    labels: "dots",
    heights: [".......", ".11111.", ".11111.", ".11111.", "......."],
    objects: [".......", ".T...T.", "...P...", ".C.f.C.", "......."],
    rounds: [
      {
        mode: "pixels",
        task: "decode",
        palette: ["white", "red", "green"],
        picture: ["020", "111", "111"],
        starter: ["020", "000", "000"],
        ghost: true,
        say: "The top row is done. Paint the faint dots!",
      },
      {
        mode: "pixels",
        task: "decode",
        palette: ["white", "green", "orange"],
        picture: ["101", "222", "020"],
        starter: ["101", "000", "000"],
        say: "A carrot! Read the code and paint the rest.",
      },
      {
        mode: "pixels",
        task: "decode",
        palette: ["white", "pink", "black"],
        picture: ["101", "111", "121"],
        say: "A pig face! Now you paint every row.",
      },
    ],
    hints: [
      "Look at the first code row. Then look at the next one.",
      "Tap a colour, then tap the squares that need it.",
      "Paint row 2, then row 3. Copy the code from left to right.",
    ],
    ai: card(
      "Tiny squares",
      "Every photo on a screen is made of tiny coloured squares called pixels. They are so small you can't see them one by one.",
      "What is a photo on a screen made of?",
      ["🟥 Tiny squares", "🧵 String", "🍪 Cookies"],
      0,
      "A photo on a screen is lots and lots of tiny coloured squares. We call them pixels.",
    ),
  },
  // 2. Practice: run-length decode. The heart has its top and bottom rows painted (fill the gap);
  // the barn starts empty.
  {
    kind: "bits",
    title: "Heart and Barn",
    tag: "Practice",
    little: true,
    theme: "farm",
    mission: "Now each code says a colour and how many. Red 2 means two red squares. Paint the pictures!",
    learn: "A colour and a count is a short code: red 2 means red, red.",
    labels: "dots",
    heights: ["........", ".111111.", ".111111.", ".111111.", "........"],
    objects: ["........", ".C.T..C.", "..P.....", ".f...C..", "........"],
    rounds: [
      {
        mode: "rle",
        task: "decode",
        palette: ["white", "red"],
        picture: ["1001", "1111", "1111", "0110"],
        runs: [[[1, 1], [0, 2], [1, 1]], [[1, 4]], [[1, 4]], [[0, 1], [1, 2], [0, 1]]],
        starter: ["1001", "0000", "0000", "0110"],
        say: "The middle rows are missing. Count the dots and paint!",
      },
      {
        mode: "rle",
        task: "decode",
        palette: ["sky", "red", "white"],
        picture: ["0110", "1111", "1221", "1221"],
        runs: [[[0, 1], [1, 2], [0, 1]], [[1, 4]], [[1, 1], [2, 2], [1, 1]], [[1, 1], [2, 2], [1, 1]]],
        say: "A red barn! Paint each row: colour, then how many.",
      },
    ],
    hints: [
      "Each chip shows a colour and some dots.",
      "The dots tell you how many squares get that colour.",
      "Red 4 means paint all 4 squares in that row red.",
    ],
    ai: card(
      "Short codes",
      "A computer can save a picture the short way. It says red 4, not red, red, red, red. That saves space.",
      "Which code for a red row is shorter?",
      ["✂️ Red 4", "📜 Every square"],
      0,
      "Red 4 says the same thing with fewer words. Short codes save space on a computer.",
    ),
  },
  // 3. Twist: the reverse direction (encode). The child looks at the picture and builds the code
  // rows by picking colours and dot counts. rle encode rounds can't have a par, so star 2 is for
  // no wrong checks.
  {
    kind: "bits",
    title: "Flower Code",
    tag: "Twist",
    little: true,
    theme: "farm",
    mission: "Now you write the code! Look at each row. Pick a colour and how many dots.",
    learn: "You can turn a picture into a code: colour and count, row by row.",
    labels: "dots",
    heights: ["......", ".1111.", ".1111.", ".1111.", ".1111.", "......"],
    objects: ["......", ".f..f.", "..P...", ".f..C.", ".C..f.", "......"],
    rounds: [
      {
        mode: "rle",
        task: "encode",
        palette: ["green", "brown"],
        picture: ["1111", "1010"],
        runs: [[[1, 4]], [[1, 1], [0, 1], [1, 1], [0, 1]]],
        say: "A little fence. Tap + run to add a chip. Pick its colour and dots.",
      },
      {
        mode: "rle",
        task: "encode",
        palette: ["sky", "pink", "yellow", "green"],
        picture: ["0110", "1221", "0110", "0330"],
        runs: [[[0, 1], [1, 2], [0, 1]], [[1, 1], [2, 2], [1, 1]], [[0, 1], [1, 2], [0, 1]], [[0, 1], [3, 2], [0, 1]]],
        say: "A flower! Squares side by side with one colour share one chip.",
      },
    ],
    hints: [
      "Start at the left of row 1. What colour is it?",
      "Count the squares of that colour next to each other.",
      "Row 1 of the flower is sky 1, pink 2, sky 1.",
    ],
    ai: card(
      "Cameras make codes",
      "A phone camera turns light into pixels. Each pixel is saved as a code. A big photo has millions of them!",
      "How does a phone save a photo?",
      ["🔢 A code", "🎨 Paint"],
      0,
      "The camera saves the colour of every pixel as a code. The screen reads the code to show the photo.",
    ),
  },
  // 4. Debug: each code has exactly one wrong chip. Round 1: a count is wrong, so an eye slides
  // to the wrong place. Round 2: a colour is wrong, so the chick's beak comes out black.
  {
    kind: "bits",
    title: "Wonky Smiley",
    tag: "Debug",
    little: true,
    theme: "farm",
    mission: "Oops! One chip in each code is wrong. Find it and fix its colour or its dots.",
    learn: "One wrong item in a code makes a wonky picture.",
    labels: "dots",
    heights: [".......", ".11111.", ".11111.", ".11111.", "......."],
    objects: [".......", ".C.P.C.", ".......", ".T.f.T.", "......."],
    rounds: [
      {
        mode: "rle",
        task: "encode",
        palette: ["yellow", "black"],
        picture: ["1001", "0000", "1001", "0110"],
        runs: [[[1, 1], [0, 2], [1, 1]], [[0, 4]], [[1, 1], [0, 2], [1, 1]], [[0, 1], [1, 2], [0, 1]]],
        starter: [[[1, 1], [0, 1], [1, 1]], [[0, 4]], [[1, 1], [0, 2], [1, 1]], [[0, 1], [1, 2], [0, 1]]],
        say: "One eye is in the wrong spot. Fix one chip.",
      },
      {
        mode: "rle",
        task: "encode",
        palette: ["sky", "yellow", "black", "orange"],
        picture: ["1111", "2112", "1331", "1111"],
        runs: [[[1, 4]], [[2, 1], [1, 2], [2, 1]], [[1, 1], [3, 2], [1, 1]], [[1, 4]]],
        starter: [[[1, 4]], [[2, 1], [1, 2], [2, 1]], [[1, 1], [2, 2], [1, 1]], [[1, 4]]],
        say: "The chick's beak should be orange. Fix one chip.",
      },
    ],
    hints: [
      "Look at the picture and the preview. Where are they not the same?",
      "Check the row with the wonky part. Count its dots.",
      "Smiley top row: black 1, yellow 2, black 1. Chick beak: orange 2.",
    ],
    ai: card(
      "Photos can change",
      "A computer can change the pixels in a photo. So a photo may not show what really happened.",
      "Can a computer change a photo?",
      ["✅ Yes", "❌ No"],
      0,
      "Yes! Apps can change pixels. So we ask: is this photo real? Ask a grown-up if you are not sure.",
    ),
  },
  // 5. Boss: pixels meet loops. The brief's 2x5 field became a 5-wide, 3-deep field so the gears
  // can form a V-shaped arrowhead pointing down: its left side is one repeating step pattern
  // (forward, right, forward, left) and its right side is the mirror pattern. Two repeats win.
  {
    kind: "code",
    title: "Arrow of Gears",
    tag: "Boss",
    little: true,
    theme: "farm",
    mission: "The gears make a V, like an arrow pointing down. Find the step pattern and use Repeat to grab every gear!",
    learn: "A pattern that repeats fits in a Repeat block, like red 2 in a picture code.",
    heights: [".......", ".11111.", ".11111.", ".11111.", "......."],
    objects: [".......", ".EGCCF.", ".CGGGG.", ".CCGGC.", "......."],
    palette: ["F", "L", "R", "rep"],
    par: 10,
    solution:
      "for i in range(2):\n    forward()\n    right()\n    forward()\n    left()\nfor i in range(2):\n    forward()\n    left()\n    forward()\n    right()",
    hints: [
      "Walk the arrow with your finger. Do the steps repeat?",
      "Going down: forward, right, forward, left. Two times!",
      "Going up: forward, left, forward, right. Put each in Repeat 2.",
    ],
    ai: card(
      "AI reads pixels",
      "AI can't see like you. It reads the code of every pixel and looks for patterns, like the shape of a cat's ears.",
      "What does AI look at in a photo?",
      ["🟦 Pixels", "👀 Real eyes"],
      0,
      "AI has no eyes. It looks at the pixel codes and finds patterns, just like you found the arrow pattern!",
    ),
  },
];
