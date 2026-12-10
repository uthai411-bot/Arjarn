// Island 142 "Terrace Tables" (Y2, island 5 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Dynamic programming in one dimension: from memoised recursion to tables
// Strands: ALG, MTH. Theme: farm. Full brief: docs/botopia-islands.json ("142").
//   1. Tutorial (py2, faded-copy): The worked memoised stair-count function is shown; fill the bottom-up table version and print ways for n = 1..20.
//   2. Practice (py2, write-program): Fewest coins for amounts 1..50 with coins [1, 5, 7]; print the table row and one optimal set.
//   3. Twist (py2, write-program): Print the length and one longest increasing subsequence of terrace heights (ties: earliest).
//   4. Debug (py2, fix-bug): The table is one cell too short and the base case uses 1 instead of 0 for amount 0. Fix both.
//   5. Boss (py2, mini-project): Choose non-adjacent terraces for the biggest harvest (house-robber DP); print the total and chosen terraces; Nano harvests them.
// Notes:
// - Every level gives the child a small read-only helper step() that walks Nano one cell along the
//   terrace road, and the road is exactly as long as the answer says: ways rows (Tutorial), coins in the
//   set (Practice), terraces in the climb (Twist), coins over all orders (Debug), and the last harvested
//   terrace (Boss). A wrong table walks Nano short of the flag or off the end of the road.
// - Practice: the brief's "one optimal set" is made exact by choosing orders whose smallest coin set
//   is unique (checked below) and printing it largest coin first, so any correct rebuild is accepted.
//   The main map is the brief's coins [1, 5, 7] for amounts 1..50; two test maps change the coins.
// - Boss: every row has exactly one best plan (checked below), so the chosen terraces are exact.
import type { LevelDef, PyData } from "../levels.ts";
import { trails, type TrailSpec } from "./trail.ts";

const py = (...lines: string[]) => lines.join("\n");

// ---------------------------------------------------------------- road shapes

/** terrace rows: `w` east, two south, `w` west, ... until the road has n cells */
function serp(n: number, w: number): string {
  const out: string[] = [];
  let rem = n;
  let east = true;
  while (rem > 0) {
    const run = Math.min(w, rem);
    out.push(`${east ? "E" : "W"}${run}`);
    rem -= run;
    if (rem <= 0) break;
    const down = Math.min(2, rem);
    out.push(`S${down}`);
    rem -= down;
    east = !east;
  }
  return out.join(" ");
}
/** a staircase: `a` cells one way, `b` cells the other way, alternating, until the road has n cells */
function stairs(n: number, a: number, b: number, d1: string, d2: string): string {
  const out: string[] = [];
  let rem = n;
  for (let k = 0; rem > 0; k++) {
    const run = Math.min(k % 2 === 0 ? a : b, rem);
    out.push(`${k % 2 === 0 ? d1 : d2}${run}`);
    rem -= run;
  }
  return out.join(" ");
}

// ---------------------------------------------------------------- shared helper

const STEP = py(
  "# ---- helper (read-only): Nano walks one cell along the terrace road ----",
  "def step():",
  "    if path_ahead():",
  "        forward()",
  "    elif path_left():",
  "        left()",
  "        forward()",
  "    else:",
  "        right()",
  "        forward()",
);
const join = (xs: number[]) => xs.join(" ");

// ---------------------------------------------------------------- 1. Tutorial: stairs, memo to table

function stairWays(top: number): number[] {
  const w = [1, 1];
  for (let n = 2; n <= top; n++) w.push(w[n - 1] + w[n - 2]);
  return w;
}
const stairMap = (top: number, moves: string): TrailSpec => {
  const w = stairWays(top);
  return { moves, vars: { top }, out: Array.from({ length: top }, (_, i) => `${i + 1} ${w[i + 1]}`) };
};
const STAIR_MAPS = [stairMap(20, serp(20, 7)), stairMap(12, stairs(12, 3, 2, "E", "N")), stairMap(16, serp(16, 5))];

const WORKED = py(
  "# Worked example (top-down, with a memo). Read it, then build the same answers bottom-up.",
  "# memo = {0: 1, 1: 1}",
  "# def count(n):",
  "#     if n not in memo:",
  "#         memo[n] = count(n - 1) + count(n - 2)",
  "#     return memo[n]",
);
const STAIR_PRINT = (stop = "top + 1") => py(`for n in range(1, ${stop}):`, "    print(n, ways[n])", "    step()");
const STAIR_TABLE = (base0 = 1) =>
  py("ways = [0] * (top + 1)", `ways[0] = ${base0}`, "ways[1] = 1", "for n in range(2, top + 1):", "    ways[n] = ways[n - 1] + ways[n - 2]");

