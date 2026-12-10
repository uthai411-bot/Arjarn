// Island 138 "Branchwood Grove" (Y2, island 1 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Balanced search trees: why BSTs get tall, rotations, AVL balance, and B-tree node splitting
// Strands: ALG, DAT, PRG. Theme: forest. Full brief: docs/botopia-islands.json ("138").
//   1. Tutorial (NEW_KIND:predict, predict-output): Count mode: insert 1..30 into a plain BST; predict the height (30). Then insert in balanced order and predict again.
//   2. Practice (py2, write-program): Write rotate_left and rotate_right on node objects; print the in-order list and height before and after.
//   3. Twist (py2, write-program): Insert 40 sorted keys with AVL rebalancing; print the final height (must be at most 6).
//   4. Debug (py2, fix-bug): Heights are not updated after a rotation, and the double-rotation case is missing. Fix both; testlab-style hidden tests.
//   5. Boss (py2, mini-project): Insert 25 keys into a B-tree of order 3, printing each split; Nano walks to the leaf that holds the target key.
// Notes:
// - Tutorial: a predict "count" can only count Nano's moves, blocks, gears or fails, so the two height
//   predictions are a trace table instead (py2 view): one row per n (3, 7, 15, 30) with the height after
//   sorted insertion and after middle-first insertion. Row 0 is the worked example; the child predicts
//   30 and 5 in the last row.
// - Practice / Twist / Debug: Nano moves once per level of the final tree (a flat road in Practice, a
//   tree trunk to climb with jump() in Twist, a night road in Debug), so a tree of the wrong height also
//   puts Nano in the wrong place.
// - Twist uses sorted (and reverse-sorted) keys as the brief asks. Sorted input only ever leans one way, so
//   single rotations are enough there; the zig-zag inputs that need the double rotation are the Debug
//   level's hidden test maps.
// - Debug: "hidden tests" are the level's extra test maps; the main map shows the wrong shape, and two more
//   maps (a mixed order and a zig-zag order) each catch a half-fixed program.
// - Boss: the B-tree of order 3 holds at most 2 keys per node; a third key splits the node and the middle
//   key moves up. Nano walks the search path: left fork for the first child, straight on for the middle
//   one, right fork for the last one (the step() helper in the starter does the walking).
// Expected outputs were computed by running the solutions in CPython.
import type { LevelDef, MapSpec, Pal } from "../levels.ts";
import { trails, type TrailSpec } from "./trail.ts";

const NUMS = (xs: number[]) => `[${xs.join(", ")}]`;
const range = (a: number, b: number) => Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => (a <= b ? a + i : a - i));

/** A tree trunk to climb: one jump() per level, h jumps from height 1 up to height h + 1. */
function trunk(h: number, dir: "E" | "N" | "W", out: string[], vars: MapSpec["vars"]): MapSpec {
  const steps = range(1, h + 1).map(String);
  if (dir === "N") {
    // a column: Nano at the bottom facing north, the flag at the top
    const heights = [".....", ...[...steps].reverse().map((c) => `..${c}..`), ".....", ".11.."];
    const objects = [".....", "..F..", ...Array(h - 1).fill("....."), "..N..", ".....", ".P..."];
    return { heights, objects, out, vars };
  }
  const row = dir === "E" ? steps.join("") : [...steps].reverse().join("");
  const obj = dir === "E" ? `E${".".repeat(h - 1)}F` : `F${".".repeat(h - 1)}W`;
  const blank = ".".repeat(h + 3);
  return {
    heights: [blank, `.${row}.`, blank, `.11${".".repeat(h)}`],
    objects: [blank, `.${obj}.`, blank, `.P.${".".repeat(h - 1)}.`],
    out,
    vars,
  };
}

const PAL: Pal[] = ["F", "L", "R", "J", "rep", "ifelse", "fn"];

// ---------------------------------------------------------------- shared tree code

