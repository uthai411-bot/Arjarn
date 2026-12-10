// Island 168 "Hardness Hollow" (Y4, island 4 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Hard problems: P vs NP, reductions, NP-completeness, and approximation algorithms
// Strands: ALG, MTH. Theme: mine. Full brief: docs/botopia-islands.json ("168").
//   1. Tutorial (py2, faded-copy): The worked 2-approximation for vertex cover picks both ends of an uncovered edge; print the cover and compare with the brute-force optimum on 3 small graphs.
//   2. Practice (py2, write-program): Verify proposed solutions for subset-sum and 3-colouring in one pass; print VALID or INVALID.
//   3. Twist (py2, write-program): Turn an independent-set instance into a vertex-cover instance (complement) and check both answers agree on 4 graphs.
//   4. Debug (py2, fix-bug): A subset-sum search tries all 2^n subsets on n = 25 and runs out of ticks; prune with a running-sum bound so the given instances pass.
//   5. Boss (py2, mini-project): Colour an exam-clash graph; print the minimum number of colours by trying orders in a fixed order, and the greedy count; Nano mines in colour order.
//
// Notes:
// - Every printed line and every road below is worked out from the data by the helpers, so the maps and
//   the expected output always match the reference programs.
// - Tutorial: the brute force tries masks 0, 1, 2, ... and keeps the first strictly smaller cover, so its
//   answer is fixed. Each node of the approximate cover is one rock Nano mines on the way to the flag.
// - Practice: the four maps cover all four VALID / INVALID pairs, and each wrong checker (sum only, edges
//   only, "solve it instead of checking it") is caught by a different certificate.
// - Twist: the answer (an independent set, or none) decides which way Nano turns at the fork.
// - Debug: 25 ore weights per map. Without the bound the search walks millions of branches and runs out of
//   ticks; with "total > target" it visits at most about 2100 calls, so py2Limits.ticks is raised to 60000
//   to leave room for slower (but still pruned) child programs.
// - Boss: 6 exams give 720 orders. The order list and the work need more than the default limits, so
//   py2Limits raises size and ticks. The road is a staircase: one rock per exam in each slot, then an
//   empty tile, then a turn, so only the right timetable mines cleanly to the flag.
import type { LevelDef, PyData } from "../levels.ts";
import { trail, trails, type TrailSpec } from "./trail.ts";

// ---------------------------------------------------------------- helpers

type Edge = [number, number];

/** Python's way of printing a list of numbers or a True / False */
const pyList = (xs: number[]) => `[${xs.join(", ")}]`;
const pyBool = (b: boolean) => (b ? "True" : "False");

const isCover = (edges: Edge[], c: number[]) => edges.every(([u, v]) => c.includes(u) || c.includes(v));
const maskSet = (n: number, mask: number) => Array.from({ length: n }, (_, i) => i).filter((i) => (mask >> i) & 1);

/** the worked 2-approximation: take BOTH ends of every edge that is not covered yet */
function approxCover(edges: Edge[]) {
  const cover: number[] = [];
  for (const [u, v] of edges)
    if (!cover.includes(u) && !cover.includes(v)) cover.push(u, v);
  return cover;
}

/** brute force: the first strictly smaller cover in mask order 0, 1, 2, ... */
function bestCover(n: number, edges: Edge[]) {
  let best = Array.from({ length: n }, (_, i) => i);
  for (let mask = 0; mask < 2 ** n; mask++) {
    const c = maskSet(n, mask);
    if (c.length < best.length && isCover(edges, c)) best = c;
  }
  return best;
}

/** brute force: the first cover in mask order with at most `budget` nodes, or null */
function findCover(n: number, edges: Edge[], budget: number) {
  for (let mask = 0; mask < 2 ** n; mask++) {
    const c = maskSet(n, mask);
    if (c.length <= budget && isCover(edges, c)) return c;
  }
  return null;
}

