// Island 98 "Squeeze Springs" (G10, island 5 of 11: Code Craft 1: Tracing, Sorting, Codes and Objects).
// Topic: Compression: shorter codes for common letters (prefix codes) and dictionary compression
// Strands: REP, ALG, MTH. Theme: forest. Full brief: docs/botopia-islands.json ("98").
//   1. Tutorial (py2, faded-copy): A table {'e':'0','t':'10',...}: encode a message to a bit string and print its length vs 8 bits per character. The worked loop is given minus the length line.
//   2. Practice (py2, write-program): Read a bit string one bit at a time until it matches a code; print the decoded words, which tell Nano how to turn at each sign.
//   3. Twist (py2, write-program): For 3 pixel rows, print the RLE length and the prefix-code length and which is smaller (revisits Soundwave Shore).
//   4. Debug (py2, fix-bug): The decoder resets its buffer one character late and forgets the final word. A map ending in a long code exposes it.
//   5. Boss (py2, mini-project): Replace repeated words with codes from a dict you build as you go; print the compressed list, its size vs the original, and decompress to check.
//
// Every message is Nano's own route, so a wrong encoder / decoder gets Nano lost (or prints the wrong size).
// Adaptations: in the Tutorial the message is Nano's route written with the letters f / l / r (the most
// common letter, f, gets the shortest code), so the encoded message can also be driven. In the Practice
// level the decoded words are whole commands (go, left, right, dig) rather than only the turn at each
// sign, because a decoded "go" is what makes Nano move between signs.
import type { LevelDef, MapSpec } from "../levels.ts";
import { trail, type TrailSpec } from "./trail.ts";

const DIRS = "NESW";

/** Road moves ("E2 S3") from commands: F / J step forward, L / R turn, M digs (no move). */
function movesOf(cmds: string[], start = "E"): string {
  let d = DIRS.indexOf(start);
  const out: string[] = [];
  for (const c of cmds) {
    if (c === "F" || c === "J") {
      const ch = DIRS[d];
      const last = out[out.length - 1];
      if (last && last[0] === ch) out[out.length - 1] = ch + (Number(last.slice(1)) + 1);
      else out.push(ch + "1");
    } else if (c === "L" || c === "R") d = (d + (c === "R" ? 1 : 3)) % 4;
  }
  return out.join(" ");
}

/** A map from a list of commands: a dig (M) puts a rock on the next road cell; a final jump (J) raises the flag. */
function road(cmds: string[], extra: Omit<TrailSpec, "moves" | "marks"> = {}): MapSpec {
  const marks: Record<number, string> = {};
  let steps = 0;
  for (const c of cmds) {
    if (c === "M") marks[steps + 1] = "R";
    if (c === "F" || c === "J") steps++;
  }
  const m = trail({ moves: movesOf(cmds), marks, ...extra });
  if (cmds[cmds.length - 1] === "J") {
    const z = m.objects.findIndex((r) => r.includes("F"));
    const x = m.objects[z].indexOf("F");
    m.heights = m.heights.map((r, i) => (i === z ? r.slice(0, x) + "2" + r.slice(x + 1) : r));
  }
  return m;
}
/** main map + test maps */
const withTests = (ms: MapSpec[]) => ({ ...ms[0], tests: ms.slice(1) });

const WORD_CMD: Record<string, string> = { go: "F", forward: "F", left: "L", right: "R", dig: "M", mine: "M", jump: "J" };
const cmdsOfWords = (ws: string[]) => ws.map((w) => WORD_CMD[w]);

// ---------------------------------------------------------------- 1. Tutorial: encode with a prefix code
const ROUTE_CODE: Record<string, string> = { f: "0", l: "10", r: "11" };
const MSGS = ["fffrfflfffrff", "fffflfflfffrffff", "fflffrffrfflffff"];
const encode = (msg: string, code: Record<string, string>) => [...msg].map((c) => code[c]).join("");
const ENCODE_LOOP =
  'bits = ""\nfor ch in msg:\n    bits = bits + code[ch]\n    if ch == "f":\n        forward()\n    elif ch == "l":\n        left()\n    else:\n        right()\nprint(bits)';