// ---------------------------------------------------------------- 2. Practice: fewest coins

function coinTable(coins: number[], top: number) {
  const fewest = [0];
  const last = [0];
  for (let a = 1; a <= top; a++) {
    let f = 999,
      l = 0;
    for (const c of coins)
      if (c <= a && fewest[a - c] + 1 < f) {
        f = fewest[a - c] + 1;
        l = c;
      }
    fewest.push(f);
    last.push(l);
  }
  return { fewest, last };
}
/** how many different coin multisets pay `amount` with the fewest coins */
function optimalSets(coins: number[], amount: number): number {
  let dp: Array<{ m: number; n: number }> = Array.from({ length: amount + 1 }, (_, a) => (a === 0 ? { m: 0, n: 1 } : { m: 1e9, n: 0 }));
  for (const c of coins) {
    const nd = dp.map((x) => ({ ...x }));
    for (let a = c; a <= amount; a++) {
      const cand = { m: nd[a - c].m + 1, n: nd[a - c].n };
      if (cand.m < nd[a].m) nd[a] = cand;
      else if (cand.m === nd[a].m) nd[a] = { m: cand.m, n: nd[a].n + cand.n };
    }
    dp = nd;
  }
  return dp[amount].n;
}
function greedyCount(coins: number[], amount: number): number {
  let k = 0;
  for (const c of [...coins].sort((x, y) => y - x))
    while (amount >= c) {
      amount -= c;
      k++;
    }
  return k;
}
function coinSet(coins: number[], top: number, order: number): number[] {
  const { last } = coinTable(coins, top);
  const used: number[] = [];
  for (let a = order; a > 0; a -= last[a]) used.push(last[a]);
  return used.sort((x, y) => y - x);
}
const coinMap = (coins: number[], top: number, order: number, shape: (n: number) => string): TrailSpec => {
  const { fewest } = coinTable(coins, top);
  if (optimalSets(coins, order) !== 1) throw new Error(`coins ${coins}: order ${order} has more than one best set`);
  if (greedyCount(coins, order) <= fewest[order]) throw new Error(`coins ${coins}: greedy already pays ${order} best`);
  const set = coinSet(coins, top, order);
  return { moves: shape(set.length), vars: { coins, top, order }, out: [join(fewest.slice(1)), join(set)] };
};
const COIN_MAPS = [
  coinMap([1, 5, 7], 50, 31, (n) => stairs(n, 2, 2, "N", "E")),
  coinMap([1, 4, 6], 30, 20, (n) => stairs(n, 1, 3, "E", "S")),
  coinMap([1, 3, 4], 20, 10, (n) => `S${n}`),
];

const COIN_TABLE = py(
  "fewest = [0] * (top + 1)",
  "last = [0] * (top + 1)",
  "for a in range(1, top + 1):",
  "    fewest[a] = 999",
  "    for c in coins:",
  "        if c <= a and fewest[a - c] + 1 < fewest[a]:",
  "            fewest[a] = fewest[a - c] + 1",
  "            last[a] = c",
);
const COIN_REBUILD = py(
  'print(" ".join(str(f) for f in fewest[1:]))',
  "used = []",
  "a = order",
  "while a > 0:",
  "    used.append(last[a])",
  "    a = a - last[a]",
  "used.sort(reverse=True)",
  'print(" ".join(str(c) for c in used))',
  "for c in used:",
  "    step()",
);
const COIN_GREEDY = py(
  "big_first = sorted(coins, reverse=True)",
  "def greedy(a):",
  "    used = []",
  "    for c in big_first:",
  "        while a >= c:",
  "            used.append(c)",
  "            a = a - c",
  "    return used",
  'print(" ".join(str(len(greedy(a))) for a in range(1, top + 1)))',
  "used = greedy(order)",
  'print(" ".join(str(c) for c in used))',
  "for c in used:",
  "    step()",
);
// "Use the biggest coin that fits as the last coin": a table, but with only one choice per cell
const COIN_ONE_CHOICE = py(
  "fewest = [0] * (top + 1)",
  "last = [0] * (top + 1)",
  "for a in range(1, top + 1):",
  "    for c in coins:",
  "        if c <= a:",
  "            fewest[a] = fewest[a - c] + 1",
  "            last[a] = c",
  COIN_REBUILD,
);

