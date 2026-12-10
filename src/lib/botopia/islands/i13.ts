// Island 13 "Function Forge" (World 3, Grade 9): functions that RETURN values, splitting a job into
// helper functions, and recursion (a function that calls itself, with a base case that stops it).
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

type D = "N" | "E" | "S" | "W";
const RIGHT: Record<D, D> = { N: "E", E: "S", S: "W", W: "N" };
const LEFT: Record<D, D> = { N: "W", E: "N", S: "E", W: "S" };

/** road moves for legs walked one after another, turning (R / L) between them */
function legsToMoves(legs: number[], turns: string[], start: D = "E"): string {
  let d = start;
  return legs
    .map((n, i) => {
      if (i > 0) d = turns[i - 1] === "R" ? RIGHT[d] : LEFT[d];
      return `${d}${n}`;
    })
    .join(" ");
}

/** route codes like ["F3", "R2", "L4"]: turn (F = no turn), then walk */
const routeMoves = (route: string[]) =>
  legsToMoves(
    route.map((c) => Number(c.slice(1))),
    route.slice(1).map((c) => c[0]),
  );

/** staircase: legs n, n-1 ... 1; after an even leg turn right, after an odd leg turn left */
const stairs = (n: number) => {
  const legs = Array.from({ length: n }, (_, i) => n - i);
  return legsToMoves(legs, legs.slice(0, -1).map((k) => (k % 2 === 0 ? "R" : "L")));
};

/** spiral: legs n, n-cut, n-2*cut ... while above 0, always turning right */
const spiral = (n: number, cut: number) => {
  const legs: number[] = [];
  for (let k = n; k > 0; k -= cut) legs.push(k);
  return legsToMoves(legs, legs.slice(1).map(() => "R"));
};

const ROUTES = {
  a: ["F3", "R2", "L2", "L3"],
  b: ["F2", "L3", "R4", "R2"],
  c: ["F4", "R3", "R2", "L2", "L1"],
};

const WALK_RETURN = "def walk(n):\n    for i in range(n):\n        forward()\n    return n";
const GO = "def go():\n    if at_flag():\n        return 0\n    if not path_ahead():\n        if path_left():\n            left()\n        else:\n            right()\n    forward()\n    return 1 + go()\n\nprint(go())";

