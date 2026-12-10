// Island 139 "Priority Pier" (Y2, island 2 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Heaps from scratch: sift up and down, heapsort, and the Dijkstra invariant; Bellman-Ford for negative edges
// Strands: ALG, DAT. Theme: harbor. Full brief: docs/botopia-islands.json ("139").
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode: push 5 numbers into a min-heap list; fill the list after each push.
//   2. Practice (py2, write-program): Write push and pop with sift-up and sift-down; heapsort 30 numbers and print the comparison count.
//   3. Twist (py2, write-program): A ferry graph with one negative edge (a tailwind): Dijkstra gives a wrong answer (shown), Bellman-Ford gives the right one; print distances.
//   4. Debug (py2, fix-bug): Children are computed as 2i and 2i+1 for a 0-indexed list, and pop forgets to move the last item to the root. Fix both.
//   5. Boss (py2, mini-project): Run Bellman-Ford on 3 pier networks: print distances or 'NEGATIVE CYCLE'; Nano sails the shortest valid route.
//
// Build notes:
//   - Tutorial: a table row is one printed line split on spaces, so the heap is written with dashes
//     ("2-9-6") to keep it in one column. The first row is filled in as an example.
//   - Practice: every comparison goes through the given less(a, b), which counts it. The mission fixes the
//     usual sift-down rule (pick the smaller child, a tie keeps the left one, then compare it with the
//     parent), so every correct binary heap gives the same count (taking the right child on a tie gives
//     207 instead of 210 on map 2, so the tie rule must be stated). sorted(), .sort() and min are switched off.
//   - Twist: the starter is a textbook Dijkstra (a node is final once it leaves the queue). It runs and
//     prints the wrong distances, which is the "shown" wrong answer; the child replaces it with Bellman-Ford.
//   - Boss: "Nano sails the shortest valid route" is shown as a printed route line (rebuilt from prev),
//     because Nano's map cannot be shaped by the data. On the negative-cycle network there is no shortest
//     route, so only NEGATIVE CYCLE is printed. Nano then sails to the harbour flag on every map.
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

const HEAP_FNS =
  "def less(a, b):\n    global count\n    count += 1\n    return a < b\n\n";

const PRACTICE_MAIN =
  "heap = []\nfor x in nums:\n    push(heap, x)\nout = []\nwhile heap:\n    out.append(pop(heap))\nprint(out)\nprint(\"Comparisons:\", count)\nwhile not at_flag():\n    forward()";

const PUSH_OK =
  "def push(h, x):\n    h.append(x)\n    i = len(h) - 1\n    while i > 0 and less(h[i], h[(i - 1) // 2]):\n        p = (i - 1) // 2\n        h[i], h[p] = h[p], h[i]\n        i = p\n";

const popWith = (body: string) => `def pop(h):\n    top = h[0]\n    last = h.pop()\n    if h:\n        h[0] = last\n        i = 0\n${body}    return top\n`;

const SIFT_DOWN_OK =
  "        while 2 * i + 1 < len(h):\n            c = 2 * i + 1\n            if c + 1 < len(h) and less(h[c + 1], h[c]):\n                c += 1\n            if not less(h[c], h[i]):\n                break\n            h[i], h[c] = h[c], h[i]\n            i = c\n";

// the right child is never looked at: Nano always swaps with the left child
const SIFT_DOWN_LEFT_ONLY =
  "        while 2 * i + 1 < len(h):\n            c = 2 * i + 1\n            if not less(h[c], h[i]):\n                break\n            h[i], h[c] = h[c], h[i]\n            i = c\n";

const practiceProgram = (push: string, pop: string) => `count = 0\n${HEAP_FNS}${push}\n${pop}\n${PRACTICE_MAIN}`;

