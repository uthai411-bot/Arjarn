// Island 115 "Lambda Lagoon" (G12, island 1 of 12: Code Craft 3: Paths, Machines and Safety (exam year)).
// Topic: Functional style: lambda, comprehensions and pure functions
// Strands: PRG, ALG. Theme: harbor. Full brief: docs/botopia-islands.json ("115").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 115.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a loop that builds squares of even catches and its one-line comprehension. Predict both results.
//   2. Practice (py2, fill-gap): Fill 3 lambdas: sort catches by (weight desc, name), keep fresh ones, map to 'name:weight'.
//   3. Twist (py2, refactor-to-par): A 20-line loop-heavy report must fit 8 lines (parRequired) with comprehensions and sorted; identical output.
//   4. Debug (py2, fix-bug): def add(x, items=[]) shares one list across calls, and a comprehension filters with = logic reversed. Test maps call twice. (If py2 cannot model mutable defaults, the first bug becomes an aliasing bug.)
//   5. Boss (py2, mini-project): Sensor rows: parse, drop invalid, convert to tenths of a degree (integers), group by bay with a dict comprehension, top 3 by sorted key; Nano sails to the cleanest bay.
// Notes: the Debug level keeps the brief's two bugs. py2 shares a default list across calls exactly
// like CPython, so the mutable default bug is the real one (no aliasing stand-in needed).
import type { LevelDef } from "../levels.ts";
import { grid, trails } from "./trail.ts";

// ---------------------------------------------------------------- Practice: fresh catches on the pier
type Catch = { name: string; weight: number; fresh: boolean };
const fish = (list: Array<[string, number, boolean]>): Catch[] => list.map(([name, weight, fresh]) => ({ name, weight, fresh }));

const LAMBDAS = (sortKey: string, keep: string, label: string, sortExtra = "") =>
  `ranked = sorted(catches, key=lambda c: ${sortKey}${sortExtra})\nfresh = list(filter(lambda c: ${keep}, ranked))\nlabels = list(map(lambda c: ${label}, fresh))\nprint(", ".join(labels))\nfor label in labels:\n    forward()`;
const KEY_OK = '(-c["weight"], c["name"])';
const KEEP_OK = 'c["fresh"]';
const LABEL_OK = 'c["name"] + ":" + str(c["weight"])';

// ---------------------------------------------------------------- Twist: the harbour report
type Haul = { boat: string; fish: string; kg: number };
const haul = (list: Array<[string, string, number]>): Haul[] => list.map(([boat, fish, kg]) => ({ boat, fish, kg }));

const REPORT_LONG = [
  "big = []",
  "for c in catches:",
  '    if c["kg"] >= 5:',
  '        big.append(c["fish"])',
  "big.sort()",
  'print(" ".join(big))',
  "totals = {}",
  "for c in catches:",
  '    b = c["boat"]',
  '    totals[b] = totals.get(b, 0) + c["kg"]',
  "pairs = []",
  "for b in totals:",
  "    pairs.append([-totals[b], b])",
  "pairs.sort()",
  "parts = []",
  "for p in pairs:",
  '    parts.append(p[1] + ":" + str(-p[0]))',
  'print(" ".join(parts))',
  "while not at_flag():",
  "    forward()",
].join("\n");
const REPORT_SHORT = (rankKey: string) =>
  [
    'big = sorted(c["fish"] for c in catches if c["kg"] >= 5)',
    'print(" ".join(big))',
    'boats = {c["boat"] for c in catches}',
    'totals = {b: sum(c["kg"] for c in catches if c["boat"] == b) for b in boats}',
    `ranked = sorted(boats, key=lambda b: ${rankKey})`,
    'print(" ".join(f"{b}:{totals[b]}" for b in ranked))',
    "while not at_flag():",
    "    forward()",
  ].join("\n");

// ---------------------------------------------------------------- Debug: the shared crate
const CRATE = (head: string, test: string) =>
  `${head}\n    for kg in fish:\n        crate.append(kg)\n    return crate\n\ndef keepers(crate):\n    return [kg for kg in crate if ${test}]\n\na = keepers(pack(boat_a))\nb = keepers(pack(boat_b))\nprint(sum(a), sum(b))\n\nwhile not at_flag():\n    if not path_ahead():\n        right()\n    forward()`;
const HEAD_BUG = "def pack(fish, crate=[]):";
const HEAD_OK = "def pack(fish, crate=None):\n    if crate is None: crate = []";
const TEST_BUG = "kg < size";
const TEST_OK = "kg >= size";

