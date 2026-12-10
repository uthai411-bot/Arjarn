// Island 167 "Flow Falls" (Y4, island 3 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Network flow: augmenting paths, Ford-Fulkerson with BFS (Edmonds-Karp), min cut, and bipartite matching
// Strands: ALG, DAT. Theme: maze. Full brief: docs/botopia-islands.json ("167").
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode: one augmentation on a 5-node network. Fill the residual capacities.
//   2. Practice (py2, write-program): Compute max flow on 3 networks; print each augmenting path and the total.
//   3. Twist (py2, write-program): After max flow, print the source side of the min cut and its capacity (equal to the flow).
//   4. Debug (py2, fix-bug): The residual graph forgets reverse edges, so the flow is not maximal. Fix it and a capacity update bug.
//   5. Boss (py2, mini-project): Match 8 robots to 8 jobs they can do using flow; print the pairs (ties by smallest id); Nano walks to its job.
//
// Notes on the build:
// - Every code level uses py2Mode "uni" so the BFS can use collections.deque (import only works on "uni" levels).
// - Ties are made canonical by visiting neighbours in sorted() order, so every augmenting path is fixed and the
//   printed paths can be checked exactly. Node names are letters (S = source, T = sink; the Boss uses r1..r8, j1..j8).
// - Nano's walk is tied to the answer: one step per augmenting path (Practice), one step per unit of flow (Debug),
//   and as many steps as Nano's job number (Boss), so a wrong flow leaves Nano short of the flag or in the water.
import type { LevelDef } from "../levels.ts";
import { grid, trail } from "./trail.ts";

// ---------------------------------------------------------------- shared Edmonds-Karp pieces
const IMPORT = "from collections import deque";
const BUILD =
  "res = {}\nfor u, v, c in pipes:\n    if u not in res:\n        res[u] = {}\n    if v not in res:\n        res[v] = {}\n    res[u][v] = c\n    res[v][u] = 0";
const BUILD_NO_BACK = BUILD.replace("\n    res[v][u] = 0", "");
const BFS =
  'def bfs():\n    prev = {"S": None}\n    q = deque(["S"])\n    while q:\n        u = q.popleft()\n        for v in sorted(res[u]):\n            if v not in prev and res[u][v] > 0:\n                prev[v] = u\n                q.append(v)\n    return prev';
const UPDATE = "        res[u][v] -= b\n        res[v][u] += b";
/** the augmenting loop; `after` runs once per path (inside the while), `upd` updates one pipe of the path */
const LOOP = (after: string, upd = UPDATE) =>
  'total = 0\nwhile True:\n    prev = bfs()\n    if "T" not in prev:\n        break\n    path = ["T"]\n    while path[0] != "S":\n        path.insert(0, prev[path[0]])\n    b = min(res[path[i]][path[i + 1]] for i in range(len(path) - 1))\n    for i in range(len(path) - 1):\n        u = path[i]\n        v = path[i + 1]\n' +
  upd +
  "\n    total += b" +
  (after ? "\n" + after : "");
const SHOW = '    print(" ".join(path), b)';
const TOTAL = 'print("total", total)';
const ROAD = "while not at_flag():\n    if not path_ahead():\n        if path_left():\n            left()\n        else:\n            right()\n    forward()";

// ---------------------------------------------------------------- level 1: one augmentation
const ONE_STEP =
  'pipes = [["S", "A", 6], ["S", "B", 4], ["A", "B", 2], ["A", "C", 3], ["B", "T", 5], ["C", "T", 7]]\n' +
  BUILD +
  '\npath = ["S", "A", "C", "T"]\nb = min(res[path[i]][path[i + 1]] for i in range(3))\nfor i in range(3):\n    u = path[i]\n    v = path[i + 1]\n    res[u][v] -= b\n    res[v][u] += b\nfor u, v, c in pipes:\n    print(u, v, res[u][v], res[v][u])';

