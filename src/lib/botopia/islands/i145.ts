// Island 145 "Crossroads Commons" (Y2, island 8 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Review: trees, heaps, graphs, DP and specs; choosing the right structure for a workload
// Strands: DBG, ALG, DAT, PRG. Theme: city. Full brief: docs/botopia-islands.json ("145").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 145.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a heap pop order, a union-find answer and a DP cell. Predict each.
//   2. Practice (py2, write-program): A mixed workload (inserts, min queries, membership) must run within the tick budget; a plain list is a mustFail.
//   3. Twist (NEW_KIND:testlab, test-cases): Testlab kill mode: cases that kill 4 broken topological sorts.
//   4. Debug (NEW_KIND:predict, predict-output): Tap-lines mode: a 35-line Dijkstra pull request with 2 seeded issues; tap them.
//   5. Boss (py2, mini-project): Plan deliveries with Dijkstra, schedule with a heap, and choose parcels with knapsack; Nano completes the route.
//
// Adaptations (what the engine can and cannot do):
// - Predict levels run Python without import, so the Tutorial is a pseudocode text view (PUSH / POP / UNION /
//   FIND are textbook operations) with a py2 reference, and the Debug pull request is the classic O(V^2)
//   Dijkstra that picks the closest unfinished stop with a loop instead of heapq.
// - The Twist's graphs are typed as a list of "chains": "abc" means a before b, and b before c. Every list
//   of texts is then a valid input, so the domain needs no "badly formed edge" rule. The four robots split
//   into two cycle bugs and two order bugs, so two clever tests are the fewest that catch all four.
// - The Practice's tick budget is Nano's normal limit (20 000 ticks). The rush-hour map has 5 000 open
//   reports, so every list scan (min, remove, in) costs about 40 ticks and the plain list runs out of time.
import type { LevelDef, MapSpec, PyData } from "../levels.ts";
import { grid, trail, trails } from "./trail.ts";

// ---------------------------------------------------------------- shared: a fixed pseudo-random generator

/** Park-Miller: products stay below 2^53, so the numbers are exact and never change */
function rng(seed: number) {
  let s = seed;
  return (n: number) => {
    s = (s * 48271) % 2147483647;
    return Math.floor((s / 2147483647) * n);
  };
}

// ---------------------------------------------------------------- 1. Tutorial: three quick reads

const READS = `// 1. Bus depot: a min-heap of departure times
H ← empty min-heap
FOR t IN [40, 15, 25, 5]
    PUSH(H, t)
ENDFOR
a ← POP(H)
b ← POP(H)
PUSH(H, 10)
OUTPUT a, b, POP(H), POP(H)

// 2. Street lights: union-find over crossings 0 to 5
FOR i ← 0 TO 5
    parent[i] ← i
ENDFOR
UNION(0, 1)
UNION(2, 3)
UNION(1, 3)
UNION(1, 0)
groups ← 0
FOR i ← 0 TO 5
    IF FIND(i) = i THEN groups ← groups + 1
ENDFOR
OUTPUT groups

// 3. Walking routes: ways[r][c] counts the routes from the top-left
//    crossing that only go east or south. X is a closed crossing.
city ← ["....",
        ".X..",
        "...."]
FOR r ← 0 TO 2
    FOR c ← 0 TO 3
        IF city[r][c] = "X" THEN ways[r][c] ← 0
        ELSE IF r = 0 OR c = 0 THEN ways[r][c] ← 1
        ELSE ways[r][c] ← ways[r - 1][c] + ways[r][c - 1]
    ENDFOR
ENDFOR
OUTPUT ways[2][3]`;

const READS_REF = `h = []
for t in [40, 15, 25, 5]:
    h.append(t)
a = min(h)
h.remove(a)
b = min(h)
h.remove(b)
h.append(10)
c = min(h)
h.remove(c)
d = min(h)
h.remove(d)
print(a, b, c, d)

parent = [0, 1, 2, 3, 4, 5]
def find(i):
    while parent[i] != i:
        i = parent[i]
    return i
def union(x, y):
    rx = find(x)
    ry = find(y)
    if rx != ry:
        parent[ry] = rx
union(0, 1)
union(2, 3)
union(1, 3)
union(1, 0)
groups = 0
for i in range(6):
    if find(i) == i:
        groups += 1
print(groups)

city = ["....", ".X..", "...."]
ways = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]
for r in range(3):
    for c in range(4):
        if city[r][c] == "X":
            ways[r][c] = 0
        elif r == 0 or c == 0:
            ways[r][c] = 1
        else:
            ways[r][c] = ways[r - 1][c] + ways[r][c - 1]
print(ways[2][3])`;

