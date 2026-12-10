// Island 173 "Parallel Plains" (Y4, island 9 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Parallel computing: work and span, Amdahl's law, MapReduce and parallel prefix sums
// Strands: SYS, ALG. Theme: meadow. Full brief: docs/botopia-islands.json ("173").
//   1. Tutorial (NEW_KIND:predict, predict-output): Count mode: a task DAG with durations. Predict total work and the longest path.
//   2. Practice (py2, write-program): Print speed-up fractions for 1-16 workers when 10% must run serially.
//   3. Twist (py2, write-program): Word count over 6 'machines' of text: map, shuffle by key, reduce; print the top 5 words.
//   4. Debug (py2, fix-bug): Keys are sent to machines by first letter so one machine is overloaded, and reduce restarts counts per chunk. Fix both.
//   5. Boss (py2, mini-project): Compute prefix sums of 64 harvest numbers in log rounds; print each round's array and the round count; Nano ploughs that many rows.
import type { LevelDef } from "../levels.ts";
import { trail } from "./trail.ts";

// Tutorial: a predict "count" question only counts one thing Nano does (moves, blocks, ...), but the brief asks
// for TWO numbers (work and span). So the Tutorial is a py2 "output" question instead: the program computes
// work and span of the task graph, and the child types both printed lines. It still trains the same skill.
// Practice and Boss import math, which only "uni" py2 levels allow, so every py2 level here uses py2Mode "uni".

// ---------------------------------------------------------------- Tutorial: work and span of a task DAG
const DAG =
  'time = {"till": 3, "fence": 5, "sow": 2, "water": 4, "weed": 1, "harvest": 2}\n' +
  'needs = {"till": [], "fence": [], "sow": ["till"], "water": ["sow"], "weed": ["sow", "fence"], "harvest": ["water", "weed"]}\n' +
  "work = 0\n" +
  "finish = {}\n" +
  "for t in time:\n" +
  "    work = work + time[t]\n" +
  "    start = 0\n" +
  "    for d in needs[t]:\n" +
  "        start = max(start, finish[d])\n" +
  "    finish[t] = start + time[t]\n" +
  'print("work", work)\n' +
  'print("span", max(finish.values()))';

// ---------------------------------------------------------------- Practice: Amdahl's law as fractions
const AMDAHL = (top: string, bottom: string, reduce = true) =>
  `import math\nfor n in workers:\n    top = ${top}\n    bottom = ${bottom}\n` +
  (reduce ? "    g = math.gcd(top, bottom)\n    print(n, str(top // g) + \"/\" + str(bottom // g))\n" : '    print(n, str(top) + "/" + str(bottom))\n') +
  "for i in range(top // bottom):\n    forward()";
const AMDAHL_OK = AMDAHL("100 * n", "serial * n + (100 - serial)");

// ---------------------------------------------------------------- Twist: MapReduce word count
const WORDS = (o: { reduce?: string; key?: string } = {}) =>
  "pairs = []\nfor text in machines:\n    for w in text.split():\n        pairs.append((w, 1))\n" +
  "groups = {}\nfor w, one in pairs:\n    if w not in groups:\n        groups[w] = []\n    groups[w].append(one)\n" +
  `counts = ${o.reduce ?? "{w: sum(groups[w]) for w in groups}"}\n` +
  `top = sorted(counts, key=lambda w: ${o.key ?? "(-counts[w], w)"})[:5]\n` +
  "for w in top:\n    print(w, counts[w])\nfor i in range(counts[top[0]]):\n    forward()";
// the "send only your local top 3" shortcut: each machine counts its own words and ships just its best three
const LOCAL_TOP =
  "counts = {}\nfor text in machines:\n    own = {}\n    for w in text.split():\n        own[w] = own.get(w, 0) + 1\n" +
  "    for w in sorted(own, key=lambda w: (-own[w], w))[:3]:\n        counts[w] = counts.get(w, 0) + own[w]\n" +
  "top = sorted(counts, key=lambda w: (-counts[w], w))[:5]\nfor w in top:\n    print(w, counts[w])\nfor i in range(counts[top[0]]):\n    forward()";
