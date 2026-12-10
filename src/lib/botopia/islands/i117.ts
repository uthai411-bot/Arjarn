// Island 117 "Basecamp Bluff" (G12, island 4 of 12: Code Craft 3: Paths, Machines and Safety (exam year)).
// Topic: Review: functional style, adders, BFS and earlier data structures
// Strands: DBG, ALG, PRG. Theme: meadow. Full brief: docs/botopia-islands.json ("117").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a comprehension, a two's-complement conversion, a BFS visit order. Predict each.
//   2. Practice (py2, parsons): Shuffled BFS lines with a paired distractor (pop() vs popleft()).
//   3. Twist (py2, trace-table): Print the carry after each bit of 0110 1011 + 0011 0110.
//   4. Debug (py2, fix-bug): BFS marks cells visited when popped (duplicates in the queue) and a sorted() key uses the wrong field. Fix both.
//   5. Boss (py2, mini-project): Filter supply records with comprehensions, find the nearest supply tent with BFS, and Nano walks there.
import type { LevelDef } from "../levels.ts";
import { grid, trail } from "./trail.ts";

// Practice, Debug and Boss use collections.deque (the brief's pop() vs popleft() trap needs it), and only
// "uni" py2 levels can import it, so those three set py2Mode "uni". They use no decimals or "/". The Twist
// (adder) needs no import and keeps the normal G12 rules.

const FACE = "def face(d):\n    while facing() != d:\n        right()";
const FIND_SF =
  'for r in range(len(grid)):\n    for c in range(len(grid[r])):\n        if grid[r][c] == "S":\n            start = (r, c)\n        if grid[r][c] == "F":\n            goal = (r, c)';
const FIND_S = 'for r in range(len(grid)):\n    for c in range(len(grid[r])):\n        if grid[r][c] == "S":\n            start = (r, c)';
const DRIVE = "for leg in route:\n    face(leg[0])\n    for i in range(leg[1]):\n        forward()";
const DIRS = "[(0, 1), (1, 0), (0, -1), (-1, 0)]";

// ---------------------------------------------------------------- Practice: the BFS lines (parsons)
// The engine has no drag-the-lines mode for py2, so the Parsons puzzle is given as shuffled, commented
// lines (indents already right): the child orders them, removes the "# " and drops the trap line.
const BFS_LINES = (pop: string) =>
  `dist = {start: 0}\nq = deque([start])\nwhile q:\n    r, c = q.${pop}\n    for dr, dc in ${DIRS}:\n        nxt = (r + dr, c + dc)\n        if grid[nxt[0]][nxt[1]] != "#" and nxt not in dist:\n            dist[nxt] = dist[(r, c)] + 1\n            q.append(nxt)\nprint(dist[goal])`;
const SHUFFLED = [
  "            q.append(nxt)",
  "while q:",
  "    r, c = q.pop()",
  '        if grid[nxt[0]][nxt[1]] != "#" and nxt not in dist:',
  "dist = {start: 0}",
  `    for dr, dc in ${DIRS}:`,
  "            dist[nxt] = dist[(r, c)] + 1",
  "q = deque([start])",
  "    r, c = q.popleft()",
  "        nxt = (r + dr, c + dc)",
  "print(dist[goal])",
];
const PRACTICE = (bfs: string) => `from collections import deque\n\n${FACE}\n\n${FIND_SF}\n${bfs}\n\n${DRIVE}`;

// ---------------------------------------------------------------- Twist: ripple-carry adder trace
const ADDER = (sum: string, range: string) =>
  `carry = 0\ntotal = ""\nfor i in range(${range}):\n    s = ${sum}\n    carry = s // 2\n    total = str(s % 2) + total\n    print(s % 2, carry)\n    forward()\nprint(total)`;
const ADD_OK = ADDER("int(a[i]) + int(b[i]) + carry", "len(a) - 1, -1, -1");

