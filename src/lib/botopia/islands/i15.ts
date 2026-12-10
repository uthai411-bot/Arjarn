// Island 15 "Sort Station" (World 3, Grade 10): sorting algorithms written by hand. Swapping with a
// temporary variable, one bubble-sort pass, full bubble sort, then insertion sort with a comparison
// count. sorted() and .sort() are switched off: the child writes the algorithm.
import type { LevelDef } from "../levels.ts";
import { trail, trails } from "./trail.ts";

const BAN = ["sorted", ".sort", "min", "max"];
const DIRS = "NESW";

/** Road moves ("E2 S3") from Nano's commands: F = forward, L / R = turn. */
function movesOf(cmds: string[], start = "E"): string {
  let d = DIRS.indexOf(start);
  const out: string[] = [];
  for (const c of cmds) {
    if (c === "F") {
      const ch = DIRS[d];
      const last = out[out.length - 1];
      if (last && last[0] === ch) out[out.length - 1] = ch + (Number(last.slice(1)) + 1);
      else out.push(ch + "1");
    } else d = (d + (c === "R" ? 1 : 3)) % 4;
  }
  return out.join(" ");
}

/** Walk each leg, then turn (one turn per leg; a turn after the last leg changes nothing). */
function legRoute(legs: number[], turns: string[]): string {
  return movesOf(legs.flatMap((n, i) => [...Array<string>(n).fill("F"), turns[i] === "left" ? "L" : "R"]));
}
const all = (t: string, n: number) => Array<string>(n).fill(t);

const SORT_PASSES =
  "for k in range(len(legs)):\n    for i in range(len(legs) - 1):\n        if legs[i] > legs[i + 1]:\n            tmp = legs[i]\n            legs[i] = legs[i + 1]\n            legs[i + 1] = tmp";

// Boss: legs arrive shuffled; sorted, they are the route, and turns[k] is the turn after leg k
const BOSS = [
  { legs: [4, 2, 5, 3], sorted: [2, 3, 4, 5], turns: ["right", "left", "left", "right"], rocks: [4, 8, 12] },
  { legs: [6, 3, 1, 4], sorted: [1, 3, 4, 6], turns: ["left", "right", "right", "left"], rocks: [3, 7, 11] },
  { legs: [5, 2, 6, 2, 3], sorted: [2, 2, 3, 5, 6], turns: ["left", "right", "left", "right", "right"], rocks: [5, 10, 16] },
];
/** insertion sort comparisons (what the boss must print) */
function insertionComps(xs: number[]): number {
  const a = [...xs];
  let c = 0;
  for (let i = 1; i < a.length; i++)
    for (let j = i; j > 0; j--) {
      c++;
      if (a[j - 1] <= a[j]) break;
      [a[j - 1], a[j]] = [a[j], a[j - 1]];
    }
  return c;
}
const fmt = (xs: number[]) => `[${xs.join(", ")}]`;
const boss = (b: (typeof BOSS)[number]) =>
  trail({
    moves: legRoute(b.sorted, b.turns),
    marks: Object.fromEntries(b.rocks.map((r) => [r, "R"])),
    vars: { legs: b.legs, turns: b.turns },
    out: [`${fmt(b.sorted)} ${insertionComps(b.legs)}`],
  });