/** Tutorial map: one rock per cover node (the last step lands on the flag) */
function coverMap(dir: "N" | "E" | "S" | "W", n: number, edges: Edge[]): TrailSpec {
  const a = approxCover(edges);
  const b = bestCover(n, edges);
  if (a.length > 2 * b.length) throw new Error("the 2-approximation can never be worse than double");
  const marks: Record<number, string> = {};
  // one rock per guard post, each right in front of Nano when it mines (Mine on empty ground fails)
  for (let i = 1; i <= a.length; i++) marks[i] = "R";
  return {
    moves: `${dir}${a.length + 1}`,
    marks,
    vars: { n, edges: edges as PyData },
    out: [`approx ${a.length} ${pyList(a)}`, `best ${b.length} ${pyList(b)}`, `at most double ${pyBool(a.length <= 2 * b.length)}`],
  };
}

/** Practice map: check the two certificates exactly as the reference does */
function certMap(moves: string, nums: number[], target: number, pick: number[], edges: Edge[], colours: number[]): TrailSpec {
  const subsetOk = new Set(pick).size === pick.length && pick.every((i) => i >= 0 && i < nums.length) && pick.reduce((s, i) => s + nums[i], 0) === target;
  const colourOk = colours.every((c) => c >= 0 && c <= 2) && edges.every(([u, v]) => colours[u] !== colours[v]);
  return {
    moves,
    vars: { nums, target, pick, edges: edges as PyData, colours },
    out: [`subset ${subsetOk ? "VALID" : "INVALID"}`, `colouring ${colourOk ? "VALID" : "INVALID"}`],
  };
}

/** Twist map: a fork after two steps; Nano turns left when an independent set of size k exists, right when not */
function reduceMap(start: "N" | "E" | "S" | "W", n: number, edges: Edge[], k: number): TrailSpec {
  const cover = findCover(n, edges, n - k);
  const s = cover ? Array.from({ length: n }, (_, i) => i).filter((v) => !cover.includes(v)) : null;
  const left: Record<string, string> = { N: "W", E: "N", S: "E", W: "S" };
  const right: Record<string, string> = { N: "E", E: "S", S: "W", W: "N" };
  const opposite: Record<string, string> = { N: "S", E: "W", S: "N", W: "E" };
  const go = s ? left[start] : right[start];
  const independent = s ? edges.every(([u, v]) => !(s.includes(u) && s.includes(v))) : false;
  return {
    moves: `${start}2 ${go}3`,
    branches: [{ at: 2, moves: `${opposite[go]}2` }],
    vars: { n, edges: edges as PyData, k },
    out: [`vertex cover budget ${n - k}`, s ? `YES ${pyList(s)} ${pyBool(independent)}` : `NO independent set of size ${k}`],
  };
}

/** Debug map: one road tile per target; a rock waits on the tile of every target that has a subset */
function subsetMap(dir: "N" | "E" | "S" | "W", nums: number[], targets: number[]): TrailSpec {
  const marks: Record<number, string> = {};
  const out: string[] = [];
  targets.forEach((t, j) => {
    let calls = 0;
    const search = (i: number, total: number): boolean => {
      calls++;
      if (total === t) return true;
      if (total > t) return false;
      if (i === nums.length) return false;
      return search(i + 1, total + nums[i]) || search(i + 1, total);
    };
    const found = search(0, 0);
    if (calls > 2500) throw new Error("subset map: the pruned search should stay small");
    out.push(`${t} ${found ? "YES" : "NO"}`);
    if (found) marks[j + 1] = "R";
  });
  return { moves: `${dir}${targets.length + 1}`, marks, vars: { nums, targets }, out };
}

/** Boss helpers: greedy colouring in a given order, and every order in the fixed (lexicographic) order */
function greedyColour(near: number[][], order: number[]) {
  const colour = new Map<number, number>();
  for (const e of order) {
    const used = near[e].filter((x) => colour.has(x)).map((x) => colour.get(x)!);
    let c = 0;
    while (used.includes(c)) c++;
    colour.set(e, c);
  }
  return colour;
}
const colours = (col: Map<number, number>) => Math.max(...col.values()) + 1;
function allOrders(xs: number[]): number[][] {
  if (!xs.length) return [[]];
  const out: number[][] = [];
  xs.forEach((x, i) => {
    for (const rest of allOrders([...xs.slice(0, i), ...xs.slice(i + 1)])) out.push([x, ...rest]);
  });
  return out;
}

