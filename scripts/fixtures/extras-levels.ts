// Sample levels for the engine extras and the Test Lab kind. They are NOT in any island: only
// scripts/verify-botopia.mjs uses them, so every new check runs on real data (and on broken copies).
import type { AiCard, BotLevel, PyData } from "../../src/lib/botopia/levels.ts";

const AI: AiCard = {
  title: "Testing keeps AI honest",
  body: "AI models are tested on examples they have never seen, just like your tests try inputs the code was not written for.",
  question: "Why test on new examples?",
  options: ["To see if it really works", "To make it slower"],
  answer: 0,
  why: "A model that only works on the examples it learned from has not really learned.",
};
const HINTS: [string, string, string] = ["Read the mission again.", "Try a small example first.", "Look at what changes between maps."];
const base = { tag: "Practice" as const, learn: "A sample level for the verifier.", hints: HINTS, ai: AI, island: 0, idx: 0 };
/** a small lab island (labs show the map behind the panel) */
const LAB_MAP = { heights: ["1111", "1111"], objects: ["N...", "..P."] };

/** guess(x) answers for a secret number: "higher" below it, "yes" on it, "lower" above it */
const guesses = (n: number, secret: number): PyData[] => Array.from({ length: n + 1 }, (_, i) => (i < secret ? "higher" : i > secret ? "lower" : "yes"));

const BINARY = `while not at_flag():
    forward()
lo = 1
hi = n
while lo <= hi:
    mid = (lo + hi) // 2
    g = guess(mid)
    if g == "yes":
        break
    if g == "higher":
        lo = mid + 1
    else:
        hi = mid - 1
print(mid)`;

