// Island 128 "Bramble Burrow" (Y1, island 4 of 13: University Year 1: Foundations of Computer Science).
// Topic: Induction and recursion on structures: trees as tagged tuples, structural induction, backtracking search
// Strands: MTH, ALG, PRG. Theme: forest. Full brief: docs/botopia-islands.json ("128").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: t = ('node', ('leaf', 3), ('node', ('leaf', 4), ('leaf', 5))). Predict size(t), depth(t) and total(t).
//   2. Practice (py2, write-program): Write mirror(t) and leaves(t) for tagged trees; print the results for 3 trees.
//   3. Twist (py2, write-program): For count_nodes, print the check 'nodes = leaves * 2 - 1' on 10 full trees, then pick the induction argument on the AI card.
//   4. Debug (py2, fix-bug): A tree function forgets the leaf case (TypeError deep in recursion) and adds the root twice. Fix both.
//   5. Boss (py2, mini-project): Place N queens on an N x N bramble field (N up to 6) by backtracking; print the number of solutions and the first one; Nano walks to the first queen.
//
// Notes on how the briefs were built:
// - Map data (vars) is plain JSON, so the maps hand trees over as tagged LISTS ["node", ["leaf", 3], ...].
//   t[0], t[1] and t[2] read them exactly like tagged tuples, and the programs themselves build real tuples.
//   Trees are printed with a small show(t) helper ("(3 (4 5))") so a list and a tuple print the same way.
// - The Debug brief's "adds the root twice" needs a value on every node, so the Debug bushes use a second
//   tagged type: ('leaf', v) and ('node', v, left, right).
// - Twist: the induction argument is the AI card question, as the brief asks; on the map Nano moves one stone
//   for every tree whose check prints True, so a wrong count stops Nano short of the flag.
import type { LevelDef, PyData } from "../levels.ts";
import { grid, trails, type TrailSpec } from "./trail.ts";

// ---------------------------------------------------------------- tree data

/** "(3 (4 5))" -> ["node", ["leaf", 3], ["node", ["leaf", 4], ["leaf", 5]]] */
function T(src: string): PyData {
  const toks = src.replace(/\(/g, " ( ").replace(/\)/g, " ) ").trim().split(/\s+/);
  let i = 0;
  const read = (): PyData => {
    const tok = toks[i++];
    if (tok !== "(") return ["leaf", Number(tok)];
    const l = read();
    const r = read();
    if (toks[i++] !== ")") throw new Error(`bad tree ${src}`);
    return ["node", l, r];
  };
  const t = read();
  if (i !== toks.length) throw new Error(`bad tree ${src}`);
  return t;
}

// ---------------------------------------------------------------- Practice: mirror and leaves

const SHOW =
  'def show(t):\n    if t[0] == "leaf":\n        return str(t[1])\n    return "(" + show(t[1]) + " " + show(t[2]) + ")"';
const MIRROR = 'def mirror(t):\n    if t[0] == "leaf":\n        return t\n    return ("node", mirror(t[2]), mirror(t[1]))';
const LEAVES = 'def leaves(t):\n    if t[0] == "leaf":\n        return [t[1]]\n    return leaves(t[1]) + leaves(t[2])';
const PRACTICE_LOOP = "for t in trees:\n    print(show(mirror(t)), leaves(t))\n    for v in leaves(t):\n        forward()";

/** mirror a "(a b)" string the slow, obvious way, to work out the expected output */
function mirrorText(src: string): string {
  const flip = (t: PyData): string => {
    const a = t as PyData[];
    return a[0] === "leaf" ? String(a[1]) : `(${flip(a[2])} ${flip(a[1])})`;
  };
  return flip(T(src));
}
function leafList(src: string): number[] {
  return (src.match(/\d+/g) ?? []).map(Number);
}
/** a straight row of stepping stones, one per leaf */
function stones(trees: string[]): TrailSpec {
  const n = trees.reduce((s, t) => s + leafList(t).length, 0);
  return {
    moves: `E${n}`,
    vars: { trees: trees.map(T) },
    out: trees.map((t) => `${mirrorText(t)} [${leafList(t).join(", ")}]`),
  };
}

