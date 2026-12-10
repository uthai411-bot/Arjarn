// Island 111 "Treehouse Thicket" (G11, island 9 of 12: Code Craft 2: Data Structures, Objects and Data).
// Topic: Linked lists and binary search trees built from node objects
// Strands: ALG, PRG, DAT. Theme: forest. Full brief: docs/botopia-islands.json ("111").
//   1. Tutorial (py2, faded-copy): Rope bridges are Node(value, next). Walk from head to None printing each value; the worked loop misses the length counter.
//   2. Practice (py2, write-program): Insert at front, insert after a value, delete by relinking; print the list after each operation.
//   3. Twist (py2, write-program): Insert treehouse numbers into a BST (n <= 40), then search 3 numbers printing the path ('50 -> 30 -> 40 found').
//   4. Debug (NEW_KIND:testlab, test-cases): Testlab kill mode: cases that kill 3 broken delete functions (head, last, missing value).
//   5. Boss (py2, mini-project): Build a BST of names, print it in order (sorted) and its height, and Nano climbs that many ledges.
// Notes: in the Practice level the list holds Nano's route steps ("F", "L", "R"), so a wrong relink sends
// Nano into the water as well as printing the wrong list. In the Twist the forest paths ARE the tree:
// every crystal is a fork, and Nano turns the way the search for the last number went.
// The Test Lab gets the list as a Python list (the lab can only type plain values); remove() builds the
// Node chain from it, deletes by relinking, and gives the values back as a list.
import type { LevelDef } from "../levels.ts";
import { grid, trails, type TrailSpec } from "./trail.ts";

const NODE = "class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next";
const BUILD = (data: string) => `head = None\nfor v in reversed(${data}):\n    head = Node(v, head)`;

// ---------------------------------------------------------------- Tutorial
const WALK = (counter: boolean, stop = "cur is not None", start = 0) =>
  `${NODE}\n\n${BUILD("planks")}\n\n` +
  (counter ? `count = ${start}\n` : "") +
  `cur = head\nwhile ${stop}:\n    print(cur.value)\n    forward()\n` +
  (counter ? "    count += 1\n" : "") +
  "    cur = cur.next" +
  (counter ? '\nprint("length", count)' : "");

// ---------------------------------------------------------------- Practice
const SHOW = 'def show(head):\n    parts = []\n    cur = head\n    while cur is not None:\n        parts.append(cur.value)\n        cur = cur.next\n    print(" ".join(parts))';
const FOLLOW = 'cur = head\nwhile cur is not None:\n    if cur.value == "F":\n        forward()\n    elif cur.value == "L":\n        left()\n    else:\n        right()\n    cur = cur.next';
const EDIT = (insertLine: string, deleteLine: string) =>
  `head = Node(first, head)\nshow(head)\ncur = head\nwhile cur.value != mark:\n    cur = cur.next\n${insertLine}\nshow(head)\ncur = head\nwhile cur.next.value != drop:\n    cur = cur.next\n${deleteLine}\nshow(head)`;
const ROUTE = (edit: string) => `${NODE}\n\n${SHOW}\n\n${BUILD("route")}\n\n${edit}\n\n${FOLLOW}`;
const INSERT_OK = "cur.next = Node(add, cur.next)";
const DELETE_OK = "cur.next = cur.next.next";

// ---------------------------------------------------------------- Twist
type Lay = { moves: string; branches: Array<{ at: number; moves: string }>; at: number[] };
// turns at the forks: A = left, right, right, left   B = right, left, left, right   C = right, left, left
const A: Lay = { moves: "E3 N3 E3 S3 E2", branches: [{ at: 3, moves: "S2" }, { at: 6, moves: "W2" }, { at: 9, moves: "N2" }, { at: 12, moves: "W1" }], at: [3, 6, 9, 12] };
const B: Lay = { moves: "E2 S3 E3 N2 E2", branches: [{ at: 2, moves: "N2" }, { at: 5, moves: "W2" }, { at: 8, moves: "S2" }, { at: 10, moves: "W1" }], at: [2, 5, 8, 10] };
const C: Lay = { moves: "S2 W3 S2 E4", branches: [{ at: 2, moves: "E2" }, { at: 5, moves: "N2" }, { at: 7, moves: "W1" }], at: [2, 5, 7] };
/** a forest map whose forks carry crystals, with the level's data and expected lines */
function forks(l: Lay, vars: TrailSpec["vars"], out: string[]): TrailSpec {
  const marks: Record<number, string> = {};
  for (const i of l.at) marks[i] = "k";
  return { moves: l.moves, branches: l.branches, marks, vars, out };
}
const TREE = "class Node:\n    def __init__(self, value):\n        self.value = value\n        self.left = None\n        self.right = None";
const INSERT = (less: string, more: string) =>
  `def insert(node, value):\n    if node is None:\n        return Node(value)\n    if value < node.value:\n        node.${less} = insert(node.${less}, value)\n    else:\n        node.${more} = insert(node.${more}, value)\n    return node`;
