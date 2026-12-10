// Island 121 "Encore Estuary" (G12, island 8 of 12: Code Craft 3: Paths, Machines and Safety (exam year)).
// Topic: Breather island: no new idea. Team builds, remixes and a creative showcase
// Strands: PRG, DES, IMP. Theme: harbor. Full brief: docs/botopia-islands.json ("121").
//   1. Tutorial (team, mini-project): Two robots carry parts across tidal stones; one waits while the other crosses.
//   2. Practice (py2, refactor-to-par): Tidy the G9 Milestone Mesa booking code with comprehensions and classes within a line budget (parRequired).
//   3. Twist (py2, write-program): Extend a family-hub level with BFS so Nano finds the treasure; keep the credit line.
//   4. Debug (py2, fix-bug): One off-by-one in a festival scoreboard.
//   5. Boss (py2, mini-project): Any program that wins the estuary map; stars for a class, a comprehension and BFS.
// Adaptations:
// - Tutorial: Team Island levels are their own screen, so this is a swarm level (two robots, ONE typed
//   program). Swarm robots do not block each other, so the waiting is made real with a part (gear) in
//   the side bay that only Nano's map has: the program must send the robot with the bay on its LEFT in
//   there (Nano), while the other robot (Bolt) walks straight on. The timing is chosen so that, in the
//   replay, Nano is inside the bay exactly while Bolt crosses that stone.
// - Twist: the credit line is a print, so "keep the credit line" is checked by the expected output.
// - Boss: the parts are real gears on each map (and also given as the parts list), so a planner that
//   heads straight for the flag loses; the gears must be collected.
// - Boss: the open checker cannot count classes or comprehensions, so the showcase asks for a def and a
//   while loop (any planner or explorer qualifies), and the par star goes to a tidy planner that uses a
//   class, a comprehension and BFS (the reference solution).
import type { LevelDef } from "../levels.ts";
import { grid, trails } from "./trail.ts";

// ---------------------------------------------------------------- 1. Tutorial: the tidal stones
const STONES_H = ["11.........11", "1111111111111", "11.....1...11", "11.........11"];

// ---------------------------------------------------------------- 2. Practice: the bike desk from Milestone Mesa
const DESK_OLD = [
  "# Bike desk from Milestone Mesa (Grade 9). It works, but it is long.",
  "def fee(ride):",
  "    late = ride[2] - limit",
  "    if late > 0:",
  "        return late * 10",
  "    return 0",
  "",
  "total = 0",
  "for ride in rides:",
  "    total = total + fee(ride)",
  "print(total)",
  "days = {}",
  "for ride in rides:",
  "    name = ride[0]",
  "    if name in days:",
  "        days[name] = days[name] + ride[2]",
  "    else:",
  "        days[name] = ride[2]",
  "names = []",
  "for name in days:",
  "    names.append(name)",
  "names.sort()",
  "parts = []",
  "for name in names:",
  '    parts.append(name + ":" + str(days[name]))',
  'print(" ".join(parts))',
  "while not at_flag():",
  "    forward()",
].join("\n");
const DESK_NEW = (fee: string) =>
  [
    "class Ride:",
    "    def __init__(self, row):",
    "        self.name, self.bike, self.days = row",
    "",
    "    def fee(self):",
    `        return ${fee}`,
    "",
    "trips = [Ride(row) for row in rides]",
    "print(sum(t.fee() for t in trips))",
    "names = sorted({t.name for t in trips})",
    'totals = [f"{n}:{sum(t.days for t in trips if t.name == n)}" for n in names]',
    'print(" ".join(totals))',
    "while not at_flag():",
    "    forward()",
  ].join("\n");
const FEE_OK = "max(0, self.days - limit) * 10";
const FEE_BUG = "(self.days - limit) * 10";

// ---------------------------------------------------------------- 3. Twist: Pip's Hidden Cove
const CREDIT = 'print("Remix of Hidden Cove by Pip")';
const PIP_TOP = [
  '# "Hidden Cove" by Pip, shared on the family hub.',
  "def face(d):",
  "    while facing() != d:",
  "        right()",
  "",
  "def find(ch):",
  "    for r in range(len(grid)):",
  "        for c in range(len(grid[r])):",
  "            if grid[r][c] == ch:",
  "                return (r, c)",
].join("\n");
const PIP_DRIVE = "print(len(path))\nfor d in path:\n    face(d)\n    forward()";
const PIP_ROUTE = 'path = ["E", "E", "S", "S", "E", "E", "S", "S", "E", "E"]';
const BFS = (pop: string) =>
  [
    "def bfs(start, goal):",
    '    moves = {"N": (-1, 0), "E": (0, 1), "S": (1, 0), "W": (0, -1)}',
    "    came = {start: None}",
    "    queue = [start]",
    "    while queue:",
    `        cur = queue.${pop}`,
    "        for d in moves:",
    "            nxt = (cur[0] + moves[d][0], cur[1] + moves[d][1])",
    '            if grid[nxt[0]][nxt[1]] != "#" and nxt not in came:',
    "                came[nxt] = (cur, d)",
    "                queue.append(nxt)",
    "    path = []",
    "    while came[goal] is not None:",
    "        goal, d = came[goal]",
    "        path.insert(0, d)",
    "    return path",
  ].join("\n");