// ---------------------------------------------------------------- Twist: nodes = leaves * 2 - 1

const COUNT_NODES = 'def count_nodes(t):\n    if t[0] == "leaf":\n        return 1\n    return 1 + count_nodes(t[1]) + count_nodes(t[2])';
const COUNT_LEAVES = 'def count_leaves(t):\n    if t[0] == "leaf":\n        return 1\n    return count_leaves(t[1]) + count_leaves(t[2])';
const STEP = "def step():\n    if not path_ahead():\n        if path_left():\n            left()\n        else:\n            right()\n    forward()";
const CHECK_LOOP =
  "for t in grove:\n    n = count_nodes(t)\n    l = count_leaves(t)\n    ok = n == l * 2 - 1\n    print(n, l, ok)\n    if ok:\n        step()";
const twist = (nodes: string, leaves: string) => `${nodes}\n\n${leaves}\n\n${STEP}\n\n${CHECK_LOOP}`;

/** a winding path of 10 stones: Nano moves one stone per tree whose check holds */
function grove(moves: string, trees: string[]): TrailSpec {
  return {
    moves,
    vars: { grove: trees.map(T) },
    out: trees.map((t) => {
      const l = leafList(t).length;
      return `${2 * l - 1} ${l} True`;
    }),
  };
}

// ---------------------------------------------------------------- Debug: berries on every branch

const BERRIES_BUG = 'def berries(t):\n    s = t[1]\n    if t[0] == "node":\n        s += t[1] + berries(t[2]) + berries(t[3])\n        return s';
const BERRIES_OK = 'def berries(t):\n    s = t[1]\n    if t[0] == "node":\n        s += berries(t[2]) + berries(t[3])\n    return s';
const HARVEST = "for b in bushes:\n    print(berries(b))\n    forward()";

type Bush = ["leaf", number] | ["node", number, Bush, Bush];
const lf = (v: number): Bush => ["leaf", v];
const nd = (v: number, l: Bush, r: Bush): Bush => ["node", v, l, r];
const sumBush = (b: Bush): number => (b[0] === "leaf" ? b[1] : b[1] + sumBush(b[2]) + sumBush(b[3]));
function patch(bushes: Bush[]): TrailSpec {
  return { moves: `E${bushes.length}`, vars: { bushes: bushes as PyData }, out: bushes.map((b) => String(sumBush(b))) };
}

// ---------------------------------------------------------------- Boss: N queens

const SAFE =
  "def safe(cols, c):\n    r = len(cols)\n    for pr in range(r):\n        pc = cols[pr]\n        if pc == c or abs(pc - c) == r - pr:\n            return False\n    return True";
const PLACE =
  "def place(cols):\n    if len(cols) == n:\n        found.append(cols)\n        return\n    for c in range(n):\n        if safe(cols, c):\n            place(cols + (c,))";
const REPORT =
  'found = []\nplace(())\nprint(len(found))\nfirst = found[0]\nfor c in first:\n    print(" ".join(["Q" if x == c else "." for x in range(n)]))\nfor i in range(first[0]):\n    forward()\nright()\nforward()';
const boss = (safe: string, place: string) => `${safe}\n\n${place}\n\n${REPORT}`;

/** all solutions of n queens, in the order the search finds them */
function queens(n: number): number[][] {
  const out: number[][] = [];
  const go = (cols: number[]) => {
    if (cols.length === n) return void out.push(cols);
    for (let c = 0; c < n; c++) if (cols.every((pc, pr) => pc !== c && Math.abs(pc - c) !== cols.length - pr)) go([...cols, c]);
  };
  go([]);
  return out;
}
/** the bramble field: a lane on top where Nano starts (facing east), the n x n field below it, the flag
 *  on the first queen of row 0 and flowers on the other queens of the first solution */
function field(n: number) {
  const all = queens(n);
  const first = all[0];
  const rows = ["S" + ".".repeat(n - 1)];
  first.forEach((c, r) => rows.push([...".".repeat(n)].map((_, x) => (x === c ? (r === 0 ? "F" : "f") : ".")).join("")));
  const out = [String(all.length), ...first.map((c) => [...Array(n).keys()].map((x) => (x === c ? "Q" : ".")).join(" "))];
  return grid(rows, "E", { vars: { n }, out });
}

