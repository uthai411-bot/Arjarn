// Island 87 "Scope Springs" (G9, island 2 of 12: Python World 3: Structure, Search and Safety).
// Topic: Which box does a name point to? Local vs global, shared lists (aliasing), pure functions and assert
// Strands: PRG, DBG, DES. Theme: forest. Full brief: docs/botopia-islands.json ("87").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a global x, a function that sets x = 10 inside, and b = a; b.append(3). Predict every printed line.
//   2. Practice (py2, write-program): A spec plus 4 assert lines for water_level(rain, drain) are given; write the function until it prints 'ALL PASS'.
//   3. Twist (NEW_KIND:testlab, test-cases): Testlab kill mode: spring_volume() has 4 hidden mutants (zero, negative, large, swapped). Write at most 6 cases that kill them all.
//   4. Debug (py2, fix-bug): add_spring(name, springs) appends to the caller's list, so two maps share state. Make it pure: copy, add and return the new list.
//   5. Boss (py2, refactor-to-par): A fountain program changes 3 globals everywhere. Refactor into pure functions; hidden tests call them directly, within a line budget (parRequired).
//
// Adaptations (the engine judges a py2 level by Nano's walk and the printed lines only):
// - Practice: each map also gives `days` of rain and drain; after ALL PASS the program prints each day's level and
//   Nano's raft floats that many squares, so a typed-in "ALL PASS" can't win.
// - Boss: the engine can't call the child's functions from hidden tests, so the "hidden tests" are three assert
//   lines in the starter that call the pure functions directly (they crash on the old global version), and the
//   maps' fountain data checks the results. The line budget (parRequired, 20: the reference updates tank on two lines;
//   nesting the calls gives 19) is what stops the long global version (25 lines).
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

// ---------------------------------------------------------------- Practice: test-first water_level
const LEVEL_TESTS = "assert water_level(4, 1) == 3\nassert water_level(2, 6) == 0\nassert water_level(9, 1) == 5\nassert water_level(0, 0) == 0\nprint(\"ALL PASS\")";
const FLOAT = "for day in days:\n    level = water_level(day[0], day[1])\n    print(level)\n    for i in range(level):\n        forward()";
const LEVEL_PROG = (body: string, tests = LEVEL_TESTS) => `def water_level(rain, drain):\n${body}\n\n${tests}\n${FLOAT}`;

// ---------------------------------------------------------------- Debug: the shared-map bug
const MAP_WALK = 'new_map = add_spring(spring, old_map)\nprint("old", old_map)\nprint("new", new_map)\nfor s in old_map:\n    forward()\nright()\nfor s in new_map:\n    forward()';
const ADD_SPRING = (body: string) => `def add_spring(name, springs):\n${body}\n\n${MAP_WALK}`;

// ---------------------------------------------------------------- Boss: the fountain
const GLOBAL_FOUNTAIN = (tests: string) =>
  "tank = 0\njets = 0\ntotal = 0\n\ndef add_rain(rain):\n    global tank\n    tank = tank + rain\n    if tank > 20:\n        tank = 20\n\ndef serve(cups):\n    global tank\n    tank = tank - cups\n    if tank < 0:\n        tank = 0\n\ndef update_jets():\n    global jets, total\n    jets = tank // 5\n    total = total + jets\n\n" +
  tests +
  "for day in days:\n    add_rain(day[0])\n    serve(day[1])\n    update_jets()\n    print(tank, jets)\n    for i in range(jets):\n        forward()\nprint(\"total\", total)";
const FOUNTAIN_TESTS = "assert add_rain(18, 5) == 20\nassert serve(3, 7) == 0\nassert jets_for(14) == 2\n";
const PURE_FNS = "def add_rain(tank, rain):\n    return min(tank + rain, 20)\n\ndef serve(tank, cups):\n    return max(tank - cups, 0)\n\ndef jets_for(tank):\n    return tank // 5\n\n";
const PURE_LOOP = (update: string) =>
  `tank = 0\ntotal = 0\nfor day in days:\n${update}\n    jets = jets_for(tank)\n    total = total + jets\n    print(tank, jets)\n    for i in range(jets):\n        forward()\nprint("total", total)`;