// ---------------------------------------------------------------- 3. Twist: longest rising climb

/** the climb by the island's tie rule: earliest end, and the earliest link among equals */
function climb(h: number[]): number[] {
  const n = h.length;
  const best = Array(n).fill(1);
  const prev = Array(n).fill(-1);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < i; j++)
      if (h[j] < h[i] && best[j] + 1 > best[i]) {
        best[i] = best[j] + 1;
        prev[i] = j;
      }
  let end = best.indexOf(Math.max(...best));
  const run: number[] = [];
  for (; end !== -1; end = prev[end]) run.push(h[end]);
  return run.reverse();
}
const climbMap = (heights: number[], shape: (n: number) => string): TrailSpec => {
  const run = climb(heights);
  return { moves: shape(run.length), vars: { heights }, out: [String(run.length), join(run)] };
};
const CLIMB_MAPS = [
  climbMap([3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8, 9, 7], (n) => stairs(n, 1, 1, "E", "N")),
  climbMap([5, 2, 8, 6, 3, 6, 9, 7], (n) => stairs(n, 2, 1, "N", "W")),
  climbMap([2, 7, 4, 1, 8, 5, 6, 3, 9, 4], (n) => stairs(n, 1, 2, "E", "S")),
];

const CLIMB = (opts: { test?: string; better?: string } = {}) =>
  py(
    "n = len(heights)",
    "best = [1] * n",
    "prev = [-1] * n",
    "for i in range(n):",
    "    for j in range(i):",
    `        if ${opts.test ?? "heights[j] < heights[i]"} and best[j] + 1 ${opts.better ?? ">"} best[i]:`,
    "            best[i] = best[j] + 1",
    "            prev[i] = j",
    "end = best.index(max(best))",
    "run = []",
    "while end != -1:",
    "    run.append(heights[end])",
    "    end = prev[end]",
    "run.reverse()",
    "print(max(best))",
    'print(" ".join(str(h) for h in run))',
    "for h in run:",
    "    step()",
  );
const CLIMB_TAIL = py("print(len(run))", 'print(" ".join(str(h) for h in run))', "for h in run:", "    step()");
// the longest run of NEIGHBOURS going up (a substring, not a subsequence)
const CLIMB_NEIGHBOURS = py(
  "run = [heights[0]]",
  "cur = [heights[0]]",
  "for h in heights[1:]:",
  "    if h > cur[-1]:",
  "        cur.append(h)",
  "    else:",
  "        cur = [h]",
  "    if len(cur) > len(run):",
  "        run = list(cur)",
  CLIMB_TAIL,
);
// greedy: start at the first terrace and take every terrace higher than the last one taken
const CLIMB_GREEDY = py("run = [heights[0]]", "for h in heights[1:]:", "    if h > run[-1]:", "        run.append(h)", CLIMB_TAIL);

// ---------------------------------------------------------------- 4. Debug: the broken coin table

interface Market {
  coins: number[];
  orders: number[];
  shape: (n: number) => string;
}
const marketMap = (m: Market): TrailSpec => {
  const { fewest } = coinTable(m.coins, Math.max(...m.orders));
  const walk = m.orders.reduce((t, a) => t + fewest[a], 0);
  return { moves: m.shape(walk), vars: { coins: m.coins, orders: m.orders }, out: m.orders.map((a) => `${a} ${fewest[a]}`) };
};
const MARKETS: Market[] = [
  { coins: [1, 5, 7], orders: [10, 14, 12, 3], shape: (n) => stairs(n, 3, 2, "S", "E") },
  { coins: [1, 4, 6], orders: [8, 9, 12], shape: (n) => serp(n, 3) },
  { coins: [1, 3, 4], orders: [6, 7, 2], shape: (n) => stairs(n, 2, 2, "E", "N") },
];
const MARKET = (size: string, base: number) =>
  py(
    STEP,
    "",
    "big = max(orders)",
    `fewest = [999] * ${size}`,
    `fewest[0] = ${base}`,
    "for a in range(1, big + 1):",
    "    for c in coins:",
    "        if c <= a and fewest[a - c] + 1 < fewest[a]:",
    "            fewest[a] = fewest[a - c] + 1",
    "for amount in orders:",
    "    print(amount, fewest[amount])",
    "    for k in range(fewest[amount]):",
    "        step()",
  );

