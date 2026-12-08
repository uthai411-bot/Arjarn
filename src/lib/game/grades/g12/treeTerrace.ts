// Grade 12 · Island 1 · Tree Terrace: binary trees, height, BST search and insert,
// pre/in/post-order traversal, BST delete (A-level CS: trees, binary search trees,
// tree traversal algorithms, recursion).
import type { CodeLevelData } from "../../codeLevels";

const NODE = `class Node:
    def __init__(self, value, left=None, right=None):
        self.value = value
        self.left = left
        self.right = right
`;

/** The orchard tree used across the island:
 *         8
 *       /   \
 *      3     10
 *     / \      \
 *    1   6      14
 *       / \     /
 *      4   7   13      */
const ROOT = "root = Node(8, Node(3, Node(1), Node(6, Node(4), Node(7))), Node(10, None, Node(14, Node(13))))\n";

const PRE_HELPER = `
def _pre(node):
    return [] if node is None else [node.value] + _pre(node.left) + _pre(node.right)
`;

const BST_HELPER = `
def _ins(node, v):
    if node is None:
        return Node(v)
    if v < node.value:
        node.left = _ins(node.left, v)
    elif v > node.value:
        node.right = _ins(node.right, v)
    return node

def _bst(values):
    r = None
    for v in values:
        r = _ins(r, v)
    return r
`;

const ORCHARD = "[8, 3, 10, 1, 6, 14, 4, 7, 13]";

const answer = (code: string) => ({ en: code.trimEnd(), th: code.trimEnd() });

const HEIGHT = `def height(node):
    if node is None:
        return 0
    return 1 + max(height(node.left), height(node.right))
`;

const CONTAINS = `def contains(node, target):
    while node is not None:
        if target == node.value:
            return True
        if target < node.value:
            node = node.left
        else:
            node = node.right
    return False
`;

const INSERT = `def insert(node, value):
    if node is None:
        return Node(value)
    if value < node.value:
        node.left = insert(node.left, value)
    elif value > node.value:
        node.right = insert(node.right, value)
    return node
`;

const TRAVERSALS = `def preorder(node):
    if node is None:
        return []
    return [node.value] + preorder(node.left) + preorder(node.right)

def inorder(node):
    if node is None:
        return []
    return inorder(node.left) + [node.value] + inorder(node.right)

def postorder(node):
    if node is None:
        return []
    return postorder(node.left) + postorder(node.right) + [node.value]
`;

const DELETE = `def delete(node, value):
    if node is None:
        return None
    if value < node.value:
        node.left = delete(node.left, value)
    elif value > node.value:
        node.right = delete(node.right, value)
    else:
        if node.left is None:
            return node.right
        if node.right is None:
            return node.left
        succ = node.right
        while succ.left is not None:
            succ = succ.left
        node.value = succ.value
        node.right = delete(node.right, succ.value)
    return node
`;

/** A perfectly balanced BST of 1..127 whose nodes count every read of .value. */
const LOOKS_CHECK = `
class _Looked(Node):
    looks = 0
    @property
    def value(self):
        _Looked.looks += 1
        return self._v
    @value.setter
    def value(self, v):
        self._v = v

def _balanced(lo, hi):
    if lo > hi:
        return None
    mid = (lo + hi) // 2
    return _Looked(mid, _balanced(lo, mid - 1), _balanced(mid + 1, hi))

big = _balanced(1, 127)
_Looked.looks = 0
assert contains(big, 100) == True, "100 is in the tree"
assert contains(big, 0) == False, "0 is not in the tree"
assert _Looked.looks <= 30, f"read {_Looked.looks} node values for 2 searches. A BST search follows ONE path: about 7 nodes each"
`;