const SEARCH = (guard: string) =>
  `def search(node, value):\n    path = []\n    turns = []\n    while ${guard}node.value != value:\n        path.append(str(node.value))\n        if value < node.value:\n            node = node.left\n            turns.append("L")\n        else:\n            node = node.right\n            turns.append("R")\n    if node is None:\n        print(" -> ".join(path) + " not found")\n    else:\n        path.append(str(value))\n        print(" -> ".join(path) + " found")\n    return turns`;
const DRIVE =
  'i = 0\nwhile not at_flag():\n    forward()\n    if on_crystal():\n        if turns[i] == "L":\n            left()\n        else:\n            right()\n        i += 1';
const BST_MAIN = "root = None\nfor h in houses:\n    root = insert(root, h)\nfor f in finds:\n    turns = search(root, f)";
const BST = (ins: string, search: string) => `${TREE}\n\n${ins}\n\n${search}\n\n${BST_MAIN}\n\n${DRIVE}`;

// ---------------------------------------------------------------- Debug (Test Lab)
const LAB_NODE = "class Node:\n    def __init__(self, value, next=None):\n        self.value = value\n        self.next = next\n\n";
const LAB_TOOLS =
  "def build(values):\n    head = None\n    for v in reversed(values):\n        head = Node(v, head)\n    return head\n\n" +
  "def to_list(head):\n    out = []\n    while head is not None:\n        out.append(head.value)\n        head = head.next\n    return out\n\n";
const LAB = (body: string) => `${LAB_NODE}${LAB_TOOLS}def remove(values, target):\n    head = build(values)\n${body}`;

// ---------------------------------------------------------------- Boss
const NAMES_TREE = TREE;
const NAMES_INSERT = INSERT("left", "right");
const IN_ORDER = "def in_order(node, out):\n    if node is None:\n        return\n    in_order(node.left, out)\n    out.append(node.value)\n    in_order(node.right, out)";
const PRE_ORDER = "def in_order(node, out):\n    if node is None:\n        return\n    out.append(node.value)\n    in_order(node.left, out)\n    in_order(node.right, out)";
const HEIGHT = "def height(node):\n    if node is None:\n        return 0\n    return 1 + max(height(node.left), height(node.right))";
const HEIGHT_EDGES = "def height(node):\n    if node is None:\n        return -1\n    return 1 + max(height(node.left), height(node.right))";
const HEIGHT_LEFT = "def height(node):\n    if node is None:\n        return 0\n    return 1 + height(node.left)";
const CLIMB = (inOrder: string, height: string) =>
  `${NAMES_TREE}\n\n${NAMES_INSERT}\n\n${inOrder}\n\n${height}\n\nroot = None\nfor n in names:\n    root = insert(root, n)\nout = []\nin_order(root, out)\nprint(" ".join(out))\nh = height(root)\nprint("height", h)\nfor i in range(h):\n    jump()\nwhile not at_flag():\n    forward()`;