// ---------------------------------------------------------------- 5. Boss: the harvest plan

/** the best plan, after checking that it is the only best plan */
function harvestPlan(h: number[]): { total: number; chosen: number[] } {
  const n = h.length;
  const best = [0, h[0]];
  const ways = [1, 1];
  for (let i = 2; i <= n; i++) {
    const skip = best[i - 1],
      take = best[i - 2] + h[i - 1];
    best.push(Math.max(skip, take));
    ways.push((skip >= take ? ways[i - 1] : 0) + (take >= skip ? ways[i - 2] : 0));
  }
  if (ways[n] !== 1) throw new Error(`harvest ${h}: ${ways[n]} best plans`);
  const chosen: number[] = [];
  for (let i = n; i > 0; ) {
    if (best[i] === best[i - 1]) i -= 1;
    else {
      chosen.push(i - 1);
      i -= 2;
    }
  }
  return { total: best[n], chosen: chosen.reverse() };
}
const harvestMap = (harvest: number[], w: number): TrailSpec => {
  const { total, chosen } = harvestPlan(harvest);
  const lastT = chosen[chosen.length - 1];
  const marks: Record<number, string> = {};
  for (const t of chosen) if (t > 0 && t < lastT) marks[t] = "G";
  return { moves: serp(lastT, w), marks, vars: { harvest: harvest as PyData }, out: [String(total), join(chosen)] };
};
const HARVESTS = [
  harvestMap([6, 2, 9, 10, 3, 1, 8, 4, 4, 10, 2, 5, 7, 3, 9, 6, 2, 8, 5, 1, 7, 9, 3, 4], 6),
  harvestMap([5, 1, 1, 5, 2, 7, 9, 7, 3, 6], 4),
  harvestMap([2, 9, 4, 3, 8, 7, 1, 6, 5, 2, 7], 5),
];

const HARVEST_TABLE = py(
  "n = len(harvest)",
  "best = [0] * (n + 1)",
  "best[1] = harvest[0]",
  "for i in range(2, n + 1):",
  "    best[i] = max(best[i - 1], best[i - 2] + harvest[i - 1])",
);
const HARVEST_REBUILD = py(
  "chosen = []",
  "i = n",
  "while i > 0:",
  "    if best[i] == best[i - 1]:",
  "        i = i - 1",
  "    else:",
  "        chosen.append(i - 1)",
  "        i = i - 2",
  "chosen.reverse()",
);
const HARVEST_WALK = py(
  "print(total)",
  'print(" ".join(str(t) for t in chosen))',
  "at = 0",
  "for t in chosen:",
  "    while at < t:",
  "        step()",
  "        at = at + 1",
);
const HARVEST_ALTERNATE = py(
  "evens = list(range(0, len(harvest), 2))",
  "odds = list(range(1, len(harvest), 2))",
  "chosen = evens",
  "if sum(harvest[t] for t in odds) > sum(harvest[t] for t in evens):",
  "    chosen = odds",
  "total = sum(harvest[t] for t in chosen)",
  HARVEST_WALK,
);
const HARVEST_GREEDY = py(
  "taken = [False] * len(harvest)",
  "blocked = [False] * len(harvest)",
  "for t in sorted(range(len(harvest)), key=lambda t: -harvest[t]):",
  "    if not blocked[t]:",
  "        taken[t] = True",
  "        blocked[t] = True",
  "        if t > 0:",
  "            blocked[t - 1] = True",
  "        if t + 1 < len(harvest):",
  "            blocked[t + 1] = True",
  "chosen = [t for t in range(len(harvest)) if taken[t]]",
  "total = sum(harvest[t] for t in chosen)",
  HARVEST_WALK,
);
// plain recursion, no memo: right answers, but the same terraces are planned again and again
const HARVEST_PLAIN_RECURSION = py(
  "def plan(i):",
  "    if i < 0:",
  "        return [0, []]",
  "    skip = plan(i - 1)",
  "    take = plan(i - 2)",
  "    if take[0] + harvest[i] > skip[0]:",
  "        return [take[0] + harvest[i], take[1] + [i]]",
  "    return skip",
  "result = plan(len(harvest) - 1)",
  "total = result[0]",
  "chosen = result[1]",
  HARVEST_WALK,
);

