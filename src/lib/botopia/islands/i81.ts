// Island 81 "Guess Grotto" (G8, island 7 of 11: Python World 2: Functions, Lists, Text and Data).
// Topic: Halving search: guess the number, count the steps, compare with linear
// Strands: ALG, MTH, PRG. Theme: mine. Full brief: docs/botopia-islands.json ("81").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 81.
//   1. Tutorial (NEW_KIND:predict, predict-output): Count mode: secret = 37, low, high = 1, 100, mid = (low + high) // 2 with 'higher'/'lower'. Predict how many guesses it takes.
//   2. Practice (py2, fill-gap): Complete while low <= high (low = mid + 1, high = mid - 1) so it prints each guess and 'FOUND in N'; 3 secrets.
//   3. Twist (py2, write-program): For secrets 7, 63 and 99, count linear guessing and halving; print 'secret linear halving' rows.
//   4. Debug (py2, fix-bug): low = mid instead of low = mid + 1 sticks on some secrets (step-limit clue). Find the secret that triggers it, then fix the line.
//   5. Boss (py2, mini-project): check(i) is a provided function that costs about 100 ticks per call. Find a target in a sorted list of 200 depths: a linear scan runs out of ticks (mustFail), halving passes. Print each mid checked, or -1.
import type { LevelDef, PyData } from "../levels.ts";
import { trail, trails } from "./trail.ts";

// ---------------------------------------------------------------- Practice: one tunnel block per guess
const PRACTICE_TOP = `low = 1
high = 100
count = 0
while low <= high:
    mid = (low + high) // 2
    count += 1
    forward()
    print(mid)
    if mid == secret:
        break
    if mid < secret:`;
const PRACTICE_SOLUTION = `${PRACTICE_TOP}
        low = mid + 1
    else:
        high = mid - 1
print("FOUND in", count)`;

// ---------------------------------------------------------------- Debug: the search that gets stuck
const debugSearch = (lowLine: string, loop = "while low <= high:") => `while not at_flag():
    forward()
low = 1
high = 100
guesses = 0
${loop}
    mid = (low + high) // 2
    guesses += 1
    if mid == secret:
        print("FOUND", mid, "in", guesses)
        break
    if mid < secret:
        ${lowLine}
    else:
        high = mid - 1`;

