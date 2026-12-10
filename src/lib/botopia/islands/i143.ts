// Island 143 "Lattice Loft" (Y2, island 6 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Dynamic programming in two dimensions: grid paths, LCS, edit distance and 0/1 knapsack, with reconstruction
// Strands: ALG, MTH, DAT. Theme: hall. Full brief: docs/botopia-islands.json ("143").
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode: number of paths in a 4x4 grid with 2 blocked cells. Fill the table.
//   2. Practice (py2, write-program): Print the LCS length and one LCS of two commands strings (ties: prefer the up move).
//   3. Twist (py2, write-program): Print edit distances for 4 word pairs and the list of operations for the first.
//   4. Debug (py2, fix-bug): The backtrack walks the table in the wrong direction and stops at row 1. Fix it so the printed path is optimal.
//   5. Boss (py2, mini-project): Pack the loft's cart (capacity 20) from 12 items: print best value and items, then Nano collects exactly those gears.
//
// Notes on how the briefs were built:
// - Practice: the two strings are Nano command strings (F = forward, L = left, R = right), so the LCS is itself a
//   program: Nano runs it and the road on each map is exactly the walk of the true LCS. A wrong tie-break gives a
//   different LCS that prints wrong and walks into the water.
// - Twist: each word pair moves Nano forward by its edit distance, so the hall is as long as the sum of the four
//   distances. Every map's first pair has a single optimal edit script, so any correct backtrack prints the same ops.
// - Debug: a min-cost grid path (numbers on the floor are the costs, moves only east or south). The table has an
//   extra row 0 and column 0 (like the LCS and edit tables), so the first real row is row 1: the buggy loop
//   "while i > 1 and j > 1" stops as soon as it reaches row 1 (or column 1), and "".join(moves) lists the moves
//   from the flag back to the start (the wrong direction). Every map has a unique cheapest path.
// - Boss: every map has a unique best packing; greedy by value / weight, greedy by value, reusing items
//   (unbounded knapsack) and a backtrack that forgets to subtract the weight all lose.
import type { LevelDef, MapSpec, Pal } from "../levels.ts";
import { grid, trails } from "./trail.ts";

const PAL: Pal[] = ["F", "L", "R", "rep", "while", "ifelse", "fn"];

// ---------------------------------------------------------------- Tutorial: grid paths

const PATHS_PROGRAM =
  "blocked = [(1, 1), (2, 3)]\npaths = [[0] * 4 for r in range(4)]\nfor r in range(4):\n    for c in range(4):\n        if (r, c) in blocked:\n            paths[r][c] = 0\n        elif r == 0 and c == 0:\n            paths[r][c] = 1\n        else:\n            from_up = paths[r - 1][c] if r > 0 else 0\n            from_left = paths[r][c - 1] if c > 0 else 0\n            paths[r][c] = from_up + from_left\n    print(r, paths[r][0], paths[r][1], paths[r][2], paths[r][3])";

// ---------------------------------------------------------------- Practice: LCS of two command strings

const LCS_TABLE =
  "n = len(a)\nm = len(b)\nt = [[0] * (m + 1) for i in range(n + 1)]\nfor i in range(1, n + 1):\n    for j in range(1, m + 1):\n        if a[i - 1] == b[j - 1]:\n            t[i][j] = t[i - 1][j - 1] + 1\n        else:\n            t[i][j] = max(t[i - 1][j], t[i][j - 1])";
const LCS_BACK = (tie: string) =>
  `i = n\nj = m\nlcs = ""\nwhile i > 0 and j > 0:\n    if a[i - 1] == b[j - 1]:\n        lcs = a[i - 1] + lcs\n        i -= 1\n        j -= 1\n    elif t[i - 1][j] ${tie} t[i][j - 1]:\n        i -= 1\n    else:\n        j -= 1`;
const RUN_LCS =
  'print("length", len(lcs))\nprint("lcs", lcs)\nfor ch in lcs:\n    if ch == "F":\n        forward()\n    elif ch == "L":\n        left()\n    else:\n        right()';
const LCS_SOLUTION = `${LCS_TABLE}\n${LCS_BACK(">=")}\n${RUN_LCS}`;

/** one LCS map: the road is the walk of the true LCS */
const lcsMap = (a: string, b: string, lcs: string, moves: string) => ({
  moves,
  vars: { a, b },
  out: [`length ${lcs.length}`, `lcs ${lcs}`],
});

