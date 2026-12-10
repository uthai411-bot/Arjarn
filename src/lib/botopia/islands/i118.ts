// Island 118 "Waypoint Woods" (G12, island 5 of 12: Code Craft 3: Paths, Machines and Safety (exam year)).
// Topic: Weighted shortest paths: priority queues, Dijkstra and A*
// Strands: ALG, AI, MTH. Theme: forest. Full brief: docs/botopia-islands.json ("118").
//   1. Tutorial (py2, faded-copy): heapq pushes (priority, task); then complete Dijkstra on a 5-node trail graph and print every distance. Entries are (dist, row, col) so ties are canonical.
//   2. Practice (py2, write-program): '.' grass costs 1, 'm' mud costs 3. Print the cheapest cost, rebuild the route and drive Nano; it beats the BFS route shown in the learn panel.
//   3. Twist (py2, write-program): Add h = Manhattan distance; print cost and expanded cells for Dijkstra and A*: same cost, fewer expansions.
//   4. Debug (py2, fix-bug): Nodes are marked done when pushed instead of popped, and heap entries are (node, dist) so they sort by name.
//   5. Boss (py2, mini-project): Visit 4 waypoints in a given order: sum the A* legs, print each leg's cost and expansions, and drive the route.
//
// Notes on adapting the briefs:
// - The Tutorial's "5-node trail graph" has named camps, so its heap entries are (dist, name): ties still break
//   the same way every time (by name). The grid levels (2, 3, 5) use (priority, row, col) as the brief says.
// - All levels use py2Mode "uni" because heapq is only importable on "uni" levels.
// - Mud tiles show a "3" number tile in 3D so the child can see the cost; the program reads the map from `land`.
import type { LevelDef, MapSpec } from "../levels.ts";
import { grid, trail } from "./trail.ts";

/** A forest map with mud. rows: '#' stream, '.' grass (cost 1), 'm' mud (cost 3), 'G' waypoint gear, S, F.
 *  The program gets the rows as `land`; in 3D the mud shows a 3 tile. */
function woods(rows: string[], dir: "N" | "E" | "S" | "W", out: string[], vars: MapSpec["vars"] = {}): MapSpec {
  return grid(
    rows.map((r) => r.replace(/m/g, "3")),
    dir,
    { out, vars: { land: rows, ...vars } },
  );
}

const IMPORT = "import heapq";
const MOVES = 'moves = {"N": (-1, 0), "E": (0, 1), "S": (1, 0), "W": (0, -1)}';
const FIND =
  'for r in range(len(land)):\n    for c in range(len(land[r])):\n        if land[r][c] == "S":\n            start = (r, c)\n        if land[r][c] == "F":\n            goal = (r, c)';
const BACK =
  "path = []\nr, c = goal\nwhile (r, c) != start:\n    k = prev[(r, c)]\n    path.insert(0, k)\n    r -= moves[k][0]\n    c -= moves[k][1]";
const DRIVE = "for k in path:\n    while facing() != k:\n        right()\n    forward()";
const ROAD = "while not at_flag():\n    if not path_ahead():\n        if path_left():\n            left()\n        else:\n            right()\n    forward()";

// ---------------------------------------------------------------- level 1: camps graph
const CAMP_DIJKSTRA = (relax: string, pop = "heapq.heappop(heap)") =>
  `dist = {start: 0}\nheap = [(0, start)]\ndone = set()\nwhile heap:\n    d, node = ${pop}\n    if node in done:\n        continue\n    done.add(node)\n    for nxt, w in trails[node]:\n${relax}`;
const RELAX_OK = "        if nxt not in dist or d + w < dist[nxt]:\n            dist[nxt] = d + w\n            heapq.heappush(heap, (d + w, nxt))";
const RELAX_FIRST = "        if nxt not in dist:\n            dist[nxt] = d + w\n            heapq.heappush(heap, (d + w, nxt))";
const PRINT_ALL = "for name in sorted(dist):\n    print(name, dist[name])";
const WALK = "while not at_flag():\n    forward()";