/** Boss map: a staircase road, one rock per exam in each slot and one empty tile between slots */
function examMap(exams: string[], clashes: Edge[]): TrailSpec {
  const near: number[][] = exams.map(() => []);
  for (const [a, b] of clashes) {
    near[a].push(b);
    near[b].push(a);
  }
  const ids = exams.map((_, i) => i);
  const first = greedyColour(near, ids);
  let best = first;
  for (const order of allOrders(ids)) {
    const col = greedyColour(near, order);
    if (colours(col) < colours(best)) best = col;
  }
  const out = [`greedy ${colours(first)}`, `minimum ${colours(best)}`];
  const legs: string[] = [];
  const marks: Record<number, string> = {};
  let cell = 0;
  for (let c = 0; c < colours(best); c++) {
    const group = ids.filter((e) => best.get(e) === c);
    out.push(`slot ${c} ${group.map((e) => exams[e]).join(" ")}`);
    for (let i = 0; i < group.length; i++) marks[++cell] = "R";
    cell++; // the empty tile between slots (the last one is the flag)
    legs.push(`${c % 2 === 0 ? "E" : "S"}${group.length + 1}`);
  }
  return { moves: legs.join(" "), marks, vars: { exams, clashes: clashes as PyData }, out };
}

// ---------------------------------------------------------------- programs

const FOLLOW = "while not at_flag():\n    if path_ahead():\n        forward()\n    elif path_left():\n        left()\n    else:\n        right()";

const IS_COVER =
  "def is_cover(edges, c):\n    for u, v in edges:\n        if u not in c and v not in c:\n            return False\n    return True";

// Tutorial
const BEST_COVER =
  "def best_cover(n, edges):\n    best = list(range(n))\n    for mask in range(2 ** n):\n        c = [i for i in range(n) if mask >> i & 1]\n        if len(c) < len(best) and is_cover(edges, c):\n            best = c\n    return best";
const APPROX = (body: string) => `def approx_cover(edges):\n    cover = []\n    for u, v in edges:\n${body}\n    return cover`;
const TUT_REST =
  'a = approx_cover(edges)\nb = best_cover(n, edges)\nprint("approx", len(a), a)\nprint("best", len(b), b)\nprint("at most double", len(a) <= 2 * len(b))\nfor node in a:\n    mine()\n    forward()\nforward()';
const TUT = (body: string) => `${APPROX(body)}\n\n${IS_COVER}\n\n${BEST_COVER}\n\n${TUT_REST}`;
const BOTH_ENDS = "        if u not in cover and v not in cover:\n            cover.append(u)\n            cover.append(v)";

// Practice
const CHECK_SUBSET = (body: string) => `def check_subset(nums, target, pick):\n${body}`;
const SUBSET_OK =
  "    seen = set()\n    total = 0\n    for i in pick:\n        if i in seen:\n            return False\n        seen.add(i)\n        total += nums[i]\n    return total == target";
const SUBSET_SUM_ONLY = "    total = 0\n    for i in pick:\n        total += nums[i]\n    return total == target";
const SUBSET_SOLVE =
  "    for mask in range(2 ** len(nums)):\n        total = 0\n        for i in range(len(nums)):\n            if mask >> i & 1:\n                total += nums[i]\n        if total == target:\n            return True\n    return False";
const CHECK_COLOURING = (body: string) => `def check_colouring(edges, colours):\n${body}`;
const COLOURING_OK =
  "    for c in colours:\n        if c < 0 or c > 2:\n            return False\n    for u, v in edges:\n        if colours[u] == colours[v]:\n            return False\n    return True";
const COLOURING_EDGES_ONLY = "    for u, v in edges:\n        if colours[u] == colours[v]:\n            return False\n    return True";
const CERT_REST = `def word(ok):\n    if ok:\n        return "VALID"\n    return "INVALID"\n\nprint("subset", word(check_subset(nums, target, pick)))\nprint("colouring", word(check_colouring(edges, colours)))\n${FOLLOW}`;
const CERT = (subset: string, colouring: string) => `${CHECK_SUBSET(subset)}\n\n${CHECK_COLOURING(colouring)}\n\n${CERT_REST}`;