// ---------------------------------------------------------------- level 2: Edmonds-Karp
const P1 = [["S", "A", 4], ["S", "B", 3], ["A", "C", 3], ["A", "B", 2], ["B", "D", 4], ["C", "T", 5], ["D", "T", 4], ["C", "D", 1]];
const P2 = [["S", "A", 5], ["S", "C", 2], ["A", "B", 3], ["A", "D", 4], ["B", "T", 4], ["C", "D", 3], ["D", "T", 3], ["D", "B", 2]];
const P3 = [["S", "A", 2], ["S", "C", 3], ["A", "B", 3], ["A", "D", 2], ["C", "B", 2], ["B", "T", 3], ["D", "T", 3]];
const STEP_PER_PATH = SHOW + "\n    forward()";
const EK = (bfs = BFS, upd = UPDATE) => [IMPORT, BUILD, bfs, LOOP(STEP_PER_PATH, upd), TOTAL].join("\n");

// ---------------------------------------------------------------- level 3: min cut
const T1 = [["S", "A", 3], ["S", "B", 7], ["A", "C", 4], ["B", "A", 2], ["B", "D", 3], ["C", "T", 6], ["D", "C", 2], ["D", "T", 2], ["C", "B", 1]];
const T2 = [["S", "A", 5], ["S", "B", 4], ["A", "B", 3], ["A", "C", 2], ["B", "D", 5], ["C", "T", 8], ["D", "T", 4], ["D", "A", 2]];
const T3 = [["S", "A", 2], ["S", "B", 6], ["S", "C", 3], ["A", "D", 4], ["B", "D", 1], ["B", "E", 4], ["C", "E", 2], ["D", "T", 5], ["E", "T", 3], ["E", "A", 3]];
const CUT = (cond = "u in side and v not in side", early = false) =>
  [
    IMPORT,
    BUILD,
    BFS,
    early ? "side = bfs()" : "",
    LOOP(""),
    early ? "" : "side = bfs()",
    'print("flow", total)',
    'print("side", " ".join(sorted(side)))',
    "cut = 0\nfor u, v, c in pipes:\n    if " + cond + ":\n        cut += c",
    'print("cut", cut)',
    ROAD,
  ]
    .filter((s) => s)
    .join("\n");

// ---------------------------------------------------------------- level 4: the broken residual graph
const D1 = [["S", "A", 1], ["S", "C", 1], ["A", "B", 1], ["A", "D", 1], ["C", "B", 1], ["B", "T", 1], ["D", "T", 1]];
const D2 = [["S", "A", 4], ["S", "B", 2], ["A", "C", 2], ["A", "D", 3], ["B", "C", 3], ["C", "T", 4], ["D", "T", 2]];
const D3 = [["S", "A", 3], ["S", "B", 3], ["A", "C", 3], ["B", "C", 1], ["B", "E", 2], ["C", "D", 2], ["C", "T", 2], ["D", "T", 3], ["E", "D", 2]];
const RIDE = "for step in range(total):\n    forward()";
const FALLS = (build: string, upd: string) => [IMPORT, build, BFS, LOOP(SHOW, upd), TOTAL, RIDE].join("\n");

// ---------------------------------------------------------------- level 5: robots and jobs
const NET = (jobCap = "1") =>
  'pipes = []\nfor r in range(1, 9):\n    pipes.append(["S", "r" + str(r), 1])\n    for j in can[r - 1]:\n        pipes.append(["r" + str(r), "j" + str(j), 1])\nfor j in range(1, 9):\n    pipes.append(["j" + str(j), "T", ' +
  jobCap +
  "])";
const PAIRS =
  'myjob = 0\nfor r in range(1, 9):\n    for j in can[r - 1]:\n        if res["r" + str(r)]["j" + str(j)] == 0:\n            print("robot", r, "job", j)\n            if r == 1:\n                myjob = j\nprint("matched", total)';
const GO = "for step in range(myjob):\n    forward()";
const MATCH = (jobCap = "1", upd = UPDATE) => [IMPORT, NET(jobCap), BUILD, BFS, LOOP("", upd), PAIRS, GO].join("\n");
const GREEDY =
  'taken = []\ntotal = 0\nmyjob = 0\nfor r in range(1, 9):\n    for j in can[r - 1]:\n        if j not in taken:\n            taken.append(j)\n            print("robot", r, "job", j)\n            total += 1\n            if r == 1:\n                myjob = j\n            break\nprint("matched", total)\n' +
  GO;
