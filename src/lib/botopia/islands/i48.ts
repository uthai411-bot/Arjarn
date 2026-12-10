// Island 48 "Bit Bay" (G4, island 7 of 10: Big Bots 1: Words, Loops and Decisions).
// Topic: Binary: 5 on/off cards count from 0 to 31
// Strands: REP, MTH, SYS, SEC. Theme: harbor. Full brief: docs/botopia-islands.json ("48").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 48.
//   1. Tutorial (NEW_KIND:bits, fill-gap): Lamps mode: 4 lighthouse lamps worth 1, 2, 4, 8 with dots. Make 5, 9, 12 and 15; the first two targets have one lamp already lit.
//   2. Practice (NEW_KIND:bits, write-program): A 16 card is added and the dots hide. Make 19, 26 and 31, then read 3 lit boats and type their numbers.
//   3. Twist (blocks, test-cases): A row of 5 posts worth 16..1, where a rock on a post means 1. One 'until at_flag: if rock_ahead: mine; forward' program clears 3 fence maps; the AI card asks which number the last fence showed.
//   4. Debug (NEW_KIND:bits, fix-bug): The ship's lamps should say 22 but make 18. Flip the one wrong lamp; then a second signal (13 shown as 15).
//   5. Boss (NEW_KIND:bits, mini-project): Read 3 incoming lamp signals, then answer each with its number plus one (lit as lamps). The AI card shows letters can be numbers too (A=1...), a preview of Byte Bazaar.
import type { LevelDef } from "../levels.ts";

// Bit Bay: binary with on/off lamps. Card values double from right to left (1, 2, 4, 8, 16), so
// 5 lamps count from 0 to 31. Levels 1, 2, 4 and 5 are "bits" levels; level 3 is a blocks level
// where rocks on 5 pier posts spell a number.
//
// Adaptation (Twist): mining where there is no rock is allowed by the engine, so "until: mine;
// forward" would also clear the pier without ever checking. The level uses the open check
// (reach the flag + use "until" and "if") so the child must test rock_ahead before digging.

