// Island 166 "Recurrence Rapids" (Y4, island 2 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Divide and conquer analysis: the master theorem, quickselect, Karatsuba and closest pair
// Strands: ALG, MTH. Theme: maze. Full brief: docs/botopia-islands.json ("166").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 166.
//   1. Tutorial (NEW_KIND:predict, predict-output): Choose mode: 4 recurrences; pick each solution, then a counting program confirms.
//   2. Practice (py2, write-program): Multiply digit-list numbers with Karatsuba; print the result and multiplication count vs the school method.
//   3. Twist (py2, write-program): Divide-and-conquer closest pair on 64 points (integer squared distances); print the pair and the comparison count.
//   4. Debug (py2, fix-bug): The partition loses the pivot and recursion goes to the wrong side. Fix both (first-element pivot, stated).
//   5. Boss (py2, mini-project): Quickselect the median of 199 rapid depths with median-of-3 pivots; print the median and comparisons; Nano rows to that depth.
//
// Notes:
// - Tutorial: a predict level asks one question, so "pick each solution" is one choose question whose
//   answers are the printed doubling ratios of all 4 recurrences. The counting program is the confirmation:
//   it counts T(n) for n = 1024 and 2048 and prints how many times bigger the work gets when n doubles,
//   which is 2^c for Theta(n^c) (and a little more than 2^d when the log factor appears).
// - Practice multiplies the digit lists as polynomials: the middle product uses digit-by-digit sums
//   (a "digit" may then be bigger than 9), which keeps every list the same power-of-two length and still
//   gives the right value, because a digit list's value is linear in its digits. So the count is exactly
//   3^k single-digit products, against n * n for the school method. Products past 2^53 need py2Mode "uni".
// - Every printed answer below is worked out in TypeScript by the same algorithm as the reference, so the
//   maps, the data and the expected lines always agree. All depths are distinct, so the median-of-3 rule
//   never meets a tie.
import type { LevelDef, PyData } from "../levels.ts";
import { trails, type TrailSpec } from "./trail.ts";

// ---------------------------------------------------------------- helpers

/** small seeded random numbers, so the maps are the same every time */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** n distinct whole numbers from lo..hi, in random order */
function distinct(r: () => number, n: number, lo: number, hi: number): number[] {
  const pool = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}

// ---- Practice: Karatsuba on digit lists

function karaMap(moves: string, x: number[], y: number[]): TrailSpec {
  const n = x.length;
  const k = Math.round(Math.log2(n));
  if (2 ** k !== n || y.length !== n) throw new Error("karatsuba map: both lists need the same power-of-two length");
  const product = BigInt(x.join("")) * BigInt(y.join(""));
  return { moves, vars: { x, y }, out: [String(product), `karatsuba ${3 ** k}`, `school ${n * n}`] };
}

// ---- Twist: closest pair

type Pt = [number, number];
type Best = [number, Pt | null, Pt | null];

function closestPair(pts: Pt[]) {
  let count = 0;
  const check = (p: Pt, q: Pt, best: Best): Best => {
    count++;
    const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
    if (d < best[0]) return p[0] < q[0] ? [d, p, q] : [d, q, p];
    return best;
  };
  const solve = (ps: Pt[]): Best => {
    const n = ps.length;
    let best: Best = [10 ** 9, null, null];
    if (n <= 3) {
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) best = check(ps[i], ps[j], best);
      return best;
    }
    const mid = Math.floor(n / 2);
    const midx = ps[mid][0];
    best = solve(ps.slice(0, mid));
    const right = solve(ps.slice(mid));
    if (right[0] < best[0]) best = right;
    const strip = ps.filter((p) => (p[0] - midx) ** 2 < best[0]).sort((a, b) => a[1] - b[1]);
    for (let i = 0; i < strip.length; i++)
      for (let j = i + 1; j < strip.length; j++) {
        if ((strip[j][1] - strip[i][1]) ** 2 >= best[0]) break;
        best = check(strip[i], strip[j], best);
      }
    return best;
  };
  const best = solve(pts);
  return { best, count };
}

/** n points with distinct x (sorted by x) and one unique closest pair; `across` = that pair sits on both
 *  sides of the first split, so skipping the strip finds the wrong pair */
