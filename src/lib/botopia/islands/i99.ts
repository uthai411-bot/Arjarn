// Island 99 "Midway Marsh" (G10, island 6 of 11: Code Craft 1: Tracing, Sorting, Codes and Objects).
// Topic: Review: traces, sorts, ciphers and compression mixed together
// Strands: DBG, ALG, PRG. Theme: maze. Full brief: docs/botopia-islands.json ("99").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: 4 short snippets (a swap, a Caesar shift, a merge step, a prefix decode). Predict each output.
//   2. Practice (py2, parsons): Shuffled merge lines with one paired distractor (i < len(a) vs i <= len(a)).
//   3. Twist (py2, trace-table): Print the list after each insertion for 6 marsh heights.
//   4. Debug (py2, fix-bug): A program sorts coded names: it decodes with + key instead of - key and sorts before decoding. Fix both.
//   5. Boss (py2, mini-project): Decode Caesar messages, sort them by a number at their start, compress repeated words, and print the final message for Nano to follow.
//
// Adaptations (code levels have no Parsons or trace-table panel):
//   - Tutorial: one predict level can show one program, so the 4 snippets are 4 short numbered parts of
//     one program, and the child predicts its 4 printed lines.
//   - Practice: the merge lines arrive shuffled (and unindented) as comments in the starter, with both
//     while lines (< and <=); the child orders and indents them and keeps only one while line. The merged
//     list is where Nano must dig, so a wrong merge leaves a rock in Nano's way.
//   - Twist: the program prints the trace table itself (the list after each insertion), and Nano takes one
//     step for every shift, so every map (with its own heights) checks both the table and the step count.
//   - Debug: the decoded, sorted names are the legs of Nano's staircase road (each name's length is a leg).
import type { LevelDef } from "../levels.ts";
import { trails, type TrailSpec } from "./trail.ts";

/** main map + test maps from a list of trail specs */
const maps = (m: TrailSpec[]) => trails(m[0], ...m.slice(1));

const DIRS = "NESW";
const fmt = (xs: number[]) => `[${xs.join(", ")}]`;
const caesar = (w: string, key: number) =>
  [...w].map((c) => (c >= "a" && c <= "z" ? String.fromCharCode(((c.charCodeAt(0) - 97 + key + 26) % 26) + 97) : c)).join("");

/** Road moves from route words: go = one step, left / right = turn. */
function movesOf(words: string[], start: string): string {
  let d = DIRS.indexOf(start);
  const out: string[] = [];
  for (const w of words) {
    if (w === "go") {
      const ch = DIRS[d];
      const last = out[out.length - 1];
      if (last && last[0] === ch) out[out.length - 1] = ch + (Number(last.slice(1)) + 1);
      else out.push(ch + "1");
    } else d = (d + (w === "right" ? 1 : 3)) % 4;
  }
  return out.join(" ");
}

/** Staircase road: walk each leg, turning right after even legs and left after odd ones. */
function stairs(legs: number[], start: string): string {
  let d = DIRS.indexOf(start);
  return legs
    .map((n, k) => {
      const m = `${DIRS[d]}${n}`;
      d = (d + (k % 2 === 0 ? 1 : 3)) % 4;
      return m;
    })
    .join(" ");
}

// ---------------------------------------------------------------- 1. Tutorial: four snippets

const SNIPPETS =
  '# 1. Swap\na = 3\nb = 8\na, b = b, a\nprint(a, b)\n\n# 2. Caesar shift (key 3)\nword = ""\nfor ch in "yak":\n    word += chr((ord(ch) - 97 + 3) % 26 + 97)\nprint(word)\n\n# 3. One merge step\npile_a = [4, 9]\npile_b = [2, 6]\nif pile_a[0] <= pile_b[0]:\n    first = pile_a.pop(0)\nelse:\n    first = pile_b.pop(0)\nprint(first, pile_a, pile_b)\n\n# 4. Prefix decode\ncodes = {"0": "go", "10": "left", "11": "right"}\nbuf = ""\nwords = []\nfor bit in "10110":\n    buf += bit\n    if buf in codes:\n        words.append(codes[buf])\n        buf = ""\nprint(" ".join(words))';

