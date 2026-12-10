// Island 126 "Closure Cay" (Y1, island 2 of 13: University Year 1: Foundations of Computer Science).
// Topic: Functions as values: higher-order functions, closures, reduce/fold and currying
// Strands: PRG, ALG, MTH. Theme: forest. Full brief: docs/botopia-islands.json ("126").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 126.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: make_counter() returns a function that adds 1 to a captured count; predict the prints of two separate counters. (Needs closures in the py2 upgrade.)
//   2. Practice (py2, write-program): Write fold(f, start, xs) and use it to compute sum, max and a reversed list; print all three.
//   3. Twist (py2, write-program): Write compose(f, g) and add(a) returning a function of b; build a pipeline that turns Nano's raw command list into moves.
//   4. Debug (py2, fix-bug): A loop builds 3 step functions with lambda: i, so all print 2. Fix with a default argument or a maker function. (If py2 lacks late binding, this level becomes 'sorted key returns the wrong field'.)
//   5. Boss (py2, mini-project): Write my_map, my_filter and take(n, gen-like closure) to process a stream of sensor readings and drive Nano to the cay's flag.
// Notes: py2 has real closures (nonlocal) and real late binding, so every brief is built as written. In the
// Debug level the "step functions" are Nano's planned legs, so the late-binding bug shows up as a walk
// (every leg uses the LAST length) instead of three printed 2s.
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

// ---- Practice: fold
const FOLD = "def fold(f, start, xs):\n    acc = start\n    for x in xs:\n        acc = f(acc, x)\n    return acc";
const FOLD_REST = (back: string) =>
  `total = fold(lambda a, b: a + b, 0, steps)\nbig = fold(lambda a, b: a if a > b else b, steps[0], steps)\nback = fold(${back}, [], steps)\nprint(total, big, back)\nfor i in range(total):\n    forward()`;

// ---- Twist: compose and curry
const COMPOSE = "def compose(f, g):\n    return lambda x: f(g(x))\n\ndef add(a):\n    return lambda b: a + b";
const DRIVE_MOVES = 'for m in moves:\n    if m == "F":\n        forward()\n    elif m == "L":\n        left()\n    else:\n        right()';
const PIPE = (count: string, pipeline: string) =>
  `${COMPOSE}\n\nclean = lambda s: s.strip().upper()\ncount = ${count}\nexpand = lambda c: "F" * count(c[1:]) if c[0] == "F" else c\nmoves = "".join(map(${pipeline}, raw))\n${DRIVE_MOVES}`;

// ---- Debug: late binding
const WALK = "def walk(n):\n    for k in range(n):\n        forward()\n    right()";
const PLAN = (append: string) => `${WALK}\n\nplan = []\nfor n in legs:\n    ${append}\n\nfor step in plan:\n    step()`;

// ---- Boss: a tiny stream library
const SENSOR = "def sensor(xs):\n    i = -1\n    def next_reading():\n        nonlocal i\n        i += 1\n        return xs[i]\n    return next_reading";
const MAP_FILTER_TAKE =
  "def my_map(f, nxt):\n    return lambda: f(nxt())\n\ndef my_filter(ok, nxt):\n    def next_good():\n        x = nxt()\n        while not ok(x):\n            x = nxt()\n        return x\n    return next_good\n\ndef take(n, nxt):\n    return [nxt() for k in range(n)]";
const BOSS_DRIVE = "for steps, turn in legs:\n    for k in range(steps):\n        forward()\n    if turn == 1:\n        right()\n    elif turn == 3:\n        left()";
const SPLIT = "lambda r: (r // 10, r % 10)";

