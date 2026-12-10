// Sample "bits" levels for the verifier only: they are on no island and no child plays them.
// They exercise every mode (lamps, pixels, rle, letters, parity, rgb) and the Little Bots and
// Debug rules, so scripts/verify-botopia.mjs proves its bits checks work. Shaped like the
// curriculum briefs (Lamp Lane G3, Paint Pond G2, Pixel Palace G5, Byte Bazaar G6, Checksum Creek).
import type { BitsLevelDef } from "../../src/lib/botopia/levels.ts";

const MAP = {
  heights: [".......", ".11111.", ".11111.", ".11111.", "......."],
  objects: [".......", ".T...T.", "...P...", ".f...C.", "......."],
};
const HINTS: [string, string, string] = ["Look at the number under each lamp.", "Add up only the lit lamps.", "Start with the biggest lamp that fits."];
const AI = {
  title: "Computers count with lamps",
  body: "Inside a computer, tiny switches are on or off. On is 1 and off is 0. Rows of them make numbers, letters and pictures.",
  question: "What can a row of on/off switches store?",
  options: ["Only the number 1", "Numbers, letters and pictures", "Nothing at all"],
  answer: 1,
  why: "Every number, letter and picture is stored as on/off bits.",
};
const base = { ...MAP, hints: HINTS, ai: AI, theme: "harbor" as const };

