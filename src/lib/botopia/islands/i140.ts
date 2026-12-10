// Island 140 "Bridgewright Bay" (Y2, island 3 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Union-find and minimum spanning trees (Kruskal and Prim)
// Strands: ALG, DAT. Theme: harbor. Full brief: docs/botopia-islands.json ("140").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: 6 unions on 8 islands, then 3 'same group?' questions. Predict the answers.
//   2. Practice (py2, write-program): Add path compression and union by size; print the number of parent steps for 100 find calls before and after.
//   3. Twist (py2, write-program): Edges are (cost, a, b) tuples; print the MST edges in the order chosen and the total cost. Nano then walks the pre-built bridge route.
//   4. Debug (py2, fix-bug): Kruskal forgets to check find(a) != find(b), and edges are sorted by the first island instead of cost. Fix both.
//   5. Boss (py2, mini-project): Run Prim with heapq on the same bay; print both totals (equal) and the edges, ties broken by (cost, a, b).
// Notes: map data is JSON, so the edges arrive as lists [cost, a, b] rather than tuples; they unpack and sort
// exactly like tuples (sorted( ) orders by cost, then a, then b). Nano's walk always comes from the answer:
// in the Practice it builds one plank for every union that really joins two groups, in the Twist and Boss it
// crosses each chosen bridge (cost planks) in the order it was chosen, and in the Debug it walks one plank per
// coin of the total, so a tree with an extra bridge sends Nano past the flag into the bay.
import type { LevelDef, Pal, PyData } from "../levels.ts";
import { trails, type TrailSpec } from "./trail.ts";

type Edge = [cost: number, a: number, b: number];
const cmpEdge = (x: Edge, y: Edge) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2];

/** Kruskal with the same tie rule as Python's sorted( ): the chosen edges in order, and the total. */
function kruskal(n: number, edges: Edge[]): { chosen: Edge[]; total: number } {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x: number): number => (parent[x] === x ? x : find(parent[x]));
  const chosen: Edge[] = [];
  for (const e of [...edges].sort(cmpEdge)) {
    const ra = find(e[1]),
      rb = find(e[2]);
    if (ra !== rb) {
      parent[rb] = ra;
      chosen.push(e);
    }
  }
  return { chosen, total: chosen.reduce((t, e) => t + e[0], 0) };
}

/** Prim from island 0 with a heap of (cost, a, b): a is already built, b is new. */
function prim(n: number, edges: Edge[]): Edge[] {
  const adj: Edge[][] = Array.from({ length: n }, () => []);
  for (const [c, a, b] of edges) {
    adj[a].push([c, a, b]);
    adj[b].push([c, b, a]);
  }
  const seen = new Set([0]);
  const heap = [...adj[0]];
  const out: Edge[] = [];
  while (heap.length) {
    heap.sort(cmpEdge);
    const e = heap.shift()!;
    if (seen.has(e[2])) continue;
    seen.add(e[2]);
    out.push(e);
    heap.push(...adj[e[2]]);
  }
  return out;
}

/** Road moves for bridges crossed one after another, turning after each one: "E2 N1 E3 ..." */
const stairs = (costs: number[], dirs: [string, string]) => costs.map((c, k) => `${dirs[k % 2]}${c}`).join(" ");
const line = (e: Edge) => e.join(" ");

const PAL: Pal[] = ["F", "L", "R", "rep", "ifelse", "fn"];

// ---------------------------------------------------------------- 1. Tutorial: who is joined to whom?

const TUTORIAL =
  "parent = list(range(8))\n\ndef find(x):\n    while parent[x] != x:\n        x = parent[x]\n    return x\n\ndef union(a, b):\n    ra = find(a)\n    rb = find(b)\n    if ra != rb:\n        parent[rb] = ra\n\n" +
  "for a, b in [(0, 1), (2, 3), (4, 5), (1, 3), (5, 6), (3, 0)]:\n    union(a, b)\n\nfor a, b in [(0, 2), (6, 4), (3, 7)]:\n    print(a, b, find(a) == find(b))";

