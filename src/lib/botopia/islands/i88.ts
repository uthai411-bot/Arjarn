// Island 88 "Checkpoint Cliffs" (G9, island 5 of 12: Python World 3: Structure, Search and Safety).
// Topic: Review: grids, scope, recursion and searching in mixed puzzles
// Strands: DBG, ALG, PRG, IMP. Theme: maze. Full brief: docs/botopia-islands.json ("88").
// Levels:
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: countdown(n) prints n before its recursive call and returns n + the call's result. Predict lines and the returned value.
//   2. Practice (py2, parsons): Shuffled binary-search lines with one paired distractor (mid = (low + high) / 2 vs // 2); 3 test lists.
//   3. Twist (py2, trace-table): A nested loop adds grid[r][c] when r == c. Print 'r c total' each step for a 3x3 grid, then the total.
//   4. Debug (py2, fix-bug): A recursive sum is missing its base case (RecursionError clue), and a linear search returns -1 in the else on the first miss.
//   5. Boss (py2, mini-project): Cliff grid of ledge heights: for each row, find the first ledge >= target with a search function, print (row, col) or 'none', then Nano climbs to the last checkpoint found.
import type { LevelDef } from "../levels.ts";
import { grid } from "./trail.ts";

// ---------------------------------------------------------------- Practice: binary search on a costly list
// The engine has no drag-and-drop Parsons kind, so the Practice level is a typed py2 level whose starter
// holds the shuffled lines as a commented "line bank" (with both mid lines). The "/ 2" distractor is a
// parse-time error in World 2+ ("use //"), so it can't be a mustFail program; the hints and the error
// message teach it instead, and the mustFail programs are the other classic binary-search slips.
// The ledge(i) oracle makes every look-up cost time, so a linear scan honestly runs out of time.
const ledges = (len: number, f: (i: number) => number) => Array.from({ length: len }, (_, i) => f(i));
const L1 = ledges(100, (i) => 10 + 3 * i + (i % 3));
const L2 = ledges(90, (i) => 5 + 4 * i + (i % 2));
const L3 = ledges(120, (i) => 50 + 5 * i - (i % 4));
const COST = 400;

const BIN_DEF = (mid: string, up: string, loop = "low <= high") =>
  `def find(target):\n    low = 0\n    high = n - 1\n    while ${loop}:\n        mid = ${mid}\n        h = ledge(mid)\n        if h == target:\n            return mid\n        elif h < target:\n            low = ${up}\n        else:\n            high = mid - 1\n    return -1`;
const WALK_TO_FLAG = "while not at_flag():\n    forward()";
const BIN_MAIN = `print(find(target))\n${WALK_TO_FLAG}`;

const PARSONS_STARTER = `# Parsons puzzle: build find(target) from the shuffled line bank.
# Use every line once, EXCEPT the two "mid =" lines: only one of them is right.
# Remove the # and give each line its indent yourself (the def body is 4 spaces in).
#
# return mid
# return -1
# else:
# high = n - 1
# mid = (low + high) / 2
# h = ledge(mid)
# low = 0
# low = mid + 1
# elif h < target:
# while low <= high:
# high = mid - 1
# mid = (low + high) // 2
# if h == target:

def find(target):
    return -1

${BIN_MAIN}`;

// ---------------------------------------------------------------- Twist: trace a diagonal sum
const DIAG = (body: string) =>
  `total = 0\nfor r in range(3):\n    for c in range(3):\n${body}\nprint(total)\nfor i in range(total):\n    forward()`;
const DIAG_OK = "        if r == c:\n            total = total + grid[r][c]\n        print(r, c, total)";

/** the trace rows a correct program prints for a 3x3 grid, then the total */
function diagOut(g: number[][]): string[] {
  const out: string[] = [];
  let total = 0;
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) {
      if (r === c) total += g[r][c];
      out.push(`${r} ${c} ${total}`);
    }
  return [...out, String(total)];
}
const diagMap = (g: number[][], dir: "S" | "E") => {
  const n = g[0][0] + g[1][1] + g[2][2];
  const rows = dir === "E" ? ["S" + ".".repeat(n - 1) + "F"] : ["S", ...Array(n - 1).fill("."), "F"];
  return grid(rows, dir, { vars: { grid: g }, out: diagOut(g) });
};
const G1 = [
  [2, 5, 1],
  [4, 3, 7],
  [6, 8, 1],
];
const G2 = [
  [1, 9, 4],
  [7, 4, 2],
  [5, 3, 3],
];
const G3 = [
  [3, 2, 8],
  [1, 1, 6],
  [9, 4, 1],
];