// ---------------------------------------------------------------- 2. Practice: the repair desk

type Op = [string] | [string, number];
/** a day at the city repair desk: open reports, then adds, fixes (most urgent = smallest) and checks */
function deskDay(backlog: number[], ops: Op[]) {
  const open = new Set(backlog);
  let fixed = 0,
    total = 0,
    found = 0;
  for (const op of ops) {
    if (op[0] === "add") open.add(op[1]!);
    else if (op[0] === "fix") {
      let m = Infinity;
      for (const x of open) if (x < m) m = x;
      if (m === Infinity) throw new Error("desk: fix with no open report");
      open.delete(m);
      fixed++;
      total += m;
    } else if (open.has(op[1]!)) found++;
  }
  return [`fixed ${fixed} sum ${total}`, `checks ${found}`];
}
/** a generated day: `n` open reports, then `k` jobs (about 1 add : 2 fixes : 2 checks) */
function busyDesk(seed: number, n: number, k: number) {
  const r = rng(seed);
  const used = new Set<number>();
  const fresh = () => {
    let x = 0;
    do x = 1 + r(99999);
    while (used.has(x));
    used.add(x);
    return x;
  };
  const backlog = Array.from({ length: n }, fresh);
  const open = [...backlog];
  const ops: Op[] = [];
  for (let i = 0; i < k; i++) {
    const roll = r(5);
    if (roll === 0) {
      const x = fresh();
      open.push(x);
      ops.push(["add", x]);
    } else if (roll <= 2 && open.length) {
      const m = Math.min(...open);
      open.splice(open.indexOf(m), 1);
      ops.push(["fix"]);
    } else {
      // half the checks ask about a report that is still open, half about a fixed or unknown one
      const x = r(2) && open.length ? open[r(open.length)] : 1 + r(99999);
      ops.push(["check", x]);
    }
  }
  return { backlog, ops };
}
function deskMap(moves: string, backlog: number[], ops: Op[]) {
  return { moves, vars: { backlog, ops: ops as PyData }, out: deskDay(backlog, ops) };
}
const SMALL_DESK: Op[] = [["fix"], ["add", 25], ["check", 17], ["fix"], ["check", 17], ["add", 3], ["check", 63], ["fix"], ["check", 99]];
const MID = busyDesk(145, 40, 60);
const RUSH = busyDesk(2026, 5000, 1500);

const DESK_END = `print("fixed", fixed, "sum", total)
print("checks", found)
while not at_flag():
    forward()`;
/** the plain list: correct, but min, remove and in walk every open report */
const DESK_LIST = `waiting = list(backlog)
fixed = 0
total = 0
found = 0
for op in ops:
    if op[0] == "add":
        waiting.append(op[1])
    elif op[0] == "fix":
        r = min(waiting)
        waiting.remove(r)
        fixed += 1
        total += r
    elif op[1] in waiting:
        found += 1
${DESK_END}`;
/** a heap for "most urgent" and a set for "is it open?"; `check` says how membership is answered */
const DESK_HEAP = (check: "set" | "heap") => `import heapq
heap = list(backlog)
heapq.heapify(heap)
${check === "set" ? "open_now = set(backlog)\n" : ""}fixed = 0
total = 0
found = 0
for op in ops:
    if op[0] == "add":
        heapq.heappush(heap, op[1])
${check === "set" ? "        open_now.add(op[1])\n" : ""}    elif op[0] == "fix":
        r = heapq.heappop(heap)
${check === "set" ? "        open_now.remove(r)\n" : ""}        fixed += 1
        total += r
    elif op[1] in ${check === "set" ? "open_now" : "heap"}:
        found += 1
${DESK_END}`;
/** a set only: membership is fast, but finding the most urgent report walks the whole set */
const DESK_SET = `open_now = set(backlog)
fixed = 0
total = 0
found = 0
for op in ops:
    if op[0] == "add":
        open_now.add(op[1])
    elif op[0] == "fix":
        r = min(open_now)
        open_now.remove(r)
        fixed += 1
        total += r
    elif op[1] in open_now:
        found += 1
${DESK_END}`;

// ---------------------------------------------------------------- 3. Twist: four broken topological sorts

/** the reference topological sort (Kahn's algorithm, alphabetical when several tasks are ready);
 *  each switch turns on one robot's bug */