// ---------------------------------------------------------------- 2. Practice: fewer parent steps

/** The same union-find as the Python class, so the step counts match line for line. */
class Dsu {
  parent: number[];
  size: number[];
  steps = 0;
  smart: boolean;
  constructor(n: number, smart: boolean) {
    this.smart = smart;
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.size = Array(n).fill(1);
  }
  find(x: number): number {
    let root = x;
    while (this.parent[root] !== root) {
      root = this.parent[root];
      this.steps++;
    }
    if (this.smart)
      while (this.parent[x] !== root) {
        const next = this.parent[x];
        this.parent[x] = root;
        x = next;
      }
    return root;
  }
  union(a: number, b: number): boolean {
    let ra = this.find(a),
      rb = this.find(b);
    if (ra === rb) return false;
    if (this.smart && this.size[ra] < this.size[rb]) [ra, rb] = [rb, ra];
    this.parent[rb] = ra;
    this.size[ra] += this.size[rb];
    return true;
  }
}

interface Harbor {
  n: number;
  links: Array<[number, number]>;
  /** the 100 asks are (i * step + start) % n */
  step: number;
  start: number;
}
const HARBORS: Harbor[] = [
  {
    n: 12,
    links: [[1, 0], [2, 1], [3, 2], [4, 3], [5, 4], [6, 5], [3, 0], [8, 7], [9, 8], [10, 9], [11, 10], [7, 0], [5, 2]],
    step: 5,
    start: 0,
  },
  {
    n: 14,
    links: [[1, 0], [2, 1], [3, 2], [4, 3], [5, 4], [6, 5], [7, 6], [8, 7], [4, 1], [10, 9], [11, 10], [12, 11], [13, 12], [12, 9]],
    step: 3,
    start: 1,
  },
  {
    n: 10,
    links: [[0, 1], [2, 3], [1, 3], [4, 5], [6, 5], [7, 6], [8, 7], [9, 8], [0, 2], [3, 9]],
    step: 7,
    start: 2,
  },
];
const harbor = (h: Harbor): TrailSpec => {
  const asks = Array.from({ length: 100 }, (_, i) => (i * h.step + h.start) % h.n);
  const before = new Dsu(h.n, false),
    after = new Dsu(h.n, true);
  let merges = 0;
  for (const [a, b] of h.links) {
    before.union(a, b);
    if (after.union(a, b)) merges++;
  }
  before.steps = after.steps = 0;
  for (const q of asks) {
    before.find(q);
    after.find(q);
  }
  return { moves: `N${merges}`, vars: { n: h.n, links: h.links, asks }, out: [String(before.steps), String(after.steps)] };
};

const DSU = (o: { compress?: boolean; bySize?: boolean } = {}) =>
  "class DSU:\n    def __init__(self, n, smart):\n        self.parent = list(range(n))\n        self.size = [1] * n\n        self.smart = smart\n        self.steps = 0\n\n" +
  "    def find(self, x):\n        root = x\n        while self.parent[root] != root:\n            root = self.parent[root]\n            self.steps += 1\n" +
  (o.compress
    ? "        if self.smart:\n            while self.parent[x] != root:\n                nxt = self.parent[x]\n                self.parent[x] = root\n                x = nxt\n"
    : "") +
  "        return root\n\n" +
  "    def union(self, a, b):\n        ra, rb = self.find(a), self.find(b)\n        if ra == rb:\n            return False\n" +
  (o.bySize ? "        if self.smart and self.size[ra] < self.size[rb]:\n            ra, rb = rb, ra\n" : "") +
  "        self.parent[rb] = ra\n        self.size[ra] += self.size[rb]\n        return True";