// ---------------------------------------------------------------- Debug: two bugs in one program
// Both clues show on the first run ("camp -1", then the RecursionError). The bugs interact: with only the
// n == 0 base case added, rope(-1) still never stops, so the mission names both clues up front.
const ROPE_OK = "def rope(n):\n    if n == 0:\n        return 0\n    return n + rope(n - 1)";
const ROPE_BAD = "def rope(n):\n    return n + rope(n - 1)";
const FIND_OK = "def find(names, goal):\n    for i in range(len(names)):\n        if names[i] == goal:\n            return i\n    return -1";
const FIND_BAD = "def find(names, goal):\n    for i in range(len(names)):\n        if names[i] == goal:\n            return i\n        else:\n            return -1\n    return -1";
const CAMP_MAIN = 'spot = find(camps, goal)\nprint("camp", spot)\nprint("rope", rope(spot))\nfor i in range(spot):\n    forward()';
const camp = (camps: string[], goal: string, rows: string[], dir: "N" | "E" | "S" | "W") => {
  const spot = camps.indexOf(goal);
  return grid(rows, dir, { vars: { camps, goal }, out: [`camp ${spot}`, `rope ${(spot * (spot + 1)) / 2}`] });
};

// ---------------------------------------------------------------- Boss: first ledge in every row
const LEDGE_FN = "def first_ledge(row, target):\n    for c in range(len(row)):\n        if row[c] >= target:\n            return c\n    return -1";
const BOSS_LOOP = (keep: string) =>
  `last_r = 0\nlast_c = 0\nfor r in range(len(cliff)):\n    c = first_ledge(cliff[r], target)\n    if c == -1:\n        print(r, "none")\n    else:\n        print(r, c)\n${keep}`;
const KEEP_LAST = "        last_r = r\n        last_c = c";
const CLIMB = "for i in range(last_c):\n    forward()\nright()\nfor i in range(last_r):\n    forward()";

/** an open ledge field the size of the cliff, Nano top-left facing east, the flag on the last checkpoint */
function cliffMap(cliff: number[][], target: number) {
  const out: string[] = [];
  let last = [0, 0];
  cliff.forEach((row, r) => {
    const c = row.findIndex((h) => h >= target);
    out.push(c < 0 ? `${r} none` : `${r} ${c}`);
    if (c >= 0) last = [r, c];
  });
  const rows = cliff.map((row, r) => row.map((_, c) => (r === 0 && c === 0 ? "S" : r === last[0] && c === last[1] ? "F" : ".")).join(""));
  return grid(rows, "E", { vars: { cliff, target }, out });
}

