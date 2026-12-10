// Island 105 "Growth Gardens" (G11, island 1 of 12: Code Craft 2: Data Structures, Objects and Data).
// Topic: Big-O: counting steps and how programs grow
// Strands: ALG, MTH, DBG. Theme: meadow. Full brief: docs/botopia-islands.json ("105").
// Levels:
//   1. Tutorial (NEW_KIND:predict, predict-output): Count mode: a single loop, a nested loop and a halving loop. Predict the count for n = 4, 8, 16; the reveal names O(n), O(n^2), O(log n).
//   2. Practice (py2, write-program): For n in 1, 2, 4 ... 64 print n, halvings, n*halvings and n*n, with '*' bars scaled for n*n.
//   3. Twist (py2, refactor-to-par): A nested-loop duplicate-seed checker passes the small map but runs out of ticks on a 1500-seed map (collection cap raised; nested loops are a mustFail). Rewrite it with a set.
//   4. Debug (py2, fix-bug): A 'binary search' uses lo = lo + 1 and a wrong loop condition, so it is secretly linear. The step counter must stay under 12 for n = 1500.
//   5. Boss (py2, mini-project): For 5 mystery functions, count steps at n = 10 and 20, print each ratio and your Big-O guess; Nano walks to the slowest-growing plot.
//
// Adaptations:
//   - Tutorial: the predict "count" question only counts Nano's moves or blocks, so the three counters are
//     predicted in a trace table instead (one row per n, one column per loop). The learn line and the AI
//     card name O(n), O(n^2) and O(log n).
//   - Practice: each map gives its own top (the biggest n) and scale (steps per '*'), so a typed-in table
//     can't pass. The bar is printed after a '|' so a row whose bar is empty still prints cleanly.
//   - Twist: py2Mode "uni" is on so that `x in some_list` costs time in proportion to the list, as in real
//     Python. That makes the classic half-fix (a list called seen instead of a set) honestly too slow too.
//   - Debug: seed_at(i) is an oracle that costs ticks per look, so a search that creeps one plot at a time
//     runs out of time even if the assert is deleted. Map 1 asks for the very first plot, which the
//     `while lo < hi` condition misses once lo = lo + 1 is fixed.
//   - Boss: py2Mode "uni" gives true division, so the ratio is a decimal rounded to 1 place. The sizes are
//     n = 10 and 20 on map 1; the other maps use other doublings so the printed steps differ.
import type { LevelDef, PyData } from "../levels.ts";
import { grid, trail, trails } from "./trail.ts";

// ---------------------------------------------------------------- 1. Tutorial: three counters

const COUNT_PROGRAM = [
  "for n in [4, 8, 16]:",
  "    single = 0",
  "    for i in range(n):",
  "        single += 1",
  "    nested = 0",
  "    for i in range(n):",
  "        for j in range(n):",
  "            nested += 1",
  "    halving = 0",
  "    k = n",
  "    while k > 1:",
  "        k = k // 2",
  "        halving += 1",
  "    print(n, single, nested, halving)",
].join("\n");

// ---------------------------------------------------------------- 2. Practice: a growth table

const GROWTH = (halve: string, loop: string) =>
  `n = 1\nwhile ${loop}:\n    h = 0\n    k = n\n    while ${halve}:\n        k = k // 2\n        h += 1\n    print(n, h, n * h, n * n, "|" + "*" * (n * n // scale))\n    forward()\n    n = n * 2`;

/** the rows a correct program prints for n = 1, 2, 4 ... top */
function growthRows(top: number, scale: number): string[] {
  const rows: string[] = [];
  for (let n = 1; n <= top; n *= 2) {
    const h = Math.round(Math.log2(n));
    rows.push(`${n} ${h} ${n * h} ${n * n} |${"*".repeat(Math.floor((n * n) / scale))}`);
  }
  return rows;
}
const GROWTH_MAPS = [
  { top: 64, scale: 128, moves: "E7" },
  { top: 32, scale: 32, moves: "S6" },
  { top: 128, scale: 512, moves: "E8" },
];