const PRACTICE_MAIN = (moveEvery = false) =>
  "before = DSU(n, False)\nafter = DSU(n, True)\nfor a, b in links:\n    before.union(a, b)\n" +
  (moveEvery ? "    after.union(a, b)\n    forward()\n" : "    if after.union(a, b):\n        forward()\n") +
  "before.steps = 0\nafter.steps = 0\nfor q in asks:\n    before.find(q)\n    after.find(q)\nprint(before.steps)\nprint(after.steps)";

// ---------------------------------------------------------------- 3. Twist: Kruskal's bridges

interface Bay {
  n: number;
  edges: Edge[];
}
const BAYS: Bay[] = [
  { n: 6, edges: [[4, 0, 1], [1, 1, 2], [2, 0, 2], [3, 2, 3], [1, 3, 4], [5, 1, 4], [2, 4, 5], [3, 3, 5], [2, 1, 3]] },
  { n: 7, edges: [[3, 2, 3], [1, 0, 1], [2, 3, 4], [1, 1, 2], [4, 4, 5], [1, 0, 2], [3, 5, 6], [2, 4, 6], [5, 0, 6], [3, 1, 5]] },
  { n: 7, edges: [[3, 0, 1], [4, 1, 2], [1, 0, 3], [2, 1, 3], [5, 2, 4], [2, 2, 3], [1, 3, 4], [3, 4, 5], [4, 3, 6], [2, 5, 6], [1, 4, 6], [3, 1, 4]] },
];
const bay = (b: Bay): TrailSpec => {
  const k = kruskal(b.n, b.edges);
  return {
    moves: stairs(
      k.chosen.map((e) => e[0]),
      ["E", "N"],
    ),
    vars: { n: b.n, edges: b.edges as PyData },
    out: [...k.chosen.map(line), `total ${k.total}`],
  };
};

const FIND = "def find(x):\n    while parent[x] != x:\n        x = parent[x]\n    return x";
const CROSS = (first: string, second: string) =>
  `def cross(k, cost):\n    for i in range(cost):\n        forward()\n    if k % 2 == 0:\n        ${first}()\n    else:\n        ${second}()`;
const TWIST = (o: { loop?: string; noCheck?: boolean } = {}) =>
  `parent = list(range(n))\n\n${FIND}\n\n${CROSS("left", "right")}\n\nchosen = 0\ntotal = 0\nfor cost, a, b in ${o.loop ?? "sorted(edges)"}:\n    ra, rb = find(a), find(b)\n` +
  (o.noCheck
    ? "    parent[rb] = ra\n    print(cost, a, b)\n    cross(chosen, cost)\n    chosen += 1\n    total += cost\n"
    : "    if ra != rb:\n        parent[rb] = ra\n        print(cost, a, b)\n        cross(chosen, cost)\n        chosen += 1\n        total += cost\n") +
  'print("total", total)';

// ---------------------------------------------------------------- 4. Debug: the night-shift planner

/** Edges are listed by (a, b), the way a survey team writes them down, so a sort by island looks harmless. */
const NIGHTS: Bay[] = [
  { n: 6, edges: [[3, 0, 1], [1, 0, 2], [4, 0, 3], [2, 1, 2], [1, 1, 4], [2, 2, 3], [5, 2, 5], [1, 3, 4], [3, 3, 5], [2, 4, 5]] },
  { n: 7, edges: [[2, 0, 1], [4, 0, 2], [1, 1, 2], [3, 1, 3], [1, 2, 3], [2, 2, 4], [4, 3, 5], [1, 4, 5], [3, 4, 6], [2, 5, 6]] },
  { n: 5, edges: [[1, 0, 1], [3, 0, 2], [2, 0, 4], [1, 1, 2], [4, 1, 3], [2, 2, 3], [3, 3, 4]] },
];
const night = (b: Bay): TrailSpec => {
  const k = kruskal(b.n, b.edges);
  return { moves: `E${k.total}`, vars: { n: b.n, edges: b.edges as PyData }, out: [...k.chosen.map(line), `total ${k.total}`] };
};
const DEBUG = (key: string, check: boolean) =>
  `parent = list(range(n))\n\n${FIND}\n\ntotal = 0\nfor cost, a, b in sorted(edges, key=lambda e: e[${key}]):\n    ra, rb = find(a), find(b)\n` +
  (check ? "    if ra != rb:\n        parent[rb] = ra\n        print(cost, a, b)\n        total += cost\n" : "    parent[rb] = ra\n    print(cost, a, b)\n    total += cost\n") +
  'print("total", total)\nfor i in range(total):\n    forward()';