function pointsMap(moves: string, seed: number, n: number, across: boolean): TrailSpec {
  for (let s = seed; s < seed + 5000; s++) {
    const r = rng(s);
    const xs = distinct(r, n, 0, 299).sort((a, b) => a - b);
    const pts: Pt[] = xs.map((x) => [x, Math.floor(r() * 300)]);
    const ds: number[] = [];
    let bi = 0,
      bj = 0;
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const d = (pts[i][0] - pts[j][0]) ** 2 + (pts[i][1] - pts[j][1]) ** 2;
        if (!ds.length || d < Math.min(...ds)) [bi, bj] = [i, j];
        ds.push(d);
      }
    const min = Math.min(...ds);
    if (ds.filter((d) => d === min).length !== 1) continue;
    const mid = Math.floor(n / 2);
    if (across !== (bi < mid && bj >= mid)) continue;
    const { best, count } = closestPair(pts);
    if (best[0] !== min) throw new Error("closest pair mirror is wrong");
    const show = (p: Pt) => `[${p[0]}, ${p[1]}]`;
    return { moves, vars: { pts: pts as PyData }, out: [`${show(best[1]!)} ${show(best[2]!)}`, `squared distance ${best[0]}`, `comparisons ${count}`] };
  }
  throw new Error("no point set found");
}

// ---- Debug and Boss: quickselect with a Lomuto partition