const REMIX = (credit: string, pop: string) =>
  `${PIP_TOP}\n\n${BFS(pop)}\n\n${credit}path = bfs(find("S"), find("F"))\n${PIP_DRIVE}`;

// ---------------------------------------------------------------- 4. Debug: the festival scoreboard
const BOARD = (loop: string) =>
  [
    "totals = {}",
    `for i in ${loop}:`,
    "    team, points = rounds[i]",
    "    totals[team] = totals.get(team, 0) + points",
    "board = sorted(totals, key=lambda t: (-totals[t], t))",
    "for place in range(len(board)):",
    "    print(place + 1, board[place], totals[board[place]])",
    "for i in range(dock[board[0]]):",
    "    forward()",
  ].join("\n");

// ---------------------------------------------------------------- 5. Boss: the estuary showcase
const SHOW = [
  "class Planner:",
  "    def __init__(self, rows):",
  "        self.rows = rows",
  "",
  "    def route(self, start, goal):",
  '        moves = {"N": (-1, 0), "E": (0, 1), "S": (1, 0), "W": (0, -1)}',
  "        came = {start: None}",
  "        queue = [start]",
  "        while queue:",
  "            cur = queue.pop(0)",
  "            for d, (dr, dc) in moves.items():",
  "                nxt = (cur[0] + dr, cur[1] + dc)",
  '                if self.rows[nxt[0]][nxt[1]] != "#" and nxt not in came:',
  "                    came[nxt] = (cur, d)",
  "                    queue.append(nxt)",
  "        path = []",
  "        while came[goal] is not None:",
  "            goal, d = came[goal]",
  "            path.insert(0, d)",
  "        return path",
  "",
  "def face(d):",
  "    while facing() != d:",
  "        right()",
  "",
  "here = [(r, c) for r in range(len(grid)) for c in range(len(grid[r])) if grid[r][c] == \"S\"][0]",
  "flag = [(r, c) for r in range(len(grid)) for c in range(len(grid[r])) if grid[r][c] == \"F\"][0]",
  "plan = Planner(grid)",
  "for stop in [tuple(p) for p in parts] + [flag]:",
  "    for d in plan.route(here, stop):",
  "        face(d)",
  "        forward()",
  "    here = stop",
].join("\n");