function growthMaps() {
  const [main, ...tests] = GROWTH_MAPS.map((m) => ({ moves: m.moves, vars: { top: m.top, scale: m.scale }, out: growthRows(m.top, m.scale) }));
  return trails(main, ...tests);
}

// ---------------------------------------------------------------- 3. Twist: duplicate seeds

/** 1500 different seed numbers (7919 and 100003 share no factor, so no number comes twice) */
const bigSeeds = () => Array.from({ length: 1500 }, (_, k) => ((k * 7919) % 100003) + 1);
const SEEDS_SMALL = [41, 17, 88, 23, 56, 9, 70, 33, 88, 12, 64, 9, 51, 29, 77, 46, 38, 95, 61, 25];
const SEEDS_DUP = bigSeeds();
SEEDS_DUP[1400] = SEEDS_DUP[300];
const SEEDS_UNIQUE = bigSeeds().reverse();

const SEED_MAIN = "print(first_repeat(seeds))\nwhile not at_flag():\n    forward()";
const NESTED =
  'def first_repeat(seeds):\n    for j in range(len(seeds)):\n        for i in range(j):\n            if seeds[i] == seeds[j]:\n                return seeds[j]\n    return "none"';
const WITH_SEEN = (start: string, add: string) =>
  `def first_repeat(seeds):\n    seen = ${start}\n    for s in seeds:\n        if s in seen:\n            return s\n        seen.${add}(s)\n    return "none"`;

// ---------------------------------------------------------------- 4. Debug: the fake binary search

const N_PLOTS = 1500;
const plotsOf = (f: (i: number) => number) => Array.from({ length: N_PLOTS }, (_, i) => f(i));
const PLOTS = [
  { data: plotsOf((i) => 3 * i + (i % 3) + 100), at: [0, 400, 1283], moves: "E3" },
  { data: plotsOf((i) => 2 * i + 7), at: [1420, 222, 1499], moves: "S4" },
  { data: plotsOf((i) => 5 * i + (i % 4) + 1000), at: [1147, 3, 999], moves: "E5" },
];
const LOOK_COST = 40;
/** every map has its own garden, so every map brings its own seed_at( ) */
function debugMaps() {
  const [main, ...tests] = PLOTS.map((p) => ({
    ...trail({ moves: p.moves, vars: { n: N_PLOTS, wanted: p.at.map((i) => p.data[i]) }, out: p.at.map(String) }),
    oracle: { name: "seed_at", data: p.data as PyData[], cost: LOOK_COST },
  }));
  return { ...main, tests };
}

const FIND = (cond: string, up: string) =>
  `steps = 0\n\ndef find(target):\n    global steps\n    lo = 0\n    hi = n - 1\n    while ${cond}:\n        mid = (lo + hi) // 2\n        s = seed_at(mid)\n        steps += 1\n        if s == target:\n            return mid\n        elif s < target:\n            lo = ${up}\n        else:\n            hi = mid - 1\n    return -1`;
const FIND_MAIN = (check: boolean) =>
  `for t in wanted:\n    steps = 0\n    print(find(t))\n${check ? '    assert steps < 12, "too many looks: this is not a real binary search"\n' : ""}while not at_flag():\n    forward()`;
const FIND_PROG = (cond: string, up: string, check = true) => `${FIND(cond, up)}\n\n${FIND_MAIN(check)}`;

// ---------------------------------------------------------------- 5. Boss: five mystery plots

const MYSTERY =
  "steps = 0\n\ndef plot_a(n):\n    global steps\n    for i in range(n):\n        for j in range(n):\n            steps += 1\n\n" +
  "def plot_b(n):\n    global steps\n    for i in range(7):\n        steps += 1\n\n" +
  "def plot_c(n):\n    global steps\n    k = n\n    while k > 1:\n        k = k // 2\n        steps += 1\n\n" +
  "def plot_d(n):\n    global steps\n    for i in range(n):\n        k = n\n        while k > 1:\n            k = k // 2\n            steps += 1\n\n" +
  "def plot_e(n):\n    global steps\n    for i in range(3 * n):\n        steps += 1\n\n" +
  'plots = {"a": plot_a, "b": plot_b, "c": plot_c, "d": plot_d, "e": plot_e}';