// ---------------------------------------------------------------- level 2: mud grid
const GRID_DIJKSTRA = (step: string, pop = "heapq.heappop(heap)", better = "(nr, nc) not in dist or nd < dist[(nr, nc)]") =>
  `dist = {start: 0}\nprev = {}\nheap = [(0, start[0], start[1])]\nwhile heap:\n    d, r, c = ${pop}\n    if d > dist[(r, c)]:\n        continue\n    for k in moves:\n        nr = r + moves[k][0]\n        nc = c + moves[k][1]\n        if land[nr][nc] == "#":\n            continue\n        nd = d + ${step}\n        if ${better}:\n            dist[(nr, nc)] = nd\n            prev[(nr, nc)] = k\n            heapq.heappush(heap, (nd, nr, nc))`;
const MUD = '(3 if land[nr][nc] == "m" else 1)';
/** the BFS route (fewest steps, first visit wins), with its mud cost added up: a plain queue, no priorities */
const BFS_COST = GRID_DIJKSTRA(MUD, "heap.pop(0)", "(nr, nc) not in dist").replace("heapq.heappush(heap, (nd, nr, nc))", "heap.append((nd, nr, nc))");

// ---------------------------------------------------------------- level 3: A*
const H = "def h(r, c):\n    return abs(r - goal[0]) + abs(c - goal[1])";
const SEARCH = (prio: string, stop = "        if (r, c) == goal:\n            break\n") =>
  `def search(use_h):\n    dist = {start: 0}\n    prev = {}\n    done = set()\n    heap = [(0, start[0], start[1])]\n    while heap:\n        f, r, c = heapq.heappop(heap)\n        if (r, c) in done:\n            continue\n        done.add((r, c))\n${stop}        for k in moves:\n            nr = r + moves[k][0]\n            nc = c + moves[k][1]\n            if land[nr][nc] == "#":\n                continue\n            g = dist[(r, c)] + ${MUD}\n            if (nr, nc) not in dist or g < dist[(nr, nc)]:\n                dist[(nr, nc)] = g\n                prev[(nr, nc)] = k\n                heapq.heappush(heap, (${prio}, nr, nc))\n    return dist[goal], len(done), prev`;
const BOTH = 'cost, n, prev = search(False)\nprint("Dijkstra", cost, n)\ncost, n, prev = search(True)\nprint("A*", cost, n)';

// ---------------------------------------------------------------- level 4: edge list graph
const BUILD = "graph = {}\nfor a, b, w in paths:\n    if a not in graph:\n        graph[a] = []\n    if b not in graph:\n        graph[b] = []\n    graph[a].append((b, w))\n    graph[b].append((a, w))";
const BUGGY = (entry: "dn" | "nd", onPop: boolean) => {
  const head = entry === "dn" ? "heap = [(0, start)]" : "heap = [(start, 0)]";
  const pop = entry === "dn" ? "    d, node = heapq.heappop(heap)" : "    node, d = heapq.heappop(heap)";
  const push = entry === "dn" ? "heapq.heappush(heap, (d + w, nxt))" : "heapq.heappush(heap, (nxt, d + w))";
  return onPop
    ? `dist = {start: 0}\ndone = set()\n${head}\nwhile heap:\n${pop}\n    if node in done:\n        continue\n    done.add(node)\n    for nxt, w in graph[node]:\n        if nxt not in dist or d + w < dist[nxt]:\n            dist[nxt] = d + w\n            ${push}`
    : `dist = {start: 0}\ndone = {start}\n${head}\nwhile heap:\n${pop}\n    for nxt, w in graph[node]:\n        if nxt not in done:\n            done.add(nxt)\n            dist[nxt] = d + w\n            ${push}`;
};

