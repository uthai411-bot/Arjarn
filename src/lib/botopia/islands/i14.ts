// Island 14 "Search Sands" (World 3, Grade 9): searching algorithms. Linear search (and why it should
// stop at the first match), counting and filtering, finding the biggest item's position, and binary
// search, where every decision is also a real left / right turn in the dunes.
import type { LevelDef } from "../levels.ts";
import { grid, trails } from "./trail.ts";

/** a road going east with a dead-end side road to the right every 2 tiles; side road `at` (0 = first)
 *  is the real one and leads down to the flag */
function junctions(n: number, at: number): string[] {
  const w = 2 * n + 1;
  const tx = 2 * (at + 1);
  const row = (f: (x: number) => string) => Array.from({ length: w }, (_, x) => f(x)).join("");
  return [
    row((x) => (x === 0 ? "S" : ".")),
    row((x) => (x >= 2 && x % 2 === 0 ? "." : "#")),
    row((x) => (x === tx ? "." : "#")),
    row((x) => (x === tx ? "F" : "#")),
  ];
}

const FIND = "def find(xs, t):\n    for i in range(len(xs)):\n        if xs[i] == t:\n            return i\n    return -1";
const DRIVE = "j = 0\nwhile not at_flag():\n    forward()\n    if path_right():\n        if j == k:\n            right()\n        j += 1";
const BIN_TOP = "lo = 0\nhi = len(codes) - 1\nsteps = 0\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    steps += 1\n    if codes[mid] == target:\n        break\n    while path_ahead():\n        forward()";
const BIN_END = "while not at_flag():\n    forward()\nprint(mid, steps)";

