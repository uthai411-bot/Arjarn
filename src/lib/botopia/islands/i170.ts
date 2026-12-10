// Island 170 "Toolbox Terrace" (Y4, island 6 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Review: greedy, divide and conquer, flow, hardness and game search; estimation and choosing an approach
// Strands: DBG, ALG, MTH, PRG. Theme: farm. Full brief: docs/botopia-islands.json ("170").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 170.
//   1. Tutorial (NEW_KIND:predict, predict-output): Choose mode: 4 problem cards; pick greedy, DP, flow or search, then see reference solutions run.
//   2. Practice (py2, write-program): For 5 algorithms and sizes, print whether each fits 20k ticks (estimate first, then measure).
//   3. Twist (py2, trace-table): Print alpha and beta at each node of a small tree.
//   4. Debug (NEW_KIND:testlab, test-cases): Testlab break mode: find an input where a 'greedy matching' is not maximum.
//   5. Boss (py2, mini-project): Solve a harvest plan that needs DP for selection and flow for delivery; Nano completes the plan.
//
// Adaptations (what the engine can build):
// - Tutorial: there is no "choose mode" with cards. It is a py2 predict table instead: the program holds
//   7 problem cards (each with its size n and its key facts) and a choose() rule sheet that names the tool:
//   greedy, DP, flow, search, divide (and conquer) or heuristic (for NP-hard problems at large n). The child
//   fills in the tool for each card; the reveal then runs the program. The reference solutions really run
//   later on the island: the alpha-beta search (Twist), a counterexample hunt (Debug), DP and flow (Boss).
// - Practice: a program cannot read its own tick counter, so "measure" is the honest lesson that measuring
//   by brute force costs as much as the work itself: the first mustFail counts every step in loops and runs
//   out of ticks. The child estimates with growth formulas instead.
// - Twist: the trace table is the program's own output: one "node alpha beta" line per node it enters.
//   Pruned nodes are never entered, so the missing lines show the pruning.
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

// ---------------------------------------------------------------- 1. Tutorial: which tool?

const CHOOSE = `cards = [
    ["sort_log", 4000, ["halves"]],
    ["coins", 30, ["overlap"]],
    ["stalls", 50, ["safe_pick", "overlap"]],
    ["pipes", 12, ["capacities"]],
    ["apples", 9, ["rivals"]],
    ["crates", 15, ["np_hard"]],
    ["tour", 60, ["np_hard"]],
]

def choose(n, facts):
    if "rivals" in facts:
        return "search"
    if "capacities" in facts:
        return "flow"
    if "np_hard" in facts:
        if n <= 20:
            return "search"
        return "heuristic"
    if "safe_pick" in facts:
        return "greedy"
    if "overlap" in facts:
        return "DP"
    if "halves" in facts:
        return "divide"
    return "brute_force"

for card in cards:
    print(card[0], choose(card[1], card[2]))`;

// ---------------------------------------------------------------- 2. Practice: will it fit?

type Job = [string, string, number];

/** the growth formula for one kind; the parts can be swapped for the wrong approaches */
const STEPS = (log: string, exp: string) => `def steps(kind, n):
    if kind == "n":
        return n
    if kind == "n log n":
${log}
    if kind == "n^2":
        return n * n
    if kind == "n^3":
        return n * n * n
    return ${exp}`;
const LOG_OK = `        lg = 0
        while 2 ** lg < n:
            lg += 1
        return n * lg`;
const REPORT = (steps: string, cmp = "<=") => `budget = 20000

${steps}

for job in jobs:
    s = steps(job[1], job[2])
    if s ${cmp} budget:
        print(job[0], s, "fits")
        forward()
    else:
        print(job[0], s, "too_slow")`;
const FIT_OK = REPORT(STEPS(LOG_OK, "2 ** n"));

function fitSteps(kind: string, n: number) {
  if (kind === "n") return n;
  if (kind === "n log n") {
    let lg = 0;
    while (2 ** lg < n) lg++;
    return n * lg;
  }
  if (kind === "n^2") return n * n;
  if (kind === "n^3") return n * n * n;
  return 2 ** n;
}
function fitMap(dir: "E" | "S" | "N" | "W", jetty: "N" | "S" | "E" | "W", jobs: Job[]) {
  const out = jobs.map(([name, kind, n]) => {
    const s = fitSteps(kind, n);
    return `${name} ${s} ${s <= 20000 ? "fits" : "too_slow"}`;
  });
  const fits = out.filter((l) => l.endsWith(" fits")).length;
  return { moves: `${dir}${fits}`, branches: [{ at: 1, moves: `${jetty}1` }], vars: { jobs }, out };
}