// ---------------------------------------------------------------- 2. Practice: merge the rock lists

const MERGE =
  "def merge(a, b):\n    out = []\n    i = 0\n    j = 0\n    while i < len(a) and j < len(b):\n        if a[i] <= b[j]:\n            out.append(a[i])\n            i += 1\n        else:\n            out.append(b[j])\n            j += 1\n    return out + a[i:] + b[j:]";
const DIG =
  "rocks = merge(east, west)\nprint(rocks)\npos = 0\nfor p in rocks:\n    while pos < p - 1:\n        forward()\n        pos += 1\n    mine()\nwhile not at_flag():\n    forward()";
const SHUFFLED =
  "# Build merge(a, b): put these lines in order and indent them.\n# Two while lines are here, but only ONE of them is right. Keep that one.\n#\n# j += 1\n# return out + a[i:] + b[j:]\n# out.append(a[i])\n# while i <= len(a) and j <= len(b):\n# def merge(a, b):\n# else:\n# i = 0\n# if a[i] <= b[j]:\n# out.append(b[j])\n# while i < len(a) and j < len(b):\n# out = []\n# i += 1\n# j = 0\n";
const ROCKS = [
  { east: [2, 5, 9], west: [3, 7, 11], dir: "E", len: 13 },
  { east: [1, 4, 6, 10], west: [8, 12], dir: "S", len: 14 },
  { east: [4], west: [2, 3, 6, 9, 11], dir: "N", len: 13 },
];
const rockMap = (r: (typeof ROCKS)[number]): TrailSpec => {
  const all = [...r.east, ...r.west].sort((a, b) => a - b);
  return { moves: `${r.dir}${r.len}`, marks: Object.fromEntries(all.map((p) => [p, "R"])), vars: { east: r.east, west: r.west }, out: [fmt(all)] };
};

// ---------------------------------------------------------------- 3. Twist: insertion sort trace

const MARSH = [
  { heights: [5, 2, 8, 3, 9, 1], dir: "E" },
  { heights: [4, 6, 1, 7, 3, 5], dir: "S" },
  { heights: [9, 7, 8, 2, 6, 4], dir: "W" },
];
function insertionTrace(xs: number[]) {
  const a = [...xs];
  const out: string[] = [];
  let shifts = 0;
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    let j = i - 1;
    while (j >= 0 && a[j] > key) {
      a[j + 1] = a[j];
      j--;
      shifts++;
    }
    a[j + 1] = key;
    out.push(fmt(a));
  }
  return { out, shifts };
}
const marshMap = (m: (typeof MARSH)[number]): TrailSpec => {
  const t = insertionTrace(m.heights);
  return { moves: `${m.dir}${t.shifts}`, vars: { heights: m.heights }, out: t.out };
};
const INSERTION =
  "for i in range(1, len(heights)):\n    key = heights[i]\n    j = i - 1\n    while j >= 0 and heights[j] > key:\n        heights[j + 1] = heights[j]\n        j -= 1\n        forward()\n    heights[j + 1] = key\n    print(heights)";

// ---------------------------------------------------------------- 4. Debug: coded names

const NAMES = [
  { key: 3, names: ["yuki", "ada", "zoltan", "ben"], dir: "E" },
  { key: 5, names: ["max", "violet", "pia", "uri"], dir: "S" },
  { key: 8, names: ["rosa", "sam", "noor", "tanvi", "eli"], dir: "N" },
];
const nameMap = (n: (typeof NAMES)[number]): TrailSpec => {
  const sorted = [...n.names].sort();
  return {
    moves: stairs(
      sorted.map((w) => w.length),
      n.dir,
    ),
    vars: { coded: n.names.map((w) => caesar(w, n.key)), key: n.key },
    out: [sorted.join(" ")],
  };
};
const DECODE = (sign: string) =>
  `plain = []\nfor name in coded:\n    word = ""\n    for ch in name:\n        word += chr((ord(ch) - 97 ${sign} key) % 26 + 97)\n    plain.append(word)`;
