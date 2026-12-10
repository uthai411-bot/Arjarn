// Island 97 "Merge Mill" (G10, island 3 of 11: Code Craft 1: Tracing, Sorting, Codes and Objects).
// Topic: Merge sort: divide and conquer, and comparing how sorts grow
// Strands: ALG, MTH, DBG. Theme: mine. Full brief: docs/botopia-islands.json ("97").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 97.
//   1. Tutorial (py2, faded-copy): A worked merge of two sorted cart lists with pointers i and j; the only blank is the leftover-append at the end.
//   2. Practice (py2, parsons): A correct merge_sort as 7 shuffled lines (base case, mid, two calls, return merge); the merge helper is given. Order and indent.
//   3. Twist (py2, trace-table): Add a comparison counter to bubble sort and merge sort; print 'n bubble merge' for n = 8, 16, 32.
//   4. Debug (py2, fix-bug): Base case 'len(xs) == 0' recurses forever on 1 item, and merge forgets the right list's leftovers (an odd-length map exposes it).
//   5. Boss (py2, mini-project): Sort carts (name, gold) by gold descending then name using a def key function; check it equals your merge sort with a before(a, b) helper, print the top 3, and Nano mines at the winner's tile.
//
// Adaptations (the engine has no Parsons or trace-table panel for code levels):
//   - Practice: the 7 merge_sort lines arrive shuffled as comments in the starter; the child puts them in
//     order and indents them, and the sorted list becomes Nano's staircase route.
//   - Twist: instead of filling a trace table, the program prints the table itself ("n bubble merge" rows),
//     and every map has its own sizes so a typed-in table can't pass. The race sorts a mixed-up list (not a
//     reversed one), so counting swaps instead of comparisons gives a different, wrong table.
//   - Debug: map 1 holds a reversed list, where dropping the right list's leftovers happens to do no harm;
//     the odd-length maps 2 and 3 expose that second bug once the RecursionError is fixed.
import type { LevelDef } from "../levels.ts";
import { grid, trails, type TrailSpec } from "./trail.ts";

const allTrails = (specs: TrailSpec[]) => trails(specs[0], ...specs.slice(1));

const BAN = ["sorted", ".sort"];
const fmt = (xs: number[]) => `[${xs.join(", ")}]`;

// ---------------------------------------------------------------- shared Python pieces

const MERGE =
  "def merge(a, b):\n    out = []\n    i = 0\n    j = 0\n    while i < len(a) and j < len(b):\n        if a[i] <= b[j]:\n            out.append(a[i])\n            i += 1\n        else:\n            out.append(b[j])\n            j += 1\n    return out + a[i:] + b[j:]";
const MERGE_SORT =
  "def merge_sort(xs):\n    if len(xs) <= 1:\n        return xs\n    mid = len(xs) // 2\n    left_half = merge_sort(xs[:mid])\n    right_half = merge_sort(xs[mid:])\n    return merge(left_half, right_half)";

// ---------------------------------------------------------------- 1. Tutorial: one merge

const MERGE_HEAD =
  "merged = []\ni = 0\nj = 0\nwhile i < len(line_a) and j < len(line_b):\n    if line_a[i] <= line_b[j]:\n        merged.append(line_a[i])\n        i += 1\n    else:\n        merged.append(line_b[j])\n        j += 1";
const CART_WALK = "print(merged)\nfor cart in merged:\n    forward()";
const TUT = [
  { left: [2, 5, 9], right: [3, 4, 11, 15], dir: "E" },
  { left: [1, 6, 8, 12, 14], right: [7, 10, 13], dir: "S" },
  { left: [4, 9], right: [1, 2, 3, 20, 21, 30, 31], dir: "N" },
];
const tutMap = (t: (typeof TUT)[number]) => {
  const merged = [...t.left, ...t.right].sort((a, b) => a - b);
  return {
    moves: `${t.dir}${merged.length}`,
    vars: { line_a: t.left, line_b: t.right },
    out: [fmt(merged)],
  };
};

// ---------------------------------------------------------------- 2. Practice: merge_sort as a route