// ---------------------------------------------------------------- 2. Practice: decode bit by bit
interface Decode {
  table: Record<string, string>;
  route: string;
}
const DECODES: Decode[] = [
  { table: { "0": "go", "10": "left", "110": "right", "111": "dig" }, route: "go go dig go right go go go left go dig go go right go" },
  { table: { "1": "go", "01": "right", "001": "left", "000": "dig" }, route: "go right go go dig go go left go go go left go dig go go" },
  { table: { "0": "go", "11": "left", "101": "right", "100": "dig" }, route: "dig go go left go go right go go dig go go right go go" },
];
const encodeWords = (ws: string[], table: Record<string, string>) => {
  const inv = Object.fromEntries(Object.entries(table).map(([k, v]) => [v, k]));
  return ws.map((w) => inv[w]).join("");
};
const decodeMap = (d: Decode) => {
  const ws = d.route.split(" ");
  return road(cmdsOfWords(ws), { vars: { bits: encodeWords(ws, d.table), table: d.table }, out: [d.route] });
};
const DRIVE4 =
  'for w in words:\n    if w == "go":\n        forward()\n    elif w == "left":\n        left()\n    elif w == "right":\n        right()\n    else:\n        mine()';

// ---------------------------------------------------------------- 3. Twist: RLE or prefix code?
// RLE stores each run in one byte (8 bits: colour + count). The prefix code stores each pixel with its code.
const PIX_CODE: Record<string, string> = { g: "0", b: "10", y: "11" };
const PIXELS = [
  ["gggggggggggggggggggggbbbbbbbbbb", "gbgygbgbgygbgbgy", "gybgybggybgybgg"],
  ["gbgbgygbgbgbgg", "yyyyyyyyyyyyyyyyyybbbbbbbbbbbb", "bbbbbbbbbbbbbbbbbbbbgggggggggg"],
  ["ggggggggggggggggggggggggyyyyyyyyyy", "gbgygbgygbgbg", "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbgg"],
];
const runsOf = (row: string) => [...row].filter((c, i) => i === 0 || c !== row[i - 1]).length;
const preOf = (row: string) => [...row].reduce((t, c) => t + PIX_CODE[c].length, 0);
const pixelMap = (rows: string[]) => {
  const cmds: string[] = [];
  const out: string[] = [];
  for (const row of rows) {
    const rle = 8 * runsOf(row);
    const pre = preOf(row);
    if (rle === pre) throw new Error(`tie on ${row}`);
    out.push(`${rle} ${pre} ${rle < pre ? "RLE" : "prefix"}`);
    cmds.push("F", "F", rle < pre ? "L" : "R");
  }
  cmds.push("F", "F");
  return road(cmds, { vars: { rows, code: PIX_CODE }, out });
};

// ---------------------------------------------------------------- 4. Debug: the late reset
const LATE: Decode[] = [
  { table: { "0": "go", "10": "left", "110": "right", "111": "jump" }, route: "go go right go go go left go go left go go go jump" },
  { table: { "0": "go", "11": "left", "100": "right", "1010": "jump" }, route: "go left go go right go go go right go go left go jump" },
  { table: { "1": "go", "00": "right", "011": "left", "0101": "jump" }, route: "go go go left go go right go go right go go left go go jump" },
];
const lateMap = (d: Decode) => {
  const ws = d.route.split(" ");
  return road(cmdsOfWords(ws), { vars: { bits: encodeWords(ws, d.table), table: d.table }, out: [d.route] });
};
const DRIVE_JUMP =
  'print(" ".join(words))\nfor w in words:\n    if w == "go":\n        forward()\n    elif w == "left":\n        left()\n    elif w == "right":\n        right()\n    else:\n        jump()';

