// Island 129 "Midterm Market" (Y1, island 5 of 13: University Year 1: Foundations of Computer Science).
// Topic: Review: closures, proofs, induction and recursion mixed together
// Strands: DBG, ALG, MTH, PRG. Theme: city. Full brief: docs/botopia-islands.json ("129").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 129.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a closure counter, a fold and a tagged-tree function. Predict each output.
//   2. Practice (py2, trace-table): Print the invariant check for binary search (lo <= target index <= hi) at every step on 3 lists.
//   3. Twist (NEW_KIND:testlab, test-cases): Testlab break mode: find an input where a 'fast median' differs from the reference.
//   4. Debug (NEW_KIND:predict, predict-output): Tap-lines mode: a 30-line pull request has 2 seeded issues (mutating an argument, missing base case). Tap both; then fix them in the next level.
//   5. Boss (py2, fix-bug): Fix the two issues from the review level; hidden tests must pass.
//
// Build notes:
// - Debug: a tap_lines program must run without a Python error, so the pull request ships with its own
//   small test runner that catches the RecursionError and prints FAIL instead (like a CI report).
//   Nano walks one stall per green test, so the level is won only when all 3 tests pass.
// - Boss: the same pull request, now run on each market's own prices (the hidden tests are the extra
//   maps), plus two regression tests, one per bug, so the bugs can't come back.
import type { LevelDef } from "../levels.ts";
import { grid, trail, trails } from "./trail.ts";

// ---------------------------------------------------------------- 2. Practice: binary search with its invariant

const BSEARCH = (lo: string, check: string, atEnd: boolean) =>
  [
    "t = xs.index(target)",
    "lo = 0",
    "hi = len(xs) - 1",
    "found = -1",
    "while lo <= hi:",
    ...(atEnd ? [] : [`    print(lo, hi, ${check})`]),
    "    mid = (lo + hi) // 2",
    "    if xs[mid] == target:",
    "        found = mid",
    "        break",
    "    elif xs[mid] < target:",
    `        lo = ${lo}`,
    "    else:",
    "        hi = mid - 1",
    ...(atEnd ? [`print(lo, hi, ${check})`] : []),
    "for step in range(found + 1):",
    "    forward()",
  ].join("\n");

// ---------------------------------------------------------------- 4 + 5. The pull request under review

const MERGE = [
  "def merge(a, b):",
  "    out = []",
  "    i, j = 0, 0",
  "    while i < len(a) and j < len(b):",
  "        if a[i] <= b[j]:",
  "            out.append(a[i])",
  "            i += 1",
  "        else:",
  "            out.append(b[j])",
  "            j += 1",
  "    return out + a[i:] + b[j:]",
].join("\n");
const BASE_BUG = "if len(xs) == 0:";
const BASE_OK = "if len(xs) <= 1:";
const SORT_BUG = "prices.sort()";
const SORT_OK = "prices = merge_sort(prices)";
const MERGE_SORT = (base: string) =>
  `def merge_sort(xs):\n    ${base}\n        return xs\n    mid = len(xs) // 2\n    return merge(merge_sort(xs[:mid]), merge_sort(xs[mid:]))`;
const CHEAPEST = (body: string) => `def cheapest(prices, k):\n${body
  .split("\n")
  .map((l) => `    ${l}`)
  .join("\n")}\n    return prices[:k]`;

const REVIEW_PR = [
  "# Pull request #129: price tools for the market",
  MERGE,
  "",
  MERGE_SORT(BASE_BUG),
  "",
  CHEAPEST(SORT_BUG),
  "",
  "# the tests that came with the pull request",
  "prices = [40, 15, 60, 25]",
  "tests = [",
  '    ("sort", lambda: merge_sort([3, 1, 2]), [1, 2, 3]),',
  '    ("cheapest", lambda: cheapest(prices, 2), [15, 25]),',
  '    ("unchanged", lambda: prices, [40, 15, 60, 25]),',
  "]",
  "passed = 0",
  "for name, run, want in tests:",
  "    try:",
  "        got = run()",
  "    except RecursionError:",
  '        got = "RecursionError"',
  "    if got == want:",
  '        print("ok", name)',
  "        passed += 1",
  "    else:",
  '        print("FAIL", name)',
  "for step in range(passed):",
  "    forward()",
].join("\n");
const lineOf = (code: string, text: string) => code.split("\n").findIndex((l) => l.trim() === text) + 1;