const DIRS = "NESW";
/** staircase road: walk each leg, turning right after even legs and left after odd ones */
function stairs(legs: number[]): string {
  let d = 1;
  return legs
    .map((n, k) => {
      const m = `${DIRS[d]}${n}`;
      d = (d + (k % 2 === 0 ? 1 : 3)) % 4;
      return m;
    })
    .join(" ");
}
const STAIR_WALK =
  "route = merge_sort(gold)\nprint(route)\nfor k in range(len(route)):\n    for s in range(route[k]):\n        forward()\n    if k % 2 == 0:\n        right()\n    else:\n        left()";
const PRACTICE = [
  [3, 1, 4, 2],
  [5, 2, 3, 1, 4],
  [2, 6, 1, 3, 2, 4],
];
const pracMap = (gold: number[]) => {
  const s = [...gold].sort((a, b) => a - b);
  return { moves: stairs(s), vars: { gold }, out: [fmt(s)] };
};
const SHUFFLED =
  "# Put these 7 lines in order and indent them to build merge_sort.\n# Split until each piece has 1 item, then merge the sorted halves.\n#\n# right_half = merge_sort(xs[mid:])\n# return merge(left_half, right_half)\n# def merge_sort(xs):\n# mid = len(xs) // 2\n# return xs\n# left_half = merge_sort(xs[:mid])\n# if len(xs) <= 1:";

// ---------------------------------------------------------------- 3. Twist: count comparisons

/** comparisons made by MERGE_SORT (counted once per while-loop round in merge) on xs */
function mergeComps(xs: number[]): number {
  let c = 0;
  const ms = (a: number[]): number[] => {
    if (a.length <= 1) return a;
    const mid = Math.floor(a.length / 2);
    const l = ms(a.slice(0, mid)),
      r = ms(a.slice(mid));
    const out: number[] = [];
    let i = 0,
      j = 0;
    while (i < l.length && j < r.length) {
      c++;
      if (l[i] <= r[j]) out.push(l[i++]);
      else out.push(r[j++]);
    }
    return [...out, ...l.slice(i), ...r.slice(j)];
  };
  ms(xs);
  return c;
}
/** the mixed-up list the race sorts: 0, 3, 6, ... wrapping round n (3 shares no factor with any size) */
const raceData = (n: number) =>
  Array.from({ length: n }, (_, k) => (k * 3) % n);
const raceRow = (n: number) =>
  `${n} ${(n * (n - 1)) / 2} ${mergeComps(raceData(n))}`;
/** "none": the starter; "ok": count every comparison; "swaps": bubble counts only the swaps (a mustFail) */
type Tally = "none" | "ok" | "swaps";
const COUNT = (on: boolean, pad: string) => (on ? `${pad}global comps\n` : "");
const TICK = (on: boolean, pad: string) => (on ? `${pad}comps += 1\n` : "");
const RACE_FNS = (mode: Tally) => {
  const on = mode !== "none";
  return (
    `comps = 0\n\ndef bubble_sort(xs):\n${COUNT(on, "    ")}    xs = xs[:]\n    for i in range(len(xs)):\n        for j in range(len(xs) - 1 - i):\n${TICK(mode === "ok", "            ")}            if xs[j] > xs[j + 1]:\n${TICK(mode === "swaps", "                ")}                xs[j], xs[j + 1] = xs[j + 1], xs[j]\n    return xs\n\n` +
    `def merge(a, b):\n${COUNT(on, "    ")}    out = []\n    i = 0\n    j = 0\n    while i < len(a) and j < len(b):\n${TICK(on, "        ")}        if a[i] <= b[j]:\n            out.append(a[i])\n            i += 1\n        else:\n            out.append(b[j])\n            j += 1\n    return out + a[i:] + b[j:]\n\n${MERGE_SORT}\n\n`
  );
};
const RACE_LOOP = (body: string) =>
  `for n in sizes:\n    data = [(k * 3) % n for k in range(n)]\n${body}    forward()`;
const RACE = [
  { sizes: [8, 16, 32], moves: "E3" },
  { sizes: [4, 8, 16, 32], moves: "S4" },
  { sizes: [5, 10, 20], moves: "N3" },
];

// ---------------------------------------------------------------- 4. Debug: two bugs

const DEBUG_SORT = (base: string, tail: string) =>
  `def merge(a, b):\n    out = []\n    i = 0\n    j = 0\n    while i < len(a) and j < len(b):\n        if a[i] <= b[j]:\n            out.append(a[i])\n            i += 1\n        else:\n            out.append(b[j])\n            j += 1\n    return ${tail}\n\ndef merge_sort(xs):\n    if ${base}:\n        return xs\n    mid = len(xs) // 2\n    left_half = merge_sort(xs[:mid])\n    right_half = merge_sort(xs[mid:])\n    return merge(left_half, right_half)\n\nsorted_ore = merge_sort(ore)\nprint(sorted_ore)\nfor rock in sorted_ore:\n    forward()`;
