// Island 141 "Course Crag" (Y2, island 4 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Directed acyclic graphs: topological sort, cycle detection, and the critical path
// Strands: ALG, DAT. Theme: mine. Full brief: docs/botopia-islands.json ("141").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a course prerequisite dict and Kahn's algorithm with a min-heap. Predict the printed order.
//   2. Practice (py2, write-program): Order the mine's build tasks; print the order or 'CYCLE'.
//   3. Twist (py2, write-program): DFS with white/grey/black colours; print the cycle found (smallest start first).
//   4. Debug (py2, fix-bug): In-degrees are counted on the wrong end of each edge, and the queue is not refilled. Fix both.
//   5. Boss (py2, mini-project): Tasks have durations: print the earliest finish time and the critical path; Nano mines the crag tasks in that order.
// Notes: predict levels run without the university interpreter (no import), so the Tutorial's min-heap is
// written as min(ready) + ready.remove(c), which takes the same course heapq.heappop would; the mission says
// so. The code levels use the real heapq. In Practice and Debug Nano lays one track per task that gets
// scheduled, so a stuck (cyclic) plan stops her early. In the Twist she walks one step per task on the
// cycle. In the Boss every critical task is a rock: Nano mines it, then walks its duration, so the road is
// exactly as long as the earliest finish time and the rocks sit where each critical task starts.
import type { LevelDef } from "../levels.ts";
import { trails, type TrailSpec } from "./trail.ts";

type Edge = [string, string];

/** Kahn's algorithm, always taking the alphabetically smallest ready task (a min-heap). */
function kahn(tasks: string[], deps: Edge[]): string[] {
  const indeg = new Map(tasks.map((t) => [t, 0]));
  const after = new Map(tasks.map((t) => [t, [] as string[]]));
  for (const [a, b] of deps) {
    after.get(a)!.push(b);
    indeg.set(b, indeg.get(b)! + 1);
  }
  const ready = tasks.filter((t) => indeg.get(t) === 0);
  const order: string[] = [];
  while (ready.length) {
    ready.sort();
    const t = ready.shift()!;
    order.push(t);
    for (const n of after.get(t)!) {
      indeg.set(n, indeg.get(n)! - 1);
      if (indeg.get(n) === 0) ready.push(n);
    }
  }
  return order;
}

const ROAD = (dir: string, n: number) => `${dir}${n}`;

// ---------------------------------------------------------------- 2. Practice + 4. Debug: build orders

interface Plan {
  dir: string;
  tasks: string[];
  deps: Edge[];
}
const plan = (p: Plan): TrailSpec => {
  const order = kahn(p.tasks, p.deps);
  return {
    moves: ROAD(p.dir, order.length),
    vars: { tasks: p.tasks, deps: p.deps },
    out: [order.length < p.tasks.length ? "CYCLE" : order.join(" ")],
  };
};
const PLANS: Plan[] = [
  {
    dir: "E",
    tasks: ["shaft", "lamps", "rails", "cart", "pump", "drill"],
    deps: [["shaft", "rails"], ["lamps", "rails"], ["rails", "cart"], ["shaft", "pump"], ["pump", "drill"], ["cart", "drill"]],
  },
  {
    dir: "S",
    tasks: ["fans", "vent", "lift", "cage", "rope", "bell"],
    deps: [["fans", "vent"], ["vent", "lift"], ["lift", "cage"], ["cage", "vent"], ["fans", "rope"], ["rope", "bell"]],
  },
  {
    dir: "N",
    tasks: ["oil", "gears", "belt", "motor", "wheel", "drill", "test"],
    deps: [["gears", "motor"], ["oil", "motor"], ["belt", "wheel"], ["motor", "wheel"], ["wheel", "drill"], ["motor", "test"], ["drill", "test"]],
  },
];

const GRAPH = (indegEnd = "b") =>
  `indeg = {t: 0 for t in tasks}\nafter = {t: [] for t in tasks}\nfor a, b in deps:\n    after[a].append(b)\n    indeg[${indegEnd}] += 1`;
/** Kahn's loop; `pop` picks the next ready task, `refill` puts newly free tasks back in the queue */
const KAHN = (opts: { heap?: boolean; refill?: boolean } = {}) => {
  const heap = opts.heap ?? true;
  const refill = opts.refill ?? true;
  return (
    `ready = [t for t in tasks if indeg[t] == 0]\n${heap ? "heapq.heapify(ready)\n" : ""}order = []\nwhile ready:\n` +
    `    t = ${heap ? "heapq.heappop(ready)" : "ready.pop(0)"}\n    order.append(t)\n    forward()\n    for n in after[t]:\n        indeg[n] -= 1\n` +
    (refill ? `        if indeg[n] == 0:\n            ${heap ? "heapq.heappush(ready, n)" : "ready.append(n)"}\n` : "")
  );
};
const REPORT = 'if len(order) < len(tasks):\n    print("CYCLE")\nelse:\n    print(" ".join(order))';