function topo(bug: "" | "nocheck" | "fifo" | "selfloop" | "lonely") {
  const register = `        for t in c:
            if t not in need:
                need[t] = 0
                after[t] = []
`;
  const lonelyRegister = `            for t in [c[i], c[i + 1]]:
                if t not in need:
                    need[t] = 0
                    after[t] = []
`;
  return `def order(chains):
    need = {}
    after = {}
    for c in chains:
${bug === "lonely" ? "" : register}        for i in range(len(c) - 1):
${bug === "lonely" ? lonelyRegister : ""}${bug === "selfloop" ? "            if c[i] == c[i + 1]:\n                continue\n" : ""}            after[c[i]].append(c[i + 1])
            need[c[i + 1]] += 1
    ready = sorted([t for t in need if need[t] == 0])
    done = []
    while ready:
        t = ready.pop(0)
        done.append(t)
        for u in after[t]:
            need[u] -= 1
            if need[u] == 0:
                ready.append(u)
${bug === "fifo" ? "" : "        ready.sort()\n"}${bug === "nocheck" ? "" : "    if len(done) < len(need):\n        return []\n"}    return done`;
}

// ---------------------------------------------------------------- 4. Debug: the Dijkstra pull request

const PR = (pick: string, relax: string) => `# Pull request #145 by Kit: "Add cheapest_route() for the night buses"
# The bus lanes are one-way. roads[a][b] is the minutes from stop a to stop b.
INF = 10 ** 9

def cheapest_route(roads, start, goal):
    dist = {}
    prev = {}
    for stop in roads:
        dist[stop] = INF
    dist[start] = 0
    done = set()
    while len(done) < len(roads):
        u = None
        for stop in roads:
            if stop not in done:
                ${pick}
                    u = stop
        if dist[u] == INF or u == goal:
            break
        done.add(u)
        for v in roads[u]:
            w = roads[u][v]
            ${relax}
                dist[v] = dist[u] + w
                prev[v] = u
    if dist[goal] == INF:
        return None, []
    path = [goal]
    while path[-1] != start:
        path.append(prev[path[-1]])
    path.reverse()
    return dist[goal], path

cost, path = cheapest_route(roads, "Depot", "Harbor")
print(cost, " ".join(path))
while not at_flag():
    forward()`;
const NIGHT_ROADS = {
  Depot: { Park: 2, Mill: 4, Harbor: 7 },
  Park: { Mill: 1, Bank: 5 },
  Mill: { Bank: 3, Harbor: 6 },
  Bank: { Harbor: 2 },
  Harbor: {},
};

// ---------------------------------------------------------------- 5. Boss: the commons delivery

/** [name, kg, value, stop, due (minutes after the van leaves)] */
type Parcel = [string, number, number, string, number];
type Road = [string, string, number];
interface CitySpec {
  /** '#' water, '.' road, capital letters are stops (D = Depot) */
  rows: string[];
  names: Record<string, string>;
  dir: "N" | "E" | "S" | "W";
  roads: Road[];
  cap: number;
  parcels: Parcel[];
}
function cityMap(c: CitySpec): MapSpec {
  const stops: Record<string, [number, number]> = {};
  c.rows.forEach((r, z) => [...r].forEach((ch, x) => c.names[ch] && (stops[c.names[ch]] = [x, z])));
  const roads: Record<string, Record<string, number>> = {};
  for (const [a, b, w] of c.roads) {
    for (const [p, q] of [[a, b], [b, a]]) {
      if (!stops[p]) throw new Error(`city: unknown stop ${p}`);
      (roads[p] ??= {})[q] = w;
    }
    const [ax, az] = stops[a],
      [bx, bz] = stops[b];
    if (ax !== bx && az !== bz) throw new Error(`city: ${a}-${b} is not a straight road`);
    for (let x = Math.min(ax, bx); x <= Math.max(ax, bx); x++)
      for (let z = Math.min(az, bz); z <= Math.max(az, bz); z++) if (c.rows[z][x] === "#") throw new Error(`city: ${a}-${b} crosses water`);
  }
  // knapsack by brute force: the best load must be the only best load
  const n = c.parcels.length;
  let best = -1,
    ties = 0,
    pick = 0;
  for (let m = 0; m < 1 << n; m++) {
    let kg = 0,
      val = 0;
    c.parcels.forEach((p, i) => m & (1 << i) && ((kg += p[1]), (val += p[2])));
    if (kg > c.cap) continue;
    if (val > best) [best, ties, pick] = [val, 1, m];
    else if (val === best) ties++;
  }
  if (ties !== 1) throw new Error("city: the best load is not unique");
  const load = c.parcels.filter((_, i) => pick & (1 << i));
  // Dijkstra (only the cost is printed; any cheapest path ends at the same stop)
  const cheapest = (from: string, to: string) => {
    const dist: Record<string, number> = { [from]: 0 };
    const todo = new Set(Object.keys(roads));
    while (todo.size) {
      const u = [...todo].filter((s) => s in dist).sort((a, b) => dist[a] - dist[b])[0];
      if (!u) break;
      todo.delete(u);
      for (const [v, w] of Object.entries(roads[u])) if (!(v in dist) || dist[u] + w < dist[v]) dist[v] = dist[u] + w;
    }
    return dist[to];
  };
  const order = [...load].sort((a, b) => a[4] - b[4] || (a[0] < b[0] ? -1 : 1));
  let here = "Depot",
    clock = 0;
  const out = [`packed ${load.map((p) => p[0]).join(" ")} value ${best}`];
  for (const p of order) {
    clock += cheapest(here, p[3]);
    out.push(`${p[0]} ${p[3]} ${clock} ${clock <= p[4] ? "on time" : "late"}`);
    here = p[3];
  }
  if (here === "Depot") throw new Error("city: the last delivery must not be at the Depot");
  const lastLetter = Object.keys(c.names).find((k) => c.names[k] === here)!;
  const rows = c.rows.map((r) => r.replace(/[A-Z]/g, (ch) => (c.names[ch] === "Depot" ? "S" : ch === lastLetter ? "F" : ".")));
  return grid(rows, c.dir, { vars: { stops, roads, cap: c.cap, parcels: c.parcels as PyData }, out });
}

