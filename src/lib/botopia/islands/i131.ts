// Island 131 "Asymptote Atoll" (Y1, island 7 of 13: University Year 1: Foundations of Computer Science).
// Topic: Formal growth: O, Theta and Omega, loop analysis, recurrences by unrolling, space complexity, and the sorting lower bound
// Strands: ALG, MTH. Theme: meadow. Full brief: docs/botopia-islands.json ("131").
//   1. Tutorial (py2, faded-copy): Find c and n0 so 3n + 10 <= c*n for all n >= n0; the checker loops to 1000 and prints the first failure or OK.
//   2. Practice (NEW_KIND:predict, predict-output): Count mode: 4 loop shapes (i doubling, j from i to n, nested halving). Predict step counts for n = 16 and 32.
//   3. Twist (py2, write-program): Write T(n) recursively for merge sort's recurrence and print T(n) and n*log2(n) (integer) for powers of two.
//   4. Debug (py2, fix-bug): A 'constant space' reverse builds a new list, and a recursive sum uses O(n) stack. Rewrite both to O(1) extra space and check with the provided memory counter.
//   5. Boss (py2, mini-project): Print n! and the number of yes/no questions needed (ceil log2 n!) for n = 1..12, and compare with merge sort's measured comparisons.
//
// Build notes:
//   - Tutorial: the checker must print one exact line per map, so the witnesses are fixed by the mission:
//     c = a + 1 (one more than the leading constant) and the SMALLEST n0 that works for that c. Each map
//     gives its own f(n) = a*n + b (the main map is the brief's 3n + 10). The faded copy is a runnable worked
//     example for 2n + 6; the child changes its three marked parts.
//   - Practice: a predict level asks one question, so "count mode" is a trace table: the program counts
//     the steps of the 4 loop shapes and prints one row per n. Row n = 8 is shown; the child fills n = 16, 32.
//   - Twist: each map gives its own base cost T(1) and sizes, so the program must really unroll the
//     recurrence (T(n) = n*log2(n) + n*T(1)) instead of printing n*log2(n) twice.
//   - Debug: the engine cannot weigh memory, so the "memory counter" is made of three honest checks:
//     (1) Nano's call stack holds 60 calls (real Python: about 1000) and every list is longer than 60,
//     so an O(n)-deep recursion overflows with a RecursionError, exactly like a real stack overflow;
//     (2) py2Limits size 40: a list that is built or grown (append, insert, list( ), +, slice assignment)
//     may hold at most 40 items, and every readings list is longer, so building a full copy fails;
//     (3) the check keeps a second name (alias) for the list, so only a reverse that changes the list
//     IN PLACE passes. reversed( ), .reverse( ) and sum( ) are switched off so the child writes both loops.
//     (A plain slice copy xs[:] is not counted by the engine; that one gap is accepted.)
//   - Boss: merge sort is measured on each map's own 12 numbers (shuffled, reversed, already sorted), and
//     the last line counts the "lucky" sizes where it beat the bound: the bound is about the WORST case.
import type { LevelDef } from "../levels.ts";
import { trails, type TrailSpec } from "./trail.ts";

const maps = (m: TrailSpec[]) => trails(m[0], ...m.slice(1));
const WALK = "while not at_flag():\n    forward()";

// ---------------------------------------------------------------- 1. Tutorial: O with constants

const BIG_O = [
  { a: 3, b: 10, moves: "E6", branches: [{ at: 2, moves: "N2" }, { at: 4, moves: "S1" }] },
  { a: 5, b: 7, moves: "S5", branches: [{ at: 3, moves: "E2" }] },
  { a: 2, b: 25, moves: "W7", branches: [{ at: 2, moves: "S1" }, { at: 5, moves: "N2" }] },
];
/** the smallest n0 for c = a + 1 is b: (a + 1) * n >= a * n + b exactly when n >= b */
const bigOMap = (m: (typeof BIG_O)[number]): TrailSpec => ({
  moves: m.moves,
  branches: m.branches,
  vars: { a: m.a, b: m.b },
  out: [`c = ${m.a + 1} n0 = ${m.b} OK`],
});
const CHECKER = (c: string, n0: string, f: string) =>
  `c = ${c}\nn0 = ${n0}\nbad = 0\nfor n in range(n0, 1001):\n    if ${f} > c * n:\n        bad = n\n        break\nif bad == 0:\n    print("c =", c, "n0 =", n0, "OK")\nelse:\n    print("fails at n =", bad)\n${WALK}`;