// ---------------------------------------------------------------- 5. Boss: dictionary compression
const BOSS = [
  "forward forward forward left forward forward mine forward right forward forward right forward forward left forward forward",
  "forward right forward forward forward mine forward left forward forward left forward forward forward right forward",
  "mine forward forward left forward forward forward right forward forward right forward mine forward forward left forward",
];
function pack(ws: string[]) {
  const codes: Record<string, number> = {};
  const packed: Array<string | number> = [];
  for (const w of ws) {
    if (w in codes) packed.push(codes[w]);
    else {
      codes[w] = Object.keys(codes).length;
      packed.push(w);
    }
  }
  return packed;
}
const bossMap = (route: string) => {
  const ws = route.split(" ");
  const packed = pack(ws);
  const size = packed.reduce<number>((t, x) => t + String(x).length, 0);
  const repr = "[" + packed.map((x) => (typeof x === "string" ? `'${x}'` : String(x))).join(", ") + "]";
  return road(cmdsOfWords(ws), { vars: { route: ws }, out: [repr, `${size} vs ${ws.join("").length}`, "True"] });
};
const PACK =
  "codes = {}\npacked = []\nfor w in route:\n    if w in codes:\n        packed.append(codes[w])\n    else:\n        codes[w] = len(codes)\n        packed.append(w)\nprint(packed)";
const UNPACK =
  "seen = []\nback = []\nfor x in packed:\n    if isinstance(x, str):\n        seen.append(x)\n        back.append(x)\n    else:\n        back.append(seen[x])\nprint(back == route)";
const SIZE = (count: string) => `size = 0\nfor x in packed:\n    size += ${count}\nprint(size, "vs", len("".join(route)))`;
const DRIVE_BOSS =
  'for w in back:\n    if w == "forward":\n        forward()\n    elif w == "left":\n        left()\n    elif w == "right":\n        right()\n    else:\n        mine()';