const CITY_A: CitySpec = {
  rows: ["D...L...M", ".###.###.", ".###.###.", "C...P...H"],
  names: { D: "Depot", L: "Library", M: "Market", C: "Clinic", P: "Park", H: "Hall" },
  dir: "E",
  roads: [
    ["Depot", "Library", 3],
    ["Library", "Market", 4],
    ["Depot", "Clinic", 2],
    ["Clinic", "Park", 2],
    ["Park", "Hall", 3],
    ["Library", "Park", 5],
    ["Market", "Hall", 1],
  ],
  cap: 12,
  parcels: [
    ["Books", 7, 35, "Library", 20],
    ["Bread", 4, 19, "Market", 7],
    ["Pills", 4, 19, "Clinic", 4],
    ["Tools", 4, 18, "Hall", 10],
    ["Plants", 2, 4, "Park", 15],
  ],
};
const CITY_B: CitySpec = {
  rows: ["K..D..L", ".#####.", ".#####.", "M..H..C"],
  names: { K: "Kiosk", D: "Depot", L: "Library", M: "Market", H: "Hall", C: "Clinic" },
  dir: "W",
  roads: [
    ["Depot", "Kiosk", 2],
    ["Depot", "Library", 5],
    ["Kiosk", "Market", 4],
    ["Market", "Hall", 1],
    ["Hall", "Clinic", 2],
    ["Library", "Clinic", 1],
  ],
  cap: 9,
  parcels: [
    ["Vase", 5, 26, "Clinic", 9],
    ["Soup", 3, 14, "Market", 6],
    ["Seeds", 3, 13, "Library", 12],
    ["Paint", 3, 12, "Kiosk", 8],
    ["Lamp", 1, 2, "Hall", 14],
  ],
};
const CITY_C: CitySpec = {
  rows: ["D.A.B", ".#.#.", "C.E.G"],
  names: { D: "Depot", A: "Arena", B: "Bank", C: "Cafe", E: "School", G: "Garden" },
  dir: "S",
  roads: [
    ["Depot", "Arena", 1],
    ["Arena", "Bank", 1],
    ["Depot", "Cafe", 4],
    ["Cafe", "School", 1],
    ["School", "Garden", 1],
    ["Arena", "School", 6],
    ["Bank", "Garden", 7],
  ],
  cap: 8,
  parcels: [
    ["Cake", 5, 25, "Cafe", 10],
    ["Fish", 4, 18, "Garden", 8],
    ["Kite", 4, 17, "Bank", 4],
    ["Mugs", 1, 1, "School", 9],
    ["Rugs", 2, 5, "Arena", 6],
  ],
};

const B_GIVEN = `# ===== given.py (do not change) =====
import heapq

def face(d):
    while facing() != d:
        right()

def drive(a, b):
    dx = stops[b][0] - stops[a][0]
    dz = stops[b][1] - stops[a][1]
    if dx > 0:
        face("E")
    elif dx < 0:
        face("W")
    elif dz > 0:
        face("S")
    else:
        face("N")
    for i in range(abs(dx) + abs(dz)):
        forward()`;