const BIG_O_STARTER =
  "# Worked example: f(n) = 2n + 6 is O(n), with c = 3 and n0 = 6.\n# Your f(n) is a * n + b. Change the three parts marked <--.\n" +
  CHECKER("3  # <-- c", "6  # <-- n0", "2 * n + 6").replace("        bad = n", "        bad = n  # first n where f(n) > c * n").replace("if 2 * n + 6 > c * n:", "if 2 * n + 6 > c * n:  # <-- f(n)");

// ---------------------------------------------------------------- 2. Practice: four loop shapes

const SHAPES =
  "def count_steps(n):\n    # A: i doubles\n    doubling = 0\n    i = 1\n    while i < n:\n        doubling += 1\n        i = i * 2\n    # B: j runs from i to n\n    triangle = 0\n    for i in range(n):\n        for j in range(i, n):\n            triangle += 1\n    # C: the size halves, and each round walks the whole size\n    halving = 0\n    size = n\n    while size >= 1:\n        for j in range(size):\n            halving += 1\n        size = size // 2\n    # D: every i runs a halving loop\n    inner_halving = 0\n    for i in range(n):\n        j = n\n        while j > 1:\n            inner_halving += 1\n            j = j // 2\n    return doubling, triangle, halving, inner_halving\n\nfor n in [8, 16, 32]:\n    a, b, c, d = count_steps(n)\n    print(n, a, b, c, d)";

// ---------------------------------------------------------------- 3. Twist: unroll T(n) = 2T(n/2) + n

const RECUR = [
  { base: 0, sizes: [1, 2, 4, 8, 16, 32], moves: "N5", branches: [{ at: 3, moves: "W2" }] },
  { base: 1, sizes: [2, 8, 64, 1024], moves: "E4", branches: [{ at: 1, moves: "S2" }, { at: 3, moves: "N1" }] },
  { base: 5, sizes: [1, 4, 16, 256], moves: "S6", branches: [{ at: 4, moves: "W1" }] },
];
const lg = (n: number) => Math.round(Math.log2(n));
const recurMap = (m: (typeof RECUR)[number]): TrailSpec => ({
  moves: m.moves,
  branches: m.branches,
  vars: { base: m.base, sizes: m.sizes },
  out: m.sizes.map((n) => `${n} ${n * lg(n) + n * m.base} ${n * lg(n)}`),
});
const T_DEF = (body: string) => `def T(n):\n    if n == 1:\n        return base\n    return ${body}`;
const LG_DEF = (cond: string) => `def lg(n):\n    k = 0\n    while ${cond}:\n        n //= 2\n        k += 1\n    return k`;
const RECUR_MAIN = `for n in sizes:\n    print(n, T(n), n * lg(n))\n${WALK}`;
const RECUR_PROG = (t = "2 * T(n // 2) + n", l = "n > 1", base = "base") =>
  `${T_DEF(t).replace("return base", `return ${base}`)}\n\n${LG_DEF(l)}\n\n${RECUR_MAIN}`;

// ---------------------------------------------------------------- 4. Debug: the space claims

const READINGS = [
  { len: 72, mul: 37, add: 11, moves: "E5", branches: [{ at: 3, moves: "S2" }] },
  { len: 88, mul: 53, add: 4, moves: "N6", branches: [{ at: 2, moves: "E1" }, { at: 4, moves: "W2" }] },
  { len: 66, mul: 29, add: 17, moves: "W4", branches: [{ at: 2, moves: "N1" }] },
];
const readingsOf = (r: (typeof READINGS)[number]) => Array.from({ length: r.len }, (_, i) => ((i * r.mul + r.add) % 90) + 10);
const readingMap = (r: (typeof READINGS)[number]): TrailSpec => {
  const xs = readingsOf(r);
  const rev = [...xs].reverse();
  const total = xs.reduce((s, x) => s + x, 0);
  return { moves: r.moves, branches: r.branches, vars: { readings: xs }, out: [`${rev[0]} ${rev[1]} ${rev[rev.length - 1]} ${total}`] };
};
const REV_COPY = "def reverse(xs):\n    # claim: O(1) extra space\n    out = []\n    for x in xs:\n        out.insert(0, x)\n    return out";
const REV_SWAP = "def reverse(xs):\n    i = 0\n    j = len(xs) - 1\n    while i < j:\n        xs[i], xs[j] = xs[j], xs[i]\n        i += 1\n        j -= 1";
const SUM_REC = "def total(xs, i):\n    # claim: O(1) extra space\n    if i == len(xs):\n        return 0\n    return xs[i] + total(xs, i + 1)";
const SUM_LOOP = "def total(xs, i):\n    s = 0\n    for k in range(i, len(xs)):\n        s += xs[k]\n    return s";
const MEMORY_CHECK = `# ---------- memory check: do not change ----------\nalias = readings  # a second name for the SAME list\nreverse(readings)\nprint(alias[0], alias[1], alias[-1], total(readings, 0))\n${WALK}`;
const DEBUG_PROG = (rev: string, sum: string) => `${rev}\n\n${sum}\n\n${MEMORY_CHECK}`;