// Debug level: the heap with both bugs, and its pieces for the fixes
const siftDown = (left: string, right: string) =>
  `def sift_down(h, i):\n    while True:\n        lc = ${left}\n        rc = ${right}\n        small = i\n        if lc < len(h) and h[lc] < h[small]:\n            small = lc\n        if rc < len(h) and h[rc] < h[small]:\n            small = rc\n        if small == i:\n            return\n        h[i], h[small] = h[small], h[i]\n        i = small\n\n`;
const DEBUG_PUSH =
  "def push(h, x):\n    h.append(x)\n    i = len(h) - 1\n    while i > 0 and h[i] < h[(i - 1) // 2]:\n        p = (i - 1) // 2\n        h[i], h[p] = h[p], h[i]\n        i = p\n\n";
const debugPop = (inside: string) => `def pop(h):\n    top = h[0]\n    last = h.pop()\n    if h:\n${inside}    return top\n\n`;
const DEBUG_MAIN = "heap = []\nfor c in calls:\n    push(heap, c)\norder = []\nwhile heap:\n    order.append(pop(heap))\nprint(order)\nwhile not at_flag():\n    forward()";
const debugProgram = (left: string, right: string, popInside: string) => siftDown(left, right) + DEBUG_PUSH + debugPop(popInside) + DEBUG_MAIN;
const POP_FIXED = "        h[0] = last\n        sift_down(h, 0)\n";
const POP_BUGGY = "        sift_down(h, 0)\n";

// Twist and Boss: Bellman-Ford pieces
const BF_START = 'INF = float("inf")\ndist = {}\nfor p in piers:\n    dist[p] = INF\ndist[piers[0]] = 0\n';
const PRINT_DIST = "for p in piers:\n    print(p, dist[p])\n";
const SAIL = "while not at_flag():\n    forward()";

const DIJKSTRA =
  'import heapq\nINF = float("inf")\ndist = {}\nfor p in piers:\n    dist[p] = INF\ndist[piers[0]] = 0\ndone = set()\nqueue = [(0, piers[0])]\nwhile queue:\n    d, u = heapq.heappop(queue)\n    if u in done:\n        continue\n    done.add(u)\n    for a, b, cost in ferries:\n        if a == u and b not in done and d + cost < dist[b]:\n            dist[b] = d + cost\n            heapq.heappush(queue, (dist[b], b))\n' +
  PRINT_DIST +
  SAIL;

const bossProgram = (rounds: string, cycleTest: string, route: string) =>
  BF_START.replace("dist = {}\n", "dist = {}\nprev = {}\n") +
  `for i in range(${rounds}):\n    for a, b, cost in ferries:\n        if dist[a] + cost < dist[b]:\n            dist[b] = dist[a] + cost\n            prev[b] = a\n` +
  cycleTest +
  "if cycle:\n    print(\"NEGATIVE CYCLE\")\nelse:\n    for p in piers:\n        print(p, dist[p])\n" +
  route +
  SAIL;
const CYCLE_OK = "cycle = False\nfor a, b, cost in ferries:\n    if dist[a] + cost < dist[b]:\n        cycle = True\n";
const ROUTE_OK =
  '    route = [piers[-1]]\n    while route[-1] != piers[0]:\n        route.append(prev[route[-1]])\n    route.reverse()\n    print("Route:", " ".join(route))\n';

