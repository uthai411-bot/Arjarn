// Island 127 "Proof Plateau" (Y1, island 3 of 13: University Year 1: Foundations of Computer Science).
// Topic: Proofs and counterexamples: direct proof, contradiction, invariants, and why one counterexample is enough
// Strands: MTH, ALG, DBG. Theme: mine. Full brief: docs/botopia-islands.json ("127").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 127.
//   1. Tutorial (py2, faded-copy): 'n*n + n + 41 is always prime': the worked checker loops n from 0; finish it so it prints the first counterexample (n = 40).
//   2. Practice (py2, write-program): Insert assert lines that check 'the left part is sorted' after each step of insertion sort; all 3 test lists must pass without assertion errors.
//   3. Twist (py2, write-program): Nano moves like a knight on a huge board (coordinates near 10^6). Print REACHABLE or IMPOSSIBLE in one step count using colour parity; BFS runs out of ticks (mustFail).
//   4. Debug (NEW_KIND:testlab, test-cases): Testlab break mode: the claim 'this max_gap function is correct' is false. Find an input where it differs from the reference.
//   5. Boss (py2, mini-project): For every board up to 6x6, check that the domino tiling claim holds by computing it; print the table and the general rule as a sentence choice on the AI card.
//
// Adaptations (the verifier judges printed lines and reaching the flag):
// - Tutorial: each map gives its own constant c in n*n + n + c (41, 17, 11), so a typed-in answer can't pass;
//   the program prints the first counterexample n and its value (map 1: "40 1681").
// - Practice: an assert can't be seen from outside, so the program also prints the left part after every
//   step. Those lines ARE the invariant, so the judge checks it too; the assert stops a broken sort early.
// - Twist: "in one step count" = each trip gives an exact number of moves k, always far bigger than the
//   distance, so only the colour parity decides. BFS (the mustFail) can't finish on boards this big.
// - Boss: printing only yes / no would let "assume the rule" pass, so the table holds the NUMBER of tilings
//   of every r x c board, computed by search with memory; the last line says whether the claim held, and
//   the general rule is the AI card's sentence choice.
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

const WALK = "while not at_flag():\n    forward()";

const IS_PRIME =
  "def is_prime(x):\n    if x < 2:\n        return False\n    d = 2\n    while d * d <= x:\n        if x % d == 0:\n            return False\n        d += 1\n    return True";

/** insertion sort that prints the sorted left part after each step; `cond` is the inner loop test */
const INSERTION = (cond: string) =>
  `for i in range(1, len(xs)):\n    key = xs[i]\n    j = i - 1\n    while ${cond}:\n        xs[j + 1] = xs[j]\n        j -= 1\n    xs[j + 1] = key\n    part = xs[:i + 1]\n    assert all(part[k] <= part[k + 1] for k in range(i)), "left part is not sorted"\n    print(part)\n${WALK}`;

/** the boss's tiling counter; `horiz` is the test for a domino lying flat, `memo` switches the memory on */
const TILINGS = (horiz: string, memo: boolean) =>
  "def tilings(rows, cols):\n" +
  "    memo = {}\n" +
  "    def go(pos, mask):\n" +
  "        if pos == rows * cols:\n" +
  "            return 1\n" +
  (memo ? "        if (pos, mask) in memo:\n            return memo[(pos, mask)]\n" : "") +
  "        if mask & 1:\n" +
  "            total = go(pos + 1, mask >> 1)\n" +
  "        else:\n" +
  "            total = 0\n" +
  `            if ${horiz}:\n` +
  "                total += go(pos + 2, mask >> 2)\n" +
  "            if pos + cols < rows * cols:\n" +
  "                total += go(pos + 1, (mask >> 1) | (1 << (cols - 1)))\n" +
  "        memo[(pos, mask)] = total\n" +
  "        return total\n" +
  "    return go(0, 0)";
