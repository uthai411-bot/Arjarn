// Island 96 "Prediction Pond" (G10, island 1 of 11: Code Craft 1: Tracing, Sorting, Codes and Objects).
// Topic: Trace tables, predicting output, and writing tests as predictions
// Strands: DBG, PRG, ALG. Theme: meadow. Full brief: docs/botopia-islands.json ("96").
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode: an 8-line loop over nums = [4,7,2,9] updates total and count; the first two rows are filled. Complete the table in your head.
//   2. Practice (NEW_KIND:predict, predict-output): Text view (OCR-style pseudocode: 'for i = 0 to len-1 ... next i') with a py2 reference. Predict the tallest tower and its index, then translate it in the next level.
//   3. Twist (NEW_KIND:testlab, test-cases): Testlab kill mode: steps_to_flag(moves) counts 'F' letters. Write up to 5 cases (normal, empty, all turns, lowercase) that kill 3 mutants.
//   4. Debug (py2, fix-bug): A binary search has 'while lo < hi' (misses the last item) and 'lo = mid' (loops forever). Add print(lo, mid, hi), fix both, and Nano walks the found index.
//   5. Boss (py2, mini-project): final_position(moves) simulates x, y and facing for strings like 'FFRFLF' with a direction dict; print the predicted cell, then the real Nano must land on it.
//
// Adaptations (the verifier is the judge):
// - Tutorial: a py2 table reference may only add print lines, so the loop the child reads has no print of its
//   own; it is 7 lines (the 8th line of the brief is the print the game adds to make the table rows).
// - Practice: the Twist is a Test Lab, not a translation level, so the "translate it" step happens inside the
//   Practice level itself: the hints walk through the Python version (the py2 reference) line by line.
// - Debug: every printed line is checked on py2 levels, so the print(lo, mid, hi) trace IS the expected
//   output: the child adds it right under the mid line, and the trace of the fixed search must match.
import type { LevelDef } from "../levels.ts";
import { grid, trails } from "./trail.ts";

// ---------------------------------------------------------------- 1. Tutorial: trace table
const TALLY = `nums = [4, 7, 2, 9]
total = 0
count = 0
for n in nums:
    total = total + n
    if total > 10:
        count = count + 1`;

// ---------------------------------------------------------------- 2. Practice: exam-style pseudocode
const TOWERS_PSEUDO = `towers ← [3, 8, 5, 8, 6]
best ← towers[0]
pos ← 0
for i = 0 to len(towers) - 1
    if towers[i] > best then
        best ← towers[i]
        pos ← i
    endif
next i
print best, pos`;
const TOWERS_PY = `towers = [3, 8, 5, 8, 6]
best = towers[0]
pos = 0
for i in range(len(towers)):
    if towers[i] > best:
        best = towers[i]
        pos = i
print(best, pos)`;

// ---------------------------------------------------------------- 3. Twist: tests as predictions
const STEPS_REF = `def steps_to_flag(moves):
    steps = 0
    for c in moves:
        if c == "F" or c == "f":
            steps += 1
    return steps`;

// ---------------------------------------------------------------- 4. Debug: binary search with print-tracing
/** the binary search; `cond` is the loop test, `up` the line that moves lo up, `trace` adds the print */
const FIND = (cond: string, up: string, trace: boolean) => `def find(items, key):
    lo = 0
    hi = len(items) - 1
    while ${cond}:
        mid = (lo + hi) // 2
${trace ? "        print(lo, mid, hi)\n" : ""}        if items[mid] == key:
            return mid
        if items[mid] < key:
            ${up}
        else:
            hi = mid - 1
    return -1

spot = find(lockers, key)
for i in range(spot + 1):
    forward()`;