export const ISLAND_98: LevelDef[] = [
  {
    kind: "code",
    title: "Short Codes for Common Letters",
    tag: "Tutorial",
    python: true,
    py2: true,
    py2Tags: ["string", "dict"],
    mission:
      "Welcome to Squeeze Springs! Nano's route is the message msg: f = forward, l = left, r = right. Normal text spends 8 bits on every character, but f is so common that the dictionary code gives it just one bit (\"0\"), while l and r get two. The worked loop already encodes the route, drives it and prints the bits. Add ONE last line that prints how many bits the code used, then \"bits instead of\", then how many bits 8-bit text would need.",
    learn:
      "A prefix code gives common symbols short codes and rare symbols long ones. No code is the start of another code (\"0\", \"10\", \"11\"), so the bits can be read back with no spaces between the codes. Saving = 8 x characters minus len(bits).",
    ...withTests(MSGS.map((msg) => road([...msg.toUpperCase()], { vars: { msg, code: ROUTE_CODE }, out: [encode(msg, ROUTE_CODE), `${encode(msg, ROUTE_CODE).length} bits instead of ${8 * msg.length}`] }))),
    palette: ["F", "L", "R", "rep", "ifelse"],
    par: 11,
    starter: `${ENCODE_LOOP}\n# print the length of bits, "bits instead of", and 8 bits per character of msg`,
    solution: `${ENCODE_LOOP}\nprint(len(bits), "bits instead of", 8 * len(msg))`,
    mustFail: [
      `${ENCODE_LOOP}\nprint(len(msg), "bits instead of", 8 * len(msg))`,
      `${ENCODE_LOOP}\nprint(len(bits), "bits instead of", len(msg))`,
    ],
    hints: [
      "Run the loop first and look at the printed bits. How long is that text? len( ) tells you.",
      "Two numbers: len(bits) is the size with the short codes; 8 * len(msg) is the size with 8 bits for every character.",
      "Add at the end:  print(len(bits), \"bits instead of\", 8 * len(msg))",
    ],
    ai: {
      title: "Lossless means nothing is lost",
      body:
        "A prefix code is lossless: decoding gives back exactly the same message. ZIP files and PNG pictures are lossless too. Lossy formats like JPEG photos and MP3 songs make files much smaller by throwing away details people barely notice, and those details never come back.",
      question: "Which file must be squeezed LOSSLESSLY?",
      options: ["A holiday photo for a chat", "A computer program", "A song to play on the bus"],
      answer: 1,
      why: "Change even one bit of a program and it may crash or do something else. A photo or song with a few lost details still looks or sounds fine.",
    },
  },
  {
    kind: "code",
    title: "Bit by Bit",
    tag: "Practice",
    python: true,
    py2: true,
    py2Tags: ["string", "dict"],
    mission:
      "A radio message arrives as one long bit string, bits, with no spaces. The dictionary table turns each code into a command: go, left, right or dig (dig = mine()). Codes have different lengths and each map has its own table, so read one bit at a time: add it to a buffer, and as soon as the buffer is a code in table, save that word and empty the buffer. Print the decoded words joined by spaces, then drive them.",
    learn:
      "Decoding a prefix code: grow a buffer one bit at a time until it matches a code, output the word, then start again with an empty buffer. Because no code is the start of another, the first match is always the right one.",
    ...withTests(DECODES.map(decodeMap)),
    palette: ["F", "L", "R", "M", "rep", "ifelse"],
    par: 17,
    solution: `words = []\nbuf = ""\nfor b in bits:\n    buf = buf + b\n    if buf in table:\n        words.append(table[buf])\n        buf = ""\nprint(" ".join(words))\n${DRIVE4}`,
    mustFail: [
      `words = []\nfor i in range(0, len(bits), 2):\n    buf = bits[i:i + 2]\n    if buf in table:\n        words.append(table[buf])\nprint(" ".join(words))\n${DRIVE4}`,
      `words = []\nbuf = ""\nfor b in bits:\n    buf = buf + b\n    if buf in table:\n        words.append(table[buf])\nprint(" ".join(words))\n${DRIVE4}`,
    ],
    hints: [
      "Codes are not all the same length, so you can't cut bits into equal pieces. Try it by hand on the first few bits with the main map's table.",
      "Keep buf = \"\" before the loop. For each bit b: buf = buf + b, then check  if buf in table:",
      "Inside that if: words.append(table[buf]) and buf = \"\". After the loop: print(\" \".join(words)), then drive each word (dig = mine()).",
    ],
    ai: {
      title: "What streaming throws away",
      body:
        "An HD film sent with no compression at all would need more than 100 megabytes every second. Streaming apps use lossy video codecs: they send mostly the changes between frames and drop fine detail your eyes hardly notice. When your internet is slow, the app squeezes harder and throws away more.",
      question: "Why does a video look blocky when the Wi-Fi is slow?",
      options: ["The screen is broken", "The app throws away more detail so the video fits", "The video was filmed badly"],
      answer: 1,
      why: "The app switches to a smaller, more heavily compressed version, so more detail is thrown away and you see blocks and blur.",
    },
  },
  {
    kind: "code",
    title: "Pixel Squeeze-Off",
    tag: "Twist",
    python: true,
    py2: true,
    py2Tags: ["string", "dict", "algo"],
    mission:
      "Two ways to squeeze a picture row. Run-length encoding (from Soundwave Shore) stores every run of the same colour in one byte: 8 bits per run. The prefix code stores every pixel with its code from code (g = 0, b = 10, y = 11). For each row in rows, print the RLE size, the prefix size and the winner (\"RLE\" or \"prefix\"). Nano walks 2 steps for each row, then turns left if RLE won, or right if the prefix code won. Finish with 2 more steps.",
    learn:
      "No squeezing method wins on every kind of data. RLE loves long runs of one colour; a prefix code loves busy rows where colours change often. A good programmer measures both and picks the smaller.",
    ...withTests(PIXELS.map(pixelMap)),
    palette: ["F", "L", "R", "rep", "ifelse"],
    par: 17,
    solution:
      'for row in rows:\n    runs = 1\n    pre = 0\n    for i in range(len(row)):\n        pre += len(code[row[i]])\n        if i > 0 and row[i] != row[i - 1]:\n            runs += 1\n    forward()\n    forward()\n    if 8 * runs < pre:\n        print(8 * runs, pre, "RLE")\n        left()\n    else:\n        print(8 * runs, pre, "prefix")\n        right()\nforward()\nforward()',
    mustFail: [
      'for row in rows:\n    runs = len(set(row))\n    pre = 0\n    for i in range(len(row)):\n        pre += len(code[row[i]])\n    forward()\n    forward()\n    if 8 * runs < pre:\n        print(8 * runs, pre, "RLE")\n        left()\n    else:\n        print(8 * runs, pre, "prefix")\n        right()\nforward()\nforward()',
      'for row in rows:\n    runs = 1\n    for i in range(len(row)):\n        if i > 0 and row[i] != row[i - 1]:\n            runs += 1\n    pre = len(row)\n    forward()\n    forward()\n    if 8 * runs < pre:\n        print(8 * runs, pre, "RLE")\n        left()\n    else:\n        print(8 * runs, pre, "prefix")\n        right()\nforward()\nforward()',
    ],
    hints: [
      "Try a tiny row by hand: \"ggbb\" has 2 runs, so RLE needs 16 bits; the prefix code needs 1 + 1 + 2 + 2 = 6 bits (g is \"0\", b is \"10\").",
      "A new run starts at every pixel that differs from the one before it (row[i] != row[i - 1]), plus the very first run. Add len(code[pixel]) for every pixel to get the prefix size.",
      "Loop over rows: count runs (start at 1) and pre in one inner loop. Then forward() twice; if 8 * runs < pre: print(8 * runs, pre, \"RLE\") and left(), else print(..., \"prefix\") and right(). Two forward() at the end.",
    ],
    ai: {
      title: "Choosing lossless or lossy",
      body:
        "RLE and prefix codes are both lossless, and which one wins depends on the data. The bigger choice is lossless or lossy. Doctors' scans are often stored lossless, because a tiny lost detail could be a sign of illness. Video calls use lossy compression, because speed matters more than every pixel.",
      question: "Which should be stored LOSSLESSLY?",
      options: ["A video call with a friend", "A medical X-ray scan", "A music stream"],
      answer: 1,
      why: "A doctor needs every detail of a scan. Lossy compression could blur or remove a tiny mark that matters for the diagnosis.",
    },
  },
  {
    kind: "code",
    title: "The Missing Last Word",
    tag: "Debug",
    python: true,
    py2: true,
    py2Tags: ["string", "dict", "logic"],
    mission:
      "This decoder looks almost right, but the last word of every message goes missing. Every route ends with a jump up onto the flag platform, and jump has one of the longest codes, so Nano ends up stuck at the bottom. Trace the loop by hand on the last few bits, find the bug and fix it.",
    learn:
      "Test edge cases: the first and the last item are where loops most often go wrong. A decoder must add the bit first, then check for a match, so the final code is caught inside the loop.",
    ...withTests(LATE.map(lateMap)),
    palette: ["F", "L", "R", "J", "rep", "ifelse"],
    par: 17,
    starter: `words = []\nbuf = ""\nfor b in bits:\n    if buf in table:\n        words.append(table[buf])\n        buf = ""\n    buf = buf + b\n${DRIVE_JUMP}`,
    solution: `words = []\nbuf = ""\nfor b in bits:\n    buf = buf + b\n    if buf in table:\n        words.append(table[buf])\n        buf = ""\n${DRIVE_JUMP}`,
    mustFail: [
      `words = []\nbuf = ""\nfor b in bits:\n    if buf in table:\n        words.append(table[buf])\n        buf = ""\n    buf = buf + b\n${DRIVE_JUMP}`,
      `words = []\nbuf = ""\nfor b in bits:\n    buf = buf + b\n    if buf in table:\n        words.append(table[buf])\n    buf = ""\n${DRIVE_JUMP}`,
    ],
    hints: [
      "Compare the printed words with the road. Which word is missing at the end?",
      "Trace the last code: its final bit is added to buf, and then the loop ends. Was the buffer ever checked after that?",
      "Move  buf = buf + b  to the top of the loop body, before  if buf in table:",
    ],
    ai: {
      title: "AI upscaling invents details",
      body:
        "Lossy compression throws detail away for good. AI upscalers make small or blurry images sharp by guessing the missing pixels from millions of training photos. The result can look real but is invented. In 2020 a research upscaler turned a pixelated photo of Barack Obama into the face of a white man.",
      question: "A blurry camera photo is AI-upscaled and a clear face appears. Is that face proof of who was there?",
      options: ["Yes, the AI found the hidden face", "No, the AI may have invented the details", "Yes, if the picture looks sharp"],
      answer: 1,
      why: "Detail removed by compression cannot be recovered. An upscaler fills the gaps with a plausible guess, which can be a different person.",
    },
  },
  {
    kind: "code",
    title: "Squeeze Springs Dictionary",
    tag: "Boss",
    python: true,
    py2: true,
    py2Tags: ["dict", "list", "string", "algo"],
    mission:
      "Boss! Nano's route is a list of long words. Squeeze it with a dictionary you build as you go: the FIRST time a word appears, give it the next code number (0, 1, 2 ...) and keep the word itself in the packed list; every later time, put just its number. Print packed. Then print the size of packed (count the characters of every item, as text), \"vs\", and the letters in the whole route. Finally decompress packed back into words, print whether it equals route, and drive the decompressed words (mine = mine()).",
    learn:
      "Dictionary compression replaces repeated words with short codes. The decoder does not need the dictionary sent to it: it rebuilds the same dictionary from the new words as it reads them. ZIP and PNG files use this idea together with prefix codes.",
    ...withTests(BOSS.map(bossMap)),
    palette: ["F", "L", "R", "M", "rep", "ifelse"],
    par: 31,
    solution: `${PACK}\n${SIZE("len(str(x))")}\n${UNPACK}\n${DRIVE_BOSS}`,
    mustFail: [
      `${PACK}\n${SIZE("1")}\n${UNPACK}\n${DRIVE_BOSS}`,
      `${PACK.replace("        packed.append(w)", "        packed.append(codes[w])")}\n${SIZE("len(str(x))")}\n${UNPACK}\n${DRIVE_BOSS}`,
    ],
    hints: [
      "Three parts: pack, measure, unpack. For packing keep codes = {} and packed = []. A word already in codes adds codes[w]; a new word gets codes[w] = len(codes) and adds the word itself.",
      "Size: add len(str(x)) for every x in packed (a word counts its letters, a number its digits). Original: len(\"\".join(route)). To unpack, keep a list seen: a text item is a new word (append it to seen), a number x means seen[x].",
      "Unpack with  if isinstance(x, str): seen.append(x) and back.append(x)  else: back.append(seen[x]). Then print(back == route) and drive back: forward / left / right / mine.",
    ],
    ai: {
      title: "Squeeze for the job",
      body:
        "Your boss program is a cousin of ZIP, which mixes dictionary tricks with prefix codes and never loses a bit. Streaming services choose lossy instead, because a film can lose details your eyes will not miss. Choosing the right kind of compression for the job is part of a programmer's work.",
      question: "A streaming app must send a 2-hour film over a phone network. Which compression should it use?",
      options: ["Lossless ZIP, so every pixel stays perfect", "Lossy video compression made for films", "No compression at all"],
      answer: 1,
      why: "Lossless compression makes video only about 2 or 3 times smaller. Lossy video codecs make it around a hundred times smaller by dropping detail you hardly see, so it streams smoothly.",
    },
  },
];