// ---------------------------------------------------------------- Debug: two bugs
const SEARCH = (markOnPop: boolean) =>
  `def bfs(start):\n    dist = {start: 0}\n    seen = {start}\n    q = deque([start])\n    while q:\n        r, c = q.popleft()${markOnPop ? "\n        seen.add((r, c))" : ""}\n        for dr, dc in ${DIRS}:\n            nxt = (r + dr, c + dc)\n            if grid[nxt[0]][nxt[1]] != "#" and nxt not in seen:${markOnPop ? "" : "\n                seen.add(nxt)"}\n                dist[nxt] = dist[(r, c)] + 1\n                q.append(nxt)\n    return dist`;
const RANKING = (markOnPop: boolean, field: number) =>
  `from collections import deque\n\n${FACE}\n\n${SEARCH(markOnPop)}\n\n${FIND_S}\ndist = bfs(start)\nfound = [(p[0], dist[(p[1], p[2])]) for p in posts]\nranked = sorted(found, key=lambda p: p[${field}])\nfor p in ranked:\n    print(p[0], p[1])\n\n${DRIVE}`;

// ---------------------------------------------------------------- Boss: basecamp supplies
const tent = (name: string, r: number, c: number, item: string, qty: number) => ({ tent: name, r, c, item, qty });
const BOSS = (o: { filter?: string; pop?: string; key?: string } = {}) =>
  `from collections import deque\n\n${FACE}\n\nmoves = {"N": (-1, 0), "E": (0, 1), "S": (1, 0), "W": (0, -1)}\n${FIND_S}\nok = [s for s in supplies if ${o.filter ?? 's["item"] == need and s["qty"] > 0'}]\nprint(" ".join([s["tent"] for s in ok]))\ndist = {start: 0}\ncame = {}\nq = deque([start])\nwhile q:\n    cur = q.${o.pop ?? "popleft()"}\n    for d in moves:\n        nxt = (cur[0] + moves[d][0], cur[1] + moves[d][1])\n        if grid[nxt[0]][nxt[1]] != "#" and nxt not in dist:\n            dist[nxt] = dist[cur] + 1\n            came[nxt] = d\n            q.append(nxt)\nbest = min(ok, key=lambda s: ${o.key ?? 'dist[(s["r"], s["c"])]'})\nprint(best["tent"], dist[(best["r"], best["c"])])\ncur = (best["r"], best["c"])\npath = []\nwhile cur != start:\n    d = came[cur]\n    path.insert(0, d)\n    cur = (cur[0] - moves[d][0], cur[1] - moves[d][1])\nfor d in path:\n    face(d)\n    forward()`;

const PAL = ["F", "R", "rep", "while", "if", "fn"] as const;

