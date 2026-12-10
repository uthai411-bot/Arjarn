// Island 165 "Greedy Glade" (Y4, island 1 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Greedy algorithms and exchange arguments: interval scheduling, fractional knapsack and Huffman coding
// Strands: ALG, MTH. Theme: forest. Full brief: docs/botopia-islands.json ("165").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: sort activities by finish time and pick greedily. Predict the chosen list.
//   2. Practice (py2, write-program): Take items by value per weight (fractions as reduced strings); print the total value.
//   3. Twist (NEW_KIND:testlab, test-cases): Testlab break mode: find an input where 'take the largest coin first' differs from the DP reference.
//   4. Debug (py2, fix-bug): Interval scheduling sorts by start time and Huffman merges the two largest nodes. Fix both.
//   5. Boss (py2, mini-project): Build Huffman codes with heap entries (freq, order, node), 0 to the lower-order child; print the codes and total bits; Nano decodes a bit-route.
//
// Notes on how the briefs were built:
// - Practice: each item taken prints how much of it went in the bag as a reduced fraction ("acorns 2/5",
//   "honey 1"), then the total value, also reduced ("total 53/2"). Every item put in the bag is one step for
//   Nano, so the bag's contents also decide where Nano stops.
// - Twist: the DP reference lives in the claim checker (violates), so the child breaks the greedy function by
//   comparing it with the true fewest-coins answer. Both give -1 when the amount cannot be made.
// - Debug: the Huffman half only needs the total cost (the sum of all merges = total bits), so it uses a plain
//   sorted list; the bug is popping from the wrong end.
// - Boss: "0 to the lower-order child" is read as "0 to the entry that comes first in heap order", i.e. the
//   first one popped (smaller freq, ties broken by the smaller order number). The alphabet is Nano's moves
//   F (forward), L (left), R (right) and U (U-turn), so the decoded bit-route is the walk to the flag; on some
//   maps the route takes a detour down a side path for a gear. The route bits are made from the same codes by
//   huffman() below, so map data and the expected output always agree.
import type { LevelDef } from "../levels.ts";
import { trails, type TrailSpec } from "./trail.ts";

// ---------------------------------------------------------------- shared

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
/** a reduced fraction as the level prints it: "3/5", or "4" when it is whole */
function frac(top: number, bottom: number): string {
  const g = gcd(top, bottom);
  return bottom / g === 1 ? String(top / g) : `${top / g}/${bottom / g}`;
}

// ---------------------------------------------------------------- Practice: fractional knapsack

type Item = [string, number, number]; // name, value, weight
/** the expected output and Nano's walk (one step per item put in the bag) */
function bag(capacity: number, items: Item[]): TrailSpec {
  const sorted = [...items].sort((a, b) => b[1] / b[2] - a[1] / a[2]);
  let room = capacity,
    top = 0,
    bottom = 1;
  const out: string[] = [];
  for (const [name, value, weight] of sorted) {
    if (room === 0) break;
    const take = Math.min(weight, room);
    out.push(`${name} ${frac(take, weight)}`);
    top = top * weight + value * take * bottom;
    bottom *= weight;
    room -= take;
  }
  out.push(`total ${frac(top, bottom)}`);
  return { moves: `E${out.length - 1}`, vars: { capacity, items }, out };
}

const KNAP_SOLUTION =
  'import math\n\ndef frac(top, bottom):\n    g = math.gcd(top, bottom)\n    if bottom == g:\n        return str(top // g)\n    return str(top // g) + "/" + str(bottom // g)\n\nitems.sort(key=lambda it: it[1] / it[2], reverse=True)\nroom = capacity\ntop, bottom = 0, 1\nfor name, value, weight in items:\n    if room == 0:\n        break\n    take = min(weight, room)\n    print(name, frac(take, weight))\n    top = top * weight + value * take * bottom\n    bottom = bottom * weight\n    room -= take\n    forward()\nprint("total", frac(top, bottom))';

// ---------------------------------------------------------------- Debug: two wrong greedy keys