export const ISLAND_88: LevelDef[] = [
  {
    kind: "predict",
    title: "Echoes on the Way Down",
    tag: "Tutorial",
    view: "py2",
    mission:
      "Welcome to Checkpoint Cliffs, the review island! Before Nano climbs, warm up your brain. countdown(n) prints n, then calls itself with n - 1, and adds what comes back. Read it carefully and type exactly what the program prints, line by line.",
    learn:
      "A recursive call runs to the very end before the line that called it can finish. So every print that comes before the call happens on the way down, and the additions happen on the way back up.",
    program:
      'def countdown(n):\n    if n == 0:\n        print("base!")\n        return 0\n    print(n)\n    return n + countdown(n - 1)\n\ntotal = countdown(3)\nprint("total", total)',
    ask: "output",
    question: "What does this program print? Write one line per print.",
    ...grid(["S...F"], "E"),
    hints: [
      "Follow countdown(3) first. It isn't 0, so it prints 3 and then calls countdown(2) before it can add anything.",
      "The calls go 3, 2, 1, 0. Only countdown(0) reaches the base case and prints base!. Then the returns add up on the way back: 0, 1 + 0, 2 + 1, 3 + 3.",
      "Four lines come from countdown (3, 2, 1, base!), then the last print shows the word total and the sum 3 + 2 + 1 + 0.",
    ],
    ai: {
      title: "Programmers read more than they write",
      body:
        "A programmer's job is not only typing new code. Much of the day goes into reading code that already exists, working out what it will do, and changing it safely. Predicting output in your head, like you just did, is one of the most used skills in the job.",
      question: "A programmer joins a big project. What will they probably do most in their first weeks?",
      options: ["Rewrite everything from scratch", "Read and understand the code that is already there", "Only write new games"],
      answer: 1,
      why: "Real projects have thousands of lines written by other people. New programmers spend a lot of time reading, tracing and asking questions before they change anything.",
    },
  },
  {
    kind: "code",
    title: "Halfway Ledges",
    tag: "Practice",
    python: true,
    py2: true,
    py2Tags: ["algo", "param"],
    mission:
      "The cliff has about a hundred ledges, sorted from lowest to highest. ledge(i) tells you the height of ledge i, but each look costs Nano time. n is the number of ledges. Build find(target) from the shuffled line bank in the editor: binary search must return the index of the ledge with height target. Watch out, one 'mid' line is a trap! Then Nano walks to the flag.",
    learn:
      "Binary search looks at the middle of the part still left and throws away the half that can't hold the target. On sorted data that takes about 7 looks for 100 items, where checking one by one can take 100.",
    ...grid(["S....F"], "E", { vars: { n: L1.length, target: L1[73] }, out: ["73"] }),
    oracle: { name: "ledge", data: L1, cost: COST },
    tests: [
      { ...grid(["S...F"], "E", { vars: { n: L2.length, target: L2[81] }, out: ["81"] }), oracle: { name: "ledge", data: L2, cost: COST } },
      { ...grid(["S......F"], "E", { vars: { n: L3.length, target: L3[64] }, out: ["64"] }), oracle: { name: "ledge", data: L3, cost: COST } },
    ],
    palette: ["F", "while", "if", "fn"],
    par: 16,
    starter: PARSONS_STARTER,
    solution: `${BIN_DEF("(low + high) // 2", "mid + 1")}\n\n${BIN_MAIN}`,
    mustFail: [
      // the slow way: check every ledge from the bottom
      `def find(target):\n    for i in range(n):\n        if ledge(i) == target:\n            return i\n    return -1\n\n${BIN_MAIN}`,
      // the other classic slip: low = mid never moves past mid, so the search can get stuck
      `${BIN_DEF("(low + high) // 2", "mid")}\n\n${BIN_MAIN}`,
    ],
    hints: [
      "Start with the lines that set up the search: low is the first index and high is the last one. Then comes the while loop that runs while low <= high.",
      "Inside the loop: work out mid, look at h = ledge(mid), then if / elif / else. Indexes must be whole numbers, and / makes 7 / 2 = 3.5, so pick the mid line with //.",
      "Order: low = 0, high = n - 1, while low <= high:, mid = (low + high) // 2, h = ledge(mid), if h == target: return mid, elif h < target: low = mid + 1, else: high = mid - 1, and return -1 after the loop.",
    ],
    ai: {
      title: "Data scientists search big data",
      body:
        "Data scientists work with tables of millions of rows. Databases keep their data sorted in structures called indexes, so a search can skip most rows, a lot like binary search. Without an index, the computer has to scan every row, which can take far longer.",
      question: "Binary search on 1,000,000 sorted items needs about how many looks in the worst case?",
      options: ["About 20", "About 1,000", "About 500,000"],
      answer: 0,
      why: "Each look halves what is left: 1,000,000, 500,000, 250,000 ... After about 20 halvings only one item is left, because 2 to the power 20 is just over a million.",
    },
  },
  {
    kind: "code",
    title: "Diagonal Trace",
    tag: "Twist",
    python: true,
    py2: true,
    py2Tags: ["list", "var"],
    mission:
      "grid is a 3 x 3 list of rope lengths. Only the ropes on the diagonal (where r == c) are safe. Use two nested loops to add those up, and print a trace row  r c total  for EVERY cell you visit, even when nothing is added. After the loops, print the total. Then Nano walks that many steps to the flag.",
    learn:
      "A trace table shows the values of the variables at every step. Printing r, c and total inside the inner loop turns your program into its own trace table, so you can check each step against your hand trace.",
    ...diagMap(G1, "S"),
    tests: [diagMap(G2, "E"), diagMap(G3, "S")],
    palette: ["F", "rep", "if"],
    par: 9,
    starter: "total = 0\n# visit every cell (r, c), add the diagonal ones and print a trace row\n\nprint(total)\nfor i in range(total):\n    forward()",
    solution: DIAG(DIAG_OK),
    mustFail: [
      // prints only the diagonal rows, so the trace table has gaps
      DIAG("        if r == c:\n            total = total + grid[r][c]\n            print(r, c, total)"),
      // forgets the if, so every rope is added
      DIAG("        total = total + grid[r][c]\n        print(r, c, total)"),
      // prints before adding, so each row shows the total from one step too early
      DIAG("        print(r, c, total)\n        if r == c:\n            total = total + grid[r][c]"),
    ],
    hints: [
      "Put  for c in range(3):  inside  for r in range(3): . That visits the 9 cells row by row: (0, 0), (0, 1), (0, 2), (1, 0) ...",
      "Inside the inner loop, first add grid[r][c] to total only when r == c. Then print the row. The print is NOT inside the if, so it runs for every cell.",
      "Inner loop body:  if r == c:  then  total = total + grid[r][c]  (8 spaces in), and then  print(r, c, total)  lined up with the if.",
    ],
    ai: {
      title: "Testers check every step",
      body:
        "Software testers make sure programs do what they should. They write test cases with known answers and, when something looks wrong, trace the program step by step, just like a trace table. Good testers think about the cases nobody else tried.",
      question: "Why do testers want a trace row for every step, not just the steps where something changes?",
      options: [
        "The rows where nothing changes prove the program skipped the right cells",
        "More rows make the report look longer",
        "The computer runs faster with more prints",
      ],
      answer: 0,
      why: "A row where total stays the same is evidence too: it shows the if correctly skipped that cell. Missing rows hide whether the loop visited every cell.",
    },
  },
  {
    kind: "code",
    title: "Two Loose Ropes",
    tag: "Debug",
    python: true,
    py2: true,
    py2Tags: ["recursion", "algo", "param"],
    mission:
      "Nano's climbing log has two bugs! find(names, goal) should give the position of the goal camp in camps, and rope(n) should add 1 + 2 + ... + n metres of rope. Run it and read the output: there are two clues. The camp is in the list, so is 'camp -1' right? And the RecursionError says rope never stops. Fix both bugs, then Nano walks spot steps to its camp.",
    learn:
      "A recursive function needs a base case that stops it. A search must only give up (return -1) AFTER the loop has checked every item, never in an else on the first miss.",
    ...camp(["base", "fern", "ridge", "mist", "peak"], "mist", ["S..F"], "E"),
    tests: [
      camp(["base", "creek", "ledge", "pine", "crag", "eagle"], "crag", ["S", ".", ".", ".", "F"], "S"),
      camp(["base", "moss", "scree", "summit"], "scree", ["F.S"], "W"),
    ],
    palette: ["F", "rep", "if", "fn"],
    par: 14,
    starter: `${ROPE_BAD}\n\n${FIND_BAD}\n\n${CAMP_MAIN}`,
    solution: `${ROPE_OK}\n\n${FIND_OK}\n\n${CAMP_MAIN}`,
    mustFail: [
      // fixes only the base case: find still gives up on the first miss
      `${ROPE_OK}\n\n${FIND_BAD}\n\n${CAMP_MAIN}`,
      // fixes only the search: rope still never stops
      `${ROPE_BAD}\n\n${FIND_OK}\n\n${CAMP_MAIN}`,
    ],
    hints: [
      "Two bugs, two clues. RecursionError means rope keeps calling itself forever: when should it stop? And 'camp -1' says find gave up, even though the camp is in the list.",
      "rope needs an if at the top for the smallest case, n == 0. In find, trace the loop by hand: what happens on the very first name if it is not the goal? (If rope still crashes after your fix, look at the number find gave it: rope(-1) never reaches 0.)",
      "Add  if n == 0:  return 0  as the first lines of rope. In find, delete the else and its return -1, so the return -1 after the loop is the only one.",
    ],
    ai: {
      title: "Security analysts hunt for flaws",
      body:
        "Security analysts look for weaknesses before attackers do. Many security holes start as ordinary bugs: a check that stops too early, or a loop that never ends and crashes a server. Analysts read logs, test edge cases and report problems so they get fixed.",
      question: "A login check stops looking at the list of banned users after the FIRST name that doesn't match. What could go wrong?",
      options: [
        "Nothing, it just runs faster",
        "Banned users further down the list could still log in",
        "The list would be sorted by mistake",
      ],
      answer: 1,
      why: "It is the same bug as find: giving up on the first miss means later names are never checked. In security, an unchecked case can be a way in.",
    },
  },
  {
    kind: "code",
    title: "Checkpoint Cliffs",
    tag: "Boss",
    python: true,
    py2: true,
    py2Tags: ["list", "param", "algo"],
    mission:
      "The summit climb! cliff is a grid of ledge heights, one list per row, and Nano needs ledges at least target high. Write first_ledge(row, target) to search one row and return the first column that is high enough, or -1. For every row, print  r c  or  r none. Nano climbs to the LAST checkpoint you found: c steps east, turn right, then r steps south.",
    learn:
      "Big programs are small ideas put together: a search function with its own local variables, a loop over the rows of a grid, and a variable that remembers the last good answer. The c inside first_ledge is local, so it never clashes with the c in your main loop.",
    ...cliffMap(
      [
        [1, 3, 6, 2, 7],
        [2, 2, 1, 4, 3],
        [4, 1, 5, 8, 2],
        [3, 6, 2, 1, 1],
      ],
      5,
    ),
    tests: [
      cliffMap(
        [
          [5, 1, 2],
          [1, 2, 3],
          [2, 4, 9],
          [0, 1, 1],
          [3, 3, 6],
        ],
        4,
      ),
      cliffMap(
        [
          [2, 8, 3, 9, 1, 1],
          [7, 2, 2, 2, 2, 2],
          [1, 1, 1, 1, 1, 9],
        ],
        7,
      ),
    ],
    palette: ["F", "R", "rep", "if", "fn"],
    par: 20,
    solution: `${LEDGE_FN}\n\n${BOSS_LOOP(KEEP_LAST)}\n\n${CLIMB}`,
    mustFail: [
      // the Debug bug again: gives up on the first low ledge
      `def first_ledge(row, target):\n    for c in range(len(row)):\n        if row[c] >= target:\n            return c\n        else:\n            return -1\n    return -1\n\n${BOSS_LOOP(KEEP_LAST)}\n\n${CLIMB}`,
      // > instead of >=: a ledge exactly target high is missed
      `${LEDGE_FN.replace(">=", ">")}\n\n${BOSS_LOOP(KEEP_LAST)}\n\n${CLIMB}`,
      // keeps the FIRST checkpoint instead of the last one
      `${LEDGE_FN}\n\nfound = False\n${BOSS_LOOP("        if not found:\n            last_r = r\n            last_c = c\n            found = True")}\n\n${CLIMB}`,
    ],
    hints: [
      "Start with first_ledge: loop over the columns of one row and return c as soon as row[c] >= target. Only after the loop ends, return -1.",
      "Main loop:  for r in range(len(cliff)):  c = first_ledge(cliff[r], target). If c == -1 print(r, \"none\"), else print(r, c) and remember last_r = r and last_c = c (start both at 0).",
      "After the loop, climb: for i in range(last_c): forward(), then right(), then for i in range(last_r): forward().",
    ],
    ai: {
      title: "Many ways into computing",
      body:
        "You've now worked like a programmer (predicting code), a data scientist (searching data), a tester (tracing every step) and a security analyst (hunting bugs). Real teams need all of these, plus designers, teachers and people who understand the users. Computing careers grow from many different strengths.",
      question: "Which of these computing jobs sounds most interesting to you right now?",
      options: ["Programmer: building new apps and games", "Data scientist: finding patterns in data", "Tester or security analyst: finding what's broken"],
      answer: -1,
      why: "There is no wrong answer. Many people try several of these roles during their careers, and the skills you practised on this island are useful in all of them.",
      whyEach: [
        "Programmers turn ideas into working code. Predicting and reading code, like in the Tutorial, is a big part of the job.",
        "Data scientists ask questions of data. Searching, sorting and looping over tables, like the cliff grid, are their everyday tools.",
        "Testers and security analysts think about what could go wrong. Finding the two bugs in Two Loose Ropes is exactly that kind of work.",
      ],
    },
  },
];