export const ISLAND_117: LevelDef[] = [
  {
    kind: "predict",
    title: "Warm-Up Quiz",
    tag: "Tutorial",
    mission:
      "Welcome to Basecamp Bluff, the exam-year review camp! Before the climb, a three-part warm-up from earlier islands: a list comprehension, a two's-complement byte and a breadth-first search. Read the program and type exactly what it prints, one line per print.",
    learn: "Reading code without running it is an exam skill: trace each part on its own, write down every value, and only then combine them.",
    view: "py2",
    program:
      'packs = [w * 2 for w in [3, 8, 5, 10] if w > 4]\nprint(packs)\n\nv = 0\nfor b in "11111010":\n    v = v * 2 + int(b)\nif v >= 128:\n    v = v - 256\nprint(v)\n\ntrails = {"Camp": ["Lake", "Cliff"], "Cliff": ["Peak"], "Lake": ["Cave"], "Peak": [], "Cave": []}\nq = ["Camp"]\nseen = ["Camp"]\nwhile q:\n    x = q.pop(0)\n    for y in trails[x]:\n        if y not in seen:\n            seen.append(y)\n            q.append(y)\nprint(" ".join(seen))',
    ask: "output",
    heights: ["11111", "11111", "11111"],
    objects: [".....", "E...F", "....."],
    hints: [
      "Do one part at a time. The comprehension keeps only the weights above 4, and doubles each one it keeps, in the original order.",
      "The byte loop builds 250 from 11111010. A byte of 128 or more is negative in two's complement, so subtract 256. For BFS, q.pop(0) takes the OLDEST name, so all of Camp's neighbours come out before theirs.",
      "Line 1 is [16, 10, 20]. Line 2 is 250 - 256. For line 3, Camp's neighbours are Lake then Cliff; then Lake adds Cave, and Cliff adds Peak.",
    ],
    ai: {
      title: "Retrieval beats rereading",
      body:
        "Psychologists call it the testing effect: pulling an answer out of your own memory, as you just did, makes it stick far better than reading your notes again. Rereading feels easy, which fools you into thinking you know it.",
      question: "Which revision plan uses retrieval practice?",
      options: [
        "Highlight the textbook chapter a second time",
        "Close the notes, answer past-paper questions, then check what you missed",
        "Copy the notes out neatly",
      ],
      answer: 1,
      why: "Answering from memory and then checking is retrieval practice. It also shows you exactly which topics need more work.",
    },
  },
  {
    kind: "code",
    title: "Queue Up the Lines",
    tag: "Practice",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["graph", "algo", "module"],
    mission:
      "Base camp wants the SHORTEST distance from Nano to the flag before Nano walks the scenic route it was given. The lines of a BFS are in the starter, shuffled and turned into comments. Put them in order and remove the '# ' (the indents are already right). One line is a trap: there is a q.pop() and a q.popleft(), and only one belongs in a BFS.",
    learn: "BFS needs a first-in, first-out queue: deque.popleft() takes the OLDEST cell, so cells come out in order of distance. pop() takes the newest one and turns the search into a depth-first dive.",
    ...grid(["##########", "#S.....#.#", "#.##.#.#.#", "#....#...#", "#.####.#.#", "#......#F#", "##########"], "E", {
      gridVar: true,
      out: ["11"],
      vars: { route: [["S", 4], ["E", 5], ["N", 2], ["E", 2], ["S", 2]] },
    }),
    tests: [
      grid(["#########", "#F......#", "#.###.#.#", "#...#.#.#", "###.....#", "#S..#.###", "#########"], "N", {
        gridVar: true,
        out: ["8"],
        vars: { route: [["E", 2], ["N", 1], ["E", 2], ["N", 3], ["W", 4]] },
      }),
      grid(["########", "#S.#...#", "#..#.#.#", "#.....##", "##.#...#", "#....#F#", "########"], "E", {
        gridVar: true,
        out: ["9"],
        vars: { route: [["S", 2], ["E", 1], ["S", 2], ["E", 2], ["N", 1], ["E", 2], ["S", 1]] },
      }),
    ],
    palette: [...PAL],
    par: 24,
    starter: PRACTICE(
      "# The BFS lines below are shuffled. Put them in order and remove the '# ' at the start.\n# Trap: keep only ONE of the two  r, c = q.pop...  lines.\n" +
        SHUFFLED.map((l) => `# ${l}`).join("\n"),
    ),
    solution: PRACTICE(BFS_LINES("popleft()")),
    mustFail: [PRACTICE(BFS_LINES("pop()")), `from collections import deque\n\n${FACE}\n\ntotal = 0\nfor leg in route:\n    total = total + leg[1]\nprint(total)\n\n${DRIVE}`],
    hints: [
      "Set things up before the loop: the dist dictionary and the queue both start with just start. Everything else lives inside  while q:",
      "Inside the loop: take a cell out first, then look at its 4 neighbours, then the if, then the two lines that record and queue a new cell. print(dist[goal]) goes after the loop, with no indent.",
      "Order: dist = ..., q = ..., while q:, r, c = q.popleft(), for dr, dc ..., nxt = ..., if ..., dist[nxt] = ..., q.append(nxt), print(dist[goal]). Delete the q.pop() line.",
    ],
    ai: {
      title: "Spaced practice",
      body:
        "In 1885 Hermann Ebbinghaus measured how fast he forgot lists he had learned: most of it was gone within days. Reviewing again just before you would forget, at growing gaps, slows the forgetting a lot. Flashcard apps schedule reviews this way.",
      question: "You have 6 hours to revise graph search before an exam in two weeks. Which plan follows the spacing effect?",
      options: ["All 6 hours the night before", "Six 1-hour sessions spread over the two weeks", "3 hours today and 3 hours tomorrow, then nothing"],
      answer: 1,
      why: "Same total time, but spread out. Each gap lets you forget a little, and remembering it again makes the memory stronger.",
    },
  },
  {
    kind: "code",
    title: "Carry the Lamp",
    tag: "Twist",
    python: true,
    py2: true,
    py2Tags: ["algo", "string", "var"],
    mission:
      "Review the ripple-carry adder from Circuit Cellar! The texts a and b are two binary numbers, like \"01101011\" and \"00110110\". Add them bit by bit from the RIGHT end. For each bit, print the sum bit and the carry that goes on to the next bit, then Nano steps onto the next lamp. At the end print the whole answer. A carry out of the last bit falls off the end, just like in an 8-bit register.",
    learn: "A ripple-carry adder works on one column at a time: sum bit = (a + b + carry) % 2 and the new carry = (a + b + carry) // 2. The carry ripples from the right end to the left.",
    ...trail({ moves: "E8", vars: { a: "01101011", b: "00110110" }, out: ["1 0", "0 1", "0 1", "0 1", "0 1", "1 1", "0 1", "1 0", "10100001"] }),
    tests: [
      trail({ moves: "E6", vars: { a: "101101", b: "011011" }, out: ["0 1", "0 1", "0 1", "1 1", "0 1", "0 1", "001000"] }),
      trail({ moves: "E4", vars: { a: "0101", b: "0011" }, out: ["0 1", "0 1", "0 1", "1 0", "1000"] }),
    ],
    palette: [...PAL],
    par: 9,
    starter: 'carry = 0\ntotal = ""\n# for each bit, from the RIGHT end to the left:\n#     add the two bits and the carry, print the sum bit and the new carry,\n#     put the sum bit in front of total, then step forward\nprint(total)',
    solution: ADD_OK,
    mustFail: [ADDER("int(a[i]) + int(b[i])", "len(a) - 1, -1, -1"), ADDER("int(a[i]) + int(b[i]) + carry", "len(a)")],
    hints: [
      "The right-most bit is a[len(a) - 1]. range(len(a) - 1, -1, -1) counts the positions backwards, down to 0.",
      "Inside the loop: s = int(a[i]) + int(b[i]) + carry. The sum bit is s % 2 and the new carry is s // 2.",
      "Then  total = str(s % 2) + total, print(s % 2, carry), forward(). After the loop, print(total).",
    ],
    ai: {
      title: "Sleep saves your work",
      body:
        "While you sleep, especially in deep slow-wave sleep, the brain replays what you practised that day and strengthens it. Studies find that students who sleep after learning remember more than those who stay up the same number of hours.",
      question: "The night before an exam, what is the smartest move?",
      options: ["Stay up all night cramming", "A short calm review, then a full night's sleep", "Learn a brand-new topic at midnight"],
      answer: 1,
      why: "An all-nighter cuts the sleep that locks memories in and makes you slower and less accurate the next day. A short review plus sleep wins.",
    },
  },
  {
    kind: "code",
    title: "Patrol Ranking",
    tag: "Debug",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["graph", "lambda", "set"],
    mission:
      "The rangers' program should rank the lookout posts from nearest to farthest by walking distance (BFS), printing each name and distance, before Nano walks its patrol. It has TWO bugs. On the big meadow the queue fills up with copies of the same cells until it bursts. And even when it finishes, the ranking is in the wrong order. Fix both.",
    learn: "Mark a cell as seen when you PUT it in the queue, not when you take it out, or the same cell gets queued again and again. And a sort key must pick the field you really mean to sort by.",
    ...grid(["###########", "#S........#", "#.........#", "#...##....#", "#...##....#", "#.........#", "#........F#", "###########"], "E", {
      gridVar: true,
      out: ["Cedar 5", "Elm 6", "Birch 8", "Ash 13"],
      vars: { posts: [["Ash", 6, 9], ["Birch", 3, 7], ["Cedar", 1, 6], ["Elm", 6, 2]], route: [["E", 8], ["S", 5]] },
    }),
    tests: [
      grid(["##########", "#........#", "#.##.....#", "#.##..##.#", "#......#.#", "#S......F#", "##########"], "N", {
        gridVar: true,
        out: ["Oak 4", "Hazel 6", "Maple 7", "Fern 11"],
        vars: { posts: [["Fern", 1, 8], ["Hazel", 3, 5], ["Maple", 5, 8], ["Oak", 1, 1]], route: [["N", 4], ["E", 7], ["S", 4]] },
      }),
      grid(["#########", "#F......#", "#.......#", "#..#....#", "#..#....#", "#.......#", "#......S#", "#########"], "W", {
        gridVar: true,
        out: ["Willow 6", "Rowan 7", "Pine 11"],
        vars: { posts: [["Pine", 1, 1], ["Rowan", 4, 2], ["Willow", 1, 6]], route: [["N", 5], ["W", 6]] },
      }),
    ],
    palette: [...PAL],
    par: 30,
    starter: RANKING(true, 0),
    solution: RANKING(false, 1),
    mustFail: [RANKING(true, 1), RANKING(false, 0)],
    hints: [
      "Run it and read the error on the big meadow: a list got far too long. Which list keeps growing? Could the same cell be appended to q more than once?",
      "A cell only joins seen when it is popped, so its neighbours can add it again before then. Also look at found: each pair is (name, distance). Which index is the distance?",
      "Delete  seen.add((r, c))  under popleft and put  seen.add(nxt)  as the first line inside the if. Then sort with  key=lambda p: p[1].",
    ],
    ai: {
      title: "Mix it up",
      body:
        "Interleaving means mixing topics in one session, like this island mixes BFS, adders and sorting, instead of doing 30 questions of one type in a row. It feels harder, but studies show it improves exam results, because you practise choosing the right method.",
      question: "Why does interleaved practice help in an exam?",
      options: [
        "Exam questions come mixed, so you must first recognise which method each one needs",
        "It means you can revise less",
        "Topics are easier when mixed",
      ],
      answer: 0,
      why: "Blocked practice tells you the method in advance. Interleaving trains the step exams really test: spotting which tool fits the problem.",
    },
  },
  {
    kind: "code",
    title: "Basecamp Supplies",
    tag: "Boss",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["comp", "graph", "dict"],
    mission:
      "Final review! The basecamp needs one item, need. supplies lists every tent as a record: its name, row r, column c, item and qty. 1) Use a comprehension to keep only tents with the needed item AND qty above 0, and print their names in list order on one line. 2) Run BFS from Nano and print the name and walking distance of the nearest of those tents. 3) Rebuild the path and walk Nano there. Water gaps mean the tent that looks closest is often not the nearest on foot!",
    learn: "Real programs mix the tools you know: a comprehension to filter records, BFS with a 'came from' dictionary to measure and rebuild shortest paths, and min() with a key to choose the best one.",
    ...grid(["###########", "#S..#f....#", "#.#.#.###.#", "#f#f..#...#", "#.#####.#.#", "#..F....#.#", "###.###.#.#", "#.....#..f#", "###########"], "E", {
      gridVar: true,
      out: ["Bluff Ridge Meadow", "Meadow 6"],
      vars: {
        need: "water",
        supplies: [tent("Oak", 3, 1, "water", 0), tent("Bluff", 1, 5, "water", 2), tent("Pine", 3, 3, "rope", 6), tent("Ridge", 7, 9, "water", 5), tent("Meadow", 5, 3, "water", 3)],
      },
    }),
    tests: [
      grid(["##########", "#...f#..S#", "#f##.#.#.#", "#.#..#f#.#", "#.#.##.#.#", "#..F#.f..#", "###...####", "##########"], "W", {
        gridVar: true,
        out: ["Ivy Jay Heron", "Heron 11"],
        vars: {
          need: "rope",
          supplies: [tent("Ivy", 1, 4, "rope", 5), tent("Fox", 3, 6, "rope", 0), tent("Jay", 2, 1, "rope", 1), tent("Glen", 5, 6, "food", 4), tent("Heron", 5, 3, "rope", 2)],
        },
      }),
      grid(["#########", "#...f...#", "#.#####.#", "#.f.#f..#", "###.#.###", "#S..#F..#", "#.###.#.#", "#..f....#", "#########"], "N", {
        gridVar: true,
        out: ["Owl Nook Moss", "Moss 8"],
        vars: {
          need: "food",
          supplies: [tent("Owl", 1, 4, "food", 3), tent("Kite", 7, 3, "food", 0), tent("Nook", 3, 5, "food", 2), tent("Lynx", 3, 2, "water", 7), tent("Moss", 5, 5, "food", 4)],
        },
      }),
    ],
    palette: [...PAL],
    par: 33,
    starter:
      'from collections import deque\n\ndef face(d):\n    while facing() != d:\n        right()\n\nmoves = {"N": (-1, 0), "E": (0, 1), "S": (1, 0), "W": (0, -1)}\n' +
      `${FIND_S}\n\n# 1) filter supplies with a comprehension and print the names\n# 2) BFS from start: dist and came (the direction you arrived by)\n# 3) pick the nearest good tent, print it, rebuild the path and walk it`,
    solution: BOSS(),
    mustFail: [
      BOSS({ key: 'abs(s["r"] - start[0]) + abs(s["c"] - start[1])' }),
      BOSS({ filter: 's["item"] == need' }),
      BOSS({ pop: "pop()" }),
    ],
    hints: [
      "Step 1: one comprehension with TWO tests joined by and: the right item, and some left. A tent with qty 0 is no use. Join the names with \" \" to print them on one line.",
      "Step 2: BFS with a deque. For each new cell store dist[nxt] = dist[cur] + 1 AND came[nxt] = d, the direction letter you moved in. Step 3: best = min(ok, key=lambda s: dist[(s[\"r\"], s[\"c\"])]).",
      "Rebuild: cur = (best[\"r\"], best[\"c\"]); while cur != start: d = came[cur], path.insert(0, d), then step back with cur = (cur[0] - moves[d][0], cur[1] - moves[d][1]). Finally for d in path: face(d), forward().",
    ],
    ai: {
      title: "AI as a study partner",
      body:
        "A chatbot can quiz you, explain a topic a new way, or check your reasoning. But if it writes your answers, you skip the retrieval practice that builds memory, and chatbots can state wrong facts confidently. In the exam hall, only what is in your head counts.",
      question: "Which use of an AI chatbot helps you most before an exam?",
      options: [
        "Ask it to write model answers and read them",
        "Ask it to quiz you on BFS, answer on your own, then check its feedback against your notes",
        "Ask it to predict the exam questions",
      ],
      answer: 1,
      why: "You do the remembering, the AI just asks and gives feedback. Checking against your notes protects you from its mistakes.",
    },
  },
];