const TABLE =
  "holds = True\n" +
  "for r in range(1, n + 1):\n" +
  "    row = [tilings(r, c) for c in range(1, n + 1)]\n" +
  '    print(" ".join(str(t) for t in row))\n' +
  "    for c in range(1, n + 1):\n" +
  "        if (row[c - 1] > 0) != (r * c % 2 == 0):\n" +
  "            holds = False\n" +
  'print("claim holds" if holds else "claim fails")\n' +
  "while not at_flag():\n" +
  "    if rock_ahead():\n" +
  "        mine()\n" +
  "    forward()";
const H_OK = "(pos + 1) % cols != 0 and not mask & 2";

export const ISLAND_127: LevelDef[] = [
  // ------------------------------------------------------------------ 1. Tutorial
  {
    kind: "code",
    title: "Euler's Lucky Number",
    tag: "Tutorial",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["algo", "logic"],
    mission:
      "Welcome to Proof Plateau! In 1772 Euler noticed that n * n + n + 41 is prime for n = 0, 1, 2, 3, ... and it keeps working for a long time. Is it ALWAYS prime? Each map gives you its own constant c. The checker is_prime is already written. Finish the search: try n = 0, 1, 2, ... while the value is still prime, then print the first n that breaks the claim and its value. Then walk to the flag.",
    learn:
      "A claim about ALL n can't be proved by examples, however many pass. But one counterexample is enough to disprove it, and a computer is very good at hunting for one.",
    ...trails(
      { moves: "E6", vars: { c: 41 }, out: ["40 1681"] },
      { moves: "S4", vars: { c: 17 }, out: ["16 289"] },
      { moves: "E3", vars: { c: 11 }, out: ["10 121"] },
    ),
    palette: ["F", "while", "if", "fn"],
    par: 15,
    starter: `${IS_PRIME}\n\n# Claim: n * n + n + c is prime for every n = 0, 1, 2, ...\nn = 0\n# keep adding 1 to n while the value for n is still prime\nprint(n, n * n + n + c)\n${WALK}`,
    solution: `${IS_PRIME}\n\nn = 0\nwhile is_prime(n * n + n + c):\n    n += 1\nprint(n, n * n + n + c)\n${WALK}`,
    mustFail: [
      // "it worked on the first 10 examples, so it must be true"
      `${IS_PRIME}\n\nok = True\nfor n in range(10):\n    if not is_prime(n * n + n + c):\n        ok = False\nprint("always prime" if ok else "not always")\n${WALK}`,
      // the classic checker bug: d * d < x never tests the square root, so 41 * 41 looks prime
      `${IS_PRIME.replace("d * d <= x", "d * d < x")}\n\nn = 0\nwhile is_prime(n * n + n + c):\n    n += 1\nprint(n, n * n + n + c)\n${WALK}`,
    ],
    hints: [
      "The search is a while loop: as long as is_prime(n * n + n + c) is True, the claim still holds for this n, so move on to the next n.",
      "When the loop stops, n is the first value where the claim breaks. The print line under the loop is already right.",
      "Replace the comment with  while is_prime(n * n + n + c):  and inside it  n += 1",
    ],
    ai: {
      title: "Patterns that lie",
      body:
        "Euler's formula gives primes for n = 0 to 39, then fails at n = 40 because 1681 = 41 * 41. Worse: Polya guessed a pattern about numbers in 1919, and the smallest counterexample, found by computer in 1980, is 906,150,257. Testing millions of cases is evidence, not proof.",
      question: "A program checks a claim for n = 0 up to 1,000,000 and finds no counterexample. What has it shown?",
      options: [
        "The claim is true for every n",
        "The claim is false",
        "It holds for those n only; every n still needs a proof",
      ],
      answer: 2,
      why: "Passing tests only covers the cases you tried. Polya's guess passed far more than a million cases and was still false. Only a proof covers every n; only one failure is needed to disprove.",
    },
  },

  // ------------------------------------------------------------------ 2. Practice
  {
    kind: "code",
    title: "Sorted So Far",
    tag: "Practice",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["list", "error", "algo"],
    mission:
      "Ore carts arrive in the list xs and must be sorted by weight with insertion sort. Its loop invariant: after step i, the left part xs[:i + 1] is sorted. Finish the sort, then after each step assert the invariant and print the left part. All 3 mines must pass with no AssertionError. sorted( ) and .sort( ) are switched off.",
    learn:
      "A loop invariant is a fact that is true before the loop and stays true after every step. Check it with assert while you code: a broken step stops right where it went wrong. When the loop ends, the invariant plus 'i reached the end' proves the whole list is sorted.",
    ...trails(
      { moves: "S6", vars: { xs: [7, 3, 9, 1, 4] }, out: ["[3, 7]", "[3, 7, 9]", "[1, 3, 7, 9]", "[1, 3, 4, 7, 9]"] },
      { moves: "E4", vars: { xs: [5, 2, 8, 2, 6, 1] }, out: ["[2, 5]", "[2, 5, 8]", "[2, 2, 5, 8]", "[2, 2, 5, 6, 8]", "[1, 2, 2, 5, 6, 8]"] },
      { moves: "N5", vars: { xs: [9, 8, 6, 5] }, out: ["[8, 9]", "[6, 8, 9]", "[5, 6, 8, 9]"] },
    ),
    palette: ["F", "while", "if"],
    par: 12,
    py2Ban: ["sorted", ".sort"],
    starter: `for i in range(1, len(xs)):\n    key = xs[i]\n    j = i - 1\n    # 1. while j >= 0 and xs[j] > key: shift xs[j] one place right and move j left\n    # 2. drop key into the gap at j + 1\n    # 3. part = xs[:i + 1], assert it is sorted, then print it\n    print(xs[:i + 1])\n${WALK}`,
    solution: INSERTION("j >= 0 and xs[j] > key"),
    mustFail: [
      // off by one: j > 0 never lets a small item reach the front (the assert catches it at once)
      INSERTION("j > 0 and xs[j] > key"),
      // "one swap per step is enough": looks sorted on easy lists, breaks the invariant on others
      `for i in range(1, len(xs)):\n    if xs[i - 1] > xs[i]:\n        xs[i - 1], xs[i] = xs[i], xs[i - 1]\n    print(xs[:i + 1])\n${WALK}`,
    ],
    hints: [
      "Think of sorting cards in your hand: the new item key slides left past every bigger item in the sorted left part, then drops into the gap.",
      "Inner loop:  while j >= 0 and xs[j] > key:  then  xs[j + 1] = xs[j]  and  j -= 1. After it,  xs[j + 1] = key.",
      "Invariant check:  part = xs[:i + 1]  then  assert all(part[k] <= part[k + 1] for k in range(i)), \"left part is not sorted\"  then  print(part).",
    ],
    ai: {
      title: "Machines that check proofs",
      body:
        "In 1969 Tony Hoare showed how invariants turn a loop into a proof. Today proof assistants such as Lean, Coq and Isabelle check every step of a proof by computer. The seL4 operating-system kernel (2009) and the CompCert C compiler were proved correct this way.",
      question: "Your asserts passed on all 3 lists. What does that tell you?",
      options: [
        "The invariant held on these 3 runs; a proof must show every step keeps it true",
        "The sort is proved correct for every list",
        "Asserts make the program faster",
      ],
      answer: 0,
      why: "An assert checks the cases that actually run. A proof shows that if the invariant is true before a step, it is still true after it, for any list. Proof assistants check exactly that kind of argument.",
    },
  },

  // ------------------------------------------------------------------ 3. Twist
  {
    kind: "code",
    title: "Knight of the Deep Shaft",
    tag: "Twist",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["tuple", "logic", "algo"],
    // a big size limit, so the BFS mustFail really runs out of ticks (time) instead of memory
    py2Limits: { size: 5000 },
    mission:
      "Deep in the mine, Nano's drill moves like a chess knight (2 squares one way, 1 the other) on a giant checkerboard about 2,000,000 squares wide. Each trip [x1, y1, x2, y2, k] asks: can the knight go from (x1, y1) to (x2, y2) in EXACTLY k moves? k is always far bigger than the distance, so distance is never the problem. Print REACHABLE or IMPOSSIBLE for each trip in trips, then walk to the flag. A search will run out of time: think about square colours.",
    learn:
      "An invariant can prove a goal is impossible. Every knight move changes x + y by 1 or 3, an odd number, so the square's colour flips on every move. After k moves the parity of x + y has flipped k times, so (x1 + y1 + x2 + y2 + k) must be even.",
    ...trails(
      {
        moves: "E5",
        vars: {
          trips: [
            [1000000, 1000000, 1400000, 1123457, 999999],
            [999999, 1000000, 1250000, 1300001, 1000000],
            [1000001, 1000001, 1200000, 1300000, 999999],
            [1000000, 1000000, 1333333, 1222222, 1000000],
          ],
        },
        out: ["REACHABLE", "REACHABLE", "IMPOSSIBLE", "IMPOSSIBLE"],
      },
      {
        moves: "W4",
        vars: {
          trips: [
            [1000000, 1000000, 1000000, 1500000, 1000001],
            [1000002, 1000001, 1700000, 1100000, 999998],
            [1000000, 1000003, 1300002, 1250000, 777777],
          ],
        },
        out: ["IMPOSSIBLE", "IMPOSSIBLE", "REACHABLE"],
      },
      {
        moves: "S3",
        vars: {
          trips: [
            [1000000, 1000000, 1000001, 1000002, 1000001],
            [1000000, 1000000, 1600000, 1600000, 1200000],
            [1000005, 1000000, 1000005, 1000000, 999999],
          ],
        },
        out: ["REACHABLE", "REACHABLE", "IMPOSSIBLE"],
      },
    ),
    palette: ["F", "while", "ifelse"],
    par: 7,
    solution: `for x1, y1, x2, y2, k in trips:\n    if (x1 + y1 + x2 + y2 + k) % 2 == 0:\n        print("REACHABLE")\n    else:\n        print("IMPOSSIBLE")\n${WALK}`,
    mustFail: [
      // breadth-first search: correct in principle, hopeless on a board this big
      `from collections import deque\nfor x1, y1, x2, y2, k in trips:\n    dist = {(x1, y1): 0}\n    queue = deque([(x1, y1)])\n    while (x2, y2) not in dist:\n        x, y = queue.popleft()\n        for dx, dy in [(1, 2), (2, 1), (2, -1), (1, -2), (-1, -2), (-2, -1), (-2, 1), (-1, 2)]:\n            if (x + dx, y + dy) not in dist:\n                dist[(x + dx, y + dy)] = dist[(x, y)] + 1\n                queue.append((x + dx, y + dy))\n    if dist[(x2, y2)] % 2 == k % 2:\n        print("REACHABLE")\n    else:\n        print("IMPOSSIBLE")\n${WALK}`,
      // colours only: forgets that k moves flip the colour k times
      `for x1, y1, x2, y2, k in trips:\n    if (x1 + y1) % 2 == (x2 + y2) % 2:\n        print("REACHABLE")\n    else:\n        print("IMPOSSIBLE")\n${WALK}`,
    ],
    hints: [
      "Colour the board like a chessboard: a square is light when x + y is even. Try a few knight moves on paper. What happens to the colour each time?",
      "Each move changes x + y by an odd amount, so the colour flips every move. After k moves you are on the start colour if k is even, the other colour if k is odd.",
      "for x1, y1, x2, y2, k in trips:  then  if (x1 + y1 + x2 + y2 + k) % 2 == 0: print(\"REACHABLE\")  else: print(\"IMPOSSIBLE\")",
    ],
    ai: {
      title: "The mutilated chessboard",
      body:
        "Cut two opposite corners off a chessboard. Can 31 dominoes cover the 62 squares left? Both corners have the same colour, so 30 squares of one colour and 32 of the other remain, but every domino covers one of each. Impossible, in one line. Automatic provers have long found proofs like this hard to discover on their own.",
      question: "Why is the colour argument better than a search that tried a million knight paths and found none?",
      options: [
        "A million failed paths prove it too; the colour argument is just shorter",
        "Searches can never find knight paths",
        "It rules out every path at once; the search only covers the paths it tried",
      ],
      answer: 2,
      why: "An invariant rules out every possible path, even the ones nobody tried. A search that finds nothing has not proved anything unless it covered every case.",
    },
  },

  // ------------------------------------------------------------------ 4. Debug (Test Lab, break mode)
  {
    kind: "testlab",
    title: "The Max Gap Claim",
    tag: "Debug",
    mission:
      "Bolt wrote max_gap for the mine's depth sensor and claims it is correct for every list. Bolt tested it on a few lists and it always passed. You only need ONE input to prove the claim false. Find a list where max_gap gives the wrong answer.",
    learn:
      "To disprove 'for every input, P holds' you need just one input where P fails. Hunt at the edges: the shortest lists, the first and last items, and the biggest jump in an unusual place.",
    heights: ["11111", "11111"],
    objects: ["N....", "...P."],
    mode: "break",
    spec: "max_gap(xs) gives the biggest jump between two neighbouring numbers in xs, as a distance (never negative). For [4, 9, 7] the jumps are 5 and 2, so the answer is 5.",
    claim: "max_gap(xs) gives the right answer for every list of 2 or more numbers.",
    signature: "max_gap(xs) -> int",
    domain: { text: "a list of 2 to 6 whole numbers from 0 to 20", args: [{ type: "list", min: 0, max: 20, minLen: 2, maxLen: 6 }] },
    reference:
      "def max_gap(xs):\n    best = 0\n    for i in range(1, len(xs) - 1):\n        gap = abs(xs[i] - xs[i - 1])\n        if gap > best:\n            best = gap\n    return best",
    violates:
      "def violates(xs, out):\n    real = 0\n    for i in range(1, len(xs)):\n        real = max(real, abs(xs[i] - xs[i - 1]))\n    return out != real",
    maxCases: 6,
    parCases: 1,
    starter: [{ args: ["[1, 5, 2]"] }],
    solution: [{ args: ["[1, 2, 9]"] }],
    hints: [
      "Bolt's test [1, 5, 2] passes. Read the loop: which pairs of neighbours does range(1, len(xs) - 1) really look at?",
      "The loop stops one pair too early: the jump between the last two numbers is never measured.",
      "Put the biggest jump at the very end, like [1, 2, 9]: the real answer is 7, but max_gap says 1.",
    ],
    ai: {
      title: "One bug, half a billion dollars",
      body:
        "In 1994 the mathematician Thomas Nicely noticed that a new Intel Pentium chip gave slightly wrong answers for some divisions. A few wrong inputs out of billions were enough: Intel replaced the chips at a cost of about 475 million dollars. Chip makers now use formal proofs for parts like this.",
      question: "Intel had tested the chip on huge numbers of divisions. Why did one counterexample still matter?",
      options: [
        "The claim was 'it divides correctly', and one wrong division makes it false",
        "It didn't: the chip was right almost every time",
        "Counterexamples only count in maths class",
      ],
      answer: 0,
      why: "'Correct for every input' is broken by a single failure. That is why chip designers moved from testing alone to proofs that cover every input.",
    },
  },

  // ------------------------------------------------------------------ 5. Boss
  {
    kind: "code",
    title: "Domino Proof Vault",
    tag: "Boss",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["recursion", "dict", "algo"],
    py2Limits: { ticks: 100000, size: 1000, depth: 80 },
    mission:
      "The vault door says: 'An r x c floor can be tiled with 2 x 1 dominoes exactly when r * c is even.' Don't trust it: compute it. Write tilings(r, c), the NUMBER of ways to tile an r x c board, for every board up to n x n. The code under it is already written: it prints one line per r from 1 to n with the counts for c = 1 to n, then \"claim holds\" or \"claim fails\", and mines the rocks on the way to the flag.",
    learn:
      "Proof by exhaustion: when there are finitely many cases, checking every one IS a proof. Counting with a search plus memory (memoisation) makes it fast enough: the same half-filled board is solved once, not thousands of times.",
    ...trails(
      { moves: "E7", marks: { 2: "R", 5: "R" }, vars: { n: 6 }, out: ["0 1 0 1 0 1", "1 2 3 5 8 13", "0 3 0 11 0 41", "1 5 11 36 95 281", "0 8 0 95 0 1183", "1 13 41 281 1183 6728", "claim holds"] },
      { moves: "S5", marks: { 3: "R" }, vars: { n: 4 }, out: ["0 1 0 1", "1 2 3 5", "0 3 0 11", "1 5 11 36", "claim holds"] },
      { moves: "N4", marks: { 1: "R", 2: "R" }, vars: { n: 5 }, out: ["0 1 0 1 0", "1 2 3 5 8", "0 3 0 11 0", "1 5 11 36 95", "0 8 0 95 0", "claim holds"] },
    ),
    palette: ["F", "M", "while", "if", "ifelse", "fn"],
    conds: ["rockAhead", "atFlag"],
    par: 30,
    starter: `def tilings(rows, cols):\n    # Fill the cells in reading order (pos = 0, 1, 2, ...).\n    # mask bit i = 1 when cell pos + i is already covered by a domino from above.\n    # Count the ways with go(pos, mask), and remember answers in a dictionary.\n    return 0\n\n${TABLE}`,
    solution: `${TILINGS(H_OK, true)}\n\n${TABLE}`,
    mustFail: [
      // "assume the rule": prints 1 / 0 from the area instead of counting
      'for r in range(1, n + 1):\n    print(" ".join(str(1 - r * c % 2) for c in range(1, n + 1)))\nprint("claim holds")\nwhile not at_flag():\n    if rock_ahead():\n        mine()\n    forward()',
      // a flat domino that wraps from the end of one row to the start of the next
      `${TILINGS("pos + 1 < rows * cols and not mask & 2", true)}\n\n${TABLE}`,
      // no memory: the same search, but every half-filled board is solved again and again
      `${TILINGS(H_OK, false)}\n\n${TABLE}`,
    ],
    hints: [
      "Walk the cells in reading order. At cell pos: if it is already covered, move on. If not, a domino must cover it, lying flat (pos and pos + 1) or standing up (pos and pos + cols).",
      "go(pos, mask) counts the ways; bit i of mask means cell pos + i is already covered. Covered: go(pos + 1, mask >> 1). Flat (only if pos is not at the row's end and mask & 2 is 0): go(pos + 2, mask >> 2). Standing (if pos + cols < rows * cols): go(pos + 1, (mask >> 1) | (1 << (cols - 1))). At pos == rows * cols return 1.",
      "Add memory: before working, if (pos, mask) in memo: return memo[(pos, mask)]; after, memo[(pos, mask)] = total. The table code under tilings is already written for you.",
    ],
    ai: {
      title: "Proofs by computer",
      body:
        "In 1976 Appel and Haken proved the Four Colour Theorem by having a computer check nearly 2,000 cases. Many mathematicians were uneasy until Georges Gonthier re-checked it in the Coq proof assistant in 2005. In 2024 DeepMind's AlphaProof wrote olympiad proofs in Lean, so a computer could check every step.",
      question: "Your table is a proof by exhaustion for boards up to 6 x 6. Which sentence is the general rule for ANY board?",
      options: [
        "A board can be tiled exactly when both sides are even",
        "A board can be tiled exactly when it is a square",
        "A board can be tiled exactly when r + c is even",
        "A board can be tiled exactly when r * c is even",
      ],
      answer: 3,
      why: "Your table checks 36 cases (2 x 3 already rules out the other rules); a two-part argument covers all boards. Each domino covers 2 cells, so odd area fails. If r * c is even, one side is even, so dominoes fit in straight lines along it.",
    },
  },
];