export const ISLAND_111: LevelDef[] = [
  // ------------------------------------------------------------ 1. Tutorial: walk a linked list
  {
    kind: "code",
    title: "Rope Bridge Count",
    tag: "Tutorial",
    theme: "forest",
    python: true,
    py2: true,
    py2Tags: ["class", "list"],
    mission:
      "Welcome to Treehouse Thicket! Each rope bridge is a chain of planks, and each plank is a Node object: it holds a value and a link called next to the plank after it. The last plank's next is None. The worked loop already walks from head to None, printing each value as Nano steps across. Copy its idea and add a counter, then print the length at the end, like  length 4.",
    learn: "A linked list is a chain of node objects. To walk it, start at head and follow next until you reach None: cur = cur.next.",
    ...trails(
      { moves: "E4", vars: { planks: [7, 3, 9, 2] }, out: ["7", "3", "9", "2", "length 4"] },
      { moves: "S6", vars: { planks: [5, 8, 1, 6, 4, 2] }, out: ["5", "8", "1", "6", "4", "2", "length 6"] },
      { moves: "W3", vars: { planks: [4, 4, 1] }, out: ["4", "4", "1", "length 3"] },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 15,
    starter: WALK(false) + "\n# add a counter: start it at 0, add 1 for every plank, then print it",
    solution: WALK(true),
    mustFail: [WALK(true, "cur.next is not None"), WALK(true, "cur is not None", 1)],
    hints: [
      "The loop already visits every plank once. A counter needs three parts: a start value, a step inside the loop, and a print after it.",
      "Before the loop write  count = 0 . Inside the loop, next to forward(), add  count += 1 .",
      "After the loop (not indented) add  print(\"length\", count) . Keep  while cur is not None:  so the last plank counts too.",
    ],
    ai: {
      title: "Chains and trees",
      body:
        "A linked-list node has one link: next. Give a node TWO links (left and right) and you get a tree. Computing uses trees everywhere: search trees store data so it can be found fast, and decision trees in machine learning ask one question at each node to reach a prediction.",
      question: "What do a linked list and a tree have in common?",
      options: [
        "Both are made of nodes joined by links, starting from one first node",
        "Both must always be kept in alphabetical order",
        "Both can only hold numbers",
      ],
      answer: 0,
      why: "Both are built from node objects and links. A list starts at its head, a tree at its root. What changes is how many links each node has.",
    },
  },

  // ------------------------------------------------------------ 2. Practice: insert and delete by relinking
  {
    kind: "code",
    title: "Route Repair",
    tag: "Practice",
    theme: "forest",
    python: true,
    py2: true,
    py2Tags: ["class", "algo"],
    py2Ban: [".insert", ".remove", ".pop"],
    mission:
      "Squirrels scrambled Nano's route! It is a linked list of steps: \"F\" (forward), \"L\" (left) and \"R\" (right). Fix it in three moves, printing the list with show(head) after each one: 1) put the step first at the front, 2) link a new step add in just after the first step equal to mark, 3) delete the first step equal to drop (it is never the first step). Then Nano follows the route.",
    learn: "Linked lists change by relinking: insert with  new.next = cur.next; cur.next = new , and delete with  cur.next = cur.next.next . No other node has to move.",
    ...trails(
      { moves: "E3 N1", vars: { route: ["F", "L", "R", "F", "L", "F"], first: "F", mark: "R", add: "L", drop: "L" }, out: ["F F L R F L F", "F F L R L F L F", "F F R L F L F"] },
    ),
    tests: [
      grid(["S...", "###.", "###F"], "N", {
        vars: { route: ["F", "L", "F", "R", "F", "F"], first: "R", mark: "L", add: "F", drop: "L" },
        out: ["R F L F R F F", "R F L F F R F F", "R F F F R F F"],
      }),
      grid(["...F", ".###", ".###", "S###"], "E", {
        vars: { route: ["R", "F", "F", "R", "F", "F", "F"], first: "L", mark: "L", add: "F", drop: "R" },
        out: ["L R F F R F F F", "L F R F F R F F F", "L F F F R F F F"],
      }),
    ],
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 35,
    starter: ROUTE("# 1. put first at the front of the list, then show(head)\n# 2. find the first step equal to mark and link a new node holding add in just after it, then show(head)\n# 3. find the step BEFORE the first drop and link around it, then show(head)"),
    solution: ROUTE(EDIT(INSERT_OK, DELETE_OK)),
    mustFail: [
      ROUTE(EDIT(INSERT_OK, "cur = cur.next.next")),
      ROUTE(EDIT("cur.next = Node(add)", DELETE_OK)),
      ROUTE(EDIT(INSERT_OK, "cur.next.value = None")),
    ],
    hints: [
      "Each fix is a small relink: you never copy the list, you only change one or two next links.",
      "Front: head = Node(first, head). Insert: walk cur until cur.value == mark, then make the new node point at cur.next before cur points at it.",
      "Insert:  cur.next = Node(add, cur.next) . Delete: stop on the node BEFORE it with  while cur.next.value != drop:  then  cur.next = cur.next.next . Call show(head) after each fix.",
    ],
    ai: {
      title: "Trees that learn questions",
      body:
        "A decision tree in machine learning is built from data, not typed by hand. At each node the training algorithm tries many yes/no questions, such as 'is the leaf wider than 3 cm?', and keeps the one that splits the examples into the purest groups (measured with Gini impurity or information gain).",
      question: "How does a decision tree algorithm choose the question at its top node?",
      options: [
        "It picks a question at random",
        "It picks the question that best separates the labels in the training data",
        "It uses the first column of the table",
      ],
      answer: 1,
      why: "The root question is the one that tells the classes apart best. Then the same search repeats inside each branch, which is a recursive idea, just like building a search tree.",
    },
  },

  // ------------------------------------------------------------ 3. Twist: BST insert and search
  {
    kind: "code",
    title: "Treehouse Finder",
    tag: "Twist",
    theme: "forest",
    python: true,
    py2: true,
    py2Tags: ["class", "recursion", "algo"],
    mission:
      "Every treehouse has a number, and the forest paths grow like a binary search tree: smaller numbers to the left, bigger (or equal) to the right. Insert the numbers in houses into a BST one by one, in the order they are listed. Then search for each number in finds and print the path of treehouses you passed, like  50 -> 30 -> 40 found  or  50 -> 70 -> 60 not found . search() also returns its turns (\"L\" or \"R\"), and Nano walks to the last treehouse in finds, turning that way at each crystal fork.",
    learn: "A binary search tree keeps smaller values on the left and bigger on the right, so a search follows ONE path from the root and skips everything else.",
    ...trails(
      forks(A, { houses: [50, 30, 70, 20, 40, 60, 80, 35, 45, 43], finds: [60, 33, 43] }, ["50 -> 70 -> 60 found", "50 -> 30 -> 40 -> 35 not found", "50 -> 30 -> 40 -> 45 -> 43 found"]),
      forks(B, { houses: [25, 12, 38, 31, 44, 28, 35, 29, 6, 18], finds: [18, 40, 29] }, ["25 -> 12 -> 18 found", "25 -> 38 -> 44 not found", "25 -> 38 -> 31 -> 28 -> 29 found"]),
      forks(C, { houses: [10, 5, 30, 20, 40, 15, 25, 12, 3], finds: [25, 1, 15] }, ["10 -> 30 -> 20 -> 25 found", "10 -> 5 -> 3 not found", "10 -> 30 -> 20 -> 15 found"]),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 44,
    starter: `${TREE}\n\ndef insert(node, value):\n    # an empty spot becomes a new Node; otherwise go left or right and insert there\n    return node\n\ndef search(node, value):\n    turns = []\n    # follow the tree from node, print the path, and remember each turn as "L" or "R"\n    return turns\n\n${BST_MAIN}\n\n${DRIVE}`,
    solution: BST(INSERT("left", "right"), SEARCH("node is not None and ")),
    mustFail: [
      BST(INSERT("right", "left"), SEARCH("node is not None and ")),
      BST(INSERT("left", "right"), SEARCH("")),
      BST(
        INSERT("left", "right"),
        'def search(node, value):\n    path = []\n    turns = []\n    for h in houses:\n        path.append(str(h))\n        if h == value:\n            print(" -> ".join(path) + " found")\n            return turns\n    print(" -> ".join(path) + " not found")\n    return turns',
      ),
    ],
    hints: [
      "insert is recursive: if node is None, the new value lives here. Otherwise compare with node.value and insert into the left or right subtree.",
      "In search, loop while node is not None and node.value != value: add str(node.value) to path, then step to node.left (turn \"L\") or node.right (turn \"R\").",
      "After the loop: if node is None print \" -> \".join(path) + \" not found\", else add str(value) and print ... + \" found\". In insert:  node.left = insert(node.left, value)  and return node.",
    ],
    ai: {
      title: "Twenty questions",
      body:
        "Each comparison in a balanced search tree throws away about half of what is left, so a million names need only about 20 steps (2 to the power 20 is about a million). A decision tree works the same way: its depth is the most questions it can ask before it answers. But insert sorted data into a plain BST and it becomes one long chain, as slow as a linked list.",
      question: "A balanced BST holds about 1,000,000 treehouses. Roughly how many comparisons does a search need?",
      options: ["About 20", "About 1,000", "About 500,000"],
      answer: 0,
      why: "Halving 1,000,000 again and again reaches 1 after about 20 steps. That is why balanced trees (and databases built on them) stay fast even with huge data.",
    },
  },

  // ------------------------------------------------------------ 4. Debug: Test Lab on broken delete functions
  {
    kind: "testlab",
    title: "Broken Bridge Cutters",
    tag: "Debug",
    theme: "forest",
    mission:
      "Three robots cut planks out of a rope bridge, but each one has a bug. Write tests (a list of plank values, a value to cut, and the bridge you expect afterwards) that catch all three broken robots.",
    learn: "Linked-list code breaks at the edges: the head, the last node, an empty list and a value that is not there. Good tests aim at the edges.",
    heights: ["11111", "11111", ".....", ".11.."],
    objects: ["E....", "....F", ".....", ".P..."],
    mode: "kill",
    spec: "remove(values, target) builds a linked list of Node objects from values, deletes the FIRST node whose value is target by relinking, and gives back the values that are left as a list. If target is not there, the list comes back unchanged.",
    signature: "remove(values, target) -> list",
    domain: {
      text: "a list of up to 5 whole numbers from 1 to 9, and a target from 1 to 9",
      args: [
        { type: "list", min: 1, max: 9, maxLen: 5 },
        { type: "int", min: 1, max: 9 },
      ],
    },
    reference: LAB(
      "    if head is not None and head.value == target:\n        return to_list(head.next)\n    cur = head\n    while cur is not None and cur.next is not None:\n        if cur.next.value == target:\n            cur.next = cur.next.next\n            break\n        cur = cur.next\n    return to_list(head)",
    ),
    mutants: [
      {
        code: LAB(
          "    cur = head\n    while cur is not None and cur.next is not None:\n        if cur.next.value == target:\n            cur.next = cur.next.next\n            break\n        cur = cur.next\n    return to_list(head)",
        ),
        hint: "One robot only ever looks at cur.next, so it never checks the very first plank. Cut the value at the head of the list.",
      },
      {
        code: LAB(
          "    if head is not None and head.value == target:\n        return to_list(head.next)\n    cur = head\n    while cur is not None and cur.next is not None and cur.next.next is not None:\n        if cur.next.value == target:\n            cur.next = cur.next.next\n            break\n        cur = cur.next\n    return to_list(head)",
        ),
        hint: "One robot stops its loop one plank too early. Cut the LAST plank of a bridge with two or more planks.",
      },
      {
        code: LAB(
          "    if head.value == target:\n        return to_list(head.next)\n    cur = head\n    while cur.next.value != target:\n        cur = cur.next\n    cur.next = cur.next.next\n    return to_list(head)",
        ),
        hint: "One robot is sure the value is always there. Ask it to cut a value that is missing, or give it an empty bridge.",
      },
    ],
    maxCases: 6,
    parCases: 3,
    starter: [{ args: ["[4, 7, 2]", "7"], want: "[4, 2]" }],
    solution: [
      { args: ["[3, 5, 8]", "3"], want: "[5, 8]" },
      { args: ["[3, 5, 8]", "8"], want: "[3, 5]" },
      { args: ["[3, 5, 8]", "6"], want: "[3, 5, 8]" },
    ],
    hints: [
      "The starter test cuts a plank from the middle, and every robot gets that right. Where do linked lists usually go wrong?",
      "Think about the edges: the first plank (head), the last plank, and a value that is not on the bridge at all.",
      "Try  [3, 5, 8]  with target 3 (want [5, 8]), with target 8 (want [3, 5]), and with target 6 (want [3, 5, 8]).",
    ],
    ai: {
      title: "Trees you can explain",
      body:
        "A decision tree can explain every answer: just read the questions on the path from the root to the leaf. That is why banks and hospitals often like them for decisions about people. But like any code, a tree must be tested on edge cases, such as an unusual patient, before anyone trusts it.",
      question: "A bank uses a decision tree to approve loans. Why might a regulator like it more than a black-box model?",
      options: [
        "Decision trees are always more accurate",
        "Each decision can be explained by the path of questions that led to it",
        "Decision trees do not need any data",
      ],
      answer: 1,
      why: "The path is the explanation: 'income above X, no missed payments, so approved'. Trees are not always the most accurate, and they still learn from data, but they are easy to check for unfair rules.",
    },
  },

  // ------------------------------------------------------------ 5. Boss: names BST, in-order and height
  {
    kind: "code",
    title: "Thicket Summit",
    tag: "Boss",
    theme: "forest",
    python: true,
    py2: true,
    py2Tags: ["class", "recursion", "string"],
    py2Ban: ["sorted", ".sort"],
    mission:
      "Boss time! The tree-climbers' club keeps its members in a binary search tree of names (\"Ava\" < \"Ben\", like a dictionary). Insert every name in names, then print the names in order on one line, separated by spaces (sorted() is switched off: let the tree sort them). Print the tree's height, like  height 4  (one node alone has height 1). Nano climbs exactly that many ledges with jump(), then walks to the flag.",
    learn: "An in-order traversal (left subtree, node, right subtree) visits a BST in sorted order. A tree's height is 1 + the taller of its two subtrees.",
    heights: ["........", ".1234555", "........", ".11....."],
    objects: ["........", ".E.....F", "........", ".P......"],
    vars: { names: ["Mia", "Ben", "Zoe", "Ava", "Leo", "Kai", "Noor", "Tom"] },
    out: ["Ava Ben Kai Leo Mia Noor Tom Zoe", "height 4"],
    tests: [
      {
        heights: [".....", ".1...", ".2...", ".3...", ".4...", ".4...", ".....", ".11.."],
        objects: [".....", ".S...", ".....", ".....", ".....", ".F...", ".....", ".P..."],
        vars: { names: ["Owen", "Ella", "Sam", "Dan", "Ivy", "Rosa", "Uma"] },
        out: ["Dan Ella Ivy Owen Rosa Sam Uma", "height 3"],
      },
      {
        heights: ["........", ".6654321", "........", ".11....."],
        objects: ["........", ".F.....W", "........", ".P......"],
        vars: { names: ["Jin", "Hana", "Gus", "Fay", "Eli", "Pia", "Ray"] },
        out: ["Eli Fay Gus Hana Jin Pia Ray", "height 5"],
      },
    ],
    palette: ["F", "L", "R", "J", "rep", "while", "ifelse", "fn"],
    par: 35,
    solution: CLIMB(IN_ORDER, HEIGHT),
    mustFail: [CLIMB(PRE_ORDER, HEIGHT), CLIMB(IN_ORDER, HEIGHT_EDGES), CLIMB(IN_ORDER, HEIGHT_LEFT)],
    hints: [
      "You need three tree functions: insert (same as Treehouse Finder, names compare like words), in_order, and height. All three are recursive and stop at None.",
      "in_order(node, out): if node is None, return. Otherwise visit node.left, then append node.value, then visit node.right. height(None) is 0.",
      "height(node) = 1 + max(height(node.left), height(node.right)). Then print(\" \".join(out)), print(\"height\", h), jump() h times, and walk forward until at_flag().",
    ],
    ai: {
      title: "Not too tall",
      body:
        "Height matters for both kinds of tree. A tall, thin search tree is slow to search. A very deep decision tree can memorise the quirks and noise of its training data (overfitting), so engineers limit its depth, or train many trees on different random samples of the data and let them vote: a random forest. Chess engines search yet another tree: the game tree of possible moves.",
      question: "Why do machine-learning engineers often limit how deep a decision tree may grow?",
      options: [
        "A very deep tree can memorise noise in the training data and do worse on new data",
        "Computers cannot store trees deeper than 10 levels",
        "Deep trees can only answer yes or no",
      ],
      answer: 0,
      why: "A tree deep enough to give every training example its own leaf can score almost 100% on its training data but does badly on new data. Limiting depth keeps the questions general. Search trees are kept short for a different reason: speed.",
    },
  },
];
