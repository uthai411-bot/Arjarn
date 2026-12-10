// Island 19 "Graph Galaxy" (World 4, Grade 12): the map becomes data. Nano reads the grid, uses
// absolute compass directions, and plans routes with breadth-first search (BFS), the same idea
// behind sat-nav and game AI path-finding.
import type { LevelDef } from "../levels.ts";
import { grid } from "./trail.ts";

const FACE = "def face(d):\n    while facing() != d:\n        right()";
const CELL = "def cell(r, c):\n    return str(r) + \",\" + str(c)";
const DRIVE = "for leg in route:\n    face(leg[0])\n    for i in range(leg[1]):\n        forward()";
const FIND = (start: string) =>
  `for r in range(len(grid)):\n    for c in range(len(grid[r])):\n        if grid[r][c] == "S":\n${start}\n        if grid[r][c] == "F":\n            goal = cell(r, c)`;

/** BFS distance from S to F, with the queue / directions given (the Debug level swaps in buggy ones) */
const BFS = (pop: string, dirs: string) =>
  `dist = {}\nq = []\n${FIND("            q.append([r, c])\n            dist[cell(r, c)] = 0")}\nwhile len(q) > 0:\n    cur = q.${pop}\n    for d in ${dirs}:\n        nr = cur[0] + d[0]\n        nc = cur[1] + d[1]\n        if grid[nr][nc] != "#" and cell(nr, nc) not in dist:\n            dist[cell(nr, nc)] = dist[cell(cur[0], cur[1])] + 1\n            q.append([nr, nc])\nprint(dist[goal])`;
const DIRS4 = "[[0, 1], [1, 0], [0, -1], [-1, 0]]";