export const ISLAND_48: LevelDef[] = [
  {
    kind: "bits",
    title: "Lighthouse Lamps",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "The lighthouse sends numbers to the boats with 4 lamps. Each lamp has dots on it. Light the lamps so their dots add up to the number.",
    learn: "Each lamp is worth double the one on its right: 1, 2, 4, 8. Lit lamps add up to the number.",
    heights: [
      "..........",
      ".2222.....",
      ".2221111..",
      ".1111111..",
      "..111111..",
      "..........",
    ],
    objects: [
      "..........",
      ".H..H.....",
      "..f....C..",
      ".T..P.....",
      "...C...f..",
      "..........",
    ],
    labels: "dots",
    par: 8,
    rounds: [
      { mode: "lamps", task: "encode", cards: 4, target: 5, starter: "0001", solution: "0101", say: "The 1 lamp is on. Light one more lamp to make 5." },
      { mode: "lamps", task: "encode", cards: 4, target: 9, starter: "1000", solution: "1001", say: "The 8 lamp is on. What else makes 9?" },
      { mode: "lamps", task: "encode", cards: 4, target: 12, solution: "1100", say: "Now all lamps are off. Make 12." },
      { mode: "lamps", task: "encode", cards: 4, target: 15, solution: "1111", say: "Make 15, the biggest number 4 lamps can show." },
    ],
    hints: [
      "Count the dots on each lamp. Only the lamps that are on count.",
      "Try the biggest lamp first. If it is not too big, light it, then fill in the rest.",
      "5 = 4 + 1, 9 = 8 + 1, 12 = 8 + 4, and 15 needs all four lamps.",
    ],
    ai: {
      title: "Tiny switches",
      body:
        "A computer has billions of tiny switches inside. Each one is on (1) or off (0), just like a lamp. One switch is called a bit. Rows of bits make every number the computer knows.",
      question: "What do we call one on/off switch inside a computer?",
      options: ["A bit", "A pixel", "A robot"],
      answer: 0,
      why: "One on/off switch is a bit. A row of bits can show a number, like your lamps.",
    },
  },
  {
    kind: "bits",
    title: "Five Lamp Harbour",
    tag: "Practice",
    theme: "harbor",
    mission:
      "Big news: the lighthouse got a fifth lamp worth 16! The dots are gone, so use the numbers. Make 19, 26 and 31, then read three boat signals.",
    learn: "With 5 lamps (16, 8, 4, 2, 1) you can make every number from 0 to 31.",
    heights: [
      "...........",
      "..111111...",
      ".11111111..",
      ".11222111..",
      "..1222111..",
      "...........",
    ],
    objects: [
      "...........",
      "..f....T...",
      ".T..P...C..",
      "....H......",
      "...H...f...",
      "...........",
    ],
    labels: "numbers",
    par: 17,
    rounds: [
      { mode: "lamps", task: "encode", cards: 5, target: 19, solution: "10011", say: "Make 19. Start with the 16 lamp." },
      { mode: "lamps", task: "encode", cards: 5, target: 26, solution: "11010", say: "Make 26." },
      { mode: "lamps", task: "encode", cards: 5, target: 31, solution: "11111", say: "Make 31, the biggest number 5 lamps can show." },
      { mode: "lamps", task: "decode", cards: 5, lit: "01101", solution: 13, say: "A fishing boat is flashing. What number is it?" },
      { mode: "lamps", task: "decode", cards: 5, lit: "10101", solution: 21, say: "A ferry is flashing. What number is it?" },
      { mode: "lamps", task: "decode", cards: 5, lit: "11100", solution: 28, say: "A big ship is flashing. What number is it?" },
    ],
    hints: [
      "The new lamp on the left is worth 16. Then come 8, 4, 2 and 1.",
      "To make a number, take the biggest lamp that fits, take it away, and keep going. To read, add the lit lamps.",
      "19 = 16 + 2 + 1, 26 = 16 + 8 + 2, and 31 lights every lamp. The boats show 8 + 4 + 1, 16 + 4 + 1 and 16 + 8 + 4.",
    ],
    ai: {
      title: "Pictures are numbers",
      body:
        "A photo on a screen is made of tiny squares called pixels. The computer stores the colour of each pixel as a number, and every number is stored as 0s and 1s. Songs and videos are stored the same way.",
      question: "How does a computer keep a photo inside it?",
      options: ["As lots of 0s and 1s", "As a tiny painting", "As real light in a box"],
      answer: 0,
      why: "Every pixel's colour is a number, and every number is a row of bits: 0s and 1s.",
    },
  },
  {
    kind: "code",
    title: "Rocky Pier",
    tag: "Twist",
    theme: "harbor",
    mission:
      "A storm dropped rocks on the pier's 5 posts. The posts are worth 16, 8, 4, 2 and 1, so the rocks spell a number! Write ONE program that clears the rocks and reaches the flag on all 3 piers.",
    learn: "An If inside a loop checks every post: dig only where the sensor sees a rock (a 1).",
    heights: [
      "...........",
      "..222......",
      ".11111111..",
      "...........",
      "...........",
    ],
    objects: [
      "...........",
      "..H.H......",
      ".ER.RR.F...",
      "...........",
      "...........",
    ],
    tests: [
      {
        heights: [
          "...........",
          ".11111111..",
          "...........",
          "....222....",
          "...........",
        ],
        objects: [
          "...........",
          ".E.R..RF...",
          "...........",
          "....HfH....",
          "...........",
        ],
      },
      {
        heights: [
          "...........",
          "....11.....",
          ".11111111..",
          "...........",
          "...........",
        ],
        objects: [
          "...........",
          "....C......",
          ".ER..RRF...",
          "...........",
          "...........",
        ],
      },
    ],
    palette: ["F", "L", "R", "M", "until", "if"],
    conds: ["rockAhead", "pathAhead"],
    check: { reach: true, uses: ["until", "if"] },
    par: 4,
    solution: "while not at_flag():\n    if rock_ahead():\n        mine()\n    forward()",
    mustFail: [
      "while not at_flag():\n    forward()",
      "while not at_flag():\n    mine()\n    forward()",
    ],
    hints: [
      "Some posts have a rock and some do not, and every pier is different. A plain Move bumps into the rocks.",
      "Use Repeat until at the flag. Inside it, ask the rock sensor before you dig.",
      "Repeat until at the flag: If rock ahead: Mine. Then Move forward, outside the If.",
    ],
    ai: {
      title: "Bits on a disc",
      body:
        "A music CD keeps a song as millions of tiny pits in a shiny track. A laser reads the pattern and turns it into 0s and 1s, a bit like Nano reading rocks on posts. Your last pier, from the 16 post to the 1 post, went: rock, empty, empty, rock, rock.",
      question: "What number did the last pier show?",
      options: ["19", "25", "21"],
      answer: 0,
      why: "Rocks on the 16, 2 and 1 posts: 16 + 2 + 1 = 19. In bits that is 10011. (25 reads it from the wrong end.)",
    },
  },
  {
    kind: "bits",
    title: "Wrong Lamp Signals",
    tag: "Debug",
    theme: "harbor",
    mission:
      "The ships' lamp signals got mixed up in the fog. In each signal exactly ONE lamp is wrong. Find it and flip it.",
    learn: "One wrong bit changes the whole number, so check each lamp against the number you need.",
    heights: [
      "...........",
      ".1111......",
      ".11111111..",
      "..1111111..",
      "......222..",
      "...........",
    ],
    objects: [
      "...........",
      ".T.C.......",
      "...P...f...",
      "..f.....T..",
      "......H.H..",
      "...........",
    ],
    labels: "numbers",
    par: 3,
    rounds: [
      { mode: "lamps", task: "encode", cards: 5, target: 22, starter: "10010", solution: "10110", say: "The ship should say 22, but its lamps make 18." },
      { mode: "lamps", task: "encode", cards: 5, target: 13, starter: "01111", solution: "01101", say: "This one should say 13, but it shows 15." },
      { mode: "lamps", task: "encode", cards: 5, target: 25, starter: "01001", solution: "11001", say: "The last one should say 25, but it shows 9." },
    ],
    hints: [
      "Add up the lit lamps first. Is the number too big or too small?",
      "Too small? A lamp is off that should be on. Too big? A lamp is on that should be off. The difference tells you which lamp.",
      "22 - 18 = 4, so light the 4. 15 - 13 = 2, so turn off the 2. 25 - 9 = 16, so light the 16.",
    ],
    ai: {
      title: "Binary is not a lock",
      body:
        "Some people think binary is a secret code. It is not! Anyone who knows the lamp values can read it, just like you can now. Real security uses strong passwords and encryption, which is maths that scrambles a message with a secret key.",
      question: "Mia writes her password in binary on a sticky note. Is it safe?",
      options: ["Yes, nobody can read binary", "No, anyone can turn it back into the password", "Yes, if the note is yellow"],
      answer: 1,
      why: "Binary is just another way to write numbers and letters. Anyone can turn it back, so it does not keep a secret.",
    },
  },
  {
    kind: "bits",
    title: "Signal Board",
    tag: "Boss",
    theme: "harbor",
    mission:
      "You run the harbour signal board! Read each ship's signal, then answer with ONE more: change the lamps to show the next number.",
    learn: "Adding 1 in binary: lit lamps on the right turn off until the first off lamp, which turns on.",
    heights: [
      "............",
      ".111111111..",
      ".112221111..",
      ".112221111..",
      "..1111111...",
      "............",
    ],
    objects: [
      "............",
      ".f.....T....",
      "...H.....C..",
      "......P.....",
      "..T..f......",
      "............",
    ],
    labels: "numbers",
    par: 15,
    // The three answers get harder: no carry (26 -> 27), a short carry (11 -> 12), then every lamp
    // changes (15 -> 16).
    rounds: [
      { mode: "lamps", task: "decode", cards: 5, lit: "11010", solution: 26, say: "Signal 1 is coming in. What number is it?" },
      { mode: "lamps", task: "encode", cards: 5, target: 27, starter: "11010", solution: "11011", say: "Answer with one more: make 27." },
      { mode: "lamps", task: "decode", cards: 5, lit: "01011", solution: 11, say: "Signal 2 is coming in. What number is it?" },
      { mode: "lamps", task: "encode", cards: 5, target: 12, starter: "01011", solution: "01100", say: "Answer with one more: make 12." },
      { mode: "lamps", task: "decode", cards: 5, lit: "01111", solution: 15, say: "Signal 3 is coming in. What number is it?" },
      { mode: "lamps", task: "encode", cards: 5, target: 16, starter: "01111", solution: "10000", say: "Answer with one more: make 16. Watch every lamp change!" },
    ],
    hints: [
      "To read a signal, add the numbers of the lit lamps. To answer, start from the same lamps and add 1.",
      "Adding 1 starts at the 1 lamp. If it is off, light it and you are done. If it is on, turn it off and carry the 1 to the next lamp.",
      "26 + 1: just light the 1. 11 + 1: turn off 2 and 1, light 4. 15 + 1: turn off 8, 4, 2 and 1, light 16.",
    ],
    ai: {
      title: "Letters are numbers too",
      body:
        "Computers store letters as numbers, and the numbers as bits. In a simple code A = 1, B = 2, C = 3 and so on. Real computers use a bigger table, but the idea is the same. You will meet it at Byte Bazaar!",
      question: "With A = 1, B = 2, C = 3, which word is 3 1 2?",
      options: ["CAB", "ABC", "BAC"],
      answer: 0,
      why: "3 is C, 1 is A and 2 is B, so 3 1 2 spells CAB.",
    },
  },
];