const B_PACK_DP = `# ===== pack.py (yours) =====
def pack(parcels, cap):
    n = len(parcels)
    best = [[0] * (cap + 1) for i in range(n + 1)]
    for i in range(1, n + 1):
        kg = parcels[i - 1][1]
        val = parcels[i - 1][2]
        for c in range(cap + 1):
            best[i][c] = best[i - 1][c]
            if kg <= c and best[i - 1][c - kg] + val > best[i][c]:
                best[i][c] = best[i - 1][c - kg] + val
    load = []
    c = cap
    for i in range(n, 0, -1):
        if best[i][c] != best[i - 1][c]:
            load.append(parcels[i - 1])
            c -= parcels[i - 1][1]
    load.reverse()
    return load`;
const B_PACK_GREEDY = `# ===== pack.py (yours) =====
def pack(parcels, cap):
    taken = []
    room = cap
    for p in sorted(parcels, key=lambda p: p[2] / p[1], reverse=True):
        if p[1] <= room:
            taken.append(p[0])
            room -= p[1]
    return [p for p in parcels if p[0] in taken]`;
const B_DIJKSTRA = `# ===== routes.py (yours) =====
def cheapest(start, goal):
    best = {start: 0}
    prev = {}
    heap = [(0, start)]
    while heap:
        cost, stop = heapq.heappop(heap)
        if stop == goal:
            break
        if cost > best[stop]:
            continue
        for nxt in roads[stop]:
            c = cost + roads[stop][nxt]
            if nxt not in best or c < best[nxt]:
                best[nxt] = c
                prev[nxt] = stop
                heapq.heappush(heap, (c, nxt))
    path = [goal]
    while path[-1] != start:
        path.append(prev[path[-1]])
    path.reverse()
    return best[goal], path`;
const B_BFS = `# ===== routes.py (yours) =====
def cheapest(start, goal):
    prev = {start: None}
    queue = [start]
    while queue:
        stop = queue.pop(0)
        for nxt in roads[stop]:
            if nxt not in prev:
                prev[nxt] = stop
                queue.append(nxt)
    path = [goal]
    while path[-1] != start:
        path.append(prev[path[-1]])
    path.reverse()
    cost = 0
    for i in range(len(path) - 1):
        cost += roads[path[i]][path[i + 1]]
    return cost, path`;
const B_MAIN_TOP = `# ===== main.py =====
load = pack(parcels, cap)
print("packed", " ".join([p[0] for p in load]), "value", sum([p[2] for p in load]))
here = "Depot"
clock = 0`;
const B_ROUND = `    cost, path = cheapest(here, stop)
    clock += cost
    for i in range(len(path) - 1):
        drive(path[i], path[i + 1])
    if clock <= due:
        print(name, stop, clock, "on time")
    else:
        print(name, stop, clock, "late")
    here = stop`;
/** the schedule: earliest due first from a heap, or (wrong) in the order the van was packed */
const B_SCHEDULE = (heap: boolean) =>
  heap
    ? `todo = []
for p in load:
    heapq.heappush(todo, (p[4], p[0], p[3]))
while todo:
    due, name, stop = heapq.heappop(todo)
${B_ROUND}`
    : `for p in load:
    name, stop, due = p[0], p[3], p[4]
${B_ROUND}`;
const boss = (o: { pack?: string; route?: string; heap?: boolean } = {}) =>
  `${B_GIVEN}\n\n${o.pack ?? B_PACK_DP}\n\n${o.route ?? B_DIJKSTRA}\n\n${B_MAIN_TOP}\n${B_SCHEDULE(o.heap ?? true)}`;
const B_STARTER = `${B_GIVEN}

# ===== pack.py (yours) =====
def pack(parcels, cap):
    # TODO: 0/1 knapsack with a DP table. Each parcel is [name, kg, value, stop, due].
    # Return the parcels of the most valuable load that fits in cap kg, in list order.
    return []

# ===== routes.py (yours) =====
def cheapest(start, goal):
    # TODO: Dijkstra with heapq over roads. Return (minutes, [start, ..., goal]).
    return 0, [start]

${B_MAIN_TOP}
# TODO: push every parcel in load onto a heap keyed by (due, name, stop). Then pop them
# one by one: drive the cheapest route from here to the stop, add its minutes to clock,
# and print the name, the stop, the clock and "on time" (clock <= due) or "late".`;