// ---------------------------------------------------------------- level 5: waypoints
const ASTAR = (prio: string) =>
  `def astar(a, b):\n    dist = {a: 0}\n    prev = {}\n    done = set()\n    heap = [(0, a[0], a[1])]\n    while heap:\n        f, r, c = heapq.heappop(heap)\n        if (r, c) in done:\n            continue\n        done.add((r, c))\n        if (r, c) == b:\n            break\n        for k in moves:\n            nr = r + moves[k][0]\n            nc = c + moves[k][1]\n            if land[nr][nc] == "#":\n                continue\n            g = dist[(r, c)] + ${MUD}\n            if (nr, nc) not in dist or g < dist[(nr, nc)]:\n                dist[(nr, nc)] = g\n                prev[(nr, nc)] = k\n                heapq.heappush(heap, (${prio}, nr, nc))\n    path = []\n    r, c = b\n    while (r, c) != a:\n        k = prev[(r, c)]\n        path.insert(0, k)\n        r -= moves[k][0]\n        c -= moves[k][1]\n    return dist[b], len(done), path`;
const FIND_S = 'for r in range(len(land)):\n    for c in range(len(land[r])):\n        if land[r][c] == "S":\n            here = (r, c)';
const LEGS = (order: string) =>
  `total = 0\n${order}for i in range(len(stops)):\n    w = (stops[i][0], stops[i][1])\n    cost, n, path = astar(here, w)\n    print("leg", i + 1, cost, n)\n    total += cost\n    for k in path:\n        while facing() != k:\n            right()\n        forward()\n    here = w\nprint("total", total)`;

// ---------------------------------------------------------------- data
const T1 = {
  Ash: [["Birch", 2], ["Cedar", 7]],
  Birch: [["Ash", 2], ["Cedar", 3], ["Fern", 8]],
  Cedar: [["Ash", 7], ["Birch", 3], ["Oak", 2]],
  Fern: [["Birch", 8], ["Oak", 1]],
  Oak: [["Cedar", 2], ["Fern", 1]],
};
const T2 = {
  Ash: [["Fern", 4], ["Oak", 1]],
  Birch: [["Cedar", 1], ["Fern", 6], ["Oak", 9]],
  Cedar: [["Birch", 1], ["Fern", 2]],
  Fern: [["Ash", 4], ["Birch", 6], ["Cedar", 2]],
  Oak: [["Ash", 1], ["Birch", 9]],
};
const T3 = {
  Ash: [["Birch", 5], ["Cedar", 2], ["Oak", 4]],
  Birch: [["Ash", 5], ["Cedar", 9], ["Fern", 1]],
  Cedar: [["Ash", 2], ["Birch", 9], ["Oak", 8]],
  Fern: [["Birch", 1], ["Oak", 2]],
  Oak: [["Ash", 4], ["Cedar", 8], ["Fern", 2]],
};

/** what each map must print (map 1, 2, 3 of levels 1-5), worked out by running the solutions */
const OUT: Record<string, string[]> = {
  "1a": ["Ash 0", "Birch 2", "Cedar 5", "Fern 8", "Oak 7"],
  "1b": ["Ash 1", "Birch 8", "Cedar 7", "Fern 5", "Oak 0"],
  "1c": ["Ash 2", "Birch 7", "Cedar 0", "Fern 8", "Oak 6"],
  "2a": ["11"],
  "2b": ["13"],
  "2c": ["10"],
  "3a": ["Dijkstra 13 41", "A* 13 31"],
  "3b": ["Dijkstra 13 33", "A* 13 19"],
  "3c": ["Dijkstra 12 35", "A* 12 29"],
  "4a": ["Ash 0", "Birch 4", "Elm 3", "Hazel 7", "Maple 6", "Pine 1"],
  "4b": ["Ash 5", "Birch 6", "Elm 7", "Hazel 3", "Maple 1", "Pine 0"],
  "4c": ["Ash 6", "Birch 3", "Elm 2", "Hazel 7", "Maple 0", "Pine 1"],
  "5a": ["leg 1 4 7", "leg 2 9 10", "leg 3 13 20", "leg 4 13 19", "total 39"],
  "5b": ["leg 1 9 10", "leg 2 9 8", "leg 3 13 30", "leg 4 7 7", "total 38"],
  "5c": ["leg 1 3 4", "leg 2 6 7", "leg 3 10 16", "leg 4 2 3", "total 21"],
};
const o = (k: string) => OUT[k];