// ---------------------------------------------------------------- Boss: the cleanest bay
const PARSE = 'def tenths(row):\n    parts = row.split(",")\n    if len(parts) != 2 or not parts[1].replace(".", "").isdigit():\n        return None\n    return (parts[0], int(parts[1].replace(".", "")))';
const SAIL = 'for i in range(2 * "ABCDE".index(top[0]) + 1):\n    forward()\nleft()\nforward()\nforward()';
const BOSS = (rank: string) =>
  `${PARSE}\n\ngood = [p for p in map(tenths, rows) if p is not None]\ngroups = {b: [t for c, t in good if c == b] for b, _ in good}\navg = {b: sum(ts) // len(ts) for b, ts in groups.items()}\ntop = ${rank}\nprint(len(rows) - len(good))\nprint(" ".join(f"{b}:{avg[b]}" for b in top))\n${SAIL}`;
const RANK_OK = "sorted(avg, key=lambda b: (avg[b], b))[:3]";

export const ISLAND_115: LevelDef[] = [
  // ------------------------------------------------------------ 1. Tutorial: predict a comprehension
  {
    kind: "predict",
    title: "Even Nets",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "Welcome to Lambda Lagoon! The boats count the fish in each net. The first part builds a list with a loop; the last line does the same job as a list comprehension, in one line. What will the program print? Type both lines.",
    learn: "A list comprehension [expression for item in list if condition] builds a new list in one line: the condition picks items, the expression changes each one.",
    view: "py2",
    program:
      "catches = [3, 4, 7, 6, 2]\nsquares = []\nfor c in catches:\n    if c % 2 == 0:\n        squares.append(c * c)\nprint(squares)\nprint([c * c for c in catches if c % 2 == 0])",
    ask: "output",
    heights: ["11111", "1...1"],
    objects: ["E...F", "....."],
    hints: [
      "Go through catches from left to right and keep only the even numbers. The order of the list stays the same.",
      "The even catches are 4, 6 and 2. Each one is squared: c * c.",
      "The loop gives [16, 36, 4]. The comprehension does exactly the same work, so it prints the same list again.",
    ],
    ai: {
      title: "Map, filter, repeat a billion times",
      body:
        "Your comprehension does two things: it filters (keep even nets) and it maps (square each one). Big-data systems like MapReduce, published by Google in 2004, and later Apache Spark use the same two steps on billions of records, split across thousands of computers.",
      question: "Why can the 'square each catch' step be shared out across many computers at once?",
      options: [
        "Each item is handled on its own, so no computer has to wait for another",
        "Squaring is so slow that one computer could never finish the job",
        "Because the computers share one list and take turns changing it",
      ],
      answer: 0,
      why: "Mapping and filtering look at one record at a time and change nothing else. That independence is exactly what lets a pipeline split millions of records across many machines.",
    },
  },
  // ------------------------------------------------------------ 2. Practice: fill three lambdas
  {
    kind: "code",
    title: "Fresh Fish First",
    tag: "Practice",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["lambda", "list", "dict"],
    mission:
      "The fish market wants a price board. Fill the 3 gaps with small lambda functions: sort the catches by weight (heaviest first) and then by name (A to Z), keep only the fresh ones, and turn each one into text like \"cod:7\". Nano carries one fresh catch per step, so a wrong list sends it into the water!",
    learn: "A lambda is a tiny nameless function. sorted(..., key=lambda c: (-c[\"weight\"], c[\"name\"])) sorts by the first value, and uses the second only to break ties.",
    ...trails(
      {
        moves: "E4",
        branches: [{ at: 2, moves: "N1" }],
        vars: { catches: fish([["ray", 7, true], ["eel", 4, true], ["cod", 7, true], ["tuna", 9, false], ["bass", 4, true]]) },
        out: ["cod:7, ray:7, bass:4, eel:4"],
      },
      {
        moves: "E5",
        branches: [{ at: 1, moves: "S1" }, { at: 4, moves: "N1" }],
        vars: { catches: fish([["pike", 3, true], ["carp", 5, false], ["sole", 6, true], ["hake", 6, true], ["perch", 3, true], ["mullet", 8, false], ["crab", 2, true]]) },
        out: ["hake:6, sole:6, perch:3, pike:3, crab:2"],
      },
      {
        moves: "E3",
        branches: [{ at: 1, moves: "N1" }],
        vars: { catches: fish([["squid", 5, true], ["bream", 5, true], ["tuna", 12, false], ["cod", 8, true], ["mackerel", 2, false]]) },
        out: ["cod:8, bream:5, squid:5"],
      },
    ),
    palette: ["F", "rep"],
    par: 6,
    starter:
      "# Gap 1: heaviest first; the same weight goes A to Z by name\nranked = sorted(catches, key=lambda c: 0)\n# Gap 2: keep only the fresh catches\nfresh = list(filter(lambda c: True, ranked))\n# Gap 3: turn each catch into text like \"cod:7\"\nlabels = list(map(lambda c: \"?\", fresh))\nprint(\", \".join(labels))\nfor label in labels:\n    forward()",
    solution: LAMBDAS(KEY_OK, KEEP_OK, LABEL_OK),
    mustFail: [
      // reverse=True flips the name order too, so ties come out Z to A
      LAMBDAS('(c["weight"], c["name"])', KEEP_OK, LABEL_OK, ", reverse=True"),
      // sorting by weight alone leaves ties in their old order
      LAMBDAS('-c["weight"]', KEEP_OK, LABEL_OK),
      // forgetting the filter: Nano walks too far
      LAMBDAS(KEY_OK, "True", LABEL_OK),
    ],
    hints: [
      "Each catch is a dictionary, like {\"name\": \"cod\", \"weight\": 7, \"fresh\": True}. A lambda gets one catch c and returns one value.",
      "Gap 1: a key can be a tuple, and sorted( ) puts small values first, so a minus sign in front of the weight brings the heaviest fish to the front. Gap 2: filter keeps c when the lambda returns True. Gap 3: str( ) turns a number into text.",
      "key=lambda c: (-c[\"weight\"], c[\"name\"])   filter(lambda c: c[\"fresh\"], ranked)   map(lambda c: c[\"name\"] + \":\" + str(c[\"weight\"]), fresh)",
    ],
    ai: {
      title: "Filter early, sort less",
      body:
        "Data pipelines are built from steps like yours: sort, filter, map. Sorting n records takes about n log n work, so engines such as Spark and SQL databases try to push filters as early as possible: fewer records reach the expensive steps.",
      question: "You have 10 million catch records and only 1% are fresh. Which order is cheaper?",
      options: [
        "Sort all 10 million, then keep the fresh ones",
        "Keep the fresh ones first, then sort about 100,000",
        "Both cost exactly the same",
      ],
      answer: 1,
      why: "The answer is the same either way, but filtering first means the sort only handles 100,000 records instead of 10 million. Query optimisers make this swap automatically.",
    },
  },
  // ------------------------------------------------------------ 3. Twist: refactor to a pipeline
  {
    kind: "code",
    title: "Backpack Report",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["comp", "lambda", "dict"],
    mission:
      "The harbour master's report works, but it is 20 lines long and Nano's backpack only holds 8. Rewrite it with comprehensions and sorted( ) so it prints exactly the same two lines: the big fish (5 kg or more) A to Z, then each boat's total, biggest first (a tie goes A to Z).",
    learn: "Many loops that 'start empty, loop, append' are one comprehension. A dict comprehension {key: value for ...} builds a whole dictionary in one line.",
    ...grid(["..##..", "S....F", "..##.."], "E", {
      vars: { catches: haul([["Tern", "ray", 6], ["Gull", "cod", 7], ["Puffin", "hake", 4], ["Gull", "eel", 3], ["Tern", "sole", 4], ["Puffin", "tuna", 5]]) },
      out: ["cod ray tuna", "Gull:10 Tern:10 Puffin:9"],
    }),
    tests: [
      grid(["S......F", ".#.#.#.."], "E", {
        vars: { catches: haul([["Skua", "bass", 8], ["Auk", "crab", 2], ["Skua", "pike", 5], ["Auk", "carp", 6], ["Wren", "squid", 5], ["Wren", "bream", 3], ["Auk", "mullet", 5]]) },
        out: ["bass carp mullet pike squid", "Auk:13 Skua:13 Wren:8"],
      }),
      grid([".....", "S...F", "#.#.#"], "E", {
        vars: { catches: haul([["Loon", "cod", 4], ["Kite", "tuna", 11], ["Loon", "hake", 6], ["Ibis", "eel", 5], ["Ibis", "ray", 2]]) },
        out: ["eel hake tuna", "Kite:11 Loon:10 Ibis:7"],
      }),
    ],
    palette: ["F", "while"],
    par: 8,
    parRequired: true,
    starter: REPORT_LONG,
    solution: REPORT_SHORT("(-totals[b], b)"),
    mustFail: [
      // the original report: right answers, but 20 lines do not fit in the backpack
      REPORT_LONG,
      // short, but a tie is left in whatever order the boats came in
      REPORT_SHORT("-totals[b]"),
    ],
    hints: [
      "Run the long report first and read what it prints. Your job is to keep that output and cut the lines: every 'empty list, for loop, append' block can become one comprehension.",
      "sorted( ) accepts a comprehension directly: sorted(c[\"fish\"] for c in catches if ...). A set {c[\"boat\"] for c in catches} gives each boat once, and a dict comprehension can sum each boat's kg.",
      "totals = {b: sum(c[\"kg\"] for c in catches if c[\"boat\"] == b) for b in boats}   then   sorted(boats, key=lambda b: (-totals[b], b))   and print with \" \".join(f\"{b}:{totals[b]}\" for b in ranked).",
    ],
    ai: {
      title: "Say what, not how",
      body:
        "Your short report says WHAT you want (these fish, sorted) instead of HOW to loop. Big-data tools such as SQL and Spark work the same way: you describe the result, and the engine plans how to compute it across many machines, often faster than hand-written loops.",
      question: "What is one real advantage of a declarative pipeline over a long hand-written loop?",
      options: [
        "It always uses less electricity and memory than any loop",
        "The engine is free to reorder and split the work because you only described the result",
        "Short code is checked by the engine, so it can never contain a bug",
      ],
      answer: 1,
      why: "Because you did not fix the exact steps, the engine can filter early, run parts in parallel and pick fast algorithms. Bugs are still possible, so tests still matter.",
    },
  },
  // ------------------------------------------------------------ 4. Debug: the shared crate
  {
    kind: "code",
    title: "The Leaky Crate",
    tag: "Debug",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["param", "comp", "list"],
    mission:
      "Two boats come in. pack( ) should put ONE boat's fish in a new crate, and keepers( ) should keep the fish that are at least size kg (small fish go back to the sea). The program prints each boat's kept total, but both totals are wrong. There are two bugs: one hides in pack( ) and one in keepers( ). Find and fix both.",
    learn: "A default value like crate=[] is made ONCE, when def runs, so every call shares the same list: a hidden side effect. Use crate=None and make a new list inside the function.",
    ...trails(
      { moves: "E3 S2 W2", vars: { boat_a: [6, 2, 8], boat_b: [3, 7, 5], size: 5 }, out: ["14 12"] },
      { moves: "S2 W3 N2", vars: { boat_a: [4, 9], boat_b: [5, 1, 6, 3], size: 4 }, out: ["13 11"] },
      { moves: "N2 E4 S2", vars: { boat_a: [10, 3, 7], boat_b: [2, 8], size: 7 }, out: ["17 8"] },
    ),
    palette: ["F", "R", "while", "if"],
    par: 14,
    starter: CRATE(HEAD_BUG, TEST_BUG),
    solution: CRATE(HEAD_OK, TEST_OK),
    mustFail: [
      // fixed the filter, but the crate is still shared between the two calls
      CRATE(HEAD_BUG, TEST_OK),
      // fixed the crate, but the filter still keeps the small fish
      CRATE(HEAD_OK, TEST_BUG),
    ],
    hints: [
      "Add print(pack(boat_a)) and print(pack(boat_b)) for a moment. Does the second crate only hold boat_b's fish? Also read keepers( ) out loud: which fish does it keep?",
      "Python makes the default list crate=[] only once, so the second call adds to the first boat's crate. And the comprehension keeps fish SMALLER than size, which is backwards.",
      "Change the def to  def pack(fish, crate=None):  and add the line  if crate is None: crate = []  inside it. In keepers( ) use  if kg >= size.",
    ],
    ai: {
      title: "Pure functions make retries safe",
      body:
        "In a big-data cluster, machines crash all the time, so systems like Spark simply run a failed task again. That only works if the task is pure: the same input always gives the same output, with no hidden shared state like your leaky crate.",
      question: "A task adds its records to a shared list and then crashes halfway. The system reruns it. What can go wrong?",
      options: [
        "Nothing: reruns are always safe",
        "Some records are added twice, so totals come out too big",
        "The computer runs faster the second time",
      ],
      answer: 1,
      why: "The first, half-finished run already changed the shared list, so the rerun adds those records again. Pure functions avoid this: rerunning them changes nothing outside.",
    },
  },
  // ------------------------------------------------------------ 5. Boss: the cleanest bay
  {
    kind: "code",
    title: "Cleanest Bay",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["comp", "lambda", "dict", "string"],
    mission:
      "Boss! Sensors in every bay send rows like \"C,15.4\" (bay, water temperature). Warm water from factories holds less oxygen, so here the coolest bay counts as the cleanest. A good reading always has one digit after the dot; other rows are broken. Print how many rows you dropped, then the 3 coolest bays as bay:average in tenths of a degree (whole numbers with //; a tie goes A to Z). Bays A, B, C... open on your left, 1, 3, 5... steps along the quay. Sail into the cleanest one.",
    learn: "A data pipeline: parse each row with a pure function, drop the bad ones, group with a dict comprehension, then rank with a sorted key. Each step is small, testable and easy to rerun.",
    ...grid(["#.#.#F#.#", "#.#.#.#.#", "S........"], "E", {
      vars: { rows: ["A,17.5", "B,16.0", "C,14.8", "A,18.1", "B,err", "D,19.2", "C,15.4", "D18.6", "B,16.6", "A,", "C,15.0", "D,18.8"] },
      out: ["3", "C:150 B:163 A:178"],
    }),
    tests: [
      grid(["#.#.#.#.#F", "#.#.#.#.#.", "S........."], "E", {
        vars: { rows: ["E,12.4", "A,20.0", "B,-3", "C,16.6", "E,13.0", "D,15.5", "A,19.4", "C,17.0", "E,12.9", "D,", "B,21.1", "C 16.8", "D,15.9", "A,1 9.0"] },
        out: ["4", "E:127 D:157 C:168"],
      }),
      grid(["#F#.#.", "#.#.#.", "S.....", "###.##"], "E", {
        vars: { rows: ["B,14.2", "A,13.9", "C,15.1", "B,13.8", "A,14.1", "C,xx.x", "C,15.5", "A,"] },
        out: ["2", "A:140 B:140 C:153"],
      }),
    ],
    palette: ["F", "L", "rep", "if", "fn"],
    par: 16,
    solution: BOSS(RANK_OK),
    mustFail: [
      // no cleaning step: the first broken row crashes int( )
      `good = [(r.split(",")[0], int(r.split(",")[1].replace(".", ""))) for r in rows]\ngroups = {b: [t for c, t in good if c == b] for b, _ in good}\navg = {b: sum(ts) // len(ts) for b, ts in groups.items()}\ntop = ${RANK_OK}\nprint(len(rows) - len(good))\nprint(" ".join(f"{b}:{avg[b]}" for b in top))\n${SAIL}`,
      // sorted by temperature only: a tie keeps the order the bays arrived in
      BOSS("sorted(avg, key=lambda b: avg[b])[:3]"),
      // warmest first: Nano sails into the dirtiest bay
      BOSS("sorted(avg, key=lambda b: (avg[b], b), reverse=True)[:3]"),
    ],
    hints: [
      "Build it in steps and print after each one. Step 1: a pure function tenths(row) that returns (bay, tenths) for a good row and None for a broken one. \"15.4\" without its dot is \"154\".",
      "A row is good when split(\",\") gives exactly 2 parts and the number part without the dot isdigit( ). Then good = [p for p in map(tenths, rows) if p is not None], and groups = {b: [t for c, t in good if c == b] for b, _ in good}.",
      "avg = {b: sum(ts) // len(ts) for b, ts in groups.items()}, top = sorted(avg, key=lambda b: (avg[b], b))[:3]. Bay A is 1 step along the quay, B is 3, C is 5: forward 2 * \"ABCDE\".index(top[0]) + 1 times, then left( ) and forward( ) twice.",
    ],
    ai: {
      title: "Garbage in, garbage out",
      body:
        "Real sensor streams are messy: dead batteries, typos, missing values. Data engineers often say most of their time goes on cleaning data. Good pipelines validate every row, drop or repair the bad ones, and COUNT what they dropped so a broken sensor gets noticed.",
      question: "Your pipeline suddenly drops 40% of the rows instead of the usual 2%. What should happen?",
      options: [
        "Nothing, the bad rows are gone anyway",
        "Raise an alert: something upstream (a sensor or a format change) is probably broken",
        "Delete the counter so the number stops looking scary",
      ],
      answer: 1,
      why: "A sudden jump in dropped rows is a signal, not noise. Monitoring that count is how teams catch broken sensors and changed formats before wrong results reach people.",
    },
  },
];