export const BITS_FIXTURES: BitsLevelDef[] = [
  {
    ...base,
    kind: "bits",
    title: "Light It Up",
    tag: "Tutorial",
    little: true,
    mission: "Tap the lamps to make the number. Count the dots!",
    learn: "Lamps that are on add up to a number.",
    labels: "dots",
    rounds: [
      { mode: "lamps", task: "encode", cards: 3, target: 5, solution: "101", ghost: true, say: "Copy the glowing lamps to make 5." },
      { mode: "lamps", task: "encode", cards: 3, target: 3, solution: "011", say: "Now make 3." },
      { mode: "lamps", task: "encode", cards: 3, target: 6, solution: "110", say: "Now make 6." },
    ],
  },
  {
    ...base,
    kind: "bits",
    title: "Wonky Lamps",
    tag: "Debug",
    little: true,
    mission: "One lamp is wrong in each row. Find it and fix it!",
    learn: "One wrong bit changes the whole number.",
    labels: "dots",
    rounds: [
      { mode: "lamps", task: "encode", cards: 3, target: 6, starter: "111", solution: "110", say: "This row should make 6." },
      { mode: "lamps", task: "encode", cards: 3, target: 5, starter: "100", solution: "101", say: "This row should make 5." },
    ],
  },
  {
    ...base,
    kind: "bits",
    title: "Paint by Code",
    tag: "Tutorial",
    little: true,
    mission: "Read the colour code and paint the picture.",
    learn: "A picture can be written as a code, row by row.",
    labels: "dots",
    rounds: [
      { mode: "pixels", task: "decode", palette: ["white", "red"], picture: ["010", "111", "010"], starter: ["010", "000", "000"], ghost: true, say: "The first row is done. Paint the rest!" },
      { mode: "pixels", task: "decode", palette: ["white", "yellow", "red"], picture: ["010", "121", "010"], say: "Pick a colour, then tap." },
      {
        mode: "rle",
        task: "decode",
        palette: ["white", "red"],
        picture: ["1010", "1111", "0110", "0000"],
        runs: [[[1, 1], [0, 1], [1, 1], [0, 1]], [[1, 4]], [[0, 1], [1, 2], [0, 1]], [[0, 4]]],
        say: "Each chip says a colour and how many.",
      },
    ],
  },
  {
    ...base,
    kind: "bits",
    title: "Smudged Codes",
    tag: "Debug",
    little: true,
    mission: "Each code has one smudge. Fix it so the picture is right.",
    learn: "One wrong code item makes a wonky picture.",
    labels: "dots",
    rounds: [
      {
        mode: "rle",
        task: "encode",
        palette: ["white", "red"],
        picture: ["1100", "0110", "0011"],
        runs: [[[1, 2], [0, 2]], [[0, 1], [1, 2], [0, 1]], [[0, 2], [1, 2]]],
        starter: [[[1, 1], [0, 2]], [[0, 1], [1, 2], [0, 1]], [[0, 2], [1, 2]]],
        say: "Row 1 is too short. Fix one count.",
      },
      { mode: "pixels", task: "encode", palette: ["white", "blue"], picture: ["0110", "1001", "0110"], starter: ["0110", "1011", "0110"], say: "Fix the one wrong code dot." },
    ],
  },
  {
    ...base,
    kind: "bits",
    title: "Palace Numbers",
    tag: "Practice",
    mission: "Light 8 lamps to make 200, read a 5-lamp number, then turn rows of 0s and 1s into pictures and back.",
    learn: "8 bits count up to 255, and a black-and-white picture is rows of bits.",
    labels: "numbers",
    par: 36,
    rounds: [
      { mode: "lamps", task: "encode", cards: 8, target: 200, solution: "11001000" },
      { mode: "lamps", task: "decode", cards: 5, lit: "10110", solution: 22 },
      { mode: "pixels", task: "decode", palette: ["white", "black"], picture: ["10101", "11111", "11111", "01110"], say: "1 = black, 0 = white. Paint the crown." },
      { mode: "pixels", task: "encode", palette: ["white", "black"], picture: ["01010", "11111", "01110", "00100"], say: "Write the heart as 0s and 1s." },
    ],
  },
  {
    ...base,
    kind: "bits",
    title: "Bazaar Bytes",
    tag: "Twist",
    mission: "Read the shop sign, write CAT in ASCII, mix the lantern colour, and spell BOT with A = 1 codes.",
    learn: "Letters and colours are numbers too: ASCII codes and three colour bytes.",
    labels: "numbers",
    rounds: [
      { mode: "letters", task: "decode", codeTable: "ascii", word: "HI", codes: [72, 73] },
      { mode: "letters", task: "encode", codeTable: "ascii", word: "CAT", codes: [67, 65, 84] },
      { mode: "rgb", step: 51, target: [255, 102, 0], say: "Match the orange lantern." },
      { mode: "letters", task: "encode", codeTable: "A1", word: "BOT", codes: [2, 15, 20] },
    ],
  },
  {
    ...base,
    kind: "bits",
    title: "Mixed-Up Messages",
    tag: "Debug",
    mission: "Every message has exactly one mistake. Find it and fix it.",
    learn: "Parity bits show where one bit went wrong.",
    labels: "numbers",
    rounds: [
      { mode: "lamps", task: "encode", cards: 5, target: 22, starter: "10010", solution: "10110", say: "The ship should say 22." },
      { mode: "parity", task: "fix", bits: ["1010", "0100", "1100", "0000"], solution: ["1010", "0110", "1100", "0000"] },
      { mode: "letters", task: "decode", codeTable: "ascii", word: "CAT", codes: [67, 65, 84], starter: ["C", "O", "T"] },
      { mode: "rgb", step: 51, target: [0, 153, 255], starter: [0, 102, 255], showNumbers: true },
      // "bit order reversed": a back-to-front lamp row is the one allowed many-lamp Debug starter
      { mode: "lamps", task: "encode", cards: 8, target: 12, starter: "00110000", solution: "00001100", say: "This price tag was written back to front. Make it say 12." },
    ],
  },
  {
    ...base,
    kind: "bits",
    title: "Checksum Creek",
    tag: "Twist",
    mission: "Add parity bits so every line is even, then squeeze two pictures into run codes.",
    learn: "A parity bit makes the count of ones even, so one flipped bit shows up.",
    labels: "numbers",
    rounds: [
      { mode: "parity", task: "add", bits: ["1101000"], solution: ["11010001"] },
      { mode: "parity", task: "add", bits: ["101", "010", "111"], solution: ["1010", "0101", "1111", "0000"] },
      {
        mode: "rle",
        task: "decode",
        palette: ["sky", "green", "brown"],
        picture: ["000000", "011110", "222222"],
        runs: [[[0, 6]], [[0, 1], [1, 4], [0, 1]], [[2, 6]]],
      },
      {
        mode: "rle",
        task: "encode",
        palette: ["white", "black"],
        picture: ["11100011", "00011000"],
        runs: [[[1, 3], [0, 3], [1, 2]], [[0, 3], [1, 2], [0, 3]]],
      },
    ],
  },
];
