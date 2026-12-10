// Island 73 "Hex Hollow" (G7, island 8 of 11: Python World 1: Real Python, Variables and Logic).
// Topic: Binary and hexadecimal with // and %, built as text with str()
// Strands: REP, MTH, PRG. Theme: mine. Full brief: docs/botopia-islands.json ("73").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 73.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: n = 13; bits = ''; while n > 0: bits = str(n % 2) + bits; n = n // 2. Predict '1101'; sibling vars n = 6 and 255.
//   2. Practice (py2, fill-gap): Fill hex_digit(d): return str(d) when d < 10, then an elif chain for 'A'..'F'. Print the digits for 7, 10, 15 (3 maps).
//   3. Twist (py2, write-program): Print an RGB colour (inputs r, g, b, e.g. 255, 128, 0) as 'FF8000' using // 16, % 16 and hex_digit (revisits Byte Bazaar RGB).
//   4. Debug (py2, fix-bug): The binary converter adds the new bit to the end instead of the front and stops at n > 1, so 13 prints '011'. Fix both.
//   5. Boss (py2, mini-project): Crystal tunnel of 8 tiles: on_crystal() = 1, plain = 0. Build the value while walking and print it in decimal and hex at the flag (e.g. '178 = B2'). 2 maps.
//
// Notes on adapting the briefs:
// - Tutorial: one predict level runs one program, so the sibling values 6 and 255 ride along in the same
//   loop (13 first). The child predicts three lines: 1101, 110 and 11111111.
// - Practice: one digit per map would let a half-finished elif chain pass, so each map prints a short list
//   of digits (map 1 is 7, 10, 15 as in the brief); together the 3 maps need every letter A..F.
// - Debug: with both bugs 13 really prints '101' (not '011'); the maps use numbers like 6 and 12 whose bits
//   are not palindromes, so each bug on its own is caught. The two half-fixed programs are the mustFails.
import type { LevelDef } from "../levels.ts";
import { trail, trails, type TrailSpec } from "./trail.ts";

/** main map + test maps from a list of trail specs */
const maps = (m: TrailSpec[]) => trails(m[0], ...m.slice(1));

const bin = (n: number) => n.toString(2);
const hex = (n: number) => n.toString(16).toUpperCase();
const hex2 = (n: number) => hex(n).padStart(2, "0");

/** The finished hex_digit function (the Practice answer); later levels hand it over ready-made. */
const HEX_DIGIT =
  'def hex_digit(d):\n    if d < 10:\n        return str(d)\n    elif d == 10:\n        return "A"\n    elif d == 11:\n        return "B"\n    elif d == 12:\n        return "C"\n    elif d == 13:\n        return "D"\n    elif d == 14:\n        return "E"\n    else:\n        return "F"';
const WALK = "while not at_flag():\n    forward()";

// Practice: a list of single digits per tunnel
const DIGITS = [
  { moves: "E6", digits: [7, 10, 15] },
  { moves: "S5", digits: [11, 3, 13] },
  { moves: "E8", digits: [12, 14, 9] },
];
const PRINT_DIGITS = "for d in digits:\n    print(hex_digit(d))";

// Twist: lamp colours as RGB
const COLOURS = [
  { moves: "E5", rgb: [255, 128, 0] },
  { moves: "S6", rgb: [18, 52, 86] },
  { moves: "E7", rgb: [171, 205, 239] },
];
const colourOut = (c: number[]) => c.map(hex2).join("");

// Debug: ore weights to label in binary
const ORES = [
  { moves: "E6", ores: [13, 6, 9] },
  { moves: "S7", ores: [12, 5, 11] },
  { moves: "E5", ores: [14, 1, 19] },
];
const toBinary = (loop: string, add: string) =>
  `def to_binary(n):\n    bits = ""\n    while ${loop}:\n        ${add}\n        n = n // 2\n    return bits\nfor n in ores:\n    print(n, to_binary(n))\n${WALK}`;
const FRONT = "bits = str(n % 2) + bits";
const BACK = "bits = bits + str(n % 2)";