export const ISLAND_121: LevelDef[] = [
  // ------------------------------------------------------------ 1. Tutorial: two robots, one causeway
  {
    kind: "code",
    title: "Tidal Stones",
    tag: "Tutorial",
    theme: "harbor",
    python: true,
    swarm: true,
    mission:
      "Welcome to Encore Estuary, a breather before your exams! Nano and Bolt carry parts across a causeway of tidal stones that is only one robot wide, and both robots run the SAME program. Nano must step into the side bay (it has a spare part to pick up) and wait there while Bolt crosses, then carry on.",
    learn: "Teamwork in code: one shared program can give two robots different jobs, because each robot reads its own sensors. Here the robot with the bay on its left steps aside and waits.",
    heights: STONES_H,
    objects: ["f...........f", ".F........W..", ".......G.....", "P............"],
    tests: [{ heights: STONES_H, objects: ["f...........f", "..E........F.", ".............", "P............"] }],
    palette: ["F", "L", "R", "while", "if"],
    conds: ["pathAhead", "pathLeft", "pathRight", "atFlag"],
    par: 9,
    starter: "while not at_flag():\n    forward()",
    solution: "while not at_flag():\n    if path_left():\n        left()\n        forward()\n        right()\n        right()\n        forward()\n        left()\n    forward()",
    mustFail: [
      "while not at_flag():\n    forward()",
      "while not at_flag():\n    if path_right():\n        right()\n        forward()\n        left()\n        left()\n        forward()\n        right()\n    forward()",
    ],
    hints: [
      "Watch the replay: both robots walk at the same time. Only Nano passes the bay on its LEFT side; for Bolt the bay is on its right.",
      "Inside the while loop, before forward(), add  if path_left():  and put the 'visit the bay and come back' moves inside it.",
      "Inside the if: left(), forward() (into the bay), right(), right() (turn round while Bolt passes), forward(), left(). Then the loop's forward() carries on.",
    ],
    ai: {
      title: "Pauses are part of the plan",
      body:
        "Nano's wait in the bay was not wasted time: it let both robots finish. Study works the same way. Short planned breaks help you keep your attention. One popular routine, the Pomodoro method, is 25 minutes of focus, then a 5 minute break away from the screen.",
      question: "You have been revising for two hours without a break and keep reading the same line. What is the smartest next step?",
      options: [
        "Push on for another two hours so you don't fall behind",
        "Take a short break: stand up, drink water, move, then come back",
        "Switch to scrolling videos as a 'break' for an hour",
      ],
      answer: 1,
      why: "When focus drops, a short real break (moving, water, no screen) usually helps you learn more in the next session than pushing on tired. A long scroll often turns into a lost evening.",
    },
  },
  // ------------------------------------------------------------ 2. Practice: refactor the Grade 9 bike desk
  {
    kind: "code",
    title: "Bike Desk, Tidied",
    tag: "Practice",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["class", "comp", "dict"],
    parRequired: true,
    mission:
      "Remember the bike desk from Milestone Mesa in Grade 9? Its code still works, but it is 26 lines long. Rewrite it with a class and comprehensions so it fits in Nano's backpack of 12 lines. It must print exactly the same two lines: the total late fee, then each rider's total days in A to Z order.",
    learn: "Refactoring means changing how code is written without changing what it does. A small class keeps each ride's data and rules together, and comprehensions replace build-a-list loops.",
    ...trails(
      {
        moves: "E5",
        vars: { limit: 3, rides: [["Mali", "B1", 4], ["Tom", "B2", 2], ["Mali", "B3", 5], ["Ploy", "B1", 3], ["Tom", "B4", 1]] },
        out: ["30", "Mali:9 Ploy:3 Tom:3"],
      },
      {
        moves: "E6",
        vars: { limit: 4, rides: [["Ann", "B2", 6], ["Ben", "B1", 4], ["Ann", "B5", 1], ["Chai", "B3", 7], ["Ben", "B2", 5], ["Chai", "B1", 2]] },
        out: ["60", "Ann:7 Ben:9 Chai:9"],
      },
      {
        moves: "E4",
        vars: { limit: 2, rides: [["Zoe", "B7", 2], ["Ice", "B8", 5], ["Zoe", "B9", 3], ["Ice", "B7", 1]] },
        out: ["40", "Ice:6 Zoe:5"],
      },
    ),
    palette: ["F", "rep", "while", "if", "fn"],
    conds: ["atFlag"],
    par: 12,
    starter: DESK_OLD,
    solution: DESK_NEW(FEE_OK),
    mustFail: [DESK_OLD, DESK_NEW(FEE_BUG)],
    hints: [
      "Start with the data: a class Ride whose __init__ unpacks one row into self.name, self.bike and self.days, and a fee() method.",
      "fee() is one line: max(0, self.days - limit) * 10, so early returns cost 0, not a negative fee. Then trips = [Ride(row) for row in rides].",
      "print(sum(t.fee() for t in trips)). For the second line: names = sorted({t.name for t in trips}), then build \"name:days\" texts with a comprehension and print(\" \".join(...)).",
    ],
    ai: {
      title: "Little and often beats cramming",
      body:
        "You just came back to Grade 9 code and understood it again. Memory works like that: in 1885 Hermann Ebbinghaus showed we forget quickly, but each time we revisit something the memory lasts longer. This is called spaced practice.",
      question: "Your exam is in three weeks. Which plan uses spaced practice?",
      options: [
        "Read everything once, the night before the exam",
        "Short sessions on each topic, coming back to it every few days and testing yourself",
        "Highlight the whole textbook in one weekend",
      ],
      answer: 1,
      why: "Coming back to a topic several times, and quizzing yourself each time, builds memories that last. One long cram feels productive but fades fast.",
    },
  },
  // ------------------------------------------------------------ 3. Twist: remix a family-hub level with BFS
  {
    kind: "code",
    title: "Pip's Hidden Cove",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["graph", "algo", "dict"],
    mission:
      "Your cousin Pip shared the level Hidden Cove on the family hub. Pip's program hard-codes the route, so it only works on Pip's own map. Remix it: write bfs(start, goal) so Nano finds the shortest way to the treasure flag on every cove. Keep Pip's credit line printed first, then the route length.",
    learn: "A good remix builds on someone else's work, improves it and keeps the credit. BFS with a 'came from' dictionary turns any map into a shortest route.",
    ...grid(["#########", "#S..#...#", "#.#.#.#.#", "#.#...#.#", "#.###.#.#", "#...#..F#", "#########"], "S", {
      gridVar: true,
      out: ["Remix of Hidden Cove by Pip", "10"],
    }),
    tests: [
      grid(["##########", "#........#", "#.######.#", "#.#S...#.#", "#.#.##.#.#", "#...#F...#", "##########"], "E", {
        gridVar: true,
        out: ["Remix of Hidden Cove by Pip", "6"],
      }),
      grid(["########", "#F.....#", "#.###..#", "#...#..#", "#.#.#..#", "#.#...S#", "########"], "N", {
        gridVar: true,
        out: ["Remix of Hidden Cove by Pip", "9"],
      }),
    ],
    palette: ["F", "L", "R", "rep", "while", "if", "fn"],
    conds: ["pathAhead", "atFlag"],
    par: 30,
    starter: `${PIP_TOP}\n\n${CREDIT}\n# Pip's route only fits Pip's map. Write bfs(start, goal) and use it here instead:\n${PIP_ROUTE}\n${PIP_DRIVE}`,
    solution: REMIX(`${CREDIT}\n`, "pop(0)"),
    mustFail: [`${PIP_TOP}\n\n${CREDIT}\n${PIP_ROUTE}\n${PIP_DRIVE}`, REMIX("", "pop(0)"), REMIX(`${CREDIT}\n`, "pop()")],
    hints: [
      "Keep Pip's helpers and the credit print. You only replace the hard-coded path with  path = bfs(find(\"S\"), find(\"F\")).",
      "In bfs: came = {start: None} and queue = [start]. While the queue has cells, take the OLDEST one with queue.pop(0), and for each of the 4 moves store came[nxt] = (cur, d) for every new road cell.",
      "To rebuild the route, walk back from the goal:  while came[goal] is not None: goal, d = came[goal]  and  path.insert(0, d). Then return path.",
    ],
    ai: {
      title: "Asking for help is a skill",
      body:
        "You built on Pip's code instead of starting alone, and said so. Asking for help works the same way: teachers, friends and family are a normal part of a hard year. In Thailand you can also call the free 1323 mental health hotline any time.",
      question: "You have felt stressed and low for weeks before your exams. What is a good first step?",
      options: [
        "Keep it to yourself so nobody worries",
        "Tell someone you trust, like a parent, teacher or school counsellor",
        "Only ask a chatbot, because it is always awake",
      ],
      answer: 1,
      why: "Talking to a trusted person is the strongest first step: they know you and can really help. An AI chatbot can give tips, but it is not a replacement for people who care about you or for trained helpers.",
    },
  },
  // ------------------------------------------------------------ 4. Debug: one off-by-one on the scoreboard
  {
    kind: "code",
    title: "Festival Scoreboard",
    tag: "Debug",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["dict", "list", "algo"],
    mission:
      "It's the estuary boat festival! The scoreboard adds up every round, prints the ranking and sends Nano to the winner's dock. But the board shows the wrong winner, and Nano stops at the wrong dock. There is exactly one off-by-one bug. Find it and fix it.",
    learn: "Off-by-one bugs happen at the edges: the first or last item of a list. range(len(xs)) already visits every index from 0 to len(xs) - 1.",
    ...trails(
      {
        moves: "E5",
        branches: [{ at: 1, moves: "N1" }, { at: 3, moves: "N1" }],
        vars: { rounds: [["Crabs", 4], ["Gulls", 3], ["Otters", 2], ["Gulls", 2], ["Otters", 6]], dock: { Crabs: 1, Gulls: 3, Otters: 5 } },
        out: ["1 Otters 8", "2 Gulls 5", "3 Crabs 4"],
      },
      {
        moves: "E3",
        branches: [{ at: 1, moves: "S1" }],
        vars: { rounds: [["Rays", 5], ["Eels", 3], ["Rays", 1], ["Eels", 4]], dock: { Eels: 3, Rays: 1 } },
        out: ["1 Eels 7", "2 Rays 6"],
      },
      {
        moves: "E4",
        branches: [{ at: 2, moves: "N1" }],
        vars: { rounds: [["Kites", 3], ["Terns", 6], ["Kites", 2], ["Pikes", 4], ["Kites", 3], ["Pikes", 1]], dock: { Kites: 4, Terns: 2, Pikes: 6 } },
        out: ["1 Kites 8", "2 Terns 6", "3 Pikes 5"],
      },
    ),
    palette: ["F", "rep", "fn"],
    par: 9,
    starter: BOARD("range(len(rounds) - 1)"),
    solution: BOARD("range(len(rounds))"),
    mustFail: [BOARD("range(len(rounds) - 1)"), BOARD("range(1, len(rounds))")],
    hints: [
      "Add up map 1 by hand: who should win? Then look at which rounds the first for loop really visits.",
      "rounds has 5 items, with indexes 0 to 4. range(len(rounds) - 1) gives only 0 to 3, so the last round is never counted.",
      "Change line 2 to  for i in range(len(rounds)):  and every round counts.",
    ],
    ai: {
      title: "Tired brains make edge mistakes",
      body:
        "Off-by-one bugs are easy to miss when you are tired. Sleep is when your brain stores what you learned that day. Sleep experts recommend 8 to 10 hours a night for teenagers, and phones in bed push sleep later.",
      question: "It's 1 a.m. the night before a test and you're still revising. What helps your score most?",
      options: [
        "Stay up until 4 a.m. to cover one more chapter",
        "Stop, put the phone away and sleep, then do a quick review in the morning",
        "Drink an energy drink and keep going",
      ],
      answer: 1,
      why: "Sleep helps you remember and think clearly in the test. A few extra hours of tired revising usually cost more than they add.",
    },
  },
  // ------------------------------------------------------------ 5. Boss: the encore showcase
  {
    kind: "code",
    title: "Encore Showcase",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["class", "comp", "graph", "algo"],
    mission:
      "Showcase time! Nano must collect every festival part (gear) and finish on the stage flag. You get the map as grid and the parts as a list of [row, column]. Any program that wins is fine, as long as it has your own def and a while loop. Best of all: a Planner class, a comprehension and BFS.",
    learn: "A showcase brings your favourite tools together: a class to organise the planner, comprehensions for the data, and BFS for each leg of the trip.",
    ...grid(["###########", "#S..#..G..#", "#.#.#.###.#", "#.#G..#...#", "#.###.#.#.#", "#...#...#F#", "###########"], "E", {
      gridVar: true,
      vars: { parts: [[3, 3], [1, 7]] },
    }),
    tests: [
      grid(["##########", "#F.G...#.#", "#.#.#.##.#", "#.#.#G...#", "#...#.##.#", "###...#S.#", "##########"], "N", {
        gridVar: true,
        vars: { parts: [[3, 5], [1, 3]] },
      }),
      grid(["#########", "#...#G..#", "#.#...#.#", "#S#.#.#.#", "#.#.#...#", "#.G.#.#F#", "#########"], "N", {
        gridVar: true,
        vars: { parts: [[5, 2], [1, 5]] },
      }),
    ],
    palette: ["F", "L", "R", "rep", "while", "if", "fn"],
    conds: ["pathAhead", "atFlag"],
    check: { reach: true, uses: ["def", "while"] },
    par: 30,
    solution: SHOW,
    mustFail: [
      "def step():\n    if not path_ahead():\n        right()\n    forward()\n\nwhile not at_flag():\n    step()",
      SHOW.replace("for stop in [tuple(p) for p in parts] + [flag]:", "for stop in [flag]:"),
    ],
    hints: [
      "Plan in legs: from where Nano is to the first part, then to the next part, then to the flag. BFS works for every leg.",
      "Put BFS in a class: class Planner with route(self, start, goal) that returns a list of directions. Find S and F with a comprehension over the grid.",
      "for stop in [tuple(p) for p in parts] + [flag]: drive plan.route(here, stop) with face(d) and forward(), then set here = stop.",
    ],
    ai: {
      title: "Your exam-year routine",
      body:
        "Apps and video feeds are designed to keep you watching, and recommendation AI learns what keeps you scrolling. A routine you choose yourself, with sleep, movement, friends and focused study, protects your time and your mood.",
      question: "Which change would help YOUR exam year most?",
      options: [
        "A fixed bedtime with the phone charging outside the bedroom",
        "A short daily walk or sport with a friend",
        "A weekly check-in with a parent or teacher about how things are going",
      ],
      answer: -1,
      why: "There is no single right answer: the best routine is one you can keep. Small habits for sleep, movement and talking to people all protect your wellbeing.",
      whyEach: [
        "Great for sleep: no late-night scrolling, and you wake up fresher for the next day of study.",
        "Exercise lifts your mood and helps your focus, and doing it with a friend makes it easier to keep going.",
        "Talking regularly means problems get spotted early, and you don't have to carry the stress alone.",
      ],
    },
  },
];