// ---------------------------------------------------------------- Twist: edit distance

const EDIT_TABLE =
  "def edit_table(a, b):\n    d = [[0] * (len(b) + 1) for i in range(len(a) + 1)]\n    for i in range(len(a) + 1):\n        d[i][0] = i\n    for j in range(len(b) + 1):\n        d[0][j] = j\n    for i in range(1, len(a) + 1):\n        for j in range(1, len(b) + 1):\n            if a[i - 1] == b[j - 1]:\n                d[i][j] = d[i - 1][j - 1]\n            else:\n                d[i][j] = 1 + min(d[i - 1][j - 1], d[i - 1][j], d[i][j - 1])\n    return d";
const EDIT_LOOP =
  "for a, b in pairs:\n    d = edit_table(a, b)\n    dist = d[len(a)][len(b)]\n    print(a, b, dist)\n    for step in range(dist):\n        forward()";
const EDIT_OPS =
  'a, b = pairs[0]\nd = edit_table(a, b)\ni = len(a)\nj = len(b)\nops = []\nwhile i > 0 or j > 0:\n    if i > 0 and j > 0 and a[i - 1] == b[j - 1]:\n        i -= 1\n        j -= 1\n    elif i > 0 and j > 0 and d[i][j] == d[i - 1][j - 1] + 1:\n        ops.append("sub " + a[i - 1] + " " + b[j - 1])\n        i -= 1\n        j -= 1\n    elif i > 0 and d[i][j] == d[i - 1][j] + 1:\n        ops.append("del " + a[i - 1])\n        i -= 1\n    else:\n        ops.append("ins " + b[j - 1])\n        j -= 1\nfor op in reversed(ops):\n    print(op)';
const EDIT_SOLUTION = `${EDIT_TABLE}\n\n${EDIT_LOOP}\n\n${EDIT_OPS}`;

type Pair = [string, string];
const editMap = (pairs: Pair[], dists: number[], ops: string[]) => ({
  moves: `E${dists.reduce((s, d) => s + d, 0)}`,
  vars: { pairs },
  out: [...pairs.map((p, k) => `${p[0]} ${p[1]} ${dists[k]}`), ...ops],
});

// ---------------------------------------------------------------- Debug: cheapest path backtrack

const COST_TABLE =
  "R = len(cost)\nC = len(cost[0])\nBIG = 999\nbest = [[BIG] * (C + 1) for i in range(R + 1)]\nfor i in range(1, R + 1):\n    for j in range(1, C + 1):\n        if i == 1 and j == 1:\n            best[i][j] = cost[0][0]\n        else:\n            best[i][j] = cost[i - 1][j - 1] + min(best[i - 1][j], best[i][j - 1])";
const COST_BACK = (loop: string, join: string) =>
  `i = R\nj = C\nmoves = []\n${loop}\n    if best[i - 1][j] <= best[i][j - 1]:\n        moves.append("S")\n        i -= 1\n    else:\n        moves.append("E")\n        j -= 1\n${join}`;
const COST_WALK =
  'print("cost", best[R][C])\nprint("path", path)\nfor step in path:\n    if step == "E" and facing() == "S":\n        left()\n    if step == "S" and facing() == "E":\n        right()\n    forward()';
const LOOP_BUG = "while i > 1 and j > 1:",
  LOOP_OK = "while i > 1 or j > 1:";
const JOIN_BUG = 'path = "".join(moves)',
  JOIN_OK = 'path = "".join(reversed(moves))';
const COST_PROG = (loop: string, join: string) => `${COST_TABLE}\n${COST_BACK(loop, join)}\n${COST_WALK}`;
// the tempting shortcut: walk forward from the start and always step onto the cheaper neighbour
const COST_GREEDY =
  'R = len(cost)\nC = len(cost[0])\nr = 0\nc = 0\ntotal = cost[0][0]\npath = ""\nwhile r < R - 1 or c < C - 1:\n    if r == R - 1 or (c < C - 1 and cost[r][c + 1] < cost[r + 1][c]):\n        c += 1\n        path = path + "E"\n    else:\n        r += 1\n        path = path + "S"\n    total += cost[r][c]\nprint("cost", total)\nprint("path", path)\nfor step in path:\n    if step == "E" and facing() == "S":\n        left()\n    if step == "S" and facing() == "E":\n        right()\n    forward()';