// ---------------------------------------------------------------- 5. Boss: Prim meets Kruskal

const BOSS_BAYS: Bay[] = [
  { n: 7, edges: [[2, 0, 1], [3, 0, 2], [2, 1, 2], [1, 1, 3], [4, 2, 3], [2, 2, 4], [3, 3, 4], [2, 3, 5], [1, 4, 6], [3, 5, 6], [5, 0, 6]] },
  { n: 8, edges: [[3, 0, 1], [1, 0, 2], [2, 1, 2], [1, 1, 3], [3, 2, 4], [2, 3, 4], [2, 3, 5], [4, 4, 6], [1, 5, 6], [2, 5, 7], [3, 6, 7], [2, 2, 3]] },
  { n: 6, edges: [[2, 0, 1], [2, 0, 2], [1, 1, 2], [3, 1, 3], [2, 2, 3], [3, 2, 4], [1, 3, 4], [2, 3, 5], [2, 4, 5]] },
];
const bossBay = (b: Bay): TrailSpec => {
  const p = prim(b.n, b.edges);
  const k = kruskal(b.n, b.edges);
  const total = p.reduce((t, e) => t + e[0], 0);
  if (total !== k.total) throw new Error("Prim and Kruskal disagree");
  return {
    moves: stairs(
      p.map((e) => e[0]),
      ["E", "S"],
    ),
    vars: { n: b.n, edges: b.edges as PyData },
    out: [...p.map(line), `kruskal ${k.total}`, `prim ${total}`],
  };
};

const BOSS = (o: { noKruskalCheck?: boolean; noPopCheck?: boolean; order?: "island" } = {}) => {
  const item = o.order === "island" ? ["(a, b, cost)", "(b, a, cost)", "a, b, cost"] : ["(cost, a, b)", "(cost, b, a)", "cost, a, b"];
  return (
    `import heapq\n\nparent = list(range(n))\n\n${FIND}\n\n${CROSS("right", "left")}\n\n` +
    "kruskal = 0\nfor cost, a, b in sorted(edges):\n    ra, rb = find(a), find(b)\n" +
    (o.noKruskalCheck ? "    parent[rb] = ra\n    kruskal += cost\n" : "    if ra != rb:\n        parent[rb] = ra\n        kruskal += cost\n") +
    `\nadj = [[] for i in range(n)]\nfor cost, a, b in edges:\n    adj[a].append(${item[0]})\n    adj[b].append(${item[1]})\n` +
    `seen = {0}\nheap = list(adj[0])\nheapq.heapify(heap)\nprim = 0\nwhile heap:\n    ${item[2]} = heapq.heappop(heap)\n` +
    (o.noPopCheck ? "" : "    if b in seen:\n        continue\n") +
    "    seen.add(b)\n    print(cost, a, b)\n    cross(len(seen) - 2, cost)\n    prim += cost\n    for e in adj[b]:\n" +
    (o.noPopCheck ? `        if e[${o.order === "island" ? 1 : 2}] not in seen:\n            heapq.heappush(heap, e)\n` : "        heapq.heappush(heap, e)\n") +
    'print("kruskal", kruskal)\nprint("prim", prim)'
  );
};
/** the "nearest neighbour" mix-up: always leave from the LAST island built, so the network becomes one long path */
const NEAREST =
  `parent = list(range(n))\n\n${FIND}\n\n${CROSS("right", "left")}\n\n` +
  "kruskal = 0\nfor cost, a, b in sorted(edges):\n    ra, rb = find(a), find(b)\n    if ra != rb:\n        parent[rb] = ra\n        kruskal += cost\n\n" +
  "seen = {0}\ncur = 0\nprim = 0\nwhile len(seen) < n:\n    options = []\n    for cost, a, b in edges:\n        if a == cur and b not in seen:\n            options.append((cost, a, b))\n        if b == cur and a not in seen:\n            options.append((cost, b, a))\n" +
  "    cost, a, b = min(options)\n    seen.add(b)\n    print(cost, a, b)\n    cross(len(seen) - 2, cost)\n    prim += cost\n    cur = b\n" +
  'print("kruskal", kruskal)\nprint("prim", prim)';

