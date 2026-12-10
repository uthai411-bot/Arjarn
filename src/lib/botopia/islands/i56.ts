// Island 56 "Pixel Palace" (G5, island 6 of 10: Big Bots 2: Counting, Data, Logic and Bits).
// Topic: 8 bits count to 255, and a black-and-white picture is rows of bits
// Strands: REP, MTH, AI, DAT. Theme: hall. Full brief: docs/botopia-islands.json ("56").
// Levels:
//   1. Tutorial (bits, fill-gap): Lamps mode: 32, 64 and 128 are added one at a time. Make 40, 100, 200 and 255.
//   2. Practice (bits, write-program): Pixels mode, 8x8: decode rows of 0/1 into a crown, then encode a shown heart as 0/1 rows.
//   3. Twist (blocks, write-program): Gears are placed in a 3x3 pixel square shape; nested repeats collect them all (par star, revisits Nesting Nook).
//   4. Debug (bits, fix-bug): Pixels mode: a sprite's row 4 has one flipped bit. Find it from the picture and fix it.
//   5. Boss (bits, mini-project): Pixels mode: encode an 8x8 two-colour banner, then read each row as an 8-bit number (lamps) for the palace's 'number banner'. The AI card notes that runs of the same colour can be squeezed (Pixel Patch).
//
// Notes:
//   - Twist: the 3x3 pixel square is a picture frame ("111 / 101 / 111"): a gear on every "1" pixel,
//     spaced 2 tiles apart so each side is 4 steps. Nano stands on the top-left pixel, so 7 gears.
//     repeat 4 { right; repeat 4 { forward } } then forward = 5 blocks (par); without nesting it takes 7.
//   - Debug adds a second sprite (one wrong painted square) and a palace clock (one wrong lamp), so the
//     child practises "one flipped bit" in both directions and with lamps.
import type { LevelDef } from "../levels.ts";