/** the floor of the hall: each tile shows its cost (Nano's start and the flag hide theirs) */
function costMap(cost: number[][], total: number, path: string): MapSpec {
  const rows = cost.map((r) => r.join(""));
  rows[0] = "S" + rows[0].slice(1);
  const last = rows.length - 1;
  rows[last] = rows[last].slice(0, -1) + "F";
  return grid(rows, "E", { vars: { cost }, out: [`cost ${total}`, `path ${path}`] });
}

// ---------------------------------------------------------------- Boss: 0/1 knapsack

type Item = [string, number, number];
const KNAP_TABLE =
  "n = len(items)\nbest = [[0] * (cap + 1) for i in range(n + 1)]\nfor i in range(1, n + 1):\n    name, w, v = items[i - 1]\n    for c in range(cap + 1):\n        best[i][c] = best[i - 1][c]\n        if w <= c and best[i - 1][c - w] + v > best[i][c]:\n            best[i][c] = best[i - 1][c - w] + v";
const KNAP_BACK = (sub: string) =>
  `take = []\nc = cap\nfor i in range(n, 0, -1):\n    if best[i][c] != best[i - 1][c]:\n        take.append(i - 1)${sub}\ntake.reverse()`;
const SUB_OK = "\n        c -= items[i - 1][1]";
const KNAP_PRINT = 'print("best", total)\nfor k in take:\n    print("take", items[k][0])';
const KNAP_WALK =
  "for k in range(len(items)):\n    forward()\n    if k in take:\n        left()\n        forward()\n        right()\n        right()\n        forward()\n        left()\nforward()";
const KNAP_SOLUTION = `${KNAP_TABLE}\n${KNAP_BACK(SUB_OK)}\ntotal = best[n][cap]\n${KNAP_PRINT}\n${KNAP_WALK}`;
const KNAP_GREEDY = (key: string) =>
  `order = sorted(range(len(items)), key=lambda k: ${key})\ntake = []\nroom = cap\ntotal = 0\nfor k in order:\n    if items[k][1] <= room:\n        take.append(k)\n        room -= items[k][1]\n        total += items[k][2]\ntake.sort()\n${KNAP_PRINT}\n${KNAP_WALK}`;
// one row of the table, filled left to right: an item can be packed again and again
const KNAP_REUSE = `best = [0] * (cap + 1)\nfor name, w, v in items:\n    for c in range(w, cap + 1):\n        best[c] = max(best[c], best[c - w] + v)\ntotal = best[cap]\ntake = []\n${KNAP_PRINT}\n${KNAP_WALK}`;

/** the loft: a shelf above every item, with a gear on the shelf of each item in the best packing */
function loft(items: Item[], cap: number, take: number[]): MapSpec {
  const shelf = "#" + items.map((_, k) => (take.includes(k) ? "G" : ".")).join("") + "#";
  const value = take.reduce((s, k) => s + items[k][2], 0);
  return grid([shelf, "S" + ".".repeat(items.length) + "F"], "E", {
    vars: { items, cap },
    out: [`best ${value}`, ...take.map((k) => `take ${items[k][0]}`)],
  });
}

const LOFT_A: Item[] = [
  ["clock", 8, 15], ["lamp", 3, 4], ["drum", 6, 3], ["gearbox", 7, 13], ["anvil", 8, 10], ["map", 5, 6],
  ["rope", 6, 11], ["globe", 9, 15], ["kettle", 8, 11], ["banjo", 2, 9], ["telescope", 5, 13], ["quilt", 8, 8],
];
const LOFT_B: Item[] = [
  ["telescope", 7, 9], ["rope", 2, 9], ["quilt", 2, 6], ["anvil", 8, 12], ["drum", 4, 4], ["kettle", 5, 2],
  ["lamp", 5, 10], ["gearbox", 5, 8], ["banjo", 7, 15], ["globe", 7, 9], ["clock", 6, 12], ["map", 2, 8],
];
const LOFT_C: Item[] = [
  ["rope", 6, 5], ["kettle", 7, 4], ["banjo", 2, 7], ["globe", 8, 3], ["gearbox", 9, 6], ["anvil", 5, 5],
  ["telescope", 2, 3], ["map", 6, 15], ["lamp", 3, 4], ["quilt", 8, 11], ["drum", 2, 8], ["clock", 2, 6],
];
const LOFT_MAIN = loft(LOFT_A, 20, [3, 6, 9, 10]);