function quickselect(data: number[], k: number, median3: boolean) {
  const xs = [...data];
  let comps = 0;
  const pickMid = (lo: number, hi: number) => {
    const mid = Math.floor((lo + hi) / 2);
    const trio = [lo, mid, hi].map((i) => [xs[i], i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return trio[1][1];
  };
  const partition = (lo: number, hi: number) => {
    if (median3) {
      const m = pickMid(lo, hi);
      [xs[lo], xs[m]] = [xs[m], xs[lo]];
    }
    const pivot = xs[lo];
    let i = lo;
    for (let j = lo + 1; j <= hi; j++) {
      comps++;
      if (xs[j] < pivot) {
        i++;
        [xs[i], xs[j]] = [xs[j], xs[i]];
      }
    }
    [xs[lo], xs[i]] = [xs[i], xs[lo]];
    return i;
  };
  let lo = 0,
    hi = xs.length - 1;
  for (;;) {
    const p = partition(lo, hi);
    if (p === k) break;
    if (k < p) hi = p - 1;
    else lo = p + 1;
  }
  if (xs[k] !== [...data].sort((a, b) => a - b)[k]) throw new Error("quickselect mirror is wrong");
  return { value: xs[k], comps };
}

function debugMap(moves: string, seed: number, n: number, k: number): TrailSpec {
  const depths = distinct(rng(seed), n, 2, 99);
  const { value, comps } = quickselect(depths, k, false);
  return { moves, vars: { depths, k }, out: [`value ${value}`, `comparisons ${comps}`] };
}

/** the rapids get deeper downstream, with some local mixing: nearly sorted, which is exactly what makes a
 *  first-element pivot slow. Nano rows one tile per metre of the median depth (depths are in cm). */
function bossMap(dir: "E" | "S" | "N", seed: number, n: number, lo: number, hi: number): TrailSpec {
  const r = rng(seed);
  const depths = distinct(r, n, lo, hi).sort((a, b) => a - b);
  for (let t = 0; t < n; t++) {
    const i = Math.floor(r() * (n - 3));
    const j = i + 1 + Math.floor(r() * 3);
    [depths[i], depths[j]] = [depths[j], depths[i]];
  }
  const { value, comps } = quickselect(depths, Math.floor(n / 2), true);
  return { moves: `${dir}${Math.floor(value / 100)}`, vars: { depths }, out: [`median ${value}`, `comparisons ${comps}`] };
}

// ---------------------------------------------------------------- programs

const WALK = "while not at_flag():\n    forward()";
const FOLLOW = "while not at_flag():\n    if path_ahead():\n        forward()\n    elif path_left():\n        left()\n    else:\n        right()";

// Tutorial
const DOUBLING =
  'def work(a, d, n):\n    t = 1\n    size = 1\n    while size < n:\n        size = size * 2\n        t = a * t + size ** d\n    return t\n\nfor name, a, d in [("merge", 2, 1), ("select", 1, 1), ("karatsuba", 3, 1), ("school", 4, 1)]:\n    small = work(a, d, 1024)\n    big = work(a, d, 2048)\n    r = (20 * big + small) // (2 * small)\n    print(name, "x" + str(r // 10) + "." + str(r % 10))';

// Practice
const KARA = (mid: string) =>
  `count = 0\n\ndef kara(xs, ys):\n    global count\n    n = len(xs)\n    if n == 1:\n        count += 1\n        return xs[0] * ys[0]\n    h = n // 2\n    a, b = xs[:h], xs[h:]\n    c, d = ys[:h], ys[h:]\n    hi = kara(a, c)\n    lo = kara(b, d)\n${mid}\n    return hi * 10 ** (2 * h) + mid * 10 ** h + lo\n\nprint(kara(x, y))\nprint("karatsuba", count)\nprint("school", len(x) ** 2)\n${FOLLOW}`;
const KARA_OK = KARA("    mid = kara([a[i] + b[i] for i in range(h)], [c[i] + d[i] for i in range(h)]) - hi - lo");

// Twist
const CHECK =
  "count = 0\n\ndef check(p, q, best):\n    global count\n    count += 1\n    d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2\n    if d < best[0]:\n        return (d, min(p, q), max(p, q))\n    return best";
const REPORT_PAIR = 'd, p, q = closest(pts)\nprint(p, q)\nprint("squared distance", d)\nprint("comparisons", count)\n' + WALK;
const CLOSEST = (strip: string) =>
  `${CHECK}\n\ndef closest(ps):\n    n = len(ps)\n    best = (10 ** 9, [], [])\n    if n <= 3:\n        for i in range(n):\n            for j in range(i + 1, n):\n                best = check(ps[i], ps[j], best)\n        return best\n    mid = n // 2\n    midx = ps[mid][0]\n    best = closest(ps[:mid])\n    other = closest(ps[mid:])\n    if other[0] < best[0]:\n        best = other\n${strip}    return best\n\n${REPORT_PAIR}`;
const STRIP = (stop: boolean) =>
  "    strip = [p for p in ps if (p[0] - midx) ** 2 < best[0]]\n    strip.sort(key=lambda p: p[1])\n    for i in range(len(strip)):\n        for j in range(i + 1, len(strip)):\n" +
  (stop ? "            if (strip[j][1] - strip[i][1]) ** 2 >= best[0]:\n                break\n" : "") +
  "            best = check(strip[i], strip[j], best)\n";

// Debug
const PARTITION = (swapBack: boolean, pick = "") =>
  `def partition(xs, lo, hi):\n    global comps\n${pick}    pivot = xs[lo]\n    i = lo\n    for j in range(lo + 1, hi + 1):\n        comps += 1\n        if xs[j] < pivot:\n            i += 1\n            xs[i], xs[j] = xs[j], xs[i]\n` +
  (swapBack ? "    xs[lo], xs[i] = xs[i], xs[lo]\n" : "") +
  "    return i";
const SELECT = (side: string) =>
  `def select(xs, lo, hi, k):\n    p = partition(xs, lo, hi)\n    if k == p:\n        return xs[p]\n    if ${side}:\n        return select(xs, lo, p - 1, k)\n    return select(xs, p + 1, hi, k)`;
const QS = (swapBack: boolean, side: string) =>
  `comps = 0\n\n${PARTITION(swapBack)}\n\n${SELECT(side)}\n\nprint("value", select(depths, 0, len(depths) - 1, k))\nprint("comparisons", comps)\n${FOLLOW}`;

// Boss
const MEDIAN3 =
  "def median3(xs, lo, hi):\n    mid = (lo + hi) // 2\n    trio = sorted([(xs[lo], lo), (xs[mid], mid), (xs[hi], hi)])\n    return trio[1][1]";
const PICK_M3 = "    m = median3(xs, lo, hi)\n    xs[lo], xs[m] = xs[m], xs[lo]\n";
const PICK_MID = "    m = (lo + hi) // 2\n    xs[lo], xs[m] = xs[m], xs[lo]\n";
const ROW = 'med = select(depths, 0, len(depths) - 1, len(depths) // 2)\nprint("median", med)\nprint("comparisons", comps)\nfor i in range(med // 100):\n    forward()';
const BOSS = (pick: string, select = SELECT("k < p")) => `comps = 0\n\n${MEDIAN3}\n\n${PARTITION(true, pick)}\n\n${select}\n\n${ROW}`;
const QUICKSORT =
  "def select(xs, lo, hi, k):\n    if lo >= hi:\n        return xs[k]\n    p = partition(xs, lo, hi)\n    select(xs, lo, p - 1, k)\n    select(xs, p + 1, hi, k)\n    return xs[k]";

// ---------------------------------------------------------------- maps

const K1 = karaMap("E3 S2 E3 N2 E2", [7, 3, 0, 5, 9, 2, 6, 1], [4, 8, 1, 6, 2, 0, 9, 3]);
const K2 = karaMap("S3 E4 S2", [9, 9, 9, 9], [9, 9, 9, 9]);
const K3 = karaMap("E2 N3 E3 S3 E2", [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8, 9, 7, 9, 3], [2, 7, 1, 8, 2, 8, 1, 8, 2, 8, 4, 5, 9, 0, 4, 5]);

const C1 = pointsMap("E9", 166, 64, true);
const C2 = pointsMap("S7", 1660, 50, false);
const C3 = pointsMap("N8", 16600, 36, true);

const D1 = debugMap("E3 S3 E2 N2 E2", 21, 15, 7);
const D2 = debugMap("S2 E3 S2 W2 S2", 33, 18, 3);
const D3 = debugMap("E4 N3 E3", 47, 21, 15);

const B1 = bossMap("E", 199, 199, 500, 2500);
const B2 = bossMap("S", 151, 151, 700, 2100);
const B3 = bossMap("N", 99, 99, 400, 1900);

// ---------------------------------------------------------------- levels

export const ISLAND_166: LevelDef[] = [
  {
    kind: "predict",
    title: "Four Rapids, One Theorem",
    tag: "Tutorial",
    theme: "maze",
    mission:
      "Welcome to Recurrence Rapids! Four divide-and-conquer algorithms split a problem of size n into halves. work(a, d, n) counts the steps of T(n) = a·T(n/2) + n^d with T(1) = 1: merge sort is 2T(n/2) + n, quickselect on a lucky split is T(n/2) + n, Karatsuba is 3T(n/2) + n and school-style splitting is 4T(n/2) + n. The program counts the work for n = 1024 and n = 2048 and prints how many times bigger it gets when n doubles. Use the master theorem to pick the right output, then run it to confirm.",
    learn:
      "Master theorem for T(n) = a·T(n/b) + n^d: if a < b^d the top level wins, Θ(n^d); if a = b^d every level costs the same, Θ(n^d log n); if a > b^d the leaves win, Θ(n^(log_b a)). For Θ(n^c), doubling n multiplies the work by 2^c.",
    view: "py2",
    program: DOUBLING,
    ask: "choose",
    question: "What does the counting program print?",
    choices: [
      "merge x2.2\nselect x2.0\nkaratsuba x3.0\nschool x4.0",
      "merge x2.2\nselect x2.0\nkaratsuba x4.0\nschool x4.0",
      "merge x2.0\nselect x2.2\nkaratsuba x3.0\nschool x4.0",
      "merge x2.2\nselect x1.0\nkaratsuba x3.0\nschool x4.0",
    ],
    ...trails({ moves: "E3 N2 E3 S2 E2" }),
    hints: [
      "Here b = 2 and d = 1 every time, so b^d = 2. Compare a with 2 for each recurrence: smaller, equal or bigger?",
      "select (a = 1 < 2) is Θ(n): doubling gives about x2. merge (a = 2 = 2) is Θ(n log n): a bit more than x2, because log n grows too. karatsuba (a = 3) and school (a = 4) are leaf-heavy: Θ(n^(log2 a)).",
      "For Θ(n^(log2 a)), doubling n multiplies the work by exactly a. So karatsuba gives x3.0 and school x4.0, merge x2.2 and select x2.0.",
    ],
    ai: {
      title: "A theorem with a famous name",
      body:
        "In 1980 Jon Bentley, Dorothea Haken and James Saxe published a general method for solving divide-and-conquer recurrences. The 1990 textbook by Cormen, Leiserson and Rivest called it the master theorem, and the name stuck. It lets you read an algorithm's growth straight from a, b and d, with no long sums.",
      question: "Why is a recurrence like T(n) = 2T(n/2) + n useful before you write any code?",
      options: [
        "It tells you the program has no bugs",
        "It predicts how the running time grows with n, so you can compare designs early",
        "It gives the exact running time in seconds on any computer",
      ],
      answer: 1,
      why: "A recurrence describes how the work grows, not the seconds on one machine, and it says nothing about bugs. Growth rates are what decide which design still works when n gets huge.",
    },
  },
  {
    kind: "code",
    title: "Three Products, Not Four",
    tag: "Practice",
    theme: "maze",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["recursion", "list", "comp"],
    mission:
      "Multiply two big numbers given as digit lists, most significant digit first (x and y, the same power-of-two length). Write kara(xs, ys) with Karatsuba's trick: split each list into a high half and a low half (a, b and c, d), then make only THREE recursive products: hi = a·c, lo = b·d and mid = (a+b)·(c+d) − hi − lo, where a+b is the digit-by-digit sum (a 'digit' may then be bigger than 9, and that's fine). A list of length 1 is one single-digit product: count it. Print the product, then karatsuba and the count, then school and the n·n products the school method needs. Nano's maze walk at the end is ready.",
    learn:
      "Karatsuba replaces 4 half-size products with 3, so T(n) = 3T(n/2) + O(n) = Θ(n^(log2 3)) ≈ Θ(n^1.585). For 16 digits that is 81 single-digit products instead of 256, and the gap keeps growing with n.",
    ...trails(K1, K2, K3),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 24,
    starter:
      'count = 0\n\ndef kara(xs, ys):\n    global count\n    n = len(xs)\n    # base case: one digit each -> one product (count it)\n    # split into halves a, b (of xs) and c, d (of ys)\n    # three recursive products: hi, lo and the middle one\n    return 0\n\nprint(kara(x, y))\nprint("karatsuba", count)\nprint("school", len(x) ** 2)\n' +
      FOLLOW,
    solution: KARA_OK,
    mustFail: [
      // plain divide and conquer: four half-size products, so the count is n * n again
      KARA("    mid = kara(a, d) + kara(b, c)"),
      // forgetting to take hi and lo out of the middle product
      KARA("    mid = kara([a[i] + b[i] for i in range(h)], [c[i] + d[i] for i in range(h)])"),
      // the school method: every digit times every digit
      `count = 0\nresult = 0\nfor i in range(len(x)):\n    for j in range(len(y)):\n        count += 1\n        result += x[i] * y[j] * 10 ** (2 * len(x) - 2 - i - j)\nprint(result)\nprint("karatsuba", count)\nprint("school", len(x) ** 2)\n${FOLLOW}`,
    ],
    hints: [
      "Base case first: if n == 1, add 1 to count and return xs[0] * ys[0]. Otherwise h = n // 2, and the halves are xs[:h], xs[h:], ys[:h], ys[h:].",
      "hi = kara(a, c) and lo = kara(b, d). The digit-by-digit sum of a and b is [a[i] + b[i] for i in range(h)], and the same for c and d.",
      "mid = kara(sum of a and b, sum of c and d) - hi - lo. Then put the pieces back: return hi * 10 ** (2 * h) + mid * 10 ** h + lo.",
    ],
    ai: {
      title: "A student beat a famous guess",
      body:
        "In 1960 the great mathematician Andrey Kolmogorov guessed that multiplying two n-digit numbers needs about n² digit products. Within a week, Anatoly Karatsuba, a 23-year-old student at his seminar, found the three-product trick. Splitting cleverly made the problem easier, and it opened a whole field of fast multiplication.",
      question: "What made Karatsuba's method faster than the school method?",
      options: [
        "It used a faster computer",
        "It reused one product to save a fourth recursive multiplication at every split",
        "It skipped the digits that are 0",
      ],
      answer: 1,
      why: "The saving is in the algorithm, not the machine: 3 products instead of 4 at every level of the split adds up to n^1.585 instead of n².",
    },
  },
  {
    kind: "code",
    title: "Closest Rocks in the Rapids",
    tag: "Twist",
    theme: "maze",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["recursion", "tuple", "lambda"],
    py2Limits: { ticks: 200000 },
    mission:
      "Nano must find the two rocks closest together, so it can stretch a rope between them. pts holds the rocks as [x, y] (64 on the first map), sorted by x, with all x values different. check(p, q, best) is ready: it counts one comparison and returns the better of best and the pair (p, q). Write closest(ps) by divide and conquer: up to 3 points, check every pair; otherwise split at mid = n // 2, solve both halves, keep the better result, then check the strip: the points whose squared x-distance to ps[mid][0] is below the best squared distance, sorted by y. For each strip point, check the points after it, and stop (break) as soon as the y-gap squared reaches the best. Print the pair, the squared distance and the comparisons.",
    learn:
      "Closest pair by divide and conquer: solve both halves, then only points near the dividing line can beat the best, and in y order each one needs only a few neighbours. T(n) = 2T(n/2) + O(n log n) with the strip sort, far fewer comparisons than all n(n−1)/2 pairs.",
    ...trails(C1, C2, C3),
    palette: ["F", "while"],
    par: 36,
    starter: `${CHECK}\n\ndef closest(ps):\n    n = len(ps)\n    best = (10 ** 9, [], [])\n    # up to 3 points: check every pair\n    # otherwise: split at mid, solve both halves, keep the better result\n    # then build the strip, sort it by y, and check close pairs (break on a big y-gap)\n    return best\n\n${REPORT_PAIR}`,
    solution: CLOSEST(STRIP(true)),
    mustFail: [
      // brute force: every pair is compared, so the comparison count is n(n-1)/2
      `${CHECK}\n\ndef closest(ps):\n    best = (10 ** 9, [], [])\n    for i in range(len(ps)):\n        for j in range(i + 1, len(ps)):\n            best = check(ps[i], ps[j], best)\n    return best\n\n${REPORT_PAIR}`,
      // forgetting the strip: misses the closest pair when it lies across the dividing line
      CLOSEST(""),
      // a strip without the early stop: right pair, but it compares far too many points
      CLOSEST(STRIP(false)),
    ],
    hints: [
      "Start with the base case: if n <= 3, loop i over range(n) and j over range(i + 1, n), and do best = check(ps[i], ps[j], best). Then the split: mid = n // 2, midx = ps[mid][0], and solve ps[:mid] and ps[mid:].",
      "Keep the better half result (compare the [0] items, the squared distances). The strip is [p for p in ps if (p[0] - midx) ** 2 < best[0]], then strip.sort(key=lambda p: p[1]).",
      "for i in range(len(strip)): for j in range(i + 1, len(strip)): if (strip[j][1] - strip[i][1]) ** 2 >= best[0]: break, otherwise best = check(strip[i], strip[j], best). Return best.",
    ],
    ai: {
      title: "Nearest neighbours power AI search",
      body:
        "Many AI tools turn photos, songs or sentences into points in space, then answer questions by finding the nearest points. Checking every point is too slow for millions of them, so systems split space into regions, an idea that goes back to Jon Bentley's k-d tree from 1975, and only look in the regions that could hold a closer point.",
      question: "Why does splitting space help a nearest-neighbour search?",
      options: [
        "Whole regions can be skipped because they are too far away to hold a closer point",
        "Splitting makes every distance smaller",
        "It lets the computer guess the answer without measuring",
      ],
      answer: 0,
      why: "Like the strip in this level: once you know a best distance, anything farther than that across the dividing line can be ignored without checking it.",
    },
  },
  {
    kind: "code",
    title: "The Vanishing Pivot",
    tag: "Debug",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["recursion", "list", "algo"],
    mission:
      "This quickselect should find the k-th smallest depth in depths (k counts from 0) with a Lomuto partition and the FIRST element as the pivot. It has two bugs. The partition loses the pivot: it never moves it to its final place, so the index it returns is wrong. And select sometimes searches the wrong side of the pivot, so the k-th smallest is never found. Fix both, so it prints the value and how many comparisons the partitions made. Nano's maze walk at the end is fine.",
    learn:
      "After a correct partition the pivot sits at index p, with smaller values on its left and bigger on its right. Then quickselect recurses into ONE side only: left if k < p, right if k > p, done if k == p. On average that is n + n/2 + n/4 + ... = O(n) comparisons.",
    ...trails(D1, D2, D3),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 28,
    starter: QS(false, "k > p"),
    solution: QS(true, "k < p"),
    mustFail: [
      // only the pivot swap fixed: still searching the wrong side
      QS(true, "k > p"),
      // only the side fixed: the pivot is still lost
      QS(false, "k < p"),
    ],
    hints: [
      "Trace map 1 by hand for one partition. After the for loop, where is the pivot? It is still at xs[lo], but the function returns i as if the pivot were there.",
      "Add the missing swap after the loop: xs[lo], xs[i] = xs[i], xs[lo]. Now xs[i] really is the pivot, at its sorted place.",
      "In select, the condition for going left must be k < p: the k-th smallest is then among the smaller values. Change if k > p: to if k < p:.",
    ],
    ai: {
      title: "Hoare's FIND, 1961",
      body:
        "Tony Hoare invented quicksort around 1959 and published FIND, the first quickselect, in 1961. Both rest on one partition step. A fixed pivot rule has a weakness: in 1999 Doug McIlroy showed an 'adversary' that builds inputs to make such a quicksort take quadratic time, which matters when attackers choose the input.",
      question: "How can a program defend against inputs built to trigger a bad pivot every time?",
      options: [
        "Always use the first element, because it is fastest",
        "Choose the pivot at random, so the attacker cannot predict it",
        "Sort the input first, then quickselect it",
      ],
      answer: 1,
      why: "If an attacker cannot predict the pivot, no input they build is bad every time. McIlroy's adversary also beats fixed 'smarter' rules like median-of-3, so only randomness (or a guaranteed-linear rule) truly defends. Sorting first would already answer the question, at O(n log n) cost.",
    },
  },
  {
    kind: "code",
    title: "The Median of the Rapids",
    tag: "Boss",
    theme: "maze",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["recursion", "tuple", "algo"],
    py2Limits: { ticks: 200000 },
    mission:
      "Nano measured the depths (in cm) down the rapids: 199 of them on the first map. They get deeper downstream, so the list is NEARLY sorted, which makes a first-element pivot slow. Find the median, the value at index len(depths) // 2 in sorted order, with quickselect: median3(xs, lo, hi) returns the index of the middle value of xs[lo], xs[mid] and xs[hi], where mid = (lo + hi) // 2. The partition swaps that index to lo, then runs the Lomuto partition from the Debug level (count one comparison per element compared with the pivot). select recurses into one side only. Print the median and the comparisons, then Nano rows one tile per whole metre (median // 100).",
    learn:
      "Median-of-3 picks a pivot near the middle on sorted or nearly sorted data, where the first element is the worst choice. Quickselect then stays close to O(n) expected comparisons instead of O(n²), and you never sort the whole list.",
    ...trails(B1, B2, B3),
    palette: ["F", "while"],
    par: 30,
    starter:
      "comps = 0\n\ndef median3(xs, lo, hi):\n    # index of the middle value of xs[lo], xs[mid], xs[hi]\n    return lo\n\ndef partition(xs, lo, hi):\n    global comps\n    # swap the median-of-3 pivot to lo, then the Lomuto partition\n    return lo\n\ndef select(xs, lo, hi, k):\n    # partition, then stop at k or recurse into ONE side\n    return xs[k]\n\n" +
      ROW,
    solution: BOSS(PICK_M3),
    mustFail: [
      // first-element pivot: correct median, but many more comparisons on nearly sorted data
      BOSS(""),
      // the middle element alone is not the median of three
      BOSS(PICK_MID),
      // sorting everything (quicksort) instead of selecting: both sides are partitioned
      BOSS(PICK_M3, QUICKSORT),
    ],
    hints: [
      "Write three functions: median3, partition and select. select is the fixed one from the Debug level; partition is too, with two new lines at the top that move the median-of-3 pivot to lo.",
      "median3: mid = (lo + hi) // 2, then sort the three pairs (value, index): trio = sorted([(xs[lo], lo), (xs[mid], mid), (xs[hi], hi)]) and return trio[1][1], the index of the middle value.",
      "At the top of partition: m = median3(xs, lo, hi) and xs[lo], xs[m] = xs[m], xs[lo]. The rest is pivot = xs[lo], i = lo, the loop with comps += 1, the final swap xs[lo], xs[i] = xs[i], xs[lo] and return i.",
    ],
    ai: {
      title: "Why the median is a robust choice",
      body:
        "One broken depth sensor reading 99 999 cm drags the average far off, but the median hardly moves. That is why data scientists and AI pipelines often use medians to clean data. In 1973 Blum, Floyd, Pratt, Rivest and Tarjan even showed that the median can be found in guaranteed linear time, by splitting the list into groups of five.",
      question: "A dataset for training an AI has a few wildly wrong values. Which summary is least affected by them?",
      options: ["The mean (average)", "The median", "The largest value"],
      answer: 1,
      why: "The median depends only on the middle of the sorted order, so a few extreme values barely change it. The mean and the maximum can be pulled far away by a single bad value.",
    },
  },
];