export const ISLAND_19: LevelDef[] = [
  {
    kind: "code",
    title: "The Map Is Data",
    tag: "Tutorial",
    python: true,
    py2: true,
    py2Tags: ["graph", "list"],
    mission:
      "Nano has downloaded the map! The variable grid is a list of rows (strings): '#' is water, '.' is road, 'S' is Nano and 'F' is the flag. Use nested loops to find the flag and print its row and column, like  print(r, c). Then drive there: the road goes east, then turns right.",
    learn: "A grid is a list of strings, so grid[r][c] is the character at row r, column c. Two nested loops visit every cell: that's how robots and games 'see' a map stored in memory.",
    ...grid(["#######", "#S....#", "#####.#", "#####.#", "#####F#", "#######"], "E", { gridVar: true, out: ["4 5"] }),
    tests: [
      grid(["########", "#S.....#", "######.#", "######F#", "########"], "E", { gridVar: true, out: ["3 6"] }),
      grid(["#####", "#S..#", "###.#", "###.#", "###.#", "###F#", "#####"], "E", { gridVar: true, out: ["5 3"] }),
    ],
    palette: ["F", "R", "rep", "while", "if"],
    conds: ["pathAhead", "atFlag"],
    par: 8,
    starter: "# find the flag in grid and print its row and column here\n\nwhile not at_flag():\n    if not path_ahead():\n        right()\n    forward()",
    solution:
      'for r in range(len(grid)):\n    for c in range(len(grid[r])):\n        if grid[r][c] == "F":\n            print(r, c)\n\nwhile not at_flag():\n    if not path_ahead():\n        right()\n    forward()',
    mustFail: [
      'for r in range(len(grid)):\n    for c in range(len(grid[r])):\n        if grid[r][c] == "F":\n            print(c, r)\n\nwhile not at_flag():\n    if not path_ahead():\n        right()\n    forward()',
    ],
    hints: [
      "len(grid) is the number of rows and len(grid[r]) is the number of characters in row r. Rows and columns both start at 0.",
      "Put  for c in range(len(grid[r])):  inside  for r in range(len(grid)): , then test  if grid[r][c] == \"F\":",
      "Inside the if, write  print(r, c)  (row first, then column). Keep the driving loop below it.",
    ],
    ai: {
      title: "Occupancy grids",
      body:
        "Robot vacuums and warehouse robots store their world as an occupancy grid: a 2D array where each cell is free, blocked or unknown. Self-driving cars use a 3D version built from lidar. Once the world is data, a program can reason about it before moving.",
      question: "In grid[r][c], what does r pick?",
      options: ["The column", "The row (which string in the list)", "The character code"],
      answer: 1,
      why: "grid is a list of rows, so the first index picks a row string and the second picks a character in it.",
    },
  },
  {
    kind: "code",
    title: "True North",
    tag: "Practice",
    python: true,
    py2: true,
    py2Tags: ["graph", "param", "list"],
    mission:
      "Mission control sends routes in COMPASS directions: route is a list like [[\"E\", 3], [\"S\", 2]]. Turning left or right is relative, but \"N\" is always north. facing() tells you which way Nano points now. Write face(d), which turns Nano until it faces d, then follow every leg of the route.",
    learn: "Relative moves (left, right) depend on where you are facing; absolute directions (N, E, S, W) don't. Converting between the two is a small function you will reuse for every path-finding level.",
    ...grid(["#########", "#S...#..#", "#.##.#.##", "#.##...F#", "#########"], "E", { vars: { route: [["E", 3], ["S", 2], ["E", 3]] } }),
    tests: [
      grid(["########", "#F.#...#", "##.#.#.#", "#...#..#", "#.#...S#", "########"], "N", {
        vars: { route: [["W", 3], ["N", 1], ["W", 1], ["N", 2], ["W", 1]] },
      }),
      grid(["#######", "#S#...#", "#.#.#.#", "#...#F#", "#######"], "S", { vars: { route: [["S", 2], ["E", 2], ["N", 2], ["E", 2], ["S", 2]] } }),
    ],
    palette: ["F", "R", "rep", "while", "fn"],
    par: 7,
    solution: `${FACE}\n\n${DRIVE}`,
    mustFail: [
      "for leg in route:\n    right()\n    for i in range(leg[1]):\n        forward()",
      "while not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        right()",
    ],
    hints: [
      "facing() returns \"N\", \"E\", \"S\" or \"W\". Four right turns bring Nano back where it started, so turning right until facing() == d always works.",
      "def face(d): while facing() != d: right()   Then loop  for leg in route:  where leg[0] is the direction and leg[1] the number of steps.",
      "for leg in route:  face(leg[0])  then  for i in range(leg[1]): forward()",
    ],
    ai: {
      title: "Frames of reference",
      body:
        "A drone's camera sees the world relative to itself, but its map uses north and east. Robotics software constantly converts between a robot frame and a world frame. Getting it wrong is a classic bug: the robot turns the right amount, the wrong way.",
      question: "Nano faces W and needs to face N. How many right() turns does face('N') make?",
      options: ["3", "2", "1"],
      answer: 2,
      why: "Turning right from W gives N straight away, so one turn is enough.",
    },
  },
  {
    kind: "code",
    title: "Shortest Hop",
    tag: "Twist",
    python: true,
    py2: true,
    py2Tags: ["graph", "dict", "algo"],
    mission:
      "Nano drives the scenic route it was given, but mission control wants to know the SHORTEST possible distance from S to F (in steps). The roads have loops, so you can't just count. Use breadth-first search: a queue of cells, and a dictionary dist of how far each cell is. Print dist of the flag, then drive the route.",
    learn: "BFS explores the map in rings: first every cell 1 step away, then 2, then 3. Because it uses a queue (first in, first out), the first time it reaches a cell is by a shortest route.",
    ...grid(["#########", "#S......#", "#.##.##.#", "#.......#", "#.##.##.#", "#......F#", "#########"], "E", {
      gridVar: true,
      out: ["10"],
      vars: { route: [["E", 3], ["S", 2], ["W", 3], ["S", 2], ["E", 6]] },
    }),
    tests: [
      grid(["#######", "#S#...#", "#.#.#.#", "#.....#", "###.#.#", "#F....#", "#######"], "S", {
        gridVar: true,
        out: ["8"],
        vars: { route: [["S", 2], ["E", 4], ["N", 2], ["W", 2], ["S", 4], ["W", 2]] },
      }),
      grid(["########", "#F.....#", "#.####.#", "#.#....#", "#.#.##.#", "#...##S#", "########"], "N", {
        gridVar: true,
        out: ["9"],
        vars: { route: [["N", 2], ["W", 3], ["S", 2], ["W", 2], ["N", 4]] },
      }),
    ],
    palette: ["F", "R", "rep", "while", "if", "fn"],
    par: 27,
    starter: `${FACE}\n\n${CELL}\n\n# BFS: work out the shortest distance from S to F and print it\n\n${DRIVE}`,
    solution: `${FACE}\n\n${CELL}\n\n${BFS("pop(0)", DIRS4)}\n\n${DRIVE}`,
    mustFail: [
      `${FACE}\n\ntotal = 0\nfor leg in route:\n    total = total + leg[1]\nprint(total)\n\n${DRIVE}`,
      `${FACE}\n\n${CELL}\n\n${FIND("            sr = r\n            sc = c")}\nprint(abs(int(goal.split(",")[0]) - sr) + abs(int(goal.split(",")[1]) - sc))\n\n${DRIVE}`,
    ],
    hints: [
      "Start with q = [[sr, sc]] and dist = {cell(sr, sc): 0}. While the queue isn't empty: cur = q.pop(0), then look at its 4 neighbours.",
      "For each neighbour [nr, nc] that isn't '#' and isn't in dist yet: dist[cell(nr, nc)] = dist[cell(cur[0], cur[1])] + 1, and append it to q.",
      "Directions: for d in [[0, 1], [1, 0], [0, -1], [-1, 0]]:  nr = cur[0] + d[0]  nc = cur[1] + d[1]. After the loop, print(dist[goal]) where goal = cell of 'F'.",
    ],
    ai: {
      title: "Search is everywhere",
      body:
        "BFS finds shortest paths when every step costs the same. Sat-navs use its weighted cousins (Dijkstra and A*), social networks use it for 'friends of friends', and game characters use it to chase you around walls.",
      question: "Why does BFS use a queue (pop(0)) and not a stack (pop())?",
      options: [
        "A queue is faster in Python",
        "A stack can't hold lists",
        "A queue visits cells in order of distance, so the first visit is by a shortest route",
      ],
      answer: 2,
      why: "First in, first out means all cells at distance 1 come out before any at distance 2, and so on. A stack dives deep first (that's DFS).",
    },
  },
  {
    kind: "code",
    title: "Stack Overflow Valley",
    tag: "Debug",
    python: true,
    py2: true,
    py2Tags: ["graph", "algo", "dict"],
    mission:
      "A teammate's BFS crashes with a KeyError on map 2. There are TWO bugs in the search: fix the crash and you'll find the search still prints a wrong distance on map 1. Make it print the true shortest distance on every map before Nano drives its route.",
    learn: "Debugging an algorithm: test it on maps where you know the answer, then trace it by hand. A KeyError on dist[goal] means the search never reached the goal.",
    ...grid(["#######", "#.....#", "#.#.#.#", "#S...F#", "#######"], "N", { gridVar: true, out: ["4"], vars: { route: [["E", 4]] } }),
    tests: [
      grid(["#######", "#...#F#", "#.#.#.#", "#.#...#", "#.###.#", "#...S.#", "#######"], "W", {
        gridVar: true,
        out: ["5"],
        vars: { route: [["W", 3], ["N", 4], ["E", 2], ["S", 2], ["E", 2], ["N", 2]] },
      }),
      grid(["########", "#S.....#", "#.#.##.#", "#......#", "#.##.#F#", "########"], "E", {
        gridVar: true,
        out: ["8"],
        vars: { route: [["S", 2], ["E", 5], ["S", 1]] },
      }),
    ],
    palette: ["F", "R", "rep", "while", "if", "fn"],
    par: 27,
    starter: `${FACE}\n\n${CELL}\n\n${BFS("pop()", "[[0, 1], [1, 0], [0, -1]]")}\n\n${DRIVE}`,
    solution: `${FACE}\n\n${CELL}\n\n${BFS("pop(0)", DIRS4)}\n\n${DRIVE}`,
    mustFail: [
      `${FACE}\n\n${CELL}\n\n${BFS("pop(0)", "[[0, 1], [1, 0], [0, -1]]")}\n\n${DRIVE}`,
      `${FACE}\n\n${CELL}\n\n${BFS("pop()", DIRS4)}\n\n${DRIVE}`,
    ],
    hints: [
      "Map 2's flag is NORTH of Nano. Can the search ever move up? Look at the list of directions.",
      "There are four neighbours: right [0, 1], down [1, 0], left [0, -1] and up [-1, 0]. Then check how cells leave the queue: pop() takes the newest one.",
      "Add [-1, 0] to the direction list, and change q.pop() to q.pop(0) so the oldest cell comes out first.",
    ],
    ai: {
      title: "Correct versus 'it ran'",
      body:
        "The buggy search still produced numbers, which is the dangerous kind of bug: plausible but wrong. Engineers guard against it with test cases whose answers are known, and by proving properties like 'BFS returns shortest distances'.",
      question: "With pop() instead of pop(0), what does the search become?",
      options: ["Depth-first search, which can find a longer route first", "Still BFS, just slower", "A* search"],
      answer: 0,
      why: "pop() takes the newest cell, so the search dives down one corridor as far as it can: depth-first. It reaches cells, but not always by the shortest route.",
    },
  },
  {
    kind: "code",
    title: "Graph Galaxy",
    tag: "Boss",
    python: true,
    py2: true,
    py2Tags: ["graph", "algo", "dict"],
    mission:
      "Final boss: no route this time! Plan it yourself. Run BFS from S and remember, for every cell, the direction you came in from. Then walk back from F to S to rebuild the shortest path, print its length, and drive it with face(), mining any rock in the way. A wall-follower will reach the flag, but not by the shortest path.",
    learn: "Storing a 'parent' (here, the arrival direction) for every cell turns BFS distances into an actual route. Rebuild it backwards from the goal, then reverse it: that's how real path planners output a plan.",
    ...grid(["#########", "#S..R...#", "#.##.##.#", "#.......#", "#.#.#.#.#", "#...#...#", "#######.#", "#######F#", "#########"], "E", { gridVar: true, out: ["12"] }),
    tests: [
      grid(["#########", "#S#.....#", "#.#.###.#", "#.R.#...#", "#.#.#.###", "#...R..F#", "#########"], "S", { gridVar: true, out: ["10"] }),
      grid(["#######", "#F...R#", "#.#.#.#", "#.#.#.#", "#...#.#", "###...#", "#R...S#", "#######"], "W", { gridVar: true, out: ["9"] }),
    ],
    palette: ["F", "R", "M", "rep", "while", "if", "fn"],
    conds: ["rockAhead", "atFlag"],
    par: 37,
    solution: `${FACE}\n\n${CELL}\n\nmoves = {"N": [-1, 0], "E": [0, 1], "S": [1, 0], "W": [0, -1]}\nprev = {}\nq = []\n${FIND("            q.append([r, c])\n            prev[cell(r, c)] = \"start\"").replace("goal = cell(r, c)", "goal = [r, c]")}\nwhile len(q) > 0:\n    cur = q.pop(0)\n    for d in moves:\n        nr = cur[0] + moves[d][0]\n        nc = cur[1] + moves[d][1]\n        if grid[nr][nc] != "#" and cell(nr, nc) not in prev:\n            prev[cell(nr, nc)] = d\n            q.append([nr, nc])\npath = []\nr = goal[0]\nc = goal[1]\nwhile prev[cell(r, c)] != "start":\n    d = prev[cell(r, c)]\n    path.insert(0, d)\n    r = r - moves[d][0]\n    c = c - moves[d][1]\nprint(len(path))\nfor d in path:\n    face(d)\n    if rock_ahead():\n        mine()\n    forward()`,
    mustFail: [
      "steps = 0\nwhile not at_flag():\n    if rock_ahead():\n        mine()\n    if path_right():\n        right()\n    elif not path_ahead():\n        left()\n        if not path_ahead():\n            left()\n    forward()\n    steps = steps + 1\nprint(steps)",
      "steps = 0\nwhile not at_flag():\n    if rock_ahead():\n        mine()\n    if path_left():\n        left()\n    elif not path_ahead():\n        right()\n        if not path_ahead():\n            right()\n    forward()\n    steps = steps + 1\nprint(steps)",
    ],
    hints: [
      "Reuse your BFS, but instead of dist store prev[cell] = the direction letter used to ENTER that cell (\"start\" for S). Loop  for d in moves:  where moves = {\"N\": [-1, 0], \"E\": [0, 1], \"S\": [1, 0], \"W\": [0, -1]}.",
      "To rebuild: start at the flag's [r, c]. While prev of that cell isn't \"start\": d = prev[cell(r, c)], path.insert(0, d), then step backwards: r = r - moves[d][0], c = c - moves[d][1].",
      "print(len(path)), then  for d in path: face(d), if rock_ahead(): mine(), forward().",
    ],
    ai: {
      title: "Planning, then acting",
      body:
        "Robots often split the job in two: a planner searches a map for a route (BFS, Dijkstra, A*), and a controller follows it while watching for surprises like rocks. Delivery robots, Mars rovers and game NPCs all work this way.",
      question: "Why does a right-hand wall-follower print a bigger number than BFS here?",
      options: [
        "It follows walls into dead ends and around loops instead of taking the shortest route",
        "It can't mine rocks",
        "BFS cheats by reading the grid",
      ],
      answer: 0,
      why: "Wall-following always reaches an exit on simple mazes, but it hugs walls, so it walks into dead ends and around the long side of loops. BFS considers every route and returns the shortest.",
    },
  },
];