export const ISLAND_143: LevelDef[] = [
  // ---------------------------------------------------------------- 1. Tutorial
  {
    kind: "predict",
    title: "Paths Through the Rafters",
    tag: "Tutorial",
    theme: "hall",
    mission:
      "Welcome to Lattice Loft! Nano may only step east or south across the 4 x 4 rafter grid, and two cells hold crates. How many different routes reach each cell? The program fills a table row by row and prints each row. Row 0 is done for you: predict rows 1, 2 and 3.",
    learn:
      "2D dynamic programming: each cell's answer is built from cells already in the table. Routes into a cell = routes into the cell above + routes into the cell to its left, and a blocked cell holds 0.",
    question: "Fill in the table: the row number, then the number of routes into each of its 4 cells.",
    view: "py2",
    program: PATHS_PROGRAM,
    ask: "table",
    table: { cols: ["row", "c0", "c1", "c2", "c3"], fill: [1, 2, 3] },
    ...grid(["S...", ".R..", "...R", "...F"], "E"),
    hints: [
      "Work cell by cell, left to right. Each cell only needs two numbers you already wrote: the cell above it and the cell to its left.",
      "Column 0 can only be reached from above, so it stays 1 all the way down. Cell (1, 1) is a crate, so it is 0, and that 0 feeds the cells after it.",
      "Row 1 is 1 0 1 2. Row 2 starts 1, then 0 + 1 = 1, and its last cell (2, 3) is a crate. Finish row 2, then do row 3 the same way: above + left in every cell.",
    ],
    ai: {
      title: "The table behind speech recognition",
      body:
        "In 1967 Andrew Viterbi published a dynamic programming method for decoding noisy radio signals. The Viterbi algorithm fills a table of 'best score so far' and then walks back through it, just like this loft. It later powered speech recognisers and mobile phone networks.",
      question: "Why does a dynamic programming table make problems like this fast?",
      options: [
        "Each cell is worked out once and reused, instead of re-counting every route",
        "The table guesses the answer at random",
        "The computer skips the blocked cells, so there is less to do",
      ],
      answer: 0,
      why: "A grid can have a huge number of routes, but only a few cells. Storing each cell's answer once turns an exponential search into one pass over the table.",
    },
  },

  // ---------------------------------------------------------------- 2. Practice
  {
    kind: "code",
    title: "Common Commands",
    tag: "Practice",
    theme: "hall",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["algo", "string", "list"],
    mission:
      "Two old robots left command strings a and b (F = forward, L = left, R = right). Their longest common subsequence (LCS) is a safe route across the loft. Fill the LCS table, walk back from the corner to rebuild one LCS (when the up cell and the left cell tie, move up), print  length <n>  and  lcs <text>, then let Nano run the LCS.",
    learn:
      "t[i][j] = LCS length of the first i letters of a and the first j of b: a match adds 1 to the diagonal, otherwise take the bigger of up and left. Walking back from t[n][m] rebuilds the subsequence itself.",
    ...trails(
      lcsMap("FFLRRFFFLFF", "FLFRFFFFLF", "FFRFFFLF", "E2 S3 E1"),
      lcsMap("FLFRLFLFF", "FLFRFFFLF", "FLFRFLF", "E1 N1 E1 N1"),
      lcsMap("FFRRFLFFLLF", "RRFFFRFFLF", "FFRFFLF", "E2 S2 E1"),
    ),
    palette: PAL,
    par: 30,
    starter: `n = len(a)\nm = len(b)\nt = [[0] * (m + 1) for i in range(n + 1)]\n# fill t: t[i][j] is the LCS length of a[:i] and b[:j]\n\n# walk back from t[n][m] and build lcs (on a tie, move up)\nlcs = ""\n\n${RUN_LCS}`,
    solution: LCS_SOLUTION,
    mustFail: [
      // the other tie-break (move left): a different LCS, so a different route
      `${LCS_TABLE}\n${LCS_BACK(">")}\n${RUN_LCS}`,
      // greedy: take each letter of a as soon as it appears later in b
      `lcs = ""\nj = 0\nfor ch in a:\n    k = b.find(ch, j)\n    if k >= 0:\n        lcs = lcs + ch\n        j = k + 1\n${RUN_LCS}`,
      // longest common SUBSTRING: the letters must be next to each other
      'n = len(a)\nm = len(b)\nt = [[0] * (m + 1) for i in range(n + 1)]\nlcs = ""\nfor i in range(1, n + 1):\n    for j in range(1, m + 1):\n        if a[i - 1] == b[j - 1]:\n            t[i][j] = t[i - 1][j - 1] + 1\n            if t[i][j] > len(lcs):\n                lcs = a[i - t[i][j]:i]\n' +
        RUN_LCS,
    ],
    hints: [
      "Two parts: first fill the whole table with two loops, then start at t[n][m] and walk back to row 0 or column 0, collecting letters.",
      "Filling: if a[i - 1] == b[j - 1] then t[i][j] = t[i - 1][j - 1] + 1, else t[i][j] = max(t[i - 1][j], t[i][j - 1]). Walking back: on a match, put the letter in FRONT of lcs and move diagonally.",
      "Walk back with  while i > 0 and j > 0:  match -> lcs = a[i - 1] + lcs, i -= 1, j -= 1;  elif t[i - 1][j] >= t[i][j - 1]: i -= 1  (the tie goes up);  else: j -= 1.",
    ],
    ai: {
      title: "Similar is not the same as copied",
      body:
        "The Unix diff tool (Hunt and McIlroy, 1976) finds the longest common subsequence of two files' lines to show what changed. Plagiarism checkers such as MOSS (Stanford, 1994) also compare documents, using matching chunks of text, to flag pairs of homework that look alike.",
      question: "A checker says two students' essays share a long common subsequence. What should the teacher do?",
      options: [
        "Fail both students straight away",
        "Look at the matching parts and talk to the students before deciding",
        "Ignore it: computers are never right about this",
      ],
      answer: 1,
      why: "A checker finds similarity, not intent. Common phrases, shared sources or allowed teamwork can also match, so a person must look at the evidence and listen first.",
    },
  },

  // ---------------------------------------------------------------- 3. Twist
  {
    kind: "code",
    title: "Spell Check Sweep",
    tag: "Twist",
    theme: "hall",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["algo", "string", "list", "tuple"],
    mission:
      "The loft's spell checker compares typed words with dictionary words. For each of the 4 pairs, print  <typed> <word> <distance>  (the edit distance) and move Nano forward that many steps. Then print the edits that turn the FIRST typed word into its word, in order:  sub x y  (change letter x to y),  del x  (remove x)  or  ins y  (add y). When walking back, try a match first, then sub, then del, then ins.",
    learn:
      "Edit distance (Levenshtein): d[i][j] = fewest inserts, deletes and substitutions turning a[:i] into b[:j]. Row 0 and column 0 count pure inserts and deletes; a match copies the diagonal, else 1 + the smallest of the three neighbours.",
    ...trails(
      editMap(
        [["kitten", "sitting"], ["hapy", "happy"], ["recieve", "receive"], ["lern", "learn"]],
        [3, 1, 2, 1],
        ["sub k s", "sub e i", "ins g"],
      ),
      editMap(
        [["flaw", "lawn"], ["speling", "spelling"], ["nano", "nanobots"], ["adress", "address"]],
        [2, 1, 4, 1],
        ["del f", "ins n"],
      ),
      editMap(
        [["sunday", "saturday"], ["form", "from"], ["wierd", "weird"], ["acheive", "achieve"]],
        [3, 2, 2, 2],
        ["ins a", "ins t", "sub n r"],
      ),
    ),
    palette: PAL,
    par: 40,
    starter: `def edit_table(a, b):\n    d = [[0] * (len(b) + 1) for i in range(len(a) + 1)]\n    # fill row 0, column 0, then every other cell\n    return d\n\n${EDIT_LOOP}\n\na, b = pairs[0]\nd = edit_table(a, b)\ni = len(a)\nj = len(b)\nops = []\n# walk back to d[0][0], adding "sub x y", "del x" or "ins y" to ops\n\nfor op in reversed(ops):\n    print(op)`,
    solution: EDIT_SOLUTION,
    mustFail: [
      // compare letter by letter, plus the difference in length: one missing letter shifts everything
      `${EDIT_TABLE}\n\nfor a, b in pairs:\n    dist = abs(len(a) - len(b))\n    for k in range(min(len(a), len(b))):\n        if a[k] != b[k]:\n            dist += 1\n    print(a, b, dist)\n    for step in range(dist):\n        forward()\n\n${EDIT_OPS}`,
      // inserts and deletes only (len(a) + len(b) - 2 * LCS): a substitution then costs 2
      `${EDIT_TABLE.replace("1 + min(d[i - 1][j - 1], d[i - 1][j], d[i][j - 1])", "1 + min(d[i - 1][j], d[i][j - 1])")}\n\n${EDIT_LOOP}\n\n${EDIT_OPS}`,
      // forgot the first row and column: an empty prefix seems to cost nothing
      `${EDIT_TABLE.replace("    for i in range(len(a) + 1):\n        d[i][0] = i\n    for j in range(len(b) + 1):\n        d[0][j] = j\n", "")}\n\n${EDIT_LOOP}\n\n${EDIT_OPS}`,
    ],
    hints: [
      "Start with the edges: turning the first i letters into nothing takes i deletes, so d[i][0] = i. In the same way d[0][j] = j.",
      "Inside the table: if a[i - 1] == b[j - 1], d[i][j] = d[i - 1][j - 1]. If not, d[i][j] = 1 + min(diagonal = substitute, up = delete, left = insert).",
      "Walk back from d[len(a)][len(b)] while i > 0 or j > 0: on a match go diagonal with no op; elif the diagonal + 1 equals d[i][j], add \"sub \" + a[i - 1] + \" \" + b[j - 1]; elif up + 1 equals it, add \"del \" + a[i - 1]; else add \"ins \" + b[j - 1]. Then print ops reversed.",
    ],
    ai: {
      title: "How spell checkers guess",
      body:
        "Vladimir Levenshtein defined edit distance in 1965. A year earlier Fred Damerau found that over 80% of spelling mistakes are one insert, delete, substitution or swap of two neighbouring letters. So a spell checker mostly looks for dictionary words 1 or 2 edits away.",
      question: "You type 'teh'. Why does the checker suggest 'the' before 'tea'?",
      options: [
        "'the' is a far more common word, and it is only one swap away",
        "Spell checkers always suggest the shortest word",
        "'tea' is not in the dictionary",
      ],
      answer: 0,
      why: "Real checkers combine distance with how often words are used: both words are close to 'teh' (plain Levenshtein counts that swap as 2 edits, Damerau's version counts it as 1), but 'the' is one of the most common English words, so it is the likeliest meaning.",
    },
  },

  // ---------------------------------------------------------------- 4. Debug
  {
    kind: "code",
    title: "Backtrack Gone Backwards",
    tag: "Debug",
    theme: "hall",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["algo", "list", "logic"],
    mission:
      "Each loft floor tile costs energy (the number on it). Nano goes only east or south and wants the cheapest route to the flag. The table is right, but the backtrack has TWO bugs: it stops as soon as it reaches row 1, and it prints the moves from the flag back to the start. Fix both so the printed path is the cheapest one.",
    learn:
      "Reconstruction: walk back from the last cell until you reach the START cell (both indexes at 1), choosing the neighbour the best value came from. You collect the moves backwards, so reverse them before you use them.",
    ...costMap(
      [
        [6, 2, 9, 3, 3],
        [3, 3, 6, 5, 2],
        [9, 5, 3, 4, 3],
        [9, 1, 6, 9, 4],
      ],
      30,
      "ESSEEES",
    ),
    tests: [
      costMap(
        [
          [4, 9, 1, 4, 4, 8],
          [2, 5, 2, 4, 6, 5],
          [7, 5, 9, 1, 3, 1],
          [7, 7, 3, 2, 9, 2],
        ],
        24,
        "SEEESEES",
      ),
      costMap(
        [
          [4, 6, 1, 5, 3],
          [6, 9, 2, 4, 5],
          [5, 2, 2, 8, 8],
          [2, 6, 2, 7, 3],
          [1, 5, 7, 7, 2],
        ],
        29,
        "EESSSEES",
      ),
    ],
    palette: PAL,
    par: 29,
    starter: COST_PROG(LOOP_BUG, JOIN_BUG),
    solution: COST_PROG(LOOP_OK, JOIN_OK),
    mustFail: [COST_PROG(LOOP_OK, JOIN_BUG), COST_PROG(LOOP_BUG, JOIN_OK), COST_GREEDY],
    hints: [
      "Run it and compare the printed path with the expected one: is it too short? Is it in the right order? The start cell is best[1][1].",
      "The loop must keep going until BOTH i and j are back at 1. And moves are collected from the flag backwards, so the first move Nano makes is the LAST one appended.",
      "Change the loop to  while i > 1 or j > 1:  and build the path with  path = \"\".join(reversed(moves)).",
    ],
    ai: {
      title: "Lining up DNA",
      body:
        "To compare two DNA sequences, biologists fill a table just like this one (Needleman and Wunsch, 1970), then do a traceback from the corner to read off the best alignment. On huge databases, tools such as BLAST (1990) use fast shortcuts first, and full tables only where the shortcuts find a promising match.",
      question: "Why does BLAST use shortcuts instead of filling a full table for every sequence in a huge database?",
      options: [
        "Tables give wrong answers for DNA",
        "DNA has only four letters, so no table is needed",
        "A full table for billions of letters takes far too long, so it trades a little accuracy for speed",
      ],
      answer: 2,
      why: "The table costs (length of a) x (length of b) cells. Against a whole database that is enormous, so fast filters pick the few places worth an exact comparison.",
    },
  },

  // ---------------------------------------------------------------- 5. Boss
  {
    kind: "code",
    title: "Pack the Loft Cart",
    tag: "Boss",
    theme: "hall",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["algo", "list", "tuple"],
    mission:
      "Final boss! The loft cart holds a total weight of cap (20 here). Each item is [name, weight, value] and can be packed at most once. Find the packing with the biggest total value: print  best <value>,  then  take <name>  for each packed item in list order. Then Nano walks past the 12 shelves and climbs to the shelf of every packed item to collect its gear.",
    learn:
      "0/1 knapsack: best[i][c] = best value using the first i items with room c. Item i is either skipped (best[i-1][c]) or packed (best[i-1][c-w] + v). To rebuild the choice, walk back: if best[i][c] differs from best[i-1][c], item i was packed, so take away its weight.",
    ...LOFT_MAIN,
    tests: [loft(LOFT_B, 20, [1, 2, 8, 10, 11]), loft(LOFT_C, 15, [2, 7, 8, 10, 11])],
    palette: PAL,
    par: 29,
    py2Limits: { ticks: 60000 },
    starter: `n = len(items)\nbest = [[0] * (cap + 1) for i in range(n + 1)]\n# fill best[i][c] for every item i and every room c from 0 to cap\n\ntake = []\n# walk back from best[n][cap] to find the packed items\n\ntotal = best[n][cap]\n${KNAP_PRINT}\n${KNAP_WALK}`,
    solution: KNAP_SOLUTION,
    mustFail: [
      // greedy: best value per kilo first
      KNAP_GREEDY("-items[k][2] / items[k][1]"),
      // greedy: most valuable first
      KNAP_GREEDY("-items[k][2]"),
      // one row filled left to right: the same item gets packed again and again
      KNAP_REUSE,
      // the backtrack forgets to take the packed item's weight away
      `${KNAP_TABLE}\n${KNAP_BACK("")}\ntotal = best[n][cap]\n${KNAP_PRINT}\n${KNAP_WALK}`,
    ],
    hints: [
      "Greedy rules (most value, or best value per weight) can miss the best packing. Build the full table: one row per item, one column per room c from 0 to cap.",
      "For item i with weight w and value v: best[i][c] = best[i - 1][c], and if w <= c and best[i - 1][c - w] + v is bigger, use that. The answer is best[n][cap].",
      "Walk back with  c = cap  and  for i in range(n, 0, -1):  if best[i][c] != best[i - 1][c], then take.append(i - 1) and c -= items[i - 1][1]. Reverse take so it is in list order.",
    ],
    ai: {
      title: "DNA matching and privacy",
      body:
        "In 2018 US police identified the Golden State Killer by uploading crime-scene DNA to GEDmatch, a public family-tree website, and finding his distant cousins. In 2019 GEDmatch changed its rules so users must opt in before police can search their DNA.",
      question: "Should police be allowed to search public DNA family-tree databases?",
      options: [
        "Yes: it solves serious crimes that were stuck for decades",
        "Only for users who opted in, and only for serious crimes",
        "No: your DNA also reveals relatives who never agreed",
      ],
      answer: -1,
      why: "There is no single right answer. The same matching that finds criminals also exposes relatives who never uploaded anything, so many people think clear rules and consent matter most.",
      whyEach: [
        "It has solved cold cases and brought answers to families, but it searches people who never agreed.",
        "Consent rules respect users' choices, though your relatives' choices can still reveal you.",
        "This protects privacy strongly, but some serious crimes may then stay unsolved.",
      ],
    },
  },
];
