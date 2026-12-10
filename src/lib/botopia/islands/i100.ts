// Island 100 "Checksum Creek" (G10, island 7 of 11: Code Craft 1: Tracing, Sorting, Codes and Objects).
// Topic: Error detection (parity bits and checksums) and how long a transfer takes
// Strands: NET, REP, SEC, DBG. Theme: harbor. Full brief: docs/botopia-islands.json ("100").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a function adds an even-parity bit to '1011001'. Predict the 8-bit result for 3 inputs.
//   2. Practice (py2, write-program): For a list of received 8-bit strings, print the index of every byte whose parity is wrong.
//   3. Twist (py2, write-program): sum of ord(c) % 256 for each packet; compare with the attached value and print OK or CORRUPT.
//   4. Debug (py2, fix-bug): Two bugs: it compares the int checksum to the string field, and range(1, len) skips packet 0 (a map corrupts packet 0).
//   5. Boss (py2, mini-project): Packets (seq, data, checksum): discard corrupt ones, print resends, rebuild the good ones in order, and print transfer time = bits // bandwidth. Nano follows the delivered route.
// Notes: the Tutorial is a trace table (py2 view), so the child predicts the 8-bit result for 3 inputs with
// row 0 ('1011001') worked as the example. In every py2 level the packets carry Nano's route, so a receiver
// that trusts a corrupted packet sends Nano the wrong way. A corrupted packet is a real one-bit flip of a
// letter (for example "go" -> "gn"), and its good copy (the resend) arrives later in the stream.
import type { LevelDef, Pal, PyData } from "../levels.ts";
import { trails, type TrailSpec } from "./trail.ts";

const DIRS = "NESW";