// Twist
const FIND_COVER =
  "def find_cover(n, edges, budget):\n    for mask in range(2 ** n):\n        c = [v for v in range(n) if mask >> v & 1]\n        if len(c) <= budget and is_cover(edges, c):\n            return c\n    return None";
const INDEPENDENT =
  "def independent(edges, s):\n    for u, v in edges:\n        if u in s and v in s:\n            return False\n    return True";
const TWIST_REST =
  's = find_independent(n, edges, k)\nprint("vertex cover budget", n - k)\nif s is None:\n    print("NO independent set of size", k)\nelse:\n    print("YES", s, independent(edges, s))\nforward()\nforward()\nif s is None:\n    right()\nelse:\n    left()\nwhile not at_flag():\n    forward()';
const REDUCE = (budget: string, answer: string) =>
  `def find_independent(n, edges, k):\n    cover = find_cover(n, edges, ${budget})\n    if cover is None:\n        return None\n    return ${answer}`;
const TWIST = (reduce: string) => `${IS_COVER}\n\n${FIND_COVER}\n\n${INDEPENDENT}\n\n${reduce}\n\n${TWIST_REST}`;

// Debug
const SEARCH = (bound: string) =>
  `def has_subset(i, total, target):\n    if total == target:\n        return True\n${bound}    if i == len(nums):\n        return False\n    return has_subset(i + 1, total + nums[i], target) or has_subset(i + 1, total, target)`;
const DIG_REST = 'for target in targets:\n    found = has_subset(0, 0, target)\n    if found:\n        print(target, "YES")\n        mine()\n    else:\n        print(target, "NO")\n    forward()\nforward()';
const PRUNE = "    if total > target:\n        return False\n";
const DIG = (search: string) => `${search}\n\n${DIG_REST}`;
const GREEDY_SUBSET =
  "def has_subset(i, total, target):\n    for x in sorted(nums, reverse=True):\n        if total + x <= target:\n            total += x\n    return total == target";

// Boss
const ORDERS =
  "def orders(xs):\n    if len(xs) == 0:\n        return [[]]\n    out = []\n    for i in range(len(xs)):\n        for rest in orders(xs[:i] + xs[i + 1:]):\n            out.append([xs[i]] + rest)\n    return out";
const NEAR = "near = [[] for e in exams]\nfor a, b in clashes:\n    near[a].append(b)\n    near[b].append(a)";
const GREEDY =
  "def greedy(order):\n    colour = {}\n    for e in order:\n        used = [colour[x] for x in near[e] if x in colour]\n        c = 0\n        while c in used:\n            c += 1\n        colour[e] = c\n    return colour\n\ndef count(colour):\n    return max(colour.values()) + 1";
const TIMETABLE =
  'print("greedy", count(first))\nprint("minimum", count(best))\nfor c in range(count(best)):\n    group = [exams[e] for e in range(len(exams)) if best[e] == c]\n    print("slot", c, " ".join(group))\n    for name in group:\n        mine()\n        forward()\n    forward()\n    if c % 2 == 0:\n        right()\n    else:\n        left()';
const BOSS = (search: string) => `${ORDERS}\n\n${NEAR}\n\n${GREEDY}\n\nfirst = greedy(list(range(len(exams))))\n${search}\n${TIMETABLE}`;
const TRY_ALL = "best = first\nfor order in orders(list(range(len(exams)))):\n    colour = greedy(order)\n    if count(colour) < count(best):\n        best = colour";

// ---------------------------------------------------------------- maps

const DIG_A = [71, 50, 67, 99, 77, 67, 90, 94, 35, 99, 44, 43, 99, 34, 56, 32, 35, 77, 94, 86, 81, 34, 73, 64, 44];
const DIG_B = [68, 49, 42, 72, 74, 94, 93, 47, 77, 38, 87, 53, 51, 78, 37, 89, 54, 49, 72, 63, 68, 95, 61, 98, 35];
const DIG_C = [57, 70, 46, 36, 71, 66, 61, 50, 61, 35, 83, 44, 38, 89, 72, 73, 95, 47, 63, 57, 74, 77, 46, 43, 73];