/** the lines print(lo, mid, hi) shows for the FIXED search */
function searchTrace(items: number[], key: number): string[] {
  const out: string[] = [];
  let lo = 0,
    hi = items.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    out.push(`${lo} ${mid} ${hi}`);
    if (items[mid] === key) return out;
    if (items[mid] < key) lo = mid + 1;
    else hi = mid - 1;
  }
  return out;
}
/** a straight jetty of lockers east of Nano; the flag is on the locker that holds the key */
function lockerMap(lockers: number[], key: number) {
  const spot = lockers.indexOf(key);
  const row = "S" + lockers.map((_, i) => (i === spot ? "F" : ".")).join("");
  return grid([row], "E", { vars: { lockers, key }, out: searchTrace(lockers, key) });
}
const LOCKERS: Array<[number[], number]> = [
  [[3, 6, 9, 12, 15, 18, 21], 21],
  [[5, 10, 20, 40, 80], 10],
  [[2, 4, 7, 11, 16, 22, 29, 37], 2],
];
const lockerMaps = LOCKERS.map(([l, k]) => lockerMap(l, k));

// ---------------------------------------------------------------- 5. Boss: simulate, check, act
const DIRS = "NESW";
/** turn a route of F / L / R (Nano starts facing north) into trail moves like "N2 E1 N1" */
function roadOf(route: string): string {
  let d = 0;
  const segs: Array<[string, number]> = [];
  for (const c of route) {
    if (c === "R") d = (d + 1) % 4;
    else if (c === "L") d = (d + 3) % 4;
    else if (segs.length && segs[segs.length - 1][0] === DIRS[d]) segs[segs.length - 1][1]++;
    else segs.push([DIRS[d], 1]);
  }
  return segs.map(([k, n]) => `${k}${n}`).join(" ");
}
/** what print(x, y, heading) shows: x counts steps east, y counts steps north */
function predicted(route: string): string {
  const step: Record<string, [number, number]> = { N: [0, 1], E: [1, 0], S: [0, -1], W: [-1, 0] };
  let d = 0,
    x = 0,
    y = 0;
  for (const c of route) {
    if (c === "R") d = (d + 1) % 4;
    else if (c === "L") d = (d + 3) % 4;
    else {
      x += step[DIRS[d]][0];
      y += step[DIRS[d]][1];
    }
  }
  return `${x} ${y} ${DIRS[d]}`;
}
const pond = (route: string) => ({ moves: roadOf(route), vars: { route }, out: [predicted(route)] });
const ROUTES = ["FFRFFLFRFF", "FFLFFFRFR", "FRFFRFFLFF"];

const STEP_DICT = 'STEP = {"N": (0, 1), "E": (1, 0), "S": (0, -1), "W": (-1, 0)}';
const TURNS_OK = 'RIGHT = {"N": "E", "E": "S", "S": "W", "W": "N"}\nLEFT = {"N": "W", "W": "S", "S": "E", "E": "N"}';
const TURNS_SWAPPED = 'RIGHT = {"N": "W", "W": "S", "S": "E", "E": "N"}\nLEFT = {"N": "E", "E": "S", "S": "W", "W": "N"}';
const SIMULATE = `def final_position(moves):
    x = 0
    y = 0
    heading = "N"
    for c in moves:
        if c == "F":
            x += STEP[heading][0]
            y += STEP[heading][1]
        elif c == "R":
            heading = RIGHT[heading]
        else:
            heading = LEFT[heading]
    return (x, y, heading)`;
const PREDICTIONS = `# tests written as predictions: they must pass before Nano moves
assert final_position("") == (0, 0, "N")
assert final_position("FRF") == (1, 1, "E")
assert final_position("LLFF") == (0, -2, "S")`;
const DRIVE = `for c in route:
    if c == "F":
        forward()
    elif c == "R":
        right()
    else:
        left()`;
const ACT = `x, y, heading = final_position(route)
print(x, y, heading)
${DRIVE}
assert facing() == heading`;