export const ISLAND_118: LevelDef[] = [
  {
    kind: "code",
    title: "Camp Distances",
    tag: "Tutorial",
    theme: "forest",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["module", "tuple", "dict", "algo"],
    mission: "Five forest camps are joined by trails, and trails[name] lists [camp, minutes] pairs. A heap is a priority queue: heapq.heappush(heap, (2, \"Birch\")) adds an entry and heapq.heappop(heap) always takes out the smallest one first. The starter already pops camps nearest-first. Fill in the missing step, then it prints every camp's shortest time from start (in name order) and Nano walks to the flag.",
    learn: "Dijkstra's algorithm: always take the closest unfinished place out of a priority queue. Its distance is now final, so 'relax' its trails: if going through it is quicker, store the new time and push it.",
    ...trail({ moves: "E4", out: o("1a"), vars: { trails: T1, start: "Ash" } }),
    tests: [
      trail({ moves: "E6", out: o("1b"), vars: { trails: T2, start: "Oak" } }),
      trail({ moves: "E5", out: o("1c"), vars: { trails: T3, start: "Cedar" } }),
    ],
    palette: ["F"],
    par: 17,
    starter: "import heapq\n# Warm-up: heap = []  heapq.heappush(heap, (3, \"pack\"))  heapq.heappush(heap, (1, \"map\"))\n# heapq.heappop(heap) gives (1, \"map\"): the smallest priority always comes out first.\n# Entries are (minutes, camp), so equal times are broken by the camp's name.\ndist = {start: 0}\nheap = [(0, start)]\ndone = set()\nwhile heap:\n    d, node = heapq.heappop(heap)\n    if node in done:\n        continue\n    done.add(node)\n    for nxt, w in trails[node]:\n        # if nxt has no time yet, or d + w is quicker than dist[nxt]:\n        #     store d + w in dist[nxt] and push (d + w, nxt) onto the heap\n        pass\nfor name in sorted(dist):\n    print(name, dist[name])\nwhile not at_flag():\n    forward()",
    solution: [IMPORT, CAMP_DIJKSTRA(RELAX_OK), PRINT_ALL, WALK].join("\n"),
    mustFail: [
      [IMPORT, CAMP_DIJKSTRA(RELAX_FIRST), PRINT_ALL, WALK].join("\n"),
      [IMPORT, CAMP_DIJKSTRA(RELAX_OK, "heap.pop()"), PRINT_ALL, WALK].join("\n"),
    ],
    hints: [
      "The missing step goes where pass is. The new time to nxt through node is d + w.",
      "Two cases need an update: nxt is not in dist yet, or d + w < dist[nxt]. Join them with or.",
      "if nxt not in dist or d + w < dist[nxt]:  then  dist[nxt] = d + w  and  heapq.heappush(heap, (d + w, nxt))",
    ],
    ai: {
      title: "Who goes first?",
      body: "Priority queues decide what happens next in many real systems: a delivery app sends the most urgent orders first, a hospital triage list sees the sickest patient first, and a computer's scheduler runs the most important job first. A heap can always see its smallest entry, and taking it out (or pushing a new one) costs only O(log n) steps, instead of O(n) for searching a whole list.",
      question: "heap holds (3, \"pack\"), (1, \"map\") and (2, \"snack\"). What does heapq.heappop(heap) return?",
      options: ["(3, \"pack\"), the first one pushed", "(1, \"map\"), the smallest priority", "(2, \"snack\"), the middle one"],
      answer: 1,
      why: "A heap always gives back its smallest entry, whatever order things were pushed in. Tuples compare by their first item, so priority 1 wins.",
    },
  },
  {
    kind: "code",
    title: "Mud or Grass",
    tag: "Practice",
    theme: "forest",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["graph", "algo", "tuple"],
    mission: "Waypoint Woods is muddy! land is the map: '#' is a stream, '.' grass costs 1 to step onto, 'm' mud costs 3 (it shows a 3 tile), S is Nano and F the flag. Find the CHEAPEST route with Dijkstra on the grid: heap entries are (cost, row, col). Print the cheapest cost, rebuild the route with a prev dictionary and drive it.",
    learn: "BFS finds the route with the fewest STEPS, not the cheapest one. On map 1 the BFS route is 7 steps through mud and costs 13; Dijkstra's route takes 11 steps on grass and costs only 11. When steps cost different amounts, use a priority queue.",
    ...woods(["##########", "#S.mmm..F#", "#.##.##.##", "#........#", "##########"], "E", o("2a")),
    tests: [
      woods(["########", "#S#....#", "#.#.##.#", "#.mm...#", "#.##.#.#", "#mm..#F#", "########"], "S", o("2b")),
      woods(["#########", "#...m...#", "#.#.m.#.#", "#S..mm.F#", "#.#.m.#.#", "#.......#", "#########"], "N", o("2c")),
    ],
    palette: ["F", "R"],
    par: 37,
    starter: "import heapq\nmoves = {\"N\": (-1, 0), \"E\": (0, 1), \"S\": (1, 0), \"W\": (0, -1)}\nfor r in range(len(land)):\n    for c in range(len(land[r])):\n        if land[r][c] == \"S\":\n            start = (r, c)\n        if land[r][c] == \"F\":\n            goal = (r, c)\n# 1. Dijkstra: dist[(r, c)] = cheapest cost so far, prev[(r, c)] = the move letter that got there,\n#    heap entries (cost, row, col). Stepping onto 'm' costs 3, anything else costs 1.\n# 2. print(dist[goal])\n# 3. Walk back from goal to start with prev, then drive the moves in order.",
    solution: [IMPORT, MOVES, FIND, GRID_DIJKSTRA(MUD), "print(dist[goal])", BACK, DRIVE].join("\n"),
    mustFail: [
      [IMPORT, MOVES, FIND, GRID_DIJKSTRA("1"), "print(dist[goal])", BACK, DRIVE].join("\n"),
      [IMPORT, MOVES, FIND, BFS_COST, "print(dist[goal])", BACK, DRIVE].join("\n"),
    ],
    hints: [
      "Start with dist = {start: 0}, prev = {} and heap = [(0, start[0], start[1])]. Pop with d, r, c = heapq.heappop(heap), and skip stale entries where d > dist[(r, c)].",
      "For each k in moves: nr = r + moves[k][0], nc = c + moves[k][1]. Skip '#'. The new cost is nd = d + (3 if land[nr][nc] == \"m\" else 1). If it is new or better, store dist, store prev[(nr, nc)] = k, and push (nd, nr, nc).",
      "Rebuild: path = [], r, c = goal, and while (r, c) != start: k = prev[(r, c)], path.insert(0, k), r -= moves[k][0], c -= moves[k][1]. Drive: for k in path: turn right until facing() == k, then forward().",
    ],
    ai: {
      title: "Cost is not distance",
      body: "Map apps don't just add up kilometres. Each road gets a weight: the expected travel time from speed limits, live traffic and past trips. That's why a sat-nav may send a delivery rider on a longer road that is quicker, just like Nano skipping the mud.",
      question: "Why can BFS give the wrong answer on this island?",
      options: ["BFS can't read the map", "BFS counts every step as the same cost, so it can't see that mud is slow", "BFS only works on square maps"],
      answer: 1,
      why: "BFS finds the fewest steps. That's only the cheapest route when every step costs the same. With weights you need Dijkstra (or A*).",
    },
  },
  {
    kind: "code",
    title: "Smell the Flag",
    tag: "Twist",
    theme: "forest",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["graph", "algo", "param"],
    mission: "Dijkstra looks in every direction, even away from the flag. A* adds a guess h = Manhattan distance to the flag, abs(r - goal row) + abs(c - goal col), and pops by g + h. Write search(use_h): heap entries are (priority, row, col), a cell is expanded when it first comes out of the heap (keep a done set), and stop as soon as the flag comes out (it counts). Return the cost, len(done) and prev. Print  Dijkstra cost n  and  A* cost n, then drive A*'s route.",
    learn: "A* = Dijkstra + a heuristic. Because Manhattan distance never overestimates (every step costs at least 1), A* still finds the cheapest route, but it expands far fewer cells: on map 1, 31 instead of 41.",
    ...woods(["############", "#....m.....#", "#.##.m.##..#", "#S...mm..#F#", "#.##...#...#", "#....m.....#", "############"], "E", o("3a")),
    tests: [
      woods(["##########", "#F...m...#", "#.#.#.##.#", "#..mm....#", "##.#..#..#", "#....m..S#", "##########"], "W", o("3b")),
      woods(["###########", "#S........#", "#.##m##.#.#", "#...m....#", "#.#.m.##.##", "#........F#", "###########"], "S", o("3c")),
    ],
    palette: ["F", "R"],
    par: 48,
    starter: "import heapq\nmoves = {\"N\": (-1, 0), \"E\": (0, 1), \"S\": (1, 0), \"W\": (0, -1)}\nfor r in range(len(land)):\n    for c in range(len(land[r])):\n        if land[r][c] == \"S\":\n            start = (r, c)\n        if land[r][c] == \"F\":\n            goal = (r, c)\n# def h(r, c): Manhattan distance from (r, c) to goal\n# def search(use_h): Dijkstra with a done set; priority g, or g + h when use_h is True;\n#     break when the flag is popped; return dist[goal], len(done), prev\n# print(\"Dijkstra\", cost, n)  then  print(\"A*\", cost, n)  (keep A*'s prev for driving)\npath = []\nr, c = goal\nwhile (r, c) != start:\n    k = prev[(r, c)]\n    path.insert(0, k)\n    r -= moves[k][0]\n    c -= moves[k][1]\nfor k in path:\n    while facing() != k:\n        right()\n    forward()",
    solution: [IMPORT, MOVES, FIND, H, SEARCH("g + (h(nr, nc) if use_h else 0)"), BOTH, BACK, DRIVE].join("\n"),
    mustFail: [
      [IMPORT, MOVES, FIND, H, SEARCH("(h(nr, nc) if use_h else g)"), BOTH, BACK, DRIVE].join("\n"),
      [IMPORT, MOVES, FIND, H, SEARCH("g + (h(nr, nc) if use_h else 0)", ""), BOTH, BACK, DRIVE].join("\n"),
    ],
    hints: [
      "Start from your Mud or Grass code. The priority you push changes, so the popped number is no longer the real cost: keep the real cost g in dist, and use a done set (not the d > dist check) with a break when (r, c) == goal.",
      "def h(r, c): return abs(r - goal[0]) + abs(c - goal[1]). Inside search, push (g + (h(nr, nc) if use_h else 0), nr, nc), where g is the real cost so far, kept in dist.",
      "After popping: if (r, c) in done: continue, then done.add((r, c)), then if (r, c) == goal: break. Finish with return dist[goal], len(done), prev, and call it as cost, n, prev = search(False), then search(True).",
    ],
    ai: {
      title: "Good enough vs perfect",
      body: "Greedy search pops by h alone: on map 1 it expands only 12 cells but its route costs 15, not 13. A* expands 31 and is always right. Delivery apps live on this trade-off: for example, an answer in 0.1 s that is 2% worse often beats a perfect answer that takes a minute, because riders and food are waiting.",
      question: "Why does A* still find the cheapest route here?",
      options: ["Because h never overestimates the real remaining cost", "Because it expands every cell anyway", "Because mud is always avoided"],
      answer: 0,
      why: "An 'admissible' heuristic never guesses too high, so A* never skips a route that could be cheaper. Greedy search ignores g, the cost so far, so it can walk straight into mud.",
    },
  },
  {
    kind: "code",
    title: "Signpost Mix-up",
    tag: "Debug",
    theme: "forest",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["algo", "dict", "tuple"],
    mission: "A ranger's Dijkstra prints wrong trail times. The graph is built from paths (an edge list of [camp, camp, minutes], both ways) and that part is fine. The search has TWO classic bugs: one about WHEN a camp is marked done, and one about the ORDER of the items in each heap entry. Fix both so every camp's shortest time is printed, then Nano drives the trail.",
    learn: "Dijkstra's promise: the entry popped from the heap has the smallest distance, so it is final. That only holds if entries are (dist, node), so they sort by distance, and a node is marked done when it is POPPED, not when it is first pushed.",
    ...trail({
      moves: "E3 S2 E3 N1 E2",
      out: o("4a"),
      vars: { start: "Ash", paths: [["Ash", "Pine", 1], ["Ash", "Elm", 6], ["Pine", "Elm", 2], ["Elm", "Birch", 1], ["Pine", "Maple", 7], ["Birch", "Maple", 2], ["Ash", "Hazel", 9], ["Maple", "Hazel", 1]] },
    }),
    tests: [
      trail({
        moves: "S3 E4 N2 E1",
        out: o("4b"),
        vars: { start: "Pine", paths: [["Pine", "Ash", 8], ["Pine", "Maple", 1], ["Maple", "Hazel", 2], ["Hazel", "Ash", 2], ["Ash", "Birch", 1], ["Hazel", "Elm", 6], ["Birch", "Elm", 1]] },
      }),
      trail({
        moves: "W2 S3 E5 S1",
        out: o("4c"),
        vars: { start: "Maple", paths: [["Maple", "Birch", 5], ["Maple", "Pine", 1], ["Pine", "Elm", 1], ["Elm", "Birch", 1], ["Birch", "Ash", 3], ["Elm", "Hazel", 7], ["Ash", "Hazel", 1]] },
      }),
    ],
    palette: ["F", "L", "R"],
    par: 30,
    starter: [IMPORT, BUILD, BUGGY("nd", false), PRINT_ALL, ROAD].join("\n"),
    solution: [IMPORT, BUILD, BUGGY("dn", true), PRINT_ALL, ROAD].join("\n"),
    mustFail: [
      [IMPORT, BUILD, BUGGY("dn", false), PRINT_ALL, ROAD].join("\n"),
      [IMPORT, BUILD, BUGGY("nd", true), PRINT_ALL, ROAD].join("\n"),
    ],
    hints: [
      "Trace map 1 by hand. Ash to Elm is 6 directly but 3 through Pine. Which time does the code keep, and why can't it change its mind?",
      "Tuples compare item by item. (\"Birch\", 9) comes out before (\"Pine\", 1), because \"B\" < \"P\". And done.add(nxt) at push time freezes the first time found.",
      "Use (0, start), d, node = heapq.heappop(heap) and push (d + w, nxt). Start with done = set(); after popping: if node in done: continue, then done.add(node). Update when nxt not in dist or d + w < dist[nxt].",
    ],
    ai: {
      title: "Twenty minutes in a café",
      body: "Edsger Dijkstra designed his shortest-path algorithm in 1956 in about twenty minutes, sitting at a café in Amsterdam, without pencil and paper. It was published in 1959 and still runs, in improved forms, inside routers and map apps today. Small ideas need exact invariants: break one and the answers look fine but are wrong.",
      question: "Why is it wrong to mark a camp done when it is first pushed?",
      options: ["It makes the heap too big", "A cheaper route to it may be found later, and done would block it", "Python sets can't hold names"],
      answer: 1,
      why: "The first route found is not always the cheapest. Only when a camp is the smallest entry in the heap can no cheaper route still appear.",
    },
  },
  {
    kind: "code",
    title: "Waypoint Woods",
    tag: "Boss",
    theme: "forest",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["graph", "algo", "module"],
    mission: "Final boss! stops lists 4 cells [row, col] in the order Nano must visit them: three gears, then the flag. Plan each leg with A* (from where Nano is to the next stop, with mud costs and expansions counted as on Smell the Flag). For each leg print  leg i cost n, drive it, then print  total sum. The rangers need the gears in exactly this order, and Nano must collect every one.",
    learn: "Big routes are built from small ones: a multi-stop trip is a chain of shortest-path legs, each starting where the last one ended. Write the search once as a function and call it for every leg.",
    ...woods(
      ["############", "#S..m.....G#", "#.##m.###..#", "#..G...m...#", "#.#m###.##.#", "#G..m...m.F#", "############"],
      "E",
      o("5a"),
      { stops: [[3, 3], [1, 10], [5, 1], [5, 10]] },
    ),
    tests: [
      woods(
        ["###########", "#G...m...F#", "#.#.###.#.#", "#..m..G...#", "##.#.#.#m##", "#S..m...G.#", "###########"],
        "N",
        o("5b"),
        { stops: [[3, 6], [1, 1], [5, 8], [1, 9]] },
      ),
      woods(
        ["##########", "#F..m..G.#", "#.#.##.#.#", "#G.m...m.#", "#.##.#.#.#", "#..m.G..S#", "##########"],
        "W",
        o("5c"),
        { stops: [[5, 5], [1, 7], [3, 1], [1, 1]] },
      ),
    ],
    palette: ["F", "R"],
    par: 48,
    starter: "import heapq\nmoves = {\"N\": (-1, 0), \"E\": (0, 1), \"S\": (1, 0), \"W\": (0, -1)}\nfor r in range(len(land)):\n    for c in range(len(land[r])):\n        if land[r][c] == \"S\":\n            here = (r, c)\n# def astar(a, b): A* from cell a to cell b, returns cost, expanded cells and the list of moves\n# for each stop in order: plan a leg, print(\"leg\", i + 1, cost, n), drive it, here = the stop\n# print(\"total\", total)",
    solution: [IMPORT, MOVES, FIND_S, ASTAR("g + abs(nr - b[0]) + abs(nc - b[1])"), LEGS("")].join("\n"),
    mustFail: [
      [IMPORT, MOVES, FIND_S, ASTAR("g"), LEGS("")].join("\n"),
      [IMPORT, MOVES, FIND_S, ASTAR("g + abs(nr - b[0]) + abs(nc - b[1])"), LEGS("stops = sorted(stops)\n")].join("\n"),
      [IMPORT, MOVES, FIND_S, ASTAR("g + abs(nr - b[0]) + abs(nc - b[1])"), LEGS("stops = stops[3:]\n")].join("\n"),
    ],
    hints: [
      "Turn your search into astar(a, b): the start is a and the goal is b, so h uses b. Rebuild the path inside it and return dist[b], len(done), path.",
      "Loop for i in range(len(stops)): w = (stops[i][0], stops[i][1]), then cost, n, path = astar(here, w). Turn the list into a tuple so it compares with (r, c).",
      "Inside the loop: print(\"leg\", i + 1, cost, n), total += cost, drive the path (turn right until facing() == k, then forward()), then here = w. After the loop: print(\"total\", total).",
    ],
    ai: {
      title: "The order of the stops",
      body: "Choosing the BEST order of stops is the Travelling Salesman Problem. With 4 stops there are only 24 orders, but with 20 there are about 2.4 x 10^18, far too many to check. Delivery companies use heuristics instead: UPS says its ORION route planner saves about 100 million miles a year without promising the perfect order.",
      question: "A route planner could find a route 1% shorter by thinking for 10 more minutes per van. Would you wait?",
      options: ["Yes: 1% of a big fleet saves lots of fuel and CO2", "No: drivers and customers can't wait 10 minutes", "It depends on how many vans and stops there are"],
      answer: -1,
      why: "There is no single right answer: engineers weigh fuel, time, people and planet, and often run a fast plan now and improve it later.",
      whyEach: ["Saving fuel matters at scale: 1% of millions of miles is a lot of CO2, so overnight planning is often worth it.", "Fresh food and waiting drivers make speed matter too, which is why apps answer in a moment with a good-enough plan.", "Exactly the engineer's answer: overnight parcel routes can take time, but a food delivery app must answer in seconds."],
    },
  },
];
