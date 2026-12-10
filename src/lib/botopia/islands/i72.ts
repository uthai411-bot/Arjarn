// Island 72 "Countdown Cove" (G7, island 7 of 11: Python World 1: Real Python, Variables and Logic).
// Topic: while loops with counters and accumulators; testing with normal, boundary and invalid data
// Strands: PRG, NET, DBG. Theme: harbor. Full brief: docs/botopia-islands.json ("72").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 72.
//   1. Tutorial (NEW_KIND:predict, predict-output): Count mode: ttl = 5; while ttl > 0: print('hop', ttl); ttl = ttl - 1. Predict how many lines print. The learn card names the three test kinds: normal, boundary, invalid.
//   2. Practice (py2, fill-gap): Nano walks the dock counting router tiles until at_flag(). Fill the start, condition and increment, then print 'hops: N' (2 maps).
//   3. Twist (py2, write-program): Each router tile has a delay number(). Add delays and reduce ttl each hop (ttl is an input). Print 'DELIVERED in X ms' or 'DROPPED at hop N'.
//   4. Debug (py2, fix-bug): Two bugs: a missing ttl = ttl - 1 triggers the step-limit clue; then while hops <= routers prints one hop too many.
//   5. Boss (py2, write-program): Write deliver(ttl, routers) returning 'DELIVERED', 'DROPPED' or 'INVALID' (ttl < 0). 4 hidden maps (normal, boundary ttl == routers, zero, invalid) show the failing input.
//
// Notes on how the briefs were built:
// - The one TTL rule used on the whole island (it is the real IP rule): every router takes 1 off ttl, and the
//   router that makes ttl 0 drops the packet. So a packet needs MORE ttl than routers; ttl == routers is the
//   boundary case and is DROPPED at the last hop.
// - Tutorial: predict "count" counts Nano's moves, so the loop also does forward(): one hop = one printed line.
// - Practice: the fill gaps are written as None (real Python that runs, prints "hops: None" and loses).
// - Twist: a py2 run only wins if Nano ends on the flag, so Nano walks the whole dock and reports at the
//   harbor office; the ttl > 0 test stops the packet (not Nano) at the router that drops it.
// - Debug: the missing ttl = ttl - 1 sits in a second loop round a ring of routers (a routing loop), so Nano
//   circles until the step limit; the first loop's while hops <= routers prints one hop too many.
// - Boss: Nano counts the router tiles itself (like the Practice), then calls deliver(ttl, hops). Every map
//   prints its input with the answer, so each of the 4 maps has its own printed line.
import type { LevelDef, MapSpec } from "../levels.ts";
import { grid, trails } from "./trail.ts";

/** Debug map: a straight dock of `routers` tiles, then a ring of w x h routers (a routing loop). Nano follows
 *  the packet clockwise round the ring until ttl is 0; the flag is where that happens. */
function ringMap(routers: number, w: number, h: number, ttl: number): MapSpec {
  const W = routers + w;
  const rows = Array.from({ length: h }, () => Array<string>(W).fill("#"));
  for (let x = 0; x < routers; x++) rows[0][x] = ".";
  const ring: Array<[number, number]> = [];
  for (let x = routers + 1; x < W; x++) ring.push([x, 0]);
  for (let y = 1; y < h; y++) ring.push([W - 1, y]);
  for (let x = W - 2; x >= routers; x--) ring.push([x, h - 1]);
  for (let y = h - 2; y >= 0; y--) ring.push([routers, y]);
  for (const [x, y] of ring) rows[y][x] = ".";
  rows[0][0] = "S";
  const left = ttl - routers;
  if (left < 2 || left >= ring.length) throw new Error("ringMap: the packet must stop inside the first lap");
  const [fx, fy] = ring[left - 1];
  rows[fy][fx] = "F";
  const out: string[] = [];
  for (let i = 1; i <= routers; i++) out.push(`hop ${i} ttl ${ttl - i}`);
  out.push("DROPPED: ttl is 0");
  return grid(
    rows.map((r) => r.join("")),
    "E",
    { vars: { ttl, routers }, out },
  );
}

const DEBUG_FIXED =
  'hops = 0\nwhile hops < routers:\n    forward()\n    hops = hops + 1\n    ttl = ttl - 1\n    print("hop", hops, "ttl", ttl)\nwhile ttl > 0:\n    if not path_ahead():\n        right()\n    forward()\n    ttl = ttl - 1\nprint("DROPPED: ttl is 0")';

/** Boss: deliver() is the same in every program below; only the wrong versions change. */
const WALK = '\nhops = 0\nwhile not at_flag():\n    forward()\n    if number() > 0:\n        hops = hops + 1\nprint("ttl", ttl, "routers", hops, deliver(ttl, hops))';
const DELIVER =
  'def deliver(ttl, routers):\n    if ttl < 0:\n        return "INVALID"\n    while routers > 0:\n        ttl = ttl - 1\n        if ttl <= 0:\n            return "DROPPED"\n        routers = routers - 1\n    return "DELIVERED"\n';