const MEDIAN = "def median(prices):\n    s = merge_sort(prices)\n    return s[(len(s) - 1) // 2]";
const BOSS = (base: string, cheapestBody: string, regression: boolean) =>
  [
    MERGE,
    "",
    MERGE_SORT(base),
    "",
    CHEAPEST(cheapestBody),
    "",
    MEDIAN,
    "",
    "before = list(prices)",
    'print("cheapest", cheapest(prices, k))',
    "m = median(prices)",
    'print("median", m)',
    ...(regression
      ? ['print("unchanged", prices == before)', 'print("edge", merge_sort([]), merge_sort([7]))']
      : ["# TODO: the two regression tests from the review go here"]),
    "for step in range(prices.index(m) + 1):",
    "    forward()",
  ].join("\n");

/** a market street: Nano walks `n` stalls in direction `dir` to the median stall */
const market = (dir: string, prices: number[], k: number, cheap: number[], med: number) => ({
  moves: `${dir}${prices.indexOf(med) + 1}`,
  vars: { prices, k },
  out: [`cheapest [${cheap.join(", ")}]`, `median ${med}`, "unchanged True", "edge [] [7]"],
});

// ---------------------------------------------------------------- the island

export const ISLAND_129: LevelDef[] = [
  // ------------------------------------------------------------ 1. Tutorial: mixed reading
  {
    kind: "predict",
    title: "Midterm Warm-Up",
    tag: "Tutorial",
    theme: "city",
    mission:
      "Welcome to Midterm Market, where the first five islands of the year meet again! This review sheet mixes a closure, a fold and a recursive function on a tagged tree. Read it like an exam question and type the three lines it prints.",
    learn:
      "Mixed review: each closure keeps its OWN captured variable, a fold carries one accumulator through the list, and a recursive tree function adds up its base cases (the leaves) plus one per node.",
    view: "py2",
    program: [
      "def make_counter(start):",
      "    count = start",
      "    def tick():",
      "        nonlocal count",
      "        count += 1",
      "        return count",
      "    return tick",
      "",
      "a = make_counter(10)",
      "b = make_counter(0)",
      "a()",
      "a()",
      "b()",
      "print(a(), b())",
      "",
      "def fold(f, acc, xs):",
      "    for x in xs:",
      "        acc = f(acc, x)",
      "    return acc",
      "",
      "print(fold(lambda acc, x: acc * 10 + x, 0, [3, 1, 4]))",
      "",
      "def size(t):",
      '    if t[0] == "leaf":',
      "        return 1",
      "    return 1 + size(t[1]) + size(t[2])",
      "",
      'tree = ("node", ("leaf",), ("node", ("leaf",), ("leaf",)))',
      "print(size(tree))",
    ].join("\n"),
    ask: "output",
    ...grid(["#######", "#S...F#", "#.###.#", "#.....#", "#######"], "E"),
    hints: [
      "Take one part at a time. a and b are two different counters: each tick() changes only its own count.",
      "a() runs three times in total and starts from 10; b() runs twice from 0. The fold builds a number digit by digit: 0, then 3, then 31...",
      "The first line is 13 2. The fold gives 314. The tree has 3 leaves and 2 nodes, so size gives 5.",
    ],
    ai: {
      title: "Spaced review beats cramming",
      body:
        "In 1885 Hermann Ebbinghaus measured how fast he forgot lists of nonsense syllables: much was gone within a day. He also noticed that practice spread over several days lasted longer. Many later studies confirmed this spacing effect: short reviews spread out beat one long night of cramming.",
      question: "Your midterm is in two weeks. Which plan fits the research best?",
      options: [
        "Read everything once tonight and again the night before the exam",
        "Short review sessions every few days, revisiting older topics like these islands",
        "Study only the newest topic, because it is freshest",
      ],
      answer: 1,
      why: "Spaced review makes you recall a topic just as it starts to fade, which makes the memory stronger. That is why this island brings back closures, proofs and recursion together.",
    },
  },

  // ------------------------------------------------------------ 2. Practice: invariants in a trace
  {
    kind: "code",
    title: "Invariant Avenue",
    tag: "Practice",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["algo", "logic", "list"],
    mission:
      "The stalls on each street are sorted by price (xs), and Nano wants the stall that sells at price target. Write a binary search. At the START of every step, print lo, hi and the invariant check lo <= t <= hi, where t = xs.index(target) is the true answer. Then walk found + 1 stalls to the flag.",
    learn:
      "An invariant is a fact that is true before every loop step. For binary search it is lo <= t <= hi: the answer is always still inside the window. Printing the check at every step turns a proof idea into a trace you can read.",
    ...trails(
      { moves: "E4", vars: { xs: [3, 8, 12, 15, 21, 27, 30, 34, 41, 47], target: 15 }, out: ["0 9 True", "0 3 True", "2 3 True", "3 3 True"] },
      { moves: "S7", vars: { xs: [5, 9, 14, 20, 26, 33, 38], target: 38 }, out: ["0 6 True", "4 6 True", "6 6 True"] },
      {
        moves: "W10",
        vars: { xs: [2, 4, 7, 11, 16, 22, 29, 37, 46, 56, 67, 79], target: 56 },
        out: ["0 11 True", "6 11 True", "9 11 True", "9 9 True"],
      },
    ),
    palette: ["F", "rep", "while", "ifelse"],
    par: 16,
    starter:
      "t = xs.index(target)   # the true answer, used only for the check\nlo = 0\nhi = len(xs) - 1\nfound = -1\n# binary search: at the start of every step print(lo, hi, lo <= t <= hi)\n\nfor step in range(found + 1):\n    forward()",
    solution: BSEARCH("mid + 1", "lo <= t <= hi", false),
    mustFail: [
      // forgets the + 1: the window stops shrinking and the loop never ends
      BSEARCH("mid", "lo <= t <= hi", false),
      // checks the invariant only once, after the loop
      BSEARCH("mid + 1", "lo <= t <= hi", true),
      // mixes up the price (target) and its index (t)
      BSEARCH("mid + 1", "lo <= target <= hi", false),
    ],
    hints: [
      "Loop while lo <= hi. The print goes first inside the loop, before you look at the middle stall, so every step shows the window it starts with.",
      "mid = (lo + hi) // 2. If xs[mid] == target, store found = mid and break. If xs[mid] is too small, the answer is right of mid; otherwise it is left of mid.",
      "Too small: lo = mid + 1. Too big: hi = mid - 1. Both + 1 and - 1 matter: without them the window can stop shrinking.",
    ],
    ai: {
      title: "Practice testing",
      body:
        "In a well-known 2006 study, Roediger and Karpicke found that students who tested themselves on a text remembered more a week later than students who reread it. Pulling an idea out of memory, like writing this search without looking, strengthens it more than reading about it.",
      question: "Which study habit uses this testing effect?",
      options: [
        "Highlighting the lecture notes in three colours",
        "Closing the notes and writing binary search from memory, then checking it",
        "Watching the lecture video again at double speed",
      ],
      answer: 1,
      why: "Recall is the workout. Rereading and highlighting feel productive, but self-testing shows what you really know and makes it stick.",
    },
  },

  // ------------------------------------------------------------ 3. Twist: break a claim
  {
    kind: "testlab",
    title: "Fast Median Stall",
    tag: "Twist",
    theme: "city",
    mission:
      "A trader's 'fast median' looks at only three prices: the first, the middle and the last, and returns the middle one of those three. The trader says it always gives the true median, and it is right on every list of 3. Find one list where it is wrong.",
    learn:
      "Passing small cases is not a proof. One counterexample is enough to break a claim 'for all lists', so look for inputs the shortcut never looks at: here, the prices it skips.",
    heights: ["11111", "11111", "11111"],
    objects: ["N....", "..F..", "...P."],
    mode: "break",
    spec: "fast_median(xs) should give the median of the list: the middle price after sorting (for an even length, the lower of the two middle prices).",
    claim: "fast_median(xs) gives the true median of every list of 3 to 7 prices.",
    signature: "fast_median(xs) -> int",
    domain: { text: "a list of 3 to 7 whole-number prices from 0 to 9", args: [{ type: "list", min: 0, max: 9, minLen: 3, maxLen: 7 }] },
    reference:
      "def fast_median(xs):\n    a = xs[0]\n    b = xs[(len(xs) - 1) // 2]\n    c = xs[-1]\n    return a + b + c - max(a, b, c) - min(a, b, c)",
    violates: "def violates(xs, out):\n    return out != sorted(xs)[(len(xs) - 1) // 2]",
    maxCases: 4,
    parCases: 1,
    starter: [{ args: ["[4, 9, 1]"] }],
    solution: [{ args: ["[5, 1, 2, 3, 4]"] }],
    hints: [
      "With 3 prices the shortcut looks at every price, so it can't be wrong. Try a longer list.",
      "In a list of 5, the shortcut ignores positions 1 and 3 (counting from 0). Put a price there that should be the median, and make the three it looks at tell a different story.",
      "Try [5, 1, 2, 3, 4]: it looks at 5, 2 and 4 and says 4, but sorted the list is 1 2 3 4 5, so the median is 3.",
    ],
    ai: {
      title: "Office hours",
      body:
        "Most university courses offer office hours: times when the lecturer or a teaching assistant answers questions. They help most when you bring your attempt and the smallest example that goes wrong, just like a counterexample.",
      question: "You are stuck on a proof that fails for some inputs. What is the best thing to bring to office hours?",
      options: [
        "Nothing: just ask them to explain the whole topic again",
        "Your attempt and the smallest input where it breaks",
        "A request for the answer key",
      ],
      answer: 1,
      why: "A small, concrete example lets the teacher see exactly where your reasoning slips, so ten minutes of help goes a long way.",
    },
  },

  // ------------------------------------------------------------ 4. Debug: review the pull request
  {
    kind: "predict",
    title: "Pull Request Review",
    tag: "Debug",
    theme: "city",
    mission:
      "A classmate opened a pull request with price tools for the market. Its own tests print FAIL, and Nano walks one stall per green test, so it stops short. Review the code like a teammate: two lines are wrong. One changes a list it was given; one leaves a base case out. Tap both.",
    learn:
      "Code review checks two classic recursion and list bugs: a function that mutates its argument surprises the caller, and a recursive function needs a base case for EVERY input that cannot be split further.",
    view: "py2",
    program: REVIEW_PR,
    ask: "tap_lines",
    bugLines: [lineOf(REVIEW_PR, BASE_BUG), lineOf(REVIEW_PR, SORT_BUG)],
    fixes: [BASE_OK, SORT_OK],
    ...trail({ moves: "N3", out: ["ok sort", "ok cheapest", "ok unchanged"] }),
    hints: [
      "Read the test report in your head: which tests would print FAIL? Then follow each failing test into the function it calls.",
      "Trace merge_sort([3]) by hand: does it ever reach a base case? Then look in cheapest for a line that changes the caller's list instead of a copy; that is why 'unchanged' fails.",
      "The wrong lines are  if len(xs) == 0:  (it should stop at one item too) and  prices.sort()  (sort a new copy instead).",
    ],
    ai: {
      title: "Study groups",
      body:
        "Explaining an idea to someone else is one of the best ways to learn it, and spotting a friend's bug is a great review. Most universities welcome discussing ideas in a study group, but the code or proof you hand in must be written by you.",
      question: "In your study group, a friend offers to share their finished assignment code. What fits academic honesty?",
      options: [
        "Copy it and change the variable names",
        "Talk through the ideas and bugs together, then each write your own code",
        "Hand in their code, because you helped find a bug",
      ],
      answer: 1,
      why: "Sharing ideas builds understanding; sharing finished work skips the learning and breaks most course rules. Reviewing each other's code is fine, copying it is not.",
    },
  },

  // ------------------------------------------------------------ 5. Boss: apply the review
  {
    kind: "code",
    title: "Midterm Market",
    tag: "Boss",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["recursion", "list", "algo"],
    mission:
      "Time to apply your review. Fix the two bugs in the pull request, then add two regression tests where the TODO is: print(\"unchanged\", prices == before) and print(\"edge\", merge_sort([]), merge_sort([7])). Nano walks to the stall with the median price. Hidden markets run your code on new prices, including a market with just one stall.",
    learn:
      "Fixing a bug is only half the job: add a regression test that fails on the old code, so the bug can never quietly come back. Test the edges too: empty and one-item lists are the base cases of recursion.",
    ...trails(
      market("E", [40, 15, 60, 25, 30], 2, [15, 25], 30),
      market("N", [72, 31, 55, 9, 18, 64], 3, [9, 18, 31], 31),
      market("W", [50], 1, [50], 50),
    ),
    palette: ["F", "rep", "while", "ifelse", "fn"],
    par: 30,
    starter: BOSS(BASE_BUG, SORT_BUG, false),
    solution: BOSS(BASE_OK, SORT_OK, true),
    mustFail: [
      // only the base case is fixed: cheapest still sorts the market's own list
      BOSS(BASE_OK, SORT_BUG, true),
      // only the mutation is fixed: every merge_sort still recurses forever
      BOSS(BASE_BUG, SORT_OK, true),
      // a half fix: one item stops, but an empty list still recurses forever
      BOSS("if len(xs) == 1:", SORT_OK, true),
      // a copy that is not a copy: s is just another name for the same list
      BOSS(BASE_OK, "s = prices\ns.sort()\nprices = s", true),
      // both bugs fixed, but no regression tests
      BOSS(BASE_OK, SORT_OK, false),
    ],
    hints: [
      "Start with the two lines you tapped in the review level. Run the main market and read the error: the RecursionError points at merge_sort.",
      "Base case: stop when len(xs) <= 1. In cheapest, don't call prices.sort(); build a sorted copy and give it the name prices inside the function. Then add the two print lines at the TODO.",
      "Use  if len(xs) <= 1:  and  prices = merge_sort(prices)  then add  print(\"unchanged\", prices == before)  and  print(\"edge\", merge_sort([]), merge_sort([7])).",
    ],
    ai: {
      title: "AI as a study partner",
      body:
        "AI chatbots can quiz you, explain an error message or give a hint, which suits spaced review and practice testing. They can also be confidently wrong, and many courses set rules on using them for graded work, so check your course's policy first.",
      question: "Which use of an AI chatbot helps you learn for the midterm?",
      options: [
        "Asking it to write your assignment and handing that in",
        "Asking it to quiz you on recursion and explain the questions you get wrong",
        "Trusting every answer without checking it",
      ],
      answer: 1,
      why: "Used as a quiz partner, an AI makes you recall and explain, which is real learning. Letting it do graded work skips the learning and may break the rules, and its answers still need checking.",
    },
  },
];