const DEBUG_PLANS: Plan[] = [
  {
    dir: "W",
    tasks: ["plan", "dig", "prop", "rail", "cart", "lamp"],
    deps: [["plan", "dig"], ["dig", "prop"], ["plan", "lamp"], ["prop", "rail"], ["lamp", "rail"], ["rail", "cart"]],
  },
  {
    dir: "S",
    tasks: ["ore", "sift", "wash", "dry", "bag"],
    deps: [["ore", "sift"], ["sift", "wash"], ["wash", "dry"], ["dry", "bag"], ["ore", "wash"]],
  },
  {
    dir: "E",
    tasks: ["rope", "map", "hook", "climb", "peak"],
    deps: [["map", "climb"], ["rope", "hook"], ["hook", "climb"], ["climb", "peak"]],
  },
];

// ---------------------------------------------------------------- 3. Twist: hunting the loop

interface Loop {
  dir: string;
  links: Record<string, string[]>;
}
/** DFS with three colours, starts and neighbours in alphabetical order; the first cycle, rotated to its smallest name */
function firstCycle(links: Record<string, string[]>): string[] {
  const colour: Record<string, number> = {};
  for (const v of Object.keys(links)) colour[v] = 0;
  const path: string[] = [];
  let found: string[] = [];
  const dfs = (v: string): void => {
    colour[v] = 1;
    path.push(v);
    for (const n of [...links[v]].sort()) {
      if (found.length) return;
      if (colour[n] === 1) {
        found = path.slice(path.indexOf(n));
        return;
      }
      if (colour[n] === 0) dfs(n);
    }
    path.pop();
    colour[v] = 2;
  };
  for (const v of Object.keys(links).sort()) if (colour[v] === 0 && !found.length) dfs(v);
  if (!found.length) throw new Error("twist map needs a cycle");
  const i = found.indexOf([...found].sort()[0]);
  return [...found.slice(i), ...found.slice(0, i)];
}
const loop = (l: Loop): TrailSpec => {
  const c = firstCycle(l.links);
  return { moves: ROAD(l.dir, c.length), vars: { links: l.links }, out: [c.join(" ")] };
};
const LOOPS: Loop[] = [
  { dir: "E", links: { vent: ["pump"], pump: ["fan"], fan: ["drill"], drill: ["vent", "cart"], cart: [], lamp: ["cart"] } },
  { dir: "S", links: { anvil: ["bell"], bell: ["coal"], coal: [], rope: ["sled"], sled: ["tent"], tent: ["rope", "coal"], ore: ["sled"] } },
  { dir: "N", links: { gem: ["iron", "hook"], hook: ["jade"], iron: ["mill", "jade"], jade: [], mill: ["nail"], nail: ["kiln"], kiln: ["mill"] } },
];
const DFS = (seen = "colour[n] == GREY") =>
  `def dfs(v):\n    colour[v] = GREY\n    path.append(v)\n    for n in sorted(links[v]):\n        if found:\n            return\n        if ${seen}:\n            found.extend(path[path.index(n):])\n            return\n        if colour[n] == WHITE:\n            dfs(n)\n    path.pop()\n    colour[v] = BLACK`;
const TWIST = (opts: { seen?: string; starts?: string; rotate?: boolean } = {}) =>
  `WHITE, GREY, BLACK = 0, 1, 2\ncolour = {v: WHITE for v in links}\npath = []\nfound = []\n\n${DFS(opts.seen)}\n\n` +
  `for v in ${opts.starts ?? "sorted(links)"}:\n    if colour[v] == WHITE and not found:\n        dfs(v)\n` +
  ((opts.rotate ?? true) ? "i = found.index(min(found))\ncycle = found[i:] + found[:i]\n" : "cycle = found\n") +
  'print(" ".join(cycle))\nfor v in cycle:\n    forward()';

// ---------------------------------------------------------------- 5. Boss: the critical path