// ---------------------------------------------------------------- 3. Twist: alpha-beta trace

const AB = (prune: string, maxAlpha = true) => `def ab(node, alpha, beta, is_max):
    print(node, alpha, beta)
    if node in score:
        return score[node]
    if is_max:
        best = -100
        for kid in kids[node]:
            best = max(best, ab(kid, alpha, beta, False))
${maxAlpha ? "            alpha = max(alpha, best)\n" : ""}            if ${maxAlpha ? "alpha" : "best"} ${prune} beta:
                break
        return best
    best = 100
    for kid in kids[node]:
        best = min(best, ab(kid, alpha, beta, True))
        beta = min(beta, best)
        if alpha ${prune} beta:
            break
    return best`;
const AB_MAIN = `v = ab("A", -100, 100, True)
print("value", v)
for i in range(v):
    forward()`;
const AB_OK = `${AB(">=")}\n\n${AB_MAIN}`;
const MINIMAX = `def ab(node, alpha, beta, is_max):
    print(node, alpha, beta)
    if node in score:
        return score[node]
    if is_max:
        best = -100
        for kid in kids[node]:
            best = max(best, ab(kid, alpha, beta, False))
        return best
    best = 100
    for kid in kids[node]:
        best = min(best, ab(kid, alpha, beta, True))
    return best`;

// the trace lines below were worked out with the solution in real Python (scratch check)
const TREE1 = {
  kids: { A: ["B", "C", "D"], B: ["E", "F"], C: ["G", "H"], D: ["I", "J"] },
  score: { E: 3, F: 5, G: 2, H: 9, I: 3, J: 1 },
};
const TREE1_OUT = ["A -100 100", "B -100 100", "E -100 100", "F -100 3", "C 3 100", "G 3 100", "D 3 100", "I 3 100", "value 3"];
const TREE2 = {
  kids: { A: ["B", "C"], B: ["D", "E"], C: ["F", "G"], D: ["H", "I"], E: ["J", "K"], F: ["L", "M"], G: ["N", "O"] },
  score: { H: 4, I: 6, J: 7, K: 2, L: 5, M: 1, N: 8, O: 3 },
};
const TREE2_OUT = ["A -100 100", "B -100 100", "D -100 100", "H -100 100", "I 4 100", "E -100 6", "J -100 6", "C 6 100", "F 6 100", "L 6 100", "M 6 100", "value 6"];
const TREE3 = {
  kids: { A: ["B", "C", "D"], B: ["E", "F", "G"], C: ["H", "I"], D: ["J", "K"] },
  score: { E: 6, F: 4, G: 7, H: 5, I: 8, J: 4, K: 9 },
};
const TREE3_OUT = ["A -100 100", "B -100 100", "E -100 100", "F -100 6", "G -100 4", "C 4 100", "H 4 100", "I 4 5", "D 5 100", "J 5 100", "value 5"];

// ---------------------------------------------------------------- 4. Debug: break the greedy matching

const GREEDY_MATCH = `def greedy_match(likes):
    taken = []
    count = 0
    for fields in likes:
        for f in fields:
            if f not in taken:
                taken.append(f)
                count += 1
                break
    return count`;
/** the true maximum matching by augmenting paths (Kuhn's algorithm) */
const VIOLATES = `def grab(likes, owner, i, seen):
    for f in likes[i]:
        if f not in seen:
            seen.append(f)
            if f not in owner or grab(likes, owner, owner[f], seen):
                owner[f] = i
                return True
    return False

def violates(likes, out):
    owner = {}
    best = 0
    for i in range(len(likes)):
        if grab(likes, owner, i, []):
            best += 1
    return out != best`;

// ---------------------------------------------------------------- 5. Boss: the terrace harvest plan