export const ISLAND_128: LevelDef[] = [
  {
    kind: "predict",
    title: "Size, Depth, Total",
    tag: "Tutorial",
    theme: "forest",
    mission:
      "In Bramble Burrow every tree is a tagged tuple: ('leaf', v) is a leaf holding a number, and ('node', left, right) joins two smaller trees. Each function below has one case per tag. Trace them on the tree t. What does the program print?",
    learn:
      "A recursive type gets a recursive function with one case per tag: the leaf case answers directly, and the node case combines the answers for the two subtrees.",
    view: "py2",
    program:
      'def size(t):\n    if t[0] == "leaf":\n        return 1\n    return 1 + size(t[1]) + size(t[2])\n\ndef depth(t):\n    if t[0] == "leaf":\n        return 0\n    return 1 + max(depth(t[1]), depth(t[2]))\n\ndef total(t):\n    if t[0] == "leaf":\n        return t[1]\n    return total(t[1]) + total(t[2])\n\nt = ("node", ("leaf", 3), ("node", ("leaf", 4), ("leaf", 5)))\nprint("size", size(t))\nprint("depth", depth(t))\nprint("total", total(t))',
    ask: "output",
    hints: [
      "Draw t first: the root has the leaf 3 on its left and a smaller node on its right, which holds the leaves 4 and 5.",
      "size counts every tag, leaves AND nodes. depth counts the edges on the longest road from the root down to a leaf, so a single leaf has depth 0.",
      "The inner node has size 1 + 1 + 1 = 3 and depth 1, so the root has size 1 + 1 + 3 and depth 1 + max(0, 1). total only adds the leaf numbers.",
    ],
    ai: {
      title: "One idea, two directions",
      body:
        "Recursion and induction are the same pattern. A recursive function says: answer the leaf case, and build a node's answer from its children's answers. An induction proof says: prove the leaf case, and prove a node's case from its children's cases.",
      question: "In size(t), which part matches the BASE CASE of an induction proof about trees?",
      options: [
        "The line  return 1 + size(t[1]) + size(t[2])",
        "The leaf case  if t[0] == \"leaf\": return 1",
        "The last print line",
      ],
      answer: 1,
      why: "The leaf case needs no smaller tree, just like a base case needs no earlier fact. The node line uses answers for smaller trees: that is the induction step.",
    },
    heights: ["11111", "1...1", "11111"],
    objects: ["E...F", ".....", "P...."],
  },
  {
    kind: "code",
    title: "Mirror Pond",
    tag: "Practice",
    theme: "forest",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["recursion", "tuple", "list"],
    mission:
      "The burrow pond shows every tree back to front. Write mirror(t), which swaps left and right at EVERY node, and leaves(t), the list of leaf numbers from left to right. For each tree, print show(mirror(t)) and leaves(t). Nano hops one stepping stone per leaf.",
    learn:
      "Write a function by cases that match the type: the leaf case is the stop, and the node case calls the same function on both subtrees and builds the answer from theirs.",
    ...trails(
      stones(["(3 (4 5))", "((1 2) (7 8))", "9"]),
      stones(["(((1 2) 3) 4)", "(6 2)", "(5 ((8 9) 7))"]),
      stones(["((2 (4 6)) 8)", "(1 1)", "0"]),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 16,
    starter: `${SHOW}\n\ndef mirror(t):\n    # a leaf mirrors to itself; a node swaps its subtrees AND mirrors them\n    return t\n\ndef leaves(t):\n    # a leaf gives [its number]; a node joins the lists of its two subtrees\n    return []\n\n${PRACTICE_LOOP}`,
    solution: `${SHOW}\n\n${MIRROR}\n\n${LEAVES}\n\n${PRACTICE_LOOP}`,
    mustFail: [
      // swaps only the top node: deeper nodes stay the same way round
      `${SHOW}\n\ndef mirror(t):\n    if t[0] == "leaf":\n        return t\n    return ("node", t[2], t[1])\n\n${LEAVES}\n\n${PRACTICE_LOOP}`,
      // joins the lists in the wrong order, so the leaves come out right to left
      `${SHOW}\n\n${MIRROR}\n\ndef leaves(t):\n    if t[0] == "leaf":\n        return [t[1]]\n    return leaves(t[2]) + leaves(t[1])\n\n${PRACTICE_LOOP}`,
    ],
    hints: [
      "Both functions start the same way: if t[0] == \"leaf\": handle the leaf. Everything after that is the node case, where t[1] is the left subtree and t[2] the right one.",
      "Swapping t[1] and t[2] is not enough: the subtrees must be mirrored too. Call mirror on each of them inside the new tuple.",
      "mirror: return (\"node\", mirror(t[2]), mirror(t[1])).  leaves: a leaf returns [t[1]], a node returns leaves(t[1]) + leaves(t[2]).",
    ],
    ai: {
      title: "Proofs that follow the code",
      body:
        "Structural induction proves facts like mirror(mirror(t)) == t. Leaf case: mirror leaves a leaf alone. Node case: assume it holds for both subtrees, then the two swaps cancel. Proof assistants such as Lean build an induction rule for every type you define.",
      question: "In the node step of the proof that mirror(mirror(t)) == t, what may you assume?",
      options: [
        "That it already holds for every tree, including t itself",
        "That it holds for the two subtrees t[1] and t[2]",
        "Nothing: you must test some trees instead",
      ],
      answer: 1,
      why: "The induction hypothesis is about the smaller parts only, just as mirror(t) only calls itself on t[1] and t[2]. Assuming the claim for t itself would be circular.",
    },
  },
  {
    kind: "code",
    title: "Count the Grove",
    tag: "Twist",
    theme: "forest",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["recursion", "tuple", "logic"],
    mission:
      "A claim is carved on the burrow door: in every tree, nodes = leaves * 2 - 1, where 'nodes' counts every part of the tree, leaves AND joining nodes. Write count_nodes(t) and count_leaves(t), then test the claim on all 10 trees of the grove. Each True moves Nano one stone. After that, the AI card asks WHY it is always true.",
    learn:
      "Testing 10 trees gives evidence, not proof. Structural induction proves the claim for every tree: check the leaf case, then show the node case follows from the claim for its two subtrees.",
    ...trails(
      grove("E3 S4 E3", ["7", "(1 2)", "(1 (2 3))", "((1 2) 3)", "((1 2) (3 4))", "(1 (2 (3 4)))", "((1 (2 3)) 4)", "(((1 2) 3) (4 5))", "((1 2) ((3 4) (5 6)))", "(1 (2 (3 (4 (5 6)))))"]),
      grove("S2 E4 N2 E2", ["(5 6)", "((1 2) (3 (4 5)))", "9", "(((1 2) (3 4)) ((5 6) (7 8)))", "(1 ((2 3) 4))", "((1 2) 3)", "(1 (2 3))", "(((1 2) 3) 4)", "((1 (2 3)) (4 5))", "(1 2)"]),
      grove("E5 N2 E3", ["((1 2) (3 4))", "(1 (2 (3 (4 5))))", "(((((1 2) 3) 4) 5) 6)", "4", "((1 2) ((3 4) 5))", "(1 2)", "((1 (2 3)) ((4 5) 6))", "(1 ((2 (3 4)) 5))", "(((1 2) (3 4)) 5)", "(1 (2 3))"]),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 22,
    starter: `def count_nodes(t):\n    # every tag counts: a leaf is 1 node, a node is 1 plus the nodes below it\n    return 0\n\ndef count_leaves(t):\n    # only the leaves count\n    return 0\n\n${STEP}\n\n${CHECK_LOOP}`,
    solution: twist(COUNT_NODES, COUNT_LEAVES),
    mustFail: [
      // forgets that a leaf is a node too
      twist('def count_nodes(t):\n    if t[0] == "leaf":\n        return 0\n    return 1 + count_nodes(t[1]) + count_nodes(t[2])', COUNT_LEAVES),
      // counts the joining nodes as leaves as well
      twist(COUNT_NODES, 'def count_leaves(t):\n    if t[0] == "leaf":\n        return 1\n    return 1 + count_leaves(t[1]) + count_leaves(t[2])'),
    ],
    hints: [
      "The two functions have the same shape and differ in one place: does a joining node count 1 itself, or only what is below it?",
      "Both have the same leaf case: a single leaf is 1 node and 1 leaf. In the node case, count_nodes adds 1 for the joining node itself, and count_leaves does not.",
      "count_nodes:  return 1 + count_nodes(t[1]) + count_nodes(t[2]).  count_leaves:  return count_leaves(t[1]) + count_leaves(t[2]),  with no + 1. Then every line prints True.",
    ],
    ai: {
      title: "From examples to proof",
      body:
        "Ten True lines are evidence, but a claim about ALL trees needs a proof, and that proof has the same two cases as your code. Computers had checked Fermat's Last Theorem for every exponent up to 4 million before Andrew Wiles proved it in 1994-95: checks can find counterexamples, but only proofs settle 'always'.",
      question: "Which argument proves nodes = leaves * 2 - 1 for EVERY tree?",
      options: [
        "It printed True for all 10 trees, so it must always hold",
        "A leaf has 1 node and 1 leaf. If the subtrees have a and b leaves, and so (by the claim for them) 2a - 1 and 2b - 1 nodes, the node has 1 + (2a - 1) + (2b - 1) = 2(a + b) - 1 nodes and a + b leaves",
        "Trees in the grove are balanced, so the two halves are always the same size",
      ],
      answer: 1,
      why: "Base case plus induction step covers every tree, because every tree is built from leaves by joining. Ten tests prove nothing about tree 11, and many of these trees are not balanced at all.",
    },
  },
  {
    kind: "code",
    title: "Berry Bush Bug",
    tag: "Debug",
    theme: "forest",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["recursion", "error", "tuple"],
    mission:
      "Berry bushes are trees too, but here every node also holds berries: ('leaf', v) or ('node', v, left, right). berries(t) should add up every berry on a bush. It crashes with a TypeError deep inside the recursion, and once that is fixed it still counts some berries twice. Fix both bugs.",
    learn:
      "A recursive function needs a correct case for every tag. A missing case returns None and crashes far away from the bug; adding the root again makes every node count twice.",
    ...trails(
      patch([nd(1, nd(5, lf(1), lf(2)), lf(6)), nd(2, lf(3), lf(4)), nd(4, lf(4), nd(3, lf(2), lf(1)))]),
      patch([lf(7), nd(3, lf(2), lf(2)), nd(6, nd(1, lf(1), lf(1)), nd(2, lf(3), lf(4))), nd(5, lf(0), lf(9))]),
      patch([nd(1, lf(1), lf(1)), nd(2, nd(2, nd(2, lf(2), lf(2)), lf(2)), lf(2)), lf(4), nd(8, lf(1), nd(0, lf(5), lf(5))), nd(3, lf(6), lf(2))]),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 8,
    starter: `${BERRIES_BUG}\n\n${HARVEST}`,
    solution: `${BERRIES_OK}\n\n${HARVEST}`,
    mustFail: [
      // the leaf case is fixed, but the root is still added twice
      `def berries(t):\n    s = t[1]\n    if t[0] == "node":\n        s += t[1] + berries(t[2]) + berries(t[3])\n    return s\n\n${HARVEST}`,
      // the double root is fixed, but a leaf still returns nothing
      `def berries(t):\n    s = t[1]\n    if t[0] == "node":\n        s += berries(t[2]) + berries(t[3])\n        return s\n\n${HARVEST}`,
      // a quick patch that stops the crash by throwing the leaf's berries away
      `def berries(t):\n    if t[0] == "leaf":\n        return 0\n    return t[1] + berries(t[2]) + berries(t[3])\n\n${HARVEST}`,
    ],
    hints: [
      "Run it and read the error, then ask: what does berries return when t is a leaf? Follow the code for ('leaf', 3) line by line.",
      "For a leaf the if is skipped, so the function ends without a return and gives None. And s already starts as t[1], so look at what line 4 adds to it.",
      "Line 4 should add only the subtrees: s += berries(t[2]) + berries(t[3]). Move return s out of the if (4 spaces in) so a leaf returns its own berries too.",
    ],
    ai: {
      title: "A proof with no base case",
      body:
        "A recursion with no base case crashes, and an induction with no base case can 'prove' nonsense. Take the claim 'every even number is odd'. Its step is true: if n is odd, then n + 2 is odd. Only the base case catches the lie, because 0 is not odd. Proof checkers such as Lean refuse a proof that skips a case.",
      question: "The crash happened deep in the recursion, not at the line with the bug. Why?",
      options: [
        "Python reports errors at random lines",
        "The missing leaf case quietly returned None, and only a node above it tried to add None to a number",
        "The bushes in the map are broken",
      ],
      answer: 1,
      why: "A wrong value often travels before it causes a crash. The traceback shows where None was used; the bug is where None was made, in the case that had no return.",
    },
  },
  {
    kind: "code",
    title: "Queens of the Brambles",
    tag: "Boss",
    theme: "forest",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["recursion", "algo", "tuple"],
    py2Limits: { ticks: 60000 },
    mission:
      "Bramble queens guard the burrow: n of them must sit on an n x n field so that no two share a row, a column or a diagonal. Fill the field row by row with backtracking: try each column, go deeper only if it is safe, and step back when you get stuck. Print how many solutions there are, then draw the first one with Q and dots. Nano walks to its queen in row 0.",
    learn:
      "Backtracking searches a tree of partial answers by recursion: place one more piece, recurse, and abandon a branch as soon as it breaks a rule. Induction on the rows shows every board it keeps is safe.",
    ...field(4),
    tests: [field(5), field(6)],
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 24,
    starter: `def safe(cols, c):\n    # cols[r] is the column of the queen in row r. May the next row put a queen in column c?\n    return True\n\ndef place(cols):\n    # a full board goes into found; otherwise try every safe column for the next row\n    return\n\n${REPORT}`,
    solution: boss(SAFE, PLACE),
    mustFail: [
      // checks columns only: these are rooks, not queens
      boss("def safe(cols, c):\n    return c not in cols", PLACE),
      // checks only one of the two diagonals
      boss(SAFE.replace("abs(pc - c) == r - pr", "pc - c == r - pr"), PLACE),
      // no pruning: build every board first and test it at the end (too slow for n = 6)
      boss(
        "def safe(cols, c):\n    r = len(cols)\n    for pr in range(r):\n        pc = cols[pr]\n        if pc == c or abs(pc - c) == r - pr:\n            return False\n    return True\n\ndef good(cols):\n    for r in range(len(cols)):\n        if not safe(cols[:r], cols[r]):\n            return False\n    return True",
        "def place(cols):\n    if len(cols) == n:\n        if good(cols):\n            found.append(cols)\n        return\n    for c in range(n):\n        place(cols + (c,))",
      ),
    ],
    hints: [
      "Keep a board as a tuple cols, where cols[r] is the queen's column in row r. Two queens clash if they share a column, or if the column gap equals the row gap (a diagonal).",
      "safe(cols, c): the new queen goes in row r = len(cols); compare it with every earlier queen pc = cols[pr]. place(cols): if len(cols) == n, append it to found and return; else loop over c in range(n).",
      "In place:  for c in range(n): if safe(cols, c): place(cols + (c,)).  A tuple is never changed, so cols + (c,) makes a new board and nothing needs undoing when you step back.",
    ],
    ai: {
      title: "Search trees",
      body:
        "Backtracking walks a tree of partial boards depth first, the same recursion as on our tagged trees. In 1972 Edsger Dijkstra used the eight queens puzzle (92 solutions) to teach structured programming. SAT and constraint solvers still use backtracking with clever pruning.",
      question: "Why does checking each new queen at once beat building every full board and testing it at the end?",
      options: [
        "It finds different solutions",
        "One clash cuts off the whole branch below it, so most of the n^n boards are never built",
        "Checking at the end is wrong for big boards",
      ],
      answer: 1,
      why: "Both find the same solutions, but for n = 6 there are 46,656 full boards. Pruning at the first clash skips nearly all of them: that is the power of backtracking.",
    },
  },
];