const SCHEDULE = (key: string, pops: string) =>
  `acts.sort(key=lambda a: ${key})\nfree_at = 0\nfor name, start, finish in acts:\n    if start >= free_at:\n        print(name)\n        free_at = finish\n        forward()\n\nnodes = list(freqs)\nbits = 0\nwhile len(nodes) > 1:\n    nodes.sort()\n${pops}\n    bits += a + b\n    nodes.append(a + b)\nprint("bits", bits)`;
const POP_BIG = "    a = nodes.pop()\n    b = nodes.pop()";
const POP_SMALL = "    a = nodes.pop(0)\n    b = nodes.pop(0)";

type Act = [string, number, number]; // name, start, finish
/** the expected output: the earliest-finish schedule (one step each), then the Huffman cost */
function glade(acts: Act[], freqs: number[]): TrailSpec {
  const out: string[] = [];
  let free = 0;
  for (const [name, start, finish] of [...acts].sort((a, b) => a[2] - b[2]))
    if (start >= free) {
      out.push(name);
      free = finish;
    }
  const nodes = [...freqs];
  let bits = 0;
  while (nodes.length > 1) {
    nodes.sort((a, b) => a - b);
    const s = nodes.shift()! + nodes.shift()!;
    bits += s;
    nodes.push(s);
  }
  return { moves: `E${out.length}`, vars: { acts, freqs }, out: [...out, `bits ${bits}`] };
}

// ---------------------------------------------------------------- Boss: Huffman codes and a bit-route

type Tree = string | [Tree, Tree];
/** Huffman codes exactly as the level builds them: heap entries (freq, order, node), 0 to the first popped */
function huffman(freq: Record<string, number>): Record<string, string> {
  let order = 0;
  const heap: Array<[number, number, Tree]> = Object.entries(freq).map(([ch, f]) => [f, order++, ch]);
  const pop = () => {
    heap.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return heap.shift()!;
  };
  while (heap.length > 1) {
    const a = pop(),
      b = pop();
    heap.push([a[0] + b[0], order++, [a[2], b[2]]]);
  }
  const codes: Record<string, string> = {};
  const walk = (t: Tree, code: string): void => {
    if (typeof t === "string") codes[t] = code;
    else {
      walk(t[0], code + "0");
      walk(t[1], code + "1");
    }
  };
  walk(heap[0][2], "");
  return codes;
}
/** a boss map: the road, the moves Nano must make (F L R U) and the frequency table */
function route(freq: Record<string, number>, moves: string, road: Omit<TrailSpec, "vars" | "out">): TrailSpec {
  const codes = huffman(freq);
  const bits = Object.entries(freq).reduce((s, [ch, f]) => s + f * codes[ch].length, 0);
  return {
    ...road,
    vars: { freq, route: [...moves].map((m) => codes[m]).join("") },
    out: [...Object.keys(freq).map((ch) => `${ch} ${codes[ch]}`), `bits ${bits}`],
  };
}

const BUILD = (entry: string, push: string) =>
  `import heapq\n\nheap = []\norder = 0\nfor ch in freq:\n    heap.append(${entry})\n    order += 1\nheapq.heapify(heap)\nwhile len(heap) > 1:\n    a = heapq.heappop(heap)\n    b = heapq.heappop(heap)\n    heapq.heappush(heap, ${push})\n    order += 1\nroot = heap[0][-1]`;
const BUILD_OK = BUILD("(freq[ch], order, ch)", "(a[0] + b[0], order, (a[2], b[2]))");
const CODES = (bits: string) =>
  `codes = {}\n\ndef walk(node, code):\n    if isinstance(node, str):\n        codes[node] = code\n    else:\n        walk(node[0], code + "0")\n        walk(node[1], code + "1")\n\nwalk(root, "")\nbits = 0\nfor ch in freq:\n    print(ch, codes[ch])\n    bits += ${bits}\nprint("bits", bits)`;
const CODES_OK = CODES("freq[ch] * len(codes[ch])");
const DECODE =
  'node = root\nfor bit in route:\n    node = node[int(bit)]\n    if isinstance(node, str):\n        if node == "F":\n            forward()\n        elif node == "L":\n            left()\n        elif node == "R":\n            right()\n        else:\n            right()\n            right()\n        node = root';
const HUFF = (build = BUILD_OK, codes = CODES_OK) => `${build}\n\n${codes}\n\n${DECODE}`;