export const ISLAND_140: LevelDef[] = [
  {
    kind: "predict",
    title: "Same Group?",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "Eight islands, numbered 0 to 7, start alone. Six union calls join them into groups, then three questions ask: are these two islands in the same group? Trace the program and type exactly what it prints.",
    learn: "Union-find keeps one root per group: find(x) climbs parent links to the root, and two islands are in the same group exactly when their roots are equal.",
    view: "py2",
    program: TUTORIAL,
    ask: "output",
    heights: ["11111111"],
    objects: ["E......F"],
    hints: [
      "Draw the 8 islands as dots. Each union that joins two groups draws one arrow: the root of b now points to the root of a.",
      "After (0, 1), (2, 3) and (1, 3), islands 0, 1, 2 and 3 share one root. (3, 0) changes nothing: they are already joined.",
      "The groups end as {0, 1, 2, 3}, {4, 5, 6} and {7}. Each line prints a, b and then True or False.",
    ],
    ai: {
      title: "Born from a power grid",
      body:
        "The first minimum spanning tree algorithm was published in 1926 by the Czech mathematician Otakar Borůvka. An engineer at a power company asked him how to wire the towns of Moravia into one electricity network using as little cable as possible.",
      question: "What real-world job started the study of minimum spanning trees?",
      options: ["Planning a cheap electricity network", "Scheduling trains", "Sorting library books"],
      answer: 0,
      why: "Borůvka wanted to connect every town with the least total wire. Every town must be reached, but no wire should be wasted on a loop.",
    },
  },
  {
    kind: "code",
    title: "Flat Harbor",
    tag: "Practice",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Limits: { ticks: 200000 },
    py2Tags: ["class", "algo", "list"],
    mission:
      "The harbor office links islands with union-find. The class DSU works, but its trees grow into long chains. When smart is True, make it faster: (1) union by size, where the root of the smaller group goes under the root of the bigger one (on a tie, b's root goes under a's root, as now), and (2) path compression, where after find(x) every island on the path from x points straight at the root. steps counts parent moves while searching for the root. The program prints the steps of 100 finds before and after. Nano builds one plank for every union that really joins two groups.",
    learn: "Union by size keeps trees shallow and path compression flattens every path it walks, so together they make each find almost constant time.",
    ...trails(harbor(HARBORS[0]), harbor(HARBORS[1]), harbor(HARBORS[2])),
    palette: PAL,
    par: 39,
    starter: `${DSU()}\n\n${PRACTICE_MAIN()}`,
    solution: `${DSU({ compress: true, bySize: true })}\n\n${PRACTICE_MAIN()}`,
    mustFail: [
      `${DSU({ compress: true })}\n\n${PRACTICE_MAIN()}`,
      `${DSU({ bySize: true })}\n\n${PRACTICE_MAIN()}`,
      `${DSU({ compress: true, bySize: true })}\n\n${PRACTICE_MAIN(true)}`,
    ],
    hints: [
      "Run the starter: before and after print the same number, because smart changes nothing yet. Both tricks go inside if self.smart:.",
      "In union, after the ra == rb check: if self.smart and self.size[ra] < self.size[rb], swap ra and rb, so ra is always the bigger root.",
      "In find, after the first loop has found root: if self.smart, walk from x again and set self.parent[x] = root at each island (save nxt = self.parent[x] first).",
    ],
    ai: {
      title: "Small steps add up",
      body:
        "Planning tools for power grids and fibre networks check whether two places are already connected millions of times. In 1975 Robert Tarjan proved that with both tricks the average cost of a find grows like the inverse Ackermann function, which is at most 4 for any network that could ever exist.",
      question: "Why do these tricks matter when computers are already fast?",
      options: ["They make the code shorter", "Tiny savings per find add up over millions of finds", "Fast computers cannot run chains"],
      answer: 1,
      why: "A chain of 1,000 islands costs up to 1,000 steps per find. Repeated millions of times, shallow trees save a huge amount of work.",
    },
  },
  {
    kind: "code",
    title: "Kruskal's Bridges",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["tuple", "algo", "list"],
    mission:
      "Build bridges so every island in the bay is connected, for the lowest total cost. Each edge is [cost, a, b]. Use Kruskal: take the edges from cheapest to dearest (sorted(edges) breaks ties by a, then b) and build a bridge only if a and b are not yet connected. Print each bridge you build as cost a b, then total and the sum. Call cross(chosen, cost) for each bridge so Nano walks it.",
    learn: "Kruskal sorts the edges by cost and keeps an edge only when it joins two different groups. The cut property says why that is safe: the cheapest edge between one group and the rest of the bay always belongs to a minimum spanning tree.",
    ...trails(bay(BAYS[0]), bay(BAYS[1]), bay(BAYS[2])),
    palette: PAL,
    par: 23,
    starter: `parent = list(range(n))\n\n${FIND}\n\n${CROSS("left", "right")}\n\nchosen = 0\ntotal = 0\n# for each edge, cheapest first:\n#     build it only if find(a) != find(b)\n#     print it, cross(chosen, cost), then count it\nprint("total", total)`,
    solution: TWIST(),
    mustFail: [TWIST({ noCheck: true }), TWIST({ loop: "edges" }), TWIST({ loop: "sorted(edges)[:n - 1]", noCheck: true })],
    hints: [
      "for cost, a, b in sorted(edges): unpacks each edge, cheapest first. Now decide which of them to keep.",
      "Keep an edge only when find(a) != find(b). Then join the groups with parent[find(b)] = find(a).",
      "Inside the if: parent[rb] = ra, print(cost, a, b), cross(chosen, cost), chosen += 1, total += cost.",
    ],
    ai: {
      title: "Cheapest is fragile",
      body:
        "A spanning tree has exactly one path between any two islands, so one broken bridge splits the network in two. Real power grids follow the N-1 rule: losing any single line must not cut anyone off, so planners add a few extra loops on top of the cheapest tree.",
      question: "Why don't power companies build only the minimum spanning tree?",
      options: ["Trees are more expensive", "One failure would cut people off", "Trees can't carry electricity"],
      answer: 1,
      why: "The minimum spanning tree is the cheapest network, but it has no backup routes. Extra lines cost more and keep the lights on when one line fails.",
    },
  },
  {
    kind: "code",
    title: "Night Shift Planner",
    tag: "Debug",
    theme: "harbor",
    night: true,
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["lambda", "tuple", "algo"],
    mission:
      "The night-shift planner builds far too many bridges, and some cost a fortune. Each edge is [cost, a, b], listed by island. The plan should be Kruskal's minimum spanning tree: print each bridge as cost a b, then the total. Nano walks one plank per coin of the total, so an extra bridge sends it past the flag into the bay. Find the two bugs.",
    learn: "Kruskal needs both rules: sort by cost (index 0 of [cost, a, b]), and skip an edge whose ends already share a root, or it builds a loop.",
    ...trails(night(NIGHTS[0]), night(NIGHTS[1]), night(NIGHTS[2])),
    palette: PAL,
    par: 15,
    starter: DEBUG("1", false),
    solution: DEBUG("0", true),
    mustFail: [DEBUG("0", false), DEBUG("1", true)],
    hints: [
      "Print the edges in the order the loop sees them. Are they really cheapest first?",
      "e[1] is a, the first island. The cost is e[0]. Also: what happens when ra == rb, and the two islands are already joined?",
      "Sort with key=lambda e: e[0], and put the union, print and total += cost inside  if ra != rb:.",
    ],
    ai: {
      title: "Who gets connected?",
      body:
        "When a country plans broadband or power lines, the cheapest network reaches towns first, because many people live close together. Remote villages cost far more per home, so a pure lowest-cost plan may leave them until last, or never connect them.",
      question: "A government has money for one more fibre line. Which choice seems fairest to you?",
      options: ["The cheapest line, to connect the most homes", "The remote village that has no internet yet", "Ask the people affected and decide together"],
      answer: -1,
      whyEach: [
        "Cost per home matters: the same money helps more people. The risk is that the same places are always left out.",
        "This closes the digital divide for people with nothing yet, but fewer homes are helped for the same money.",
        "Listening to the people affected builds trust, though someone still has to weigh cost against fairness in the end.",
      ],
      why: "An algorithm can find the cheapest network, but deciding what counts as a cost, such as being left offline, is a human choice.",
    },
  },
  {
    kind: "code",
    title: "Prim Meets Kruskal",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["module", "tuple", "set", "algo"],
    mission:
      "Boss! Plan the bay twice. First, find the Kruskal total with union-find. Then run Prim from island 0 with heapq: keep a heap of (cost, a, b) where a is already built and b is new, pop the cheapest, skip it if b is already built, otherwise add b to seen, print cost a b, call cross(len(seen) - 2, cost), and push all of b's edges. Last, print kruskal and its total, then prim and its total. They must match!",
    learn: "Prim grows one tree from a start island and always adds the cheapest edge leaving it; Kruskal joins many small trees into one. The cut property makes both correct, so their totals are always equal.",
    ...trails(bossBay(BOSS_BAYS[0]), bossBay(BOSS_BAYS[1]), bossBay(BOSS_BAYS[2])),
    palette: PAL,
    par: 39,
    starter: `import heapq\n\nparent = list(range(n))\n\n${FIND}\n\n${CROSS("right", "left")}\n\n# 1. Kruskal: add up the total of the bridges it keeps\n\n# 2. Prim: adj[i] holds (cost, i, j) for every edge at island i\n#    start with seen = {0} and a heap of adj[0]\n#    pop, skip built islands, print cost a b, cross, push the new island's edges\n\n# 3. print("kruskal", ...) and print("prim", ...)`,
    solution: BOSS(),
    mustFail: [BOSS({ noPopCheck: true }), BOSS({ order: "island" }), BOSS({ noKruskalCheck: true }), NEAREST],
    hints: [
      "Build adj first: for cost, a, b in edges, add (cost, a, b) to adj[a] and (cost, b, a) to adj[b]. A tuple with the cost first makes the heap pop the cheapest.",
      "while heap: pop cost, a, b. If b in seen, continue: that edge would build a loop. Otherwise seen.add(b), print, cross(len(seen) - 2, cost), add the cost.",
      "Then push every edge in adj[b] with heapq.heappush(heap, e). Stale ones are skipped when popped. Kruskal is the Twist loop without the print and cross.",
    ],
    ai: {
      title: "Trees that find groups",
      body:
        "In machine learning, single-linkage clustering builds a minimum spanning tree over data points, with distance as the cost. Cutting its k - 1 most expensive edges leaves k groups of points that sit close together, with no labels needed.",
      question: "You cut the 2 most expensive bridges out of a spanning tree. What is left?",
      options: ["3 groups of islands", "2 groups of islands", "A loop"],
      answer: 0,
      why: "A tree is connected with no loops, so every cut edge splits one group into two: cutting 2 edges leaves 3 groups.",
    },
  },
];