const PICK_DP = `def pick(crops, days):
    n = len(crops)
    best = [[0] * (days + 1) for i in range(n + 1)]
    for i in range(1, n + 1):
        name, need, crates = crops[i - 1]
        for d in range(days + 1):
            best[i][d] = best[i - 1][d]
            if need <= d and best[i - 1][d - need] + crates > best[i][d]:
                best[i][d] = best[i - 1][d - need] + crates
    plan = []
    d = days
    for i in range(n, 0, -1):
        if best[i][d] != best[i - 1][d]:
            plan.append(crops[i - 1][0])
            d -= crops[i - 1][1]
    plan.reverse()
    return plan, best[n][days]`;
/** wrong approach: take the best crates-per-day crops first (fine for fractional knapsack, not 0/1) */
const PICK_GREEDY = `def pick(crops, days):
    order = sorted(crops, key=lambda c: c[2] / c[1], reverse=True)
    chosen = []
    room = days
    total = 0
    for c in order:
        if c[1] <= room:
            chosen.append(c[0])
            room -= c[1]
            total += c[2]
    plan = [c[0] for c in crops if c[0] in chosen]
    return plan, total`;
const BUILD_CAP = `    cap = {}
    for a, b, c in roads:
        cap.setdefault(a, {})
        cap.setdefault(b, {})
        cap[a][b] = cap[a].get(b, 0) + c
        cap[b].setdefault(a, 0)`;
const FLOW_EK = `def max_flow(roads, src, dst):
${BUILD_CAP}
    total = 0
    while True:
        prev = {src: None}
        q = deque([src])
        while q and dst not in prev:
            u = q.popleft()
            for v in cap[u]:
                if v not in prev and cap[u][v] > 0:
                    prev[v] = u
                    q.append(v)
        if dst not in prev:
            return total
        push = 10 ** 9
        v = dst
        while prev[v] is not None:
            push = min(push, cap[prev[v]][v])
            v = prev[v]
        v = dst
        while prev[v] is not None:
            u = prev[v]
            cap[u][v] -= push
            cap[v][u] += push
            v = u
        total += push`;
/** wrong approach: keep pushing along any path with room (DFS), but never add the reverse (undo) roads */
const FLOW_NO_UNDO = `def find(cap, prev, u, dst):
    if u == dst:
        return True
    for v in cap[u]:
        if v not in prev and cap[u][v] > 0:
            prev[v] = u
            if find(cap, prev, v, dst):
                return True
    return False

def max_flow(roads, src, dst):
${BUILD_CAP}
    total = 0
    while True:
        prev = {src: None}
        if not find(cap, prev, src, dst):
            return total
        push = 10 ** 9
        v = dst
        while prev[v] is not None:
            push = min(push, cap[prev[v]][v])
            v = prev[v]
        v = dst
        while prev[v] is not None:
            cap[prev[v]][v] -= push
            v = prev[v]
        total += push`;
/** wrong approach: everything that can leave the farm arrives (ignores the bottlenecks further on) */
const FLOW_SOURCE = `def max_flow(roads, src, dst):
    total = 0
    for a, b, c in roads:
        if a == src:
            total += c
    return total`;
const HARVEST = (pick: string, flow: string, trips = "(crates + flow - 1) // flow") => `from collections import deque

${pick}

${flow}

plan, crates = pick(crops, days)
flow = max_flow(roads, "farm", "market")
trips = ${trips}
print("plan", " ".join(plan))
print("crates", crates)
print("flow", flow)
print("trips", trips)
for i in range(trips):
    forward()`;
const HARVEST_OK = HARVEST(PICK_DP, FLOW_EK);
const HARVEST_STARTER = `from collections import deque

def pick(crops, days):
    # 0/1 knapsack DP: best[i][d] = most crates from the first i crops in d days
    # then walk back from best[n][days] to find the chosen names (keep them in crop order)
    return [], 0

def max_flow(roads, src, dst):
    # Edmonds-Karp: cap[a][b] for every road, plus a reverse road b -> a with capacity 0;
    # push flow along BFS paths with room left, until no path reaches dst
    return 0

plan, crates = pick(crops, days)
flow = max_flow(roads, "farm", "market")
trips = 0    # TODO: how many trips carry ALL the crates?
print("plan", " ".join(plan))
print("crates", crates)
print("flow", flow)
print("trips", trips)
for i in range(trips):
    forward()`;