// reduce that forgets earlier machines: the counts start again for every machine
const RESTART =
  "for text in machines:\n    counts = {}\n    for w in text.split():\n        counts[w] = counts.get(w, 0) + 1\n" +
  "top = sorted(counts, key=lambda w: (-counts[w], w))[:5]\nfor w in top:\n    print(w, counts[w])\nfor i in range(counts[top[0]]):\n    forward()";

// ---------------------------------------------------------------- Debug: skewed shuffle and a forgetful reduce
const FIRST_LETTER = '(ord(w[0]) - ord("a")) * R // 26';
const HASH = "sum([ord(ch) for ch in w]) % R";
const SHUFFLE = (o: { part?: string; add?: string; guard?: boolean } = {}) =>
  `def machine_for(w):\n    return ${o.part ?? FIRST_LETTER}\n\n` +
  "inbox = [[] for m in range(R)]\nfor chunk in chunks:\n    local = {}\n    for w in chunk.split():\n        local[w] = local.get(w, 0) + 1\n" +
  "    for w in local:\n        inbox[machine_for(w)].append((w, local[w]))\n\n" +
  'counts = {}\nfor m in range(R):\n    print("machine", m, "load", len(inbox[m]))\n' +
  (o.guard === false ? "" : '    assert len(inbox[m]) <= cap, "machine " + str(m) + " is overloaded"\n') +
  `    for w, n in inbox[m]:\n        counts[w] = ${o.add ?? "n"}\n` +
  "top = sorted(counts, key=lambda w: (-counts[w], w))[:3]\nfor w in top:\n    print(w, counts[w])\nfor i in range(counts[top[0]]):\n    forward()";
const ADD = "counts.get(w, 0) + n";

// ---------------------------------------------------------------- Boss: parallel prefix sums in log rounds
const SCAN = (o: { step?: string; rounds?: boolean; adds?: string } = {}) =>
  (o.rounds
    ? "import math\na = list(harvest)\nn = len(a)\nadds = 0\nrounds = int(math.log2(n))\nfor r in range(rounds):\n    d = 2 ** r\n"
    : "a = list(harvest)\nn = len(a)\nadds = 0\nrounds = 0\nd = 1\nwhile d < n:\n") +
  `${o.step ?? "    a = [a[i] + a[i - d] if i >= d else a[i] for i in range(n)]"}\n` +
  `    adds = adds + ${o.adds ?? "n - d"}\n` +
  '    print(" ".join([str(x) for x in a]))\n' +
  (o.rounds ? "" : "    d = d * 2\n    rounds = rounds + 1\n") +
  'print("rounds", rounds)\nprint("adds", adds)\nfor r in range(rounds):\n    forward()';
const IN_PLACE = "    for i in range(d, n):\n        a[i] = a[i] + a[i - d]";

/** The boss's expected lines: each round's array, then the round count and the number of additions. */
function scanOut(xs: number[]): string[] {
  let a = [...xs];
  const out: string[] = [];
  let rounds = 0,
    adds = 0;
  for (let d = 1; d < a.length; d *= 2) {
    a = a.map((v, i) => (i >= d ? v + a[i - d] : v));
    adds += a.length - d;
    rounds++;
    out.push(a.join(" "));
  }
  return [...out, `rounds ${rounds}`, `adds ${adds}`];
}
const HARVEST = [
  6, 8, 9, 6, 4, 7, 1, 6, 1, 3, 8, 3, 8, 4, 4, 2, 1, 8, 3, 6, 7, 2, 7, 4, 5, 2, 5, 7, 7, 1, 9, 3,
  8, 8, 2, 3, 4, 8, 4, 5, 7, 4, 9, 6, 6, 5, 5, 2, 4, 8, 8, 4, 8, 7, 2, 6, 2, 7, 5, 8, 3, 9, 5, 7,
];
const HARVEST_16 = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8, 9, 7, 9, 3];
const HARVEST_20 = [2, 7, 1, 8, 2, 8, 1, 8, 2, 8, 4, 5, 9, 0, 4, 5, 2, 3, 5, 3];

const PAL = ["F", "R", "rep", "while", "if", "fn"] as const;