// ---------------------------------------------------------------- 5. Boss: the sorting lower bound

const DECKS = [
  { data: [7, 3, 11, 1, 9, 5, 12, 2, 8, 4, 10, 6], moves: "S7", branches: [{ at: 2, moves: "E2" }, { at: 5, moves: "W1" }] },
  { data: [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1], moves: "E8", branches: [{ at: 3, moves: "N2" }, { at: 6, moves: "S2" }] },
  { data: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], moves: "N6", branches: [{ at: 1, moves: "W2" }, { at: 4, moves: "E1" }] },
];
function mergeCount(xs: number[]): [number[], number] {
  if (xs.length <= 1) return [xs, 0];
  const mid = Math.floor(xs.length / 2);
  const [a, ca] = mergeCount(xs.slice(0, mid));
  const [b, cb] = mergeCount(xs.slice(mid));
  const out: number[] = [];
  let i = 0,
    j = 0,
    c = ca + cb;
  while (i < a.length && j < b.length) {
    c++;
    if (a[i] <= b[j]) out.push(a[i++]);
    else out.push(b[j++]);
  }
  return [[...out, ...a.slice(i), ...b.slice(j)], c];
}
const deckMap = (d: (typeof DECKS)[number]): TrailSpec => {
  const out: string[] = [];
  let fact = 1,
    lucky = 0;
  for (let n = 1; n <= 12; n++) {
    fact *= n;
    let q = 0;
    while (2 ** q < fact) q++;
    const c = mergeCount(d.data.slice(0, n))[1];
    if (c < q) lucky++;
    out.push(`${n} ${fact} ${q} ${c}`);
  }
  out.push(`lucky sizes: ${lucky}`);
  return { moves: d.moves, branches: d.branches, vars: { data: d.data }, out };
};
const MERGE = (count: string, start = "ca + cb") =>
  `def merge_sort(xs):\n    if len(xs) <= 1:\n        return xs, 0\n    mid = len(xs) // 2\n    a, ca = merge_sort(xs[:mid])\n    b, cb = merge_sort(xs[mid:])\n    out = []\n    i = j = 0\n    c = ${start}\n    while i < len(a) and j < len(b):\n${count}`;
const COUNT_EVERY =
  "        c += 1\n        if a[i] <= b[j]:\n            out.append(a[i])\n            i += 1\n        else:\n            out.append(b[j])\n            j += 1\n    return out + a[i:] + b[j:], c";
const COUNT_LEFT =
  "        if a[i] <= b[j]:\n            c += 1\n            out.append(a[i])\n            i += 1\n        else:\n            out.append(b[j])\n            j += 1\n    return out + a[i:] + b[j:], c";
const BOUND = (ask = "2 ** q < fact") =>
  `fact = 1\nlucky = 0\nfor n in range(1, 13):\n    fact *= n\n    q = 0\n    while ${ask}:\n        q += 1\n    s, c = merge_sort(data[:n])\n    if c < q:\n        lucky += 1\n    print(n, fact, q, c)\nprint("lucky sizes:", lucky)\n${WALK}`;
const BOSS_PROG = (merge: string, bound = BOUND()) => `${merge}\n\n${bound}`;