const halvings = (n: number) => {
  let h = 0;
  for (let k = n; k > 1; k = Math.floor(k / 2)) h++;
  return h;
};
const STEPS: Record<string, (n: number) => number> = {
  a: (n) => n * n,
  b: () => 7,
  c: (n) => halvings(n),
  d: (n) => n * halvings(n),
  e: (n) => 3 * n,
};
const CLASS: Record<string, string> = { a: "O(n^2)", b: "O(1)", c: "O(log n)", d: "O(n log n)", e: "O(n)" };

/** the plots stand in `order` on a row east of Nano; the flag is only north of the slowest-growing one */
function bossMap(order: string[], small: number, big: number) {
  const ratio = (p: string) => STEPS[p](big) / STEPS[p](small);
  const out = order.map((p) => {
    const a = STEPS[p](small),
      b = STEPS[p](big);
    const r = (Math.round(ratio(p) * 10) / 10).toFixed(1);
    return `${p} ${a} ${b} ${r} ${CLASS[p]}`;
  });
  const slow = order.reduce((best, p) => (ratio(p) < ratio(best) ? p : best), order[0]);
  const w = order.indexOf(slow) + 1;
  return grid(["#".repeat(w) + "F", "S" + ".".repeat(order.length)], "E", { vars: { order, small, big }, out });
}

const MEASURE = "def measure(f, n):\n    global steps\n    steps = 0\n    f(n)\n    return steps";
const GUESS =
  'def guess(r):\n    if r < 1.2:\n        return "O(1)"\n    if r < 1.8:\n        return "O(log n)"\n    if r < 2.3:\n        return "O(n)"\n    if r < 3.5:\n        return "O(n log n)"\n    return "O(n^2)"';
const BOSS_LOOP = (measure: string, ratio: string, better: string) =>
  `${measure}\n\n${GUESS}\n\nbest = order[0]\nbest_r = 99\nfor name in order:\n    a = measure(plots[name], small)\n    b = measure(plots[name], big)\n    r = ${ratio}\n    print(name, a, b, round(r, 1), guess(r))\n    if ${better}:\n        best_r = r\n        best = name\nfor i in range(order.index(best) + 1):\n    forward()\nleft()\nforward()`;
const BOSS_PROG = (measure: string, ratio: string, better: string) =>
  `${MYSTERY}\n\n${BOSS_LOOP(measure, ratio, better)}`;

