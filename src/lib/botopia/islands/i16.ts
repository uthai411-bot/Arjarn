// Island 16 "Cipher Citadel" (World 3, Grade 10): text processing, data representation and security.
// Reversing text, the Caesar cipher (ord / chr / % 26), decimal <-> binary, and a check digit that
// spots corrupted words. The decoded data is always Nano's route, so a wrong decoder gets Nano lost.
import type { LevelDef } from "../levels.ts";
import { trail, trails, type TrailSpec } from "./trail.ts";

/** main map + two test maps from a list of specs */
const maps = (m: TrailSpec[]) => trails(m[0], ...m.slice(1));

const DIRS = "NESW";

/** Road moves ("E2 S3") from Nano's commands: F = forward, L / R = turn. */
function movesOf(cmds: string[], start = "E"): string {
  let d = DIRS.indexOf(start);
  const out: string[] = [];
  for (const c of cmds) {
    if (c === "F") {
      const ch = DIRS[d];
      const last = out[out.length - 1];
      if (last && last[0] === ch) out[out.length - 1] = ch + (Number(last.slice(1)) + 1);
      else out.push(ch + "1");
    } else d = (d + (c === "R" ? 1 : 3)) % 4;
  }
  return out.join(" ");
}
const cmdsOf = (route: string) => route.split(" ").map((w) => (w === "left" ? "L" : w === "right" ? "R" : "F"));
const reverse = (w: string) => [...w].reverse().join("");
const caesar = (w: string, key: number) => [...w].map((c) => String.fromCharCode(((c.charCodeAt(0) - 97 + key) % 26) + 97)).join("");
const bin = (n: number, width = 0) => n.toString(2).padStart(width, "0");

// Mirror Words: routes written as words
const MIRROR = [
  "forward forward forward right forward forward left forward forward forward left forward",
  "forward forward left forward forward forward right forward forward right forward forward",
  "forward right forward forward forward left forward forward left forward forward forward forward",
];
// Caesar's Road: go / left / right, each map with its own key
const CAESAR = [
  { key: 3, route: "go go right go go go left go go left go go go" },
  { key: 7, route: "go go go left go go right go go right go" },
  { key: 12, route: "go right go go left go go go left go go right go" },
];
// Binary Beacons: 1 = forward, 0 = turn right
const BEACONS = [
  [13, 30, 55],
  [27, 59, 45],
  [62, 61, 5],
];
const beaconMoves = (ns: number[]) => movesOf([...ns.map((n) => bin(n)).join("")].map((b) => (b === "1" ? "F" : "R")));
// Place Value Panic: legs between signposts, sent as 4-bit binary codes
const PANIC = [
  { moves: "E5 S3 E6 S2 E4", legs: [5, 3, 6, 2, 4] },
  { moves: "E3 N4 E2 S5 E3", legs: [3, 4, 2, 5, 3] },
  { moves: "S4 E5 N3 E2", legs: [4, 5, 3, 2] },
];

// Boss: each item = Caesar(word) + check digit; check = (sum of letter positions, a = 0) % 10
const check = (w: string) => [...w].reduce((t, c) => t + c.charCodeAt(0) - 97, 0) % 10;
interface Gate {
  key: number;
  route: string; // plain commands: go / left / right / dig
  /** corrupted items inserted before plain word i: a real command with a wrong check digit, or noise */
  bad: Array<{ at: number; word: string; check: number }>;
}
const GATES: Gate[] = [
  {
    key: 4,
    route: "go go dig go right go go go left dig go go left go go",
    bad: [
      { at: 3, word: "left", check: 4 },
      { at: 8, word: "right", check: 1 },
      { at: 12, word: "xqz", check: 2 },
    ],
  },
  {
    key: 9,
    route: "go left go dig go go right go go right go dig go go",
    bad: [
      { at: 1, word: "right", check: 3 },
      { at: 6, word: "go", check: 5 },
      { at: 11, word: "left", check: 0 },
    ],
  },
  {
    key: 17,
    route: "dig go go go left go go right go go dig go left go",
    bad: [
      { at: 0, word: "go", check: 8 },
      { at: 5, word: "right", check: 2 },
      { at: 9, word: "left", check: 6 },
      { at: 13, word: "kpw", check: 1 },
    ],
  },
];
function gate(g: Gate) {
  const words = g.route.split(" ");
  const msg: string[] = [];
  words.forEach((w, i) => {
    for (const b of g.bad.filter((x) => x.at === i)) {
      if (check(b.word) === b.check) throw new Error(`bad item ${b.word} has a valid check digit`);
      msg.push(caesar(b.word, g.key) + b.check);
    }
    msg.push(caesar(w, g.key) + check(w));
  });
  // rocks: a "dig" means the next "go" walks onto a rock; road cell index = number of go's so far + 1
  const marks: Record<number, string> = {};
  let goes = 0;
  for (const w of words) {
    if (w === "dig") marks[goes + 1] = "R";
    if (w === "go") goes++;
  }
  return trail({
    moves: movesOf(words.filter((w) => w !== "dig").map((w) => (w === "left" ? "L" : w === "right" ? "R" : "F"))),
    marks,
    vars: { msg, key: g.key },
    out: [g.route],
  });
}