export const ISLAND_131: LevelDef[] = [
  // 1. Tutorial: find the witnesses c and n0, and let a loop check them
  {
    kind: "code",
    title: "Witnesses on the Shore",
    tag: "Tutorial",
    theme: "meadow",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["logic", "var"],
    mission:
      "Welcome to Asymptote Atoll! To prove f(n) = a*n + b is O(n) you need two witnesses: a constant c and a start n0 with f(n) <= c*n for every n >= n0. Use c = a + 1 and find the SMALLEST n0 that works. The starter is a working checker for 2n + 6: copy its idea for this map's a and b, and let the loop test every n up to 1000.",
    learn:
      "f = O(g) means: there are constants c > 0 and n0 with f(n) <= c*g(n) for ALL n >= n0. Omega(g) is the same with >=, and Theta(g) means both. A loop can test many n (it cannot prove all of them, but it catches a wrong witness fast).",
    ...maps(BIG_O.map(bigOMap)),
    palette: ["F", "while"],
    par: 13,
    py2Limits: { ticks: 60000 },
    starter: BIG_O_STARTER,
    solution: CHECKER("a + 1", "b", "a * n + b"),
    mustFail: [
      // the worked example left unchanged
      CHECKER("3", "6", "2 * n + 6"),
      // c = a: the leading constant alone can never cover the + b
      CHECKER("a", "b", "a * n + b"),
      // forgetting n0: small n break the inequality
      CHECKER("a + 1", "1", "a * n + b"),
      // off by one: one step too early
      CHECKER("a + 1", "b - 1", "a * n + b"),
    ],
    hints: [
      "Write the inequality for c = a + 1: a*n + b <= (a + 1)*n. Subtract a*n from both sides. What is left?",
      "It becomes b <= n. So which n is the first one that works, and why does the n just before it fail? Now find the three lines of the starter that still talk about 2n + 6.",
      "Change three lines: c = a + 1, n0 = b, and if a * n + b > c * n:. Keep the rest of the checker and the walk to the flag.",
    ],
    ai: {
      title: "Constants are real watts",
      body:
        "Big-O ignores constant factors, but the electricity meter does not. Two O(n) programs, one doing 4n steps and one doing 2n, are both linear, yet on the same chip the second uses about half the energy. Data centres used about 1.5 percent of the world's electricity in 2024 (IEA, 2025), so at that scale a factor of 2 is worth whole power stations.",
      question: "A does 4n + 10 steps and B does 2n + 500 steps. Both are O(n). For n = 1,000,000 on the same chip, which uses less energy?",
      options: ["B: about half the work of A", "A: its added constant is smaller", "Neither: both are O(n), so they are equal"],
      answer: 0,
      why: "A does about 4,000,010 steps and B about 2,000,500. Big-O says both grow linearly; for a real n the constant in front of n decides the energy.",
    },
  },
  // 2. Practice: count the steps of four loop shapes (a trace table)
  {
    kind: "predict",
    title: "Four Lagoon Loops",
    tag: "Practice",
    theme: "meadow",
    mission:
      "Four loops circle the lagoon, and count_steps(n) counts how often each inner line runs. Row n = 8 is done for you. Predict the step counts for n = 16 and n = 32 by reasoning about each loop's shape, then check the pattern: which column grows like log n, n, n log n and n squared?",
    learn:
      "Count a loop by its shape: doubling i runs log2(n) times; j from i to n runs n(n+1)/2 times; a halving size summed (n + n/2 + ...) is about 2n; n rounds of a halving loop are n*log2(n).",
    view: "py2",
    program: SHAPES,
    ask: "table",
    table: { cols: ["n", "doubling", "triangle", "halving", "inner_halving"], fill: [1, 2] },
    question: "Fill in the rows for n = 16 and n = 32.",
    heights: ["1111111", "1.....1", "1111111"],
    objects: ["E.f.C..", "C.....f", "..C.f.F"],
    hints: [
      "Use row n = 8 as your ruler: 3, 36, 15, 24. For each column, ask what happens to the count when n doubles.",
      "Doubling i: one more round each time n doubles. Triangle: n + (n - 1) + ... + 1 = n(n+1)/2. Halving: n + n/2 + ... + 1 = 2n - 1. Inner halving: n rounds of log2(n).",
      "For n = 16: 4, 16*17/2, 2*16 - 1, 16*4. For n = 32: 5, 32*33/2, 2*32 - 1, 32*5.",
    ],
    ai: {
      title: "Shape beats speed",
      body:
        "For n = 1,000,000 an n log n loop does about 20 million steps, while an n squared loop does a trillion: around 50,000 times more work, and roughly that much more energy. A chip twice as fast can at best halve the time; a better loop shape can remove almost all of the work.",
      question: "Your n squared program on a big data set is slow and power-hungry. What usually helps most?",
      options: ["A chip that is twice as fast", "An algorithm with a smaller growth rate", "Running it at night"],
      answer: 1,
      why: "Faster hardware only divides the work by a constant. Changing n squared to n log n divides it by a factor that keeps growing with n.",
    },
  },
  // 3. Twist: write the recurrence and compare it with n log2 n
  {
    kind: "code",
    title: "Unrolling the Tide",
    tag: "Twist",
    theme: "meadow",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["recursion", "param"],
    mission:
      "Merge sort's cost follows T(n) = 2*T(n/2) + n, with T(1) = base (each map has its own base). Write T(n) as a recursive function, and lg(n) for the whole-number log2 of a power of two. For every n in sizes, print n, T(n) and n * lg(n) on one line. Compare the two columns: what does the base add?",
    learn:
      "Unroll the recurrence: T(n) = 2T(n/2) + n = 4T(n/4) + 2n = ... = n*T(1) + n*log2(n). There are log2(n) levels and each level costs n, so T(n) = Theta(n log n).",
    ...maps(RECUR.map(recurMap)),
    palette: ["F", "while"],
    par: 14,
    solution: RECUR_PROG(),
    mustFail: [
      // only one half is sorted: T(n/2) + n is about 2n, not n log n
      RECUR_PROG("T(n // 2) + n"),
      // the merge is counted as one step instead of n
      RECUR_PROG("2 * T(n // 2) + 1"),
      // the base case is always 0, so the maps with a base cost go wrong
      RECUR_PROG(undefined, undefined, "0"),
      // lg counts one halving too many
      RECUR_PROG(undefined, "n >= 1"),
    ],
    hints: [
      "Two functions: T(n) with a base case for n == 1, and lg(n) that counts how many times n can be halved before it reaches 1.",
      "T: if n == 1, return base; otherwise return 2 * T(n // 2) + n. lg: k = 0, and while n > 1, halve n with //= and add 1 to k.",
      "Then for n in sizes: print(n, T(n), n * lg(n)), and walk to the flag with while not at_flag(): forward().",
    ],
    ai: {
      title: "The energy bill of training",
      body:
        "Researchers estimated that training GPT-3 in 2020 used about 1,300 megawatt-hours of electricity (Patterson et al., 2021), roughly what 120 US homes use in a year. Training repeats the same computation trillions of times, so every saving per step is multiplied enormously.",
      question: "Why does a 10 percent saving per step matter so much when training a large model?",
      options: ["The saving is multiplied by an enormous number of steps", "Each single step takes several seconds", "It does not matter for large models"],
      answer: 0,
      why: "Total energy is roughly energy per step times the number of steps. With trillions of steps, 10 percent less per step is 10 percent of a huge bill.",
    },
  },
  // 4. Debug: two functions that claim O(1) extra space but do not
  {
    kind: "code",
    title: "The Space Claim",
    tag: "Debug",
    theme: "meadow",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["recursion", "list", "algo"],
    mission:
      "A library promises that reverse(xs) and total(xs, i) both use O(1) extra space. Both claims are false! reverse builds a whole new list, and total makes one recursive call per item, so its call stack grows to O(n). Nano's memory counter is strict: a new list may hold at most 40 items, the stack holds at most 60 calls, and the readings list is longer than both. Rewrite both functions to use O(1) extra space; the memory check at the bottom must stay as it is.",
    learn:
      "Extra space counts everything beyond the input: a copied list is O(n), and so is a recursion n calls deep, because every call waits on the stack. Two index variables that swap from the ends inward, or a running total in a loop, are O(1).",
    ...maps(READINGS.map(readingMap)),
    palette: ["F", "while"],
    par: 17,
    py2Ban: ["reversed", ".reverse", "sum"],
    py2Limits: { size: 40 },
    starter: DEBUG_PROG(REV_COPY, SUM_REC),
    solution: DEBUG_PROG(REV_SWAP, SUM_LOOP),
    mustFail: [
      // only the stack fixed: the copy never reaches the caller's list
      DEBUG_PROG(REV_COPY, SUM_LOOP),
      // still builds the copy, then writes it back: in place at the end, but O(n) extra on the way
      DEBUG_PROG(`${REV_COPY.replace("    return out", "    for k in range(len(xs)):\n        xs[k] = out[k]")}`, SUM_LOOP),
      // only the reverse fixed: the recursion still overflows the stack
      DEBUG_PROG(REV_SWAP, SUM_REC),
      // swapping over the WHOLE list swaps every pair twice, so nothing changes
      DEBUG_PROG("def reverse(xs):\n    n = len(xs)\n    for i in range(n):\n        xs[i], xs[n - 1 - i] = xs[n - 1 - i], xs[i]", SUM_LOOP),
      // a slice makes a new list and only renames the local variable
      DEBUG_PROG("def reverse(xs):\n    xs = xs[::-1]", SUM_LOOP),
    ],
    hints: [
      "Run it and read each error: which line builds a list that grows as long as the input, and which line calls itself once per item? Also notice that alias is a second name for the SAME list, so it only changes if reverse changes that list itself.",
      "For total, replace the recursion with a loop and a running sum s. For reverse, use two positions: i at the start and j at the end, swap xs[i] and xs[j], then move them towards each other.",
      "reverse: i = 0, j = len(xs) - 1, while i < j: xs[i], xs[j] = xs[j], xs[i]; i += 1; j -= 1. total: s = 0, for k in range(i, len(xs)): s += xs[k], then return s.",
    ],
    ai: {
      title: "Moving data costs energy",
      body:
        "On a chip, fetching a number from main memory (DRAM) can use hundreds or even thousands of times more energy than adding two numbers (Horowitz, 2014). Copying big lists, or an AI model streaming billions of weights from memory, pays for every byte moved. In-place algorithms save memory and often energy too.",
      question: "You must reverse a list of a billion readings. Which choice most likely saves energy?",
      options: ["Swap the items in place", "Copy the list first, just to be safe", "Print every item while reversing"],
      answer: 0,
      why: "Swapping in place touches each item about once and needs no second billion-item list, so far less data is moved through memory.",
    },
  },
  // 5. Boss: n!, ceil(log2 n!) and merge sort's measured comparisons
  {
    kind: "code",
    title: "Twenty Questions, Twelve Shells",
    tag: "Boss",
    theme: "meadow",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["recursion", "algo", "tuple"],
    mission:
      "Boss! n shells can lie in n! orders, and every comparison is one yes/no question, so a sort needs q questions with 2**q >= n! in the worst case. For n = 1 to 12, print n, n!, the smallest such q (that is ceil(log2 n!)), and the comparisons merge sort really makes on data[:n]. Last, print lucky sizes: and how many n had fewer comparisons than q.",
    learn:
      "Lower bound: a comparison sort is a yes/no decision tree with at least n! leaves, so its height is at least ceil(log2 n!) = Omega(n log n). Merge sort's worst case is close to it, so it is asymptotically optimal; a lucky input can need fewer, the worst case cannot.",
    ...maps(DECKS.map(deckMap)),
    palette: ["F", "while"],
    par: 32,
    solution: BOSS_PROG(MERGE(COUNT_EVERY)),
    mustFail: [
      // floor instead of ceil: 2**q may still be smaller than n!
      BOSS_PROG(MERGE(COUNT_EVERY), BOUND("2 ** (q + 1) <= fact")),
      // only counts a comparison when the left item wins
      BOSS_PROG(MERGE(COUNT_LEFT)),
      // forgets the comparisons made inside the two halves
      BOSS_PROG(MERGE(COUNT_EVERY, "0")),
    ],
    hints: [
      "Three parts: merge_sort(xs) that returns the sorted list AND its comparison count, a running n! in a for loop, and a while loop that finds q.",
      "merge_sort: the base case returns xs, 0. Otherwise c starts at ca + cb (the halves' counts) and grows by 1 every time the merge compares a[i] with b[j], whichever side wins.",
      "In the main loop: fact *= n, q = 0, while 2 ** q < fact: q += 1, then s, c = merge_sort(data[:n]); if c < q add 1 to lucky; print(n, fact, q, c). After the loop print(\"lucky sizes:\", lucky).",
    ],
    ai: {
      title: "Faster, so we compute more?",
      body:
        "In 1865 the economist William Stanley Jevons noticed that more efficient steam engines made Britain burn MORE coal, because cheaper power was used for more things. Computing may follow the same pattern: efficient algorithms and chips cut the energy per task, and then people run far more tasks, such as ever bigger AI models.",
      question: "Should AI companies have to publish how much energy training and running their models uses?",
      options: ["Yes, always", "Only for the biggest models", "No, it should be their choice"],
      answer: -1,
      why: "There is no single right answer. Open numbers help people compare and push for efficiency, but reporting has costs and companies may see the figures as secrets.",
      whyEach: [
        "Open energy numbers let users, researchers and governments compare models and reward efficient ones.",
        "A middle path: the biggest models use the most energy, so rules could focus there and keep small projects simple.",
        "A fair view: companies may treat the numbers as trade secrets, though the public then has to trust them without data.",
      ],
    },
  },
];