export const ISLAND_13: LevelDef[] = [
  {
    kind: "code",
    title: "Return to Sender",
    tag: "Tutorial",
    python: true,
    py2: true,
    py2Tags: ["param"],
    mission:
      "Welcome to World 3! The forge needs to know how far Nano walks. walk(n) moves Nano n steps, but it doesn't RETURN anything, so the total can't add it up. Each map gives its own list of legs (turn right after each one). Make walk(n) send back how many steps it took, then print the total.",
    learn: "return sends a value back to the line that called the function. total = total + walk(leg) uses that value. A function without return gives back None.",
    ...trails(
      { moves: legsToMoves([3, 2, 2], ["R", "R"]), vars: { legs: [3, 2, 2] }, out: ["7"] },
      { moves: legsToMoves([4, 3, 1], ["R", "R"]), vars: { legs: [4, 3, 1] }, out: ["8"] },
      { moves: legsToMoves([2, 4, 3, 1], ["R", "R", "R"]), vars: { legs: [2, 4, 3, 1] }, out: ["10"] },
    ),
    palette: ["F", "R", "rep", "fn"],
    par: 9,
    starter: "def walk(n):\n    for i in range(n):\n        forward()\n\ntotal = 0\nfor leg in legs:\n    total = total + walk(leg)\n    right()\nprint(total)",
    solution: `${WALK_RETURN}\n\ntotal = 0\nfor leg in legs:\n    total = total + walk(leg)\n    right()\nprint(total)`,
    mustFail: [`${WALK_RETURN}\n\ntotal = 0\nfor leg in legs:\n    walk(leg)\n    total = total + 1\n    right()\nprint(total)`],
    hints: [
      "Run it and read the error: Python can't add a number and None. That None comes from walk(leg).",
      "Add one line at the end of walk, inside the function (4 spaces in), that sends back n.",
      "Add  return n  as the last line of walk, at the same indent as the for.",
    ],
    ai: {
      title: "Functions that answer",
      body:
        "An AI model is really one giant function: you give it an input (a photo, a sentence) and it RETURNS an answer (a label, the next word). Programs around it use that returned value, just like your total uses walk(leg).",
      question: "What does a Python function give back if it has no return line?",
      options: ["0", "None", "The last number it used"],
      answer: 1,
      why: "Without return, a function gives back None, which means 'no value'. You can't add None to a number, which is why the starter crashed.",
    },
  },
  {
    kind: "code",
    title: "Helper Functions",
    tag: "Practice",
    python: true,
    py2: true,
    py2Tags: ["param", "string"],
    mission:
      'Each map gives a route of codes like "R3": a turn (R = right, L = left, F = no turn) and then a number of steps. Split the job into two helpers: turn(d) for the letter and walk(n) for the steps. Then the main loop is just two lines per code.',
    learn: 'code[0] is the first letter of a text. code[1:] is everything after it, and int("3") turns the text "3" into the number 3. Small helpers make big programs easy to read and fix.',
    ...trails(
      { moves: routeMoves(ROUTES.a), vars: { route: ROUTES.a } },
      { moves: routeMoves(ROUTES.b), vars: { route: ROUTES.b } },
      { moves: routeMoves(ROUTES.c), vars: { route: ROUTES.c } },
    ),
    palette: ["F", "L", "R", "rep", "ifelse", "fn"],
    par: 11,
    solution:
      'def turn(d):\n    if d == "R":\n        right()\n    elif d == "L":\n        left()\n\ndef walk(n):\n    for i in range(n):\n        forward()\n\nfor code in route:\n    turn(code[0])\n    walk(int(code[1:]))',
    mustFail: [
      'def turn(d):\n    if d != "F":\n        right()\n\ndef walk(n):\n    for i in range(n):\n        forward()\n\nfor code in route:\n    turn(code[0])\n    walk(int(code[1:]))',
    ],
    hints: [
      'Write turn(d) first: if d is "R" turn right, elif d is "L" turn left. For "F" it does nothing.',
      "walk(n) is a for loop with forward(). In the main loop, give turn the first letter and walk the number.",
      "for code in route:  turn(code[0])  then  walk(int(code[1:]))",
    ],
    ai: {
      title: "Big systems are built from small parts",
      body:
        "A self-driving car isn't one huge program. It has helpers: one finds lanes, one spots people, one plans the route. Engineers can test and improve each helper on its own, just like your turn and walk.",
      question: 'What is int("12")?',
      options: ['The text "12"', "An error", "The number 12"],
      answer: 2,
      why: 'int( ) turns text made of digits into a whole number, so int("12") is 12 and you can use it in range( ).',
    },
  },
  {
    kind: "code",
    title: "Recursive Stairs",
    tag: "Twist",
    python: true,
    py2: true,
    py2Tags: ["recursion"],
    mission:
      "The forge stairs get one step shorter each time: walk size, turn, walk size - 1, turn ... down to 1. After an EVEN leg turn right, after an ODD leg turn left. Write stairs(n) that walks leg n and then calls ITSELF for n - 1. It must also return the total steps, which you print. The size is different on every map.",
    learn: "Recursion: a function that calls itself on a smaller problem. It needs a BASE CASE (here n == 0) that stops without calling itself again.",
    ...trails(
      { moves: stairs(4), vars: { size: 4 }, out: ["10"] },
      { moves: stairs(5), vars: { size: 5 }, out: ["15"] },
      { moves: stairs(6), vars: { size: 6 }, out: ["21"] },
    ),
    palette: ["F", "L", "R", "rep", "ifelse", "fn"],
    par: 11,
    solution:
      "def stairs(n):\n    if n == 0:\n        return 0\n    for i in range(n):\n        forward()\n    if n % 2 == 0:\n        right()\n    else:\n        left()\n    return n + stairs(n - 1)\n\nprint(stairs(size))",
    mustFail: [
      "def stairs(n):\n    if n == 0:\n        return 0\n    for i in range(n):\n        forward()\n    if n % 2 == 0:\n        right()\n    else:\n        left()\n    return stairs(n - 1)\n\nprint(stairs(size))",
    ],
    hints: [
      "Base case first: if n == 0, there is nothing left to walk, so return 0.",
      "Otherwise walk n steps, turn (n % 2 == 0 means even), and then call stairs(n - 1). Its answer is the steps still to come.",
      "The last line of the function is  return n + stairs(n - 1). Then  print(stairs(size)).",
    ],
    ai: {
      title: "Solving by shrinking",
      body:
        "Recursion solves a big problem by solving a smaller copy of it. Many AI search programs, like the ones that play chess or Go, look ahead with recursion: 'my move, then the best reply to it, then the best reply to THAT...'",
      question: "Why does stairs(n) need the line  if n == 0: return 0 ?",
      options: ["To make the stairs longer", "To stop the calls, or it would call itself forever", "Python needs a zero somewhere"],
      answer: 1,
      why: "That's the base case. Without it, stairs would keep calling stairs(-1), stairs(-2)... until Python gives up with a RecursionError.",
    },
  },
  {
    kind: "code",
    title: "Endless Echo",
    tag: "Debug",
    python: true,
    py2: true,
    py2Tags: ["recursion"],
    mission:
      "go() is a recursive road-follower: take one step, then call go() again for the rest of the road, and return how many steps that was. But Nano marches straight off the end of the road, and the step count is wrong too. Find both bugs.",
    learn: "Every recursive function needs a base case that is checked FIRST. And to add up an answer, each call must add its own part: 1 + go().",
    ...trails({ moves: "E3 S2 E4 N2", out: ["11"] }, { moves: "S3 E5 N1", out: ["9"] }, { moves: "E2 N2 E2 S4 W2", out: ["12"] }),
    palette: ["F", "L", "R", "ifelse", "fn"],
    conds: ["pathAhead", "pathLeft", "atFlag"],
    par: 11,
    starter:
      "def go():\n    if not path_ahead():\n        if path_left():\n            left()\n        else:\n            right()\n    forward()\n    return go()\n\nprint(go())",
    solution: GO,
    mustFail: [GO.replace("return 1 + go()", "return go()"), GO.replace("    if at_flag():\n        return 0\n", "")],
    hints: [
      "Watch the end of the road: nothing tells go() to STOP when Nano is on the flag. That missing check is the base case.",
      "Put  if at_flag(): return 0  at the very top of go(). Then look at the last line: does each call count its own step?",
      "Add the base case as the first two lines inside go(), and change the last line to  return 1 + go().",
    ],
    ai: {
      title: "Stopping conditions",
      body:
        "AI systems need stopping rules too. A training run stops when the error is small enough; a game AI stops searching when time runs out. A missing stopping rule wastes computer power, or, like Nano, walks off a cliff.",
      question: "What happens to a recursive function with no base case?",
      options: ["It calls itself again and again until something breaks", "It runs once and stops", "Python adds a base case for you"],
      answer: 0,
      why: "Nothing stops it, so it keeps calling itself. Here Nano fell off the road; in other programs Python stops it with a RecursionError.",
    },
  },
  {
    kind: "code",
    title: "Spiral Forge",
    tag: "Boss",
    python: true,
    py2: true,
    py2Tags: ["recursion", "param"],
    mission:
      "Boss! The forge is a spiral: walk size, turn right, walk size - cut, turn right, walk size - 2*cut ... until the leg would be 0 or less. Rocks block the road, so write a helper step() that mines if needed. Then write a recursive spiral(n) that returns the total steps, and print it. Each map has its own size AND cut.",
    learn: "A good base case covers every way to finish. With cut = 2, n goes 7, 5, 3, 1, -1: it skips 0, so 'n == 0' never happens. Use 'n <= 0'.",
    ...trails(
      { moves: spiral(6, 1), marks: { 4: "R", 13: "R" }, vars: { size: 6, cut: 1 }, out: ["21"] },
      { moves: spiral(7, 2), marks: { 3: "R", 10: "R" }, vars: { size: 7, cut: 2 }, out: ["16"] },
      { moves: spiral(8, 3), marks: { 6: "R", 11: "R" }, vars: { size: 8, cut: 3 }, out: ["15"] },
    ),
    palette: ["F", "R", "M", "rep", "if", "fn"],
    conds: ["rockAhead"],
    par: 12,
    solution:
      "def step():\n    if rock_ahead():\n        mine()\n    forward()\n\ndef spiral(n):\n    if n <= 0:\n        return 0\n    for i in range(n):\n        step()\n    right()\n    return n + spiral(n - cut)\n\nprint(spiral(size))",
    mustFail: [
      "def step():\n    if rock_ahead():\n        mine()\n    forward()\n\ndef spiral(n):\n    if n == 0:\n        return 0\n    for i in range(n):\n        step()\n    right()\n    return n + spiral(n - cut)\n\nprint(spiral(size))",
      "def spiral(n):\n    if n <= 0:\n        return 0\n    for i in range(n):\n        forward()\n    right()\n    return n + spiral(n - cut)\n\nprint(spiral(size))",
    ],
    hints: [
      "step() is: if rock_ahead(): mine(), then forward(). spiral(n) uses step() n times, turns right, and calls itself with n - cut.",
      "Your functions can read the map's variables size and cut. Think about the base case when cut is 2 or 3: will n ever be exactly 0?",
      "Base case:  if n <= 0: return 0. Last line:  return n + spiral(n - cut). Then  print(spiral(size)).",
    ],
    ai: {
      title: "Edge cases",
      body:
        "Engineers test AI on edge cases: the strange inputs that break simple rules, like a photo taken upside down. Your 'n <= 0' is an edge-case fix: it works for every cut, not just the easy one.",
      question: "With size = 8 and cut = 3, which legs does Nano walk?",
      options: ["8, 7, 6, 5 ...", "8, 5, 2", "8, 4, 2, 1"],
      answer: 1,
      why: "Each leg is 3 shorter: 8, then 5, then 2. The next would be -1, so the base case n <= 0 stops the spiral.",
    },
  },
];