interface Job {
  dir: string;
  /** task -> duration, deliberately NOT in a topological order */
  time: Record<string, number>;
  deps: Edge[];
}
function critical(j: Job): { total: number; path: string[] } {
  const tasks = Object.keys(j.time);
  const before = new Map(tasks.map((t) => [t, [] as string[]]));
  for (const [a, b] of j.deps) before.get(b)!.push(a);
  const finish = new Map<string, number>();
  const prev = new Map<string, string | null>();
  for (const t of kahn(tasks, j.deps)) {
    const fs = before.get(t)!.map((p) => finish.get(p)!);
    const start = Math.max(0, ...fs);
    if (fs.filter((f) => f === start).length > 1) throw new Error(`tie before ${t}`);
    prev.set(t, fs.length ? before.get(t)![fs.indexOf(start)] : null);
    finish.set(t, start + j.time[t]);
  }
  const total = Math.max(...finish.values());
  if ([...finish.values()].filter((f) => f === total).length > 1) throw new Error("tie at the end");
  const path: string[] = [];
  for (let t: string | null = tasks.find((x) => finish.get(x) === total)!; t; t = prev.get(t)!) path.unshift(t);
  return { total, path };
}
const job = (j: Job): TrailSpec => {
  const { total, path } = critical(j);
  const marks: Record<number, string> = {};
  let at = 0;
  for (const t of path) {
    marks[at + 1] = "R";
    at += j.time[t];
  }
  if (j.time[path[path.length - 1]] < 2) throw new Error("the last critical task must take 2+ so its rock is not on the flag");
  return { moves: ROAD(j.dir, total), marks, vars: { time: j.time, deps: j.deps }, out: [String(total), path.join(" ")] };
};
const JOBS: Job[] = [
  {
    dir: "E",
    time: { gems: 3, cart: 2, rails: 3, pump: 4, shaft: 4, lamps: 2, survey: 2 },
    deps: [["survey", "shaft"], ["survey", "lamps"], ["shaft", "rails"], ["lamps", "rails"], ["rails", "cart"], ["shaft", "pump"], ["pump", "gems"], ["cart", "gems"]],
  },
  {
    dir: "S",
    time: { test: 2, track: 3, prop: 4, wire: 1, clear: 2, blast: 3 },
    deps: [["blast", "clear"], ["blast", "wire"], ["clear", "prop"], ["clear", "track"], ["wire", "track"], ["prop", "test"], ["track", "test"]],
  },
  {
    dir: "E",
    time: { ship: 3, sort: 2, haul: 4, brace: 2, light: 3, dig: 5, map: 1 },
    deps: [["map", "dig"], ["map", "light"], ["dig", "brace"], ["brace", "ship"], ["light", "haul"], ["haul", "sort"], ["sort", "ship"], ["dig", "haul"]],
  },
];
const BOSS_GRAPH =
  "before = {t: [] for t in time}\nafter = {t: [] for t in time}\nindeg = {t: 0 for t in time}\nfor a, b in deps:\n    after[a].append(b)\n    before[b].append(a)\n    indeg[b] += 1";
const BOSS_KAHN =
  "ready = [t for t in time if indeg[t] == 0]\nheapq.heapify(ready)\norder = []\nwhile ready:\n    t = heapq.heappop(ready)\n    order.append(t)\n    for n in after[t]:\n        indeg[n] -= 1\n        if indeg[n] == 0:\n            heapq.heappush(ready, n)";
const BOSS = (opts: { walk?: string; latest?: boolean; reverse?: boolean; total?: string } = {}) =>
  `import heapq\n\n${BOSS_GRAPH}\n\n${BOSS_KAHN}\n\nfinish = {}\nprev = {}\nfor t in ${opts.walk ?? "order"}:\n    start = 0\n    prev[t] = None\n    for p in before[t]:\n` +
  ((opts.latest ?? true)
    ? `        if finish${opts.walk ? ".get(p, 0)" : "[p]"} > start:\n            start = finish${opts.walk ? ".get(p, 0)" : "[p]"}\n            prev[t] = p\n`
    : `        start = max(start, finish[p])\n        prev[t] = before[t][0]\n`) +
  "    finish[t] = start + time[t]\nlast = order[0]\nfor t in order:\n    if finish[t] > finish[last]:\n        last = t\n" +
  `path = []\nwhile last != None:\n    path.append(last)\n    last = prev[last]\n${(opts.reverse ?? true) ? "path.reverse()\n" : ""}` +
  `print(${opts.total ?? "finish[path[-1]]"})\nprint(" ".join(path))\nfor t in path:\n    mine()\n    for i in range(time[t]):\n        forward()`;