const NODE = "class Node:\n    def __init__(self, key):\n        self.key = key\n        self.left = None\n        self.right = None";
const NODE_H = `${NODE}\n        self.height = 1`;
const BST_INSERT =
  "def insert(root, key):\n    if root is None:\n        return Node(key)\n    if key < root.key:\n        root.left = insert(root.left, key)\n    else:\n        root.right = insert(root.right, key)\n    return root";
const HEIGHT = "def height(root):\n    if root is None:\n        return 0\n    return 1 + max(height(root.left), height(root.right))";
const INORDER = "def inorder(root):\n    if root is None:\n        return []\n    return inorder(root.left) + [root.key] + inorder(root.right)";
const H_FIX = "def h(n):\n    if n is None:\n        return 0\n    return n.height\n\ndef fix(n):\n    n.height = 1 + max(h(n.left), h(n.right))";

// ---------------------------------------------------------------- 1. Tutorial: the tall stick

const TUTORIAL = `${NODE}\n\n${BST_INSERT}\n\n${HEIGHT}\n\ndef build(keys):\n    root = None\n    for k in keys:\n        root = insert(root, k)\n    return root\n\ndef middle_first(lo, hi, out):\n    if lo <= hi:\n        mid = (lo + hi) // 2\n        out.append(mid)\n        middle_first(lo, mid - 1, out)\n        middle_first(mid + 1, hi, out)\n    return out\n\nfor n in [3, 7, 15, 30]:\n    stick = build(range(1, n + 1))\n    bushy = build(middle_first(1, n, []))\n    print(n, height(stick), height(bushy))`;

// ---------------------------------------------------------------- 2. Practice: rotations

/** rotate_right / rotate_left with the middle subtree handed over (right), or dropped (the classic slip) */
const ROTATIONS = (dropMiddle = false) =>
  dropMiddle
    ? "def rotate_right(y):\n    x = y.left\n    y.left = None\n    x.right = y\n    return x\n\ndef rotate_left(x):\n    y = x.right\n    x.right = None\n    y.left = x\n    return y"
    : "def rotate_right(y):\n    x = y.left\n    y.left = x.right\n    x.right = y\n    return x\n\ndef rotate_left(x):\n    y = x.right\n    x.right = y.left\n    y.left = x\n    return y";
const SPIN_MAIN = (opts: { keepRoot?: boolean; swap?: boolean } = {}) => {
  const [r, l] = opts.swap ? ["rotate_left", "rotate_right"] : ["rotate_right", "rotate_left"];
  const call = (f: string) => (opts.keepRoot ? `    ${f}(root)` : `    root = ${f}(root)`);
  return `root = None\nfor k in keys:\n    root = insert(root, k)\nprint(inorder(root), height(root))\nif spin == "right":\n${call(r)}\nelse:\n${call(l)}\nprint(inorder(root), height(root))\nfor i in range(height(root)):\n    forward()`;
};
const PRACTICE_HEAD = `${NODE}\n\n${BST_INSERT}\n\n${INORDER}\n\n${HEIGHT}`;
const practice = (keys: number[], spin: string, sorted: number[], before: number, after: number, dir: string): TrailSpec => ({
  moves: `${dir}${after}`,
  vars: { keys, spin },
  out: [`${NUMS(sorted)} ${before}`, `${NUMS(sorted)} ${after}`],
});

// ---------------------------------------------------------------- 3. Twist: AVL on sorted keys

const ROTATIONS_FIX = (fixHeights = true) =>
  `def rotate_right(y):\n    x = y.left\n    y.left = x.right\n    x.right = y\n${fixHeights ? "    fix(y)\n    fix(x)\n" : ""}    return x\n\ndef rotate_left(x):\n    y = x.right\n    x.right = y.left\n    y.left = x\n${fixHeights ? "    fix(x)\n    fix(y)\n" : ""}    return y`;
/** AVL insert. balance: the rebalancing block that follows fix(n) ("" = a plain BST that tracks heights) */
const AVL_INSERT = (balance: string) =>
  `def insert(n, key):\n    if n is None:\n        return Node(key)\n    if key < n.key:\n        n.left = insert(n.left, key)\n    else:\n        n.right = insert(n.right, key)\n    fix(n)\n${balance}    return n`;