export const ISLAND_87: LevelDef[] = [
  {
    kind: "predict",
    title: "Which x?",
    tag: "Tutorial",
    theme: "forest",
    mission:
      "Welcome to Scope Springs! Names here point to boxes, and some boxes are shared. Read the program slowly and type every line it prints.",
    learn: "A name you set inside a function is a new LOCAL box, so the global x is untouched. But b = a does not copy a list: both names point to the SAME list.",
    view: "py2",
    program:
      'x = 5\n\ndef splash():\n    x = 10\n    print("inside", x)\n\nsplash()\nprint("outside", x)\n\na = [1, 2]\nb = a\nb.append(3)\nprint(a, b)',
    ask: "output",
    heights: ["11111", "11111"],
    objects: ["E...F", "..P.."],
    hints: [
      "Inside splash( ), x = 10 makes a brand new local x. It disappears when the function ends.",
      "So the outside x is still 5. Now look at b = a: is that a new list, or a second name for the same list?",
      "b = a gives the list a second name. b.append(3) changes that one list, so a and b both show [1, 2, 3].",
    ],
    ai: {
      title: "Bugs love hidden changes",
      body:
        "Professional teams try to write code whose effects you can see from the outside. Functions that quietly change global variables or shared lists cause some of the hardest bugs to find, so many style guides say: avoid globals, and copy before you change.",
      question: "Why do teams avoid functions that secretly change global variables?",
      options: [
        "Global variables are deleted after every function call",
        "Other code can change unexpectedly, so bugs appear far from their cause",
        "Python doesn't allow global variables",
      ],
      answer: 1,
      why: "A hidden change in one place can break code somewhere else, and nothing in the calling line warns you. Clear inputs and outputs make code easier to test and trust.",
    },
  },
  {
    kind: "code",
    title: "Spring Spec",
    tag: "Practice",
    theme: "forest",
    python: true,
    py2: true,
    py2Tags: ["param", "error", "logic"],
    mission:
      "The rangers wrote the tests FIRST. Spec: water_level(rain, drain) is rain minus drain, but the spring basin is never below 0 and never above 5. Change the function until the four assert lines pass and it prints ALL PASS. Then each day's level floats Nano's raft that many squares.",
    learn: "Test-first: write the checks before the code. assert stops the program with an AssertionError the moment a check is False, so ALL PASS only prints when every check holds.",
    ...trails(
      { moves: "E7", vars: { days: [[3, 1], [1, 4], [8, 0]] }, out: ["ALL PASS", "2", "0", "5"] },
      { moves: "E6", vars: { days: [[5, 7], [9, 1], [2, 1]] }, out: ["ALL PASS", "0", "5", "1"] },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 17,
    starter: LEVEL_PROG("    # the spring is never below 0 and never above 5\n    return rain - drain"),
    solution: LEVEL_PROG("    level = rain - drain\n    if level < 0:\n        return 0\n    if level > 5:\n        return 5\n    return level"),
    mustFail: [
      // the first idea: just subtract (assert 2 and 3 fail)
      LEVEL_PROG("    return rain - drain"),
      // only the bottom edge handled (assert 3 fails)
      LEVEL_PROG("    if rain < drain:\n        return 0\n    return rain - drain"),
      // "fixing" the tests by deleting them: the days give the wrong levels
      LEVEL_PROG("    return rain - drain", 'print("ALL PASS")'),
    ],
    hints: [
      "Run it and read the error: which assert line stops the program? That test tells you which rule is missing.",
      "Work out level = rain - drain first. Then check the two edges: below 0, and above 5.",
      "level = rain - drain, then  if level < 0: return 0  and  if level > 5: return 5, and finally return level.",
    ],
    ai: {
      title: "Red, green, refactor",
      body:
        "Test-driven development (TDD) was made popular by Kent Beck around 2000. You write a test that fails (red), write just enough code to pass it (green), then tidy the code (refactor) while the tests keep you safe. Many teams use it so that every rule in the spec has a check.",
      question: "In test-driven development, what do you write first?",
      options: ["The finished program", "A test that fails because the code isn't written yet", "The user manual"],
      answer: 1,
      why: "A failing test first proves the test can catch a missing rule. When it turns green, you know your code made the difference.",
    },
  },
  {
    kind: "testlab",
    title: "Impostor Springs",
    tag: "Twist",
    theme: "forest",
    mission:
      "Four impostor robots copied spring_volume( ), and each one hides a bug. Write test cases with the right answers. A test catches an impostor when the impostor gets it wrong. Catch all four!",
    learn: "Good tests hunt for bugs on purpose: try zero, try a negative, try something past the limit, and try inputs where the order matters.",
    mode: "kill",
    spec: "spring_volume(side, depth) gives the water in a square pool: side × side × depth. If side or depth is below 0, it is a measuring mistake, so the answer is 0. The pool overflows above 100, so the answer is never more than 100.",
    signature: "spring_volume(side, depth) -> int",
    domain: {
      text: "side and depth are whole numbers from -5 to 12",
      args: [
        { type: "int", min: -5, max: 12, edges: [0, -1, 12] },
        { type: "int", min: -5, max: 12, edges: [0, -1, 12] },
      ],
    },
    reference: "def spring_volume(side, depth):\n    if side < 0 or depth < 0:\n        return 0\n    return min(side * side * depth, 100)",
    mutants: [
      {
        code: "def spring_volume(side, depth):\n    if side < 0 or depth < 0:\n        return 0\n    if depth == 0:\n        depth = 1\n    return min(side * side * depth, 100)",
        hint: "One impostor thinks a depth of 0 means 'not measured yet' and uses 1. Test a pool that is 0 deep.",
      },
      {
        code: "def spring_volume(side, depth):\n    return min(side * side * depth, 100)",
        hint: "One impostor forgot the measuring-mistake rule. Test a negative side, like -2.",
      },
      {
        code: "def spring_volume(side, depth):\n    if side < 0 or depth < 0:\n        return 0\n    return side * side * depth",
        hint: "One impostor forgot that the pool overflows. Test a big pool, more than 100.",
      },
      {
        code: "def spring_volume(side, depth):\n    if side < 0 or depth < 0:\n        return 0\n    return min(depth * depth * side, 100)",
        hint: "One impostor mixed up side and depth. Test a pool where side and depth are different.",
      },
    ],
    maxCases: 6,
    parCases: 3,
    solution: [
      { args: ["4", "0"], want: "0" },
      { args: ["-2", "3"], want: "0" },
      { args: ["11", "1"], want: "100" },
    ],
    starter: [{ args: ["2", "2"], want: "8" }],
    heights: ["11111", "11111"],
    objects: ["E...F", "..P.."],
    hints: [
      "The starter test uses side 2 and depth 2. Every impostor gets that one right! Try the edges of the spec instead.",
      "One test with depth 0, one with a negative side, and one pool bigger than 100. Is the swapped impostor caught yet?",
      "spring_volume(4, 0) is 0, spring_volume(-2, 3) is 0, and spring_volume(11, 1) is 100 (121 overflows). The last one also catches the swap, which gives 11.",
    ],
    ai: {
      title: "Mutation testing",
      body:
        "Professional teams test their tests. Mutation testing tools, such as mutmut for Python or Stryker for JavaScript, make tiny changes to the code, like changing < to <= or + to -, and run the tests again. A mutant that survives shows a gap in the tests.",
      question: "A mutant survives: every test still passes. What does that tell you?",
      options: ["The code is perfect", "The tests are missing a case that would notice that change", "The mutation tool is broken"],
      answer: 1,
      why: "If the code can change and no test notices, a real bug in that spot would slip through too. Add a test that catches it.",
    },
  },
  {
    kind: "code",
    title: "Shared Map Mix-up",
    tag: "Debug",
    theme: "forest",
    python: true,
    py2: true,
    py2Tags: ["list", "param"],
    mission:
      "The rangers keep the old trail map and make a new map with one more spring. But after add_spring runs, the OLD map has the new spring too, and Nano walks too far! Make add_spring pure: copy the list, add the name to the copy, and return it.",
    learn: "A list passed into a function is not copied: the function gets a second name for the caller's list. A pure function copies first, changes the copy, and returns it.",
    ...trails(
      { moves: "E2 S3", vars: { old_map: ["Moss Pool", "Fern Falls"], spring: "Echo Spring" }, out: ["old ['Moss Pool', 'Fern Falls']", "new ['Moss Pool', 'Fern Falls', 'Echo Spring']"] },
      { moves: "E3 S4", vars: { old_map: ["Bubble Brook", "Glow Well", "Owl Pond"], spring: "Mist Spring" }, out: ["old ['Bubble Brook', 'Glow Well', 'Owl Pond']", "new ['Bubble Brook', 'Glow Well', 'Owl Pond', 'Mist Spring']"] },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 12,
    starter: ADD_SPRING("    springs.append(name)\n    return springs"),
    solution: ADD_SPRING("    new = springs.copy()\n    new.append(name)\n    return new"),
    mustFail: [
      // a "copy" that is only a second name for the same list
      ADD_SPRING("    new = springs\n    new.append(name)\n    return new"),
      // copying AFTER the change is too late
      ADD_SPRING("    springs.append(name)\n    return springs.copy()"),
      // a real copy, but nothing comes back
      ADD_SPRING("    new = springs.copy()\n    new.append(name)"),
    ],
    hints: [
      "Look at what print(\"old\", ...) shows. Which line in add_spring changes the list the caller passed in?",
      "springs.append(name) changes the caller's own list. Make a copy with springs.copy( ) first and change only the copy.",
      "new = springs.copy()  then  new.append(name)  then  return new.",
    ],
    ai: {
      title: "Regression tests",
      body:
        "When professional teams fix a bug, they also add a test that would have caught it, called a regression test. The whole test suite runs on every change, so if anyone brings the bug back later, a test fails straight away.",
      question: "You fixed the shared-map bug. Which test would guard against it coming back?",
      options: [
        "Check that add_spring returns the new list AND that the old list is unchanged",
        "Check that add_spring has 2 inputs",
        "No test is needed once a bug is fixed",
      ],
      answer: 0,
      why: "The bug was the old list changing. A test that checks the old list after the call catches exactly that mistake if it ever returns.",
    },
  },
  {
    kind: "code",
    title: "Fountain Refactor",
    tag: "Boss",
    theme: "forest",
    python: true,
    py2: true,
    py2Tags: ["param", "error", "var"],
    mission:
      "Boss! The fountain program works, but its functions change the globals tank, jets and total everywhere, and the test bench can't call them. Refactor into pure functions: add_rain(tank, rain), serve(tank, cups) and jets_for(tank) take inputs and return answers. The three assert tests must pass, the output must stay the same, and Nano's backpack holds only 20 lines.",
    learn: "Refactoring changes how code is built without changing what it does. Pure functions (inputs in, answer out, no globals) are shorter, reusable and easy to test directly.",
    ...trails(
      { moves: "E9", vars: { days: [[8, 2], [15, 3], [4, 9], [6, 0]] }, out: ["6 1", "17 3", "11 2", "17 3", "total 9"] },
      { moves: "E12", vars: { days: [[20, 0], [3, 12], [9, 4], [2, 3], [5, 1]] }, out: ["20 4", "8 1", "13 2", "12 2", "16 3", "total 12"] },
      { moves: "E2", vars: { days: [[4, 6], [12, 1], [25, 18]] }, out: ["0 0", "11 2", "2 0", "total 2"] },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 20,
    parRequired: true,
    starter: GLOBAL_FOUNTAIN(`# the test bench calls the functions directly:\n${FOUNTAIN_TESTS}\n`),
    solution: PURE_FNS + FOUNTAIN_TESTS + PURE_LOOP("    tank = add_rain(tank, day[0])\n    tank = serve(tank, day[1])"),
    mustFail: [
      // the old global program: right answers, but far too long (and the tests can't call it)
      GLOBAL_FOUNTAIN(""),
      // pure functions, but the answers they return are thrown away
      PURE_FNS + FOUNTAIN_TESTS + PURE_LOOP("    add_rain(tank, day[0])\n    serve(tank, day[1])"),
    ],
    hints: [
      "Run it: the first assert crashes because the old add_rain only takes one input. Each function should get tank as an input and RETURN the new value.",
      "No global lines are needed. add_rain never goes above 20 and serve never below 0: min( ) and max( ) make each one a single return line. Keep tank and total in the main program.",
      "return min(tank + rain, 20), return max(tank - cups, 0) and return tank // 5. In the loop: tank = add_rain(tank, day[0]) and tank = serve(tank, day[1]), then jets = jets_for(tank), add jets to total, print and float.",
    ],
    ai: {
      title: "Tests guard every change",
      body:
        "In continuous integration (CI), every change is tested automatically before it joins the main code. That is what makes a big refactor safe. AI coding assistants now write a lot of code, and teams check AI-written code with the same tests, because it can look right and still be wrong.",
      question: "An AI assistant rewrites your fountain functions in a new style. What should you do before you use them?",
      options: [
        "Trust it, because AI code is always correct",
        "Run the tests, and read the code to understand it",
        "Delete the tests so they can't fail",
      ],
      answer: 1,
      why: "AI tools can make confident mistakes. Tests show whether the behaviour stayed the same, and reading the code means you can still explain and fix it.",
    },
  },
];