export const ISLAND_15: LevelDef[] = [
  {
    kind: "code",
    title: "Swap Shop",
    tag: "Tutorial",
    python: true,
    py2: true,
    py2Tags: ["list", "var"],
    mission:
      "The dispatcher typed Nano's route legs, but the first two are in the wrong order. Swap legs[0] and legs[1], then the loop below walks each leg and turns right. Careful: if you write legs[0] = legs[1] first, the old legs[0] is lost!",
    learn: "To swap two items, keep one in a temporary variable first: tmp = a, a = b, b = tmp. Every sorting algorithm is built from swaps like this.",
    ...trails(
      { moves: legRoute([3, 2, 4], all("right", 3)), vars: { legs: [2, 3, 4] } },
      { moves: legRoute([2, 4, 3, 2], all("right", 4)), vars: { legs: [4, 2, 3, 2] } },
      { moves: legRoute([4, 3, 2, 1], all("right", 4)), vars: { legs: [3, 4, 2, 1] } },
    ),
    palette: ["F", "R", "rep"],
    par: 7,
    py2Ban: BAN,
    starter: "# swap legs[0] and legs[1] here\n\nfor n in legs:\n    for i in range(n):\n        forward()\n    right()",
    solution: "tmp = legs[0]\nlegs[0] = legs[1]\nlegs[1] = tmp\nfor n in legs:\n    for i in range(n):\n        forward()\n    right()",
    mustFail: [
      "legs[0] = legs[1]\nlegs[1] = legs[0]\nfor n in legs:\n    for i in range(n):\n        forward()\n    right()",
      "for n in legs:\n    for i in range(n):\n        forward()\n    right()",
    ],
    hints: [
      "Add print(legs) before the loop to see the list. Which two numbers need to change places?",
      "legs[0] = legs[1] overwrites legs[0], so its old value is gone. Save it in another variable first.",
      "Three lines at the top: tmp = legs[0], then legs[0] = legs[1], then legs[1] = tmp.",
    ],
    ai: {
      title: "Ranking is sorting",
      body:
        "When a search engine or a video app shows you results, it gives every item a score and then sorts. Sorting millions of items fast is one of the most-used jobs a computer does, and it is all built from comparing and swapping.",
      question: "Why do you need tmp to swap two values?",
      options: ["Python needs three lines for every job", "Without it, the first value is overwritten and lost", "tmp makes the list sorted"],
      answer: 1,
      why: "After legs[0] = legs[1], both places hold the same number. Saving the old value in tmp lets you put it back in the other place.",
    },
  },
  {
    kind: "code",
    title: "Bubble Pass",
    tag: "Practice",
    python: true,
    py2: true,
    py2Tags: ["algo", "list"],
    mission:
      "Crates arrive in a random order. Do ONE bubble-sort pass: compare each pair of neighbours from left to right and swap them if the left one is bigger. The heaviest crate bubbles to the end. Print the list after the pass, then carry the heaviest crate: walk crates[-1] steps to the flag. max() is switched off!",
    learn: "One bubble-sort pass compares neighbours and swaps them when they're in the wrong order. After one pass the biggest item is guaranteed to be at the end.",
    ...trails(
      { moves: "E7", vars: { crates: [4, 7, 2, 5, 3] }, out: ["[4, 2, 5, 3, 7]"] },
      { moves: "E8", vars: { crates: [6, 3, 8, 1, 5, 2] }, out: ["[3, 6, 1, 5, 2, 8]"] },
      { moves: "E9", vars: { crates: [9, 2, 6, 4] }, out: ["[2, 6, 4, 9]"] },
    ),
    palette: ["F", "rep", "if"],
    par: 8,
    py2Ban: BAN,
    solution:
      "for i in range(len(crates) - 1):\n    if crates[i] > crates[i + 1]:\n        tmp = crates[i]\n        crates[i] = crates[i + 1]\n        crates[i + 1] = tmp\nprint(crates)\nfor i in range(crates[-1]):\n    forward()",
    mustFail: [
      "print(crates)\nfor i in range(crates[-1]):\n    forward()",
      "for k in range(len(crates)):\n    for i in range(len(crates) - 1):\n        if crates[i] > crates[i + 1]:\n            tmp = crates[i]\n            crates[i] = crates[i + 1]\n            crates[i + 1] = tmp\nprint(crates)\nfor i in range(crates[-1]):\n    forward()",
    ],
    hints: [
      "Loop i over the positions that HAVE a right-hand neighbour: range(len(crates) - 1). Then compare crates[i] with crates[i + 1].",
      "If crates[i] > crates[i + 1], swap them with a tmp variable, like in Swap Shop. Only one pass: no outer loop!",
      "for i in range(len(crates) - 1): if crates[i] > crates[i + 1]: swap with tmp. Then print(crates) and walk range(crates[-1]).",
    ],
    ai: {
      title: "Small steps, big result",
      body:
        "Bubble sort never looks at the whole list at once: it only ever compares two neighbours. Many algorithms (and AI training loops) work like this, repeating a tiny local step until the whole thing is in order.",
      question: "After ONE bubble pass, what do you know for sure?",
      options: ["The whole list is sorted", "The smallest item is first", "The biggest item is at the end"],
      answer: 2,
      why: "The biggest item wins every comparison it meets, so it keeps moving right until it reaches the end. The rest may still be out of order.",
    },
  },
  {
    kind: "code",
    title: "Bubble Sort",
    tag: "Twist",
    python: true,
    py2: true,
    py2Tags: ["algo", "list", "var"],
    mission:
      "Nano's legs are shuffled. Sorted from shortest to longest, they make a growing spiral to the flag (walk a leg, turn right). Write the full bubble sort: repeat the pass enough times, count every swap, and print the sorted list and the number of swaps.",
    learn: "Bubble sort repeats the pass until nothing is out of order. A list of n items needs at most n passes. Counting swaps measures how 'unsorted' the list was.",
    ...trails(
      { moves: legRoute([2, 3, 5, 6], all("right", 4)), vars: { legs: [5, 2, 6, 3] }, out: ["[2, 3, 5, 6] 3"] },
      { moves: legRoute([1, 2, 3, 4, 6], all("right", 5)), vars: { legs: [4, 1, 3, 2, 6] }, out: ["[1, 2, 3, 4, 6] 4"] },
      { moves: legRoute([2, 3, 4, 7], all("right", 4)), vars: { legs: [3, 7, 2, 4] }, out: ["[2, 3, 4, 7] 3"] },
    ),
    palette: ["F", "R", "rep", "if"],
    par: 13,
    py2Ban: BAN,
    solution: `swaps = 0\n${SORT_PASSES.replace("tmp\n", "tmp\n")}\n            swaps += 1\nprint(legs, swaps)\nfor n in legs:\n    for i in range(n):\n        forward()\n    right()`,
    mustFail: [
      "swaps = 0\nfor i in range(len(legs) - 1):\n    if legs[i] > legs[i + 1]:\n        tmp = legs[i]\n        legs[i] = legs[i + 1]\n        legs[i + 1] = tmp\n        swaps += 1\nprint(legs, swaps)\nfor n in legs:\n    for i in range(n):\n        forward()\n    right()",
    ],
    hints: [
      "Start from your Bubble Pass code. One pass isn't enough here: put it inside another loop that runs len(legs) times.",
      "Make swaps = 0 before the loops and add swaps += 1 inside the if, right after the swap.",
      "for k in range(len(legs)): for i in range(len(legs) - 1): if legs[i] > legs[i + 1]: swap and swaps += 1. Then print(legs, swaps) and walk each leg, turning right.",
    ],
    ai: {
      title: "How fast is fast?",
      body:
        "Bubble sort does about n x n comparisons. For 10 items that's 100, but for a million items it's a million million! Faster algorithms like merge sort need far fewer. Choosing a good algorithm matters more than a fast computer.",
      question: "Which list needs the MOST swaps in bubble sort?",
      options: ["A list that is already sorted", "A list sorted backwards, biggest first", "A list with only one item"],
      answer: 1,
      why: "In a backwards list every pair is in the wrong order, so every comparison causes a swap. A sorted list needs none.",
    },
  },
  {
    kind: "code",
    title: "Sorting Glitch",
    tag: "Debug",
    python: true,
    py2: true,
    py2Tags: ["algo", "list"],
    mission:
      "This bubble sort should put the legs in order from shortest to longest, so Nano spirals out to the flag turning LEFT. It crashes, and even when it runs, Nano gets lost. Find the two bugs.",
    learn: "Two classic sorting bugs: reading past the end of the list (i + 1 must still be a real position) and comparing the wrong way round, which sorts backwards.",
    ...trails(
      { moves: legRoute([2, 3, 4, 6], all("left", 4)), vars: { legs: [6, 2, 4, 3] } },
      { moves: legRoute([1, 2, 3, 5], all("left", 4)), vars: { legs: [5, 1, 3, 2] } },
      { moves: legRoute([2, 3, 4, 5, 6], all("left", 5)), vars: { legs: [3, 6, 2, 5, 4] } },
    ),
    palette: ["F", "L", "rep", "if"],
    par: 10,
    py2Ban: BAN,
    starter:
      "for k in range(len(legs)):\n    for i in range(len(legs)):\n        if legs[i] < legs[i + 1]:\n            tmp = legs[i]\n            legs[i] = legs[i + 1]\n            legs[i + 1] = tmp\nfor n in legs:\n    for i in range(n):\n        forward()\n    left()",
    solution: `${SORT_PASSES}\nfor n in legs:\n    for i in range(n):\n        forward()\n    left()`,
    mustFail: [
      "for k in range(len(legs)):\n    for i in range(len(legs) - 1):\n        if legs[i] < legs[i + 1]:\n            tmp = legs[i]\n            legs[i] = legs[i + 1]\n            legs[i + 1] = tmp\nfor n in legs:\n    for i in range(n):\n        forward()\n    left()",
    ],
    hints: [
      "Run it and read the error: which position doesn't exist? When i is the LAST position, what is i + 1?",
      "After fixing the crash, add print(legs) after the sort. Is it shortest-first or longest-first? Look at the comparison sign.",
      "Change the inner loop to range(len(legs) - 1) and the test to  if legs[i] > legs[i + 1]:",
    ],
    ai: {
      title: "Edge cases",
      body:
        "Most bugs hide at the edges: the first item, the last item, an empty list. Professional testers write special tests just for these edge cases, and AI systems are checked the same way on rare, unusual inputs.",
      question: "In a list of 5 items, what is the last safe value of i when you use legs[i + 1]?",
      options: ["3", "4", "5"],
      answer: 0,
      why: "Positions go from 0 to 4. legs[i + 1] must be at most legs[4], so i can be at most 3. That's why the loop is range(len(legs) - 1).",
    },
  },
  {
    kind: "code",
    title: "Station Master",
    tag: "Boss",
    python: true,
    py2: true,
    py2Tags: ["algo", "list", "logic", "var"],
    mission:
      "Boss! Sort the legs with INSERTION sort: take each item from position 1 onwards and slide it left past every bigger item. Count a comparison every time you compare legs[j - 1] with legs[j], and print the sorted list and the count. Then drive: walk each sorted leg (mining any rock in the way) and after leg k turn the way turns[k] says.",
    learn: "Insertion sort builds a sorted part on the left and slides each new item into place. On nearly-sorted data it stops early, so it often needs fewer comparisons than bubble sort.",
    heights: boss(BOSS[0]).heights,
    objects: boss(BOSS[0]).objects,
    out: boss(BOSS[0]).out,
    vars: boss(BOSS[0]).vars,
    tests: [boss(BOSS[1]), boss(BOSS[2])],
    palette: ["F", "L", "R", "M", "rep", "while", "ifelse"],
    conds: ["rockAhead"],
    par: 21,
    py2Ban: BAN,
    solution:
      "comps = 0\nfor i in range(1, len(legs)):\n    j = i\n    while j > 0:\n        comps += 1\n        if legs[j - 1] <= legs[j]:\n            break\n        tmp = legs[j]\n        legs[j] = legs[j - 1]\n        legs[j - 1] = tmp\n        j -= 1\nprint(legs, comps)\nfor k in range(len(legs)):\n    for s in range(legs[k]):\n        if rock_ahead():\n            mine()\n        forward()\n    if turns[k] == \"left\":\n        left()\n    else:\n        right()",
    mustFail: [
      "print(legs, 0)\nfor k in range(len(legs)):\n    for s in range(legs[k]):\n        if rock_ahead():\n            mine()\n        forward()\n    if turns[k] == \"left\":\n        left()\n    else:\n        right()",
      "comps = 0\nfor i in range(1, len(legs)):\n    j = i\n    while j > 0:\n        comps += 1\n        if legs[j - 1] <= legs[j]:\n            break\n        tmp = legs[j]\n        legs[j] = legs[j - 1]\n        legs[j - 1] = tmp\n        j -= 1\nprint(legs, comps)\nfor k in range(len(legs)):\n    for s in range(legs[k]):\n        forward()\n    if turns[k] == \"left\":\n        left()\n    else:\n        right()",
    ],
    hints: [
      "Sorting part: for i in range(1, len(legs)): set j = i, then keep swapping legs[j] with legs[j - 1] and moving j left while the left one is bigger.",
      "Use while j > 0: add 1 to comps, break if legs[j - 1] <= legs[j], otherwise swap and do j -= 1. Driving part: for each k, walk legs[k] steps (mine first if rock_ahead()), then turn by turns[k].",
      "comps = 0 / for i in range(1, len(legs)): j = i / while j > 0: comps += 1, if legs[j - 1] <= legs[j]: break, swap with tmp, j -= 1. Then print(legs, comps) and drive with for k in range(len(legs)).",
    ],
    ai: {
      title: "Sorting your feed",
      body:
        "Recommendation AIs score thousands of posts for you, then sort them so the 'best' come first. The sorting is plain algorithm, but the scores come from a model trained on what people clicked, which can push some posts up unfairly. Engineers have to check both parts.",
      question: "Your insertion sort and a bubble sort both finish. What is the same about their results?",
      options: ["They made the same number of comparisons", "Nothing, they give different orders", "They produce the same sorted list"],
      answer: 2,
      why: "Every correct sorting algorithm gives the same sorted list. They differ in HOW much work they do: comparisons, swaps and time.",
    },
  },
];