const STAIRS =
  'print(" ".join(plain))\nfor k in range(len(plain)):\n    for s in range(len(plain[k])):\n        forward()\n    if k % 2 == 0:\n        right()\n    else:\n        left()';

// ---------------------------------------------------------------- 5. Boss: marsh messages

interface Bundle {
  key: number;
  dir: string;
  /** messages as [number, plain words], in the shuffled order they arrive */
  parts: Array<[number, string]>;
}
const BUNDLES: Bundle[] = [
  {
    key: 4,
    dir: "E",
    parts: [
      [12, "go go left go"],
      [3, "go go go right"],
      [20, "go right go go"],
      [7, "go go left go"],
    ],
  },
  {
    key: 9,
    dir: "S",
    parts: [
      [30, "go left go go"],
      [5, "go go go right go"],
      [11, "go right go go"],
      [2, "go go left"],
    ],
  },
  {
    key: 13,
    dir: "N",
    parts: [
      [9, "go left go go right"],
      [16, "go go go left go"],
      [4, "go go go"],
      [8, "go right go"],
    ],
  },
];
function compress(words: string[]): string {
  const runs: Array<[string, number]> = [];
  for (const w of words) {
    if (runs.length && runs[runs.length - 1][0] === w) runs[runs.length - 1][1]++;
    else runs.push([w, 1]);
  }
  return runs.map(([w, c]) => (c > 1 ? `${w}*${c}` : w)).join(" ");
}
const bundleMap = (b: Bundle): TrailSpec => {
  const words = [...b.parts].sort((x, y) => x[0] - y[0]).flatMap(([, t]) => t.split(" "));
  return {
    moves: movesOf(words, b.dir),
    vars: { messages: b.parts.map(([n, t]) => `${n} ${caesar(t, b.key)}`), key: b.key },
    out: [compress(words)],
  };
};
const BOSS_DECODE = (sign: string, num: string) =>
  `pairs = []\nfor m in messages:\n    text = ""\n    for ch in m:\n        if ch.isalpha():\n            ch = chr((ord(ch) - 97 ${sign} key) % 26 + 97)\n        text += ch\n    parts = text.split()\n    pairs.append([${num}, parts[1:]])`;
const BOSS_JOIN = "words = []\nfor n, ws in sorted(pairs):\n    words += ws";
const BOSS_RUNS =
  "runs = []\nfor w in words:\n    if runs and runs[-1][0] == w:\n        runs[-1][1] += 1\n    else:\n        runs.append([w, 1])";
const BOSS_TAIL =
  'final = []\nfor w, c in runs:\n    if c > 1:\n        final.append(w + "*" + str(c))\n    else:\n        final.append(w)\nprint(" ".join(final))\nfor w, c in runs:\n    for s in range(c):\n        if w == "go":\n            forward()\n        elif w == "left":\n            left()\n        else:\n            right()';
/** wrong approach: squeeze every message on its own, so runs never join across two messages */
const BOSS_EACH =
  'final = []\nfor n, ws in sorted(pairs):\n    runs = []\n    for w in ws:\n        if runs and runs[-1][0] == w:\n            runs[-1][1] += 1\n        else:\n            runs.append([w, 1])\n    for w, c in runs:\n        if c > 1:\n            final.append(w + "*" + str(c))\n        else:\n            final.append(w)\nprint(" ".join(final))\nfor n, ws in sorted(pairs):\n    for w in ws:\n        if w == "go":\n            forward()\n        elif w == "left":\n            left()\n        else:\n            right()';