// ---------------------------------------------------------------- the levels

export const ISLAND_165: LevelDef[] = [
  {
    kind: "predict",
    title: "Earliest Finish Wins",
    tag: "Tutorial",
    theme: "forest",
    mission:
      "The Glade has one stage and nine shows tonight, each with a start and a finish time. The organiser's rule is greedy: sort the shows by FINISH time, then take every show that starts at or after the moment the last chosen one ends. What does the program print?",
    learn:
      "Interval scheduling: always picking the show that finishes first leaves the most time for the rest. An exchange argument proves it: swap the first show of any best plan for the earliest-finishing one and the plan stays valid and just as big.",
    view: "py2",
    program:
      'shows = [("bees", 2, 14), ("fox", 5, 7), ("owls", 1, 4), ("stars", 8, 11), ("fungi", 0, 6),\n         ("ants", 12, 16), ("moss", 3, 5), ("ferns", 6, 10), ("frogs", 3, 9)]\n\nshows.sort(key=lambda s: s[2])     # by finish time\nfree_at = 0\nfor name, start, finish in shows:\n    if start >= free_at:\n        print(name, start, finish)\n        free_at = finish',
    ask: "output",
    hints: [
      "First write the shows in order of their finish time (the third number). Which one finishes first?",
      "owls (1 to 4) finishes first, so it is chosen and the stage is free at 4. moss starts at 3 and fungi at 0, so they are skipped. Which is the next show that starts at 4 or later?",
      "After owls comes fox (5 to 7), then the next show starting at 7 or later is stars (8 to 11), and after that only ants (12 to 16) fits. Four lines.",
    ],
    ai: {
      title: "Greedy words",
      body:
        "A language model writes one token (a word piece) at a time. Greedy decoding always takes the single most likely next token. It is fast, but it can miss a better whole sentence, so many systems use beam search, which keeps several half-finished sentences and compares them later.",
      question: "Why can greedy decoding miss the most likely whole sentence?",
      options: [
        "A choice that looks best now can force worse choices later",
        "Greedy decoding picks tokens at random",
        "Language models cannot compare two sentences at all",
      ],
      answer: 0,
      why: "Greedy is only guaranteed to be best when a proof (like the exchange argument for interval scheduling) says so. For sentences, an early 'best' word can lead into a dead end.",
    },
    heights: ["11111", "1...1", "11111"],
    objects: ["E...F", ".....", "P...."],
  },
  {
    kind: "code",
    title: "Forager's Bag",
    tag: "Practice",
    theme: "forest",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["lambda", "module", "algo"],
    mission:
      "Nano's bag holds capacity kilograms. Each forest item is [name, value, weight], and any item can be split (half a honeycomb is half the value). Take the items with the best value per kilogram first; the last one may only partly fit. Print each item taken with the part taken as a reduced fraction, then the total value, also reduced. Every item in the bag is one step for Nano.",
    learn:
      "Fractional knapsack: greedy by value per weight is optimal, because swapping any kilogram of a worse item for a kilogram of a better one never lowers the total. Keep the answer exact with whole-number fractions and math.gcd.",
    ...trails(
      bag(15, [
        ["honey", 24, 4],
        ["acorns", 10, 5],
        ["berries", 21, 3],
        ["mushrooms", 30, 12],
        ["pinecones", 4, 4],
      ]),
      bag(10, [
        ["moss", 9, 3],
        ["sap", 14, 4],
        ["seeds", 5, 1],
        ["bark", 7, 8],
      ]),
      bag(20, [
        ["nuts", 6, 3],
        ["figs", 10, 4],
        ["clover", 3, 2],
        ["ferns", 1, 1],
        ["rosehips", 9, 2],
      ]),
      bag(7, [
        ["leaf", 2, 5],
        ["truffle", 50, 3],
        ["resin", 12, 4],
      ]),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 19,
    starter:
      'import math\n\ndef frac(top, bottom):\n    # "3/5" for a reduced fraction, or just "4" when it is whole\n    return str(top) + "/" + str(bottom)\n\nroom = capacity\nfor name, value, weight in items:\n    # 1. sort the items first: best value per kilogram first\n    # 2. take as much of each as fits, print it, add its value\n    forward()\nprint("total", 0)',
    solution: KNAP_SOLUTION,
    mustFail: [
      // greedy by value: the most valuable item first
      KNAP_SOLUTION.replace("it[1] / it[2], reverse=True", "it[1], reverse=True"),
      // greedy by weight: the lightest item first
      KNAP_SOLUTION.replace("it[1] / it[2], reverse=True", "it[2]"),
      // fractions never reduced
      KNAP_SOLUTION.replace("g = math.gcd(top, bottom)", "g = 1"),
      // a decimal total instead of an exact fraction
      KNAP_SOLUTION.replace('print("total", frac(top, bottom))', 'print("total", top / bottom)'),
    ],
    hints: [
      "Sort the items by value divided by weight, biggest first, before the loop. Then keep a room counter and stop when it reaches 0.",
      "For each item take = min(weight, room) and print frac(take, weight). Keep the total as a fraction top/bottom: adding value * take / weight means top = top * weight + value * take * bottom and bottom = bottom * weight.",
      "items.sort(key=lambda it: it[1] / it[2], reverse=True). In frac: g = math.gcd(top, bottom); if bottom == g return str(top // g), else return str(top // g) + \"/\" + str(bottom // g).",
    ],
    ai: {
      title: "A shortcut with a proof",
      body:
        "Some greedy rules come with a proof that they are always best, like value per kilogram when items can be split. Others are only rules of thumb: for items that cannot be split (the 0/1 knapsack) the same rule can be far from the best answer, and finding the best is much harder.",
      question: "A delivery company uses a fast greedy rule to load its vans. What should its engineers find out first?",
      options: [
        "Whether the rule is proven optimal, or how far from the best it can be",
        "Nothing: if a rule is fast, it must be good",
        "Only how fast the rule runs",
      ],
      answer: 0,
      why: "A shortcut is fair to use when you know its cost. A proof, or a measured gap to the best answer, turns a hunch into an engineering decision.",
    },
  },
  {
    kind: "testlab",
    title: "Coins That Fool Greed",
    tag: "Twist",
    theme: "forest",
    mission:
      "The Glade's change machine always gives the largest coin it can first. Its maker claims that this always uses the fewest coins. A careful forest clerk checks every answer with a dynamic-programming reference. Find ONE coin set and amount where greed loses.",
    learn:
      "A greedy rule is not a proof. Test it against a brute-force or DP reference: one counterexample is enough to show that the rule is not always optimal.",
    hints: [
      "Real coin sets like 1, 5, 10, 25 are built so that greed works. Try making up your own small coin set.",
      "Greed fails when taking the biggest coin leaves an awkward remainder. Try three coins where the largest is just a little bigger than the middle one.",
      "Try coins [1, 3, 4]. Which small amount can be paid with two 3s, but makes greed grab the 4 first?",
    ],
    ai: {
      title: "Old coins, new lesson",
      body:
        "Britain's coins before 1971 included 1, 3, 6, 12, 24 and 30 pence. For 48 pence, largest-first gives 30 + 12 + 6 (three coins), but two 24-pence florins are enough. With today's euro, baht and US dollar coins, the greedy rule always gives the fewest coins.",
      question: "A friend's AI tool passes the 20 tests it was tried on. What does that show?",
      options: [
        "It works on those 20 cases; it may still fail on others",
        "It is now proven correct for every input",
        "Nothing at all: tests are useless",
      ],
      answer: 0,
      why: "Tests can show a bug but not prove there is none. That is why greedy rules need either a proof or a hunt for counterexamples, like the one you just did.",
    },
    heights: ["11111", "11111"],
    objects: ["E...F", "..P.."],
    mode: "break",
    spec: "greedy_coins(coins, amount) gives the number of coins it uses for amount, taking the largest coin as many times as it fits, then the next largest, and so on; -1 if some amount is left over.",
    claim: "greedy_coins(coins, amount) always uses the fewest coins possible, and gives -1 only when the amount really cannot be made.",
    signature: "greedy_coins(coins, amount) -> int",
    domain: {
      text: "coins: 1 to 4 coin values from 1 to 12; amount: a whole number from 1 to 30",
      args: [
        { type: "list", min: 1, max: 12, minLen: 1, maxLen: 4 },
        { type: "int", min: 1, max: 30, edges: [1, 30] },
      ],
    },
    reference:
      "def greedy_coins(coins, amount):\n    count = 0\n    for c in sorted(coins, reverse=True):\n        count += amount // c\n        amount = amount % c\n    if amount > 0:\n        return -1\n    return count",
    violates:
      "def violates(coins, amount, out):\n    best = [0] + [-1] * amount\n    for a in range(1, amount + 1):\n        for c in coins:\n            if c <= a and best[a - c] >= 0:\n                if best[a] < 0 or best[a - c] + 1 < best[a]:\n                    best[a] = best[a - c] + 1\n    return out != best[amount]",
    maxCases: 5,
    parCases: 1,
    starter: [{ args: ["[1, 5, 10, 25]", "30"] }],
    solution: [{ args: ["[1, 3, 4]", "6"] }],
  },
  {
    kind: "code",
    title: "Two Wrong Keys",
    tag: "Debug",
    theme: "forest",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["lambda", "list", "algo"],
    mission:
      "The Glade's planner has TWO greedy bugs. It should book the most animal shows on one stage (Nano walks one step per show booked), then print the Huffman cost of the night's message: the total bits, found by always merging the two SMALLEST counts. Right now it books too few shows and counts too many bits. Find the two wrong greedy choices and fix both.",
    learn:
      "A greedy algorithm is only as good as its key. A key that looks sensible can quietly give worse answers; the right key is the one an exchange argument can defend.",
    ...trails(
      glade(
        [
          ["dew", 0, 6],
          ["owl", 1, 3],
          ["moth", 2, 5],
          ["fox", 4, 7],
          ["lark", 5, 9],
          ["bat", 8, 10],
        ],
        [5, 9, 12, 13, 16, 45],
      ),
      glade(
        [
          ["elk", 3, 4],
          ["wren", 0, 2],
          ["vole", 1, 8],
          ["hare", 2, 3],
          ["toad", 4, 6],
          ["newt", 6, 9],
        ],
        [1, 1, 2, 3, 5, 8],
      ),
      glade(
        [
          ["pine", 0, 10],
          ["ash", 1, 2],
          ["oak", 3, 4],
          ["elm", 5, 6],
          ["yew", 7, 8],
        ],
        [4, 4, 4, 4],
      ),
      glade(
        [
          ["mole", 4, 7],
          ["kite", 0, 5],
          ["deer", 6, 11],
        ],
        [7, 2, 3],
      ),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 16,
    starter: SCHEDULE("a[1]", POP_BIG),
    solution: SCHEDULE("a[2]", POP_SMALL),
    mustFail: [
      SCHEDULE("a[1]", POP_BIG),
      SCHEDULE("a[2]", POP_BIG),
      SCHEDULE("a[1]", POP_SMALL),
      // another tempting greedy key: the shortest show first
      SCHEDULE("a[2] - a[1]", POP_SMALL),
    ],
    hints: [
      "Run it and compare: on the first map the planner books dew (0 to 6), which blocks owl, moth and fox. And look at which end of the sorted list pop() takes from.",
      "The schedule must sort by finish time, the third value of each show. nodes.sort() puts the smallest first, but pop() with no index removes the LAST (largest) one.",
      "Change the key to lambda a: a[2], and take the two smallest with a = nodes.pop(0) and b = nodes.pop(0).",
    ],
    ai: {
      title: "A rule of thumb with a promise",
      body:
        "Route finders use A* search (Hart, Nilsson and Raphael, 1968). It guesses the distance left, for example the straight-line distance. If the guess never overestimates the real distance, A* is still guaranteed to find the shortest route, and it is usually much faster than searching blindly.",
      question: "An A* guess sometimes says the goal is FARTHER than it really is. What can go wrong?",
      options: [
        "A* may skip the true shortest route and return a longer one",
        "Nothing: any guess gives the shortest route",
        "A* stops working completely",
      ],
      answer: 0,
      why: "Overestimating makes a good route look worse than it is, so A* may never explore it. The promise only holds when the shortcut follows its rule.",
    },
  },
  {
    kind: "code",
    title: "Huffman Glade",
    tag: "Boss",
    theme: "forest",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["tuple", "module", "recursion", "algo"],
    mission:
      "Final boss! Nano's moves are F (forward), L (left), R (right) and U (U-turn), and freq says how often each is used. Build Huffman codes with heapq: entries (freq, order, node), where order is a counter that breaks ties. Pop two, push their sum with the next order. 0 goes to the first popped, 1 to the second. Print each symbol and its code (in the order freq lists them), then the total bits, then decode the bit-route to walk Nano to the flag.",
    learn:
      "Huffman coding: always merging the two rarest nodes gives the shortest prefix code. The order number makes ties fair and repeatable and stops Python from comparing a letter with a tree.",
    ...trails(
      route({ F: 20, L: 4, R: 5, U: 2 }, "FFFRFFUFFFFRFFF", { moves: "E3 N2 E3", branches: [{ at: 3, moves: "S2", marks: { 1: "G" } }] }),
      route({ F: 6, L: 6, R: 6, U: 6 }, "FFLFFRFFFF", { moves: "N2 W2 N4" }),
      route({ F: 3, L: 1, R: 2, U: 3 }, "FFFLFFRFF", { moves: "S3 E2 S2" }),
      route({ F: 9, L: 1, R: 7, U: 4 }, "FFRFFUFFFFRFF", { moves: "E2 N2 E2", branches: [{ at: 2, moves: "S2", marks: { 1: "G" } }] }),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 40,
    starter:
      'import heapq\n\n# 1. Put one entry (freq, order, symbol) per symbol into a heap; order counts 0, 1, 2, ...\n# 2. Pop two entries, push (sum of freqs, next order, (first, second)) until one is left.\n# 3. Walk the tree: add "0" going to the first child, "1" going to the second.\n#    Print each symbol and its code in the order freq lists them, then "bits" and the total.\n# 4. Follow route bit by bit from the root; at a leaf make its move and start again at the root.\n#    F = forward(), L = left(), R = right(), U = turn around\n\nprint("bits", 0)',
    solution: HUFF(),
    mustFail: [
      // no order number: two equal freqs make Python compare a letter with a tree
      HUFF(BUILD("(freq[ch], ch)", "(a[0] + b[0], (a[1], b[1]))")),
      // 0 to the second popped instead of the first
      HUFF(BUILD("(freq[ch], order, ch)", "(a[0] + b[0], order, (b[2], a[2]))")),
      // total bits without the counts: just the code lengths
      HUFF(BUILD_OK, CODES("len(codes[ch])")),
    ],
    hints: [
      "Build in steps and run after each: the heap first (print it), then the merge loop, then the codes, then the decoding walk.",
      "Merge: a = heapq.heappop(heap), b = heapq.heappop(heap), then heapq.heappush(heap, (a[0] + b[0], order, (a[2], b[2]))) and order += 1. A recursive walk(node, code) stores the code at a leaf (isinstance(node, str)) and adds \"0\" / \"1\" for the two children.",
      "bits is the sum of freq[ch] * len(codes[ch]). To decode: node = root; for each bit, node = node[int(bit)]; when node is a string make that move (U is right() twice) and set node = root again.",
    ],
    ai: {
      title: "Is the fast rule fair?",
      body:
        "Greedy rules decide real queues: which hospital bed, delivery slot or ride goes to whom. 'Earliest finish first' fits the most jobs in, but long jobs can keep losing. Huffman's 1952 code is provably best for its goal; in society, choosing the goal is the hard part.",
      question: "A city books its sports hall with 'earliest finish first', so long club events rarely get a slot. Is that fair?",
      options: [
        "Yes: it serves the most groups, which is the fairest total",
        "Only with a limit, for example some slots kept for long events",
        "No: use first come, first served instead",
      ],
      answer: -1,
      why: "An algorithm can be optimal for one goal and unfair by another. Being clear about the goal, and who loses, is part of the engineer's job.",
      whyEach: [
        "It maximises how many groups play, but the same long-event clubs may lose every week.",
        "A mixed rule gives up a little of the total so that every kind of group gets some time.",
        "First come, first served feels simple, but it rewards whoever books fastest, which is a different kind of unfairness.",
      ],
    },
  },
];