const SINGLE = (limit = 1, leftHeavy = "rotate_right", rightHeavy = "rotate_left") =>
  `    balance = h(n.left) - h(n.right)\n    if balance > ${limit}:\n        return ${leftHeavy}(n)\n    if balance < -${limit}:\n        return ${rightHeavy}(n)\n`;
const DOUBLE =
  "    balance = h(n.left) - h(n.right)\n    if balance > 1:\n        if key > n.left.key:\n            n.left = rotate_left(n.left)\n        return rotate_right(n)\n    if balance < -1:\n        if key < n.right.key:\n            n.right = rotate_right(n.right)\n        return rotate_left(n)\n";
const CLIMB_MAIN = "root = None\nfor k in keys:\n    root = insert(root, k)\nprint(root.height, root.key)\nfor i in range(root.height):\n    jump()";
const TWIST = (insert: string) => `${NODE_H}\n\n${H_FIX}\n\n${ROTATIONS_FIX()}\n\n${insert}\n\n${CLIMB_MAIN}`;

// ---------------------------------------------------------------- 4. Debug: stale heights

const PREORDER = "def preorder(n):\n    if n is None:\n        return []\n    return [n.key] + preorder(n.left) + preorder(n.right)";
const TALL = "def tall(n):\n    if n is None:\n        return 0\n    return 1 + max(tall(n.left), tall(n.right))";
const DEBUG = (fixHeights: boolean, double: boolean) =>
  `${NODE_H}\n\n${H_FIX}\n\n${ROTATIONS_FIX(fixHeights)}\n\n${AVL_INSERT(double ? DOUBLE : SINGLE())}\n\n${PREORDER}\n\n${TALL}\n\nroot = None\nfor k in keys:\n    root = insert(root, k)\nprint(preorder(root))\nprint(tall(root))\nfor i in range(tall(root)):\n    forward()`;
const zigzag = (n: number) => {
  const out: number[] = [];
  for (let lo = 1, hi = n; lo <= hi; lo++, hi--) out.push(...(lo < hi ? [lo, hi] : [lo]));
  return out;
};
const grove = (keys: number[], pre: number[], tall: number, dir: string): TrailSpec => ({
  moves: `${dir}${tall}`,
  vars: { keys },
  out: [NUMS(pre), String(tall)],
});

// ---------------------------------------------------------------- 5. Boss: B-tree of order 3

const BNODE = "class BNode:\n    def __init__(self, keys, kids):\n        self.keys = keys\n        self.kids = kids";
const STEP =
  "def step(i, last):\n    forward()\n    forward()\n    if i == 0:\n        left()\n        forward()\n        right()\n    elif i == last:\n        right()\n        forward()\n        left()";
const SLOT = "def slot(node, key):\n    i = 0\n    while i < len(node.keys) and key > node.keys[i]:\n        i += 1\n    return i";
/** insert with splitting; full = keys that force a split, m = index of the key that moves up */
const B_INSERT = (full = 3, m = 1) =>
  `def insert(node, key):\n    i = slot(node, key)\n    if node.kids:\n        up = insert(node.kids[i], key)\n        if up is None:\n            return None\n        mid, sibling = up\n        node.keys.insert(i, mid)\n        node.kids.insert(i + 1, sibling)\n    else:\n        node.keys.insert(i, key)\n    if len(node.keys) < ${full}:\n        return None\n    mid = node.keys[${m}]\n    print("split", mid)\n    sibling = BNode(node.keys[${m + 1}:], node.kids[${m + 1}:])\n    node.keys = node.keys[:${m}]\n    node.kids = node.kids[:${m + 1}]\n    return (mid, sibling)`;