export const ISLAND_14: LevelDef[] = [
  {
    kind: "code",
    title: "Find the Crate",
    tag: "Tutorial",
    python: true,
    py2: true,
    py2Tags: ["algo", "param"],
    mission:
      "The dune market stores crates in a list. find(xs, t) should return the position of the FIRST crate equal to t, or -1 if there isn't one. Right now it always gives up. Replace pass with a check, print the answer, and walk to the flag.",
    learn: "Linear search: look at each item in order. As soon as you find it, return its position: that also stops the loop. If the loop ends without finding it, return -1.",
    ...trails(
      { moves: "E5", vars: { crates: ["hay", "corn", "egg", "corn", "milk"], target: "corn" }, out: ["1"] },
      { moves: "E7", vars: { crates: ["wool", "milk", "hay", "eggs", "seed", "corn"], target: "seed" }, out: ["4"] },
      { moves: "E4", vars: { crates: ["hay", "corn", "milk"], target: "eggs" }, out: ["-1"] },
    ),
    palette: ["F", "while", "if", "rep", "fn"],
    py2Ban: [".index", ".find"],
    par: 8,
    starter: `def find(xs, t):\n    for i in range(len(xs)):\n        pass  # check xs[i] here\n    return -1\n\nprint(find(crates, target))\nwhile not at_flag():\n    forward()`,
    solution: `${FIND}\n\nprint(find(crates, target))\nwhile not at_flag():\n    forward()`,
    mustFail: [
      "pos = -1\nfor i in range(len(crates)):\n    if crates[i] == target:\n        pos = i\nprint(pos)\nwhile not at_flag():\n    forward()",
    ],
    hints: [
      "Replace pass with an if: is xs[i] equal to t?",
      "If it is, return i straight away. On map 1 there are two corn crates: returning at once gives you the FIRST one.",
      "Change pass to two lines:  if xs[i] == t:  and inside it  return i",
    ],
    ai: {
      title: "Search is everywhere",
      body:
        "Every time you search a website, find a song, or ask an assistant a question, a search algorithm runs. Linear search checks things one by one. It's simple, but with billions of items it would be far too slow, so big systems use cleverer searches.",
      question: "If a list has 1,000 items and the target isn't there, how many items does linear search check?",
      options: ["1", "500", "All 1,000"],
      answer: 2,
      why: "To be sure it isn't there, linear search must look at every single item. That's its worst case.",
    },
  },
  {
    kind: "code",
    title: "Harvest Filter",
    tag: "Practice",
    python: true,
    py2: true,
    py2Tags: ["algo", "logic"],
    mission:
      "Each tile shows the weight of a melon. The buyer only wants melons from low to high (both included): each map has its own low and high. Walk the road and print how many melons fit, and their total weight, like: 4 18",
    learn: "Filtering: keep only the items that pass a test. 'low <= n <= high' is written  n >= low and n <= high  here. Keep a count and a total as you go.",
    ...trails(
      { moves: "E9", marks: { 1: "2", 2: "5", 3: "7", 4: "4", 5: "6", 6: "9", 7: "3", 8: "8" }, vars: { low: 3, high: 6 }, out: ["4 18"] },
      { moves: "E8", marks: { 1: "9", 2: "1", 3: "6", 4: "8", 5: "7", 6: "5", 7: "2" }, vars: { low: 5, high: 7 }, out: ["3 18"] },
      { moves: "E10", marks: { 1: "4", 2: "4", 3: "1", 4: "9", 5: "2", 6: "3", 7: "8", 8: "4", 9: "6" }, vars: { low: 2, high: 4 }, out: ["5 17"] },
    ),
    palette: ["F", "while", "if"],
    py2Ban: [".count"],
    par: 9,
    solution:
      "count = 0\ntotal = 0\nwhile not at_flag():\n    forward()\n    n = number()\n    if n >= low and n <= high:\n        count += 1\n        total += n\nprint(count, total)",
    mustFail: ["count = 0\ntotal = 0\nwhile not at_flag():\n    forward()\n    n = number()\n    if n >= low:\n        count += 1\n        total += n\nprint(count, total)"],
    hints: [
      "Start count and total at 0 before the loop. Read number() into a variable n after each step.",
      "A melon fits if n is at least low AND at most high. Then add 1 to count and n to total.",
      "if n >= low and n <= high:  count += 1  total += n.  After the loop:  print(count, total)",
    ],
    ai: {
      title: "Filtering data",
      body:
        "Before training, data scientists filter their data: remove broken photos, keep only one language, drop values that are impossible. A filter that is too loose lets bad data in; one that is too strict throws good data away.",
      question: "With low = 3 and high = 6, which melon weights pass the filter?",
      options: ["Only 4 and 5", "3, 4, 5 and 6", "Everything above 3"],
      answer: 1,
      why: ">= and <= include the edges, so 3 and 6 pass as well as 4 and 5.",
    },
  },
  {
    kind: "code",
    title: "Biggest Field",
    tag: "Twist",
    python: true,
    py2: true,
    py2Tags: ["algo", "list"],
    mission:
      "Side roads lead off to the right. fields gives the size of the field down each one, in order. Nano must take the side road to the BIGGEST field. Find the POSITION of the biggest number yourself (max( ) is switched off), then count side roads as you drive.",
    learn: "To find where the biggest item is, keep best = the position of the biggest so far. Compare fields[i] with fields[best], not with best itself: one is a size, the other is a position.",
    ...grid(junctions(4, 1), "E", { vars: { fields: [3, 8, 5, 6] } }),
    tests: [grid(junctions(5, 2), "E", { vars: { fields: [7, 2, 9, 4, 1] } }), grid(junctions(3, 0), "E", { vars: { fields: [9, 4, 6] } })],
    palette: ["F", "R", "while", "if", "rep"],
    conds: ["pathRight", "atFlag"],
    py2Ban: ["max", ".index", "sorted", ".sort"],
    par: 12,
    solution: `best = 0\nfor i in range(len(fields)):\n    if fields[i] > fields[best]:\n        best = i\nk = best\n${DRIVE}`,
    mustFail: [
      `best = 0\nfor i in range(len(fields)):\n    if fields[i] > best:\n        best = i\nk = best\n${DRIVE}`,
      `k = 0\n${DRIVE}`,
    ],
    hints: [
      "First the search: best = 0, then for every position i, if fields[i] is bigger than fields[best], set best = i.",
      "Then drive: j counts side roads. Each time path_right() is True, turn right if j == best, and add 1 to j.",
      "Make sure you compare fields[i] > fields[best]. Comparing fields[i] > best mixes up a size with a position.",
    ],
    ai: {
      title: "Argmax: picking the best option",
      body:
        "When an AI chooses, it often scores every option and picks the position of the highest score. That's called argmax. A chatbot does it for the next word; a game AI does it for the next move.",
      question: "fields = [3, 8, 5, 6]. What is the POSITION of the biggest field?",
      options: ["8", "3", "1"],
      answer: 2,
      why: "The biggest value is 8, and it sits at position 1 (positions start at 0). Nano needs the position to know which road to take.",
    },
  },
  {
    kind: "code",
    title: "Gave Up Too Soon",
    tag: "Debug",
    python: true,
    py2: true,
    py2Tags: ["algo", "param"],
    mission:
      "Nano must take the side road to the crate called target. find( ) has TWO bugs: it gives up after looking at only one crate, and it never looks at the last crate. Nano drives straight past every side road and into the sea!",
    learn: "Only return -1 after the loop has checked EVERY item. range(len(xs)) gives every position 0 to len - 1; range(len(xs) - 1) misses the last one.",
    ...grid(junctions(4, 3), "E", { vars: { crates: ["hay", "corn", "seed", "milk"], target: "milk" } }),
    tests: [
      grid(junctions(3, 1), "E", { vars: { crates: ["egg", "wool", "hay"], target: "wool" } }),
      grid(junctions(5, 0), "E", { vars: { crates: ["seed", "hay", "corn", "egg", "milk"], target: "seed" } }),
    ],
    palette: ["F", "R", "while", "ifelse", "rep", "fn"],
    conds: ["pathRight", "atFlag"],
    py2Ban: [".index", ".find"],
    par: 13,
    starter: `def find(xs, t):\n    for i in range(len(xs) - 1):\n        if xs[i] == t:\n            return i\n        else:\n            return -1\n\nk = find(crates, target)\n${DRIVE}`,
    solution: `${FIND}\n\nk = find(crates, target)\n${DRIVE}`,
    mustFail: [
      `def find(xs, t):\n    for i in range(len(xs) - 1):\n        if xs[i] == t:\n            return i\n    return -1\n\nk = find(crates, target)\n${DRIVE}`,
      `def find(xs, t):\n    for i in range(len(xs)):\n        if xs[i] == t:\n            return i\n        else:\n            return -1\n\nk = find(crates, target)\n${DRIVE}`,
    ],
    hints: [
      "Add print(k) after the find line and run it. Why is it -1 when the crate is in the list?",
      "The else: return -1 runs on the very first crate that doesn't match. Move return -1 out of the loop. Then check the range.",
      "Delete the else line, unindent return -1 so it lines up with for, and use range(len(xs)).",
    ],
    ai: {
      title: "Bugs in AI code",
      body:
        "Off-by-one bugs, like missing the last item, are among the most common bugs in all software, including AI. A data loader that skips the last example of every batch can quietly make a model worse, and nobody notices for weeks.",
      question: "If xs has 4 items, which positions does range(len(xs) - 1) visit?",
      options: ["0, 1, 2", "0, 1, 2, 3", "1, 2, 3"],
      answer: 0,
      why: "len(xs) - 1 is 3, and range(3) is 0, 1, 2. Position 3, the last item, is never checked.",
    },
  },
  {
    kind: "code",
    title: "Binary Dunes",
    tag: "Boss",
    python: true,
    py2: true,
    py2Tags: ["algo", "logic"],
    mission:
      "Boss! codes is a SORTED list. Use binary search to find target: look at the middle code; if it's too small, the target is in the right half, so Nano turns RIGHT at the next T-junction; if too big, LEFT. When you find it, walk to the flag and print the position and how many middles you checked, like: 5 3",
    learn: "Binary search halves the list every time: lo and hi mark the part still in play, mid = (lo + hi) // 2. 1,000 sorted items need at most 10 checks instead of 1,000.",
    ...trails(
      {
        moves: "E3 S3 E3",
        branches: [
          { at: 3, moves: "N2" },
          { at: 6, moves: "W2" },
        ],
        vars: { codes: [4, 9, 15, 22, 30, 37, 41, 50, 58], target: 37 },
        out: ["5 3"],
      },
      {
        moves: "E2 N3 E3",
        branches: [
          { at: 2, moves: "S2" },
          { at: 5, moves: "W2" },
        ],
        vars: { codes: [2, 6, 11, 17, 23, 28, 33, 39, 44, 52, 60], target: 17 },
        out: ["3 3"],
      },
      {
        moves: "E3 S2 W3",
        branches: [
          { at: 3, moves: "N2" },
          { at: 5, moves: "E2" },
        ],
        vars: { codes: [1, 5, 8, 13, 21, 34, 55], target: 55 },
        out: ["6 3"],
      },
    ),
    palette: ["F", "L", "R", "while", "ifelse"],
    conds: ["pathAhead", "atFlag"],
    py2Ban: [".index", ".find"],
    par: 19,
    solution: `${BIN_TOP}\n    if codes[mid] < target:\n        lo = mid + 1\n        right()\n    else:\n        hi = mid - 1\n        left()\n${BIN_END}`,
    mustFail: [
      `${BIN_TOP}\n    if codes[mid] < target:\n        lo = mid + 1\n        left()\n    else:\n        hi = mid - 1\n        right()\n${BIN_END}`,
      "mid = 0\nsteps = 0\nfor i in range(len(codes)):\n    steps += 1\n    if codes[i] == target:\n        mid = i\n        break\nwhile not at_flag():\n    if not path_ahead():\n        right()\n    forward()\nprint(mid, steps)",
    ],
    hints: [
      "Set lo = 0, hi = len(codes) - 1 and steps = 0. While lo <= hi: mid = (lo + hi) // 2, add 1 to steps, and break if codes[mid] == target.",
      "If you didn't find it yet: walk to the T-junction (while path_ahead(): forward()). Too small? lo = mid + 1 and turn right. Too big? hi = mid - 1 and turn left.",
      "After the search loop: while not at_flag(): forward(), then print(mid, steps).",
    ],
    ai: {
      title: "Halving the problem",
      body:
        "Binary search is one of the most powerful ideas in computing. Databases and search engines use cousins of it to find one record among billions in a blink. It only works on sorted data, which is why so much effort goes into keeping data in order.",
      question: "About how many checks does binary search need for 1,000,000 sorted items?",
      options: ["About 20", "About 1,000", "About 500,000"],
      answer: 0,
      why: "Each check halves what's left: 1,000,000 → 500,000 → ... → 1 takes about 20 halvings. Linear search might need a million checks.",
    },
  },
];