export const ISLAND_105: LevelDef[] = [
  // ---------------------------------------------------------------- 1. Tutorial
  {
    kind: "predict",
    title: "Three Counters",
    tag: "Tutorial",
    theme: "meadow",
    mission:
      "Welcome to Growth Gardens! Here we measure how much work a program does as its input n grows. This program has three counters: one for a single loop, one for a loop inside a loop, and one for a loop that halves k until it reaches 1. Before you run it, predict every counter for n = 4, 8 and 16.",
    learn:
      "Count how often a loop body runs. One loop over n runs n times: O(n). A loop inside a loop runs n * n times: O(n^2). Halving until 1 runs about log2(n) times: O(log n).",
    question: "Fill in the table: the value of each counter when the row is printed, for n = 4, 8 and 16.",
    view: "py2",
    program: COUNT_PROGRAM,
    ask: "table",
    table: { cols: ["n", "single", "nested", "halving"], fill: [0, 1, 2] },
    ...grid(["S...F"], "E"),
    hints: [
      "Take the counters one at a time. single goes up once for every i in range(n), so how many times is that?",
      "nested runs its body n times for EACH of the n values of i. For halving, write k down: 4, 2, 1 means 2 halvings.",
      "single is n, nested is n * n, and halving counts the steps 16, 8, 4, 2, 1. For n = 4 the row is 4 4 16 2.",
    ],
    ai: {
      title: "Why big AI costs so much",
      body:
        "A popular rule of thumb says training a language model takes about 6 x (number of parameters) x (number of training words) calculations. So the work grows with BOTH the model size and the amount of data. That is why each new generation of big models needs far more computing power.",
      question:
        "A team makes its model twice as big AND trains it on twice as much text. About how much more computing does training need?",
      options: ["About 2 times as much", "About 4 times as much", "About the same"],
      answer: 1,
      why: "Both factors double, and 2 x 2 = 4. Like your nested counter, the work multiplies when two things grow at once.",
    },
  },

  // ---------------------------------------------------------------- 2. Practice
  {
    kind: "code",
    title: "Growth Table",
    tag: "Practice",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["algo", "string"],
    mission:
      "Build a growth table. For n = 1, 2, 4, 8 ... up to top (doubling each time), print one row: n, the number of halvings it takes to get n down to 1, n times halvings, n times n, and then a bar: a '|' followed by n * n // scale stars ('*'). After each row, Nano steps forward once. Watch which column explodes!",
    learn:
      "When n doubles, log n grows by just 1, n log n grows a little more than 2 times, and n * n grows 4 times. The bar shows how fast O(n^2) runs away from the others.",
    ...growthMaps(),
    palette: ["F", "while"],
    par: 10,
    starter:
      "n = 1\nwhile n <= top:\n    # count the halvings of n into h\n\n    # print n, h, n * h, n * n and the bar\n\n    forward()\n    n = n * 2",
    solution: GROWTH("k > 1", "n <= top"),
    mustFail: [
      // halvings is not n // 2
      'n = 1\nwhile n <= top:\n    h = n // 2\n    print(n, h, n * h, n * n, "|" + "*" * (n * n // scale))\n    forward()\n    n = n * 2',
      // halving until 0 counts one step too many
      GROWTH("k > 0", "n <= top"),
      // stops before the biggest n
      GROWTH("k > 1", "n < top"),
    ],
    hints: [
      "Halvings is a count, not a division. Copy n into k, then halve k with k // 2 until it is 1, and count how many times you did it.",
      "Inside the big loop: h = 0, k = n, then while k > 1: k = k // 2 and h += 1. For n = 8 that gives 3.",
      'Print with  print(n, h, n * h, n * n, "|" + "*" * (n * n // scale)) . "*" * 3 makes "***".',
    ],
    ai: {
      title: "Long chats cost more",
      body:
        "Chatbots are built on transformers. Inside, a step called attention compares every word in the conversation with every other word. With n words that is about n x n comparisons, so the work grows like your n * n column.",
      question: "A chatbot's conversation grows from 1,000 words to 2,000 words. Roughly how does the attention work grow?",
      options: ["It doubles", "It grows about 4 times", "It stays the same"],
      answer: 1,
      why: "Attention is O(n^2): twice the words means 2 x 2 = 4 times the comparisons. That is why very long conversations need so much more computing.",
    },
  },

  // ---------------------------------------------------------------- 3. Twist
  {
    kind: "code",
    title: "Seed Bank Rush",
    tag: "Twist",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["set", "algo"],
    py2Mode: "uni",
    // a set solution needs about 4500-6000 ticks on the big maps; a list called seen needs over 11000
    py2Limits: { size: 2000, ticks: 9000 },
    mission:
      "The seed bank checks for a seed number that was stored twice. first_repeat(seeds) returns the first seed you meet that you have already seen, or \"none\". It works on the small map, but the big maps hold 1500 seeds and Nano runs out of time: the loop inside a loop compares every pair. Rewrite first_repeat so it goes through the list only once.",
    learn:
      "Checking every pair is O(n^2). A set remembers what you have seen, and `x in some_set` takes about the same time however big the set is, so one pass is O(n).",
    ...trails(
      { moves: "E3", vars: { seeds: SEEDS_SMALL }, out: ["88"] },
      { moves: "S5", vars: { seeds: SEEDS_DUP }, out: [String(SEEDS_DUP[300])] },
      { moves: "E4", vars: { seeds: SEEDS_UNIQUE }, out: ["none"] },
    ),
    palette: ["F", "while", "if", "fn"],
    par: 10,
    starter: `${NESTED}\n\n${SEED_MAIN}`,
    solution: `${WITH_SEEN("set()", "add")}\n\n${SEED_MAIN}`,
    mustFail: [
      // the starter: every pair, O(n^2)
      `${NESTED}\n\n${SEED_MAIN}`,
      // a list looks like a set, but "in" on a list checks every item: still O(n^2)
      `${WITH_SEEN("[]", "append")}\n\n${SEED_MAIN}`,
      // sorting finds A repeat (the smallest), not the first one met
      'def first_repeat(seeds):\n    s = sorted(seeds)\n    for i in range(1, len(s)):\n        if s[i] == s[i - 1]:\n            return s[i]\n    return "none"\n\n' + SEED_MAIN,
    ],
    hints: [
      "Walk through the seeds once, from the front. What do you need to remember about the seeds you have already passed?",
      "Keep a set called seen. For each seed s: if s is already in seen, that is your answer; if not, add it with seen.add(s).",
      'seen = set(), then for s in seeds: if s in seen: return s, else seen.add(s). After the loop, return "none".',
    ],
    ai: {
      title: "Cleaning training data",
      body:
        "AI models learn from huge collections of web pages, and many pages are copies of each other. Repeated text wastes computing and makes a model repeat itself. Comparing every pair of billions of pages is impossible, so builders give each page a short fingerprint called a hash and keep the fingerprints in a hash table, like a set: one pass finds the exact copies.",
      question: "Why do they use a hash table instead of comparing every pair of pages?",
      options: [
        "Checking a hash table takes about the same time however many pages are stored",
        "Hash tables make pages shorter",
        "Comparing pairs gives wrong answers",
      ],
      answer: 0,
      why: "With n pages, every pair is about n x n / 2 comparisons. A hash table checks each page once: n steps, which is possible even for billions.",
    },
  },

  // ---------------------------------------------------------------- 4. Debug
  {
    kind: "code",
    title: "The Slow Shortcut",
    tag: "Debug",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["algo", "error"],
    mission:
      "The garden has n = 1500 plots, sorted by seed number. seed_at(i) tells you the seed in plot i, but every look costs time. find(target) is meant to be a binary search, so it should never need 12 looks. It is secretly much slower, and it also misses some plots. Find the TWO bugs so it prints the plot of every wanted seed and passes the step check.",
    learn:
      "Binary search must throw away half of what is left on every look: lo = mid + 1, not lo + 1. And while lo <= hi keeps going when one plot is left. Done right, 1500 plots need at most 11 looks.",
    ...debugMaps(),
    palette: ["F", "while", "ifelse", "fn"],
    par: 22,
    starter: FIND_PROG("lo < hi", "lo + 1"),
    solution: FIND_PROG("lo <= hi", "mid + 1"),
    mustFail: [
      // only the creeping lo fixed: lo < hi stops before the last plot is looked at
      FIND_PROG("lo < hi", "mid + 1"),
      // only the loop fixed: lo still creeps one plot at a time
      FIND_PROG("lo <= hi", "lo + 1"),
      // deleting the step check doesn't help: creeping runs out of time
      FIND_PROG("lo <= hi", "lo + 1", false),
      // a plain scan from plot 0
      `steps = 0\n\ndef find(target):\n    i = 0\n    while seed_at(i) != target:\n        i += 1\n    return i\n\n${FIND_MAIN(false)}`,
    ],
    hints: [
      "Trace a small case by hand: lo = 0, hi = 9, and the seed you want is in plot 8. After each look, how far does lo move? A real binary search halves the range.",
      "When s < target, every plot up to mid is too small, so lo should jump past mid. Next, trace the seed in plot 0: the range shrinks until lo and hi are both 0. Does the loop still look at that plot?",
      "Change  lo = lo + 1  to  lo = mid + 1, and  while lo < hi:  to  while lo <= hi:",
    ],
    ai: {
      title: "Thousands of chips at once",
      body:
        "Big AI models are trained on thousands of graphics chips (GPUs) working at the same time, often for weeks. Each chip does trillions of multiplications every second. Even so, a smarter algorithm can save more time than extra chips: like your fixed search, it removes work instead of doing it faster.",
      question: "Why do AI labs train one model on thousands of chips at once?",
      options: [
        "The total work is far too big for one chip to finish in a sensible time",
        "One chip cannot store any numbers",
        "More chips make the model's answers shorter",
      ],
      answer: 0,
      why: "Training needs an enormous number of calculations. Splitting them over thousands of chips turns years of work into weeks.",
    },
  },

  // ---------------------------------------------------------------- 5. Boss
  {
    kind: "code",
    title: "The Five Plots",
    tag: "Boss",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["float", "algo", "dict"],
    py2Mode: "uni",
    mission:
      "Five mystery plots grow at different speeds. Each plot function adds 1 to the global steps for every step of work. Visit the plots in the order given by order. For each one, measure its steps at small and at big (big is double small), work out the ratio big / small, and print: the name, both step counts, the ratio rounded to 1 decimal place, and your Big-O guess (written O(1), O(log n), O(n), O(n log n) or O(n^2)). The plots stand east of Nano in that same order. Walk to the slowest-growing plot, turn left and step onto the flag.",
    learn:
      "Measuring tells you the growth: when n doubles, O(1) stays the same, O(log n) grows a little, O(n) doubles, O(n log n) grows a bit more than 2 times, and O(n^2) grows 4 times. A constant like 3n doesn't change the class.",
    ...bossMap(["c", "a", "e", "b", "d"], 10, 20),
    tests: [bossMap(["b", "d", "a", "c", "e"], 6, 12), bossMap(["e", "c", "d", "a", "b"], 8, 16)],
    palette: ["F", "L", "while", "ifelse", "fn"],
    par: 57,
    starter:
      `${MYSTERY}\n\n` +
      "def measure(f, n):\n    # reset steps, run f(n) and return how many steps it took\n    return 0\n\n" +
      'def guess(r):\n    # turn a ratio into "O(1)", "O(log n)", "O(n)", "O(n log n)" or "O(n^2)"\n    return "O(1)"\n\n' +
      "for name in order:\n    f = plots[name]\n    # measure f at small and big, then print name, a, b, the ratio and your guess\n\n# walk to the slowest-growing plot, turn left and step onto the flag",
    solution: BOSS_PROG(MEASURE, "b / a", "r < best_r"),
    mustFail: [
      // steps never reset: each measurement adds to the last one
      BOSS_PROG("def measure(f, n):\n    global steps\n    f(n)\n    return steps", "b / a", "r < best_r"),
      // the difference is not the growth rate
      BOSS_PROG(MEASURE, "b - a", "r < best_r"),
      // walks to the FASTEST-growing plot
      BOSS_PROG(MEASURE, "b / a", "r > best_r or best_r == 99"),
    ],
    hints: [
      "measure(f, n) must start from zero each time: say global steps, set steps = 0, call f(n), then return steps. Try it on plot_e first: you should get 30 and 60.",
      "r = b / a. A ratio near 1 is O(1), between 1 and 2 is O(log n), about 2 is O(n), between 2 and 4 is O(n log n), and about 4 is O(n^2). Use round(r, 1) when you print.",
      "Keep the name with the smallest ratio in best. At the end, call forward() order.index(best) + 1 times, then left() and forward().",
    ],
    ai: {
      title: "Who pays for the power?",
      body:
        "Training and running big AI models uses a lot of electricity in data centres, and the bill grows as models get bigger. Some people say the results are worth it; others want AI makers to use smaller, smarter models and clean energy, and to report how much power they use.",
      question: "What do you think AI makers should do about the energy their models use?",
      options: [
        "Publish how much energy each model uses",
        "Choose smaller models when they are good enough",
        "Build bigger models anyway, because better results matter most",
      ],
      answer: -1,
      why: "There is no single right answer. It is a trade-off between better results, cost and the planet, and programmers who understand growth are the ones who can find a smarter way.",
      whyEach: [
        "Being open lets people compare models and push makers to be efficient.",
        "A smaller model is often fast and cheap enough, like picking an O(n) solution over an O(n^2) one.",
        "Bigger models can be more useful, but the energy cost grows fast, so someone pays for it.",
      ],
    },
  },
];