const B1 = [[1, 2], [1], [2, 3, 5], [3, 4], [4, 6], [5, 7], [6, 8], [7, 8]];
const B2 = [[3, 4], [1, 3], [1], [2, 5, 6], [2], [5, 7], [6, 8], [4, 7]];
const B3 = [[5, 6], [1, 2], [2, 3], [1, 3, 4], [4, 6], [5], [8], [8]];
/** a straight corridor of job tiles 1, 2, ... with Nano's job at the end (the flag) */
const jobs = (myjob: number) => {
  const marks: Record<number, string> = {};
  for (let i = 1; i < myjob; i++) marks[i] = String(i);
  return { moves: `E${myjob}`, marks };
};

/** what each map must print, worked out by running the solutions */
const OUT: Record<string, string[]> = {
  "2a": ["S A C T 3", "S B D T 3", "S A B D T 1", "total 7"],
  "2b": ["S A B T 3", "S A D T 2", "S C D T 1", "S C D B T 1", "total 7"],
  "2c": ["S A B T 2", "S C B T 1", "S C B A D T 1", "total 4"],
  "3a": ["flow 7", "side A B S", "cut 7"],
  "3b": ["flow 6", "side A B D S", "cut 6"],
  "3c": ["flow 8", "side A B C E S", "cut 8"],
  "4a": ["S A B T 1", "S C B A D T 1", "total 2"],
  "4b": ["S A C T 2", "S A D T 2", "S B C T 2", "total 6"],
  "4c": ["S A C T 2", "S A C D T 1", "S B C D T 1", "S B E D T 1", "total 5"],
  "5a": ["robot 1 job 2", "robot 2 job 1", "robot 3 job 5", "robot 4 job 3", "robot 5 job 4", "robot 6 job 7", "robot 7 job 6", "robot 8 job 8", "matched 8"],
  "5b": ["robot 1 job 4", "robot 2 job 3", "robot 3 job 1", "robot 4 job 6", "robot 5 job 2", "robot 6 job 5", "robot 7 job 8", "robot 8 job 7", "matched 8"],
  "5c": ["robot 1 job 6", "robot 2 job 1", "robot 3 job 2", "robot 4 job 3", "robot 5 job 4", "robot 6 job 5", "robot 7 job 8", "matched 7"],
};
const o = (k: string) => OUT[k];

