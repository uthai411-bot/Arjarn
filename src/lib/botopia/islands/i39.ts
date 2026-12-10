// Island 39 "Lamp Lane" (G3, island 3 of 8: Little Bots 3: Tricks, Sensors and Signals).
// Topic: Binary lamps: on = 1, off = 0. Lamps worth 4, 2 and 1 make the numbers 0 to 7
// Strands: REP, MTH, SYS. Theme: city. Full brief: docs/botopia-islands.json ("39").
//   1. Tutorial (NEW_KIND:bits, faded-copy): Bits, lamps mode with 3 cards labelled by dots (4, 2, 1). The ghost lights 4 and 1 to make 5; the child copies it for 3 and 6.
//   2. Practice (NEW_KIND:bits, write-program): Light lamps to match the dot totals 2, 7, 4 and 0. A live read-out shows what the cards make now.
//   3. Twist (blocks, write-program): Gears sit 1, 2 and 4 tiles apart along a street. The program is repeat 1, repeat 2, repeat 4 [F] with pickups between; the voiced AI card says each lamp is worth double.
//   4. Debug (NEW_KIND:bits, fix-bug): A lamp row should show 6 but shows 7. Tap the wrong lamp, then fix a second row.
//   5. Boss (NEW_KIND:bits, mini-project): Read mode: a sequence of 4 lamp rows counting up; the child reads each, then lights the next number and spots the blinking 1-lamp.
import type { LevelDef } from "../levels.ts";

// A small city square for the lamp levels (the player stands in the square, the lamps are in the panel).
const SQUARE = {
  heights: [".......", ".11111.", ".11111.", ".11111.", "......."],
  objects: [".......", ".H...H.", "...P...", ".f...H.", "......."],
};