const DEBUG = [
  { ore: [9, 7, 6, 4, 3, 1], moves: "E6" },
  { ore: [5, 8, 2, 9, 1], moves: "S5" },
  { ore: [4, 12, 7, 3, 10, 6, 11], moves: "W7" },
];

// ---------------------------------------------------------------- 5. Boss: ranking carts

type Cart = [string, number];
const BOSS: Cart[][] = [
  [
    ["Mo", 7],
    ["Ada", 9],
    ["Kai", 4],
    ["Bea", 9],
    ["Zed", 6],
    ["Lin", 7],
  ],
  [
    ["Tom", 5],
    ["Sia", 8],
    ["Ana", 3],
    ["Raj", 8],
    ["Eve", 5],
    ["Ben", 2],
    ["Ola", 6],
  ],
  [
    ["Pia", 4],
    ["Gus", 10],
    ["Noa", 10],
    ["Dan", 7],
    ["Cal", 10],
  ],
];
const rank = (carts: Cart[]) =>
  [...carts].sort(
    (a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0),
  );
/** the carts stand on a track east of Nano; an ore rock sits north of every cart, and the flag is
 *  only behind the winner's rock */
const bossMap = (carts: Cart[]) => {
  const top = rank(carts);
  const w = carts.indexOf(top[0]) + 1;
  return grid(
    [
      "#".repeat(w) + "F",
      "#" + "R".repeat(carts.length),
      "S" + ".".repeat(carts.length),
    ],
    "E",
    {
      vars: { carts },
      out: top.slice(0, 3).map((c) => `${c[0]} ${c[1]}`),
    },
  );
};
const BOSS_SORT =
  "def merge(a, b):\n    out = []\n    i = 0\n    j = 0\n    while i < len(a) and j < len(b):\n        if before(a[i], b[j]):\n            out.append(a[i])\n            i += 1\n        else:\n            out.append(b[j])\n            j += 1\n    return out + a[i:] + b[j:]\n\ndef merge_sort(xs):\n    if len(xs) <= 1:\n        return xs\n    mid = len(xs) // 2\n    return merge(merge_sort(xs[:mid]), merge_sort(xs[mid:]))";
const BOSS_END = (sortLine: string) =>
  `${sortLine}\nassert merge_sort(carts) == ranked\nfor c in ranked[:3]:\n    print(c[0], c[1])\nfor k in range(carts.index(ranked[0]) + 1):\n    forward()\nleft()\nmine()\nforward()\nforward()`;
const BOSS_PROG = (key: string, before: string, sortLine: string) =>
  `def cart_key(c):\n    return ${key}\n\ndef before(a, b):\n${before}\n\n${BOSS_SORT}\n\n${BOSS_END(sortLine)}`;
const BEFORE_OK =
  "    if a[1] != b[1]:\n        return a[1] > b[1]\n    return a[0] < b[0]";