// ---------------------------------------------------------------- the island

export const ISLAND_142: LevelDef[] = [
  {
    kind: "code",
    title: "Stair Table",
    tag: "Tutorial",
    theme: "farm",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["list", "recursion", "algo"],
    mission:
      "Nano climbs the rice terraces 1 or 2 stairs at a time. How many different ways reach stair n? The worked example counts them top-down with a memo. Build the same answers bottom-up in a table ways[0..top], then print n and ways[n] for n = 1 to top, and step() once per line.",
    learn:
      "Bottom-up DP fills a table from the smallest subproblem up: ways[n] = ways[n - 1] + ways[n - 2]. Each cell only needs cells that are already filled, so there is no recursion and no repeated work.",
    ...trails(STAIR_MAPS[0], STAIR_MAPS[1], STAIR_MAPS[2]),
    palette: ["F", "L", "R"],
    par: 17,
    starter: py(
      STEP,
      "",
      WORKED,
      "",
      "# Your turn: the same idea as a table, filled from the bottom up.",
      "ways = [0] * (top + 1)",
      "ways[0] = 1",
      "ways[1] = 1",
      "# fill ways[2] .. ways[top]: each cell comes from the two cells below it",
      "",
      STAIR_PRINT(),
    ),
    solution: py(STEP, "", STAIR_TABLE(), STAIR_PRINT()),
    mustFail: [
      // the memo is forgotten: plain recursion recounts the same stairs thousands of times
      py(STEP, "", "def count(n):", "    if n <= 1:", "        return 1", "    return count(n - 1) + count(n - 2)", "for n in range(1, top + 1):", "    print(n, count(n))", "    step()"),
      py(STEP, "", STAIR_TABLE(0), STAIR_PRINT()),
      py(STEP, "", STAIR_TABLE(), STAIR_PRINT("top")),
    ],
    hints: [
      "Think about Nano's LAST move onto stair n: it came from stair n - 1 (a 1-step) or from stair n - 2 (a 2-step).",
      "So ways[n] is the ways to reach n - 1 plus the ways to reach n - 2. Fill the cells in order with  for n in range(2, top + 1):",
      "Add these two lines under the comment:  for n in range(2, top + 1):  and, indented,  ways[n] = ways[n - 1] + ways[n - 2]",
    ],
    ai: {
      title: "Caches: saving answers",
      body:
        "A memo saves answers so they are never worked out twice. Your web browser does the same with files: it keeps copies of pictures, styles and scripts from sites you visit in a cache on your device.",
      question: "Why does a website often open faster the second time you visit it?",
      options: ["The browser reuses files saved in its cache", "The website learns to run faster for you", "Your internet speed goes up after each visit"],
      answer: 0,
      why: "Files already in the cache need not be downloaded again, so the page makes fewer trips across the network. It is memoisation for web pages.",
    },
  },
  {
    kind: "code",
    title: "Coin Terraces",
    tag: "Practice",
    theme: "farm",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["list", "string", "algo"],
    mission:
      "The terrace market pays with the coin values in coins (1 is always there). Build a table fewest[a] = the fewest coins that pay amount a, for a = 1 to top. Print the row fewest[1] .. fewest[top] on one line, separated by spaces. Then print the one smallest coin set that pays the amount order, largest coin first. Nano carries one coin per step: step() once per coin.",
    learn:
      "Subproblem: fewest[a] is the fewest coins for amount a. Recurrence: try every coin c as the last coin, so fewest[a] = 1 + the smallest fewest[a - c]. Remember which coin won (last[a]) and you can walk back to rebuild the set.",
    ...trails(COIN_MAPS[0], COIN_MAPS[1], COIN_MAPS[2]),
    palette: ["F", "L", "R"],
    par: 27,
    starter: py(
      STEP,
      "",
      "# 1. table: fewest[a] for a = 0 .. top (fewest[0] = 0), and last[a] = the coin that made it best",
      "# 2. print fewest[1] .. fewest[top] on one line",
      "# 3. rebuild the set for order from last[ ], print it largest first, step() once per coin",
      "fewest = [0] * (top + 1)",
    ),
    solution: py(STEP, "", COIN_TABLE, COIN_REBUILD),
    mustFail: [py(STEP, "", COIN_GREEDY), py(STEP, "", COIN_ONE_CHOICE)],
    hints: [
      "Grabbing the biggest coin first fails: with coins 1, 5 and 7 it pays 10 as 7 + 1 + 1 + 1, but 5 + 5 is only 2 coins. Let the table try every coin.",
      "For each amount a, start fewest[a] very big (like 999). For each coin c <= a, try fewest[a - c] + 1, and when it is better also store last[a] = c.",
      'Rebuild: a = order; while a > 0: used.append(last[a]) and a = a - last[a]. Then used.sort(reverse=True), print " ".join(str(c) for c in used), and step() for each coin.',
    ],
    ai: {
      title: "Clearing an app's cache",
      body:
        "Phones let you clear an app's cache in Settings. The cache holds copies of things the app can fetch again, like thumbnails and downloaded pictures, so clearing it frees storage space.",
      question: "You clear the cache of a photo-sharing app. What is most likely to happen?",
      options: ["Space is freed, and some pictures load a bit slower at first", "All your posts are deleted forever", "The app stops working until you buy it again"],
      answer: 0,
      why: "A cache only holds copies. Your account and posts live on the app's servers, so the app downloads what it needs again and slowly rebuilds its cache.",
    },
  },
  {
    kind: "code",
    title: "Rising Terraces",
    tag: "Twist",
    theme: "farm",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["list", "string", "algo"],
    mission:
      "Nano wants the longest climb along the valley: pick terraces from left to right (skipping is allowed) so each pick is strictly higher than the one before. Print the length of the longest climb, then its heights. Ties: if several climbs are longest, end at the earliest terrace; and if two earlier terraces give the same length, link back to the earlier one. step() once per height.",
    learn:
      "Subproblem: best[i] = the longest climb that ENDS at terrace i. It is 1 + the biggest best[j] over earlier, lower terraces j. Saving prev[i] = j lets you walk the climb back. This is the longest increasing subsequence, in O(n²).",
    ...trails(CLIMB_MAPS[0], CLIMB_MAPS[1], CLIMB_MAPS[2]),
    palette: ["F", "L", "R"],
    par: 27,
    starter: py(
      STEP,
      "",
      "# best[i]: the longest climb that ends at terrace i;  prev[i]: the terrace before i in that climb (-1 = none)",
      "n = len(heights)",
      "best = [1] * n",
      "prev = [-1] * n",
    ),
    solution: py(STEP, "", CLIMB()),
    mustFail: [
      py(STEP, "", CLIMB_NEIGHBOURS),
      py(STEP, "", CLIMB_GREEDY),
      py(STEP, "", CLIMB({ better: ">=" })),
      py(STEP, "", CLIMB({ test: "heights[j] <= heights[i]" })),
    ],
    hints: [
      "A climb may skip terraces, so it is not just the longest run of neighbours going up. For each terrace i, ask: what is the longest climb that ends right here?",
      "For each i, look at every j < i with heights[j] < heights[i]. If best[j] + 1 > best[i], set best[i] = best[j] + 1 and prev[i] = j. Using > (not >=) keeps the earlier j on a tie.",
      'end = best.index(max(best)) is the earliest end. While end != -1: run.append(heights[end]) and end = prev[end]. Reverse run, print max(best) and " ".join(str(h) for h in run), then step() per height.',
    ],
    ai: {
      title: "When a cache goes stale",
      body:
        "A cache can go out of date: a website changes, but your browser still shows its old saved copy. Programmers joke that the two hard things in computer science are cache invalidation and naming things.",
      question: "The class website still shows last week's homework, but your friend sees the new list. What should you try first?",
      options: ["Reload the page so the browser fetches a fresh copy", "Delete your school account", "Buy a faster computer"],
      answer: 0,
      why: "A reload, or a hard refresh such as Ctrl+Shift+R in many browsers, asks the website for fresh files instead of trusting old cached ones.",
    },
  },
  {
    kind: "code",
    title: "Broken Coin Table",
    tag: "Debug",
    theme: "farm",
    night: true,
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["list", "logic", "algo"],
    mission:
      "The night market's coin table is broken. For each amount in orders it should print the amount and the fewest coins that pay it, and Nano walks one step per coin. Two bugs hide in the table: one makes it crash, and one makes every answer a coin too big. Fix both.",
    learn:
      "A table for amounts 0..big needs big + 1 cells. The base case must be the true answer to the smallest subproblem: paying 0 takes 0 coins. One wrong base cell spreads into every answer built on it.",
    ...trails(marketMap(MARKETS[0]), marketMap(MARKETS[1]), marketMap(MARKETS[2])),
    palette: ["F", "L", "R"],
    par: 20,
    starter: MARKET("big", 1),
    solution: MARKET("(big + 1)", 0),
    mustFail: [MARKET("(big + 1)", 1), MARKET("big", 0)],
    hints: [
      "Run it and read the error. Which amount does not fit in the list? A list of length big has positions 0 to big - 1.",
      "Give the table one more cell. Then check the answers: 10 is 5 + 5, two coins, but the table says 3. Where does the extra coin come from?",
      "Use  fewest = [999] * (big + 1)  and  fewest[0] = 0,  because paying 0 needs no coins at all.",
    ],
    ai: {
      title: "Caches on shared computers",
      body:
        "Your browser's cache and history keep traces of the pages you visited, so the next person on a shared computer could see them. A private (incognito) window deletes its cache, cookies and history when you close it.",
      question: "What does a private browsing window NOT hide?",
      options: [
        "Your visits from the websites and the school or home network",
        "Your history from the next person on this computer",
        "Cached files on this computer after the window closes",
      ],
      answer: 0,
      why: "Private mode only cleans up your own device. The websites you visit, and the network you use to reach them, can still see the visits.",
    },
  },
  {
    kind: "code",
    title: "Harvest Planner",
    tag: "Boss",
    theme: "farm",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["list", "recursion", "algo"],
    mission:
      "Boss! Each terrace in the row has a harvest value in harvest. Neighbouring terraces share one water channel, so Nano may never harvest two terraces side by side. Print the biggest total, then the chosen terrace numbers (from 0) in order. Nano starts on terrace 0 and step() moves it to the next terrace: walk it along the row, picking up the baskets, and stop on the last chosen terrace. Each row has exactly one best plan.",
    learn:
      "Say the recurrence in words: the best for the first i terraces either skips terrace i - 1 (best[i - 1]) or harvests it and skips its neighbour (best[i - 2] + its harvest). A table answers it in O(n); plain recursion repeats the same work again and again.",
    ...trails(HARVESTS[0], HARVESTS[1], HARVESTS[2]),
    palette: ["F", "L", "R"],
    par: 31,
    starter: py(
      STEP,
      "",
      "# 1. best[i] = the biggest harvest from the first i terraces (no two side by side)",
      "# 2. walk back through best[ ] to find the chosen terraces",
      "# 3. print the total and the chosen terraces, then walk Nano to each chosen terrace in turn",
      "n = len(harvest)",
    ),
    solution: py(STEP, "", HARVEST_TABLE, HARVEST_REBUILD, "total = best[n]", HARVEST_WALK),
    mustFail: [py(STEP, "", HARVEST_ALTERNATE), py(STEP, "", HARVEST_GREEDY), py(STEP, "", HARVEST_PLAIN_RECURSION)],
    hints: [
      "Taking every other terrace, or grabbing the biggest one first, can miss the best plan. Think only about the last terrace: harvest it, or skip it?",
      "best = [0] * (n + 1), best[1] = harvest[0], and for i from 2 to n:  best[i] = max(best[i - 1], best[i - 2] + harvest[i - 1]).  The total is best[n].",
      "Walk back from i = n: if best[i] == best[i - 1], terrace i - 1 was skipped (i = i - 1); else it was chosen (append i - 1, then i = i - 2). Reverse, print, then step() until Nano stands on each chosen terrace.",
    ],
    ai: {
      title: "Caches inside AI chatbots",
      body:
        "A language model writes an answer one token (a word piece) at a time. So that it does not redo the maths for all the earlier tokens at every step, it keeps a KV cache of saved results. Long answers get much faster, but the cache uses a lot of memory.",
      question: "Why does a chatbot keep a KV cache while it writes an answer?",
      options: ["So it does not recompute the earlier words at every new word", "So it can remember your passwords", "So it never makes a mistake"],
      answer: 0,
      why: "Like a DP table, the KV cache stores results that will be needed again. It trades memory for speed, with no wasted repeated work.",
    },
  },
];