export const ISLAND_173: LevelDef[] = [
  {
    kind: "predict",
    title: "Critical Furrow",
    tag: "Tutorial",
    mission:
      "Welcome to Parallel Plains, where many robots farm at once! The harvest is a task graph: each job has a duration in hours and a list of jobs it needs first. With enough robots, jobs with no link between them run at the same time. Read the program and type exactly what it prints: the total WORK and the SPAN (the longest chain of jobs that must happen one after another).",
    learn:
      "Work is the time one worker needs (the sum of all durations). Span is the longest dependency chain, the time even unlimited workers need. No team can beat the span, so the speed-up is at most work / span.",
    view: "py2",
    program: DAG,
    ask: "output",
    question: "What does the program print? (two lines)",
    heights: ["11111", "11111", "11111"],
    objects: [".....", "E...F", "....."],
    hints: [
      "Work is easy: add every duration in time. For the span, each job can start only when ALL the jobs it needs have finished.",
      "Go through the jobs in the order they are listed and write down each finish time: till 3, fence 5, then sow starts when till ends. weed waits for the LATER of sow and fence.",
      "Work is 3 + 5 + 2 + 4 + 1 + 2. Finish times: till 3, fence 5, sow 5, water 9, weed 6, harvest = max(9, 6) + 2. The longest job (fence) is not on the critical path!",
    ],
    ai: {
      title: "Thousands of tiny workers",
      body:
        "A CPU has a few powerful cores. A GPU has thousands of simpler cores that do the same operation on many numbers at once. Training a neural network is mostly huge piles of independent multiply-and-add steps, so its work is enormous but its span is short: perfect for GPUs.",
      question: "Why do GPUs train neural networks so much faster than CPUs?",
      options: [
        "GPUs have a faster clock speed than any CPU",
        "The training maths splits into millions of independent multiply-adds that thousands of cores can do at the same time",
        "GPUs store the whole internet in their memory",
      ],
      answer: 1,
      why: "A GPU core is often slower than a CPU core. GPUs win because the work has lots of independent pieces, so thousands of cores keep busy at once.",
    },
  },
  {
    kind: "code",
    title: "Amdahl's Acre",
    tag: "Practice",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["module", "algo", "print"],
    mission:
      "The farm wants to know if hiring more robots is worth it. serial is the percent of the job that only ONE robot can do (like loading the single cart), and workers lists the team sizes to try. For each team size n, print n and its speed-up as an exact fraction in lowest terms, like 4 40/13 (1 robot gives 1/1). Then Nano walks as many rows as the whole-number part of the LAST speed-up.",
    learn:
      "Amdahl's law: if a fraction s of a job is serial, n workers give speed-up 1 / (s + (1 - s) / n). With serial = p percent that is 100n / (pn + 100 - p), and it can never pass 100 / p, however many workers you add.",
    ...trail({
      moves: "E6",
      vars: { serial: 10, workers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16] },
      out: ["1 1/1", "2 20/11", "3 5/2", "4 40/13", "5 25/7", "6 4/1", "7 35/8", "8 80/17", "9 5/1", "10 100/19", "11 11/2", "12 40/7", "13 65/11", "14 140/23", "15 25/4", "16 32/5"],
    }),
    tests: [
      trail({ moves: "S2", vars: { serial: 25, workers: [1, 2, 3, 4, 5, 6, 7, 8] }, out: ["1 1/1", "2 8/5", "3 2/1", "4 16/7", "5 5/2", "6 8/3", "7 14/5", "8 32/11"] }),
      trail({ moves: "E10", vars: { serial: 5, workers: [2, 4, 8, 12, 20] }, out: ["2 40/21", "4 80/23", "8 160/27", "12 240/31", "20 400/39"] }),
    ],
    palette: [...PAL],
    par: 8,
    starter:
      "import math\n\n# serial: percent of the job only one robot can do; workers: team sizes to try\nfor n in workers:\n    # speed-up = 1 / (s + (1 - s) / n) with s = serial / 100, written as top/bottom in lowest terms\n    print(n, \"?\")\n# then walk the whole-number part of the last speed-up",
    solution: AMDAHL_OK,
    mustFail: [
      // "n robots are n times faster": ignores the serial part
      AMDAHL("n", "1"),
      // the right formula, but the fraction is never reduced (prints 100/100, 200/110, ...)
      AMDAHL("100 * n", "serial * n + (100 - serial)", false),
      // divides the SERIAL part by n instead of the parallel part
      AMDAHL("100 * n", "serial + (100 - serial) * n"),
    ],
    hints: [
      "Avoid decimals: multiply the top and the bottom of 1 / (s + (1 - s) / n) by 100 * n, with s = serial / 100. Then both parts are whole numbers.",
      "That gives top = 100 * n and bottom = serial * n + (100 - serial). Lowest terms means dividing both by their greatest common divisor, g = math.gcd(top, bottom).",
      "Print n, str(top // g) + \"/\" + str(bottom // g). After the loop, top and bottom still hold the last team's values, so for i in range(top // bottom): forward().",
    ],
    ai: {
      title: "Why not a million chips?",
      body:
        "Big AI models are trained on thousands of GPUs at once. Every step, the chips must share and average what they learned, and that talking does not get faster when you add chips. Like the serial part in Amdahl's law, it caps the speed-up, so engineers build very fast links between chips.",
      question: "A lab doubles its training cluster from 8,000 to 16,000 GPUs. Why does training usually take MORE than half the time?",
      options: [
        "The new GPUs are always slower than the old ones",
        "Parts of each step, like sharing results between chips, do not shrink when chips are added",
        "AI models refuse to train faster",
      ],
      answer: 1,
      why: "The parallel part is split across more chips, but the communication and other serial parts stay, so the time falls by less than half.",
    },
  },
  {
    kind: "code",
    title: "Map, Shuffle, Reap",
    tag: "Twist",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["dict", "lambda", "comp"],
    mission:
      "The farm diary is split across 6 machines: machines is a list of 6 texts, one per machine. Count every word the MapReduce way. MAP: turn each text into (word, 1) pairs. SHUFFLE: group the pairs by word. REDUCE: add up each group. Print the top 5 words with their counts, most common first (ties in alphabetical order), then Nano ploughs as many rows as the top word's count.",
    learn:
      "MapReduce splits a big job into map (each machine works on its own data), shuffle (all pairs with the same key meet in one place) and reduce (combine each key's values). Only the full totals give the right top words.",
    ...trail({
      moves: "E8",
      vars: {
        machines: [
          "rain on the corn rain on the oats",
          "sun on the wheat and the corn",
          "the bees love the clover",
          "corn and clover and oats",
          "rain then sun then rain",
          "the wheat and the oats grow",
        ],
      },
      out: ["the 8", "and 4", "rain 4", "corn 3", "oats 3"],
    }),
    tests: [
      trail({
        moves: "S4",
        vars: {
          machines: [
            "hens peck seeds and hens nap",
            "goats eat hay and goats climb",
            "seeds in the barn",
            "hay in the loft and hay in the barn",
            "ducks swim and hens peck",
            "goats nap in the hay",
          ],
        },
        out: ["and 4", "hay 4", "in 4", "the 4", "goats 3"],
      }),
      trail({
        moves: "E5",
        vars: {
          machines: [
            "plough the north field",
            "plough the south field then rest",
            "seed the north field",
            "water the south field",
            "rest then plough again",
            "harvest the north field at dawn",
          ],
        },
        out: ["field 5", "the 5", "north 3", "plough 3", "rest 2"],
      }),
    ],
    palette: [...PAL],
    par: 15,
    starter:
      "# MAP: one (word, 1) pair for every word on every machine\npairs = []\n\n# SHUFFLE: group the pairs by word, e.g. {\"corn\": [1, 1, 1], ...}\ngroups = {}\n\n# REDUCE: add up each group, then print the top 5 and plough",
    solution: WORDS(),
    mustFail: [
      // each machine only ships its own top 3 words to save network: words spread thinly across machines get lost
      LOCAL_TOP,
      // the counts start again on every machine, so only the last machine is counted
      RESTART,
      // sorts by count only, so ties come out in first-seen order instead of alphabetical order
      WORDS({ key: "-counts[w]" }),
    ],
    hints: [
      "Map: two loops, for text in machines and for w in text.split(), then pairs.append((w, 1)).",
      "Shuffle: for w, one in pairs: make an empty list for a new word, then append the 1. Reduce: counts = {w: sum(groups[w]) for w in groups}.",
      "Sort with sorted(counts, key=lambda w: (-counts[w], w))[:5]: the minus puts big counts first and w breaks ties alphabetically. Then plough range(counts[top[0]]) rows.",
    ],
    ai: {
      title: "Cleaning the training text",
      body:
        "MapReduce was described by Google engineers Jeffrey Dean and Sanjay Ghemawat in 2004. Jobs like it still prepare AI training data: across thousands of machines they count words, filter out junk and find duplicate web pages, because a model trained on many copies of the same text tends to memorise it.",
      question: "Why do AI builders remove duplicate documents from the training data?",
      options: [
        "Duplicates make the files look untidy",
        "Repeated text wastes computing time and makes the model more likely to memorise and repeat it word for word",
        "Duplicate pages are always illegal",
      ],
      answer: 1,
      why: "Studies found that deduplicated data gives models that copy their training text less often and learn more per hour of computing.",
    },
  },
  {
    kind: "code",
    title: "The Overloaded Silo",
    tag: "Debug",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["dict", "list", "lambda"],
    mission:
      "This word count sends each word to one of R reducer machines, prints each machine's load, and stops if a machine gets more than cap pairs. The team's rule is a hash of the WHOLE word: add up ord() of every letter, then take % R. Right now the run stops because one machine is overloaded, and once that is fixed some word totals still come out too small. Find both bugs and fix them.",
    learn:
      "A shuffle must spread keys evenly, so real systems hash the whole key; splitting by first letter gives skew, because far more words start with s than with x. And a reducer must ADD each chunk's count to the running total, never overwrite it.",
    ...trail({
      moves: "E3",
      vars: {
        R: 3,
        cap: 12,
        chunks: ["sow corn in spring", "corn and squash grow", "the sun warms the soil", "pick squash in summer", "sell corn at the stall", "store seeds for spring"],
      },
      out: ["machine 0 load 9", "machine 1 load 6", "machine 2 load 10", "corn 3", "the 3", "in 2"],
    }),
    tests: [
      trail({
        moves: "S7",
        vars: {
          R: 3,
          cap: 12,
          chunks: ["goats nap in the hay", "the hens peck seeds", "seeds and hay in the barn", "sheep and goats graze", "the sheep sleep in the shed", "sun on the shed and the barn"],
        },
        out: ["machine 0 load 10", "machine 1 load 9", "machine 2 load 11", "the 7", "and 3", "in 3"],
      }),
      trail({
        moves: "E7",
        vars: {
          R: 4,
          cap: 10,
          chunks: ["plough the south field", "sow the south field", "water the north field", "sow seeds then rest", "pick the stones from the soil", "the sun sets on the field"],
        },
        out: ["machine 0 load 7", "machine 1 load 8", "machine 2 load 2", "machine 3 load 9", "the 7", "field 4", "south 2"],
      }),
    ],
    palette: [...PAL],
    par: 20,
    starter: SHUFFLE(),
    solution: SHUFFLE({ part: HASH, add: ADD }),
    mustFail: [
      SHUFFLE({ part: HASH }),
      SHUFFLE({ add: ADD }),
      // "fixing" the crash by removing the overload check: the loads are still skewed
      SHUFFLE({ add: ADD, guard: false }),
    ],
    hints: [
      "Run it and read the loads before the crash: one machine gets most of the words. Look at machine_for: which part of the word does it use?",
      "machine_for should use every letter: sum([ord(ch) for ch in w]) % R. For the second bug, look at the line that stores into counts: what happens to the old total when a word arrives from a second chunk?",
      "Change the return line to  return sum([ord(ch) for ch in w]) % R  and the reduce line to  counts[w] = counts.get(w, 0) + n.",
    ],
    ai: {
      title: "When one chip fails",
      body:
        "In a big training run every chip waits for the others at each step, so one slow or broken chip holds up thousands. Failures are normal at that scale: Meta reported hundreds of unexpected interruptions during a 54-day stretch of training a large Llama 3 model on about 16,000 GPUs.",
      question: "How do engineers stop a single hardware failure from wasting weeks of training?",
      options: [
        "They save checkpoints of the model regularly and restart from the latest one",
        "They train on only one chip so nothing can fail",
        "They ignore the broken chip's results forever",
      ],
      answer: 0,
      why: "A checkpoint is a saved copy of the model's numbers. After a failure the run restarts from it, losing only the work since the last save.",
    },
  },
  {
    kind: "code",
    title: "Harvest in Log Time",
    tag: "Boss",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["comp", "list", "algo"],
    // each printed round of 64 numbers is about 250 characters, above the default text size of 200
    py2Limits: { size: 400 },
    mission:
      "Final harvest! harvest lists the crates from each plot. The farm wants running totals (prefix sums), and with one robot per plot it can do it in a few rounds. Round with gap d = 1, 2, 4, ... (while d is less than the number of plots): EVERY plot i with i >= d adds the value from plot i - d, all at the same time, reading the OLD values. Print the whole list after each round, then rounds and adds (the total additions done). Nano ploughs one row per round.",
    learn:
      "Parallel prefix sums take about log2(n) rounds, so the span is tiny, but they do more work than the plain running total (about n log2 n adds instead of n - 1). Each round must read the old values, or the workers trip over each other's updates.",
    ...trail({ moves: "S6", vars: { harvest: HARVEST }, out: scanOut(HARVEST) }),
    tests: [
      trail({ moves: "E4", vars: { harvest: HARVEST_16 }, out: scanOut(HARVEST_16) }),
      trail({ moves: "S5", vars: { harvest: HARVEST_20 }, out: scanOut(HARVEST_20) }),
    ],
    palette: [...PAL],
    par: 15,
    starter:
      "a = list(harvest)\nn = len(a)\nadds = 0\nrounds = 0\nd = 1\n# while d < n: build the NEW list in one go, count the adds, print it, double d\n" +
      'print("rounds", rounds)\nprint("adds", adds)\n# then plough one row per round',
    solution: SCAN(),
    mustFail: [
      // updates the list in place, so later plots read values that were already changed this round
      SCAN({ step: IN_PLACE }),
      // counts the rounds with a rounded-down log2: 20 plots need 5 rounds, not 4
      SCAN({ rounds: true }),
      // counts an add for every plot, even the ones that just keep their value
      SCAN({ adds: "n" }),
    ],
    hints: [
      "Each round must build a brand-new list instead of changing a while you read it. Then every plot reads the OLD values, like robots working at the same time.",
      "A list comprehension builds it in one go: [a[i] + a[i - d] if i >= d else a[i] for i in range(n)]. Only plots d to n - 1 add, so that round does n - d additions.",
      "Inside while d < n: the new list, adds = adds + n - d, print(\" \".join([str(x) for x in a])), d = d * 2, rounds = rounds + 1. After the prints, for r in range(rounds): forward().",
    ],
    ai: {
      title: "The energy bill of AI",
      body:
        "Chips can add up their results in rounds of pairs, like your prefix rounds: 1,024 chips need only 10 rounds. But thousands of chips running for weeks use a lot of electricity, and data centres also need cooling, sometimes with large amounts of water.",
      question: "Should AI companies publish how much energy and water training a big model used?",
      options: [
        "Yes, always, so people can compare and push for greener training",
        "Only to governments, not to everyone",
        "No, it is a business secret",
      ],
      answer: -1,
      whyEach: [
        "Openness lets researchers, customers and voters compare models and reward efficient ones, though companies may worry about rivals.",
        "Regulators could check the numbers while some details stay private, but the public would have less to go on.",
        "Companies keep their costs private, but then nobody outside can tell how big AI's environmental footprint really is.",
      ],
      why: "There is no single right answer. Many researchers argue that measuring and reporting energy use is the first step to cutting it.",
    },
  },
];