// ---------------------------------------------------------------- levels

export const ISLAND_168: LevelDef[] = [
  {
    kind: "code",
    title: "Grab Both Ends",
    tag: "Tutorial",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["graph", "algo", "comp"],
    mission:
      "Welcome to Hardness Hollow! The mine's tunnels form a graph, and every tunnel (edge) needs a guard post at one or both of its two ends: a vertex cover. Finding the SMALLEST cover is NP-hard, so best_cover just tries every subset (2^n of them). The quick fix is a 2-approximation: walk through the edges, and whenever an edge is not covered yet, take BOTH of its ends. Fill in the faded part of approx_cover. The rest prints both covers, checks the approximation is at most double, and Nano mines one rock per guard post.",
    learn:
      "An approximation algorithm is fast and comes with a promise about quality. Taking both ends of each uncovered edge gives a cover at most twice the smallest one, because those edges share no ends, and any cover needs at least one end of each.",
    ...trails(coverMap("E", 4, [[0, 1], [1, 2], [2, 3]]), coverMap("S", 5, [[0, 1], [0, 2], [0, 3], [0, 4]]), coverMap("N", 5, [[0, 1], [1, 2], [0, 2], [2, 3], [3, 4]])),
    palette: ["F", "M"],
    par: 28,
    starter: TUT("        # if neither u nor v is in cover yet,\n        # add BOTH ends to cover\n        pass"),
    solution: TUT(BOTH_ENDS),
    mustFail: [
      // taking only one end: still a cover, but the "at most double" promise is lost
      TUT("        if u not in cover and v not in cover:\n            cover.append(u)"),
      // taking both ends of EVERY edge, even edges that are already covered
      TUT("        cover.append(u)\n        cover.append(v)"),
    ],
    hints: [
      "An edge is uncovered when neither of its two ends is in cover yet. Only those edges add anything.",
      "Test it with  if u not in cover and v not in cover:  inside the for loop.",
      "Inside that if: cover.append(u) and then cover.append(v). Both ends, not just one.",
    ],
    ai: {
      title: "Good enough, with a guarantee",
      body:
        "Many real problems, like planning delivery routes or shifts, are NP-hard: nobody knows a fast exact method. So companies use approximation algorithms. In 1976 Nicos Christofides found a method for the travelling salesperson problem (when distances obey the triangle rule) whose route is never more than 1.5 times the best.",
      question: "Why would a delivery company accept a route that might be a bit longer than the best one?",
      options: [
        "An exact answer for thousands of stops could take longer than anyone can wait, but a route with a guarantee comes in seconds",
        "Longer routes always cost less",
        "Computers cannot add up distances exactly",
      ],
      answer: 0,
      why: "A fast answer that is provably close to the best is worth more than a perfect answer that never arrives. The guarantee tells you exactly how much you might lose.",
    },
  },
  {
    kind: "code",
    title: "Check the Certificate",
    tag: "Practice",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["set", "graph", "logic"],
    mission:
      "Two miners claim they have solved hard puzzles, and each hands in a certificate: a proposed answer. Subset-sum: pick is a list of positions in nums, and the numbers at those positions, each used at most once, must add up to target. 3-colouring: colours[v] is the colour of node v, every colour must be 0, 1 or 2, and the two ends of every edge must have different colours. You do not have to SOLVE either puzzle, only CHECK the answer in one pass. Write check_subset and check_colouring so they return True or False. Nano then follows the tunnel out.",
    learn:
      "A problem is in NP when a proposed answer (a certificate) can be checked quickly, in polynomial time. Checking needs only one pass over the certificate, even when finding an answer may take exponential time.",
    ...trails(
      certMap("E3 S2 E3", [4, 9, 2, 7, 5], 16, [1, 3], [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]], [0, 1, 2, 1]),
      certMap("S2 W3 S3 E2", [3, 5, 8, 2, 6], 10, [1, 1], [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4]], [0, 1, 2, 0, 1]),
      certMap("N3 E4 S2", [12, 7, 3, 9, 4, 6], 22, [0, 1, 2], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]], [0, 1, 0, 1, 0]),
      certMap("W2 N2 W2 S3", [8, 3, 11, 5, 6, 2], 19, [2, 3, 4], [[0, 1], [1, 2], [2, 3], [3, 0]], [0, 1, 0, 3]),
    ),
    palette: ["F", "L", "R", "while", "ifelse"],
    conds: ["pathAhead", "pathLeft", "atFlag"],
    par: 30,
    starter: CERT(
      "    # each position in pick may be used only once,\n    # and the numbers must add up to target\n    pass",
      "    # every colour must be 0, 1 or 2,\n    # and no edge may join two nodes of the same colour\n    pass",
    ),
    solution: CERT(SUBSET_OK, COLOURING_OK),
    mustFail: [
      // only the sum is checked: [1, 1] uses the 5 twice and still makes 10
      CERT(SUBSET_SUM_ONLY, COLOURING_OK),
      // only the edges are checked: a "3-colouring" that secretly uses a 4th colour passes
      CERT(SUBSET_OK, COLOURING_EDGES_ONLY),
      // solving instead of checking: says VALID whenever SOME answer exists, even if this one is wrong
      CERT(SUBSET_SOLVE, COLOURING_OK),
    ],
    hints: [
      "A checker never searches. It only looks at the answer it was given and tests every rule the answer must keep.",
      "check_subset: keep a set called seen. For each i in pick, return False if i is already in seen; otherwise add it and add nums[i] to a total. At the end return total == target.",
      "check_colouring: first return False for any colour c with c < 0 or c > 2. Then for u, v in edges: if colours[u] == colours[v], return False. Finally return True.",
    ],
    ai: {
      title: "Easy to check, hard to find",
      body:
        "Can every problem whose answers are quick to check also be solved quickly? That is the P vs NP question. Since 2000 the Clay Mathematics Institute has offered a prize of one million US dollars for the answer, and it is still unsolved. Most experts believe the answer is no.",
      question: "A login system checks your password in a blink, but guessing it could take years. Which idea is that most like?",
      options: [
        "Checking a proposed answer is fast, but finding one can be very slow",
        "Passwords are the same as vertex covers",
        "The computer already knows every password",
      ],
      answer: 0,
      why: "Checking a password is one quick test, like checking a certificate. Guessing means trying a huge number of possibilities, which is why long passwords are safe.",
    },
  },
  {
    kind: "code",
    title: "Flip the Question",
    tag: "Twist",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["graph", "comp", "param"],
    mission:
      "An independent set is a group of nodes with no edge between any two of them. The question: does this graph have an independent set of size k? You will not write a new search. Instead, REDUCE it to a problem we can already solve. If S is independent, then the nodes NOT in S form a vertex cover, and the other way round. So an independent set of size k exists exactly when a vertex cover of size n - k exists. Write find_independent: ask find_cover with the right budget, then return the complement of the cover (or None). The program prints the answer and checks it, and Nano turns left at the fork for YES and right for NO.",
    learn:
      "A reduction turns one problem into another, so a solver for the second also solves the first. Independent set reduces to vertex cover by taking the complement: S is independent exactly when the other n - |S| nodes cover every edge.",
    ...trails(
      reduceMap("E", 5, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]], 2),
      reduceMap("S", 4, [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], 2),
      reduceMap("N", 6, [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]], 4),
      reduceMap("W", 5, [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [3, 4]], 3),
    ),
    palette: ["F", "L", "R", "while", "ifelse"],
    conds: ["atFlag"],
    par: 35,
    starter: TWIST(
      "def find_independent(n, edges, k):\n    # an independent set of size k exists exactly when a vertex cover\n    # of size n - k exists: use find_cover, then flip the answer\n    return None",
    ),
    solution: TWIST(REDUCE("n - k", "[v for v in range(n) if v not in cover]")),
    mustFail: [
      // mixing up the two sizes: the cover budget is n - k, not k
      TWIST(REDUCE("k", "[v for v in range(n) if v not in cover]")),
      // forgetting to flip: the cover itself is not an independent set
      TWIST(REDUCE("n - k", "cover")),
    ],
    hints: [
      "If S has k nodes, how many nodes are left outside S? Those are the vertex cover.",
      "cover = find_cover(n, edges, n - k). If cover is None, there is no independent set of size k, so return None.",
      "Otherwise return the complement: [v for v in range(n) if v not in cover].",
    ],
    ai: {
      title: "One key for thousands of locks",
      body:
        "In 1971 Stephen Cook showed that SAT, a logic puzzle, is NP-complete: every NP problem reduces to it. Leonid Levin found the same idea on his own. In 1972 Richard Karp used reductions to show that 21 famous problems are NP-complete. Today thousands are known, from timetables to packing boxes.",
      question: "If someone found a fast algorithm for just ONE NP-complete problem, what would follow?",
      options: [
        "Every problem in NP could be solved fast, by reducing it to that one",
        "Only that one problem would get faster",
        "Nothing, because reductions only work on small graphs",
      ],
      answer: 0,
      why: "Reductions chain together, so one fast NP-complete solver would solve them all. It would also break much of today's encryption. Most experts believe no such fast algorithm exists.",
    },
  },
  {
    kind: "code",
    title: "Thirty-Three Million Subsets",
    tag: "Debug",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["recursion", "algo", "logic"],
    py2Limits: { ticks: 60000 },
    mission:
      "The ore cart takes an exact weight. nums holds 25 ore weights, and for each target Nano must say if some of the ores add up to it exactly (subset-sum), then mine the rock on that tile if the answer is YES. The search is correct, but it runs out of time: with 25 numbers there are 2^25, about 33 million, subsets. Every weight is positive, so once the running total is bigger than the target, adding more ore can never bring it back down. Add that bound so the search stops early.",
    learn:
      "Brute force over all subsets doubles with every extra item, so it fails long before n = 100. Pruning cuts off a branch as soon as it can never succeed. Here, a running total above the target ends the branch, because all weights are positive.",
    ...trails(subsetMap("E", DIG_A, [97, 107, 88]), subsetMap("S", DIG_B, [104, 97, 125]), subsetMap("N", DIG_C, [111, 99, 76])),
    palette: ["F", "M"],
    par: 17,
    starter: DIG(SEARCH("")),
    solution: DIG(SEARCH(PRUNE)),
    mustFail: [
      // the bound in the wrong place: put in front of the success check with >=, it also stops the branch
      // that hits the target exactly, so every target says NO
      DIG(
        "def has_subset(i, total, target):\n    if total >= target:\n        return False\n    if total == target:\n        return True\n    if i == len(nums):\n        return False\n    return has_subset(i + 1, total + nums[i], target) or has_subset(i + 1, total, target)",
      ),
      // fast but wrong: take the biggest weights that still fit, and never look back
      DIG(GREEDY_SUBSET),
    ],
    hints: [
      "Run it and see: it runs out of time. Which branches can never reach the target once they get there?",
      "All weights are positive, so a total that is already too big only grows. That branch can stop right away.",
      "After the  if total == target:  check, add  if total > target:  and return False inside it.",
    ],
    ai: {
      title: "Why a faster computer is not enough",
      body:
        "Each extra item doubles the work. 2^25 is about 33 million, but 2^100 is about 10^30. Frontier, the first exascale supercomputer (2022), does about 10^18 operations a second, and would still need tens of thousands of years to try 2^100 options.",
      question: "Your search runs out of time on 25 numbers. Which fix really helps?",
      options: [
        "Cut branches that can never succeed, or find a smarter algorithm",
        "Buy a computer twice as fast",
        "Run it again and hope it is quicker",
      ],
      answer: 0,
      why: "A computer twice as fast only handles ONE more item (2^26) in the same time. Pruning can remove millions of branches at once.",
    },
  },
  {
    kind: "code",
    title: "The Exam Timetable",
    tag: "Boss",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["recursion", "graph", "dict"],
    py2Limits: { size: 1000, ticks: 200000 },
    mission:
      "Exam week in the Hollow! exams is a list of names, and clashes lists pairs of exam positions that share a student, so they need different time slots. That is graph colouring: slots are colours. First write greedy(order): go through the exams in that order and give each one the smallest slot not used by a clashing exam that already has a slot. Print the greedy count for the order 0, 1, 2, .... Then try EVERY order that orders(...) gives, in that fixed order, and keep the first colouring with the fewest slots: print the minimum. Finally print each slot (like slot 0 Art Drama) and let Nano mine one rock per exam in that slot, step over the gap, and turn: right after an even slot, left after an odd one.",
    learn:
      "Greedy colouring is fast but depends on the order, so it can use more slots than needed. Some order always gives the minimum, but there are n! orders, so trying them all only works for tiny graphs. Real timetables use greedy and other heuristics, because exact colouring is NP-hard.",
    ...trails(
      examMap(["Art", "Bio", "Chem", "Drama", "Econ", "French"], [[0, 1], [0, 5], [1, 3], [2, 3], [2, 4], [4, 5]]),
      examMap(["Maths", "Music", "Latin", "Logic", "Law", "Lab"], [[0, 1], [1, 4], [1, 5], [2, 5], [3, 4], [4, 5]]),
      examMap(["Geo", "Hist", "Ict", "Jazz", "Korean", "Lit"], [[0, 1], [0, 2], [0, 3], [0, 5], [1, 2], [3, 4]]),
    ),
    palette: ["F", "L", "R", "M", "ifelse", "fn"],
    conds: ["atFlag"],
    par: 42,
    starter: `${ORDERS}\n\n${NEAR}\n\ndef greedy(order):\n    # colour[e] = the smallest slot number not used by\n    # any exam in near[e] that already has a slot\n    colour = {}\n    return colour\n\ndef count(colour):\n    return max(colour.values()) + 1\n\n# 1. first = greedy for the order 0, 1, 2, ...\n# 2. best = the first colouring with the fewest slots over every order in orders(...)\n# 3. print greedy and minimum, then each slot: mine one rock per exam,\n#    step over the gap, and turn right after an even slot, left after an odd one`,
    solution: BOSS(TRY_ALL),
    mustFail: [
      // trusting greedy: one order is quick, but not always the minimum
      BOSS("best = first"),
      // a clever order (busiest exams first) is still only a heuristic
      BOSS("busy = sorted(range(len(exams)), key=lambda e: -len(near[e]))\nbest = greedy(busy)"),
    ],
    hints: [
      "greedy(order): for each exam e in order, collect the slots of its neighbours in near[e] that already have one. Then count c up from 0 until c is not used, and set colour[e] = c.",
      "first = greedy(list(range(len(exams)))). Start best = first, and for each order in orders(list(range(len(exams)))), replace best when greedy(order) uses FEWER slots (strictly fewer, so the first best one stays).",
      "For c in range(count(best)): group = the names with best[e] == c, print(\"slot\", c, \" \".join(group)), then for each exam: mine() and forward(). Then one more forward(), and right() if c % 2 == 0 else left().",
    ],
    ai: {
      title: "Hard problems keep secrets",
      body:
        "RSA encryption is safe because multiplying two huge primes is easy, but splitting the product back into them (factoring) is believed to be very hard. A big quantum computer running Shor's algorithm (1994) could factor fast, so in August 2024 NIST published new post-quantum encryption standards built on other hard problems.",
      question: "Big quantum computers do not exist yet. Should countries switch to post-quantum encryption now?",
      options: [
        "Yes, now: attackers can store secret messages today and read them later",
        "No, wait until a big quantum computer is really built",
        "Start with the most sensitive data, like health and government records",
      ],
      answer: -1,
      whyEach: [
        "This 'harvest now, decrypt later' risk is real for secrets that must stay safe for decades, but switching everything at once is expensive and new code can have bugs.",
        "Waiting saves money today, but switching takes many years, and stored messages could be read once the machine exists.",
        "A step-by-step plan protects the most important secrets first, but someone must decide fairly what counts as sensitive.",
      ],
      why: "Security experts weigh cost, risk and time. Most agree the switch should start early, because changing the encryption of a whole country takes many years.",
    },
  },
];