const B_MAIN = (opts: { noRoot?: boolean; firstOnly?: boolean } = {}) =>
  `root = BNode([], [])\nfor k in keys:\n    up = insert(root, k)\n    if up is not None:\n        mid, sibling = up\n${opts.noRoot ? "        print(\"root split\", mid)" : "        root = BNode([mid], [root, sibling])"}\n\nnode = root\nwhile node.kids:\n${opts.firstOnly ? "    i = 0 if target < node.keys[0] else len(node.keys)" : "    i = slot(node, target)"}\n    step(i, len(node.keys))\n    node = node.kids[i]\nprint(node.keys)`;
const BOSS = (insert = B_INSERT(), main = B_MAIN()) => `${BNODE}\n\n${STEP}\n\n${SLOT}\n\n${insert}\n\n${main}`;
const forest = (keys: number[], target: number, splits: number[], leaf: number[], moves: string): TrailSpec => ({
  moves,
  vars: { keys, target },
  out: [...splits.map((s) => `split ${s}`), NUMS(leaf)],
});
const FOREST_A = [31, 39, 14, 93, 51, 62, 20, 12, 9, 3, 52, 71, 38, 8, 29, 67, 69, 47, 36, 23, 97, 34, 28, 4, 78];
const FOREST_C = [134, 124, 121, 139, 137, 180, 193, 147, 111, 177, 143, 185, 149, 164, 131, 122, 188, 160, 135, 191, 170, 138, 100, 195, 173];

// ---------------------------------------------------------------- the levels

