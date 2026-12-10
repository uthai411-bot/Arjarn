// Island 108 "Revision Rocks" (G11, island 6 of 12: Code Craft 2: Data Structures, Objects and Data).
// Topic: Review: Big-O, dictionaries, stacks, queues, recursion and hashing
// Strands: DBG, ALG, PRG. Theme: mine. Full brief: docs/botopia-islands.json ("108").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 108.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: 4 snippets (deque order, stack undo, dict counting, memo calls). Predict each.
//   2. Practice (py2, trace-table): Print the call stack (as a list) at each call and return of fact(4).
//   3. Twist (py2, write-program): For sum_to(n), print 'if sum_to(k) is right then sum_to(k+1) is right' checks for k = 0..5 by comparing with the formula.
//   4. Debug (py2, fix-bug): A memo is created inside the function (so it never helps), and a queue uses pop(0) on a big map (step budget). Fix both.
//   5. Boss (py2, mini-project): Count rock types with a dict, keep the last 3 seen on a stack for undo, and print the most common type; Nano mines it.
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

// Notes on adapting the briefs to the engine:
// - Tutorial: one predict level shows one program, so the 4 snippets are 4 short numbered parts of one
//   program that prints one line each. Below university, py2 has no import, so the queue (deque) snippet
//   uses a list with pop(0), which still shows first-in, first-out order.
// - Debug: in py2, list.pop(0) costs the same ticks as pop(), so a "slow pop(0)" bug cannot be measured.
//   The step budget is hit by the memo bug instead (a memo made inside the function means exponential
//   calls), and the queue bug becomes the classic queue mistake: pop() instead of pop(0), which turns the
//   queue into a stack and sends the carts out in the wrong order.

/** Practice: fact(k) that shows its own call stack */
const FACT =
  'stack = []\n\ndef fact(k):\n    stack.append(k)\n    print("call", stack)\n    forward()\n    if k == 1:\n        result = 1\n    else:\n        result = k * fact(k - 1)\n    print("return", stack)\n    stack.pop()\n    return result\n\nprint(fact(n))';

/** Twist: the domino checks */
const SUM = "def sum_to(n):\n    if n == 0:\n        return 0\n    return n + sum_to(n - 1)";
const FORMULA = "def formula(n):\n    return (a * n * n + b * n) // c";
const CHECKS =
  'print("base", sum_to(0) == formula(0))\nfor k in range(top + 1):\n    if sum_to(k) == formula(k):\n        print(k, "->", k + 1, sum_to(k + 1) == formula(k + 1))\n    forward()';

/** Debug: the fixed cart program, and the starter with both bugs */
const WAYS_FIXED =
  "memo = {}\n\ndef ways(n):\n    if n in memo:\n        return memo[n]\n    if n <= 2:\n        return n\n    memo[n] = ways(n - 1) + ways(n - 2)\n    return memo[n]";
const WAYS_BUG =
  "def ways(n):\n    memo = {}\n    if n in memo:\n        return memo[n]\n    if n <= 2:\n        return n\n    memo[n] = ways(n - 1) + ways(n - 2)\n    return memo[n]";
const CARTS = (pop: string) =>
  `print(ways(depth))\nqueue = list(carts)\nwhile len(queue) > 0:\n    cart = queue.${pop}\n    print(cart[0])\n    forward()\n    if cart[1] > 1:\n        queue.append([cart[0], cart[1] - 1])`;

/** Boss: the rock sorter */
const SORTER =
  'counts = {}\nstack = []\nfor r in rocks:\n    forward()\n    if r == "undo":\n        if len(stack) > 0:\n            last = stack.pop()\n            counts[last] -= 1\n    else:\n        counts[r] = counts.get(r, 0) + 1\n        stack.append(r)\n        if len(stack) > 3:\n            stack.pop(0)\nbest = ""\nfor r in counts:\n    if best == "" or counts[r] > counts[best]:\n        best = r\nprint(best, counts[best])\nprint(stack)\nmine()\nforward()\nforward()';