type Crop = [string, number, number];
type Road = [string, string, number];
// outputs worked out with the solution in real Python, with a brute-force check that each best plan is
// the only best plan, so every correct DP prints the same names
const harvest = (dir: "E" | "S" | "N", jetty: "N" | "S" | "E" | "W", crops: Crop[], days: number, roads: Road[], plan: string, crates: number, flow: number) => {
  const trips = Math.ceil(crates / flow);
  return {
    moves: `${dir}${trips}`,
    branches: [{ at: 2, moves: `${jetty}2` }],
    vars: { crops, days, roads },
    out: [`plan ${plan}`, `crates ${crates}`, `flow ${flow}`, `trips ${trips}`],
  };
};
const FARM1 = harvest(
  "E",
  "N",
  [["corn", 3, 8], ["rice", 4, 11], ["beans", 2, 5], ["melon", 5, 14], ["herbs", 1, 2]],
  9,
  [["farm", "mill", 4], ["mill", "barn", 4], ["barn", "market", 4], ["farm", "barn", 3], ["mill", "market", 3]],
  "rice melon",
  25,
  7,
);
const FARM2 = harvest(
  "S",
  "E",
  [["wheat", 4, 9], ["carrot", 2, 6], ["pumpkin", 6, 16], ["leek", 3, 7], ["onion", 1, 3]],
  10,
  [["farm", "barn", 6], ["farm", "silo", 5], ["barn", "mill", 2], ["silo", "mill", 4], ["barn", "market", 3], ["mill", "market", 5]],
  "pumpkin leek onion",
  26,
  8,
);
const FARM3 = harvest(
  "N",
  "W",
  [["apple", 5, 12], ["pear", 3, 8], ["grape", 4, 10], ["plum", 2, 3], ["fig", 6, 15]],
  11,
  [["farm", "barn", 5], ["barn", "silo", 5], ["silo", "market", 5], ["farm", "mill", 4], ["barn", "market", 2], ["mill", "silo", 2], ["mill", "market", 3]],
  "apple fig",
  27,
  9,
);

// ---------------------------------------------------------------- levels