export const ISLAND_56: LevelDef[] = [
  // ------------------------------------------------------------------ 1. Tutorial
  {
    kind: "bits",
    title: "The Lamp Gallery",
    tag: "Tutorial",
    theme: "hall",
    mission:
      "Welcome to Pixel Palace! The gallery has a row of number lamps, and each new lamp is worth double the one before. Light the lamps to make each number.",
    learn: "8 bits count up to 255. The lamps are worth 128, 64, 32, 16, 8, 4, 2 and 1.",
    heights: [
      ".........",
      ".1111111.",
      ".1111111.",
      ".1111111.",
      ".1111111.",
      ".........",
    ],
    objects: [
      ".........",
      ".T.T.T.T.",
      "....P....",
      ".........",
      ".T.T.T.T.",
      ".........",
    ],
    labels: "numbers",
    rounds: [
      {
        mode: "lamps",
        task: "encode",
        cards: 6,
        target: 40,
        starter: "001000",
        solution: "101000",
        ghost: true,
        say: "A new 32 lamp is here! The 8 lamp is on. Light the 32 lamp to make 40.",
      },
      {
        mode: "lamps",
        task: "encode",
        cards: 7,
        target: 100,
        starter: "0100100",
        solution: "1100100",
        say: "Now a 64 lamp joins. The lamps show 36. Which one lamp makes 100?",
      },
      {
        mode: "lamps",
        task: "encode",
        cards: 8,
        target: 200,
        starter: "01001000",
        solution: "11001000",
        say: "A 128 lamp joins, so now there are 8 lamps. They show 72. Add one lamp to make 200.",
      },
      {
        mode: "lamps",
        task: "encode",
        cards: 8,
        target: 255,
        starter: "11110000",
        solution: "11111111",
        say: "The big lamps make 240. Light the rest to find the biggest number 8 lamps can make.",
      },
    ],
    hints: [
      "Read the number under each lamp. A lit lamp adds its number.",
      "Work out how much is missing: the target take away what the lamps show now.",
      "40 - 8 = 32, 100 - 36 = 64, 200 - 72 = 128. For 255, light all 8 lamps.",
    ],
    ai: {
      title: "A byte is 8 bits",
      body:
        "A group of 8 bits is called a byte. One byte can be any number from 0 to 255. Photos, songs and games are stored as millions of bytes.",
      question: "How many different numbers can one byte (8 bits) store?",
      options: ["8", "255", "256"],
      answer: 2,
      why: "0 to 255 is 256 different numbers, because 0 counts too. That is 2 x 2 x 2 x 2 x 2 x 2 x 2 x 2.",
    },
  },

  // ------------------------------------------------------------------ 2. Practice
  {
    kind: "bits",
    title: "Crown and Heart",
    tag: "Practice",
    theme: "hall",
    mission:
      "The queen's crown picture was saved as rows of 0s and 1s. Paint it back! Then write the code for her heart badge.",
    learn: "A two-colour picture is rows of bits: 1 is a coloured square and 0 is a blank one.",
    heights: [
      "..........",
      "..111111..",
      ".11111111.",
      ".11111111.",
      ".11111111.",
      "..111111..",
      "..........",
    ],
    objects: [
      "..........",
      "..H....H..",
      "..........",
      "....P.....",
      "..........",
      "..H....H..",
      "..........",
    ],
    labels: "numbers",
    rounds: [
      {
        mode: "pixels",
        task: "decode",
        palette: ["white", "yellow"],
        picture: ["00000000", "00011000", "10011001", "11011011", "11111111", "01111110", "01111110", "00000000"],
        say: "Each row of code is one row of the picture. Paint a square gold where the code says 1.",
      },
      {
        mode: "pixels",
        task: "encode",
        palette: ["white", "red"],
        picture: ["00000000", "01100110", "11111111", "11111111", "01111110", "00111100", "00011000", "00000000"],
        say: "Now go the other way. Write a 1 for every red square of the heart.",
      },
    ],
    hints: [
      "Do one row at a time, from left to right.",
      "Row 3 of the crown is 10011001: paint squares 1, 4, 5 and 8.",
      "For the heart, row 2 has red at squares 2, 3, 6 and 7, so its code is 01100110.",
    ],
    ai: {
      title: "More pixels, sharper picture",
      body:
        "This crown is 8 x 8 = 64 pixels. Many phone cameras take photos with about 12 million pixels. More pixels make a sharper picture, but the file gets much bigger.",
      question: "You take the same photo with a camera that has 4 times as many pixels. What happens?",
      options: ["It looks sharper and the file is bigger", "It looks the same and the file is smaller", "Nothing changes"],
      answer: 0,
      why: "More pixels show more detail, but every extra pixel needs more bits, so the file grows.",
    },
  },

  // ------------------------------------------------------------------ 3. Twist
  {
    kind: "code",
    title: "The Picture Frame",
    tag: "Twist",
    theme: "hall",
    mission:
      "The palace gears sit on the 1s of a pixel picture: 111, 101, 111. That is a square frame with an empty middle. Collect every gear, then step onto the flag.",
    learn: "A repeat inside a repeat (a nested loop) draws a shape: the inner loop walks one side, the outer loop does all 4 sides.",
    heights: [
      ".1.....",
      ".11111.",
      ".1...1.",
      ".1.1.1.",
      ".1...1.",
      ".11111.",
      ".......",
    ],
    objects: [
      ".F.....",
      ".N.G.G.",
      ".......",
      ".G.P.G.",
      ".......",
      ".G.G.G.",
      ".......",
    ],
    palette: ["F", "L", "R", "rep"],
    par: 5,
    solution: "for i in range(4):\n    right()\n    for j in range(4):\n        forward()\nforward()",
    hints: [
      "Every side of the frame is the same: turn, then walk along it. What is the same each time?",
      "One side is a turn right and then 4 steps forward. There are 4 sides.",
      "Repeat 4 times: turn right, then Repeat 4 times: move forward. After the big loop, move forward once onto the flag.",
    ],
    ai: {
      title: "Guessing new pixels",
      body:
        "When you zoom in on a small picture, it gets blocky, because no new detail is stored. Some AI tools 'upscale' a picture by guessing new pixels. The result looks sharp, but the new details are made up.",
      question: "An AI makes a tiny, blurry photo big and sharp. The new details are...",
      options: ["Guessed by the AI", "Found hidden inside the file", "Always exactly true"],
      answer: 0,
      why: "The small file never had those details. The AI guesses what is likely, so it can be wrong.",
    },
  },

  // ------------------------------------------------------------------ 4. Debug
  {
    kind: "bits",
    title: "The Glitchy Guard",
    tag: "Debug",
    theme: "hall",
    mission:
      "Glitch! The guard robot has a strange gap in its face, and the tower and the clock look wrong too. Each one has a single flipped bit. Find it and fix it.",
    learn: "One wrong bit makes one wrong pixel or a wrong number. Compare row by row to find it.",
    heights: [
      "...........",
      ".111111111.",
      ".111111111.",
      "...11111...",
      ".111111111.",
      ".111111111.",
      "...........",
    ],
    objects: [
      "...........",
      ".H.......H.",
      "......f....",
      "....P......",
      "...........",
      ".H...C...H.",
      "...........",
    ],
    labels: "numbers",
    rounds: [
      {
        mode: "pixels",
        task: "encode",
        palette: ["white", "blue"],
        picture: ["00011000", "01111110", "01011010", "01111110", "01100110", "01111110", "00100100", "01100110"],
        starter: ["00011000", "01111110", "01011010", "01110110", "01100110", "01111110", "00100100", "01100110"],
        say: "The preview shows a hole in row 4 of the guard's face. Find the bit that is 0 but should be 1.",
      },
      {
        mode: "pixels",
        task: "decode",
        palette: ["sky", "brown"],
        picture: ["10100101", "11111111", "01111110", "01100110", "01111110", "01111110", "01100110", "01100110"],
        starter: ["10100101", "11111111", "01111110", "01100110", "01111110", "01111110", "01110110", "01100110"],
        say: "Someone painted the tower from its code, but one square is wrong. Check each row against the code.",
      },
      {
        mode: "lamps",
        task: "encode",
        cards: 8,
        target: 150,
        starter: "10010010",
        solution: "10010110",
        say: "The palace clock should show 150, but its lamps make 146. Flip one lamp.",
      },
    ],
    hints: [
      "Look for the one place where the picture and the code disagree.",
      "The guard's row 4 should be a full face: 01111110. In the tower, look at the door rows near the bottom.",
      "Guard: flip the 5th bit of row 4. Tower: row 7 should be 01100110. Clock: 150 - 146 = 4, so light the 4 lamp.",
    ],
    ai: {
      title: "Is that picture real?",
      body:
        "One flipped bit can spoil a picture. AI can also make whole pictures that never happened. Look for clues like odd hands or blurry text, and check where a picture came from.",
      question: "You see an amazing photo online. What is a smart first step?",
      options: ["Share it with everyone fast", "Check where it came from", "Believe it because it looks real"],
      answer: 1,
      why: "AI-made pictures can look real. A trusted source, or the same news in other places, helps you know.",
    },
  },

  // ------------------------------------------------------------------ 5. Boss
  {
    kind: "bits",
    title: "The Number Banner",
    tag: "Boss",
    theme: "hall",
    mission:
      "The palace party needs its banner! Write the banner's picture as 0s and 1s. Then read rows of the banner as 8-bit numbers for the 'number banner' over the door.",
    learn: "Every row of a two-colour picture is 8 bits, so every row is also a number from 0 to 255.",
    heights: [
      "............",
      ".1111111111.",
      ".1111111111.",
      ".11......11.",
      ".11......11.",
      ".1111111111.",
      ".1111111111.",
      "............",
    ],
    objects: [
      "............",
      ".H..H..H..H.",
      "............",
      ".f........f.",
      ".C........C.",
      ".....P......",
      ".T........T.",
      "............",
    ],
    labels: "numbers",
    rounds: [
      {
        mode: "pixels",
        task: "encode",
        palette: ["white", "purple"],
        picture: ["11111111", "10000001", "10011001", "10111101", "10011001", "10000001", "11100111", "11000011"],
        say: "Write the code for the banner, one row at a time. The preview shows what your code draws.",
      },
      {
        mode: "lamps",
        task: "decode",
        cards: 8,
        lit: "10011001",
        solution: 153,
        say: "Row 3 of the banner is 10011001. What number is it?",
      },
      {
        mode: "lamps",
        task: "decode",
        cards: 8,
        lit: "10111101",
        solution: 189,
        say: "Row 4 is the middle of the gem: 10111101. What number is it?",
      },
      {
        mode: "lamps",
        task: "encode",
        cards: 8,
        target: 231,
        solution: "11100111",
        say: "Row 7 is the banner's tail. Light its lamps from the picture, and check they make 231.",
      },
      {
        mode: "lamps",
        task: "decode",
        cards: 8,
        lit: "11000011",
        solution: 195,
        say: "Last one! Row 8 is 11000011. What number is it?",
      },
    ],
    hints: [
      "First write the picture: a purple square is 1 and a white square is 0.",
      "To read a row as a number, add the lamp values above each 1: 128, 64, 32, 16, 8, 4, 2, 1.",
      "Row 3: 128 + 16 + 8 + 1 = 153. Row 4: 128 + 32 + 16 + 8 + 4 + 1 = 189. Row 8: 128 + 64 + 2 + 1 = 195.",
    ],
    ai: {
      title: "Squeezing pictures",
      body:
        "A row like 11111111 can be saved as 'purple 8' instead of 8 bits. This is run-length encoding, the trick from Pixel Patch. Real picture files use cleverer squeezing, so big photos take up less space.",
      question: "Which row can be squeezed the most?",
      options: ["11111111", "10101010", "10011001"],
      answer: 0,
      why: "11111111 is one long run of the same colour. 10101010 changes colour every square, so it has 8 short runs.",
    },
  },
];