export const ISLAND_141: LevelDef[] = [
  {
    kind: "predict",
    title: "Prerequisite Pass",
    tag: "Tutorial",
    theme: "mine",
    mission:
      "Welcome to Course Crag! The crag's school lists which courses must come before others. Kahn's algorithm counts each course's missing prerequisites (its in-degree) and keeps the courses that are ready. Here the smallest ready name is always taken first, exactly what heapq.heappop does on a min-heap. Predict every printed line.",
    learn:
      "Kahn's algorithm takes a course whose in-degree is 0, then lowers the in-degree of every course that waits for it. A min-heap of ready courses makes the order unique: always the smallest ready name first.",
    question: "What does the program print? Write one course per line, in order.",
    view: "py2",
    program:
      'needs = {\n    "Proofs": ["Logic"],\n    "Logic": [],\n    "Intro": [],\n    "Data": ["Intro"],\n    "Algo": ["Data", "Proofs"],\n    "Systems": ["Data"],\n}\nindeg = {}\nafter = {}\nfor c in needs:\n    indeg[c] = len(needs[c])\n    after[c] = []\nfor c in needs:\n    for p in needs[c]:\n        after[p].append(c)\n\nready = [c for c in needs if indeg[c] == 0]\nwhile ready:\n    c = min(ready)        # what heapq.heappop(ready) would give\n    ready.remove(c)\n    print(c)\n    for n in after[c]:\n        indeg[n] -= 1\n        if indeg[n] == 0:\n            ready.append(n)',
    ask: "output",
    heights: ["1111111", "1.....1", "1111111"],
    objects: ["E..R...", ".......", "...k..F"],
    hints: [
      "At the start only Logic and Intro have no prerequisites, so ready holds those two. Which name is smaller?",
      "Taking Intro frees Data. Now ready is Logic and Data, and D comes before L. Taking Data frees Systems, but Algo still waits for Proofs.",
      "After Intro, Data, Logic: write down what is ready at each step and take the smallest name. Algo needs BOTH Data and Proofs.",
    ],
    ai: {
      title: "Degree plans are graphs",
      body:
        "A university's prerequisite chart is a directed graph: an arrow from Data Structures to Algorithms means 'take this one first'. Course-planning tools and advisors use a topological order of this graph to suggest which courses fit in each semester.",
      question: "Why must a prerequisite chart never contain a cycle, like A needs B and B needs A?",
      options: [
        "Then no student could ever start either course",
        "Cycles make the chart too wide to print",
        "Universities only allow one prerequisite per course",
      ],
      answer: 0,
      why: "In a cycle every course waits for another one in the cycle, so none of them ever has in-degree 0. A topological order exists only when the graph is acyclic (a DAG).",
    },
  },
  {
    kind: "code",
    title: "Build Order Bench",
    tag: "Practice",
    theme: "mine",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["graph", "dict", "module"],
    mission:
      "The miners need a build order. tasks lists the jobs and deps holds pairs [a, b] meaning a must be done before b. Use Kahn's algorithm with heapq so the smallest ready name always goes next. Nano lays one track (forward()) for each task you schedule. At the end print the order on one line, or CYCLE if some tasks could never be scheduled.",
    learn:
      "Kahn's algorithm schedules every task of a DAG. If the queue empties while tasks are left over, those tasks wait on each other in a cycle, so no valid order exists.",
    ...trails(plan(PLANS[0]), plan(PLANS[1]), plan(PLANS[2])),
    palette: ["F", "L", "R", "rep", "ifelse", "fn"],
    par: 21,
    starter:
      "import heapq\n\nindeg = {t: 0 for t in tasks}\nafter = {t: [] for t in tasks}\n# for each pair a, b in deps: b waits for a\n\nready = []   # the tasks with in-degree 0, as a heap\norder = []\n# while ready: pop the smallest, add it to order, forward(),\n# and lower the in-degree of every task that waits for it\n\n# print CYCLE if order is too short, else the order",
    solution: `import heapq\n\n${GRAPH()}\n${KAHN()}${REPORT}`,
    mustFail: [
      `import heapq\n\n${GRAPH()}\n${KAHN({ heap: false })}${REPORT}`,
      `import heapq\n\n${GRAPH()}\n${KAHN()}print(" ".join(order))`,
      `import heapq\n\n${GRAPH()}\n${KAHN({ heap: true })}${REPORT.replace("len(order) < len(tasks)", "len(order) == 0")}`,
    ],
    hints: [
      "First turn deps into two dicts: after[a] lists the tasks that wait for a, and indeg[b] counts how many tasks b still waits for.",
      "Start ready with every task whose indeg is 0 and call heapq.heapify(ready). In the loop, heapq.heappop(ready) gives the smallest ready task.",
      "For each n in after[t]: indeg[n] -= 1, and when it reaches 0, heapq.heappush(ready, n). After the loop, if len(order) < len(tasks) print CYCLE.",
    ],
    ai: {
      title: "Build tools sort graphs",
      body:
        "Build tools like make and Bazel read which files are built from which and build them in a topological order. Python even has graphlib.TopologicalSorter, which raises a CycleError when the dependencies loop.",
      question: "An AI coding assistant sets up a build where module A must be built before B, and B before A. What should the build tool do?",
      options: [
        "Stop and report the dependency cycle",
        "Install them in a random order and hope",
        "Quietly skip both packages",
      ],
      answer: 0,
      why: "A cycle means there is no valid build order. Reporting it clearly lets a human (or the assistant) fix the design instead of hiding a broken install.",
    },
  },
  {
    kind: "code",
    title: "Grey Loop Hunt",
    tag: "Twist",
    theme: "mine",
    night: true,
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["graph", "recursion", "list"],
    mission:
      "Somewhere in the tunnel plan a loop is hiding. links[v] lists the tasks that wait for v. Run a DFS with colours: WHITE = not seen, GREY = on the current path, BLACK = finished. Try start tasks and neighbours in alphabetical order. Meeting a GREY task means a cycle! Print that cycle, rotated so it starts at its smallest name, and Nano steps forward once for each task in it.",
    learn:
      "In a DFS, an edge to a GREY node (still on the path) closes a cycle. An edge to a BLACK node is not a cycle: that node was already finished by another branch.",
    ...trails(loop(LOOPS[0]), loop(LOOPS[1]), loop(LOOPS[2])),
    palette: ["F", "L", "R", "rep", "ifelse", "fn"],
    par: 25,
    starter:
      "WHITE, GREY, BLACK = 0, 1, 2\ncolour = {v: WHITE for v in links}\npath = []\nfound = []\n\ndef dfs(v):\n    colour[v] = GREY\n    path.append(v)\n    # look at each neighbour n in sorted order:\n    #   GREY  -> the cycle is path from n to the end\n    #   WHITE -> dfs(n)\n    path.pop()\n    colour[v] = BLACK\n\n# start a dfs from every WHITE task, in sorted order\n# rotate found so its smallest name is first, print it,\n# and move forward once per task in the cycle",
    solution: TWIST(),
    mustFail: [TWIST({ seen: "colour[n] != WHITE" }), TWIST({ rotate: false }), TWIST({ starts: "[min(links)]" })],
    hints: [
      "Keep the current path as a list: append v when it turns GREY, pop it when it turns BLACK. A GREY neighbour n is somewhere in that list.",
      "path[path.index(n):] is the cycle. A BLACK neighbour is NOT a cycle: a diamond (two roads to one finished task) is fine.",
      "To rotate: i = found.index(min(found)), then cycle = found[i:] + found[:i]. Start a DFS from every WHITE task, not just the first one.",
    ],
    ai: {
      title: "Circular waits",
      body:
        "Cycles cause trouble far beyond courses. Spreadsheets warn about a 'circular reference' when cells depend on each other, and databases find deadlocks by looking for a cycle in the graph of which job waits for which. Teams of AI agents that wait on each other's results can get stuck the same way.",
      question: "Two programs each hold one file and wait for the other's file. What does a cycle detector see?",
      options: [
        "A cycle in the wait-for graph: a deadlock",
        "A DAG, so everything is fine",
        "Nothing, because files are not graphs",
      ],
      answer: 0,
      why: "A waits for B and B waits for A is a cycle of length 2. Neither can go on, so the system must break the cycle, for example by stopping one program.",
    },
  },
  {
    kind: "code",
    title: "Night Shift Mix-up",
    tag: "Debug",
    theme: "mine",
    night: true,
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["graph", "dict", "algo"],
    mission:
      "The night shift wrote this scheduler, but it prints only one task and Nano barely moves. There are two bugs: one where the in-degrees are counted, and one in the main loop. Fix both so Nano lays one track per task and the full order is printed.",
    learn:
      "A task's in-degree counts the tasks it still waits for. Kahn's algorithm only works if every task whose count reaches 0 joins the ready queue.",
    ...trails(plan(DEBUG_PLANS[0]), plan(DEBUG_PLANS[1]), plan(DEBUG_PLANS[2])),
    palette: ["F", "L", "R", "rep", "ifelse", "fn"],
    par: 18,
    starter: `import heapq\n\n${GRAPH("a")}\n${KAHN({ refill: false })}print(" ".join(order))`,
    solution: `import heapq\n\n${GRAPH()}\n${KAHN()}print(" ".join(order))`,
    mustFail: [
      `import heapq\n\n${GRAPH("a")}\n${KAHN()}print(" ".join(order))`,
      `import heapq\n\n${GRAPH()}\n${KAHN({ refill: false })}print(" ".join(order))`,
    ],
    hints: [
      "Run it and look at what is printed first: is it a task with no prerequisites, or one that nothing waits for?",
      "In for a, b in deps: the pair means b waits for a. Which of the two should get indeg += 1?",
      "Use indeg[b] += 1. Then inside for n in after[t], after indeg[n] -= 1 add: if indeg[n] == 0: heapq.heappush(ready, n).",
    ],
    ai: {
      title: "Shakey plans ahead",
      body:
        "Shakey (SRI, around 1970) was one of the first robots to plan its own actions. Its STRIPS planner only chose an action when all its preconditions were true, much like Kahn's algorithm only takes a task when its in-degree is 0.",
      question: "An AI planner picks 'drive into the room' before 'open the door'. What kind of bug is that?",
      options: [
        "A broken ordering: a precondition was ignored",
        "A spelling mistake in the plan",
        "No bug: any order is fine for robots",
      ],
      answer: 0,
      why: "Opening the door is a precondition of driving in. Planners, like topological sorts, must respect every 'this before that' edge, or the plan fails in the real world.",
    },
  },
  {
    kind: "code",
    title: "Critical Crag",
    tag: "Boss",
    theme: "mine",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["graph", "dict", "algo", "module"],
    mission:
      "Time to dig the crag! time[t] is how many days task t takes, and deps holds [a, b] pairs: b can start only when a is done. Teams work in parallel, so a task starts when its LAST prerequisite finishes. Print the earliest finish day of the whole project, then the critical path (the chain of tasks that sets that day) on one line. Then Nano digs it: for each critical task, mine() its rock and walk forward time[t] steps.",
    learn:
      "In a DAG, process tasks in topological order: finish[t] = time[t] + the largest finish of its prerequisites. Remember which prerequisite was largest, then walk back from the latest task to get the critical path.",
    ...trails(job(JOBS[0]), job(JOBS[1]), job(JOBS[2])),
    palette: ["F", "L", "R", "M", "rep", "ifelse", "fn"],
    par: 43,
    py2Limits: { ticks: 40000 },
    starter:
      "import heapq\n\n" +
      BOSS_GRAPH +
      "\n\n# 1. a topological order of the tasks (Kahn + heapq)\norder = []\n\n# 2. for t in order: finish[t] and prev[t] (the prerequisite that finishes last)\nfinish = {}\nprev = {}\n\n# 3. walk back from the task that finishes last, then reverse\npath = []\n\n# 4. print the finish day and the path, then dig:\nfor t in path:\n    mine()\n    for i in range(time[t]):\n        forward()",
    solution: BOSS(),
    mustFail: [
      BOSS({ walk: "time" }),
      BOSS({ latest: false }),
      BOSS({ reverse: false }),
      BOSS({ total: "sum(time.values())" }),
    ],
    hints: [
      "Reuse Kahn's algorithm from Build Order Bench to get order. The dict time is NOT in a safe order, so loop over order, not over time.",
      "For each t in order: start = the biggest finish[p] over p in before[t] (0 if none), and keep that p in prev[t]. Then finish[t] = start + time[t].",
      "last = the task with the biggest finish. Follow prev back: while last != None: path.append(last); last = prev[last]. Reverse path, print finish[path[-1]], then the path.",
    ],
    ai: {
      title: "The critical path method",
      body:
        "The critical path method was created in the late 1950s at DuPont, and the similar PERT method for the US Navy's Polaris missile programme. Planners still use it, and AI scheduling tools build on the same graph: tasks off the critical path have slack.",
      question: "Your project is late. Which task should get extra workers first?",
      options: [
        "A task on the critical path",
        "The shortest task in the plan",
        "Any task with slack",
      ],
      answer: 0,
      why: "Only critical tasks set the finish day. Speeding up a task with slack changes nothing, though if a critical task shrinks enough, another path may become critical.",
    },
  },
];