export const ISLAND_96: LevelDef[] = [
  {
    kind: "predict",
    title: "Pond Tally",
    tag: "Tutorial",
    mission:
      "Frogs hop onto lily pads with the numbers 4, 7, 2 and 9. This loop adds them up in total, and count counts how many laps end with total above 10. The first two rows of the trace table are filled in. Finish the last two rows in your head, then press Run to check.",
    learn: "A trace table has one column per variable and one row per lap of the loop. Fill it in line by line and you know exactly what the code does, without running it.",
    view: "py2",
    program: TALLY,
    reference: `${TALLY}\n    print(n, total, count)`,
    ask: "table",
    table: { cols: ["n", "total", "count"], fill: [2, 3] },
    question: "Fill in the rows for n = 2 and n = 9.",
    heights: ["11111"],
    objects: ["E...F"],
    hints: [
      "Each row is the end of one lap. Start from the row above: total and count keep their old values until a line changes them.",
      "Lap 3: n is 2, so total becomes 11 + 2. Is that new total above 10? Then count goes up by 1.",
      "Lap 3 ends with total 13 and count 2. For lap 4, add 9 to 13 and check total > 10 again.",
    ],
    ai: {
      title: "Trace before you trust",
      body:
        "AI coding assistants can write a loop in a second, and it often looks perfect. But looking right is not the same as being right. Programmers check new code, from a person or an AI, by tracing it on a small example like you just did.",
      question: "An AI writes a loop for your game. What is the best first step?",
      options: [
        "Trace it on a small example to see what it really does",
        "Use it straight away, because AI code is always correct",
        "Delete it, because AI code is always wrong",
      ],
      answer: 0,
      why: "AI code is neither always right nor always wrong. A quick trace on a tiny input shows you what it does, so you can decide if you can trust it.",
    },
  },
  {
    kind: "predict",
    title: "Tallest Lily",
    tag: "Practice",
    mission:
      "A scanned exam paper shows this pseudocode. It looks for the tallest lily tower and remembers where it is. Read it carefully and type exactly what it prints. Watch out: two towers are equally tall!",
    learn: "Exam pseudocode uses ← for assignment, 'for i = 0 to n' that INCLUDES n, and 'next i' to close the loop. In Python that loop is for i in range(n + 1).",
    view: "text",
    lang: "pseudocode",
    program: TOWERS_PSEUDO,
    reference: TOWERS_PY,
    ask: "output",
    question: "What does the program print? (two numbers with a space between them)",
    heights: ["111", "111"],
    objects: ["E..", "..F"],
    hints: [
      "Index counting starts at 0. Trace best and pos as i goes 0, 1, 2, 3, 4.",
      "The test is towers[i] > best, with a strict >. When i is 3, towers[3] is 8 and best is already 8. Is 8 > 8?",
      "In Python this is  for i in range(len(towers)):  with  if towers[i] > best:. The first 8 wins, so pos stays at the index of the FIRST tall tower.",
    ],
    ai: {
      title: "Explain it, then check it",
      body:
        "You can ask an AI to explain what a piece of code does, and that often helps. But the explanation is a prediction too, and it can be wrong, especially on edge cases like a tie. Your own trace is the referee.",
      question: "An AI says this program prints \"8 3\". How do you find out who is right?",
      options: ["Trust the AI, it read more code than me", "Trace the loop by hand or run it, and compare", "Pick the answer that looks nicer"],
      answer: 1,
      why: "A careful trace or a real run settles it. Here the strict > keeps the FIRST 8, so the answer is index 1, and the AI's guess would be wrong.",
    },
  },
  {
    kind: "testlab",
    title: "Step Checkers",
    tag: "Twist",
    mission:
      "Three robots wrote steps_to_flag(moves), and each one has a hidden bug. A test is a prediction you write down: for this input, the answer must be this. Write tests that catch all three broken robots.",
    learn: "A good test set mixes a normal case with edge cases: the empty input, an input with none of the thing you count, and inputs in a different case.",
    mode: "kill",
    spec: 'steps_to_flag(moves) counts Nano\'s steps forward: the number of "F" letters in moves. A lowercase "f" is a step too. "L" and "R" (or "l" and "r") are turns, not steps. No moves at all means 0 steps.',
    signature: "steps_to_flag(moves) -> int",
    domain: { text: "a text of 0 to 8 letters from F L R f l r", args: [{ type: "str", chars: "FLRflr", maxLen: 8 }] },
    reference: STEPS_REF,
    mutants: [
      {
        code: "def steps_to_flag(moves):\n    steps = 0\n    for c in moves:\n        steps += 1\n    return steps",
        hint: "One robot counts every letter, turns too. Try moves with turns in them, like \"LR\".",
      },
      {
        code: 'def steps_to_flag(moves):\n    steps = 0\n    for c in moves:\n        if c == "F":\n            steps += 1\n    return steps',
        hint: "One robot only knows capital letters. Put a lowercase \"f\" in a test.",
      },
      {
        code: 'def steps_to_flag(moves):\n    steps = 0\n    i = 0\n    while True:\n        if moves[i] == "F" or moves[i] == "f":\n            steps += 1\n        i += 1\n        if i == len(moves):\n            return steps',
        hint: "One robot looks at the first letter before checking if there is one. Test no moves at all: \"\"",
      },
    ],
    maxCases: 5,
    parCases: 2,
    solution: [
      { args: ['""'], want: "0" },
      { args: ['"FfR"'], want: "2" },
    ],
    starter: [{ args: ['"FFF"'], want: "3" }],
    heights: ["1111", "1111"],
    objects: ["N...", "..P."],
    hints: [
      "The starter test \"FFF\" passes for every robot, so it catches nobody. Think about inputs that are a bit unusual.",
      "Try the four classic kinds: a normal mix, the empty text \"\", only turns like \"LR\", and lowercase like \"ff\".",
      "\"\" with answer 0 catches the robot that crashes. One mixed test such as \"FfR\" with answer 2 catches the other two at once.",
    ],
    ai: {
      title: "Test the code you didn't write",
      body:
        "In a 2021 study, researchers asked GitHub Copilot to write programs for security-sensitive tasks, and about 40% of the programs it wrote had a security weakness. Tests do not care who wrote the code: they check it against what it should do.",
      question: "Why are tests extra useful for AI-written code?",
      options: [
        "They make the AI type faster",
        "They check the code against your own written predictions, even if you did not write the code",
        "They are not needed, because AI code never has bugs",
      ],
      answer: 1,
      why: "A test is your prediction, written down before you look. If the AI's code disagrees with it, you have found a bug before your users do.",
    },
  },
  {
    kind: "code",
    title: "Locker Hunt",
    tag: "Debug",
    python: true,
    py2: true,
    py2Tags: ["algo", "list", "print"],
    mission:
      "The pond keeper's lockers are sorted by number, and find() should use binary search to find the locker holding key. Nano then walks to it. But the search has two bugs: on one map it gives up too early, and on the others it never stops. Add print(lo, mid, hi) right under the mid line, read the trace, and fix both bugs.",
    learn: "Print-tracing: print the variables that control a loop on every lap. A lap that repeats with the same numbers means a loop that never ends; a loop that stops before lo meets hi misses an item.",
    ...lockerMaps[0],
    tests: lockerMaps.slice(1),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 16,
    starter: FIND("lo < hi", "lo = mid", false),
    solution: FIND("lo <= hi", "lo = mid + 1", true),
    mustFail: [
      FIND("lo <= hi", "lo = mid", true),
      FIND("lo < hi", "lo = mid + 1", true),
      FIND("lo <= hi", "lo = mid + 1", false),
    ],
    hints: [
      "Add print(lo, mid, hi) as the line right after mid = (lo + hi) // 2, then run map 1. Look at the last lines of the trace. Do they change?",
      "On map 1 the line 5 5 6 repeats forever. When items[mid] < key, mid is already too small, so lo must jump PAST it. And when lo equals hi, there is still one locker left to check.",
      "Change  lo = mid  to  lo = mid + 1  and  while lo < hi:  to  while lo <= hi:. Keep the print line: its trace is what the level checks.",
    ],
    ai: {
      title: "Even famous code has bugs",
      body:
        "In 2006 Joshua Bloch, who wrote the binary search in Java's own library, told the world it had a bug: for huge arrays, lo + hi could overflow. It had hidden for about nine years before it broke someone's program. Short code is not the same as correct code.",
      question: "Why is print(lo, mid, hi) a good way to find this kind of bug?",
      options: [
        "It makes the loop run faster",
        "It shows how the search range shrinks, so you see exactly where it gets stuck or stops too early",
        "It fixes the bug by itself",
      ],
      answer: 1,
      why: "A binary search must shrink lo..hi on every lap. The trace shows you the lap where it stops shrinking, or where it quits with a locker still unchecked.",
    },
  },
  {
    kind: "code",
    title: "Pond Crossing",
    tag: "Boss",
    python: true,
    py2: true,
    py2Tags: ["dict", "tuple", "algo", "string"],
    mission:
      "Nano crosses the pond along a route like \"FFRFFLF\" (F = forward, R = turn right, L = turn left), starting at (0, 0) facing north. First predict: write final_position(moves) to return (x, y, heading), where x counts steps east and y steps north. Your three test predictions must pass. Then print the predicted x y heading, drive the route, and the last line checks that the real Nano faces where you said.",
    learn: "Simulate, check, then act: model the robot with variables and direction dictionaries, test the model with written predictions, and only then let the real robot move.",
    ...trails(pond(ROUTES[0]), pond(ROUTES[1]), pond(ROUTES[2])),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 29,
    starter: `${STEP_DICT}\n# RIGHT and LEFT: for each heading, the heading after a turn\n\ndef final_position(moves):\n    x = 0\n    y = 0\n    heading = "N"\n    # walk through moves and update x, y and heading\n    return (x, y, heading)\n\n${PREDICTIONS}\n\n# print the prediction, then drive the route\n\nassert facing() == heading`,
    solution: `${STEP_DICT}\n${TURNS_OK}\n\n${SIMULATE}\n\n${PREDICTIONS}\n\n${ACT}`,
    mustFail: [
      // counts the F letters like the Twist, as if Nano never turns
      `${STEP_DICT}\n${TURNS_OK}\n\ndef final_position(moves):\n    y = 0\n    for c in moves:\n        if c == "F":\n            y += 1\n    return (0, y, "N")\n\n${ACT}`,
      // right and left mixed up: the prediction is a mirror image
      `${STEP_DICT}\n${TURNS_SWAPPED}\n\n${SIMULATE}\n\n${ACT}`,
      // just drives, never predicts
      DRIVE,
    ],
    hints: [
      "Make two dictionaries: RIGHT[\"N\"] is \"E\" (a right turn from north faces east), and LEFT[\"N\"] is \"W\". Fill in all four headings for each.",
      "In the loop: for \"F\" add STEP[heading][0] to x and STEP[heading][1] to y; for \"R\" set heading = RIGHT[heading]; for \"L\" use LEFT. Return (x, y, heading).",
      "After the asserts: x, y, heading = final_position(route), then print(x, y, heading), then a loop over route that calls forward(), right() or left() for each letter.",
    ],
    ai: {
      title: "Can you trust code you can't read?",
      body:
        "More and more code is written with AI help. Many teams have a simple rule: nobody merges code they can't explain, whoever wrote it. The person who ships the code is responsible for what it does, not the AI.",
      question: "Your team's game uses an AI-written function that nobody can explain, and it seems to work. What would you do?",
      options: [
        "Ship it, it seems to work",
        "Trace it and write tests until someone can explain it, then decide",
        "Rewrite it from scratch without looking",
      ],
      answer: -1,
      whyEach: [
        "Fast, but if it breaks nobody knows why, and you are still responsible for it.",
        "Slower today, but now the team understands and owns the code. This is what most professional teams do.",
        "Safe in a way, but you throw away work that might be fine. Tracing it first is usually quicker.",
      ],
      why: "There is no single right answer, but code you understand and have tested is code you can trust and fix.",
    },
  },
];