export const ISLAND_138: LevelDef[] = [
  {
    kind: "predict",
    title: "The Tall Stick",
    tag: "Tutorial",
    theme: "forest",
    mission:
      "Welcome to Branchwood Grove! This program plants the keys 1..n into a plain binary search tree twice: once in sorted order (stick) and once middle-first (bushy). Height counts the nodes on the longest path from the root down. Trace it and fill in the empty rows. Row 0 is done for you.",
    learn:
      "A plain BST has no say over its own shape: sorted keys make every new key the right child of the last one, so n keys give height n. Middle-first order gives a balanced tree of height about log2(n + 1).",
    view: "py2",
    program: TUTORIAL,
    ask: "table",
    table: { cols: ["n", "sorted", "middle first"], fill: [1, 2, 3] },
    heights: ["1111111"],
    objects: ["E.....F"],
    hints: [
      "Draw the sorted case for n = 3 on paper: 1, then 2 to its right, then 3 to the right of 2. What shape is that?",
      "Sorted keys always go right, so the sorted height is simply n. Middle-first puts the middle key at the root and halves the rest at each level, like a perfect tree.",
      "A perfect tree of height k holds 2^k - 1 keys (1, 3, 7, 15, 31...). The bushy height is the smallest k with 2^k - 1 >= n. For n = 30, is 2^4 - 1 big enough?",
    ],
    ai: {
      title: "Why disks love short trees",
      body:
        "Databases keep their indexes on disk, and reading one tree node from a disk is thousands of times slower than reading memory. So the number of levels decides the speed. B-trees keep hundreds of keys in each node, which makes the tree very wide and very short.",
      question: "A balanced binary tree with a billion keys is about 30 levels deep. A B-tree with 1,000 keys per node needs about how many levels?",
      options: ["About 3", "About 30", "About 300"],
      answer: 0,
      why: "Each level multiplies the reach by about 1,000: 1,000 x 1,000 x 1,000 is a billion. So a lookup reads about 3 nodes instead of 30, and the top levels usually sit in memory anyway.",
    },
  },
  {
    kind: "code",
    title: "Turn the Branch",
    tag: "Practice",
    theme: "forest",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["class", "recursion", "algo"],
    mission:
      "A rotation turns one branch of a tree without breaking the sorted order. The keys are planted for you. Write rotate_right(y) and rotate_left(x): each returns the new top of that branch. Rotate the root the way spin says, print the in-order list and height before and after, then Nano walks one step per level of the new tree.",
    learn:
      "A rotation moves a child up and its parent down, and hands the middle subtree across (x.right becomes y.left). The in-order list stays the same, so it is still a valid BST, but the height can change.",
    ...trails(
      practice([5, 3, 8, 2, 4, 1], "right", [1, 2, 3, 4, 5, 8], 4, 3, "E"),
      practice([2, 1, 6, 4, 8, 7, 9], "left", [1, 2, 4, 6, 7, 8, 9], 4, 3, "N"),
      practice([4, 2, 6, 1, 3], "left", [1, 2, 3, 4, 6], 3, 4, "S"),
    ),
    palette: PAL,
    par: 42,
    starter: `${PRACTICE_HEAD}\n\ndef rotate_right(y):\n    # x = y.left moves up, y moves down to the right of x,\n    # and x's old right subtree becomes y's new left subtree\n    return y\n\ndef rotate_left(x):\n    # the mirror image of rotate_right\n    return x\n\n${SPIN_MAIN()}`,
    solution: `${PRACTICE_HEAD}\n\n${ROTATIONS()}\n\n${SPIN_MAIN()}`,
    mustFail: [
      `${PRACTICE_HEAD}\n\n${ROTATIONS(true)}\n\n${SPIN_MAIN()}`,
      `${PRACTICE_HEAD}\n\n${ROTATIONS()}\n\n${SPIN_MAIN({ keepRoot: true })}`,
      `${PRACTICE_HEAD}\n\n${ROTATIONS()}\n\n${SPIN_MAIN({ swap: true })}`,
    ],
    hints: [
      "Draw map 1 on paper: root 5 with left child 3. After a right rotation, 3 is the root and 5 hangs to its right. Where must 4 go?",
      "In rotate_right: x = y.left. Then y.left = x.right (the middle subtree changes sides), x.right = y, and return x so the caller gets the new root.",
      "rotate_left is the mirror: y = x.right, x.right = y.left, y.left = x, return y. In the main part write root = rotate_right(root), not just rotate_right(root).",
    ],
    ai: {
      title: "An index is a tree",
      body:
        "When an app finds one order among millions, the database rarely reads every row. It follows an index: PostgreSQL, MySQL's InnoDB and SQLite all keep their indexes in B-tree variants, so a lookup walks from the root to one leaf.",
      question: "A table has 50 million rows and an index on email. How does the database find one email?",
      options: ["It walks a few nodes from the root of the B-tree down to a leaf", "It reads all 50 million rows one by one", "It sorts the whole table first, every time"],
      answer: 0,
      why: "The index is already sorted and balanced, so a handful of node reads is enough. Without an index the database would have to scan every row.",
    },
  },
  {
    kind: "code",
    title: "Climb the Balanced Trunk",
    tag: "Twist",
    theme: "forest",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["class", "recursion", "algo"],
    py2Limits: { ticks: 200000 },
    mission:
      "Sorted keys turned the plain BST into a stick. Now each node remembers its height, and the rotations update it with fix(). Make insert an AVL insert: after fix(n), if one side is more than 1 level taller than the other, rotate n and return the new top. Then print the height and root key, and Nano climbs one branch per level.",
    learn:
      "An AVL tree keeps balance = height(left) - height(right) between -1 and 1 at every node. When an insert pushes it to 2 or -2, rotations bring it back, so the height stays about log2(n): 40 sorted keys give height 6, not 40. Sorted keys need only single rotations; zig-zag keys need a double one.",
    ...(() => {
      const [main, ...tests] = [
        trunk(6, "E", ["6 16"], { keys: range(1, 40) }),
        trunk(6, "N", ["6 25"], { keys: range(40, 1) }),
        trunk(7, "W", ["7 64"], { keys: range(1, 100) }),
      ];
      return { ...main, tests };
    })(),
    palette: PAL,
    par: 46,
    starter: TWIST(
      AVL_INSERT("    # rebalance here: if one side of n is more than 1 level taller,\n    # rotate n the other way and return the new top\n"),
    ),
    solution: TWIST(AVL_INSERT(SINGLE())),
    mustFail: [
      TWIST(AVL_INSERT("")),
      TWIST(AVL_INSERT(SINGLE(2))),
      TWIST(AVL_INSERT("    if h(n.left) - h(n.right) > 1:\n        return rotate_right(n)\n")),
      TWIST(AVL_INSERT(SINGLE(1, "rotate_left", "rotate_right"))),
    ],
    hints: [
      "Map 1 inserts 1, 2, 3, ... so the right side keeps getting taller. What should happen at node 1 when 3 arrives?",
      "After fix(n), work out balance = h(n.left) - h(n.right). Too tall on the right means balance < -1, and the cure is rotate_left(n).",
      "Add four lines after fix(n): if balance > 1: return rotate_right(n). If balance < -1: return rotate_left(n). Otherwise the old return n stays.",
    ],
    ai: {
      title: "Sorted data is everywhere",
      body:
        "Real data often arrives in order: timestamps, auto-numbered order IDs, sensor readings. That is why libraries use self-balancing trees. AVL trees (Adelson-Velsky and Landis, 1962) were the first; red-black trees power Java's TreeMap; B-trees do the job on disk.",
      question: "Why would a plain BST be a poor index for new shop orders?",
      options: ["Order IDs arrive in increasing order, so the tree grows into a long chain", "A BST cannot store numbers", "Rotations would delete old orders"],
      answer: 0,
      why: "Each new ID is the biggest so far, so it always goes right: the tree becomes a list and every lookup gets slower. A balanced tree keeps lookups at about log2(n) steps.",
    },
  },
  {
    kind: "code",
    title: "Night of the Stale Heights",
    tag: "Debug",
    theme: "forest",
    night: true,
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["class", "recursion", "algo"],
    py2Limits: { ticks: 200000 },
    mission:
      "This AVL tree looks fine at first glance: the in-order list is perfect. But in the night grove it grows lopsided, so the shape and the height are wrong. There are two bugs: the rotations forget to update the heights they change, and zig-zag inserts are not handled. Fix both so every hidden test map passes, then Nano walks one step per level.",
    learn:
      "A rotation changes the heights of exactly the two nodes it moves, so fix the lower one first, then the new top. And when the new key went into the inner side (left-right or right-left), rotate the child first: that is the double rotation.",
    ...trails(
      grove([20, 10, 15, 30, 25, 27, 5, 7, 6, 40, 35, 37], [25, 7, 5, 6, 15, 10, 20, 30, 27, 37, 35, 40], 4, "E"),
      grove([10, 30, 20, 5, 7, 6, 40, 35, 37, 1, 3, 2, 50, 45, 47, 60, 55, 57], [7, 5, 2, 1, 3, 6, 47, 35, 20, 10, 30, 40, 37, 45, 55, 50, 60, 57], 5, "S"),
      grove(zigzag(30), [9, 5, 3, 2, 1, 4, 7, 6, 8, 19, 12, 11, 10, 15, 14, 13, 17, 16, 18, 24, 21, 20, 22, 23, 27, 25, 26, 29, 28, 30], 6, "N"),
    ),
    palette: PAL,
    par: 59,
    starter: DEBUG(false, false),
    solution: DEBUG(true, true),
    mustFail: [DEBUG(true, false), DEBUG(false, true)],
    hints: [
      "Insert 20, 10, 15 by hand: 15 lands on the inner side of 10. A single right rotation at 20 just leans the other way. Also: after rotate_right, which nodes have a new height?",
      "In both rotations, call fix() on the node that moved down first, then on the new top: fix(y) then fix(x) in rotate_right, fix(x) then fix(y) in rotate_left.",
      "Double rotation: inside balance > 1 add  if key > n.left.key: n.left = rotate_left(n.left)  before the right rotation. Mirror it for balance < -1 with key < n.right.key.",
    ],
    ai: {
      title: "Slow is a bug too",
      body:
        "File systems such as NTFS, APFS and Btrfs use B-tree variants to keep track of folders and files. A balancing bug there loses no files at first: every lookup still finds the right answer, it just gets slower as the tree grows lopsided. Bugs like that can hide for months.",
      question: "Your tree returns every key correctly, but its shape is wrong. Is that a bug?",
      options: ["Yes: it breaks the O(log n) promise, so big inputs get slow", "No: right answers are all that matter", "Only if the program crashes"],
      answer: 0,
      why: "The whole point of a balanced tree is its speed guarantee. That is why good tests check the shape or the height too, not only the answers.",
    },
  },
  {
    kind: "code",
    title: "The B-tree Canopy",
    tag: "Boss",
    theme: "forest",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["class", "tuple", "recursion", "algo"],
    py2Limits: { ticks: 200000 },
    mission:
      "Build the canopy: a B-tree of order 3, where a node holds at most 2 keys. Insert the 25 keys in order. When a node gets a 3rd key, print split and the middle key, push that key up to the parent, and keep the left and right keys as two nodes. If the root splits, grow a new root. Then walk Nano down to the leaf that holds target with step(i, len(node.keys)) and print that leaf's keys.",
    learn:
      "A B-tree only grows taller at the root, never at the leaves: a full node splits and sends its middle key up, so every leaf stays at the same depth. That is why sorted input cannot make a B-tree tall.",
    ...trails(
      forest(FOREST_A, 67, [31, 51, 14, 31, 9, 62, 71, 62, 39, 23, 14, 31, 36, 39, 4, 93], [67, 69], "E2 S1 E2 S1 E2 N1"),
      forest(range(1, 25), 13, [2, 4, 6, 4, 8, 10, 8, 12, 14, 12, 8, 16, 18, 16, 20, 22, 20, 16, 24], [13], "E4 S1 E2 N1"),
      forest(FOREST_C, 149, [124, 137, 180, 137, 147, 164, 164, 121, 188, 134, 124, 137, 139, 193, 188, 173], [149, 160], "E2 S1 E2 N1 E2 S1"),
    ),
    palette: PAL,
    par: 51,
    starter: BOSS(
      "def insert(node, key):\n    # 1. find i = slot(node, key)\n    # 2. at a leaf: put the key in at i\n    #    inside: insert into node.kids[i]; if that child split, take (mid, sibling)\n    #    and put mid at i and sibling at i + 1\n    # 3. 3 keys? print(\"split\", middle key), keep the left key here,\n    #    and return (middle key, BNode(right keys, right kids))\n    node.keys.insert(slot(node, key), key)\n    return None",
      "root = BNode([], [])\nfor k in keys:\n    up = insert(root, k)\n    # if the root split, grow a new root above it\n\nnode = root\n# walk down: i = slot(node, target), step(i, len(node.keys)), go to node.kids[i]\nprint(node.keys)",
    ),
    solution: BOSS(),
    mustFail: [BOSS(B_INSERT(4)), BOSS(B_INSERT(3, 0)), BOSS(B_INSERT(), B_MAIN({ noRoot: true })), BOSS(B_INSERT(), B_MAIN({ firstOnly: true }))],
    hints: [
      "Try keys 1, 2, 3 by hand: the leaf [1, 2, 3] is too full, so 2 moves up into a new root [2] with children [1] and [3].",
      "insert(node, key) returns None, or (mid, sibling) when node split. A parent that gets (mid, sibling) from kids[i] does node.keys.insert(i, mid) and node.kids.insert(i + 1, sibling), then checks if it is full itself.",
      "Split: mid = node.keys[1]; sibling = BNode(node.keys[2:], node.kids[2:]); node.keys = node.keys[:1]; node.kids = node.kids[:2]. If the root split: root = BNode([mid], [root, sibling]).",
    ],
    ai: {
      title: "B-trees and AI search",
      body:
        "AI apps that search by meaning turn each document into a vector of hundreds of numbers. A B-tree sorts keys along one line, so it cannot answer 'which vectors are closest?'. Vector search needs other indexes for that, such as HNSW graphs, while dates, prices and IDs often stay in B-trees.",
      question: "Which search fits a B-tree index best?",
      options: ["All orders placed between 1 and 7 March", "Photos that look most like this one", "Sentences with a similar meaning"],
      answer: 0,
      why: "Keys in a B-tree are sorted, so a date range is a walk down to the first date and then along the keys in order. Similarity in many dimensions needs a different kind of index.",
    },
  },
];