/** Road moves ("E2 S3") from route words (go = one step, left / right = turn), starting east. */
function movesOf(words: string[], start = "E"): string {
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
const ones = (s: string) => [...s].filter((c) => c === "1").length;
const sum256 = (s: string) => [...s].reduce((t, c) => t + c.charCodeAt(0), 0) % 256;
/** flip the lowest bit of character i: one bit of noise on the wire ("go" -> "gn", "left" -> "meft") */
const flip = (s: string, i: number) => s.slice(0, i) + String.fromCharCode(s.charCodeAt(i) ^ 1) + s.slice(i + 1);

// ---------------------------------------------------------------- shared receiver code

const MOVE = 'def move(word):\n    if word == "go":\n        forward()\n    elif word == "left":\n        left()\n    else:\n        right()';
const CHECKSUM = "def checksum(text):\n    total = 0\n    for c in text:\n        total = total + ord(c)\n    return total % 256";

// ---------------------------------------------------------------- 2. Practice: parity on the dock

const DOCKS: Array<{ dir: string; bytes: string[] }> = [
  { dir: "E", bytes: ["10110010", "11100001", "01100001", "00000011", "11111111", "10000000", "01010101"] },
  { dir: "S", bytes: ["00000000", "10000001", "11000001", "01111110", "00010000", "11011011"] },
  { dir: "N", bytes: ["01000000", "01000010", "01001111", "11000011", "10100100", "11110000"] },
];
const dock = (d: (typeof DOCKS)[number]): TrailSpec => ({
  moves: `${d.dir}${d.bytes.filter((b) => ones(b) % 2 === 0).length}`,
  vars: { received: d.bytes },
  out: d.bytes.flatMap((b, i) => (ones(b) % 2 === 1 ? [String(i)] : [])),
});
const PARITY_LOOP = (test: string, show = "i") =>
  `for i in range(len(received)):\n    if ${test}:\n        print(${show})\n    else:\n        forward()`;

// ---------------------------------------------------------------- 3. Twist: checksums on the channel

/** a route, and the word positions that arrive corrupted first (their good copy follows at once) */
interface Stream {
  route: string;
  bad: Array<[word: number, char: number]>;
}
/** the packets that arrive: [data, checksum], with a corrupted copy just before each resent word */
function stream(s: Stream): Array<[string, number]> {
  const out: Array<[string, number]> = [];
  s.route.split(" ").forEach((w, i) => {
    const hit = s.bad.find((b) => b[0] === i);
    if (hit) out.push([flip(w, hit[1]), sum256(w)]);
    out.push([w, sum256(w)]);
  });
  return out;
}
const CHANNELS: Stream[] = [
  { route: "go go go right go go left go go go left go go", bad: [[1, 1], [5, 0]] },
  { route: "go go left go go go right go go right go go go", bad: [[0, 0], [3, 1]] },
  { route: "go right go go go go left go go left go go go", bad: [[6, 3], [9, 0]] },
];
const channel = (s: Stream): TrailSpec => {
  const ps = stream(s);
  return {
    moves: movesOf(s.route.split(" ")),
    vars: { packets: ps },
    out: ps.map(([d, c]) => (sum256(d) === c ? "OK" : "CORRUPT")),
  };
};
const TWIST_LOOP = (test: string, obeyAll = false) =>
  `for p in packets:\n    if ${test}:\n        print("OK")\n${obeyAll ? "" : "        move(p[0])\n"}    else:\n        print("CORRUPT")${obeyAll ? "\n    move(p[0])" : ""}`;

// ---------------------------------------------------------------- 4. Debug: the stormy receiver

const STORMS: Stream[] = [
  { route: "go go go go left go go right go go go", bad: [[0, 1], [4, 0]] },
  { route: "go go right go go go left go go go go", bad: [[6, 0], [8, 0]] },
  { route: "go left go go right go go go right go go", bad: [[0, 0], [9, 1]] },
];
const storm = (s: Stream): TrailSpec => {
  const ps = stream(s);
  return {
    moves: movesOf(s.route.split(" ")),
    // the checksum arrives as text, the way a field is read off the wire
    vars: { packets: ps.map(([d, c]) => ({ data: d, check: String(c) })) },
    out: ps.flatMap(([d, c], i) => (sum256(d) === c ? [] : [`resend ${i}`])),
  };
};
const DEBUG_LOOP = (range: string, check: string) =>
  `for i in ${range}:\n    p = packets[i]\n    if checksum(p["data"]) == ${check}:\n        move(p["data"])\n    else:\n        print("resend", i)`;

// ---------------------------------------------------------------- 5. Boss: the full receiver

interface Delivery {
  /** the route, cut into chunks; chunk k gets sequence number k + 1 */
  chunks: string[];
  /** arrival order as sequence numbers; a negative number is a corrupted copy of that chunk */
  arrive: number[];
  /** which character of a corrupted chunk is hit, by sequence number */
  hit: Record<number, number>;
  bandwidth: number;
}
const DELIVERIES: Delivery[] = [
  { chunks: ["go go go", "right go go", "left go go go go", "left go go", "right go go"], arrive: [3, 1, -5, 2, 4, 5], hit: { 5: 7 }, bandwidth: 16 },
  { chunks: ["go left go go", "go right go go", "go go right go", "go go"], arrive: [2, -3, 4, -1, 3, 1], hit: { 3: 4, 1: 3 }, bandwidth: 24 },
  { chunks: ["go go right", "go go go left", "go go go", "left go go go"], arrive: [4, -2, 3, 1, 2], hit: { 2: 0 }, bandwidth: 32 },
];
const delivery = (dl: Delivery): TrailSpec => {
  const packets: PyData[] = dl.arrive.map((n) => {
    const seq = Math.abs(n);
    const good = dl.chunks[seq - 1];
    return [seq, n < 0 ? flip(good, dl.hit[seq]) : good, sum256(good)];
  });
  const bits = packets.reduce((t: number, p) => t + String((p as PyData[])[1]).length * 8, 0);
  return {
    moves: movesOf(dl.chunks.join(" ").split(" ")),
    vars: { packets, bandwidth: dl.bandwidth },
    out: [...dl.arrive.filter((n) => n < 0).map((n) => `resend ${-n}`), String(Math.floor(bits / dl.bandwidth))],
  };
};
const BOSS = (opts: { trust?: boolean; goodBits?: boolean; arrival?: boolean } = {}) =>
  `${MOVE}\n\n${CHECKSUM}\n\ngood = {}\nbits = 0\nfor seq, data, check in packets:\n` +
  (opts.goodBits ? "" : "    bits = bits + len(data) * 8\n") +
  (opts.trust
    ? "    good[seq] = data\n"
    : `    if checksum(data) == check:\n        good[seq] = data\n${opts.goodBits ? "        bits = bits + len(data) * 8\n" : ""}    else:\n        print("resend", seq)\n`) +
  `for seq in ${opts.arrival ? "good" : "sorted(good)"}:\n    for w in good[seq].split():\n        move(w)\nprint(bits // bandwidth)`;

const PAL: Pal[] = ["F", "L", "R", "rep", "ifelse", "fn"];

export const ISLAND_100: LevelDef[] = [
  {
    kind: "predict",
    title: "Even Bits",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "Before a byte leaves the harbor, the sender adds one extra bit so that the number of 1s is always even. Trace the program and fill in the empty rows: one row for each 7-bit input, in order. Row 0 is done for you.",
    learn: "An even-parity bit is 1 when the data has an odd number of 1s, and 0 when it is already even, so every byte that is sent has an even number of 1s.",
    view: "py2",
    program:
      'def add_parity(data):\n    ones = data.count("1")\n    return data + str(ones % 2)\n\nfor data in ["1011001", "1110000", "0000001", "1111111"]:\n    sent = add_parity(data)\n    print(data.count("1"), sent, sent.count("1"))',
    ask: "table",
    table: { cols: ["1s in data", "sent", "1s in sent"], fill: [1, 2, 3] },
    heights: ["1111111"],
    objects: ["E.....F"],
    hints: [
      "Count the 1s in each 7-bit input first. Row 0 shows it: 1011001 has four of them.",
      "ones % 2 is 1 when the count is odd and 0 when it is even. That digit is glued onto the END of the word.",
      "Example: 1000000 has 1 one (odd), so its parity bit is 1 and it is sent as 10000001, which has 2 ones. Do the same for each empty row.",
    ],
    ai: {
      title: "Star networks",
      body:
        "Most homes and schools wire devices in a star: every laptop, phone and printer talks to one central switch or Wi-Fi router. Data from one device goes to the centre, and the centre passes it on.",
      question: "In a star network, the cable to one laptop breaks. What happens?",
      options: ["Every device goes offline", "Only that laptop is cut off", "The router stops working"],
      answer: 1,
      why: "Each device has its own link to the centre, so one broken cable only cuts off one device. If the central switch fails, though, everyone is cut off.",
    },
  },
  {
    kind: "code",
    title: "Bad Byte Dock",
    tag: "Practice",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["string", "list", "logic"],
    mission:
      "Bytes arrive at the dock in the list received. Every good byte has an even number of 1s and lays one plank, so Nano steps forward. A byte with an odd number of 1s was damaged on the way: print its index instead. Nano must finish on the flag.",
    learn: "To check even parity, count the 1s in the received byte: an odd count means at least one bit flipped on the way, so the receiver knows the byte is damaged.",
    ...trails(dock(DOCKS[0]), dock(DOCKS[1]), dock(DOCKS[2])),
    palette: PAL,
    par: 5,
    starter: "for i in range(len(received)):\n    # odd number of 1s: print(i)\n    # even number of 1s: forward()\n    forward()",
    solution: PARITY_LOOP('received[i].count("1") % 2 == 1'),
    mustFail: [
      PARITY_LOOP('received[i].count("1") % 2 == 0'),
      PARITY_LOOP('received[i][7] == "1"'),
      PARITY_LOOP('received[i].count("1") % 2 == 1', "received[i]"),
    ],
    hints: [
      "Look at one byte at a time with received[i], and count its 1s.",
      'received[i].count("1") counts the 1s. If that count % 2 is 1, the byte is damaged.',
      'Inside the loop:  if received[i].count("1") % 2 == 1:  print(i)  else:  forward()',
    ],
    ai: {
      title: "Bus networks",
      body:
        "Early office networks used a bus: one long shared cable with every computer clipped onto it. Only one computer could send at a time, and if two sent at once their signals collided and both had to try again.",
      question: "Why does a bus network slow down when many computers are busy?",
      options: ["They all share one cable, so they must wait and their messages collide", "Long cables make bits flip into letters", "Each computer needs its own router"],
      answer: 0,
      why: "On a shared cable only one message fits at a time. More busy computers mean more waiting and more collisions, so everyone gets slower.",
    },
  },
  {
    kind: "code",
    title: "Checksum Channel",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["string", "param", "algo"],
    mission:
      "Now the packets carry Nano's route: each packet is [word, checksum]. The sender's checksum is the sum of ord(c) for every letter, % 256. Finish checksum(text). For each packet print OK and move with the word if the checksum matches, or print CORRUPT and ignore it. A good copy of every broken packet arrives next.",
    learn: "A checksum is one number computed from all the data. The receiver computes it again: if the two numbers differ, the data changed on the way, so it is thrown away.",
    ...trails(channel(CHANNELS[0]), channel(CHANNELS[1]), channel(CHANNELS[2])),
    palette: PAL,
    par: 18,
    starter: `${MOVE}\n\ndef checksum(text):\n    # add up ord(c) for every letter c, then % 256\n    return 0\n\nfor p in packets:\n    # print OK and move(p[0]) when the checksum matches p[1]\n    # otherwise print CORRUPT\n    move(p[0])`,
    solution: `${MOVE}\n\n${CHECKSUM}\n\n${TWIST_LOOP("checksum(p[0]) == p[1]")}`,
    mustFail: [
      `${MOVE}\n\ndef checksum(text):\n    total = 0\n    for c in text:\n        total = total + ord(c)\n    return total\n\n${TWIST_LOOP("checksum(p[0]) == p[1]")}`,
      `${MOVE}\n\n${CHECKSUM}\n\n${TWIST_LOOP("checksum(p[0]) == p[1]", true)}`,
      `${MOVE}\n\nfor p in packets:\n    print("OK")\n    move(p[0])`,
    ],
    hints: [
      "ord(\"g\") is 103 and ord(\"o\") is 111, so the checksum of \"go\" is (103 + 111) % 256 = 214.",
      "In checksum(text): start total = 0, add ord(c) for each c in text, and return total % 256. Then compare checksum(p[0]) with p[1].",
      "for p in packets:  if checksum(p[0]) == p[1]:  print(\"OK\") and move(p[0])  else:  print(\"CORRUPT\"). Only good packets may move Nano.",
    ],
    ai: {
      title: "Mesh networks",
      body:
        "In a mesh, devices link to several neighbours, so data has many possible paths. The core of the internet is meshed like this, and many smart-home gadgets form small meshes where each one passes messages along.",
      question: "One link in a mesh network breaks. Why do messages still get through?",
      options: ["The data waits until the link is fixed", "Other paths go around the broken link", "Meshes never have broken links"],
      answer: 1,
      why: "Mesh devices have more than one neighbour, so traffic is sent another way. The price is more links to build and more work choosing routes.",
    },
  },
  {
    kind: "code",
    title: "Stormy Receiver",
    tag: "Debug",
    theme: "harbor",
    night: true,
    python: true,
    py2: true,
    py2Tags: ["dict", "string", "algo"],
    mission:
      "A storm is flipping bits! Each packet is a dictionary like {\"data\": \"go\", \"check\": \"214\"}, and the checksum field arrives as TEXT. The receiver should ask for a resend of every broken packet and move with every good one, but right now it asks for nearly every packet again. Find the two bugs.",
    learn: "214 == \"214\" is False in Python: a number never equals text, so convert a text field with int() before comparing. And range(1, n) starts at 1, which silently skips item 0.",
    ...trails(storm(STORMS[0]), storm(STORMS[1]), storm(STORMS[2])),
    palette: PAL,
    par: 18,
    starter: `${MOVE}\n\n${CHECKSUM}\n\n${DEBUG_LOOP("range(1, len(packets))", 'p["check"]')}`,
    solution: `${MOVE}\n\n${CHECKSUM}\n\n${DEBUG_LOOP("range(len(packets))", 'int(p["check"])')}`,
    mustFail: [
      `${MOVE}\n\n${CHECKSUM}\n\n${DEBUG_LOOP("range(1, len(packets))", 'int(p["check"])')}`,
      `${MOVE}\n\n${CHECKSUM}\n\n${DEBUG_LOOP("range(len(packets))", 'p["check"]')}`,
    ],
    hints: [
      "Every packet asks for a resend, even good ones. Print checksum(p[\"data\"]) and p[\"check\"] side by side: do they look the same but act differently?",
      "p[\"check\"] is text, and checksum( ) gives a number. After you fix that, look at map 1: is packet 0 ever checked?",
      "Compare with  int(p[\"check\"])  and loop with  for i in range(len(packets)):  so packet 0 is checked too.",
    ],
    ai: {
      title: "Who sees smart-home data?",
      body:
        "The internet of things means everyday objects online: doorbells, speakers, watches, even fridges. Their readings usually travel to the maker's servers, where the company, its partners and sometimes the police may be able to see them.",
      question: "Your family gets a smart doorbell with a camera. What matters most to you?",
      options: ["Where the videos are stored and who can watch them", "That it works with no setup", "Neighbours walking past are filmed too"],
      answer: -1,
      whyEach: [
        "Good question to ask: the privacy policy says where videos go, how long they are kept and who can ask for them.",
        "Easy setup is nice, but default settings often share more data than you need. A few minutes in the settings is worth it.",
        "A fair point: cameras can record people who never agreed to it, so many places have rules about pointing them at the street.",
      ],
      why: "Smart devices are useful, but their data goes somewhere. Knowing where, and choosing the settings, is part of using them well.",
    },
  },
  {
    kind: "code",
    title: "Harbor Master",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["tuple", "dict", "list", "algo"],
    mission:
      "Boss! Packets arrive out of order as [seq, data, checksum], and data is a chunk of the route like \"go go left\". For each corrupt packet print resend and its seq (like resend 5), in arrival order. Keep the good chunks, rebuild them in seq order and drive the route. Last, print the transfer time in seconds: every character of data in every packet that arrived (even broken ones) is 8 bits, bandwidth is bits per second, and time = bits // bandwidth.",
    learn: "A real receiver checks every packet, asks again for broken ones and puts the good ones back in sequence order. Resends cost time, because the broken packets were sent too: time = bits // bandwidth.",
    ...trails(delivery(DELIVERIES[0]), delivery(DELIVERIES[1]), delivery(DELIVERIES[2])),
    palette: PAL,
    par: 24,
    starter: `${MOVE}\n\n${CHECKSUM}\n\n# 1. check each packet: keep good ones in a dictionary good[seq] = data, print resends\n# 2. count the bits of EVERY packet that arrived (8 per character)\n# 3. drive the good chunks in seq order, then print the transfer time\n`,
    solution: BOSS(),
    mustFail: [BOSS({ arrival: true }), BOSS({ goodBits: true }), BOSS({ trust: true })],
    hints: [
      "Unpack each packet with  for seq, data, check in packets:  and add len(data) * 8 to bits for EVERY packet, before you check it.",
      "If checksum(data) == check, store good[seq] = data; otherwise print(\"resend\", seq). The dictionary remembers each chunk by its sequence number.",
      "Rebuild with  for seq in sorted(good):  then  for w in good[seq].split(): move(w).  Finish with  print(bits // bandwidth).",
    ],
    ai: {
      title: "Things that attack",
      body:
        "In 2016 the Mirai malware took over hundreds of thousands of cameras and routers that still used their factory passwords. Together they flooded a big internet company with traffic, and many famous websites went down for hours.",
      question: "What is the best first step when you set up a new smart camera?",
      options: ["Change the default password and turn on updates", "Put it on the highest shelf", "Give it a funny name"],
      answer: 0,
      why: "Mirai simply tried well-known factory passwords. A strong unique password and regular updates close the door it walked through.",
    },
  },
];