export const ISLAND_99: LevelDef[] = [
  {
    kind: "predict",
    title: "Four Old Friends",
    tag: "Tutorial",
    theme: "maze",
    mission:
      "Welcome to Midway Marsh, halfway through Code Craft! This program is four tiny programs from islands you already know: a swap, a Caesar shift, one merge step and a prefix decode. Read each part and type the four lines it prints.",
    learn:
      "Mixed review: reading a swap, a cipher, a merge step and a decoder side by side makes you pick the right idea for each one, and that is how old skills stay sharp.",
    view: "py2",
    program: SNIPPETS,
    ask: "output",
    question: "What are the four lines this program prints?",
    heights: ["11111", "1...1", "11111"],
    objects: ["E....", ".....", "....F"],
    hints: [
      "Treat the parts one at a time. Each part prints exactly one line, so you need four lines.",
      "Part 2: a is 0, so y is 24. Then 24 + 3 = 27 and 27 % 26 = 1, which is b. Part 3 only compares the two FRONT items, 4 and 2.",
      "Line 1 is 8 3. Line 2 ends in n. In part 3 the 2 leaves pile_b, and print shows both lists. Part 4 reads 10, then 11, then 0.",
    ],
    ai: {
      title: "The forgetting curve",
      body:
        "In the 1880s the German scientist Hermann Ebbinghaus learned lists of nonsense syllables and tested himself again and again. He found that we forget fast at first and then more slowly, and that every review makes the next forgetting slower.",
      question: "When does a review help your memory the most?",
      options: ["Straight after learning, many times in one go", "After a gap, when you have started to forget a little", "Never: if you learned it once, it stays"],
      answer: 1,
      why: "Pulling back a memory that has started to fade takes effort, and that effort makes it stronger. Reviewing straight away feels easy but adds much less.",
    },
  },
  {
    kind: "code",
    title: "Two Scouts, One List",
    tag: "Practice",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["list", "algo", "param"],
    mission:
      "Two scouts walked the marsh path and wrote down where the rocks are: east and west are sorted lists of rock positions. Nano needs ONE sorted list to dig its way through. The lines of merge(a, b) are in the starter, shuffled and without indents. Put them in order, indent them, and keep only the right while line. sorted( ) and .sort( ) are switched off. The digging code at the bottom is ready.",
    learn:
      "A merge step compares the front items of two sorted lists and takes the smaller one. The loop stops when one list runs out (i < len(a), not <=), and then the leftovers of both lists are added at the end.",
    ...maps(ROCKS.map(rockMap)),
    palette: ["F", "M", "while", "if"],
    par: 22,
    // the merge itself is the skill: a built-in sort would skip it
    py2Ban: ["sorted", ".sort"],
    starter: `${SHUFFLED}\n${DIG}`,
    solution: `${MERGE}\n\n${DIG}`,
    mustFail: [
      `${MERGE.replace("while i < len(a) and j < len(b):", "while i <= len(a) and j <= len(b):")}\n\n${DIG}`,
      `${MERGE.replace("return out + a[i:] + b[j:]", "return out")}\n\n${DIG}`,
      `def merge(a, b):\n    return a + b\n\n${DIG}`,
      `def merge(a, b):\n    return sorted(a + b)\n\n${DIG}`,
    ],
    hints: [
      "Start with def merge(a, b): and the three set-up lines (out, i and j). Everything else lives inside the function.",
      "Indexes go from 0 to len(a) - 1, so a[len(a)] does not exist. Which while line could ask for it? The if / else sits inside the while, and each append is followed by its own += 1.",
      "Order: def, out = [], i = 0, j = 0, while i < len(a) and j < len(b):, then if a[i] <= b[j]: (append a[i], i += 1) else: (append b[j], j += 1), and finally return out + a[i:] + b[j:].",
    ],
    ai: {
      title: "Test yourself, don't just reread",
      body:
        "Memory scientists call it the testing effect: trying to pull an answer out of your own head builds a stronger memory than reading the notes again. Putting a jumbled program back together is a kind of self-test.",
      question: "Which way of studying merge builds the strongest memory?",
      options: ["Reading the merge code three times", "Closing the notes, writing merge from memory, then checking it", "Highlighting the merge code in yellow"],
      answer: 1,
      why: "Writing it from memory forces you to retrieve it, and checking shows you exactly which line you forgot. Rereading only feels like learning.",
    },
  },
  {
    kind: "code",
    title: "Reed Heights Trace",
    tag: "Twist",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["list", "algo", "print"],
    mission:
      "Six reeds in the marsh have the heights in the list heights. Sort the list with insertion sort, in place, and print the whole list after each insertion: that is your trace table, one row per insertion. Every time a taller reed slides one place to the right, Nano takes one step forward. sorted( ) and .sort( ) are switched off.",
    learn:
      "Insertion sort takes the next item and slides every bigger item before it one place right, then drops the item into the gap. Printing the list after each insertion is a trace table that shows the sorted part growing from the left.",
    ...maps(MARSH.map(marshMap)),
    palette: ["F", "while", "if"],
    par: 9,
    py2Ban: ["sorted", ".sort"],
    solution: INSERTION,
    mustFail: [
      // bubble sort: also sorts, with the same number of swaps, but its rows are different
      "for p in range(len(heights) - 1):\n    for j in range(len(heights) - 1 - p):\n        if heights[j] > heights[j + 1]:\n            heights[j], heights[j + 1] = heights[j + 1], heights[j]\n            forward()\n    print(heights)",
      // the row is printed before the insertion instead of after it
      "for i in range(1, len(heights)):\n    print(heights)\n    key = heights[i]\n    j = i - 1\n    while j >= 0 and heights[j] > key:\n        heights[j + 1] = heights[j]\n        j -= 1\n        forward()\n    heights[j + 1] = key",
      // a row printed after every shift instead of after every insertion
      "for i in range(1, len(heights)):\n    key = heights[i]\n    j = i - 1\n    while j >= 0 and heights[j] > key:\n        heights[j + 1] = heights[j]\n        j -= 1\n        forward()\n        print(heights)\n    heights[j + 1] = key",
      // a step per insertion instead of per shift
      "for i in range(1, len(heights)):\n    key = heights[i]\n    j = i - 1\n    while j >= 0 and heights[j] > key:\n        heights[j + 1] = heights[j]\n        j -= 1\n    heights[j + 1] = key\n    forward()\n    print(heights)",
    ],
    hints: [
      "Try the main map by hand first: [5, 2, 8, 3, 9, 1]. After the first insertion the 2 has moved in front of the 5. How many rows will the table have?",
      "For each i from 1 to the end: key = heights[i] and j = i - 1. While j >= 0 and heights[j] > key, copy heights[j] one place right, move j left and step forward().",
      "After the while loop, put the key into the gap: heights[j + 1] = key, and then print(heights), still inside the for loop.",
    ],
    ai: {
      title: "Mixed practice feels harder, and works better",
      body:
        "When you practise one kind of problem many times in a row, you always know which method to use. In classroom studies, students who practised MIXED maths problems did clearly better on a test weeks later, even though the practice felt harder.",
      question: "Why does mixing different kinds of problems help?",
      options: ["It doesn't, it only feels hard", "You practise choosing the right method, not just using it", "The brain likes random things"],
      answer: 1,
      why: "On a real test the problems come mixed up. Mixed practice trains the skill you need there: spotting which idea a problem needs, like insertion sort versus merge.",
    },
  },
  {
    kind: "code",
    title: "Hut Keepers in Order",
    tag: "Debug",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["string", "list", "algo"],
    mission:
      "Nano visits the marsh huts in alphabetical order of their keepers' names. The names in coded were Caesar-shifted FORWARD by key, and each name's length is how far Nano walks before it turns. This program prints nonsense names in a strange order. It has two bugs. Find and fix both!",
    learn:
      "To undo a Caesar shift you shift back: minus the key. And order matters in a program: sort the real names after decoding, because shifting letters with a wrap from z to a changes the alphabetical order.",
    ...maps(NAMES.map(nameMap)),
    palette: ["F", "L", "R", "rep", "if"],
    par: 15,
    starter: `coded.sort()\n${DECODE("+")}\n${STAIRS}`,
    solution: `${DECODE("-")}\nplain.sort()\n${STAIRS}`,
    mustFail: [
      `coded.sort()\n${DECODE("+")}\n${STAIRS}`,
      `coded.sort()\n${DECODE("-")}\n${STAIRS}`,
      `${DECODE("+")}\nplain.sort()\n${STAIRS}`,
    ],
    hints: [
      "Print one coded name and its decoded word. Does the decoded word look like a real name? Then look at WHEN the sorting happens.",
      "The names were shifted forward by key, so decoding must shift back. And sorting the coded names puts them in coded order, not real order: \"yuki\" becomes \"bxnl\" and jumps to the front.",
      "Change + key to - key on the decode line. Then delete coded.sort() at the top and add plain.sort() after the decode loop, before the print.",
    ],
    ai: {
      title: "AI can forget too",
      body:
        "A neural network trained only on a new job can lose an old one. Researchers call it catastrophic forgetting. A common fix is replay: mix some old examples in with the new ones while training, a bit like this island mixes old topics.",
      question: "A robot AI learned to sort shapes, then trained only on colours, and now fails at shapes. What helps most?",
      options: ["Train on colours for even longer", "Mix some old shape examples into the new training", "Make the robot's camera bigger"],
      answer: 1,
      why: "Replaying old examples keeps the network practising the old skill while it learns the new one, just as spaced review does for you.",
    },
  },
  {
    kind: "code",
    title: "Marsh Messages",
    tag: "Boss",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["string", "list", "algo"],
    mission:
      "Boss! Notes from the marsh scouts arrive mixed up in messages. Each note is a number, then Caesar-coded words (shifted forward by key). Decode the words, put the notes in order by their NUMBER, and join all their words into one route. Then squeeze the route: a word repeated in a row becomes word*count (like go*3). Print the squeezed message on one line, and drive Nano by it.",
    learn:
      "A real program chains small steps: decode, sort, join, compress, use. Each step is an old friend. Sort by the number itself (int), not by its text, and squeeze after joining, so repeats that cross two notes are counted together.",
    ...maps(BUNDLES.map(bundleMap)),
    palette: ["F", "L", "R", "rep", "while", "ifelse"],
    par: 33,
    solution: `${BOSS_DECODE("-", "int(parts[0])")}\n${BOSS_JOIN}\n${BOSS_RUNS}\n${BOSS_TAIL}`,
    mustFail: [
      // sorts the numbers as text, so "12" comes before "3"
      `${BOSS_DECODE("-", "parts[0]")}\n${BOSS_JOIN}\n${BOSS_RUNS}\n${BOSS_TAIL}`,
      // squeezes every note on its own
      `${BOSS_DECODE("-", "int(parts[0])")}\n${BOSS_EACH}`,
      // shifts forward again instead of back
      `${BOSS_DECODE("+", "int(parts[0])")}\n${BOSS_JOIN}\n${BOSS_RUNS}\n${BOSS_TAIL}`,
    ],
    hints: [
      "Plan four parts: decode every message, sort the notes by number, join their words, squeeze the words. Print messages first to see what arrives.",
      "Decode only letters (ch.isalpha()) with chr((ord(ch) - 97 - key) % 26 + 97). Split the text, and keep [int(parts[0]), parts[1:]] for each note, so sorted( ) orders them by the number.",
      "Squeeze with a list of [word, count] runs: if the word equals runs[-1][0], add 1 to runs[-1][1], else append [w, 1]. Print word*count (or the word alone for 1), then drive: repeat each run's word count times.",
    ],
    ai: {
      title: "Apps that plan your reviews",
      body:
        "In the 1970s Sebastian Leitner put flashcards in boxes: a card you get right moves to a box you review less often, and a missed card goes back to box 1. Today some learning apps train AI models on millions of answers to guess when YOU are about to forget each word.",
      question: "A learning app records every mistake you make so its AI can plan your reviews. Is that a good deal?",
      options: ["Yes, better reviews are worth it", "Only if I can see and delete my data", "No, my mistakes are private"],
      answer: -1,
      why: "There is no single right answer. Smart review plans need data about you, so it is fair to ask what is collected, who sees it and whether you can delete it.",
      whyEach: [
        "Spaced reviews really do help, and the app needs your answers to time them. Just check who else gets the data.",
        "A strong middle path: you get smart reviews and stay in control of your own learning record.",
        "A fair choice. You can still space out your reviews yourself with paper flashcards and a Leitner box.",
      ],
    },
  },
];