export const ISLAND_126: LevelDef[] = [
  {
    kind: "predict",
    title: "Two Counters",
    tag: "Tutorial",
    theme: "forest",
    mission:
      "Welcome to Closure Cay! The rangers count visitors with counters made by make_counter(). Each call of make_counter() builds a brand-new tick function. Read the program and predict exactly what it prints.",
    learn:
      "A closure is a function that remembers the variables of the function that made it. Each call of make_counter() makes a new count, so red and blue keep separate scores.",
    view: "py2",
    program:
      "def make_counter():\n    count = 0\n    def tick():\n        nonlocal count\n        count += 1\n        return count\n    return tick\n\nred = make_counter()\nblue = make_counter()\nprint(red())\nprint(red())\nprint(blue())\nprint(red(), blue())",
    ask: "output",
    heights: ["11111", "1...1"],
    objects: ["E...F", "T...T"],
    hints: [
      "make_counter() returns the tick function itself (no brackets after tick), so red and blue are functions.",
      "red and blue were made by two different calls, so each has its OWN count that starts at 0. nonlocal lets tick change that count.",
      "Keep a tally for each counter: red() is called twice, then blue() once. On the last line, add one more to each tally and print both on one line.",
    ],
    ai: {
      title: "Closures in your browser",
      body:
        "Closures are everywhere on the web. A button's click handler is a function that remembers the variables around it. In React, the handlers inside a component are closures over that component's state, and every copy of a component gets its own state, just like red and blue.",
      question: "Two buttons each use their own make_counter(). You click the first button 3 times. What does the second button's counter hold?",
      options: ["3, because they share one count", "0, because each closure has its own count", "An error, because count was already used"],
      answer: 1,
      why: "Every call of make_counter() creates a fresh count variable. The two closures never see each other's count, which is exactly why closures are used to keep state private.",
    },
  },
  {
    kind: "code",
    title: "Fold the Trail Log",
    tag: "Practice",
    theme: "forest",
    python: true,
    py2: true,
    py2Tags: ["lambda", "param", "list"],
    mission:
      "The forest log `steps` lists how far Nano walked on each part of yesterday's trail. Write fold(f, start, xs): it starts with acc = start and replaces acc with f(acc, x) for every x. Use your fold three times to get the total, the biggest step and the log reversed, print all three on one line, then walk the total.",
    learn:
      "fold (also called reduce) squeezes a whole list into one value with a two-input function. Sum, max and even building a new list are all the same loop with a different f and start.",
    ...trails(
      { moves: "E10", vars: { steps: [3, 1, 4, 2] }, out: ["10 4 [2, 4, 1, 3]"] },
      { moves: "S8", vars: { steps: [2, 5, 1] }, out: ["8 5 [1, 5, 2]"] },
      { moves: "W9", vars: { steps: [1, 2, 6] }, out: ["9 6 [6, 2, 1]"] },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    py2Ban: ["sum", "max", "reversed", ".reverse"],
    par: 11,
    starter:
      "def fold(f, start, xs):\n    acc = start\n    # combine acc with every x in xs using f\n    return acc\n\n# total, biggest step and reversed log, all made with fold\n",
    solution: `${FOLD}\n\n${FOLD_REST("lambda acc, x: [x] + acc")}`,
    mustFail: [
      // building the "reversed" list by adding at the END keeps the old order
      `${FOLD}\n\n${FOLD_REST("lambda acc, x: acc + [x]")}`,
      // a fold that ignores start: the total counts the first step twice, and the reversed list starts as a number
      `def fold(f, start, xs):\n    acc = xs[0]\n    for x in xs:\n        acc = f(acc, x)\n    return acc\n\n${FOLD_REST("lambda acc, x: [x] + acc")}`,
    ],
    hints: [
      "fold is one loop: for x in xs: acc = f(acc, x). The function f decides what 'combine' means.",
      "Total: f adds, start 0. Biggest: f keeps the larger of a and b, start steps[0]. Reversed: start with [] and put each new x at the FRONT.",
      "back = fold(lambda acc, x: [x] + acc, [], steps)   then  print(total, big, back)  and  for i in range(total): forward()",
    ],
    ai: {
      title: "Map and reduce at Google scale",
      body:
        "In 2004 Google described MapReduce: a system that runs a 'map' step on thousands of computers and then combines the results with a 'reduce' step, the same idea as your fold. Hadoop and Spark grew from it and still crunch huge data sets today.",
      question: "Why does 'reduce' suit thousands of computers so well when f is addition?",
      options: [
        "Addition can be grouped any way, so each computer can add its own part and the parts are added at the end",
        "Addition is the only thing computers can do",
        "Because reduce always sorts the data first",
      ],
      answer: 0,
      why: "Addition is associative: (a + b) + c = a + (b + c). So each machine folds its own slice and the partial results are folded together. That is why MapReduce asks for combine steps like this.",
    },
  },
  {
    kind: "code",
    title: "Pipeline Pass",
    tag: "Twist",
    theme: "forest",
    python: true,
    py2: true,
    py2Tags: ["lambda", "string", "param"],
    mission:
      "A scout robot wrote Nano's route in `raw`, but it is messy: extra spaces, small letters, and it counted steps from 0, so \"f2\" really means 3 steps. Write compose(f, g), which returns a function doing g then f, and add(a), which returns a function of b. Build a pipeline that turns each raw command into moves like \"FFF\", \"L\" or \"R\", then drive.",
    learn:
      "Functions can be built from other functions. compose glues two steps into one pipeline, and add(1) is a curried function: give it one input now and get back a function waiting for the other.",
    ...trails(
      { moves: "E3 S2 E4", vars: { raw: [" f2", "r", "F1 ", " L", "f3"] } },
      { moves: "E2 N3 E2 S1", vars: { raw: ["F1", "l ", " f2", "R", "f1", " r", "f0"] } },
      { moves: "S4 E2 S2 W3", vars: { raw: ["  f3", "L", "F1", " r", "f1", "R", "F2  "] } },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 15,
    starter: `${COMPOSE.replace("return lambda x: f(g(x))", "pass  # return a function of x that does g, then f").replace("return lambda b: a + b", "pass  # return a function of b")}\n\nclean = lambda s: s.strip().upper()\n# build count, expand and the pipeline, then turn raw into moves\nmoves = ""\n${DRIVE_MOVES}`,
    solution: PIPE("compose(add(1), int)", "compose(expand, clean)"),
    mustFail: [
      // forgets that the scout counted from 0
      PIPE("int", "compose(expand, clean)"),
      // composes in the wrong order: expand sees the messy text before clean tidies it
      PIPE("compose(add(1), int)", "compose(clean, expand)"),
    ],
    hints: [
      "compose(f, g) returns a NEW function: lambda x: f(g(x)). The inner one, g, runs first. add(a) returns lambda b: a + b.",
      "Clean first, then expand: the pipeline is compose(expand, clean). For the step count, compose(add(1), int) turns \"2\" into 3.",
      "count = compose(add(1), int)   expand = lambda c: \"F\" * count(c[1:]) if c[0] == \"F\" else c   moves = \"\".join(map(compose(expand, clean), raw))",
    ],
    ai: {
      title: "Pipelines everywhere",
      body:
        "Unix pipes (1973) chain small programs: each one's output is the next one's input, just like compose. Spreadsheets work the same way: a formula cell is a function of other cells, and Excel's LAMBDA (announced in 2020) lets people build their own reusable functions.",
      question: "Your pipeline is compose(expand, clean). Why does the order matter?",
      options: [
        "It doesn't: compose(f, g) and compose(g, f) always give the same answer",
        "Because clean must tidy the text before expand reads its first letter",
        "Because Python always runs functions from left to right",
      ],
      answer: 1,
      why: "compose(f, g) runs g first. If expand ran first it would look at \" f2\", see a space, and not know it is a forward command. Most pipelines are not commutative, so the order is part of the design.",
    },
  },
  {
    kind: "code",
    title: "Late Leaves",
    tag: "Debug",
    theme: "forest",
    python: true,
    py2: true,
    py2Tags: ["lambda", "list", "param"],
    mission:
      "Nano plans a forest walk first and runs it later. The loop makes one lambda per leg and stores it in plan, but every leg walks the LAST length, so Nano splashes into the lake. Find the bug and fix it.",
    learn:
      "A lambda looks up its variables when it RUNS, not when it is made (late binding). To freeze the current value, pass it in as a default argument (lambda n=n: ...) or build each function with a maker function.",
    ...trails(
      { moves: "E2 S4 W3", vars: { legs: [2, 4, 3] } },
      { moves: "E5 S3 W4 N1", vars: { legs: [5, 3, 4, 1] } },
      { moves: "E1 S2 W3", vars: { legs: [1, 2, 3] } },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 9,
    starter: PLAN("plan.append(lambda: walk(n))"),
    solution: PLAN("plan.append(lambda n=n: walk(n))"),
    mustFail: [
      // calls walk straight away and stores its result (None), so the plan can't be run later
      PLAN("plan.append(walk(n))"),
    ],
    hints: [
      "Put print(n) as the first line of walk. Every leg prints the same number. Which one?",
      "The lambda reads n when step() runs, after the loop has finished, so n is the last leg. Each lambda needs its own copy of n made while the loop is running.",
      "Change line 8 to  plan.append(lambda n=n: walk(n))  so each lambda keeps the n it was made with.",
    ],
    ai: {
      title: "A famous web bug",
      body:
        "JavaScript programmers met this exact bug for years: a loop with var that set up click handlers or timers made every one see the last value. Since 2015, JavaScript's let gives each loop round its own variable, which fixes it.",
      question: "plan.append(walk(n)) also looks like a fix. Why does it fail?",
      options: [
        "It calls walk at once and stores None, so the plan has no functions to run later",
        "walk needs two inputs",
        "Lists can't hold the result of a function",
      ],
      answer: 0,
      why: "walk(n) with brackets runs the function now. A plan needs the function itself, waiting to run. That is the whole difference between a function and a function call.",
    },
  },
  {
    kind: "code",
    title: "Stream to the Cay",
    tag: "Boss",
    theme: "forest",
    python: true,
    py2: true,
    py2Tags: ["lambda", "tuple", "algo"],
    mission:
      "Final challenge! Nano's sensor sends `readings` one at a time. A reading like 31 means walk 3, then turn code 1 (1 = right, 3 = left, 0 = no turn); a negative reading is a glitch. Build a tiny stream library: sensor(xs) returns a closure giving the next reading each call, my_map and my_filter wrap a stream in a new one, and take(n, stream) collects n values. Take the first n good legs, print them, and drive to the flag.",
    learn:
      "A stream is a function you call for the next value. my_map and my_filter wrap one stream in another without touching the data until take asks for it: lazy pipelines, filter first, take last.",
    ...trails(
      { moves: "E3 N2 E4 S2", vars: { readings: [33, -1, 21, 41, -5, 20, 22, 31], n: 4 }, out: ["[(3, 3), (2, 1), (4, 1), (2, 0)]"] },
      { moves: "S2 E3 N1 E2", vars: { readings: [-2, 23, 33, -1, -1, 11, 20, 50], n: 4 }, out: ["[(2, 3), (3, 3), (1, 1), (2, 0)]"] },
      { moves: "E4 S3 W2 S2 E1", vars: { readings: [41, 31, -3, 23, 23, 10, 41, -1, 22], n: 5 }, out: ["[(4, 1), (3, 1), (2, 3), (2, 3), (1, 0)]"] },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    py2Ban: ["map", "filter"],
    par: 27,
    starter:
      "def sensor(xs):\n    i = -1\n    # return a function that gives the next item of xs each time it is called\n\ndef take(n, nxt):\n    return []\n\n# write my_map and my_filter, then build: sensor -> filter glitches -> split -> take n\nlegs = []\nprint(legs)\n",
    solution: `${SENSOR}\n\n${MAP_FILTER_TAKE}\n\nlegs = take(n, my_map(${SPLIT}, my_filter(lambda r: r > 0, sensor(readings))))\nprint(legs)\n${BOSS_DRIVE}`,
    mustFail: [
      // take first, then filter: the glitches use up places, so Nano gets too few legs
      `${SENSOR}\n\n${MAP_FILTER_TAKE}\n\nlegs = [(r // 10, r % 10) for r in take(n, sensor(readings)) if r > 0]\nprint(legs)\n${BOSS_DRIVE}`,
      // no take: every good reading becomes a leg, so Nano keeps walking past the flag
      `legs = [(r // 10, r % 10) for r in readings if r > 0]\nprint(legs)\n${BOSS_DRIVE}`,
      // no filter: glitch readings become legs too
      `${SENSOR}\n\n${MAP_FILTER_TAKE}\n\nlegs = take(n, my_map(${SPLIT}, sensor(readings)))\nprint(legs)\n${BOSS_DRIVE}`,
    ],
    hints: [
      "sensor is make_counter in disguise: keep an index i with nonlocal, add 1 each call and return xs[i]. my_map(f, nxt) can be one line: return lambda: f(nxt()).",
      "my_filter returns a function that keeps calling nxt() until ok(x) is True. take(n, nxt) calls nxt() n times. Order matters: filter the glitches BEFORE you take n.",
      "legs = take(n, my_map(lambda r: (r // 10, r % 10), my_filter(lambda r: r > 0, sensor(readings))))  then  for steps, turn in legs: walk steps, turn right on 1, left on 3.",
    ],
    ai: {
      title: "Cleaning data honestly",
      body:
        "Data pipelines in science and AI filter out bad readings before training a model, much like your glitch filter. But filters can hide problems: if a sensor fails often, silently dropping its readings can make the data look healthier than it is. Good engineers count what they drop.",
      question: "A pipeline drops 40% of a hospital sensor's readings as 'glitches'. What should the team do?",
      options: [
        "Nothing, the filter did its job",
        "Report how many readings were dropped and check why, since the sensor or the filter may be wrong",
        "Delete the filter so nobody notices",
      ],
      answer: 1,
      why: "A filter is a decision about data. Dropping 40% is a warning sign: the sensor may be broken, or the rule may be throwing away real values. Logging and checking what you drop keeps a pipeline trustworthy.",
    },
  },
];