export const ISLAND_39: LevelDef[] = [
  {
    kind: "bits",
    title: "Lamp Lane Lights",
    tag: "Tutorial",
    little: true,
    theme: "city",
    labels: "dots",
    mission: "The street lamps make numbers! Count the dots on each lit lamp. Copy the glow, then make your own.",
    learn: "A lit lamp counts its dots. Add the lit lamps to get the number.",
    ...SQUARE,
    rounds: [
      { mode: "lamps", task: "encode", cards: 3, target: 5, solution: "101", ghost: true, say: "Tap the glowing lamps. 4 dots and 1 dot make 5." },
      { mode: "lamps", task: "encode", cards: 3, target: 3, solution: "011", say: "Now make 3. Which lamps add up to 3?" },
      { mode: "lamps", task: "encode", cards: 3, target: 6, solution: "110", say: "Now make 6. Count the dots!" },
    ],
    hints: [
      "Each lamp has dots: 4, 2 and 1.",
      "Only lit lamps count. Add up their dots.",
      "3 is the 2 lamp and the 1 lamp. 6 is the 4 lamp and the 2 lamp.",
    ],
    ai: {
      title: "On and off",
      body: "A computer has tiny switches inside. On is 1 and off is 0. Rows of them keep numbers, just like your lamps.",
      question: "In a computer, a switch that is on means...?",
      options: ["💡 One", "🌑 Zero"],
      answer: 0,
      why: "On is 1 and off is 0. Computers count with rows of on and off.",
    },
  },
  {
    kind: "bits",
    title: "Match the Dots",
    tag: "Practice",
    little: true,
    theme: "city",
    labels: "dots",
    mission: "Light the lamps to match each number. Look under the lamps to see what they make now!",
    learn: "Three lamps can make every number from 0 to 7.",
    ...SQUARE,
    rounds: [
      { mode: "lamps", task: "encode", cards: 3, target: 2, solution: "010", say: "Make 2." },
      { mode: "lamps", task: "encode", cards: 3, target: 7, solution: "111", say: "Make 7. That is the biggest!" },
      { mode: "lamps", task: "encode", cards: 3, target: 4, solution: "100", say: "Make 4. One lamp is enough." },
      // 0 needs a starter, or the dark row would already win: the child switches the lamps off.
      { mode: "lamps", task: "encode", cards: 3, target: 0, starter: "011", solution: "000", say: "Make 0. Turn every lamp off!" },
    ],
    hints: [
      "Look under the lamps. Is your number too big or too small?",
      "Start with the biggest lamp that fits.",
      "2 and 4 each need one lamp. 7 is all lamps on. 0 is all off.",
    ],
    ai: {
      title: "Photos are numbers",
      body: "A photo on a tablet is lots of tiny dots. Each dot is kept as 0s and 1s, like lamps on and off.",
      question: "A tablet keeps your photo as...?",
      options: ["🔢 Numbers", "🖍️ Crayon"],
      answer: 0,
      why: "Every dot of a photo is a number, and the number is kept as 0s and 1s.",
    },
  },
  {
    // Little Bots repeat counts start at 2, so "repeat 1" is a single Forward block.
    kind: "code",
    title: "Double Street",
    tag: "Twist",
    little: true,
    theme: "city",
    mission: "Gears sit 1, then 2, then 4 tiles apart. Grab them all and reach the flag! Use Repeat with dots.",
    learn: "1, 2, 4: each jump is double the one before, like the lamps.",
    heights: [".........", ".1111....", ".111.....", ".111111..", "..11111..", ".........", ".11......"],
    objects: [".........", ".EGHH....", ".H.H.....", ".HG...G..", "..HHHHF..", ".........", ".P......."],
    palette: ["F", "L", "R", "rep"],
    par: 9,
    solution:
      "forward()\nright()\nfor i in range(2):\n    forward()\nleft()\nfor i in range(4):\n    forward()\nright()\nforward()",
    hints: [
      "Count the tiles from gear to gear.",
      "The gears are 1, then 2, then 4 tiles apart. Turn at each gear.",
      "Forward, Right, 2 Forward, Left, 4 Forward, Right, Forward.",
    ],
    ai: {
      title: "Each lamp is double",
      body: "The 1 lamp, the 2 lamp, the 4 lamp: each one is worth double the one before. Computers count this way.",
      question: "What comes after 1, 2, 4?",
      options: ["🐙 Eight", "🖐️ Five"],
      answer: 0,
      why: "Double 4 is 8. A fourth lamp would be worth 8 dots!",
    },
  },
  {
    kind: "bits",
    title: "Wonky Lamps",
    tag: "Debug",
    little: true,
    theme: "city",
    labels: "dots",
    mission: "Oh no! Some lamps are wrong. Find the one wrong lamp in each row and tap it to fix it.",
    learn: "One wrong lamp changes the whole number.",
    ...SQUARE,
    rounds: [
      { mode: "lamps", task: "encode", cards: 3, target: 6, starter: "111", solution: "110", say: "This row should show 6, but it shows 7." },
      { mode: "lamps", task: "encode", cards: 3, target: 5, starter: "001", solution: "101", say: "This row should show 5, but it shows 1." },
      { mode: "lamps", task: "encode", cards: 3, target: 4, starter: "110", solution: "100", say: "This row should show 4, but it shows 6." },
    ],
    hints: [
      "Count the dots that are lit now.",
      "Too many dots? Turn one off. Too few? Turn one on.",
      "6 is 4 and 2. 5 is 4 and 1. 4 is the 4 lamp alone.",
    ],
    ai: {
      title: "One wrong bit",
      body: "If one switch flips by mistake, the number changes. So computers check their bits to catch mistakes.",
      question: "One lamp is wrong. Is the number still right?",
      options: ["❌ No", "✅ Yes"],
      answer: 0,
      why: "One wrong lamp makes a new number. That is why computers check their bits.",
    },
  },
  {
    // The panel has no blinking lamp, so the child spots the 1-lamp flipping in the round text and hints.
    kind: "bits",
    title: "Counting Lamps",
    tag: "Boss",
    little: true,
    theme: "city",
    labels: "dots",
    mission: "The lamps count up! Read each row, then light the next number. Watch the 1 lamp flip!",
    learn: "Counting up, the 1 lamp flips on, off, on, off.",
    ...SQUARE,
    rounds: [
      { mode: "lamps", task: "decode", cards: 3, lit: "011", solution: 3, say: "What number do these lamps make?" },
      { mode: "lamps", task: "decode", cards: 3, lit: "100", solution: 4, say: "The lamps changed! Count the lit dots. What number now?" },
      { mode: "lamps", task: "decode", cards: 3, lit: "101", solution: 5, say: "The 1 lamp came back on. What number?" },
      { mode: "lamps", task: "decode", cards: 3, lit: "110", solution: 6, say: "The 1 lamp went off again. What number?" },
      { mode: "lamps", task: "encode", cards: 3, target: 7, solution: "111", say: "Now light the next number. The 1 lamp flips on!" },
    ],
    hints: [
      "Add the dots of the lit lamps only.",
      "Each row is one more than the row before.",
      "After 6 comes 7: light all three lamps.",
    ],
    ai: {
      title: "Everything is 0s and 1s",
      body: "Songs, words, games and photos are all kept as 0s and 1s inside a computer. Lots and lots of them!",
      question: "What can a computer keep as 0s and 1s?",
      options: ["🎵 Songs", "📝 Words", "🌈 Both"],
      answer: 2,
      why: "Songs, words and pictures are all turned into 0s and 1s, off and on.",
    },
  },
];