export const ISLAND_139: LevelDef[] = [
  // 1. Tutorial: trace sift-up in a min-heap list
  {
    kind: "predict",
    title: "Tide Table Heap",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "Welcome to Priority Pier! The harbour keeps its waiting boats in a min-heap: a plain list where every parent is smaller than its children. Trace five pushes and fill in the list after each one. Write the list with dashes, like 4-8-5.",
    learn:
      "Sift-up: add the new item at the end, then swap it with its parent (i - 1) // 2 while the parent is bigger. The smallest item always ends up at index 0.",
    view: "py2",
    program:
      "heap = []\nfor x in [6, 9, 2, 7, 1]:\n    heap.append(x)\n    i = len(heap) - 1\n    while i > 0 and heap[(i - 1) // 2] > heap[i]:\n        p = (i - 1) // 2\n        heap[i], heap[p] = heap[p], heap[i]\n        i = p",
    reference:
      'heap = []\nfor x in [6, 9, 2, 7, 1]:\n    heap.append(x)\n    i = len(heap) - 1\n    while i > 0 and heap[(i - 1) // 2] > heap[i]:\n        p = (i - 1) // 2\n        heap[i], heap[p] = heap[p], heap[i]\n        i = p\n    print(x, "-".join([str(v) for v in heap]))',
    ask: "table",
    table: { cols: ["pushed", "heap"], fill: [1, 2, 3, 4] },
    question: "Fill in the heap list after each push (write it as numbers joined by dashes).",
    heights: ["1111111", "1.....1", "1111111"],
    objects: ["E..C..F", ".......", "f..C..f"],
    hints: [
      "Each push adds the number at the END of the list first. Then compare it with its parent at index (i - 1) // 2.",
      "An example with other numbers: pushing 3 onto 5-8 puts it at index 2, whose parent is index 0 (the 5). 5 > 3, so they swap: 3-8-5. Keep swapping upwards until the parent is smaller or you reach index 0.",
      "Pushing 9 needs no swap. Pushing 2 swaps once, with the 6. Pushing 7 lands at index 3 and swaps once, with the 9 at index 1. Pushing 1 lands at index 4 and climbs twice: past the 7, then past the 2.",
    ],
    ai: {
      title: "Triage: the emergency room's heap",
      body:
        "An emergency room does not treat patients in arrival order. A triage nurse gives each patient a level, for example on the five-level Emergency Severity Index, and the most urgent patient is seen next. That is a priority queue, and a binary heap is the classic way to build one: adding and removing take O(log n) steps.",
      question: "Why does a hospital queue need a priority queue rather than a first-come, first-served line?",
      options: [
        "The most urgent patient must be found quickly, even if they arrived last",
        "A priority queue uses less paper",
        "First-come, first-served is impossible to program",
      ],
      answer: 0,
      why: "A plain line serves arrivals in order. A heap always keeps the most urgent item at the front, and both a new arrival and taking the next patient cost only about log n swaps.",
    },
  },
  // 2. Practice: push, pop and heapsort from scratch, counting comparisons
  {
    kind: "code",
    title: "Cargo Heapsort",
    tag: "Practice",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["algo", "list", "param"],
    py2Ban: ["sorted", ".sort", "min"],
    py2Limits: { ticks: 120000 },
    mission:
      "Thirty cargo crates arrive in nums, each with a weight. Write push and pop for a min-heap from scratch; the code at the bottom heapsorts with them and prints the comparison count. Every comparison must use less(a, b), which counts it. Push: sift up while less(new, parent). Pop: move the last item to the root and sift down. Take the right child only if it exists and less(right, left), so a tie keeps the left child. Swap only if less(child, parent).",
    learn:
      "Heapsort = push every item, then pop them all. Each push and pop costs O(log n) comparisons, so sorting n items costs O(n log n), far fewer than the n² / 2 of a simple selection sort.",
    ...trails(
      { moves: "E4", vars: { nums: [1, 89, 79, 69, 78, 85, 39, 71, 99, 68, 44, 36, 45, 75, 20, 95, 35, 30, 73, 93, 63, 18, 41, 66, 2, 90, 24, 77, 96, 47] }, out: ["[1, 2, 18, 20, 24, 30, 35, 36, 39, 41, 44, 45, 47, 63, 66, 68, 69, 71, 73, 75, 77, 78, 79, 85, 89, 90, 93, 95, 96, 99]", "Comparisons: 218"] },
      { moves: "S5", vars: { nums: [84, 31, 84, 5, 62, 31, 37, 25, 95, 39, 75, 5, 17, 80, 19, 15, 48, 87, 31, 68, 37, 61, 48, 20, 36, 6, 99, 46, 60, 42] }, out: ["[5, 5, 6, 15, 17, 19, 20, 25, 31, 31, 31, 36, 37, 37, 39, 42, 46, 48, 48, 60, 61, 62, 68, 75, 80, 84, 84, 87, 95, 99]", "Comparisons: 210"] },
      { moves: "E6", vars: { nums: [55, 10, 3, 93, 52, 99, 8, 87, 2, 58, 77, 26, 29, 6, 48, 13, 73, 76, 20, 28, 67, 79, 11, 74, 14, 7, 65, 54, 15, 60] }, out: ["[2, 3, 6, 7, 8, 10, 11, 13, 14, 15, 20, 26, 28, 29, 48, 52, 54, 55, 58, 60, 65, 67, 73, 74, 76, 77, 79, 87, 93, 99]", "Comparisons: 205"] },
    ),
    palette: ["F", "while"],
    par: 37,
    starter: practiceProgram(
      "def push(h, x):\n    h.append(x)\n    # sift up here\n",
      "def pop(h):\n    # move the last item to the root and sift down here\n    return h.pop(0)\n",
    ),
    solution: practiceProgram(PUSH_OK, popWith(SIFT_DOWN_OK)),
    mustFail: [
      // selection sort through less(): the order is right, but it costs about n² / 2 comparisons
      `count = 0\n${HEAP_FNS}out = []\nrest = list(nums)\nwhile rest:\n    best = 0\n    for j in range(1, len(rest)):\n        if less(rest[j], rest[best]):\n            best = j\n    out.append(rest.pop(best))\nprint(out)\nprint("Comparisons:", count)\nwhile not at_flag():\n    forward()`,
      // sift-down that only ever looks at the left child
      practiceProgram(PUSH_OK, popWith(SIFT_DOWN_LEFT_ONLY)),
      // pop that shifts the whole list left instead of moving the last item to the root
      practiceProgram(PUSH_OK, "def pop(h):\n    return h.pop(0)\n"),
    ],
    hints: [
      "h[0] is always the lightest crate. Push lets a new crate climb up from the end of the list; pop takes h[0] away and lets a new root sink down. Start with the climb, as in the Tutorial.",
      "Push: append x, then while i > 0 and less(h[i], parent), swap with the parent at (i - 1) // 2. Pop: save h[0], last = h.pop(), and if h is not empty put last at h[0]. Sift-down: the children are 2 * i + 1 and 2 * i + 2; use the right one only if it exists and is less than the left.",
      "Inside pop, after h[0] = last and i = 0: while 2 * i + 1 < len(h): c = 2 * i + 1; if c + 1 < len(h) and less(h[c + 1], h[c]): c += 1; if not less(h[c], h[i]): break; swap h[i] and h[c]; i = c.",
    ],
    ai: {
      title: "Print queues and starvation",
      body:
        "A shared office printer usually prints jobs first-come, first-served. Some systems add priorities, but then a low-priority job can wait forever while urgent jobs keep arriving. This is called starvation. Operating systems fix it with aging: the longer a job waits, the higher its priority grows.",
      question: "A print queue lets managers' jobs always go first. What problem can this cause?",
      options: [
        "Other people's jobs may starve and never print on a busy day",
        "The printer runs out of ink faster",
        "The heap stops being sorted",
      ],
      answer: 0,
      why: "Strict priorities are fast for the top group but unfair to everyone else. Aging, or a limit on how long any job may wait, keeps the queue both quick and fair.",
    },
  },
  // 3. Twist: a tailwind edge breaks Dijkstra; Bellman-Ford fixes it
  {
    kind: "code",
    title: "Tailwind Ferries",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["graph", "algo", "dict"],
    mission:
      "Each ferry in ferries is [from, to, cost]: the energy Nano's boat uses. One ferry rides a tailwind that charges the battery, so its cost is negative. The starter is Dijkstra, and its answer is wrong! Replace it with Bellman-Ford: relax every ferry, len(piers) - 1 times. Print each pier and its cheapest cost from piers[0], in the order of piers.",
    learn:
      "Dijkstra trusts that a pier is final when it leaves the queue, which is only true if no edge is negative. Bellman-Ford relaxes every edge n - 1 times, so negative edges are handled correctly.",
    ...trails(
      {
        moves: "E5",
        vars: { piers: ["Home", "Reef", "Cove", "Isle"], ferries: [["Home", "Reef", 2], ["Home", "Cove", 5], ["Reef", "Isle", 3], ["Cove", "Reef", -4]] },
        out: ["Home 0", "Reef 1", "Cove 5", "Isle 4"],
      },
      {
        moves: "S4",
        vars: {
          piers: ["Dock", "Bell", "Gull", "Mill", "Star"],
          ferries: [["Bell", "Star", 2], ["Mill", "Bell", -5], ["Gull", "Mill", 6], ["Dock", "Gull", 1], ["Dock", "Bell", 4]],
        },
        out: ["Dock 0", "Bell 2", "Gull 1", "Mill 7", "Star 4"],
      },
      {
        moves: "N6",
        vars: {
          piers: ["Pier", "Fort", "Kelp", "Moon", "Sand"],
          ferries: [["Pier", "Fort", 6], ["Pier", "Kelp", 2], ["Kelp", "Moon", 3], ["Fort", "Kelp", -5], ["Moon", "Sand", 1]],
        },
        out: ["Pier 0", "Fort 6", "Kelp 1", "Moon 4", "Sand 5"],
      },
    ),
    palette: ["F", "while"],
    par: 13,
    starter: DIJKSTRA,
    solution:
      BF_START +
      "for i in range(len(piers) - 1):\n    for a, b, cost in ferries:\n        if dist[a] + cost < dist[b]:\n            dist[b] = dist[a] + cost\n" +
      PRINT_DIST +
      SAIL,
    mustFail: [
      // Dijkstra: a pier is "done" before the tailwind ferry can lower its cost
      DIJKSTRA,
      // Bellman-Ford with only one pass over the ferries: whether it works depends on the order of the list
      BF_START + "for a, b, cost in ferries:\n    if dist[a] + cost < dist[b]:\n        dist[b] = dist[a] + cost\n" + PRINT_DIST + SAIL,
    ],
    hints: [
      "Run the starter on the first map: Dijkstra finishes Reef at cost 2 before it tries the Cove ferry with cost -4. Bellman-Ford never calls a pier finished early.",
      "Keep the start (every cost INF, piers[0] is 0) and the printing. Replace the queue with two loops: repeat len(piers) - 1 times, and inside look at every ferry a, b, cost.",
      "for i in range(len(piers) - 1): then for a, b, cost in ferries: if dist[a] + cost < dist[b]: dist[b] = dist[a] + cost. Delete the import, done, queue and while loop.",
    ],
    ai: {
      title: "Who goes first on the internet?",
      body:
        "Routers also pick shortest paths. Older distance-vector protocols such as RIP spread routes in a Bellman-Ford style, one neighbour at a time. Link-state protocols such as OSPF give every router the full map and run Dijkstra. Link costs there are never negative, so Dijkstra is safe.",
      question: "When is it safe to use Dijkstra instead of Bellman-Ford?",
      options: [
        "When no edge has a negative cost",
        "When the graph has fewer than 10 nodes",
        "Never: Dijkstra is always wrong",
      ],
      answer: 0,
      why: "With no negative edges, the cheapest pier in the queue can never be improved later, so finishing it is safe. Dijkstra is then much faster: O((V + E) log V) instead of O(V·E).",
    },
  },
  // 4. Debug: 1-based child formulas in a 0-based list, and a pop that forgets the last item
  {
    kind: "code",
    title: "Rescue Queue Repair",
    tag: "Debug",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["algo", "list"],
    py2Ban: ["sorted", ".sort"],
    py2Limits: { ticks: 60000 },
    mission:
      "The harbour rescue desk ranks distress calls by urgency (1 is the most urgent) in a min-heap. It should print the urgencies in order, but it prints nonsense. There are two bugs: one in the child formulas of sift_down, and one in pop. Fix both so it works on all 3 maps.",
    learn:
      "In a 0-indexed list the children of i are 2i + 1 and 2i + 2 (2i and 2i + 1 are for lists that start at index 1). Pop must move the last item into the root before sifting down.",
    ...trails(
      { moves: "S3", vars: { calls: [3, 7, 1, 2, 9, 2, 6, 1, 9, 4] }, out: ["[1, 1, 2, 2, 3, 4, 6, 7, 9, 9]"] },
      { moves: "E7", vars: { calls: [6, 7, 3, 4, 1, 2, 3, 4, 9] }, out: ["[1, 2, 3, 3, 4, 4, 6, 7, 9]"] },
      { moves: "E5", vars: { calls: [6, 5, 3, 3, 1, 6, 9, 8, 2, 6] }, out: ["[1, 2, 3, 3, 5, 6, 6, 6, 8, 9]"] },
    ),
    palette: ["F", "while"],
    par: 36,
    starter: debugProgram("2 * i", "2 * i + 1", POP_BUGGY),
    solution: debugProgram("2 * i + 1", "2 * i + 2", POP_FIXED),
    mustFail: [
      // fixes only the child formulas
      debugProgram("2 * i + 1", "2 * i + 2", POP_BUGGY),
      // fixes only pop
      debugProgram("2 * i", "2 * i + 1", POP_FIXED),
      // puts the last item at the root AFTER sifting, so the root is never sifted down
      debugProgram("2 * i + 1", "2 * i + 2", "        sift_down(h, 0)\n        h[0] = last\n"),
    ],
    hints: [
      "Run it and look at the first numbers printed. Then check push: it finds the parent with (i - 1) // 2. Do the child formulas in sift_down agree with that?",
      "With lc = 2 * i, the root's left child is the root itself. For a list that starts at index 0 the children are one further on. In pop, the item taken off with h.pop() is never put back.",
      "In sift_down: lc = 2 * i + 1 and rc = 2 * i + 2. In pop, add h[0] = last inside if h:, just before sift_down(h, 0).",
    ],
    ai: {
      title: "Off-by-one: the classic index bug",
      body:
        "Textbooks often draw heaps starting at index 1, where the children of i are 2i and 2i + 1 and the parent is i // 2. Python lists start at 0, so the formulas shift by one. Mixing the two conventions is one of the most common heap bugs, and it can hide until the heap gets big enough.",
      question: "You copy a heap formula from a book. What should you check first?",
      options: [
        "Whether the book's arrays start at index 0 or index 1",
        "Whether the book is newer than your laptop",
        "Nothing: a formula from a book is always right for your code",
      ],
      answer: 0,
      why: "The same heap idea gives different formulas for 0-based and 1-based arrays. Checking the convention, and testing small cases, catches the off-by-one before it hides in real data.",
    },
  },
  // 5. Boss: Bellman-Ford with negative-cycle detection and the shortest route
  {
    kind: "code",
    title: "Negative Cycle Alarm",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["graph", "algo", "dict"],
    mission:
      "Boss! Three pier networks, same program. Run Bellman-Ford from piers[0]. Then do one more pass: if any ferry can still lower a cost, the network has a negative cycle, so print NEGATIVE CYCLE. Otherwise print every pier and its cost, then the cheapest route to the last pier, like Route: Home Reef Isle. Then sail Nano to the flag.",
    learn:
      "After n - 1 rounds every shortest path is found. If round n can still improve a cost, a negative cycle exists and no shortest path is defined. Remembering prev[pier] lets you rebuild the route backwards.",
    ...trails(
      {
        moves: "E6",
        vars: {
          piers: ["Home", "Buoy", "Reef", "Cove", "Isle"],
          ferries: [["Home", "Buoy", 4], ["Home", "Reef", 2], ["Reef", "Buoy", -3], ["Buoy", "Cove", 3], ["Reef", "Cove", 6], ["Cove", "Isle", 2], ["Buoy", "Isle", 7]],
        },
        out: ["Home 0", "Buoy -1", "Reef 2", "Cove 2", "Isle 4", "Route: Home Reef Buoy Cove Isle"],
      },
      {
        moves: "S3",
        vars: {
          piers: ["Home", "Mill", "Bell", "Rock"],
          ferries: [["Home", "Mill", 3], ["Mill", "Bell", 2], ["Bell", "Mill", -4], ["Bell", "Rock", 1]],
        },
        out: ["NEGATIVE CYCLE"],
      },
      {
        moves: "W5",
        vars: {
          piers: ["Home", "Fort", "Gull", "Kelp", "Moon", "Star"],
          ferries: [["Moon", "Star", 1], ["Kelp", "Moon", -2], ["Gull", "Kelp", 3], ["Fort", "Gull", 2], ["Home", "Fort", 1], ["Home", "Star", 9], ["Home", "Kelp", 8]],
        },
        out: ["Home 0", "Fort 1", "Gull 3", "Kelp 6", "Moon 4", "Star 5", "Route: Home Fort Gull Kelp Moon Star"],
      },
    ),
    palette: ["F", "while"],
    par: 27,
    solution: bossProgram("len(piers) - 1", CYCLE_OK, ROUTE_OK),
    mustFail: [
      // no cycle check: it prints costs that keep falling forever as if they were answers
      bossProgram("len(piers) - 1", "cycle = False\n", ROUTE_OK),
      // "any negative ferry means a cycle": a single tailwind is not a cycle
      bossProgram("len(piers) - 1", "cycle = False\nfor a, b, cost in ferries:\n    if cost < 0:\n        cycle = True\n", ROUTE_OK),
      // one round too few: the long chain on the third network is not finished, which looks like a cycle
      bossProgram("len(piers) - 2", CYCLE_OK, ROUTE_OK),
      // the route is built backwards and never reversed
      bossProgram("len(piers) - 1", CYCLE_OK, ROUTE_OK.replace("    route.reverse()\n", "")),
    ],
    hints: [
      "Start from your Bellman-Ford. When a ferry lowers dist[b], also remember prev[b] = a. After the n - 1 rounds, one extra pass over the ferries tells you whether a cycle is still pulling costs down.",
      "A single negative ferry is fine; only a loop whose costs add up to less than 0 is a problem. For the route, start at piers[-1] and follow prev back until you reach piers[0], then reverse the list.",
      "cycle = False; for a, b, cost in ferries: if dist[a] + cost < dist[b]: cycle = True. If cycle: print(\"NEGATIVE CYCLE\"). Else print the costs, build route = [piers[-1]], append prev[route[-1]] until piers[0], reverse, print(\"Route:\", \" \".join(route)).",
    ],
    ai: {
      title: "Fair algorithms decide who goes first",
      body:
        "Hospitals use software that helps rank patients. In 2019 researchers showed that a widely used US algorithm, which picked patients for extra care, used predicted healthcare cost as a stand-in for how sick they were. Because less money had been spent on Black patients with the same needs, it under-ranked them. The code ran correctly; the priority it measured was wrong.",
      question: "An AI tool decides which patients are seen first. What matters most?",
      options: [
        "That the priority it computes really measures need, and that people check it for bias",
        "That it runs in O(log n) time",
        "That nobody can see how it ranks people",
      ],
      answer: 0,
      why: "A perfect heap still serves the wrong person first if the priority numbers are unfair. Choosing what to measure, testing on different groups and letting humans review the ranking matter as much as fast code.",
    },
  },
];