export const ISLAND_170: LevelDef[] = [
  // ---------------------------------------------------------------- 1. Tutorial
  {
    kind: "predict",
    title: "Pick the Right Tool",
    tag: "Tutorial",
    theme: "farm",
    mission:
      "Welcome to Toolbox Terrace, where every tool you have learned hangs on the shed wall. Seven problem cards have arrived from the farm. Each card gives its size n and its key facts: halves (splits into independent halves), overlap (the same subproblems come back), safe_pick (a greedy choice is proved safe), capacities (amounts flow through a network), rivals (two players take turns), np_hard (no fast exact algorithm is known). The rule sheet choose() names the tool. Fill in the table, then run it.",
    learn:
      "Choose the tool from the problem's structure: rivals mean game search, capacities mean flow, a proved safe pick means greedy, overlapping subproblems mean DP, independent halves mean divide and conquer, and an NP-hard problem needs exact search only while n is small.",
    question: "Fill in the table: each card's name and the tool choose() gives it.",
    view: "py2",
    program: CHOOSE,
    ask: "table",
    table: { cols: ["card", "tool"], fill: [1, 2, 3, 4, 5, 6] },
    ...trails({ moves: "E2 S2 E3", branches: [{ at: 6, moves: "S1" }] }),
    hints: [
      "The checks in choose() run from top to bottom, and the first one that matches returns. Look at each card's facts list.",
      "stalls has safe_pick AND overlap: the greedy check comes before the DP check. For np_hard cards, look at n: 20 or less means exact search.",
      "coins has only overlap, pipes has capacities, apples has rivals. crates has n = 15 (small), tour has n = 60 (large).",
    ],
    ai: {
      title: "No free lunch",
      body:
        "In 1997 David Wolpert and William Macready proved the No Free Lunch theorems: averaged over every possible problem, no search or learning method beats any other. A method wins only when it fits the structure of the problem. That is why AI engineers try several models and pick by the data, not by fashion.",
      question: "What does the No Free Lunch idea mean for choosing an algorithm?",
      options: [
        "One best algorithm exists, so always use it",
        "A method is good only when it fits the problem's structure, so look at the structure first",
        "The newest method is always the best one",
      ],
      answer: 1,
      why: "No method wins everywhere. Matching the tool to the structure (safe greedy choice, overlapping subproblems, a network, a game) is the engineering judgement this island trains.",
    },
  },
  // ---------------------------------------------------------------- 2. Practice
  {
    kind: "code",
    title: "Will It Fit?",
    tag: "Practice",
    theme: "farm",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["algo", "param", "list"],
    mission:
      'The terrace computer gives every job a budget of 20000 steps. jobs is a list like ["bubble", "n^2", 140]: a name, how its steps grow, and its size n. Write steps(kind, n) for the kinds "n", "n log n", "n^2", "n^3" and "2^n" (for log n, use the smallest lg with 2 ** lg >= n). For each job print its name, its steps and fits (steps <= 20000) or too_slow. Nano walks one terrace step per job that fits. Estimate, do not run the jobs: counting every step in a loop would burn the budget itself.',
    learn:
      "Estimate before you run: put n into the growth formula and compare with the budget. 140^2 fits in 20000 but 2000 log 2000 does not, and 2^n explodes after about n = 14.",
    ...trails(
      fitMap("E", "N", [["bubble", "n^2", 140], ["merge", "n log n", 2000], ["subsets", "2^n", 15], ["floyd", "n^3", 27], ["scan", "n", 20000]]),
      fitMap("S", "E", [["sort", "n log n", 1000], ["pairs", "n^2", 150], ["triples", "n^3", 20], ["subsets", "2^n", 12], ["search", "n", 5000]]),
      fitMap("N", "W", [["grid_dp", "n^2", 100], ["merge", "n log n", 1500], ["matmul", "n^3", 30], ["subsets", "2^n", 20], ["scan", "n", 25000]]),
    ),
    palette: ["F", "while"],
    par: 21,
    starter: `budget = 20000

def steps(kind, n):
    # TODO: return the number of steps for this kind and size
    return n

for job in jobs:
    s = steps(job[1], job[2])
    # TODO: print name, steps and fits or too_slow; Nano walks forward when it fits
    print(job[0], s)`,
    solution: FIT_OK,
    mustFail: [
      // "measuring" by brute force: counting every step in real loops costs as much as the job itself
      `budget = 20000

def measure(kind, n):
    count = 0
    if kind == "n" or kind == "n log n":
        for i in range(n):
            count += 1
            if kind == "n log n":
                size = 1
                while size < n:
                    size *= 2
                    count += 1
                count -= 1
    elif kind == "n^2":
        for i in range(n):
            for j in range(n):
                count += 1
    elif kind == "n^3":
        for i in range(n):
            for j in range(n):
                for k in range(n):
                    count += 1
    else:
        for i in range(2 ** n):
            count += 1
    return count

for job in jobs:
    s = measure(job[1], job[2])
    if s <= budget:
        print(job[0], s, "fits")
        forward()
    else:
        print(job[0], s, "too_slow")`,
      // "log n is tiny, so n log n is about n": the log factor still multiplies the work by 11 or 12
      REPORT(STEPS("        return n", "2 ** n")),
      // mixing up 2^n and n^2
      REPORT(STEPS(LOG_OK, "n ** 2")),
      // a job that needs exactly the budget still fits
      REPORT(STEPS(LOG_OK, "2 ** n"), "<"),
    ],
    hints: [
      "steps() needs one if for each kind. For n log n, count lg up from 0 while 2 ** lg < n, then return n * lg.",
      "n^2 is n * n, n^3 is n * n * n, and 2^n is 2 ** n. A job fits when its steps are <= budget (a job of exactly 20000 still fits).",
      'In the loop: if s <= budget: print(job[0], s, "fits") and forward(), else print(job[0], s, "too_slow").',
    ],
    ai: {
      title: "Estimating an AI training run",
      body:
        "Before training a large language model, engineers estimate its cost with a simple rule: training takes about 6 x (number of parameters) x (number of training tokens) arithmetic operations. Divide by what the chips can do per second and you know roughly how many days and how much money it needs, before spending any of it.",
      question: "Why do engineers estimate the compute of a big training run before they start it?",
      options: [
        "To check that it fits the time and money budget before spending it",
        "Because estimates are more exact than measuring",
        "Because the model refuses to train without one",
      ],
      answer: 0,
      why: "A run can cost months of chip time. A rough estimate from the growth formula shows early if a plan is hopeless, just like 2^20 steps can never fit in 20000.",
    },
  },
  // ---------------------------------------------------------------- 3. Twist
  {
    kind: "code",
    title: "Prune the Game Tree",
    tag: "Twist",
    theme: "farm",
    python: true,
    py2: true,
    py2Tags: ["recursion", "dict", "algo"],
    mission:
      "Two farmers play a harvest game. kids[node] lists a node's children, and score[leaf] is the leaf's value (from -99 to 99). The root A is a MAX node and the levels alternate MAX and MIN. The starter is plain minimax and prints node alpha beta every time it enters a node. Add alpha-beta pruning: update alpha at a MAX node and beta at a MIN node after each child, and stop looking at more children as soon as alpha >= beta. The printed trace shows which nodes you skipped. Nano walks the game's value.",
    learn:
      "Alpha is the best score MAX can already guarantee, beta the best MIN can guarantee. Once alpha >= beta, the other children cannot change the result, so you skip them. The value stays the same, but far fewer nodes are searched.",
    ...trails(
      { moves: "E3", branches: [{ at: 1, moves: "S2" }], vars: TREE1, out: TREE1_OUT },
      { moves: "S6", branches: [{ at: 3, moves: "E2" }], vars: TREE2, out: TREE2_OUT },
      { moves: "N5", branches: [{ at: 2, moves: "W2" }], vars: TREE3, out: TREE3_OUT },
    ),
    palette: ["F", "while"],
    par: 23,
    starter: `${MINIMAX}\n\n${AB_MAIN}`,
    solution: AB_OK,
    mustFail: [
      // plain minimax: right value, but it enters every node
      `${MINIMAX}\n\n${AB_MAIN}`,
      // pruning only on a strict >, so a tie (alpha == beta) is searched for nothing
      `${AB(">")}\n\n${AB_MAIN}`,
      // the MAX node never raises alpha, so its children get a stale window and prune less
      `${AB(">=", false)}\n\n${AB_MAIN}`,
    ],
    hints: [
      "The print line stays first, so every node you enter is printed. Pruning means some nodes are never entered.",
      "At a MAX node, after each child: alpha = max(alpha, best). At a MIN node: beta = min(beta, best). Pass the new alpha and beta to the next child.",
      "After the update, add  if alpha >= beta:  break  in both loops. On map 1, node D sees I = 3 with alpha = 3, so it skips J.",
    ],
    ai: {
      title: "Deep Blue and AlphaGo",
      body:
        "In 1997 IBM's Deep Blue beat world chess champion Garry Kasparov using alpha-beta search on custom chips, looking at about 200 million positions a second. Go has about 250 moves per turn against about 35 in chess, so that approach could not work. In 2016 DeepMind's AlphaGo combined Monte Carlo tree search with neural networks that judged positions, and beat Lee Sedol.",
      question: "Why did Go need a different approach from chess?",
      options: [
        "Go has far more moves per turn, so even alpha-beta could not search deep enough",
        "Go has no rules a computer can follow",
        "Alpha-beta gives wrong answers in Go",
      ],
      answer: 0,
      why: "Alpha-beta is exact, but its cost still grows with the branching factor. With about 250 moves per turn, the engineers chose sampling and learned judgement instead: the right tool for the problem's size.",
    },
  },
  // ---------------------------------------------------------------- 4. Debug
  {
    kind: "testlab",
    title: "Break the Greedy Match",
    tag: "Debug",
    theme: "farm",
    mission:
      "Farmers want to harvest fields a, b, c and d, but each field takes only one farmer. A helper claims its greedy_match() always puts the most farmers to work: each farmer, in order, takes the first free field on their own list. The test already in the lab does not break it. Find one input where greedy gives fewer pairs than the best possible matching.",
    learn:
      "A greedy rule is only safe with a proof. One counterexample is enough to show it is wrong: here an early farmer takes the one field a later farmer needed, and an augmenting path would have fixed it.",
    heights: ["11111", "11111"],
    objects: ["E...F", "..P.."],
    mode: "break",
    spec: "greedy_match(likes) gets a list of farmers; likes[i] is the text of fields farmer i can harvest, like \"ab\". Each field goes to at most one farmer, and each farmer gets at most one field they like. It returns how many farmers get a field.",
    claim: "greedy_match(likes) always returns the largest number of farmers that can each get a different field they like.",
    signature: "greedy_match(likes) -> int",
    domain: {
      text: "up to 4 farmers, each with up to 4 fields from a, b, c and d",
      args: [{ type: "strlist", maxLen: 4, chars: "abcd" }],
    },
    reference: GREEDY_MATCH,
    violates: VIOLATES,
    maxCases: 5,
    parCases: 1,
    starter: [{ args: ['["ab", "cd"]'] }],
    solution: [{ args: ['["ab", "a"]'] }],
    hints: [
      "Greedy never changes its mind. Find a farmer who grabs a field that someone later in the list needed more.",
      "Two farmers are enough. Give the first one two choices and the second one only one.",
      'Try ["ab", "a"]: farmer 0 takes a, so farmer 1 gets nothing, but b for farmer 0 and a for farmer 1 works for both.',
    ],
    ai: {
      title: "Hunting for counterexamples",
      body:
        "Testing can show that bugs are there, but it cannot prove they are absent. AI labs use red teams: people (and other programs) whose job is to search for inputs that make a model fail, such as adversarial images, where tiny pixel changes, invisible to people, make an image classifier give a confident wrong answer.",
      question: "A model passes 1000 tests, then one input makes it fail. What does that one input show?",
      options: [
        "Nothing, because 1000 tests passed",
        "The claim 'it always works' is false: one counterexample is enough",
        "The test must be wrong",
      ],
      answer: 1,
      why: "Passing tests are evidence, not proof. A single real counterexample disproves 'always', which is why red teams and break-it tests are so valuable.",
    },
  },
  // ---------------------------------------------------------------- 5. Boss
  {
    kind: "code",
    title: "The Terrace Harvest",
    tag: "Boss",
    theme: "farm",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["algo", "graph", "tuple", "module"],
    mission:
      'Plan the whole harvest. crops is a list like ["corn", 3, 8]: a name, the days of work it needs and the crates it gives, and days is the number of work days you have. First pick the crops with the most crates (each crop all or nothing, so use DP, not greedy) and print them in crop order. Then the crates must reach the market: roads like ["farm", "mill", 4] carry at most 4 crates per trip, one way. The most crates one trip can carry from farm to market is a max flow. Print plan, crates, flow and trips (enough trips for ALL crates). Nano drives one step per trip.',
    learn:
      "Big problems are often two known problems glued together: 0/1 knapsack DP picks the crops, max flow (with reverse roads so a bad path can be undone) finds what the network can carry, and a ceiling division turns them into the number of trips.",
    ...trails(FARM1, FARM2, FARM3),
    palette: ["F", "while"],
    par: 58,
    starter: HARVEST_STARTER,
    solution: HARVEST_OK,
    mustFail: [
      // greedy by crates per day: right for fractional knapsack, wrong when each crop is all or nothing
      HARVEST(PICK_GREEDY, FLOW_EK),
      // pushing along any path but never adding reverse roads: an early path can block the best flow
      HARVEST(PICK_DP, FLOW_NO_UNDO),
      // everything that leaves the farm arrives: ignores the bottleneck roads further on
      HARVEST(PICK_DP, FLOW_SOURCE),
      // rounding the trips down leaves the last crates behind
      HARVEST(PICK_DP, FLOW_EK, "crates // flow"),
    ],
    hints: [
      "pick: best[i][d] = best[i - 1][d], or best[i - 1][d - need] + crates if that is bigger. Then walk i from n down to 1: if best[i][d] changed, crop i - 1 was taken.",
      "max_flow: build cap[a][b] and a reverse cap[b][a] = 0. Repeat: BFS from src through roads with cap > 0, find the smallest room on the path, subtract it forward and add it backward.",
      "trips must carry every crate: (crates + flow - 1) // flow. On map 1 that is (25 + 6) // 7 = 4, while 25 // 7 = 3 would leave crates behind.",
    ],
    ai: {
      title: "Judgement under uncertainty",
      body:
        "Real plans rest on guesses: the crates a field will give, or how busy a road will be. Good engineers say which parts are exact (this DP is optimal for these numbers) and which are estimates, and they check how the plan changes if an estimate is wrong. AI planning tools are most useful when they show their assumptions too.",
      question: "An AI tool gives a farmer a harvest plan. What makes it most trustworthy?",
      options: [
        "It shows only the final plan, so the farmer is not confused",
        "It shows the plan, the guesses it relied on, and what changes if a guess is wrong",
        "It uses the biggest model available",
      ],
      answer: 1,
      why: "A plan is only as good as its inputs. Showing the assumptions and how sensitive the plan is to them lets a person use their own judgement, which is how engineers choose well under uncertainty.",
    },
  },
];