export const ISLAND_97: LevelDef[] = [
  {
    kind: "code",
    title: "Two Carts, One Track",
    tag: "Tutorial",
    python: true,
    py2: true,
    py2Tags: ["list", "algo"],
    py2Ban: BAN,
    mission:
      "Welcome to Merge Mill! Two sorted lines of ore carts, line_a and line_b, must join into ONE sorted line. The code is done for you: i points into line_a, j points into line_b, and the smaller cart goes next each round. But when one line runs out, the other still has carts waiting. Add the missing line so they join the end, then Nano rides past every cart.",
    learn:
      "Merging two sorted lists: compare the fronts with two pointers, take the smaller, move that pointer. When one list runs out, everything left in the other is already in order, so add it to the end.",
    theme: "mine",
    ...allTrails(TUT.map(tutMap)),
    palette: ["F", "rep", "while", "ifelse"],
    par: 14,
    starter: `${MERGE_HEAD}\n# one line has run out: add the carts still waiting in the other line\n\n${CART_WALK}`,
    solution: `${MERGE_HEAD}\nmerged = merged + line_a[i:] + line_b[j:]\n${CART_WALK}`,
    mustFail: [
      `merged = line_a + line_b\n${CART_WALK}`,
      `${MERGE_HEAD}\nmerged = merged + line_a[i:]\n${CART_WALK}`,
    ],
    hints: [
      "Run it and look at the printed list: which carts are missing? They are the biggest ones, still waiting at the end of one line.",
      "After the loop, line_a[i:] is everything in line_a that was not used yet, and line_b[j:] is the same for line_b. One of them is always empty.",
      "Add  merged = merged + line_a[i:] + line_b[j:]  just after the while loop.",
    ],
    ai: {
      title: "Too big for memory",
      body: "Some data sets are far bigger than a computer's memory. Databases sort them in pieces: sort a chunk that fits, save it, sort the next chunk, and so on. Then they merge all the sorted chunks, reading only the front of each one, exactly like your two pointers. This is called external sorting.",
      question:
        "Why is merging a good fit for data that doesn't fit in memory?",
      options: [
        "It only needs to look at the front item of each sorted chunk at a time",
        "It makes the data smaller",
        "It skips comparing items",
      ],
      answer: 0,
      why: "A merge reads each chunk from front to back and only compares the current front items, so it never needs the whole data set in memory at once.",
    },
  },
  {
    kind: "code",
    title: "Split and Stack",
    tag: "Practice",
    python: true,
    py2: true,
    py2Tags: ["recursion", "algo"],
    py2Ban: BAN,
    mission:
      "merge() is ready. Now build merge_sort: split the list in half, sort each half with merge_sort itself, then merge the two sorted halves. The 7 lines you need are in the comments, shuffled. Put them in order and indent them. The sorted gold list is Nano's route: walk each leg, turning right, then left, then right...",
    learn:
      "Merge sort is divide and conquer: split the list until every piece has 1 item (already sorted), then merge pieces back together, two at a time, until one sorted list is left.",
    theme: "mine",
    ...allTrails(PRACTICE.map(pracMap)),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 28,
    starter: `${MERGE}\n\n${SHUFFLED}\n\n${STAIR_WALK}`,
    solution: `${MERGE}\n\n${MERGE_SORT}\n\n${STAIR_WALK}`,
    mustFail: [
      `${MERGE}\n\ndef merge_sort(xs):\n    if len(xs) <= 1:\n        return xs\n    mid = len(xs) // 2\n    return merge(xs[:mid], xs[mid:])\n\n${STAIR_WALK}`,
      `${MERGE}\n\ndef merge_sort(xs):\n    mid = len(xs) // 2\n    left_half = merge_sort(xs[:mid])\n    right_half = merge_sort(xs[mid:])\n    return merge(left_half, right_half)\n\n${STAIR_WALK}`,
    ],
    hints: [
      "The def line comes first. Every line after it is inside the function, so it needs at least 4 spaces in front.",
      "First the base case (if the list has 1 item or none, return it, 8 spaces in). Then find mid, sort the left half, sort the right half.",
      "Order: def merge_sort(xs):  if len(xs) <= 1:  return xs  mid = len(xs) // 2  left_half = merge_sort(xs[:mid])  right_half = merge_sort(xs[mid:])  return merge(left_half, right_half)",
    ],
    ai: {
      title: "Divide and conquer",
      body: "Merge sort was invented by John von Neumann in 1945, for one of the first stored-program computers. Big data systems still use the same idea: split a huge job into small pieces, solve each piece (often on different machines at the same time), then combine the answers.",
      question:
        "Why can the two halves be sorted on two different computers at the same time?",
      options: [
        "Sorting the left half never needs to look at the right half",
        "Computers always share memory",
        "Because merge() is slow",
      ],
      answer: 0,
      why: "The two halves are independent until the final merge, so they can be sorted in parallel. That is why divide and conquer scales so well to big data.",
    },
  },
  {
    kind: "code",
    title: "Race of the Sorts",
    tag: "Twist",
    python: true,
    py2: true,
    py2Tags: ["algo", "param"],
    py2Ban: BAN,
    mission:
      "Which sort grows faster? Count every comparison. Add a global counter comps to bubble_sort and to merge: comps += 1 just before each comparison. For each n in sizes, sort the same mixed-up list, data, with both and print one row: n, then bubble's count, then merge sort's count. Reset comps before each sort! Nano steps forward after each row.",
    learn:
      "Bubble sort makes about n*n/2 comparisons, so doubling n makes it about 4 times slower. Merge sort makes at most about n*log2(n), so doubling n makes it only a bit more than 2 times slower.",
    theme: "mine",
    ...allTrails(
      RACE.map((r) => ({
        moves: r.moves,
        vars: { sizes: r.sizes },
        out: r.sizes.map(raceRow),
      })),
    ),
    palette: ["F", "rep", "while", "ifelse", "fn"],
    par: 40,
    starter: `${RACE_FNS("none")}${RACE_LOOP("    # count each sort's comparisons here\n    print(n, 0, 0)\n")}`,
    solution: `${RACE_FNS("ok")}${RACE_LOOP("    comps = 0\n    bubble_sort(data)\n    b = comps\n    comps = 0\n    merge_sort(data)\n    print(n, b, comps)\n")}`,
    mustFail: [
      `${RACE_FNS("ok")}${RACE_LOOP("    comps = 0\n    bubble_sort(data)\n    b = comps\n    merge_sort(data)\n    print(n, b, comps)\n")}`,
      `${RACE_FNS("swaps")}${RACE_LOOP("    comps = 0\n    bubble_sort(data)\n    b = comps\n    comps = 0\n    merge_sort(data)\n    print(n, b, comps)\n")}`,
      `${RACE_FNS("none")}${RACE_LOOP("    print(n, n * n, n * 2)\n")}`,
    ],
    hints: [
      "A function can only change a variable from outside if it says  global comps  on its first line. Then comps += 1 goes right before the if that compares.",
      "In bubble_sort the comparison is inside the inner for loop; in merge it is inside the while loop. In the main loop set comps = 0, call bubble_sort(data), and save comps in b.",
      "Main loop: comps = 0, bubble_sort(data), b = comps, comps = 0, merge_sort(data), print(n, b, comps). Count comparisons, not swaps!",
    ],
    ai: {
      title: "A billion items",
      body: "Sorting a billion items with about n*n/2 comparisons takes 500,000,000,000,000,000 of them. At a billion comparisons a second that is about 16 years. Merge sort needs about 30 billion comparisons for the same job: around 30 seconds. Faster computers help a little; a smarter algorithm helps enormously.",
      question:
        "Your table shows bubble's count when n doubles. What happens to it?",
      options: [
        "It roughly doubles",
        "It roughly multiplies by 4",
        "It stays the same",
      ],
      answer: 1,
      why: "Bubble sort compares about n*n/2 pairs, so twice the items means about 4 times the work (28, 120, 496 for n = 8, 16, 32). Merge sort grows only about 2.5 times each time (17, 45, 111), and closer to 2 as n gets bigger.",
    },
  },
  {
    kind: "code",
    title: "Endless Echo",
    tag: "Debug",
    python: true,
    py2: true,
    py2Tags: ["recursion", "error"],
    py2Ban: BAN,
    mission:
      "The ore sorter echoes down the mine shaft forever and crashes with a RecursionError. There are TWO bugs: one in the base case of merge_sort, and one in merge that loses carts. Fix both, so the sorted ore list prints in full and Nano walks one step per rock. Map 1 hides the second bug; the other maps don't.",
    learn:
      "A RecursionError means the function keeps calling itself and never reaches its base case. Check which small input never stops. And test on more than one input: a bug can hide on lucky data.",
    theme: "mine",
    ...allTrails(
      DEBUG.map((d) => ({
        moves: d.moves,
        vars: { ore: d.ore },
        out: [fmt([...d.ore].sort((a, b) => a - b))],
      })),
    ),
    palette: ["F", "rep", "while", "ifelse", "fn"],
    par: 23,
    starter: DEBUG_SORT("len(xs) == 0", "out + a[i:]"),
    solution: DEBUG_SORT("len(xs) <= 1", "out + a[i:] + b[j:]"),
    mustFail: [
      DEBUG_SORT("len(xs) <= 1", "out + a[i:]"),
      DEBUG_SORT("len(xs) == 0", "out + a[i:] + b[j:]"),
    ],
    hints: [
      "Trace merge_sort on a list with ONE item. mid is 0, so xs[:0] is empty and xs[0:] is... the same 1-item list again. Does it ever stop?",
      "A list with 0 or 1 items is already sorted, so the base case should catch both. After that, compare merge with the one from Merge Mill's first level: which list's leftovers are forgotten?",
      "Change the base case to  if len(xs) <= 1:  and make merge end with  return out + a[i:] + b[j:]",
    ],
    ai: {
      title: "How deep is too deep?",
      body: "Real Python stops a chain of calls at about 1000 deep (its default recursion limit; Nano's Python stops at 60) and raises RecursionError, so a missing base case crashes quickly instead of running forever. A correct merge sort is very shallow: even a billion items need only about 30 levels of splitting, because each level halves the list.",
      question:
        "Why does merge sort only need about 30 levels for a billion items?",
      options: [
        "Each level halves the list, and 2 to the power 30 is about a billion",
        "Python sorts 30 items at a time",
        "It skips most of the items",
      ],
      answer: 0,
      why: "Halving a billion again and again reaches 1 after about 30 steps (2^30 is about 1.07 billion). Halving is why merge sort is both shallow and fast.",
    },
  },
  {
    kind: "code",
    title: "Gold Rush Ranking",
    tag: "Boss",
    python: true,
    py2: true,
    py2Tags: ["tuple", "algo", "param"],
    mission:
      "Rank the ore carts! Each cart is [name, gold]. Most gold comes first; on a tie, names go A to Z. Write cart_key(c) for sorted(), and before(a, b) for your own merge sort, then use assert to check both give the same ranking. Print the top 3 carts (name and gold). Last, the carts stand on the track in their list order: Nano drives to the winner's cart, turns left, mines the ore rock and reaches the flag.",
    learn:
      "sorted(xs, key=f) sorts by whatever f returns. A tuple key like (-gold, name) sorts by gold, biggest first, then by name on a tie. Checking your own sort against the built-in one with assert is how programmers test.",
    theme: "mine",
    ...bossMap(BOSS[0]),
    tests: [bossMap(BOSS[1]), bossMap(BOSS[2])],
    palette: ["F", "L", "M", "rep", "while", "ifelse", "fn"],
    par: 33,
    starter:
      "def cart_key(c):\n    # return a key: more gold first, then names A to Z\n    return 0\n\ndef before(a, b):\n    # True when cart a should come before cart b\n    return True\n\n" +
      `${BOSS_SORT}\n\nranked = sorted(carts, key=cart_key)\n# check that merge_sort(carts) gives the same list\n# print the top 3 carts, then drive Nano to the winner's cart, mine and reach the flag`,
    solution: BOSS_PROG(
      "(-c[1], c[0])",
      BEFORE_OK,
      "ranked = sorted(carts, key=cart_key)",
    ),
    mustFail: [
      BOSS_PROG(
        "c[1]",
        "    return a[1] >= b[1]",
        "ranked = sorted(carts, key=cart_key, reverse=True)",
      ),
      BOSS_PROG(
        "(c[1], c[0])",
        "    return (a[1], a[0]) > (b[1], b[0])",
        "ranked = sorted(carts, key=cart_key, reverse=True)",
      ),
      BOSS_PROG(
        "(c[1], c[0])",
        "    return (a[1], a[0]) < (b[1], b[0])",
        "ranked = sorted(carts, key=cart_key)",
      ),
    ],
    hints: [
      "Python compares tuples item by item: first the first items, and only on a tie the second. A minus sign flips numbers, so -9 comes before -7.",
      "cart_key can return (-c[1], c[0]). In before(a, b): if the gold is different, return a[1] > b[1]; otherwise return a[0] < b[0].",
      "After ranked: assert merge_sort(carts) == ranked, print c[0], c[1] for c in ranked[:3], then forward() carts.index(ranked[0]) + 1 times, left(), mine(), forward(), forward().",
    ],
    ai: {
      title: "Sorting at scale",
      body: "Python's sorted() uses Timsort, created by Tim Peters in 2002: a merge sort that spots runs that are already in order and uses insertion sort on tiny pieces. It is stable, so equal keys keep their order. Search engines and shops rank millions of results the same way: a score first, then tie-breakers.",
      question: "Why sort by (-gold, name) in one key instead of only by gold?",
      options: [
        "Without a tie-breaker, carts with equal gold come out in whatever order they started",
        "Names are faster to compare than numbers",
        "sorted() cannot handle numbers alone",
      ],
      answer: 0,
      why: "Sorting only by gold leaves ties in their original order, so the ranking depends on how the list happened to arrive. A tie-breaker makes the result the same every time.",
    },
  },
];