export const ISLAND_167: LevelDef[] = [
  // ---------------------------------------------------------------- 1. Tutorial
  {
    kind: "predict",
    title: "Spare Capacity",
    tag: "Tutorial",
    theme: "maze",
    mission:
      "Welcome to Flow Falls! Water runs from the spring S to the pool T through one-way pipes, and each pipe has a capacity. The residual graph keeps two numbers per pipe: forward (room that is still free) and back (flow we could send back, to undo it). This program pushes water along one path, S A C T. Predict the residual numbers it prints for every pipe.",
    learn:
      "One augmentation: find the bottleneck b, the smallest residual capacity on the path. Then every pipe on the path loses b forward and gains b back. Pipes off the path do not change.",
    question: "Fill in the empty rows: from, to, the forward residual and the back residual after the augmentation.",
    view: "py2",
    program: ONE_STEP,
    ask: "table",
    table: { cols: ["from", "to", "forward", "back"], fill: [0, 2, 3, 5] },
    ...grid(["S.#...", "#...#F"], "E"),
    hints: [
      "Only the three pipes on the path S A C T change. Every other pipe keeps its capacity forward and 0 back.",
      "First find the bottleneck b: the smallest of the forward numbers on S A, A C and C T. Then forward goes down by b and back goes up by b.",
      "b = min(6, 3, 7) = 3. So S A becomes 3 3, A C becomes 0 3 (it is full), and C T becomes 4 3. A B is off the path: 2 0.",
    ],
    ai: {
      title: "Spare room in the pipes",
      body:
        "City water, power and data networks are planned with capacities: litres per second, megawatts, gigabits per second. When some flow already uses a pipe, what matters for new demand is the spare room, which is exactly a residual capacity. The back number is just as useful: it says how much flow could be moved somewhere else.",
      question: "A pipe can carry 6 units and 3 units already flow through it. What are its residual numbers?",
      options: ["6 forward, 0 back", "3 forward, 3 back", "3 forward, 0 back"],
      answer: 1,
      why: "Forward is the free room, 6 - 3 = 3. Back is the flow that could be undone, 3. Together they always add up to the capacity.",
    },
  },

  // ---------------------------------------------------------------- 2. Practice
  {
    kind: "code",
    title: "Shortest Paths First",
    tag: "Practice",
    theme: "maze",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["graph", "algo", "dict", "module"],
    mission:
      "pipes lists the falls as [from, to, capacity]; S is the spring and T the pool. The starter builds the residual graph res. Write Edmonds-Karp: BFS from S over pipes with res > 0 (visit neighbours in sorted order), rebuild the path to T, push its bottleneck b, and repeat until T can't be reached. For each path print the nodes and b, like S A C T 3, and Nano steps forward once. Then print 'total' and the flow.",
    learn:
      "Edmonds-Karp is Ford-Fulkerson with BFS: always augment along a SHORTEST path in the residual graph. Each augmentation fills at least one pipe, and the BFS rule means at most O(V*E) augmentations, so it finishes in O(V*E^2) time.",
    ...trail({ moves: "E3", out: o("2a"), vars: { pipes: P1 } }),
    tests: [trail({ moves: "E4", out: o("2b"), vars: { pipes: P2 } }), trail({ moves: "N3", out: o("2c"), vars: { pipes: P3 } })],
    palette: ["F"],
    par: 37,
    starter:
      IMPORT +
      "\n" +
      BUILD +
      '\n# def bfs(): prev = {"S": None}, a deque starting at "S"; for each u popped,\n#     for v in sorted(res[u]): if v is new and res[u][v] > 0, set prev[v] = u and queue v. Return prev.\n# total = 0. Repeat: prev = bfs(); stop if "T" not in prev.\n#     Rebuild path from T back to S, b = smallest res on the path,\n#     take b off each pipe forward and add b back, total += b,\n#     print(" ".join(path), b) and forward().\n# print("total", total)',
    solution: EK(),
    mustFail: [EK(BFS, "        res[u][v] -= b"), EK(BFS.replace("q.popleft()", "q.pop()"))],
    hints: [
      "bfs() is the BFS you know from Graph Galaxy, with one extra rule: only follow a pipe while res[u][v] > 0. It returns prev, so 'T' in prev tells you if a path exists.",
      "Rebuild the path with path = [\"T\"] and while path[0] != \"S\": path.insert(0, prev[path[0]]). The bottleneck is min(res[path[i]][path[i + 1]] for i in range(len(path) - 1)).",
      "For each pipe u, v on the path: res[u][v] -= b and res[v][u] += b. Then total += b, print(\" \".join(path), b) and forward(). After the loop: print(\"total\", total).",
    ],
    ai: {
      title: "Why the shortest path?",
      body:
        "Plain Ford-Fulkerson may pick any augmenting path, and with unlucky choices it can need as many rounds as the size of the flow, millions on a data network with big capacities. In 1970 Yefim Dinitz, and in 1972 Jack Edmonds and Richard Karp, showed that choosing SHORTEST paths bounds the work by the size of the graph instead. Network operators run flow algorithms like these to plan link capacity.",
      question: "What does the BFS rule (always a shortest augmenting path) guarantee?",
      options: [
        "At most O(V*E) augmentations, however big the capacities are",
        "Every path carries more flow than the one before",
        "BFS uses less memory than DFS",
      ],
      answer: 0,
      why: "With BFS, the distance from S to each node never shrinks, and each pipe can be the bottleneck only O(V) times. So the number of rounds depends on the graph, not on the capacities.",
    },
  },

  // ---------------------------------------------------------------- 3. Twist
  {
    kind: "code",
    title: "Where the Falls Choke",
    tag: "Twist",
    theme: "maze",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["graph", "algo", "dict", "logic"],
    mission:
      "Your max-flow code is here, without the path prints. When it stops, run bfs() once more: the nodes it can still reach form the source side of a minimum cut. Print 'flow' and the total, then 'side' and those node names in sorted order, then 'cut' and the sum of the capacities of the pipes that go FROM the side TO a node outside it. Then Nano follows the maze path to the flag.",
    learn:
      "Max-flow min-cut theorem: the biggest flow equals the smallest total capacity of pipes you must cut to separate S from T. After max flow, the nodes S can still reach in the residual graph are one side of such a cut, and every pipe leaving that side is full.",
    ...trail({ moves: "E2 S2 E3 N2 E2", out: o("3a"), vars: { pipes: T1 } }),
    tests: [
      trail({ moves: "S2 E2 S2 W1 S2", out: o("3b"), vars: { pipes: T2 } }),
      trail({ moves: "N3 E3 S1 E2 N3", out: o("3c"), vars: { pipes: T3 } }),
    ],
    palette: ["F", "L", "R"],
    par: 49,
    starter: [IMPORT, BUILD, BFS, LOOP(""), "# side = the nodes bfs() can still reach (the keys of what it returns)\n# print(\"flow\", total)\n# print(\"side\", ...the side's names, sorted, joined by spaces...)\n# cut = the sum of c for pipes [u, v, c] that leave the side\n# print(\"cut\", cut)", ROAD].join("\n"),
    solution: CUT(),
    mustFail: [CUT("u in side and v not in side", true), CUT("(u in side) != (v in side)"), CUT("c > 0 and res[u][v] == 0")],
    hints: [
      "Call side = bfs() AFTER the loop. Its keys are the nodes S can still reach, and T is not one of them (that is why the loop stopped).",
      "sorted(side) gives the names in order, and \" \".join(...) puts spaces between them. Only count a pipe when u is in side and v is NOT.",
      "cut = 0, then for u, v, c in pipes: if u in side and v not in side: cut += c. A pipe that comes back INTO the side does not count, and neither does every full pipe.",
    ],
    ai: {
      title: "The railway report",
      body:
        "In 1955 T. E. Harris and F. S. Ross wrote a secret report for the US Air Force about the railways of the Soviet Union and Eastern Europe: what was the smallest set of lines that would cut the network? That is a minimum cut. In 1956 Ford and Fulkerson proved that it always equals the maximum flow. City planners use the same idea to find the roads, pipes or cables that limit a whole system.",
      question: "A city wants more cars per hour from the suburbs to downtown. Where should it look first?",
      options: ["The longest roads", "The roads in the minimum cut", "The roads with the most traffic lights"],
      answer: 1,
      why: "The minimum cut is the bottleneck. Widening a road that crosses no minimum cut cannot raise the maximum flow at all.",
    },
  },

  // ---------------------------------------------------------------- 4. Debug
  {
    kind: "code",
    title: "No Way Back",
    tag: "Debug",
    theme: "maze",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["graph", "algo", "dict"],
    mission:
      "Nano rides the falls one step per unit of flow, but this max-flow code stops too early and Nano is stranded. Two bugs: the residual graph has no reverse (back) pipes, so a bad early path can never be undone, and the update after each path is wrong. The BFS and the printing are fine. Fix both bugs so every path and the true total are printed and Nano reaches the flag.",
    learn:
      "Back edges are what make augmenting paths correct: pushing flow back along a reverse pipe undoes part of an earlier choice. And an augmentation only takes the bottleneck b off each pipe on the path; most pipes still have room left.",
    ...trail({ moves: "E2", out: o("4a"), vars: { pipes: D1 } }),
    tests: [trail({ moves: "E6", out: o("4b"), vars: { pipes: D2 } }), trail({ moves: "E5", out: o("4c"), vars: { pipes: D3 } })],
    palette: ["F"],
    par: 38,
    starter: FALLS(BUILD_NO_BACK, "        res[u][v] = 0"),
    solution: FALLS(BUILD, UPDATE),
    mustFail: [
      FALLS(BUILD, "        res[u][v] = 0\n        res[v][u] += b"),
      FALLS(BUILD, "        res[u][v] -= b"),
      FALLS(BUILD, "        res[u][v] = 0"),
      FALLS(BUILD_NO_BACK, "        res[u][v] -= b"),
    ],
    hints: [
      "Trace map 1 on paper. After S A B T, the only way left is S C B, then BACK from B to A, then A D T. Can the code ever walk from B to A?",
      "Two places need a fix. When res is built, every pipe u, v also needs a reverse pipe res[v][u] = 0. And res[u][v] = 0 pretends every pipe on the path is now full, but only the bottleneck is.",
      "In the build, add res[v][u] = 0 after res[u][v] = c. In the update, use res[u][v] -= b and add the line res[v][u] += b.",
    ],
    ai: {
      title: "When a new road makes traffic worse",
      body:
        "In a max-flow network an extra pipe never lowers the maximum. Real traffic is different: each driver picks the route that is fastest for them. In 1968 Dietrich Braess showed that a new road can then make EVERY trip slower (Braess's paradox). When Seoul removed a busy elevated highway over the Cheonggyecheon stream in 2003, the feared traffic chaos did not come.",
      question: "Why can a new road slow everyone down, when an extra pipe never lowers a max flow?",
      options: [
        "Drivers each choose their own fastest route, not the best plan for everyone",
        "Cars are slower than water",
        "The max-flow algorithm is wrong for roads",
      ],
      answer: 0,
      why: "Max flow assumes a planner sends the flow. Selfish route choices can crowd onto the new road and leave everyone worse off, which is why traffic planners model how drivers behave, too.",
    },
  },

  // ---------------------------------------------------------------- 5. Boss
  {
    kind: "code",
    title: "Jobs at the Falls",
    tag: "Boss",
    theme: "maze",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["graph", "algo", "list", "module"],
    mission:
      "Final boss! Eight robots need jobs: can[r - 1] lists the jobs (1 to 8) robot r can do. Build a flow network: S to each robot rN, robot to each job jN it can do, each job to T, all with capacity 1. Run your Edmonds-Karp (sorted BFS, so smaller ids are tried first). Print 'robot', r, 'job', j for every matched pair in robot order, then 'matched' and the flow. Nano is robot 1: it walks forward to its job number.",
    learn:
      "Bipartite matching is a max-flow problem: capacity 1 everywhere means each robot takes at most one job and each job one robot, and the max flow is the largest number of pairs. A pipe r to j with no room left (res = 0) is a chosen pair.",
    ...trail({ ...jobs(2), out: o("5a"), vars: { can: B1 } }),
    tests: [trail({ ...jobs(4), out: o("5b"), vars: { can: B2 } }), trail({ ...jobs(6), out: o("5c"), vars: { can: B3 } })],
    palette: ["F"],
    par: 51,
    starter:
      IMPORT +
      '\n# 1. pipes = [] then add ["S", "r1", 1] ... ["S", "r8", 1],\n#    ["rN", "jM", 1] for every job M in can[N - 1], and ["j1", "T", 1] ... ["j8", "T", 1]\n# 2. Build res and run your Edmonds-Karp from Shortest Paths First (no path prints)\n# 3. For r in 1..8 and each j in can[r - 1]: if res["r" + str(r)]["j" + str(j)] == 0, print("robot", r, "job", j)\n#    and remember robot 1\'s job in myjob\n# 4. print("matched", total), then Nano steps forward myjob times',
    solution: MATCH(),
    mustFail: [GREEDY, MATCH("8"), MATCH("1", "        res[u][v] -= b")],
    hints: [
      "Names make it easy: \"r\" + str(r) and \"j\" + str(j). Three loops of pipes.append build the network: S to robots, robots to their jobs, jobs to T.",
      "Reuse the code that builds res, bfs() and the augmenting loop from Shortest Paths First unchanged: the back pipes let robot 2 push robot 1 to another job when they both want job 1.",
      "After the loop, for r in range(1, 9): for j in can[r - 1]: if res[\"r\" + str(r)][\"j\" + str(j)] == 0, that pair is matched: print it, and if r == 1, set myjob = j. End with print(\"matched\", total) and forward() myjob times.",
    ],
    ai: {
      title: "Who gets matched?",
      body:
        "Matching algorithms pair people and things every day: ride-hailing apps match drivers to riders, and kidney exchange programmes in several countries use them to find chains of donors and patients who are compatible. A maximum matching gives the most pairs, but the people being matched may also care about fairness, waiting time and choice.",
      question: "A city's job service finds the most matches. Should it also put people who waited longest first, even if that means one fewer match?",
      options: ["Yes: fairness to people who waited matters", "No: the most matches helps the most people", "It depends on what is at stake for each person"],
      answer: -1,
      why: "There is no single right answer. Engineers turn values into rules, such as weights or priorities, and the people affected should help choose them.",
      whyEach: [
        "A fair point: a long wait can hurt someone a lot, and a weighted matching can give them priority.",
        "Also a fair point: one more match is one more person helped, which is what a maximum matching gives.",
        "That is often how real systems are designed: kidney exchanges, for example, weigh urgency and waiting time, not only the number of matches.",
      ],
    },
  },
];