export const EXTRA_FIXTURES: BotLevel[] = [
  // ---------------------------------------------------------------- Test Lab
  {
    ...base,
    n: 9001,
    kind: "testlab",
    title: "Leap Year Lab",
    mission: "Write tests that catch every broken leap-year robot.",
    ...LAB_MAP,
    mode: "kill",
    spec: "is_leap(year) gives True for a leap year: divisible by 4, except years divisible by 100, unless they are also divisible by 400.",
    signature: "is_leap(year) -> bool",
    domain: { text: "a year from 1 to 3000", args: [{ type: "int", min: 1, max: 3000, edges: [1900, 2000, 2024] }] },
    reference: "def is_leap(year):\n    if year % 400 == 0:\n        return True\n    if year % 100 == 0:\n        return False\n    return year % 4 == 0",
    mutants: [
      { code: "def is_leap(year):\n    if year % 100 == 0:\n        return False\n    return year % 4 == 0", hint: "One robot forgot the 400 rule. Test a year like 2000." },
      { code: "def is_leap(year):\n    if year % 400 == 0:\n        return True\n    return year % 4 == 0", hint: "One robot forgot the 100 rule. Test a year like 1900." },
      {
        code: "def is_leap(year):\n    if year % 400 == 0:\n        return True\n    if year % 100 == 0:\n        return False\n    return year % 2 == 0",
        hint: "One robot thinks every even year is a leap year. Test an even year like 2022.",
      },
    ],
    maxCases: 6,
    parCases: 3,
    solution: [
      { args: ["2000"], want: "True" },
      { args: ["1900"], want: "False" },
      { args: ["2022"], want: "False" },
    ],
  },
  {
    ...base,
    n: 9002,
    kind: "testlab",
    title: "Total Trouble",
    mission: "total(xs) adds up a list. Catch the four broken copies.",
    ...LAB_MAP,
    mode: "kill",
    spec: "total(xs) gives the sum of all the numbers in the list xs. The total of an empty list is 0.",
    signature: "total(xs) -> int",
    domain: { text: "a list of up to 6 whole numbers from -9 to 9", args: [{ type: "list", min: -9, max: 9, maxLen: 6 }] },
    reference: "def total(xs):\n    t = 0\n    for x in xs:\n        t += x\n    return t",
    mutants: [
      { code: "def total(xs):\n    t = xs[0]\n    for x in xs[1:]:\n        t += x\n    return t", hint: "One robot thinks every list has a first item. Test an empty list: []" },
      { code: "def total(xs):\n    t = 0\n    for x in xs:\n        if x > 0:\n            t += x\n    return t", hint: "One robot skips negative numbers. Put a negative number in a test." },
      { code: "def total(xs):\n    t = 0\n    for i in range(len(xs) - 1):\n        t += xs[i]\n    return t", hint: "One robot forgets the last item. Test a list that does not end with 0." },
      { code: "def total(xs):\n    t = 0\n    for x in xs:\n        t = x\n    return t", hint: "One robot keeps only the last number. Test a list with two or more numbers." },
    ],
    maxCases: 5,
    parCases: 2,
    solution: [
      { args: ["[]"], want: "0" },
      { args: ["[-3, 4, 5]"], want: "6" },
    ],
    starter: [{ args: ["[1, 2]"], want: "3" }],
  },
  {
    ...base,
    n: 9003,
    kind: "testlab",
    title: "Biggest Claim",
    mission: "Bolt says its my_max works on every list. Prove it wrong with one input!",
    ...LAB_MAP,
    mode: "break",
    spec: "my_max(xs) should give the biggest number in the list xs.",
    claim: "my_max(xs) always gives the biggest number of any list that has at least one number.",
    signature: "my_max(xs) -> int",
    domain: { text: "a list of 1 to 5 whole numbers from -9 to 9", args: [{ type: "list", min: -9, max: 9, minLen: 1, maxLen: 5 }] },
    reference: "def my_max(xs):\n    best = 0\n    for x in xs:\n        if x > best:\n            best = x\n    return best",
    violates: "def violates(xs, out):\n    return out != max(xs)",
    maxCases: 4,
    parCases: 1,
    solution: [{ args: ["[-3, -5]"] }],
  },

  // ---------------------------------------------------------------- blocks: counter, backpack (parRequired), mustFail
  {
    ...base,
    n: 9004,
    kind: "code",
    title: "Tally Trail Sample",
    mission: "Count every step Nano takes to the flag.",
    heights: ["11111"],
    objects: ["E...F"],
    counterGoal: 4,
    tests: [{ heights: ["1111111"], objects: ["E.....F"], counterGoal: 6 }],
    palette: ["F", "until", "count"],
    par: 3,
    solution: "while not at_flag():\n    forward()\n    counter += 1",
    mustFail: ["while not at_flag():\n    forward()", "for i in range(4):\n    forward()\n    counter += 1"],
  },
  {
    ...base,
    n: 9005,
    kind: "code",
    title: "Backpack Sample",
    mission: "Nano's backpack holds only 2 blocks. Walk 6 steps to the flag.",
    heights: ["1111111"],
    objects: ["E.....F"],
    palette: ["F", "rep"],
    par: 2,
    parRequired: true,
    solution: "for i in range(6):\n    forward()",
    mustFail: ["forward()\nforward()\nforward()\nforward()\nforward()\nforward()"],
  },

  // ---------------------------------------------------------------- py2: oracle and open checker
  {
    ...base,
    n: 9006,
    kind: "code",
    title: "Guess Grotto Sample",
    mission: "Find the secret number with guess(x), then walk to the flag and print it. Every guess costs 100 ticks!",
    heights: ["11"],
    objects: ["EF"],
    vars: { n: 1000 },
    out: ["737"],
    oracle: { name: "guess", data: guesses(1000, 737), cost: 100 },
    tests: [{ heights: ["111"], objects: ["E.F"], vars: { n: 900 }, out: ["123"], oracle: { name: "guess", data: guesses(900, 123), cost: 100 } }],
    palette: ["F", "while", "if"],
    python: true,
    py2: true,
    py2Tags: ["var", "algo"],
    par: 14,
    solution: BINARY,
    mustFail: ['while not at_flag():\n    forward()\nx = 1\nwhile guess(x) != "yes":\n    x += 1\nprint(x)'],
  },
  {
    ...base,
    n: 9007,
    kind: "code",
    title: "Showcase Sample",
    mission: "Free build: reach the flag with your own function and a for loop. Print anything you like!",
    heights: ["1111"],
    objects: ["E..F"],
    palette: ["F", "rep", "fn"],
    python: true,
    py2: true,
    py2Tags: ["param"],
    check: { reach: true, uses: ["for", "def"] },
    par: 5,
    solution: 'def step(n):\n    for i in range(n):\n        forward()\nprint("Look at me!")\nstep(3)',
    mustFail: ["forward()\nforward()\nforward()"],
  },
];