export const TREE_TERRACE: CodeLevelData[] = [
  {
    id: "g12-trees-01-height",
    title: { en: "How Tall Is the Tree?", th: "ต้นไม้สูงเท่าไหร่?" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "Binary trees are recursive", th: "ต้นไม้ทวิภาคนิยามแบบเรียกตัวเอง" },
      points: [
        { en: "A binary tree node has a value and two children, left and right. A missing child is None.", th: "โหนดของต้นไม้ทวิภาคมีค่าหนึ่งค่ากับลูกสองข้าง คือ left และ right ถ้าไม่มีลูกจะเป็น None" },
        { en: "Each child is itself the root of a smaller tree, a subtree.", th: "ลูกแต่ละข้างก็เป็นรากของต้นไม้ที่เล็กกว่า เรียกว่าต้นไม้ย่อย" },
        { en: "So tree functions are naturally recursive: handle None (the base case), then combine the two subtrees.", th: "ฟังก์ชันของต้นไม้จึงเขียนแบบเรียกตัวเองได้ตามธรรมชาติ: จัดการ None (กรณีฐาน) แล้วรวมผลของต้นไม้ย่อยสองข้าง" },
        { en: "Here, height = number of nodes on the longest path from the root down to a leaf. An empty tree has height 0.", th: "ในด่านนี้ ความสูง = จำนวนโหนดบนเส้นทางที่ยาวที่สุดจากรากลงไปถึงใบ ต้นไม้ว่างสูง 0" },
      ],
      example: "def count(node):\n    if node is None:\n        return 0\n    return 1 + count(node.left) + count(node.right)\n\nprint(count(root))  # 9 nodes",
    },
    task: {
      en: "The Node class and the orchard tree root are made for you. Write height(node): the number of nodes on the longest root-to-leaf path. None has height 0, one node has height 1.\nheight(root) is 4.",
      th: "คลาส Node และต้นไม้ root ของสวนผลไม้ถูกสร้างไว้แล้ว เขียน height(node) ให้คืนจำนวนโหนดบนเส้นทางจากรากถึงใบที่ยาวที่สุด None สูง 0 โหนดเดียวสูง 1\nheight(root) ได้ 4",
    },
    setup: NODE + ROOT,
    starter: "# Node and root are made for you\ndef height(node):\n    return 0\n",
    tests: [
      { kind: "call", call: "height(root)", expect: "4" },
      { kind: "call", call: "height(None)", expect: "0" },
      { kind: "call", call: "height(Node(5))", expect: "1" },
      { kind: "call", call: "height(root.left)", expect: "3", hidden: true },
      { kind: "call", call: "height(Node(1, None, Node(2, None, Node(3, None, Node(4, None, Node(5))))))", expect: "5", hidden: true },
      { kind: "call", call: "height(Node(1, Node(2, Node(3)), Node(9)))", expect: "3", hidden: true },
    ],
    mustUse: [{ key: "Recursion", label: { en: "recursion", th: "การเรียกตัวเอง" } }],
    optimalLines: 4,
    reference: HEIGHT,
    wrongs: [
      "def height(node):\n    if node is None:\n        return 0\n    return max(height(node.left), height(node.right))\n",
      "def height(node):\n    if node is None:\n        return 0\n    return 1 + height(node.left)\n",
      "def height(node):\n    if node is None:\n        return -1\n    return 1 + max(height(node.left), height(node.right))\n",
      "def height(node):\n    if node is None:\n        return 0\n    return 1 + min(height(node.left), height(node.right))\n",
    ],
    intro: {
      en: "Welcome to Tree Terrace, the first island of the A-level summit! Let's measure the orchard tree.",
      th: "ยินดีต้อนรับสู่ระเบียงต้นไม้ เกาะแรกของยอดเขา A-level! มาวัดความสูงของต้นไม้ในสวนกัน",
    },
    win: { en: "Height 4! Base case for None, then 1 plus the taller subtree.", th: "สูง 4! กรณีฐานคือ None แล้วคือ 1 บวกต้นไม้ย่อยที่สูงกว่า" },
    lesson: {
      en: "Most tree algorithms have this shape: return something for None, otherwise combine the results of the left and right subtrees.",
      th: "อัลกอริทึมต้นไม้ส่วนใหญ่มีรูปแบบนี้: ถ้าเป็น None ให้คืนค่าหนึ่ง ถ้าไม่ใช่ให้รวมผลของต้นไม้ย่อยซ้ายและขวา",
    },
    hints: [
      { en: "Base case: if node is None, return 0.", th: "กรณีฐาน: ถ้า node is None ให้ return 0" },
      { en: "Otherwise this node adds 1 to the taller of its two subtrees: 1 + max(height(left), height(right)).", th: "ไม่เช่นนั้น โหนดนี้บวก 1 ให้ต้นไม้ย่อยที่สูงกว่า: 1 + max(height(left), height(right))" },
      answer(HEIGHT),
    ],
  },
  {
    id: "g12-trees-02-bst-search",
    title: { en: "Find the Durian", th: "ตามหาทุเรียน" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Binary search trees", th: "ต้นไม้ค้นหาแบบทวิภาค (BST)" },
      points: [
        { en: "In a BST, every value in a node's left subtree is smaller, and every value in its right subtree is bigger.", th: "ใน BST ค่าทุกตัวในต้นไม้ย่อยซ้ายน้อยกว่าโหนดนั้น และค่าทุกตัวในต้นไม้ย่อยขวามากกว่า" },
        { en: "To search, compare with the node: equal means found; smaller go left; bigger go right.", th: "การค้นหาให้เทียบกับโหนด: เท่ากันคือเจอ น้อยกว่าไปซ้าย มากกว่าไปขวา" },
        { en: "You follow ONE path, so a balanced BST of n nodes needs about log₂ n comparisons: O(log n).", th: "เราเดินแค่เส้นทางเดียว BST ที่สมดุลซึ่งมี n โหนดจึงเทียบราว log₂ n ครั้ง: O(log n)" },
        { en: "Reaching None means the value is not in the tree.", th: "ถ้าเดินไปจนเจอ None แปลว่าค่านั้นไม่อยู่ในต้นไม้" },
      ],
      example: "def smallest(node):\n    while node.left is not None:\n        node = node.left\n    return node.value\n\nprint(smallest(root))  # 1",
    },
    task: {
      en: "root is a BST of fruit-stall numbers. Write contains(node, target): True if target is in the tree, otherwise False.\nA hidden test uses a tree of 127 stalls and counts how many values you read, so follow one path only!",
      th: "root คือ BST ของเลขแผงผลไม้ เขียน contains(node, target) ให้คืน True ถ้า target อยู่ในต้นไม้ ไม่เช่นนั้นคืน False\nการทดสอบลับใช้ต้นไม้ 127 แผง และนับว่าเราอ่านค่าไปกี่ครั้ง จึงต้องเดินแค่เส้นทางเดียว!",
    },
    setup: NODE + ROOT,
    starter: "# Node and root are made for you\ndef contains(node, target):\n    return False\n",
    tests: [
      { kind: "call", call: "contains(root, 6)", expect: "True" },
      { kind: "call", call: "contains(root, 5)", expect: "False" },
      { kind: "call", call: "contains(root, 13)", expect: "True" },
      { kind: "call", call: "contains(root, 8)", expect: "True", hidden: true },
      { kind: "call", call: "contains(root, 15)", expect: "False", hidden: true },
      { kind: "call", call: "contains(None, 1)", expect: "False", hidden: true },
      { kind: "assert", label: { en: "Searches 127 nodes by following one path", th: "ค้นต้นไม้ 127 โหนดโดยเดินเส้นทางเดียว" }, code: LOOKS_CHECK, hidden: true },
    ],
    mustUse: [{ key: "FunctionDef", label: { en: "def contains", th: "def contains" } }],
    optimalLines: 9,
    reference: CONTAINS,
    wrongs: [
      "def contains(node, target):\n    if node is None:\n        return False\n    return node.value == target or contains(node.left, target) or contains(node.right, target)\n",
      "def contains(node, target):\n    while node is not None:\n        if target == node.value:\n            return True\n        if target < node.value:\n            node = node.right\n        else:\n            node = node.left\n    return False\n",
      "def contains(node, target):\n    while node is not None:\n        if target == node.value:\n            return True\n        if target < node.value:\n            node = node.left\n        else:\n            return False\n    return False\n",
    ],
    intro: {
      en: "The orchard market numbers its stalls in a binary search tree. Is the durian stall here?",
      th: "ตลาดสวนผลไม้เรียงเลขแผงไว้ในต้นไม้ค้นหาแบบทวิภาค แผงทุเรียนอยู่ในนี้ไหมนะ?",
    },
    win: { en: "Found fast! One path down the tree, not a search of every branch.", th: "เจอเร็วมาก! เดินลงเส้นทางเดียว ไม่ต้องค้นทุกกิ่ง" },
    lesson: {
      en: "The BST ordering lets you throw away a whole subtree at every step, just like binary search on a sorted list.",
      th: "การเรียงลำดับของ BST ทำให้ตัดต้นไม้ย่อยทิ้งได้ทั้งข้างทุกก้าว เหมือนการค้นหาแบบทวิภาคในลิสต์ที่เรียงแล้ว",
    },
    hints: [
      { en: "Loop while node is not None. Compare target with node.value.", th: "วนขณะที่ node is not None แล้วเทียบ target กับ node.value" },
      { en: "Equal: return True. Smaller: node = node.left. Bigger: node = node.right. After the loop: return False.", th: "เท่ากัน: return True  น้อยกว่า: node = node.left  มากกว่า: node = node.right  หลังลูป: return False" },
      answer(CONTAINS),
    ],
  },
  {
    id: "g12-trees-03-bst-insert",
    title: { en: "Plant a New Branch", th: "ปลูกกิ่งใหม่" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Inserting into a BST", th: "การแทรกค่าลงใน BST" },
      points: [
        { en: "Walk down exactly as if you were searching. Where you fall off the tree (None) is where the new node goes.", th: "เดินลงไปเหมือนกำลังค้นหา ตรงที่หลุดออกจากต้นไม้ (None) คือที่ของโหนดใหม่" },
        { en: "Recursive pattern: node.left = insert(node.left, value). This links the new node into its parent.", th: "รูปแบบเรียกตัวเอง: node.left = insert(node.left, value) เพื่อเชื่อมโหนดใหม่เข้ากับพ่อแม่" },
        { en: "Always return node, so the caller keeps the same root.", th: "คืนค่า node เสมอ ผู้เรียกจะได้รากเดิม" },
        { en: "The shape depends on the order of inserts. Sorted input makes a tall, list-like tree: O(n) search.", th: "รูปร่างขึ้นกับลำดับการแทรก ถ้าป้อนข้อมูลที่เรียงแล้ว จะได้ต้นไม้สูงเหมือนลิสต์ ค้นหาแบบ O(n)" },
      ],
      example: "def add_one(node):\n    if node is None:\n        return\n    node.value += 1\n    add_one(node.left)\n    add_one(node.right)",
    },
    task: {
      en: "Write insert(node, value). Put value in the right place in the BST and return the root. Ignore a value that is already in the tree.\ninsert(None, 5) returns a new Node(5).",
      th: "เขียน insert(node, value) ให้วาง value ในตำแหน่งที่ถูกต้องของ BST แล้วคืนราก ถ้าค่านั้นมีอยู่แล้วให้ข้ามไป\ninsert(None, 5) คืน Node(5) ตัวใหม่",
    },
    setup:
      NODE +
      PRE_HELPER +
      "\ndef _build(values):\n    r = None\n    for v in values:\n        r = insert(r, v)\n    return r\n",
    starter: "# Node is made for you\ndef insert(node, value):\n    return Node(value)\n",
    tests: [
      { kind: "call", call: "insert(None, 5).value", expect: "5" },
      { kind: "call", call: `_pre(_build(${ORCHARD}))`, expect: "[8, 3, 1, 6, 4, 7, 10, 14, 13]" },
      { kind: "call", call: "_pre(_build([5, 2, 8, 5, 2]))", expect: "[5, 2, 8]" },
      { kind: "call", call: "_pre(_build([1, 2, 3, 4]))", expect: "[1, 2, 3, 4]", hidden: true },
      { kind: "call", call: "_pre(_build([50, 30, 70, 20, 40, 60, 80, 35]))", expect: "[50, 30, 20, 40, 35, 70, 60, 80]", hidden: true },
      {
        kind: "assert",
        label: { en: "Returns the same root object", th: "คืนออบเจกต์รากตัวเดิม" },
        code: "r = Node(10)\nassert insert(r, 5) is r, \"insert should return the root it was given\"\nassert r.left is not None and r.left.value == 5, \"5 should be the left child of 10\"",
        hidden: true,
      },
    ],
    mustUse: [{ key: "FunctionDef", label: { en: "def insert", th: "def insert" } }],
    optimalLines: 8,
    reference: INSERT,
    wrongs: [
      "def insert(node, value):\n    if node is None:\n        return Node(value)\n    if value < node.value:\n        node.left = insert(node.left, value)\n    elif value > node.value:\n        node.right = insert(node.right, value)\n",
      "def insert(node, value):\n    if node is None:\n        return Node(value)\n    if value < node.value:\n        insert(node.left, value)\n    elif value > node.value:\n        insert(node.right, value)\n    return node\n",
      "def insert(node, value):\n    if node is None:\n        return Node(value)\n    if value < node.value:\n        node.left = insert(node.left, value)\n    else:\n        node.right = insert(node.right, value)\n    return node\n",
    ],
    intro: {
      en: "New fruit trees arrive at the orchard! Plant each one in the right place in the BST.",
      th: "ต้นผลไม้ใหม่มาถึงสวนแล้ว! ปลูกแต่ละต้นให้ถูกที่ใน BST กัน",
    },
    win: { en: "Planted! Search down, attach at the gap, and return the root.", th: "ปลูกเสร็จ! ค้นลงไป ต่อเข้าที่ช่องว่าง แล้วคืนราก" },
    lesson: {
      en: "Insert follows the search path. Writing node.left = insert(node.left, value) is what joins the new node to the tree.",
      th: "การแทรกเดินตามเส้นทางค้นหา และการเขียน node.left = insert(node.left, value) คือสิ่งที่เชื่อมโหนดใหม่เข้ากับต้นไม้",
    },
    hints: [
      { en: "If node is None, return Node(value). That is where the new value lives.", th: "ถ้า node is None ให้ return Node(value) ตรงนั้นคือบ้านของค่าใหม่" },
      { en: "Smaller: node.left = insert(node.left, value). Bigger: the same on the right. Equal: do nothing. Then return node.", th: "น้อยกว่า: node.left = insert(node.left, value) มากกว่า: ทำแบบเดียวกันทางขวา เท่ากัน: ไม่ทำอะไร แล้ว return node" },
      answer(INSERT),
    ],
  },
  {
    id: "g12-trees-04-traversals",
    title: { en: "Three Ways Round the Tree", th: "เดินรอบต้นไม้สามแบบ" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Depth-first traversals: pre, in and post-order", th: "การท่องแบบลึกก่อน: พรีออร์เดอร์ อินออร์เดอร์ โพสต์ออร์เดอร์" },
      points: [
        { en: "Pre-order: node, then left, then right. Good for copying a tree.", th: "พรีออร์เดอร์: โหนด แล้วซ้าย แล้วขวา เหมาะกับการคัดลอกต้นไม้" },
        { en: "In-order: left, node, right. On a BST this gives the values in sorted order.", th: "อินออร์เดอร์: ซ้าย โหนด ขวา ใน BST จะได้ค่าเรียงจากน้อยไปมาก" },
        { en: "Post-order: left, right, node. On an expression tree this gives Reverse Polish Notation.", th: "โพสต์ออร์เดอร์: ซ้าย ขวา โหนด ในต้นไม้นิพจน์จะได้สัญกรณ์โปแลนด์ย้อนกลับ (RPN)" },
        { en: "Each is three lines: None gives [], otherwise join three lists in the right order.", th: "แต่ละแบบเขียนสามบรรทัด: None ได้ [] ไม่เช่นนั้นต่อสามลิสต์ตามลำดับที่ถูกต้อง" },
      ],
      example: "def leaves(node):\n    if node is None:\n        return []\n    if node.left is None and node.right is None:\n        return [node.value]\n    return leaves(node.left) + leaves(node.right)\n\nprint(leaves(root))  # [1, 4, 7, 13]",
    },
    task: {
      en: "Write preorder(node), inorder(node) and postorder(node). Each returns a list of values.\nexpr is the expression tree for (3 + 4) * (10 - 2). postorder(expr) is its RPN: [3, 4, '+', 10, 2, '-', '*'].",
      th: "เขียน preorder(node), inorder(node) และ postorder(node) ให้แต่ละฟังก์ชันคืนลิสต์ของค่า\nexpr คือต้นไม้นิพจน์ของ (3 + 4) * (10 - 2) และ postorder(expr) คือ RPN ของมัน: [3, 4, '+', 10, 2, '-', '*']",
    },
    setup: NODE + ROOT + 'expr = Node("*", Node("+", Node(3), Node(4)), Node("-", Node(10), Node(2)))\n',
    starter: "# Node, root and expr are made for you\ndef preorder(node):\n    return []\n\ndef inorder(node):\n    return []\n\ndef postorder(node):\n    return []\n",
    tests: [
      { kind: "call", call: "postorder(expr)", expect: "[3, 4, '+', 10, 2, '-', '*']" },
      { kind: "call", call: "inorder(root)", expect: "[1, 3, 4, 6, 7, 8, 10, 13, 14]" },
      { kind: "call", call: "preorder(root)", expect: "[8, 3, 1, 6, 4, 7, 10, 14, 13]" },
      { kind: "call", call: "postorder(root)", expect: "[1, 4, 7, 6, 3, 13, 14, 10, 8]", hidden: true },
      { kind: "call", call: "preorder(expr)", expect: "['*', '+', 3, 4, '-', 10, 2]", hidden: true },
      { kind: "call", call: "inorder(expr)", expect: "[3, '+', 4, '*', 10, '-', 2]", hidden: true },
      { kind: "call", call: "[preorder(None), inorder(None), postorder(None)]", expect: "[[], [], []]", hidden: true },
    ],
    mustUse: [{ key: "Recursion", label: { en: "recursion", th: "การเรียกตัวเอง" } }],
    mustNotUse: [{ key: "call:sorted", label: { en: "sorted()", th: "sorted()" } }],
    optimalLines: 12,
    reference: TRAVERSALS,
    wrongs: [
      TRAVERSALS.replace("return postorder(node.left) + postorder(node.right) + [node.value]", "return postorder(node.right) + postorder(node.left) + [node.value]"),
      TRAVERSALS.replace("return inorder(node.left) + [node.value] + inorder(node.right)", "return [node.value] + inorder(node.left) + inorder(node.right)"),
      TRAVERSALS.replace("return [node.value] + preorder(node.left) + preorder(node.right)", "return [node.value] + preorder(node.right) + preorder(node.left)"),
    ],
    intro: {
      en: "The orchard guide can walk the tree in three different orders. Each one is useful for a different job!",
      th: "ไกด์ของสวนเดินรอบต้นไม้ได้สามลำดับ และแต่ละแบบมีประโยชน์ต่างกัน!",
    },
    win: { en: "Three traversals! In-order sorts a BST, and post-order turns an expression into RPN.", th: "ท่องได้ครบสามแบบ! อินออร์เดอร์เรียง BST ส่วนโพสต์ออร์เดอร์แปลงนิพจน์เป็น RPN" },
    lesson: {
      en: "The three depth-first traversals differ only in WHEN you visit the node: before, between or after its subtrees.",
      th: "การท่องแบบลึกก่อนทั้งสามต่างกันแค่ว่าจะเยี่ยมโหนด เมื่อไหร่: ก่อน ระหว่าง หรือหลังต้นไม้ย่อย",
    },
    hints: [
      { en: "Each function: if node is None, return []. Otherwise return three lists joined with +.", th: "ทุกฟังก์ชัน: ถ้า node is None ให้ return [] ไม่เช่นนั้นคืนสามลิสต์ที่ต่อกันด้วย +" },
      { en: "Pre: [node.value] first. In: [node.value] in the middle. Post: [node.value] last. Left always before right.", th: "พรี: [node.value] ก่อน  อิน: [node.value] ตรงกลาง  โพสต์: [node.value] ท้ายสุด และซ้ายมาก่อนขวาเสมอ" },
      answer(TRAVERSALS),
    ],
  },
  {
    id: "g12-trees-05-bst-delete",
    title: { en: "Prune the Orchard", th: "ตัดแต่งสวน" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Deleting from a BST: three cases", th: "การลบจาก BST: สามกรณี" },
      points: [
        { en: "First search for the value, recursing left or right and reattaching: node.left = delete(node.left, value).", th: "เริ่มจากค้นหาค่า โดยเรียกตัวเองไปซ้ายหรือขวาและเชื่อมกลับ: node.left = delete(node.left, value)" },
        { en: "A leaf, or a node with one child: return the other child (it may be None). That child takes its place.", th: "ใบ หรือโหนดที่มีลูกข้างเดียว: คืนลูกอีกข้าง (อาจเป็น None) ลูกนั้นจะขึ้นมาแทนที่" },
        { en: "Two children: copy in the in-order successor, the smallest value in the right subtree.", th: "มีลูกสองข้าง: คัดลอกค่าตัวถัดไปแบบอินออร์เดอร์ ซึ่งคือค่าน้อยสุดในต้นไม้ย่อยขวา มาใส่แทน" },
        { en: "Then delete that successor from the right subtree. It has no left child, so that is an easy case.", th: "แล้วลบตัวถัดไปนั้นออกจากต้นไม้ย่อยขวา มันไม่มีลูกซ้าย จึงเป็นกรณีง่าย" },
      ],
      example: "# Smallest value in a subtree: keep going left\ndef smallest(node):\n    while node.left is not None:\n        node = node.left\n    return node.value",
    },
    task: {
      en: "Write delete(node, value). Remove value from the BST and return the new root. If the node has two children, replace it with its in-order successor. If value is not there, change nothing.\n_bst(values) builds a BST for you and _pre(tree) lists it in pre-order.",
      th: "เขียน delete(node, value) ให้ลบ value ออกจาก BST แล้วคืนรากใหม่ ถ้าโหนดมีลูกสองข้าง ให้แทนด้วยตัวถัดไปแบบอินออร์เดอร์ ถ้าไม่มีค่านั้นไม่ต้องเปลี่ยนอะไร\n_bst(values) สร้าง BST ให้ และ _pre(tree) แสดงต้นไม้แบบพรีออร์เดอร์",
    },
    setup: NODE + PRE_HELPER + BST_HELPER,
    starter: "# Node, _bst and _pre are made for you\ndef delete(node, value):\n    return node\n",
    tests: [
      { kind: "call", call: `_pre(delete(_bst(${ORCHARD}), 4))`, expect: "[8, 3, 1, 6, 7, 10, 14, 13]" },
      { kind: "call", call: `_pre(delete(_bst(${ORCHARD}), 14))`, expect: "[8, 3, 1, 6, 4, 7, 10, 13]" },
      { kind: "call", call: `_pre(delete(_bst(${ORCHARD}), 3))`, expect: "[8, 4, 1, 6, 7, 10, 14, 13]" },
      { kind: "call", call: `_pre(delete(_bst(${ORCHARD}), 8))`, expect: "[10, 3, 1, 6, 4, 7, 14, 13]", hidden: true },
      { kind: "call", call: `_pre(delete(_bst(${ORCHARD}), 99))`, expect: "[8, 3, 1, 6, 4, 7, 10, 14, 13]", hidden: true },
      { kind: "call", call: "delete(_bst([5]), 5)", expect: "None", hidden: true },
      { kind: "call", call: "_pre(delete(_bst([5, 3, 2]), 5))", expect: "[3, 2]", hidden: true },
      { kind: "call", call: "_pre(delete(_bst([50, 30, 70, 60, 80, 65]), 50))", expect: "[60, 30, 70, 65, 80]", hidden: true },
    ],
    mustUse: [{ key: "Recursion", label: { en: "recursion", th: "การเรียกตัวเอง" } }],
    optimalLines: 18,
    reference: DELETE,
    wrongs: [
      // in-order PREDECESSOR instead of successor
      DELETE.replace(
        "        succ = node.right\n        while succ.left is not None:\n            succ = succ.left\n        node.value = succ.value\n        node.right = delete(node.right, succ.value)",
        "        pred = node.left\n        while pred.right is not None:\n            pred = pred.right\n        node.value = pred.value\n        node.left = delete(node.left, pred.value)",
      ),
      // forgets to reattach the subtrees while searching
      DELETE.replace("        node.left = delete(node.left, value)", "        delete(node.left, value)").replace(
        "        node.right = delete(node.right, value)",
        "        delete(node.right, value)",
      ),
      // copies the successor but never removes it
      DELETE.replace("        node.right = delete(node.right, succ.value)\n", ""),
    ],
    intro: {
      en: "Some branches must be pruned, but the orchard must stay a proper BST. This is the Tree Terrace boss!",
      th: "ต้องตัดบางกิ่งออก แต่สวนต้องยังเป็น BST ที่ถูกต้อง นี่คือบอสของระเบียงต้นไม้!",
    },
    win: { en: "Pruned perfectly! Leaf, one child, two children: all three cases handled.", th: "ตัดแต่งได้สมบูรณ์! ใบ ลูกข้างเดียว ลูกสองข้าง จัดการครบทั้งสามกรณี" },
    lesson: {
      en: "BST delete keeps the ordering: a node with two children borrows the smallest value from its right subtree.",
      th: "การลบใน BST ต้องรักษาลำดับไว้: โหนดที่มีลูกสองข้างจะยืมค่าที่น้อยสุดจากต้นไม้ย่อยขวามาใช้",
    },
    hints: [
      { en: "Search like insert: if value < node.value, node.left = delete(node.left, value); the same on the right. Always return node at the end.", th: "ค้นแบบเดียวกับ insert: ถ้า value < node.value ให้ node.left = delete(node.left, value) ทางขวาก็เช่นกัน และ return node เสมอตอนท้าย" },
      { en: "Found it: no left child → return node.right. No right child → return node.left. Both → find the smallest in node.right, copy it in, delete it from node.right.", th: "เจอแล้ว: ไม่มีลูกซ้าย → return node.right  ไม่มีลูกขวา → return node.left  มีทั้งสอง → หาค่าน้อยสุดใน node.right คัดลอกมาใส่ แล้วลบออกจาก node.right" },
      answer(DELETE),
    ],
  },
];