/** Boss maps: one step per log entry, then a rock to mine, then the flag */
const belt = (rocks: string[], out: string[]) => ({
  moves: `E${rocks.length + 2}`,
  marks: { [rocks.length + 1]: "R" },
  vars: { rocks },
  out,
});

export const ISLAND_108: LevelDef[] = [
  {
    kind: "predict",
    title: "Four Rock Riddles",
    tag: "Tutorial",
    theme: "mine",
    mission:
      "Welcome to Revision Rocks, where old ideas come back for one more dig! This program has four small parts: a queue, a stack, a dictionary and a memo. Each part prints one line. Read it carefully and type all four lines it prints.",
    learn: "Reading code before running it is a real skill: a queue gives back the OLDEST item, a stack gives back the NEWEST, a dictionary counts, and a memo stops repeated work.",
    view: "py2",
    program:
      '# 1. queue: first in, first out\nbelt = ["coal", "iron", "gold"]\nbelt.append("ruby")\nprint(belt.pop(0), belt.pop(0), len(belt))\n\n# 2. stack: undo takes the newest\nmoves = []\nfor m in ["dig", "left", "dig", "right"]:\n    moves.append(m)\nmoves.pop()\nprint(moves[-1], len(moves))\n\n# 3. dictionary: counting\ncounts = {}\nfor r in ["coal", "gold", "coal", "coal"]:\n    counts[r] = counts.get(r, 0) + 1\nprint(counts["coal"], len(counts))\n\n# 4. memo: count the calls\nmemo = {}\ncalls = []\ndef fib(n):\n    calls.append(n)\n    if n in memo:\n        return memo[n]\n    if n < 2:\n        return n\n    memo[n] = fib(n - 1) + fib(n - 2)\n    return memo[n]\nprint(fib(6), len(calls))',
    ask: "output",
    heights: ["11111", "11111", "11111"],
    objects: ["E....", ".....", "....F"],
    hints: [
      "Take one part at a time and keep a little table of the variables on paper. pop(0) takes from the front; pop() takes from the back.",
      "Part 3: get(r, 0) gives 0 the first time a rock is seen. Part 4: every call adds to calls, even the ones that find their answer in memo straight away.",
      "Part 4: counting fib(6) itself, the first visits are fib(6), fib(5), fib(4), fib(3), fib(2), fib(1), fib(0) (7 calls). Then fib(1), fib(2), fib(3), fib(4) are each asked once more and answered from memo or straight away (4 more calls).",
    ],
    ai: {
      title: "The domino idea",
      body:
        "Mathematicians prove a rule for EVERY whole number with just two checks. The base case: it is true for 0. The step: if it is true for k, then it is true for k + 1. Like dominoes, the first one falls and each one knocks over the next. This is called induction, and it is why recursion can be trusted.",
      question: "Which two checks does a proof by induction need?",
      options: [
        "Check the first 100 numbers, then guess the rest",
        "A base case, and a step from k to k + 1",
        "Check the biggest number and the smallest number",
      ],
      answer: 1,
      why: "The base case starts the chain and the step keeps it going forever. Checking many examples is useful, but it is never a proof for all numbers.",
    },
  },
  {
    kind: "code",
    title: "Stack Shaft",
    tag: "Practice",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["recursion", "list"],
    mission:
      "Nano rides down a mine shaft, one level per function call. Python remembers each unfinished call on the CALL STACK, and today you make it visible. In fact(k): append k to the list stack, print(\"call\", stack), step forward, work out the answer, then print(\"return\", stack) and pop before you return. Finally print(fact(n)).",
    learn: "Each call waits on the call stack until the smaller call below it returns. Calls are pushed on the way down and popped on the way back up, newest first, exactly like a stack.",
    ...trails(
      { moves: "S4", vars: { n: 4 }, out: ["call [4]", "call [4, 3]", "call [4, 3, 2]", "call [4, 3, 2, 1]", "return [4, 3, 2, 1]", "return [4, 3, 2]", "return [4, 3]", "return [4]", "24"] },
      { moves: "E3", vars: { n: 3 }, out: ["call [3]", "call [3, 2]", "call [3, 2, 1]", "return [3, 2, 1]", "return [3, 2]", "return [3]", "6"] },
      {
        moves: "S5",
        vars: { n: 5 },
        out: ["call [5]", "call [5, 4]", "call [5, 4, 3]", "call [5, 4, 3, 2]", "call [5, 4, 3, 2, 1]", "return [5, 4, 3, 2, 1]", "return [5, 4, 3, 2]", "return [5, 4, 3]", "return [5, 4]", "return [5]", "120"],
      },
    ),
    palette: ["F", "rep", "ifelse", "fn"],
    par: 13,
    starter:
      "stack = []\n\ndef fact(k):\n    # push k, print the stack, step forward\n    if k == 1:\n        result = 1\n    else:\n        result = k * fact(k - 1)\n    # print the stack again, then pop\n    return result\n\nprint(fact(n))",
    solution: FACT,
    mustFail: [
      // forgets to pop, so the stack never shrinks on the way back
      FACT.replace("    stack.pop()\n", ""),
      // pops first, so each return line already misses its own call
      FACT.replace('    print("return", stack)\n    stack.pop()\n', '    stack.pop()\n    print("return", stack)\n'),
    ],
    hints: [
      "The order inside fact(k) matters: push, print \"call\", forward, then the recursive work, then print \"return\", pop, return.",
      "Push with stack.append(k) and pop with stack.pop(). Print the stack BEFORE you pop, so each return line still shows its own call on top.",
      "After the if / else that sets result: print(\"return\", stack), then stack.pop(), then return result. The last line of the program is print(fact(n)).",
    ],
    ai: {
      title: "Trust the smaller call",
      body:
        "When you write k * fact(k - 1), you do not trace every call in your head. You trust that fact(k - 1) is right, because the base case is right and every call is one step smaller. That is the induction step, used as a way to think. Programmers call it the recursive leap of faith.",
      question: "While writing fact(k), what are you allowed to assume?",
      options: [
        "Nothing: you must trace every call by hand",
        "That fact(k - 1) already gives the right answer, if the base case is right",
        "That k is always 4",
      ],
      answer: 1,
      why: "If the base case is right and each call uses a smaller k, then by induction every call is right. So you may trust the smaller call while you write the bigger one.",
    },
  },
  {
    kind: "code",
    title: "Domino Drift",
    tag: "Twist",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["recursion", "logic"],
    mission:
      "Old miners scratched a formula on the wall: (a*n*n + b*n) // c, with a, b and c different on each map. Does it match sum_to(n) = 0 + 1 + ... + n? Write sum_to recursively and formula(n). Print \"base\" and whether they agree at 0. Then for each k from 0 to top: IF sum_to(k) matches formula(k), print k, \"->\", k + 1 and whether sum_to(k + 1) matches too. Step forward once per k.",
    learn: "Induction in code: the base check starts the chain, and each line asks 'if k is right, is k + 1 right?'. When every step says True, the dominoes fall all the way. One False and the chain breaks.",
    ...trails(
      { moves: "E6", vars: { a: 1, b: 1, c: 2, top: 5 }, out: ["base True", "0 -> 1 True", "1 -> 2 True", "2 -> 3 True", "3 -> 4 True", "4 -> 5 True", "5 -> 6 True"] },
      { moves: "S5", vars: { a: 1, b: 0, c: 1, top: 4 }, out: ["base True", "0 -> 1 True", "1 -> 2 False"] },
      {
        moves: "N8",
        vars: { a: 1, b: 1, c: 2, top: 7 },
        out: ["base True", "0 -> 1 True", "1 -> 2 True", "2 -> 3 True", "3 -> 4 True", "4 -> 5 True", "5 -> 6 True", "6 -> 7 True", "7 -> 8 True"],
      },
    ),
    palette: ["F", "rep", "if", "fn"],
    par: 11,
    starter: `${SUM}\n\n# write formula(n) here\n\n# the base check, then the domino checks for k = 0 to top`,
    solution: `${SUM}\n\n${FORMULA}\n\n${CHECKS}`,
    mustFail: [
      // checks the step without its "if k is right" part
      `${SUM}\n\n${FORMULA}\n\n${CHECKS.replace("    if sum_to(k) == formula(k):\n        print", "    print")}`,
      // stops one domino early
      `${SUM}\n\n${FORMULA}\n\n${CHECKS.replace("range(top + 1)", "range(top)")}`,
      // base case off by one
      `${SUM.replace("return 0", "return 1")}\n\n${FORMULA}\n\n${CHECKS}`,
    ],
    hints: [
      "sum_to(n) is n + sum_to(n - 1), with base case sum_to(0) = 0. formula(n) just returns (a * n * n + b * n) // c.",
      "First line of output: print(\"base\", sum_to(0) == formula(0)). Then loop for k in range(top + 1), with forward() inside the loop (not inside the if).",
      "Inside the loop: if sum_to(k) == formula(k): print(k, \"->\", k + 1, sum_to(k + 1) == formula(k + 1)). Then forward().",
    ],
    ai: {
      title: "Testing is not proving",
      body:
        "Your program checked a few values of k. That is strong evidence, but only induction proves a rule for every n. The same is true for software and AI: tests show it works on the cases you tried. Formal verification tools such as Lean and Rocq (once called Coq) check proofs by computer, and in 2024 an AI system called AlphaProof wrote Lean proofs for some International Mathematical Olympiad problems.",
      question: "Every line printed True for k = 0 to 5. What have you shown?",
      options: [
        "The formula is right for every n, forever",
        "It is right for these cases; a proof by induction is needed for every n",
        "Nothing at all",
      ],
      answer: 1,
      why: "Checks for some k are evidence, not proof. Algebra shows (k*k + k) // 2 + (k + 1) equals the formula at k + 1 for EVERY k, and that step plus the base case proves it for all n.",
    },
  },
  {
    kind: "code",
    title: "Runaway Carts",
    tag: "Debug",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["dict", "recursion", "list"],
    mission:
      "The cart office has TWO bugs. ways(depth) counts the ways down a ladder taking 1 or 2 rungs at a time, but on a deep shaft it runs out of time. Then carts must leave first come, first served, and a cart that still has trips left goes to the back of the queue. But the carts leave in the wrong order. Fix both bugs.",
    learn: "A memo must live OUTSIDE the function, or every call starts with an empty one and the work grows exponentially (shared, it is O(n)). A queue takes from the front with pop(0); pop() takes from the back and makes it a stack. In full Python, a long queue should be a collections.deque, because list.pop(0) is O(n) but popleft() is O(1).",
    ...trails(
      { moves: "E6", vars: { depth: 30, carts: [["coal", 2], ["iron", 1], ["gold", 3]] }, out: ["1346269", "coal", "iron", "gold", "coal", "gold", "gold"] },
      { moves: "S5", vars: { depth: 36, carts: [["ruby", 1], ["jade", 2], ["opal", 2]] }, out: ["24157817", "ruby", "jade", "opal", "jade", "opal"] },
      { moves: "N5", vars: { depth: 42, carts: [["tin", 3], ["salt", 2]] }, out: ["433494437", "tin", "salt", "tin", "salt", "tin"] },
    ),
    palette: ["F", "while", "if", "fn"],
    par: 16,
    starter: `${WAYS_BUG}\n\n${CARTS("pop()")}`,
    solution: `${WAYS_FIXED}\n\n${CARTS("pop(0)")}`,
    mustFail: [
      // both bugs
      `${WAYS_BUG}\n\n${CARTS("pop()")}`,
      // memo fixed, but the queue is still a stack
      `${WAYS_FIXED}\n\n${CARTS("pop()")}`,
      // queue fixed, but the memo is still made fresh in every call
      `${WAYS_BUG}\n\n${CARTS("pop(0)")}`,
    ],
    hints: [
      "There are two separate bugs, one in ways() and one in the cart loop. Run it and read the message: a time-out points at ways().",
      "In ways(): memo = {} runs at the start of EVERY call, so the memo is always empty. In the loop: which end of the queue does pop() take from?",
      "Move memo = {} to the line above def ways(n): (not indented). In the loop, change queue.pop() to queue.pop(0).",
    ],
    ai: {
      title: "Why a memo is safe",
      body:
        "A memo stores answers to smaller problems and reuses them. Is a stored answer right? By induction, yes: ways(1) and ways(2) are right, and each bigger answer is built only from smaller right answers. This idea, called dynamic programming, is used in spell checkers, DNA matching and speech recognition.",
      question: "Why does a memo made INSIDE ways(n) never help?",
      options: [
        "Dictionaries are slow in Python",
        "Every call makes a new empty memo, so no answer is ever found in it",
        "The memo is too small to hold big numbers",
      ],
      answer: 1,
      why: "memo = {} runs again on every call, so 'if n in memo' is always False. Moved outside, one memo is shared by all calls and each ways(k) is worked out only once.",
    },
  },
  {
    kind: "code",
    title: "Rock Sorter",
    tag: "Boss",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["dict", "list", "logic"],
    mission:
      "Boss time! Nano walks the sorting belt, one step per entry in rocks. A rock name adds 1 to its count in a dictionary and goes on an undo stack that keeps only the LAST 3 rocks. \"undo\" takes the newest rock off the stack and takes 1 from its count (if the stack is empty, nothing happens). Then print the most common type and its count (a tie goes to the type seen first), print the stack, and mine the rock at the end of the belt to reach the flag.",
    learn: "Real programs mix structures: a dictionary for counting, a stack for undo, a size limit to keep memory small. Each loop step keeps one promise true: the counts always match the rocks that have not been undone.",
    ...trails(
      belt(["coal", "iron", "coal", "gold", "gold", "undo", "gold", "coal", "undo", "undo", "undo", "undo", "iron"], ["coal 2", "['iron']"]),
      belt(["iron", "gold", "gold", "undo", "coal", "coal", "iron", "undo", "iron"], ["iron 2", "['coal', 'coal', 'iron']"]),
      belt(["gold", "coal", "iron", "iron", "undo", "undo", "coal", "coal", "undo", "iron"], ["coal 2", "['coal', 'coal', 'iron']"]),
    ),
    palette: ["F", "M", "rep", "ifelse", "fn"],
    par: 22,
    solution: SORTER,
    mustFail: [
      // undo forgets the count
      SORTER.replace("            counts[last] -= 1\n", "            pass\n"),
      // no size limit, so undo reaches rocks that should be gone
      SORTER.replace("        if len(stack) > 3:\n            stack.pop(0)\n", ""),
      // undo takes the OLDEST rock (a queue, not a stack)
      SORTER.replace("last = stack.pop()", "last = stack.pop(0)"),
    ],
    hints: [
      "Start with counts = {} and stack = []. In the loop, step forward first, then check whether r is \"undo\".",
      "For a rock: counts[r] = counts.get(r, 0) + 1, stack.append(r), and if len(stack) > 3, stack.pop(0) drops the oldest. For undo: if the stack is not empty, last = stack.pop() and counts[last] -= 1.",
      "To find the best: best = \"\", then for r in counts: if best == \"\" or counts[r] > counts[best]: best = r. Print best and counts[best], print stack, then mine(), forward(), forward().",
    ],
    ai: {
      title: "Loop invariants",
      body:
        "A loop invariant is a promise that is true before the loop and after every step, like 'counts matches the rocks that have not been undone'. If it is true at the start, and one step keeps it true, then by induction it is true when the loop ends. Engineers use invariants to check code for planes, banks and AI systems.",
      question: "How do you show a loop invariant holds when the loop ends?",
      options: [
        "Show it is true at the start, and that one loop step keeps it true",
        "Run the loop once and look",
        "Make the loop shorter",
      ],
      answer: 0,
      why: "That is induction over the loop steps: the start is the base case, and 'one step keeps it true' is the step from k to k + 1.",
    },
  },
];