export const ISLAND_72: LevelDef[] = [
  {
    kind: "predict",
    title: "Countdown Hops",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "Welcome to Countdown Cove! Every message on the internet travels in small packets, and each packet carries a number called ttl (time to live). Read the loop: Nano hops once and prints one line each time round. Before you press Run, predict how many lines it prints.",
    learn:
      "A while loop repeats while its condition is True, so something inside must change (here ttl goes down by 1) or it never stops. Test a loop with three kinds of input: normal (ttl = 5), boundary, right at the edge (ttl = 1 or 0), and invalid, which should never happen (ttl = -1).",
    view: "py2",
    program: 'ttl = 5\nwhile ttl > 0:\n    forward()\n    print("hop", ttl)\n    ttl = ttl - 1',
    ask: "count",
    metric: "moves",
    question: "Nano hops once for every line it prints. How many lines will this program print?",
    heights: ["11111111"],
    objects: ["E......F"],
    hints: [
      "Write ttl on paper and change it each time the loop goes round.",
      "The loop runs with ttl = 5, then 4, then 3... When ttl becomes 0, is ttl > 0 still True?",
      "It prints hop 5, hop 4, hop 3, hop 2 and hop 1. Then ttl is 0 and the loop stops. Count those lines.",
    ],
    ai: {
      title: "Time to live",
      body:
        "Every packet sent over the internet has a TTL number in its header. Each router it passes takes 1 off. When the TTL reaches 0, the router drops the packet. This stops lost packets from wandering round the network forever.",
      question: "What stops a lost packet from travelling round the internet forever?",
      options: ["Its TTL goes down at every router until it is dropped", "The packet gets tired and slows down", "Your computer calls it back"],
      answer: 0,
      why: "The TTL is a countdown, just like your while loop. Each router subtracts 1, and at 0 the packet is thrown away.",
    },
  },
  {
    kind: "code",
    title: "Router Roll Call",
    tag: "Practice",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["var", "logic", "print"],
    mission:
      "The harbor's network cable runs along the dock. Tiles with a number on them are routers. Nano walks to the flag and counts the routers it passes. Three gaps in the code say None: fill in the counter's start, the loop condition, and the line that adds one router. Then it prints hops: and the count.",
    learn:
      "A counter needs three parts: a start value before the loop (hops = 0), a condition that stops the loop, and a line inside the loop that adds 1 (hops = hops + 1).",
    ...trails(
      { moves: "E7", marks: { 2: "4", 3: "2", 5: "7" }, out: ["hops: 3"] },
      { moves: "E9", marks: { 1: "3", 4: "1", 6: "5", 7: "2", 8: "6" }, out: ["hops: 5"] },
    ),
    palette: ["F", "while", "if"],
    par: 6,
    starter:
      'hops = None              # gap 1: what does a counter start at?\nwhile None:              # gap 2: keep walking until Nano is at the flag\n    forward()\n    if number() > 0:\n        hops = None      # gap 3: one more router\nprint("hops:", hops)',
    solution: 'hops = 0\nwhile not at_flag():\n    forward()\n    if number() > 0:\n        hops = hops + 1\nprint("hops:", hops)',
    mustFail: [
      'hops = 1\nwhile not at_flag():\n    forward()\n    if number() > 0:\n        hops = hops + 1\nprint("hops:", hops)',
      'hops = 0\nwhile not at_flag():\n    forward()\n    if number() > 0:\n        hops = hops + number()\nprint("hops:", hops)',
    ],
    hints: [
      "Before Nano has passed any router, how many has it counted? That is gap 1.",
      "The loop should keep going while Nano is NOT at the flag: use not and at_flag(). Gap 3 makes hops one bigger.",
      "Gap 1: hops = 0. Gap 2: while not at_flag():  Gap 3: hops = hops + 1 (add 1, not the number on the tile).",
    ],
    ai: {
      title: "LAN and WAN",
      body:
        "A LAN (local area network) links devices in one place, like your home or school. A WAN (wide area network) links many LANs over long distances. The internet is the biggest WAN of all. Routers are the machines that pass packets from one network to the next.",
      question: "The Wi-Fi network inside your school is an example of a...",
      options: ["LAN", "WAN", "Router"],
      answer: 0,
      why: "It covers one building, so it is a local area network. To reach a website in another country, packets leave the LAN and cross the WAN through many routers.",
    },
  },
  {
    kind: "code",
    title: "Delay Dock",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["var", "logic", "print"],
    mission:
      "Now the number on each router is its delay in milliseconds (ms). ttl is given. At each router the packet loses 1 ttl and waits that many ms, but once ttl is 0 the packet is dropped and stops. Nano walks to the harbor office at the flag and reports: DELIVERED in X ms if ttl is still above 0, or DROPPED at hop N.",
    learn:
      "An accumulator adds up values inside a loop (time = time + number()). A second condition (ttl > 0) can stop the counting early, even while the loop keeps walking.",
    ...trails(
      { moves: "E9", marks: { 2: "3", 4: "5", 5: "2", 7: "4" }, vars: { ttl: 6 }, out: ["DELIVERED in 14 ms"] },
      { moves: "S8", marks: { 1: "4", 3: "1", 5: "3", 6: "2" }, vars: { ttl: 2 }, out: ["DROPPED at hop 2"] },
      { moves: "N10", marks: { 2: "2", 3: "6", 5: "1", 7: "3", 9: "2" }, vars: { ttl: 5 }, out: ["DROPPED at hop 5"] },
    ),
    palette: ["F", "while", "if", "ifelse"],
    par: 12,
    solution:
      'time = 0\nhop = 0\nwhile not at_flag():\n    forward()\n    if number() > 0 and ttl > 0:\n        hop = hop + 1\n        ttl = ttl - 1\n        time = time + number()\nif ttl > 0:\n    print("DELIVERED in", time, "ms")\nelse:\n    print("DROPPED at hop", hop)',
    mustFail: [
      // no stop condition: the packet keeps counting hops after it was dropped
      'time = 0\nhop = 0\nwhile not at_flag():\n    forward()\n    if number() > 0:\n        hop = hop + 1\n        ttl = ttl - 1\n        time = time + number()\nif ttl > 0:\n    print("DELIVERED in", time, "ms")\nelse:\n    print("DROPPED at hop", hop)',
      // boundary mistake: ttl 0 at the last router still counts as delivered
      'time = 0\nhop = 0\nwhile not at_flag():\n    forward()\n    if number() > 0 and ttl > 0:\n        hop = hop + 1\n        ttl = ttl - 1\n        time = time + number()\nif ttl >= 0:\n    print("DELIVERED in", time, "ms")\nelse:\n    print("DROPPED at hop", hop)',
      // ignores ttl completely
      'time = 0\nwhile not at_flag():\n    forward()\n    time = time + number()\nprint("DELIVERED in", time, "ms")',
    ],
    hints: [
      "You need two boxes before the loop: time for the total delay and hop for the routers passed. Both start at 0.",
      "Inside the loop, only work on a router while the packet is alive: if number() > 0 and ttl > 0: then add 1 to hop, take 1 from ttl, add number() to time.",
      'After the loop: if ttl > 0: print("DELIVERED in", time, "ms")  else: print("DROPPED at hop", hop). The third dock has exactly as much ttl as routers: check it is dropped!',
    ],
    ai: {
      title: "IP addresses",
      body:
        "Every device on a network has an IP address, like 192.168.1.20 (an IPv4 address is four numbers from 0 to 255). A packet carries the address it is going to. Each router reads that address and picks the next hop. Every hop adds a little delay, which adds up to the time you wait.",
      question: "What does a router read to decide where to send a packet next?",
      options: ["The packet's destination IP address", "The colour of the cable", "The name of the app that sent it"],
      answer: 0,
      why: "Routers look at the destination IP address and compare it with their routing table to choose the next hop.",
    },
  },
  {
    kind: "code",
    title: "Ring Road Rescue",
    tag: "Debug",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["var", "logic"],
    mission:
      "A broken router has made a routing loop: packets go round the ring of routers forever! Nano follows a test packet along the dock, then round the ring until its ttl is 0, where it is dropped at the flag. ttl and routers are given. This program has two bugs. Run it, read the clue, and fix them one at a time.",
    learn:
      "Two classic loop bugs: forgetting to change the variable in the condition (the loop never ends), and <= instead of < (the loop runs one time too many, an off-by-one bug).",
    heights: ringMap(3, 4, 4, 10).heights,
    objects: ringMap(3, 4, 4, 10).objects,
    vars: ringMap(3, 4, 4, 10).vars,
    out: ringMap(3, 4, 4, 10).out,
    tests: [ringMap(2, 5, 3, 11), ringMap(4, 3, 4, 9)],
    palette: ["F", "R", "while", "if"],
    par: 12,
    starter:
      'hops = 0\nwhile hops <= routers:\n    forward()\n    hops = hops + 1\n    ttl = ttl - 1\n    print("hop", hops, "ttl", ttl)\nwhile ttl > 0:\n    if not path_ahead():\n        right()\n    forward()\nprint("DROPPED: ttl is 0")',
    solution: DEBUG_FIXED,
    mustFail: [
      // only the endless loop fixed: still one hop too many
      DEBUG_FIXED.replace("hops < routers", "hops <= routers"),
      // only the off-by-one fixed: the ring loop never ends
      DEBUG_FIXED.replace("    forward()\n    ttl = ttl - 1\nprint", "    forward()\nprint"),
    ],
    hints: [
      "The first clue says the loop never ended. Look at the second while loop: which variable does its condition check? Does anything inside change it?",
      "Add ttl = ttl - 1 inside the ring loop, after forward(). Then run again and count the hop lines: are there more than routers?",
      "The two fixes: put  ttl = ttl - 1  as the last line inside the second loop, and change the first loop to  while hops < routers:",
    ],
    ai: {
      title: "Traceroute",
      body:
        "Network engineers use a tool called traceroute to see the routers between two computers. It sends packets with TTL 1, then 2, then 3, and so on. The router that drops each packet sends back a message saying where it is, so the tool learns the path one hop at a time.",
      question: "How does traceroute find out which routers are on the path?",
      options: ["It sends packets with bigger and bigger TTLs and reads who drops them", "It asks every router on the internet", "It guesses from the IP address"],
      answer: 0,
      why: "A packet with TTL 1 is dropped by the first router, TTL 2 by the second, and so on. Each one reports back, which reveals the path.",
    },
  },
  {
    kind: "code",
    title: "Harbor Master Tests",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["param", "logic", "var"],
    mission:
      'Boss! Write a function deliver(ttl, routers) that returns "INVALID" if ttl is below 0, "DROPPED" if the ttl runs out on the way (each router takes 1 off, and a router that leaves ttl at 0 or below drops it), and "DELIVERED" otherwise. Nano walks the dock and counts the router tiles, then prints ttl, routers and the answer. Four hidden docks test it: normal, boundary (ttl == routers), zero ttl and invalid.',
    learn:
      "Good tests cover normal input, boundary input right at the edge (ttl == routers, ttl = 0) and invalid input (ttl < 0). Most bugs hide at the boundary.",
    ...trails(
      { moves: "E7", marks: { 2: "3", 4: "5" }, vars: { ttl: 5 }, out: ["ttl 5 routers 2 DELIVERED"] },
      { moves: "E8", marks: { 1: "2", 3: "4", 5: "1", 6: "3" }, vars: { ttl: 4 }, out: ["ttl 4 routers 4 DROPPED"] },
      { moves: "S6", marks: { 2: "6", 4: "2" }, vars: { ttl: 0 }, out: ["ttl 0 routers 2 DROPPED"] },
      { moves: "N7", marks: { 1: "1", 3: "4", 5: "2" }, vars: { ttl: -1 }, out: ["ttl -1 routers 3 INVALID"] },
    ),
    palette: ["F", "while", "if", "ifelse", "fn"],
    par: 15,
    solution: DELIVER + WALK,
    mustFail: [
      // boundary bug: ttl == routers is not enough ttl
      'def deliver(ttl, routers):\n    if ttl < 0:\n        return "INVALID"\n    if ttl >= routers:\n        return "DELIVERED"\n    return "DROPPED"\n' + WALK,
      // == 0 misses a packet that starts with ttl 0 (its ttl jumps past 0 to -1)
      DELIVER.replace("ttl <= 0", "ttl == 0") + WALK,
      // no invalid check
      DELIVER.replace('    if ttl < 0:\n        return "INVALID"\n', "") + WALK,
    ],
    hints: [
      "Start with the invalid case: the first line inside deliver can be  if ttl < 0: return \"INVALID\". Then count down: while routers > 0.",
      "Each time round, take 1 off ttl. If ttl is now 0 or less, return \"DROPPED\" straight away. Otherwise take 1 off routers. If the loop ends, return \"DELIVERED\".",
      'def deliver(ttl, routers): if ttl < 0 return "INVALID"; while routers > 0: ttl = ttl - 1, if ttl <= 0: return "DROPPED", routers = routers - 1; return "DELIVERED". Then count the routers like in Router Roll Call and print("ttl", ttl, "routers", hops, deliver(ttl, hops)).',
    ],
    ai: {
      title: "Real TTL numbers",
      body:
        "Computers usually start packets with a TTL of 64 (Linux and macOS) or 128 (Windows). Most trips across the internet pass fewer than 30 routers, so a normal packet has plenty to spare. A packet stuck in a routing loop is the one that runs out.",
      question: "A packet starts with TTL 64 and passes 12 routers. What is its TTL now?",
      options: ["52", "76", "12"],
      answer: 0,
      why: "Each router takes 1 off, so 64 - 12 = 52. It is still well above 0, so the packet is delivered.",
    },
  },
];
