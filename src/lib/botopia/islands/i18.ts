// Island 18 "Recursion Ridge" (World 4, Grade 11): functions that call themselves. Recursion on
// lists and trees, memoisation (remembering answers in a dictionary), and depth-first search with
// backtracking, where Nano physically explores a maze and walks back out of dead ends.
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

// a tree node is {"value": number, "kids": [more nodes]}
type Node = { value: number; kids: Node[] };
const leaf = (value: number): Node => ({ value, kids: [] });
const node = (value: number, ...kids: Node[]): Node => ({ value, kids });

const DFS =
  "def explore():\n    if at_flag():\n        return True\n    left()\n    for i in range(3):\n        if path_ahead():\n            forward()\n            if explore():\n                return True\n            forward()\n            left()\n        else:\n            right()\n    return False\n\nexplore()";

export const ISLAND_18: LevelDef[] = [
  {
    kind: "code",
    title: "The Recursive Spiral",
    tag: "Tutorial",
    python: true,
    py2: true,
    py2Tags: ["recursion", "param", "list"],
    mission:
      "Welcome to Recursion Ridge, where functions call THEMSELVES. walk(legs) already drives a spiral: it walks the first leg, turns right, then calls walk on the rest of the list. Finish total(legs) the same way, so it prints the length of the whole road. sum( ) is switched off!",
    learn:
      "A recursive function has a base case (an easy answer that stops it, like an empty list) and a recursive case that makes the problem smaller: the total of a list is the first item plus the total of the rest, xs[0] + total(xs[1:]).",
    ...trails(
      { moves: "E5 S4 W4 N2 E2", vars: { legs: [5, 4, 4, 2, 2] }, out: ["17"] },
      { moves: "S4 W3 N3 E1", vars: { legs: [4, 3, 3, 1] }, out: ["11"] },
      { moves: "E6 S4 W4 N2 E2", vars: { legs: [6, 4, 4, 2, 2] }, out: ["18"] },
    ),
    palette: ["F", "R", "rep", "if", "fn"],
    par: 13,
    py2Ban: ["sum"],
    starter:
      "def total(xs):\n    if len(xs) == 0:\n        return 0\n    return xs[0]  # the first item + the total of the rest\n\ndef walk(xs):\n    if len(xs) == 0:\n        return\n    for i in range(xs[0]):\n        forward()\n    right()\n    walk(xs[1:])\n\nwalk(legs)\nprint(total(legs))",
    solution:
      "def total(xs):\n    if len(xs) == 0:\n        return 0\n    return xs[0] + total(xs[1:])\n\ndef walk(xs):\n    if len(xs) == 0:\n        return\n    for i in range(xs[0]):\n        forward()\n    right()\n    walk(xs[1:])\n\nwalk(legs)\nprint(total(legs))",
    mustFail: [
      "def walk(xs):\n    if len(xs) == 0:\n        return\n    for i in range(xs[0]):\n        forward()\n    right()\n    walk(xs[1:])\n\nwalk(legs)\nprint(legs[0] + legs[-1])",
    ],
    hints: [
      "Look at how walk works: do the first leg, then let walk(xs[1:]) handle all the other legs. xs[1:] is the list without its first item.",
      "total(xs) is the first item plus the total of everything after it. The base case (an empty list gives 0) stops it.",
      "Change line 4 to  return xs[0] + total(xs[1:])",
    ],
    ai: {
      title: "Divide and conquer",
      body:
        "Recursion breaks a big problem into a smaller copy of itself. Many famous algorithms work this way: merge sort, searching file folders inside folders, and the game-tree search that chess and Go programs use to look ahead.",
      question: "What stops total( ) from calling itself forever?",
      options: ["Python stops it after 3 calls", "The base case: an empty list returns 0 without another call", "The print( ) at the end"],
      answer: 1,
      why: "Every call works on a shorter list, so it always reaches the empty list, which returns 0 straight away. Without a base case the calls would never end.",
    },
  },
  {
    kind: "code",
    title: "Memo Mountain",
    tag: "Practice",
    python: true,
    py2: true,
    py2Tags: ["recursion", "dict", "print"],
    mission:
      "The path code is the Fibonacci number fib(n): print it, then walk (its last digit) steps and turn right. The starter's recursive fib is correct but so slow that Nano's battery runs out: it works out the same answers again and again. Give it a memory: a dictionary memo that stores every answer it has found.",
    learn:
      "Memoisation: before working something out, check if the answer is already in the memo dictionary; after working it out, store it. fib(25) goes from about 250,000 calls to just 25. answer % 10 is the last digit of a number.",
    ...trails(
      { moves: "E5 S2", branches: [{ at: 5, moves: "E2" }], vars: { n: 20 }, out: ["6765"] },
      { moves: "S4 W3", branches: [{ at: 4, moves: "S2" }], vars: { n: 18 }, out: ["2584"] },
      { moves: "E6 S3", branches: [{ at: 6, moves: "E2" }], vars: { n: 21 }, out: ["10946"] },
    ),
    palette: ["F", "R", "rep", "while", "if", "fn"],
    par: 13,
    starter:
      "def fib(k):\n    if k < 2:\n        return k\n    return fib(k - 1) + fib(k - 2)\n\nanswer = fib(n)\nprint(answer)\nfor i in range(answer % 10):\n    forward()\nright()\nwhile not at_flag():\n    forward()",
    solution:
      "memo = {0: 0, 1: 1}\ndef fib(k):\n    if k in memo:\n        return memo[k]\n    memo[k] = fib(k - 1) + fib(k - 2)\n    return memo[k]\n\nanswer = fib(n)\nprint(answer)\nfor i in range(answer % 10):\n    forward()\nright()\nwhile not at_flag():\n    forward()",
    mustFail: [
      "def fib(k):\n    if k < 2:\n        return k\n    return fib(k - 1) + fib(k - 2)\n\nanswer = fib(n)\nprint(answer)\nfor i in range(answer % 10):\n    forward()\nright()\nwhile not at_flag():\n    forward()",
    ],
    hints: [
      "fib(20) calls fib(18) twice, fib(17) three times... the same work is repeated thousands of times. Remember each answer the first time.",
      "Make memo = {0: 0, 1: 1} above the function. Inside fib: if k is in memo, return memo[k] straight away.",
      "Otherwise  memo[k] = fib(k - 1) + fib(k - 2)  and then  return memo[k].",
    ],
    ai: {
      title: "Trading memory for speed",
      body:
        "Memoisation uses memory to save time. The same idea, called caching, is everywhere: your browser caches web pages, and AI chat services cache work on text they have already processed so answers start faster.",
      question: "Why is the plain recursive fib so slow?",
      options: ["Python is slow at adding", "Recursion is always slow", "It solves the same smaller problems again and again"],
      answer: 2,
      why: "fib(k - 1) and fib(k - 2) both end up asking for the same smaller values, so the number of calls explodes. The memo makes each value cost one calculation.",
    },
  },
  {
    kind: "code",
    title: "Family Trees",
    tag: "Twist",
    python: true,
    py2: true,
    py2Tags: ["recursion", "dict", "list", "print"],
    mission:
      "Each map gives a TREE: a node is a dictionary {\"value\": 3, \"kids\": [more nodes]}. Write total(node), the sum of every value in the tree, and depth(node), how many levels deep it goes (a node with no kids has depth 1). Print both, then walk depth steps, turn left and drive to the flag.",
    learn:
      "Trees are recursive: every kid is a tree too. So total(node) = its own value + the total of each kid, and depth(node) = 1 + the deepest kid. A loop over the kids plus a recursive call handles trees of any shape.",
    ...trails(
      {
        moves: "E3 N3",
        branches: [{ at: 3, moves: "E2" }],
        vars: { tree: node(3, node(2, leaf(4)), leaf(1)) },
        out: ["10 3"],
      },
      {
        moves: "E4 N2",
        branches: [{ at: 4, moves: "E2" }],
        vars: { tree: node(5, node(1, node(2, leaf(1))), leaf(3), leaf(2)) },
        out: ["14 4"],
      },
      {
        moves: "S5 E3",
        branches: [{ at: 5, moves: "S2" }],
        vars: { tree: node(2, leaf(6), node(1, leaf(3), node(4, node(2, leaf(1))))) },
        out: ["19 5"],
      },
    ),
    palette: ["F", "L", "rep", "while", "if", "fn"],
    par: 16,
    solution:
      'def total(node):\n    t = node["value"]\n    for kid in node["kids"]:\n        t += total(kid)\n    return t\n\ndef depth(node):\n    d = 0\n    for kid in node["kids"]:\n        d = max(d, depth(kid))\n    return d + 1\n\nprint(total(tree), depth(tree))\nfor i in range(depth(tree)):\n    forward()\nleft()\nwhile not at_flag():\n    forward()',
    mustFail: [
      't = tree["value"]\nfor kid in tree["kids"]:\n    t += kid["value"]\nd = 2\nprint(t, d)\nfor i in range(d):\n    forward()\nleft()\nwhile not at_flag():\n    forward()',
      'def total(node):\n    t = node["value"]\n    for kid in node["kids"]:\n        t += total(kid)\n    return t\n\nd = len(tree["kids"]) + 1\nprint(total(tree), d)\nfor i in range(d):\n    forward()\nleft()\nwhile not at_flag():\n    forward()',
    ],
    hints: [
      "print(tree) to see it. tree[\"kids\"] is a list of nodes, and each of those has its own \"kids\" list, which may be empty.",
      "total: start with t = node[\"value\"], then for each kid add total(kid). depth: find the biggest depth(kid) (0 if there are no kids) and add 1.",
      "depth(node): d = 0, then  for kid in node[\"kids\"]: d = max(d, depth(kid)), then  return d + 1.",
    ],
    ai: {
      title: "Trees inside AI",
      body:
        "Decision trees are a classic kind of machine learning: each node asks a question and each branch leads to more questions, until a leaf gives the answer. Computers also store your folders, web pages and even sentences (in grammar) as trees.",
      question: "What is the depth of a single node with no kids?",
      options: ["1", "0", "It has no depth"],
      answer: 0,
      why: "The node itself is one level. depth( ) finds no kids, so d stays 0 and it returns 0 + 1 = 1.",
    },
  },
  {
    kind: "code",
    title: "Lost in the Woods",
    tag: "Debug",
    python: true,
    py2: true,
    py2Tags: ["recursion", "logic"],
    mission:
      "explore( ) is a depth-first search: at each spot Nano tries left, ahead and right, explores each path completely, and walks back out of dead ends. But Nano never stops at the flag, and when it comes back from a dead end it faces the wrong way. Fix the base case and the way back.",
    learn:
      "Backtracking: explore( ) returns True when the flag is found (stop everything!) or False after a dead end. After a dead end Nano has turned around (left + 3 rights = half a turn), so it walks back with forward( ) and then turns LEFT to face the next way to try.",
    ...trails(
      {
        moves: "E4 S3 E3",
        branches: [
          { at: 2, moves: "N2" },
          { at: 4, moves: "E2" },
          { at: 6, moves: "W2" },
          { at: 9, moves: "S2" },
        ],
      },
      {
        moves: "S3 E4 N2",
        branches: [
          { at: 1, moves: "W2" },
          { at: 3, moves: "S2" },
          { at: 5, moves: "N2" },
          { at: 7, moves: "E2" },
        ],
      },
      {
        moves: "E2 N4 E3",
        branches: [
          { at: 1, moves: "S2" },
          { at: 4, moves: "E2" },
          { at: 5, moves: "W2 N1" },
          { at: 6, moves: "N2" },
        ],
      },
    ),
    palette: ["F", "L", "R", "rep", "ifelse", "fn"],
    conds: ["pathAhead", "atFlag"],
    par: 15,
    starter:
      "def explore():\n    if at_flag():\n        return False\n    left()\n    for i in range(3):\n        if path_ahead():\n            forward()\n            if explore():\n                return True\n            forward()\n            right()\n        else:\n            right()\n    return False\n\nexplore()",
    solution: DFS,
    mustFail: [
      "def explore():\n    if at_flag():\n        return True\n    left()\n    for i in range(3):\n        if path_ahead():\n            forward()\n            if explore():\n                return True\n            forward()\n            right()\n        else:\n            right()\n    return False\n\nexplore()",
      "def explore():\n    if at_flag():\n        return False\n    left()\n    for i in range(3):\n        if path_ahead():\n            forward()\n            if explore():\n                return True\n            forward()\n            left()\n        else:\n            right()\n    return False\n\nexplore()",
    ],
    hints: [
      "Step 1: what should explore( ) say when Nano is standing on the flag? Returning False makes it keep searching.",
      "Step 2: after a dead end, Nano walks back facing the way it came from. To face the NEXT direction to try (one right turn from the old one), which single turn does it need?",
      "Line 3:  return True . Line 11:  left()  (not right).",
    ],
    ai: {
      title: "Search with backtracking",
      body:
        "Depth-first search is how computers solve mazes, sudoku and puzzles: go as deep as possible, and when you get stuck, back up to the last choice and try the next option. Early AI research was mostly about searching smartly through choices like this.",
      question: "What does 'backtracking' mean?",
      options: ["Driving backwards all the time", "Going back to the last choice point after a dead end and trying another option", "Starting the whole search again from the beginning"],
      answer: 1,
      why: "Backtracking undoes only the last choice that failed, then tries the next one, so no path is explored twice.",
    },
  },
  {
    kind: "code",
    title: "Summit Search",
    tag: "Boss",
    python: true,
    py2: true,
    py2Tags: ["recursion", "logic", "print"],
    mission:
      "Boss! A rocky maze full of dead ends hides the summit flag. Explore it depth-first (mine any rock in the way) and finish on the flag. explore( ) must now RETURN a number: how many steps the flag is from here along the final path, or -1 if it's not down this way. Print the length of the real path from the start, not all the walking Nano did.",
    learn:
      "A recursive function can return information, not just True/False. At the flag the distance is 0; one step back it's 1 more than what the next call returned. -1 is a common signal for 'not found'.",
    ...trails(
      {
        moves: "E4 S3 E3",
        marks: { 3: "R", 8: "R" },
        branches: [
          { at: 2, moves: "N2", marks: { 1: "R" } },
          { at: 4, moves: "E2" },
          { at: 6, moves: "W2" },
          { at: 9, moves: "S2" },
        ],
        out: ["10"],
      },
      {
        moves: "S3 E4 N2 E2",
        marks: { 2: "R", 6: "R", 10: "R" },
        branches: [
          { at: 1, moves: "W2", marks: { 0: "R" } },
          { at: 3, moves: "S2" },
          { at: 5, moves: "N2" },
          { at: 7, moves: "E2" },
        ],
        out: ["11"],
      },
      {
        moves: "E2 N4 E3",
        marks: { 4: "R", 8: "R" },
        branches: [
          { at: 1, moves: "S2" },
          { at: 4, moves: "E2", marks: { 0: "R" } },
          { at: 5, moves: "W2 N1" },
          { at: 6, moves: "N2" },
        ],
        out: ["9"],
      },
    ),
    palette: ["F", "L", "R", "M", "rep", "ifelse", "fn"],
    conds: ["pathAhead", "rockAhead", "atFlag"],
    par: 18,
    solution:
      "def explore():\n    if at_flag():\n        return 0\n    left()\n    for i in range(3):\n        if rock_ahead():\n            mine()\n        if path_ahead():\n            forward()\n            d = explore()\n            if d >= 0:\n                return d + 1\n            forward()\n            left()\n        else:\n            right()\n    return -1\n\nprint(explore())",
    mustFail: [
      `${DFS}\nprint(0)`,
      'moves = {"n": 0}\ndef explore():\n    if at_flag():\n        return True\n    left()\n    for i in range(3):\n        if rock_ahead():\n            mine()\n        if path_ahead():\n            forward()\n            moves["n"] += 1\n            if explore():\n                return True\n            forward()\n            moves["n"] += 1\n            left()\n        else:\n            right()\n    return False\n\nexplore()\nprint(moves["n"])',
    ],
    hints: [
      "Start from your fixed explorer from Lost in the Woods. Add: if rock_ahead(): mine()  before checking path_ahead().",
      "Return numbers instead of True/False: 0 at the flag, -1 after trying every direction. After d = explore(), if d >= 0 the flag was found down there.",
      "If d >= 0: return d + 1 (this step plus the rest). At the end: print(explore()).",
    ],
    ai: {
      title: "Search finds a path, not the best path",
      body:
        "Depth-first search always finds the flag in a maze with no loops, but in a maze WITH loops it may find a long way round. Route planners and game AIs use other searches, like breadth-first search or A*, to find the shortest path. You'll meet them on Graph Galaxy!",
      question: "Why print explore( )'s answer and not the number of forward( ) moves?",
      options: ["forward( ) can't be counted", "They are always the same number", "Nano also walked into dead ends and back, which aren't part of the final path"],
      answer: 2,
      why: "The search explores and backtracks. Only the steps on the final route from start to flag count toward the path length.",
    },
  },
];