const DECODE_GATE =
  'words = []\nfor item in msg:\n    code = item[:-1]\n    check = int(item[-1])\n    plain = ""\n    total = 0\n    for ch in code:\n        p = (ord(ch) - 97 - key) % 26\n        plain = plain + chr(p + 97)\n        total += p';
const DRIVE_GATE =
  'print(" ".join(words))\nfor w in words:\n    if w == "go":\n        forward()\n    elif w == "left":\n        left()\n    elif w == "right":\n        right()\n    elif w == "dig":\n        mine()';

export const ISLAND_16: LevelDef[] = [
  {
    kind: "code",
    title: "Mirror Words",
    tag: "Tutorial",
    python: true,
    py2: true,
    py2Tags: ["string"],
    mission:
      "The citadel's guards wrote Nano's route backwards: \"drawrof\" means forward, \"tfel\" left and \"thgir\" right. Build each word reversed, letter by letter, then obey it. (Text can't be changed in place: build a NEW text.)",
    learn: "A for loop can walk through the letters of a text. Adding each letter to the FRONT of a new text, w = ch + w, builds the word reversed.",
    ...maps(MIRROR.map((r) => ({ moves: movesOf(cmdsOf(r)), vars: { code: r.split(" ").map(reverse) } }))),
    palette: ["F", "L", "R", "rep", "ifelse"],
    par: 10,
    starter:
      'for word in code:\n    w = word\n    # build w as word reversed\n    if w == "forward":\n        forward()\n    elif w == "left":\n        left()\n    else:\n        right()',
    solution:
      'for word in code:\n    w = ""\n    for ch in word:\n        w = ch + w\n    if w == "forward":\n        forward()\n    elif w == "left":\n        left()\n    else:\n        right()',
    mustFail: [
      'for word in code:\n    w = ""\n    for ch in word:\n        w = w + ch\n    if w == "forward":\n        forward()\n    elif w == "left":\n        left()\n    else:\n        right()',
    ],
    hints: [
      "Start with an empty text: w = \"\". Then go through each letter ch of word.",
      "w = w + ch copies the word the same way round. Put the new letter in FRONT instead.",
      "Inside the loop: w = \"\", then for ch in word: w = ch + w. The ifs below stay the same.",
    ],
    ai: {
      title: "Text is data too",
      body:
        "Chatbots never see words the way you do. Their text is first chopped into small pieces called tokens, and each token becomes a number. Every trick an AI does with language starts with simple text processing like yours.",
      question: "What does  w = ch + w  do when it runs over the letters of \"abc\"?",
      options: ["Builds \"abc\"", "Builds \"cba\"", "Builds \"aabbcc\""],
      answer: 1,
      why: "Each new letter goes in front: \"a\", then \"ba\", then \"cba\". That's the word reversed.",
    },
  },
  {
    kind: "code",
    title: "Caesar's Road",
    tag: "Practice",
    python: true,
    py2: true,
    py2Tags: ["string"],
    mission:
      "The route is encrypted with a Caesar cipher: every letter of \"go\", \"left\" and \"right\" was shifted `key` places forward in the alphabet (wrapping z back to a). Each map uses a different key. Decrypt each word and drive it.",
    learn: "ord(\"a\") is 97. A letter's position is ord(ch) - 97 (a = 0 ... z = 25). Shifting back and wrapping round: (position - key) % 26. chr(position + 97) turns it back into a letter.",
    ...maps(CAESAR.map((c) => ({ moves: movesOf(cmdsOf(c.route)), vars: { secret: c.route.split(" ").map((w) => caesar(w, c.key)), key: c.key } }))),
    palette: ["F", "L", "R", "rep", "ifelse"],
    par: 10,
    solution:
      'for word in secret:\n    plain = ""\n    for ch in word:\n        plain = plain + chr((ord(ch) - 97 - key) % 26 + 97)\n    if plain == "go":\n        forward()\n    elif plain == "left":\n        left()\n    elif plain == "right":\n        right()',
    mustFail: [
      'for word in secret:\n    plain = ""\n    for ch in word:\n        plain = plain + chr((ord(ch) - 97 + key) % 26 + 97)\n    if plain == "go":\n        forward()\n    elif plain == "left":\n        left()\n    elif plain == "right":\n        right()',
      'for word in secret:\n    plain = ""\n    for ch in word:\n        plain = plain + chr((ord(ch) - 97 - 3) % 26 + 97)\n    if plain == "go":\n        forward()\n    elif plain == "left":\n        left()\n    elif plain == "right":\n        right()',
    ],
    hints: [
      "Try it by hand: with key 3, \"jr\" is \"go\" because j - 3 = g and r - 3 = o. Add print(secret, key) to see the map's data.",
      "For each letter: p = ord(ch) - 97, then (p - key) % 26, then chr(... + 97). The % 26 wraps letters before 'a' round to the end of the alphabet.",
      "plain = plain + chr((ord(ch) - 97 - key) % 26 + 97). Then: if plain == \"go\": forward(), elif \"left\": left(), elif \"right\": right().",
    ],
    ai: {
      title: "Breaking codes with patterns",
      body:
        "A Caesar cipher has only 25 possible keys, so a computer can try them all in a blink. Smarter still: in English, 'e' is the most common letter, so counting letters often reveals the key at once. Spotting patterns in data is exactly what AI is good at, which is why modern encryption hides all patterns.",
      question: "Why is the Caesar cipher NOT safe today?",
      options: ["Computers can't do % 26", "Letters can't be turned into numbers", "There are only 25 keys, so a computer can try them all"],
      answer: 2,
      why: "Trying every key (a brute-force attack) takes a computer almost no time. Real encryption has more keys than there are atoms in the universe.",
    },
  },
  {
    kind: "code",
    title: "Binary Beacons",
    tag: "Twist",
    python: true,
    py2: true,
    py2Tags: ["string", "algo"],
    mission:
      "Each beacon sends a number. Written in binary, its bits are Nano's route: 1 = step forward, 0 = turn right. Convert each number to binary yourself (keep dividing by 2: the remainders are the bits, last bit first), print the bits, then follow them.",
    learn: "To turn a number into binary, repeat: the bit is n % 2, then n = n // 2. The bits come out from right to left, so add each new bit to the FRONT of the text.",
    ...maps(BEACONS.map((ns) => ({ moves: beaconMoves(ns), vars: { beacons: ns }, out: ns.map((n) => bin(n)) }))),
    palette: ["F", "R", "rep", "while", "ifelse"],
    par: 11,
    solution:
      'for n in beacons:\n    b = ""\n    while n > 0:\n        b = str(n % 2) + b\n        n = n // 2\n    print(b)\n    for bit in b:\n        if bit == "1":\n            forward()\n        else:\n            right()',
    mustFail: [
      'for n in beacons:\n    b = ""\n    while n > 0:\n        b = b + str(n % 2)\n        n = n // 2\n    print(b)\n    for bit in b:\n        if bit == "1":\n            forward()\n        else:\n            right()',
    ],
    hints: [
      "Try 6 by hand: 6 % 2 = 0, 6 // 2 = 3; 3 % 2 = 1, 3 // 2 = 1; 1 % 2 = 1, 1 // 2 = 0. Read the remainders backwards: 110.",
      "Start with b = \"\", then while n > 0: put str(n % 2) in FRONT of b and do n = n // 2. Then print(b).",
      "b = str(n % 2) + b  and  n = n // 2  inside the while. Then for bit in b: if bit == \"1\": forward() else: right().",
    ],
    ai: {
      title: "Everything is bits",
      body:
        "Photos, songs, this game and every AI model are stored as bits. A large AI model has billions of numbers, each stored in 16 or 32 bits. Making AI smaller often means storing each number in fewer bits.",
      question: "What is 13 in binary?",
      options: ["1101", "1011", "1110"],
      answer: 0,
      why: "13 = 8 + 4 + 1, so the 8, 4 and 1 bits are on and the 2 bit is off: 1101.",
    },
  },
  {
    kind: "code",
    title: "Place Value Panic",
    tag: "Debug",
    python: true,
    py2: true,
    py2Tags: ["string", "algo"],
    mission:
      "Each leg of the road is sent as a 4-bit binary code. The decoder should turn each code into a number, print it, walk that many steps, then turn the way the signpost says. Nano keeps getting lost. Find the two bugs!",
    learn: "Reading binary left to right: double what you have so far, then add the new bit (n = n * 2 + bit). Leading zeros don't change the value: 0101 is 5.",
    ...maps(PANIC.map((p) => ({ moves: p.moves, corners: "signs", vars: { codes: p.legs.map((n) => bin(n, 4)) }, out: p.legs.map(String) }))),
    palette: ["F", "L", "R", "rep", "ifelse"],
    par: 11,
    starter:
      'for code in codes:\n    n = 0\n    for bit in code:\n        n = n + int(bit) * 2\n    print(n)\n    for i in range(n - 1):\n        forward()\n    if sign() == "left":\n        left()\n    else:\n        right()',
    solution:
      'for code in codes:\n    n = 0\n    for bit in code:\n        n = n * 2 + int(bit)\n    print(n)\n    for i in range(n):\n        forward()\n    if sign() == "left":\n        left()\n    else:\n        right()',
    mustFail: [
      'for code in codes:\n    n = 0\n    for bit in code:\n        n = n * 2 + int(bit)\n    print(n)\n    for i in range(n - 1):\n        forward()\n    if sign() == "left":\n        left()\n    else:\n        right()',
      'for code in codes:\n    n = 0\n    for bit in code:\n        n = n + int(bit)\n    print(n)\n    for i in range(n):\n        forward()\n    if sign() == "left":\n        left()\n    else:\n        right()',
    ],
    hints: [
      "Check the printed numbers against the map: 0101 should print 5. What does the code print instead?",
      "Work through 0101 with the place-value rule: 0, then 0*2+1 = 1, then 1*2+0 = 2, then 2*2+1 = 5. And how many steps does range(n - 1) walk?",
      "Change line 4 to  n = n * 2 + int(bit)  and line 6 to  for i in range(n):",
    ],
    ai: {
      title: "Small bugs, big errors",
      body:
        "One wrong place value turned 5 into 4. In 1999 a space probe was lost because one team used metric units and another used imperial. Data must be decoded exactly the way it was encoded, by people and by AI systems.",
      question: "What is the value of the binary code 0110?",
      options: ["2", "3", "6"],
      answer: 2,
      why: "Place values 8, 4, 2, 1: the 4 and 2 bits are on, so 4 + 2 = 6.",
    },
  },
  {
    kind: "code",
    title: "Citadel Gate",
    tag: "Boss",
    python: true,
    py2: true,
    py2Tags: ["string", "list", "logic", "algo"],
    mission:
      "Boss! The secret message msg is a list of items. Each item is a Caesar-encrypted command (go, left, right or dig) followed by ONE check digit. Some items were corrupted on the way. Decrypt each item and add up its letter positions (a = 0 ... z = 25); the item is genuine only if that total % 10 equals the check digit. Keep the genuine words, print them joined by spaces, then drive them (dig = mine).",
    learn: "A check digit is a tiny bit of extra data that lets the receiver spot errors. Barcodes, ID numbers and bank cards all use one. Security means checking data before you trust it.",
    heights: gate(GATES[0]).heights,
    objects: gate(GATES[0]).objects,
    out: gate(GATES[0]).out,
    vars: gate(GATES[0]).vars,
    tests: [gate(GATES[1]), gate(GATES[2])],
    palette: ["F", "L", "R", "M", "rep", "ifelse"],
    par: 22,
    solution: `${DECODE_GATE}\n    if total % 10 == check:\n        words.append(plain)\n${DRIVE_GATE}`,
    mustFail: [
      `${DECODE_GATE}\n    words.append(plain)\n${DRIVE_GATE}`,
      `${DECODE_GATE}\n    if plain in ["go", "left", "right", "dig"]:\n        words.append(plain)\n${DRIVE_GATE}`,
    ],
    hints: [
      "Split each item: code = item[:-1] (all but the last character) and check = int(item[-1]) (the last one). Then decrypt code letter by letter, like in Caesar's Road.",
      "While decrypting, keep p = (ord(ch) - 97 - key) % 26 for each letter and add it to a total. Only words.append(plain) when total % 10 == check.",
      "After the loop: print(\" \".join(words)), then for w in words: go = forward(), left = left(), right = right(), dig = mine().",
    ],
    ai: {
      title: "Trust, but verify",
      body:
        "Data that controls a machine must be checked: a corrupted command could crash a robot or a car. AI systems face the same danger from 'poisoned' training data, where someone sneaks in wrong examples. Checking where data comes from and whether it is intact is a core job of AI security.",
      question: "An item decrypts to \"left\" but its check digit is wrong. What should Nano do?",
      options: ["Turn left anyway, the word looks fine", "Skip it: the item may have been changed", "Stop the whole program"],
      answer: 1,
      why: "A real word with a wrong check digit means something changed on the way. Trusting it could send Nano off a cliff, so the safe choice is to drop it.",
    },
  },
];