// ---------------------------------------------------------------- the island

export const ISLAND_145: LevelDef[] = [
  // ------------------------------------------------------------ 1. Tutorial: heap, union-find, DP cell
  {
    kind: "predict",
    title: "Three Quick Reads",
    tag: "Tutorial",
    theme: "city",
    mission:
      "Welcome to Crossroads Commons, where every road you built this year meets! The city planner left three short notes: a bus depot heap, a union-find of street lights, and a DP table of walking routes. Read the pseudocode and predict the three lines it prints.",
    learn:
      "Review by reading: a min-heap always pops the smallest item still inside; union-find counts groups by counting roots; a DP cell is built from the cells it depends on.",
    view: "text",
    lang: "pseudocode",
    program: READS,
    reference: READS_REF,
    ask: "output",
    heights: ["11111", "1...1"],
    objects: ["E...F", "....."],
    hints: [
      "Take the three parts one at a time. Each OUTPUT prints one line, so you need three lines.",
      "The heap: 10 is pushed after two pops, so it can come out before 25. Union-find: UNION(1, 0) joins two crossings that are already joined, so it changes nothing. DP: the closed crossing adds 0 routes.",
      "Line 1 is 5 15 10 25. For line 2, count the groups {0, 1, 2, 3}, {4} and {5}. For line 3, fill the table row by row: row 1 is 1 0 1 2.",
    ],
    ai: {
      title: "Burnout is real",
      body:
        "In 2019 the World Health Organization described burn-out in its ICD-11 classification as an occupational phenomenon, not a medical condition: the result of long-term work stress that has not been managed well. It has three signs: feeling drained, feeling distant or cynical about your work, and feeling that you get less done.",
      question: "Which of these is one of the three signs of burnout that the WHO describes?",
      options: ["Feeling drained of energy for weeks", "Having one bad day before a deadline", "Enjoying a hard problem"],
      answer: 0,
      why: "One bad day is normal. Burnout is long-term exhaustion, together with cynicism about the work and a sense of getting less done. Noticing the signs early is the first healthy habit.",
    },
  },

  // ------------------------------------------------------------ 2. Practice: pick the structure
  {
    kind: "code",
    title: "The Repair Desk",
    tag: "Practice",
    theme: "city",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["set", "algo", "module"],
    py2Limits: { size: 6000 },
    mission:
      "The city repair desk gets three kinds of jobs. add n: a new report with urgency n (smaller is more urgent, and every number is different). fix: repair the most urgent open report. check n: is report n still open? The starter uses one plain list. It works on a quiet day, but at rush hour 5000 reports are open and Nano runs out of time. Pick the right structures so it fits the tick budget.",
    learn:
      "Choose the structure from the workload: a min-heap gives the smallest item in O(log n), and a set answers 'is it in?' in O(1). A plain list does both in O(n), which is too slow when n is big.",
    ...trails(deskMap("E4", [42, 17, 63, 8], SMALL_DESK), deskMap("S5", MID.backlog, MID.ops), deskMap("N3", RUSH.backlog, RUSH.ops)),
    palette: ["F", "rep", "while", "ifelse", "fn"],
    par: 22,
    starter: DESK_LIST,
    solution: DESK_HEAP("set"),
    mustFail: [
      // the plain list: min, remove and in all walk every open report
      DESK_LIST,
      // a heap for fix, but "is it open?" still walks the heap like a list
      DESK_HEAP("heap"),
      // a set for check, but min( ) walks the whole set for every fix
      DESK_SET,
    ],
    hints: [
      "Look at what each job needs. fix needs the smallest open report fast; check needs 'is n open?' fast. One plain list is slow at both.",
      "import heapq. Turn the backlog into a heap with heapq.heapify, push new reports with heappush and fix with heappop. Keep a set of the open reports beside it for check.",
      "heap = list(backlog), heapq.heapify(heap), open_now = set(backlog). add: heappush and open_now.add. fix: r = heapq.heappop(heap), then open_now.remove(r). check: op[1] in open_now.",
    ],
    ai: {
      title: "A sustainable pace",
      body:
        "The principles behind the Agile Manifesto (2001) say that a team should be able to keep a constant pace indefinitely, often called a 'sustainable pace'. Long crunch weeks feel productive, but tired people make more mistakes and the fixes cost extra time later, a bit like the slow list that runs out of ticks at rush hour.",
      question: "Your group project is due in three weeks. Which plan follows a sustainable pace?",
      options: [
        "Do nothing for two weeks, then code all night for the last week",
        "Plan steady work blocks each week, with breaks and a small buffer for surprises",
        "Skip sleep every night so you finish early",
      ],
      answer: 1,
      why: "Steady blocks with breaks keep your energy and your code quality high, and the buffer absorbs bugs. All-nighters borrow energy from the future and usually add bugs.",
    },
  },

  // ------------------------------------------------------------ 3. Twist: kill four broken topological sorts
  {
    kind: "testlab",
    title: "Roadworks in Order",
    tag: "Twist",
    theme: "city",
    mission:
      "The roadworks crew lists jobs as chains: \"abc\" means job a before b, and b before c. Four robot planners wrote order(chains), and each one has a different bug. Write tests that catch all four. Bonus star: a clever test can catch two robots at once, so two tests are enough.",
    learn:
      "A good test set covers the kinds of input a function must handle. For a topological sort that means a cycle (no order exists), a task that is ready late but comes first alphabetically, a self-loop, and a task with no rules at all.",
    heights: ["11111", "11111", "11111"],
    objects: ["E....", "..F..", "....."],
    mode: "kill",
    spec:
      "order(chains) returns every job named in the chains, in an order that obeys every rule. When several jobs are ready, the one first in the alphabet goes next. If the rules contain a cycle, no order exists, so it returns [].",
    signature: "order(chains) -> list",
    domain: { text: "up to 4 chains, each up to 4 letters from a to e", args: [{ type: "strlist", maxLen: 4, chars: "abcde" }] },
    reference: topo(""),
    mutants: [
      {
        code: topo("nocheck"),
        hint: "One robot never checks for a cycle, so it returns the jobs it managed to order. Try a cycle plus one job outside it, like [\"e\", \"aba\"].",
      },
      {
        code: topo("fifo"),
        hint: "One robot serves ready jobs first come, first served instead of alphabetically. Try a job that becomes ready late but comes first in the alphabet, like [\"d\", \"ab\"]: b must come before d.",
      },
      {
        code: topo("selfloop"),
        hint: "One robot skips rules like \"aa\" (a before a). A job that must come before itself is a cycle. Try [\"aa\"].",
      },
      {
        code: topo("lonely"),
        hint: "One robot only notices jobs that appear in a rule, so a one-letter chain gets lost. Try a list with a chain like \"e\".",
      },
    ],
    maxCases: 6,
    parCases: 2,
    starter: [{ args: ['["abc"]'], want: '["a", "b", "c"]' }],
    solution: [
      { args: ['["e", "aa"]'], want: "[]" },
      { args: ['["d", "ab"]'], want: '["a", "b", "d"]' },
    ],
    hints: [
      "The starter test is a simple chain, and every robot gets it right. Think about the two kinds of input: graphs with a cycle, and graphs without one.",
      "Two robots only go wrong when there is a cycle; the other two only go wrong when there is none. So one test with a cycle and one without can be enough, if each is clever.",
      "A cycle test: a self-loop \"aa\" plus a lonely job \"e\" gives []. An order test: a lonely job \"d\" plus the chain \"ab\" gives [\"a\", \"b\", \"d\"].",
    ],
    ai: {
      title: "Work, rest, work",
      body:
        "The Pomodoro Technique, invented by Francesco Cirillo in the late 1980s, splits work into blocks of about 25 minutes with a short break after each one, and a longer break after four. Many programmers use blocks like this so that their attention stays fresh on long projects.",
      question: "You have been stuck on the same failing test for 90 minutes. What is the healthiest next step?",
      options: [
        "Keep staring at it until it works, however long it takes",
        "Take a short break, then explain the bug out loud or ask a teammate",
        "Delete the test so the bug goes away",
      ],
      answer: 1,
      why: "A break resets your attention, and explaining the problem (to a person or even a rubber duck) often reveals the bug. Deleting the test only hides the bug, and the next robot that breaks will slip through.",
    },
  },

  // ------------------------------------------------------------ 4. Debug: review a Dijkstra pull request
  {
    kind: "predict",
    title: "Review the Night Bus PR",
    tag: "Debug",
    theme: "city",
    mission:
      "Kit opened a pull request with cheapest_route() for the night buses. The express lane from the Depot to the Harbor takes 7 minutes, but Kit's code prints None, as if the Harbor could not be reached. Review the code like a teammate: tap the 2 lines that must change before this can be merged.",
    learn:
      "Code review reads for meaning, not just style. Dijkstra always finishes the CLOSEST unfinished stop next, and it relaxes an edge only when dist[u] + w beats dist[v].",
    view: "py2",
    program: PR("if u is None or dist[stop] > dist[u]:", "if w < dist[v]:"),
    ask: "tap_lines",
    bugLines: [16, 23],
    fixes: ["if u is None or dist[stop] < dist[u]:", "if dist[u] + w < dist[v]:"],
    ...trails({ moves: "E5", vars: { roads: NIGHT_ROADS }, out: ["7 Depot Harbor"] }),
    hints: [
      "Read the two loops inside the while. Ask of each line: what is it meant to do, and does the code really do that? Writing out dist after each round helps.",
      "Dijkstra must pick the unfinished stop with the SMALLEST dist; this code picks one that is still INF. And dist[v] is the total time from the Depot, so comparing the edge time w alone with dist[v] mixes up Prim's rule with Dijkstra's.",
      "Line 16 must use dist[stop] < dist[u]. Line 23 must compare dist[u] + w < dist[v]. The loop with done = set() is fine: it is the classic O(V squared) Dijkstra.",
    ],
    ai: {
      title: "Tired eyes miss bugs",
      body:
        "Studies of code review at companies such as Cisco found that reviewers catch the most bugs when they review for under an hour and fewer than about 400 lines at a time. After that, attention drops. Sleep matters too: tired people make more mistakes and notice fewer of them.",
      question: "It is midnight and you have a 2000-line pull request to review. What is the best plan?",
      options: [
        "Review it all now in one go, so it is done",
        "Approve it without reading, because the author is good",
        "Sleep, then review it in short sessions, and ask for smaller pull requests next time",
      ],
      answer: 2,
      why: "Short, rested sessions find more bugs. Small pull requests are easier to review well, which is good for the code and for the reviewer.",
    },
  },

  // ------------------------------------------------------------ 5. Boss: the commons delivery
  {
    kind: "code",
    title: "Commons Delivery Day",
    tag: "Boss",
    theme: "city",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["graph", "algo", "tuple"],
    mission:
      "Delivery day at Crossroads Commons! The van holds cap kg. 1) pack(parcels, cap): choose the most valuable load with a 0/1 knapsack DP. 2) Schedule: put the load on a heap and deliver the earliest due parcel first. 3) cheapest(start, goal): drive each leg by the cheapest route with Dijkstra. Print each delivery as on time or late. Nano drives the van to the last stop.",
    learn:
      "Real programs combine structures: DP finds the best load, a heap keeps the jobs in due order, and Dijkstra finds the cheapest route. Choosing the right tool for each part is the whole skill.",
    ...(() => {
      const main = cityMap(CITY_A);
      return { ...main, tests: [cityMap(CITY_B), cityMap(CITY_C)] };
    })(),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 74,
    starter: B_STARTER,
    solution: boss(),
    mustFail: [
      // greedy by value per kg: the best-looking parcel wastes space in the van
      boss({ pack: B_PACK_GREEDY }),
      // breadth-first search finds the fewest stops, not the fewest minutes
      boss({ route: B_BFS }),
      // delivers in the order the van was packed instead of the earliest due first
      boss({ heap: false }),
    ],
    hints: [
      "Build it one part at a time and run after each. The packed line comes from pack( ) alone, so start there: best[i][c] is the best value using the first i parcels with c kg of room.",
      "pack: for each parcel, best[i][c] is either best[i - 1][c] (skip it) or best[i - 1][c - kg] + value (take it). Walk back from best[n][cap]: where the value changed, the parcel was taken. Then push (due, name, stop) for each parcel onto a heap.",
      "while todo: due, name, stop = heapq.heappop(todo); cost, path = cheapest(here, stop); clock += cost; drive(path[i], path[i + 1]) for each leg; print on time or late; here = stop. cheapest is Dijkstra with heapq, like your Debug fix.",
    ],
    ai: {
      title: "Finish strong, rest well",
      body:
        "Long projects end with a push, but the healthiest teams plan their rest too. Sleep is when the brain stores what you learned, and young adults need about 7 to 9 hours a night. A good plan, like your heap of deliveries, does the most urgent work first instead of everything at once.",
      question: "Your capstone project is due Friday, you have also got an exam, and you feel exhausted. What is the best move?",
      options: [
        "Stay up every night until Friday and skip meals to save time",
        "List the tasks by due date, do the most urgent first, keep sleeping, and tell your tutor early if it is too much",
        "Give up on both, because it is impossible",
      ],
      answer: 1,
      why: "Prioritising by due date, protecting sleep, and asking for help early are what keep a long project going. Tutors would rather hear about a problem on Monday than on Friday night.",
    },
  },
];