// Boss: an 8-tile crystal tunnel; crystal = 1, plain rock floor = 0 (first tile = biggest bit)
const BYTES = [
  { moves: "E9", value: 178 },
  { moves: "S9", value: 92 },
];
function tunnel(b: { moves: string; value: number }) {
  const bits = bin(b.value).padStart(8, "0");
  const marks: Record<number, string> = {};
  [...bits].forEach((c, i) => c === "1" && (marks[i + 1] = "k"));
  return { moves: b.moves, marks, out: [`${b.value} = ${hex2(b.value)}`] };
}
const READ_BYTE =
  "value = 0\nfor i in range(8):\n    forward()\n    bit = 0\n    if on_crystal():\n        bit = 1";
const SHOW_BYTE = 'forward()\nprint(value, "=", hex_digit(value // 16) + hex_digit(value % 16))';

export const ISLAND_73: LevelDef[] = [
  {
    kind: "predict",
    title: "Bits from the Bottom",
    tag: "Tutorial",
    theme: "mine",
    mission:
      "Welcome to Hex Hollow! The miners label every ore cart in binary. Read this converter and predict the three lines it prints. No running allowed: trace it in your head or on paper first.",
    learn: "To write n in binary, repeat: the next bit is n % 2, then n = n // 2. The bits come out smallest-first, so each new bit goes in FRONT of the text.",
    view: "py2",
    program:
      'for num in [13, 6, 255]:\n    n = num\n    bits = ""\n    while n > 0:\n        bits = str(n % 2) + bits\n        n = n // 2\n    print(bits)',
    ask: "output",
    question: "What will the program print? Write one line for each number.",
    ...trail({ moves: "E5", marks: { 2: "k", 4: "k" } }),
    hints: [
      "Start with 13. 13 % 2 is the remainder when you share 13 into pairs. What is it, and what is 13 // 2?",
      "For 13 the remainders are 1, 0, 1, 1 (n goes 13, 6, 3, 1, 0). Each new bit goes in front, so read them backwards.",
      "13 gives 1101. Do the same for 6 (remainders 0, 1, 1). For 255 every remainder is 1, eight times.",
    ],
    ai: {
      title: "Everything is bits",
      body:
        "Every file on a computer is a long row of bits, 0s and 1s. Eight bits make a byte. A photo, a song, this game and every AI model are all stored as bytes. A large AI model holds billions of numbers, each one made of bits.",
      question: "One byte has 8 bits. How many different values can one byte hold?",
      options: ["8", "255", "256"],
      answer: 2,
      why: "8 bits give 2 x 2 x 2 x 2 x 2 x 2 x 2 x 2 = 256 patterns: the numbers 0 to 255. The biggest, 255, is 11111111: all eight bits on.",
    },
  },
  {
    kind: "code",
    title: "Digit Sorter",
    tag: "Practice",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["param", "logic", "string"],
    mission:
      "Hexadecimal counts in sixteens, so it needs 16 digits: 0 to 9, then A = 10, B = 11, C = 12, D = 13, E = 14 and F = 15. The sorting machine has started hex_digit(d) for you. Finish the elif chain, then walk to the flag. Each tunnel has its own list of digits.",
    learn: "An if / elif / else chain picks exactly one answer. str(d) turns a number into text, so every branch returns text: \"7\" or \"A\".",
    ...maps(DIGITS.map((m) => ({ moves: m.moves, vars: { digits: m.digits }, out: m.digits.map(hex) }))),
    palette: ["F", "while", "ifelse", "fn"],
    par: 19,
    starter: `def hex_digit(d):\n    if d < 10:\n        return str(d)\n    elif d == 10:\n        return "A"\n    # add an elif for 11, 12, 13 and 14, and an else for 15\n${PRINT_DIGITS}\n${WALK}`,
    solution: `${HEX_DIGIT}\n${PRINT_DIGITS}\n${WALK}`,
    mustFail: [
      // no letters at all: 10 prints "10"
      `def hex_digit(d):\n    return str(d)\n${PRINT_DIGITS}\n${WALK}`,
      // the boundary slip: d <= 10 sends 10 down the number branch
      HEX_DIGIT.replace("d < 10", "d <= 10") + `\n${PRINT_DIGITS}\n${WALK}`,
      // the chain stops at A and B, everything else becomes F
      `def hex_digit(d):\n    if d < 10:\n        return str(d)\n    elif d == 10:\n        return "A"\n    elif d == 11:\n        return "B"\n    else:\n        return "F"\n${PRINT_DIGITS}\n${WALK}`,
    ],
    hints: [
      "The starter already handles 0 to 10. Which numbers are still missing? Try print(digits) to see this tunnel's list.",
      "Copy the pattern: elif d == 11: return \"B\". Keep going up to 14 = \"E\". Watch the indentation: every elif lines up with the if.",
      "After  elif d == 14: return \"E\"  add  else: return \"F\"  (15 is the only number left). The for loop and the walk stay as they are.",
    ],
    ai: {
      title: "Why programmers love hex",
      body:
        "One hex digit stands for exactly 4 bits: F is 1111 and A is 1010. So one byte (8 bits) is always exactly two hex digits, from 00 to FF. That's why programmers, and tools that inspect files and AI models, show bytes in hex: it's short and easy to turn back into bits.",
      question: "How many bits does ONE hex digit stand for?",
      options: ["2", "4", "16"],
      answer: 1,
      why: "4 bits make 16 patterns (0000 to 1111), and hex has exactly 16 digits (0 to F). So one hex digit = 4 bits.",
    },
  },
  {
    kind: "code",
    title: "Lantern Colours",
    tag: "Twist",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["param", "string"],
    mission:
      "Each tunnel lantern needs a colour code like the ones on web pages. The colour is given as r, g and b (red, green and blue, each 0 to 255). Print it as six hex digits, two for each colour: 255, 128, 0 becomes FF8000. hex_digit is ready for you. Then walk to the flag.",
    learn: "A number from 0 to 255 is exactly two hex digits: the first is v // 16 (how many sixteens), the second is v % 16 (what is left over). 128 = 8 sixteens and 0 left, so it is 80.",
    ...maps(COLOURS.map((c) => ({ moves: c.moves, vars: { r: c.rgb[0], g: c.rgb[1], b: c.rgb[2] }, out: [colourOut(c.rgb)] }))),
    palette: ["F", "while", "ifelse", "fn"],
    par: 20,
    starter: `${HEX_DIGIT}\n# write two_hex(v): two hex digits for a number from 0 to 255\n# then print the colour as six hex digits and walk to the flag`,
    solution: `${HEX_DIGIT}\ndef two_hex(v):\n    return hex_digit(v // 16) + hex_digit(v % 16)\nprint(two_hex(r) + two_hex(g) + two_hex(b))\n${WALK}`,
    mustFail: [
      // decimal text glued together: 2551280
      `print(str(r) + str(g) + str(b))\n${WALK}`,
      // the two digits the wrong way round: 128 becomes 08
      `${HEX_DIGIT}\ndef two_hex(v):\n    return hex_digit(v % 16) + hex_digit(v // 16)\nprint(two_hex(r) + two_hex(g) + two_hex(b))\n${WALK}`,
      // the binary-style loop drops leading zeros: 0 becomes "" instead of "00"
      `${HEX_DIGIT}\ndef two_hex(v):\n    s = ""\n    while v > 0:\n        s = hex_digit(v % 16) + s\n        v = v // 16\n    return s\nprint(two_hex(r) + two_hex(g) + two_hex(b))\n${WALK}`,
    ],
    hints: [
      "Try 128 by hand: 128 // 16 is 8 and 128 % 16 is 0, so it is \"80\". Which hex_digit calls give those two digits?",
      "Write a helper two_hex(v) that joins two hex_digit calls: one for the sixteens (v // 16), one for what is left (v % 16). The sixteens come first, and 0 must still give \"00\".",
      "def two_hex(v): return hex_digit(v // 16) + hex_digit(v % 16). Then print(two_hex(r) + two_hex(g) + two_hex(b)) and  while not at_flag(): forward().",
    ],
    ai: {
      title: "Colours on the web",
      body:
        "Web pages write colours as # and six hex digits: two for red, two for green and two for blue. #FF8000 is orange. With 256 levels for each of the three, a screen can show 256 x 256 x 256 = 16,777,216 colours. AI image tools make pictures out of exactly these numbers.",
      question: "Which colour is #00FF00?",
      options: ["Red", "Bright green", "Black"],
      answer: 1,
      why: "Red is 00 (off), green is FF (full, 255) and blue is 00 (off). Only green light is on, so it's bright green.",
    },
  },
  {
    kind: "code",
    title: "Backwards Bits",
    tag: "Debug",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["param", "string", "algo"],
    mission:
      "The cart labeller prints each ore weight and its binary code, but the codes are wrong: 13 should be 1101 and 6 should be 110. There are TWO bugs inside to_binary. Find them both, then the cart rolls to the flag.",
    learn: "Remainders come out smallest bit first, so a new bit must go in FRONT of the text. And the loop must run until n is 0, or the leading 1 bit is lost.",
    ...maps(ORES.map((o) => ({ moves: o.moves, vars: { ores: o.ores }, out: o.ores.map((n) => `${n} ${bin(n)}`) }))),
    palette: ["F", "while", "fn"],
    par: 10,
    starter: toBinary("n > 1", BACK),
    solution: toBinary("n > 0", FRONT),
    mustFail: [
      // only the order fixed: the top bit is still lost
      toBinary("n > 1", FRONT),
      // only the loop fixed: the bits are still backwards
      toBinary("n > 0", BACK),
    ],
    hints: [
      "Run it and compare: 6 should be 110. What does it print instead? Is it backwards, too short, or both?",
      "Trace 6: the remainders are 0, 1, 1. Adding each one to the END builds them backwards. And when n is 1, does the loop still run?",
      "Line 3 should be  while n > 0:  and line 4 should be  bits = str(n % 2) + bits",
    ],
    ai: {
      title: "When the bits run out",
      body:
        "Many older computers count time as seconds since 1 January 1970, stored in 32 bits with a sign. On 19 January 2038 that count gets too big for 32 bits and wraps around to a date in 1901. Engineers are already moving systems to 64 bits to fix this before it happens.",
      question: "Why will some old computers get the date wrong in 2038?",
      options: ["The number of seconds no longer fits in 32 bits", "Computers forget dates every 68 years", "2038 is a leap year"],
      answer: 0,
      why: "A signed 32-bit number can only reach 2,147,483,647. That many seconds after 1970 lands on 19 January 2038, so the count overflows.",
    },
  },
  {
    kind: "code",
    title: "Crystal Byte",
    tag: "Boss",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["param", "logic", "string", "algo"],
    mission:
      "Boss! This tunnel hides a secret byte. Walk its 8 tiles: a crystal is a 1 and a plain tile is a 0, and the first tile is the biggest bit. Build the number as you walk, step onto the flag, and print it in decimal and hex, like 178 = B2.",
    learn: "Reading bits from left to right: double what you have, then add the new bit (value = value * 2 + bit). After 8 bits you have a byte from 0 to 255, which is exactly two hex digits.",
    ...maps(BYTES.map(tunnel)),
    palette: ["F", "rep", "ifelse", "fn"],
    par: 24,
    starter: `${HEX_DIGIT}\nvalue = 0\n# walk the 8 tiles and build value, bit by bit\n# then step onto the flag and print value, "=", and its two hex digits`,
    solution: `${HEX_DIGIT}\n${READ_BYTE}\n    value = value * 2 + bit\n${SHOW_BYTE}`,
    mustFail: [
      // counts crystals instead of reading place values
      `${HEX_DIGIT}\n${READ_BYTE}\n    value = value + bit\n${SHOW_BYTE}`,
      // treats the first tile as the SMALLEST bit, so the byte comes out reversed
      `${HEX_DIGIT}\n${READ_BYTE}\n    value = value + bit * 2 ** i\n${SHOW_BYTE}`,
      // right number, but the hex digits are swapped
      `${HEX_DIGIT}\n${READ_BYTE}\n    value = value * 2 + bit\nforward()\nprint(value, "=", hex_digit(value % 16) + hex_digit(value // 16))`,
    ],
    hints: [
      "Use a loop that runs 8 times: step forward, then check on_crystal(). Set bit to 1 on a crystal and 0 on a plain tile.",
      "Counting crystals is not enough: 10000000 and 00000001 both have one crystal. Double value before you add each bit: value = value * 2 + bit.",
      "After the loop, one more forward() reaches the flag. Then print(value, \"=\", hex_digit(value // 16) + hex_digit(value % 16)).",
    ],
    ai: {
      title: "What an AI really sees",
      body:
        "An AI that spots cats in photos never sees a cat. It gets bytes: every pixel is three numbers from 0 to 255 for red, green and blue, just like your lantern codes. Everything it learns, it learns from patterns in those numbers.",
      question: "A tiny photo is 100 x 100 pixels, and each pixel uses 3 bytes. How many bytes is that?",
      options: ["300", "10,000", "30,000"],
      answer: 2,
      why: "100 x 100 = 10,000 pixels, and each pixel needs 3 bytes (red, green, blue): 10,000 x 3 = 30,000 bytes.",
    },
  },
];