// ---------------------------------------------------------------- Boss: a sorted shaft of depths
/** n depths, sorted from shallow to deep, with uneven gaps (so no formula can skip the checks) */
function depths(n: number, start: number, seed: number): number[] {
  const out: number[] = [];
  let d = start;
  for (let i = 0; i < n; i++) {
    d += 1 + ((i * 7 + seed) % 5);
    out.push(d);
  }
  return out;
}
/** the mids a correct halving search prints, then the answer (index or -1) */
function halvingOut(data: number[], target: number): string[] {
  const out: string[] = [];
  let low = 0;
  let high = data.length - 1;
  let answer = -1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    out.push(String(mid));
    if (data[mid] === target) {
      answer = mid;
      break;
    }
    if (data[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return [...out, String(answer)];
}
const SHAFT_A = depths(200, 10, 3);
const SHAFT_B = depths(200, 4, 1);
const SHAFT_C = depths(150, 20, 4);
const TARGET_A = SHAFT_A[196]; // deep in the shaft: a scan from the top runs out of time
const TARGET_B = SHAFT_B[120] + 1; // between two depths: not in the shaft at all
const TARGET_C = SHAFT_C[41];
const shaftMap = (moves: string, data: number[], target: number) => ({
  ...trail({ moves, vars: { n: data.length, target }, out: halvingOut(data, target) }),
  oracle: { name: "check", data: data as PyData[], cost: 100 },
});
const BOSS_SOLUTION = `while not at_flag():
    forward()
low = 0
high = n - 1
answer = -1
while low <= high:
    mid = (low + high) // 2
    print(mid)
    depth = check(mid)
    if depth == target:
        answer = mid
        break
    if depth < target:
        low = mid + 1
    else:
        high = mid - 1
print(answer)`;

export const ISLAND_81: LevelDef[] = [
  {
    kind: "predict",
    title: "Thirty-Seven in the Dark",
    tag: "Tutorial",
    theme: "mine",
    mission:
      "Welcome to Guess Grotto! A secret number from 1 to 100 hides in the rock. Nano always guesses the middle of what is left, then hears 'higher' or 'lower'. Nano digs one tunnel block per guess. How many blocks will Nano dig?",
    learn: "Halving search: guess the middle, mid = (low + high) // 2, then throw away the half that can't hold the secret. Every guess cuts the range in half.",
    view: "py2",
    program: `secret = 37
low, high = 1, 100
mid = 0
while mid != secret:
    mid = (low + high) // 2
    forward()
    if mid < secret:
        print(mid, "higher")
        low = mid + 1
    elif mid > secret:
        print(mid, "lower")
        high = mid - 1
print("FOUND", mid)`,
    ask: "count",
    metric: "moves",
    heights: ["........", ".1111111", "........", ".11.....", "........"],
    objects: ["........", ".E.....F", "........", ".P......", "........"],
    hints: [
      "Start with low = 1 and high = 100. The first guess is (1 + 100) // 2. Is it too high or too low for 37?",
      "50 is too high, so high becomes 49. The next guess is (1 + 49) // 2 = 25. Now which way?",
      "25 is too low, so low becomes 26. Work out (26 + 49) // 2 and count every guess, including the last one.",
    ],
    ai: {
      title: "Twenty questions, a billion pages",
      body:
        "A search engine keeps its index sorted, a bit like a giant dictionary. Halving a sorted list of about a billion entries takes only about 30 steps, because thirty 2s multiplied together make just over a billion.",
      question: "About how many halving guesses find one item in a sorted list of a million?",
      options: ["About 20", "About 1,000", "About 500,000"],
      answer: 0,
      why: "Twenty 2s multiplied together make 1,048,576, so 20 halvings shrink a million items down to one. Counting one by one could take a million guesses.",
    },
  },
  {
    kind: "code",
    title: "Move the Walls",
    tag: "Practice",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["algo", "var"],
    mission:
      "Three caves, three secret numbers from 1 to 100. The search is almost built: Nano digs one block per guess and prints it. Only the two lines that move the walls are missing. Fill them in so Nano stops on the flag and prints 'FOUND in' and the number of guesses.",
    learn: "low and high are the walls of the search. Too low? low = mid + 1. Too high? high = mid - 1. The + 1 and - 1 skip mid, because mid is already checked.",
    ...trails(
      { moves: "E3", vars: { secret: 88 }, out: ["50", "75", "88", "FOUND in 3"] },
      { moves: "E5", vars: { secret: 3 }, out: ["50", "25", "12", "6", "3", "FOUND in 5"] },
      { moves: "E7", vars: { secret: 70 }, out: ["50", "75", "62", "68", "71", "69", "70", "FOUND in 7"] },
    ),
    palette: ["F", "while", "ifelse"],
    par: 15,
    starter: `${PRACTICE_TOP}
        pass  # too low: move the low wall just past mid
    else:
        pass  # too high: move the high wall just below mid
print("FOUND in", count)`,
    solution: PRACTICE_SOLUTION,
    mustFail: [
      // the walls move the wrong way
      PRACTICE_SOLUTION.replace("low = mid + 1", "TMP").replace("high = mid - 1", "low = mid + 1").replace("TMP", "high = mid - 1"),
      // the walls move onto mid instead of past it
      PRACTICE_SOLUTION.replace("low = mid + 1", "low = mid").replace("high = mid - 1", "high = mid"),
    ],
    hints: [
      "If mid is smaller than the secret, the secret is somewhere above mid. Which wall should move?",
      "Too low means the low wall moves up to just past mid. Too high means the high wall moves down to just below mid.",
      "Replace the first pass with  low = mid + 1  and the second pass with  high = mid - 1",
    ],
    ai: {
      title: "The index is built before you ask",
      body:
        "Search engines send out programs called crawlers that visit web pages and copy their words. They build an index long before you search, so when you press Enter they only look things up in it.",
      question: "When does a search engine read most of the pages it shows you?",
      options: ["Before you search, while it builds its index", "At the moment you press Enter", "Never: it guesses the answers"],
      answer: 0,
      why: "Reading the whole web after you press Enter would take far too long. The slow work (crawling and indexing) happens ahead of time, so the lookup itself is fast.",
    },
  },
  {
    kind: "code",
    title: "Race of the Two Diggers",
    tag: "Twist",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["algo", "param", "list"],
    mission:
      "Two diggers race to find each secret from 1 to 100. Linear Lin guesses 1, 2, 3 ... in order. Halving Hal guesses the middle every time. For each secret in secrets, Nano walks one block and prints a row: the secret, Lin's guesses and Hal's guesses.",
    learn: "Count steps to compare algorithms. Linear search can take up to 100 guesses for 100 numbers; halving never needs more than 7. Reset your counters for every new secret!",
    ...trails(
      { moves: "E3", vars: { secrets: [7, 63, 99] }, out: ["7 7 6", "63 63 6", "99 99 6"] },
      { moves: "S4", vars: { secrets: [50, 1, 100, 33] }, out: ["50 50 1", "1 1 6", "100 100 7", "33 33 7"] },
      { moves: "E2", vars: { secrets: [12, 88] }, out: ["12 12 3", "88 88 3"] },
    ),
    palette: ["F", "rep", "while", "ifelse", "fn"],
    par: 22,
    solution: `def linear(secret):
    steps = 0
    for guess in range(1, 101):
        steps += 1
        if guess == secret:
            return steps

def halving(secret):
    low = 1
    high = 100
    steps = 0
    while low <= high:
        mid = (low + high) // 2
        steps += 1
        if mid == secret:
            return steps
        if mid < secret:
            low = mid + 1
        else:
            high = mid - 1

for secret in secrets:
    forward()
    print(secret, linear(secret), halving(secret))`,
    mustFail: [
      // the counters are set to 0 only once, so every row adds on to the last one
      `lin = 0
hal = 0
for secret in secrets:
    forward()
    for guess in range(1, 101):
        lin += 1
        if guess == secret:
            break
    low = 1
    high = 100
    while low <= high:
        mid = (low + high) // 2
        hal += 1
        if mid == secret:
            break
        if mid < secret:
            low = mid + 1
        else:
            high = mid - 1
    print(secret, lin, hal)`,
    ],
    hints: [
      "Write two small functions, linear(secret) and halving(secret), that each count guesses and return the count.",
      "linear: a for loop over range(1, 101) that adds 1 each guess and returns when guess == secret. halving: your loop from Move the Walls, returning steps when mid == secret.",
      "Main part:  for secret in secrets:  then  forward()  and  print(secret, linear(secret), halving(secret))",
    ],
    ai: {
      title: "Fast enough to feel instant",
      body:
        "People notice delays of a few tenths of a second. Search engines answer in well under a second because their methods grow slowly: when the index doubles in size, a halving search needs just one more step.",
      question: "A sorted list doubles from 100 to 200 items. How many more halving steps can it need?",
      options: ["One more", "Twice as many", "100 more"],
      answer: 0,
      why: "One extra guess cuts 200 down to 100, and from there it is the same search as before. That slow growth is what makes halving so powerful on huge data.",
    },
  },
  {
    kind: "code",
    title: "The Stuck Shovel",
    tag: "Debug",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["algo", "logic"],
    mission:
      "Nano's search works in some caves, but in one cave the shovel gets stuck and Nano runs out of time. Run it to find which cave (and which secret) breaks it. Then find out why, and fix the one wrong line.",
    learn: "A halving loop must shrink the range every time. low = mid can leave low and high stuck one apart, so mid never changes. low = mid + 1 always makes progress.",
    ...trails(
      { moves: "S3", vars: { secret: 43 }, out: ["FOUND 43 in 4"] },
      { moves: "E4", vars: { secret: 68 }, out: ["FOUND 68 in 4"] },
      { moves: "S5", vars: { secret: 61 }, out: ["FOUND 61 in 7"] },
    ),
    palette: ["F", "while", "ifelse"],
    par: 15,
    starter: debugSearch("low = mid"),
    solution: debugSearch("low = mid + 1"),
    mustFail: [
      // a "fix" of the loop instead of the wall: it stops one guess too early and never checks 61
      debugSearch("low = mid + 1", "while low < high:"),
    ],
    hints: [
      "Run it and note the cave that runs out of time. Add print(mid) inside the loop for a moment: which guess keeps coming back?",
      "Secret 61: soon low is 60 and high is 61. Then mid = (60 + 61) // 2 = 60, too low, and low = mid keeps low at 60. Nothing changes!",
      "mid is already checked, so the low wall must move past it: change  low = mid  to  low = mid + 1",
    ],
    ai: {
      title: "Halving needs order",
      body:
        "Halving only works because the list is sorted: if the middle is too small, everything before it is too small as well. A search engine keeps its index in order so every lookup can throw half away safely.",
      question: "What can go wrong if you use halving on a list that is NOT sorted?",
      options: ["It can throw away the half that holds the answer", "Nothing, it still works", "It becomes faster"],
      answer: 0,
      why: "Without order, 'too small' tells you nothing about the other items, so the answer may be in the half you threw away. Sort first, then halve.",
    },
  },
  {
    kind: "code",
    title: "The Deep Shaft Probe",
    tag: "Boss",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["algo", "var", "logic"],
    mission:
      "Walk to the probe at the end of the tunnel. The shaft has n rock layers, numbered 0 to n - 1, sorted from shallow to deep. check(i) lowers the probe to layer i and gives its depth, but each check costs 100 ticks! Find the layer whose depth is target. Print every mid you check, then the layer number, or -1 if no layer has that depth.",
    learn: "When every look is expensive, halving wins: 8 checks instead of up to 200. It only works because the layers are sorted. Keep low and high as indexes (0 to n - 1) and print -1 when the range runs out.",
    ...shaftMap("E3", SHAFT_A, TARGET_A),
    tests: [shaftMap("N4", SHAFT_B, TARGET_B), shaftMap("W5", SHAFT_C, TARGET_C)],
    palette: ["F", "while", "ifelse"],
    par: 17,
    solution: BOSS_SOLUTION,
    mustFail: [
      // the linear scan from the top layer: 100 ticks per check runs out of time deep in the shaft
      `while not at_flag():
    forward()
answer = -1
for i in range(n):
    if check(i) == target:
        answer = i
        break
print(answer)`,
      // forgets the case where the target is missing: it only prints the mids
      BOSS_SOLUTION.replace("answer = -1\n", "").replace("        answer = mid\n", "").replace("print(answer)", "print(mid)"),
    ],
    hints: [
      "Start with low = 0 and high = n - 1, and answer = -1 in case the depth is not there. Call check(mid) only once per guess.",
      "In the loop: mid = (low + high) // 2, print(mid), depth = check(mid). If depth == target, save mid and break. Otherwise move a wall.",
      "depth < target means the target is deeper: low = mid + 1. Else high = mid - 1. After the loop,  print(answer).",
    ],
    ai: {
      title: "Who decides what comes first?",
      body:
        "A search engine splits its huge index across thousands of computers, asks them all at once and keeps answers to popular questions ready. Then it ranks the results, and most people only click the first few.",
      question: "Ranking rules decide what millions of people see first. Who should set them?",
      options: ["Only the company that runs the search engine", "The company, with public rules others can check", "Each user, by choosing their own settings"],
      answer: -1,
      why: "There is no single right answer. Ranking shapes what people learn and buy, so many countries now ask big platforms to explain how their ranking works.",
      whyEach: [
        "The company knows its system best, but nobody outside can check whether the order is fair.",
        "Clear public rules let researchers and users spot unfair ranking, while the company still runs the system.",
        "Personal settings give people control, but many people never change them, and they can trap you in your own bubble.",
      ],
    },
  },
];
