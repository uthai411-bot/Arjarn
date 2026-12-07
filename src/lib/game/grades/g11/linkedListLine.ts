// Grade 11 · Island 4 · Linked List Line: nodes joined by references — prepend, length,
// append, find, insert after, delete and an in-place reverse (GCSE → AS Computer Science).
// Python lists are banned in the learner's code where they would dodge the point; the
// `_to_list` helper in setup is only for the tests.
import type { CodeLevelData } from "../../codeLevels";

/** Node class plus a test-only helper that walks the chain (and catches loops). */
const NODE_SETUP = `class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

def _to_list(ll):
    out = []
    node = ll.head
    while node is not None:
        out.append(node.data)
        node = node.next
        if len(out) > 1000:
            raise AssertionError("the chain loops forever: check your next links")
    return out
`;

const NO_LISTS = [
  { key: "List", label: { en: "no Python lists: use nodes", th: "ห้ามใช้ลิสต์ของไพทอน ให้ใช้โหนด" } },
  { key: "ListComp", label: { en: "no list comprehensions", th: "ห้ามใช้ list comprehension" } },
  { key: "call:list", label: { en: "no list()", th: "ห้ามใช้ list()" } },
];

const PREPEND_LENGTH = `class LinkedList:
    def __init__(self):
        self.head = None

    def prepend(self, data):
        node = Node(data)
        node.next = self.head
        self.head = node

    def length(self):
        count = 0
        node = self.head
        while node is not None:
            count += 1
            node = node.next
        return count
`;

const APPEND_METHOD = `
    def append(self, data):
        new = Node(data)
        if self.head is None:
            self.head = new
            return
        node = self.head
        while node.next is not None:
            node = node.next
        node.next = new
`;

const APPEND_REF = PREPEND_LENGTH + APPEND_METHOD;

const FIND_START = `class LinkedList:
    def __init__(self):
        self.head = None
${APPEND_METHOD}`;

const FIND_METHODS = `
    def find(self, target):
        index = 0
        node = self.head
        while node is not None:
            if node.data == target:
                return index
            index += 1
            node = node.next
        return -1

    def insert_after(self, target, data):
        node = self.head
        while node is not None:
            if node.data == target:
                new = Node(data)
                new.next = node.next
                node.next = new
                return True
            node = node.next
        return False
`;

const FIND_REF = FIND_START + FIND_METHODS;

const DELETE_START = `class LinkedList:
    def __init__(self):
        self.head = None
        self.size = 0

    def append(self, data):
        new = Node(data)
        self.size += 1
        if self.head is None:
            self.head = new
            return
        node = self.head
        while node.next is not None:
            node = node.next
        node.next = new
`;

const DELETE_METHOD = `
    def delete(self, target):
        if self.head is None:
            return False
        if self.head.data == target:
            self.head = self.head.next
            self.size -= 1
            return True
        prev = self.head
        while prev.next is not None:
            if prev.next.data == target:
                prev.next = prev.next.next
                self.size -= 1
                return True
            prev = prev.next
        return False
`;

const DELETE_REF = DELETE_START + DELETE_METHOD;

const REVERSE_REF = `class LinkedList:
    def __init__(self):
        self.head = None

    def append(self, data):
        new = Node(data)
        if self.head is None:
            self.head = new
            return
        node = self.head
        while node.next is not None:
            node = node.next
        node.next = new

    def length(self):
        count = 0
        node = self.head
        while node is not None:
            count += 1
            node = node.next
        return count

    def __str__(self):
        if self.head is None:
            return "empty"
        text = str(self.head.data)
        node = self.head.next
        while node is not None:
            text += " -> " + str(node.data)
            node = node.next
        return text

    def reverse(self):
        prev = None
        node = self.head
        while node is not None:
            nxt = node.next
            node.next = prev
            prev = node
            node = nxt
        self.head = prev
`;

export const LINKED_LIST_LINE: CodeLevelData[] = [
  {
    id: "g11-linked-01-prepend",
    title: { en: "Carriage Coupler", th: "ข้อต่อตู้รถไฟ" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "A linked list is a chain of nodes", th: "ลิงก์ลิสต์คือโซ่ของโหนด" },
      points: [
        { en: "Each Node holds data and next: a reference to the next node, or None at the end.", th: "แต่ละ Node เก็บ data และ next ซึ่งชี้ไปโหนดถัดไป หรือเป็น None ที่ปลายสาย" },
        { en: "The list only remembers head, the first node. Everything else is reached by following next.", th: "ลิสต์จำแค่ head คือโหนดแรก ที่เหลือต้องเดินตาม next ไปเรื่อยๆ" },
        { en: "To prepend, point the new node at the old head, then make it the new head.", th: "จะเพิ่มด้านหน้า ให้โหนดใหม่ชี้ไป head เดิม แล้วตั้งมันเป็น head ใหม่" },
        { en: "To walk the chain: node = self.head, then node = node.next until node is None.", th: "เดินไปตามโซ่: node = self.head แล้ว node = node.next จนกว่า node จะเป็น None" },
      ],
      example: 'a = Node("Mo Chit")\nb = Node("Saphan Khwai")\na.next = b\nprint(a.next.data)\nprint(b.next)',
    },
    task: {
      en: "A Node class is ready for you (data and next).\nWrite a LinkedList class. self.head starts as None.\nprepend(data) adds a new node at the front.\nlength() walks the chain and returns how many nodes there are.\nUse nodes, not a Python list.",
      th: "มีคลาส Node ให้แล้ว (data และ next)\nเขียนคลาส LinkedList โดย self.head เริ่มเป็น None\nprepend(data) เพิ่มโหนดใหม่ไว้ด้านหน้า\nlength() เดินตามโซ่แล้วคืนจำนวนโหนด\nใช้โหนด ห้ามใช้ลิสต์ของไพทอน",
    },
    setup: NODE_SETUP,
    starter: "# A Node class is ready for you\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n\n    # Write prepend and length\n",
    tests: [
      {
        kind: "assert",
        label: { en: "A new list is empty", th: "ลิสต์ใหม่ว่างเปล่า" },
        code: 'll = LinkedList()\nassert ll.head is None, "head should start as None"\nassert ll.length() == 0, f"length() of an empty list is {ll.length()}, expected 0"',
      },
      {
        kind: "assert",
        label: { en: "prepend adds each carriage to the front", th: "prepend เพิ่มตู้ไว้ด้านหน้าทุกครั้ง" },
        code: 'll = LinkedList()\nfor c in ["A", "B", "C"]:\n    ll.prepend(c)\nassert _to_list(ll) == ["C", "B", "A"], f"chain is {_to_list(ll)}, expected [\'C\', \'B\', \'A\']"\nassert ll.length() == 3, f"length() is {ll.length()}, expected 3"',
      },
      {
        kind: "assert",
        label: { en: "The head is a real Node linked to the next", th: "head เป็น Node จริงที่เชื่อมต่อกัน" },
        hidden: true,
        code: 'll = LinkedList()\nll.prepend(1)\nll.prepend(2)\nassert isinstance(ll.head, Node), "head should be a Node"\nassert ll.head.data == 2 and ll.head.next.data == 1, "head should be 2, linked to 1"\nassert ll.head.next.next is None, "the last node\'s next should be None"',
      },
      {
        kind: "assert",
        label: { en: "length counts a long train", th: "length นับรถไฟขบวนยาวได้" },
        hidden: true,
        code: 'll = LinkedList()\nfor n in range(50):\n    ll.prepend(n)\nassert ll.length() == 50, f"length() is {ll.length()}, expected 50"\nassert _to_list(ll)[0] == 49, "the last prepended item should be at the front"',
      },
    ],
    mustUse: [{ key: "While", label: { en: "a while loop to walk the chain", th: "ใช้ while เดินตามโซ่" } }],
    mustNotUse: NO_LISTS,
    optimalLines: 14,
    reference: PREPEND_LENGTH,
    wrongs: [
      PREPEND_LENGTH.replace("        node = Node(data)\n        node.next = self.head\n        self.head = node", "        self.head = Node(data)"),
      PREPEND_LENGTH.replace("count = 0", "count = 1"),
      PREPEND_LENGTH.replace("while node is not None:\n            count += 1", "while node.next is not None:\n            count += 1"),
    ],
    intro: {
      en: "Welcome to Linked List Line! Trains are chains of carriages. Each one is coupled to the next.",
      th: "ยินดีต้อนรับสู่สายลิงก์ลิสต์! รถไฟคือโซ่ของตู้ แต่ละตู้ต่อกับตู้ถัดไป",
    },
    win: { en: "Coupled! Your first linked list is on the tracks.", th: "ต่อตู้สำเร็จ! ลิงก์ลิสต์แรกของเราวิ่งบนรางแล้ว" },
    lesson: {
      en: "A linked list stores a head and lets each node point to the next. Prepend is quick, but counting means walking the whole chain.",
      th: "ลิงก์ลิสต์เก็บ head และให้แต่ละโหนดชี้ไปโหนดถัดไป การเพิ่มด้านหน้าทำได้เร็ว แต่การนับต้องเดินทั้งสาย",
    },
    hints: [
      { en: "prepend needs three steps: make the node, link it to the old head, move head to it.", th: "prepend มี 3 ขั้น: สร้างโหนด ชี้ไป head เดิม แล้วย้าย head มาที่โหนดใหม่" },
      { en: "length: count = 0, node = self.head, then while node is not None: count += 1 and node = node.next.", th: "length: count = 0, node = self.head แล้ว while node is not None: count += 1 และ node = node.next" },
      { en: PREPEND_LENGTH, th: PREPEND_LENGTH },
    ],
  },
  {
    id: "g11-linked-02-append",
    title: { en: "Last Carriage", th: "ตู้ท้ายขบวน" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Appending means walking to the end", th: "การต่อท้ายคือเดินไปจนสุดสาย" },
      points: [
        { en: "The last node is the one whose next is None.", th: "โหนดสุดท้ายคือโหนดที่ next เป็น None" },
        { en: "Stop on the last node, not after it: while node.next is not None.", th: "หยุดที่โหนดสุดท้าย ไม่ใช่เลยไป: while node.next is not None" },
        { en: "An empty list has no last node. Then the new node simply becomes the head.", th: "ลิสต์ว่างไม่มีโหนดสุดท้าย โหนดใหม่จึงเป็น head เลย" },
      ],
      example: 'node = first\nwhile node.next is not None:\n    node = node.next\nprint("Last stop:", node.data)',
    },
    task: {
      en: "prepend and length are done. Add append(data), which adds a new node at the back.\nIt must work on an empty list too.\nUse nodes, not a Python list.",
      th: "prepend และ length เสร็จแล้ว เพิ่ม append(data) ที่เพิ่มโหนดใหม่ไว้ท้ายสาย\nต้องใช้ได้กับลิสต์ว่างด้วย\nใช้โหนด ห้ามใช้ลิสต์ของไพทอน",
    },
    setup: NODE_SETUP,
    starter: PREPEND_LENGTH + "\n    # Write append(self, data)\n",
    tests: [
      {
        kind: "assert",
        label: { en: "append keeps the order", th: "append เรียงตามลำดับ" },
        code: 'll = LinkedList()\nfor c in ["engine", "car 1", "car 2"]:\n    ll.append(c)\nassert _to_list(ll) == ["engine", "car 1", "car 2"], f"chain is {_to_list(ll)}"',
      },
      {
        kind: "assert",
        label: { en: "append on an empty list sets the head", th: "append ลิสต์ว่างตั้ง head" },
        code: 'll = LinkedList()\nll.append("solo")\nassert ll.head is not None and ll.head.data == "solo", "the first append should become the head"\nassert ll.length() == 1, f"length() is {ll.length()}, expected 1"',
      },
      {
        kind: "assert",
        label: { en: "prepend and append work together", th: "prepend และ append ใช้ร่วมกันได้" },
        hidden: true,
        code: 'll = LinkedList()\nll.append(2)\nll.prepend(1)\nll.append(3)\nll.prepend(0)\nassert _to_list(ll) == [0, 1, 2, 3], f"chain is {_to_list(ll)}, expected [0, 1, 2, 3]"\nassert ll.length() == 4, f"length() is {ll.length()}, expected 4"',
      },
      {
        kind: "assert",
        label: { en: "The new last node ends the chain", th: "โหนดท้ายใหม่ปิดปลายสาย" },
        hidden: true,
        code: 'll = LinkedList()\nfor n in range(10):\n    ll.append(n)\nnode = ll.head\nwhile node.next is not None:\n    node = node.next\nassert node.data == 9, f"the last node holds {node.data}, expected 9"\nassert ll.length() == 10, f"length() is {ll.length()}, expected 10"',
      },
    ],
    mustNotUse: NO_LISTS,
    optimalLines: 23,
    reference: APPEND_REF,
    wrongs: [
      APPEND_REF.replace("        if self.head is None:\n            self.head = new\n            return\n        node = self.head", "        node = self.head"),
      APPEND_REF.replace(
        "        node = self.head\n        while node.next is not None:\n            node = node.next\n        node.next = new\n",
        "        node = self.head\n        while node is not None:\n            node = node.next\n        node = new\n",
      ),
      APPEND_REF.replace(APPEND_METHOD, "\n    def append(self, data):\n        new = Node(data)\n        new.next = self.head\n        self.head = new\n"),
    ],
    intro: {
      en: "More passengers! Couple new carriages to the back of the train.",
      th: "ผู้โดยสารเยอะขึ้น! ต่อตู้ใหม่ไว้ท้ายขบวน",
    },
    win: { en: "The train grows from the back. All aboard!", th: "ขบวนยาวขึ้นจากท้าย ขึ้นรถได้เลย!" },
    lesson: {
      en: "Append walks to the node whose next is None and links the new node there. An empty list is a special case.",
      th: "append เดินไปหาโหนดที่ next เป็น None แล้วต่อโหนดใหม่ตรงนั้น ลิสต์ว่างเป็นกรณีพิเศษ",
    },
    hints: [
      { en: "First handle the empty list: if self.head is None, the new node becomes the head.", th: "จัดการลิสต์ว่างก่อน: ถ้า self.head is None โหนดใหม่เป็น head" },
      { en: "Otherwise walk with while node.next is not None, then set node.next = new.", th: "ไม่งั้นเดินด้วย while node.next is not None แล้วตั้ง node.next = new" },
      { en: APPEND_REF, th: APPEND_REF },
    ],
  },
  {
    id: "g11-linked-03-insert",
    title: { en: "New BTS Station", th: "สถานีบีทีเอสใหม่" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Finding and inserting in the middle", th: "การค้นหาและแทรกตรงกลาง" },
      points: [
        { en: "A linked list has no [index]. To find something, walk and count as you go.", th: "ลิงก์ลิสต์ไม่มี [index] จะหาอะไรต้องเดินไปและนับไปด้วย" },
        { en: "To insert after a node: point the new node at node.next first, then point node at the new node.", th: "จะแทรกหลังโหนด: ให้โหนดใหม่ชี้ไป node.next ก่อน แล้วให้ node ชี้มาที่โหนดใหม่" },
        { en: "Do it in the wrong order and the rest of the chain is lost.", th: "ถ้าสลับลำดับ ส่วนที่เหลือของโซ่จะหายไป" },
        { en: "No other node moves. That is why inserting is cheap once you are there.", th: "โหนดอื่นไม่ต้องขยับเลย การแทรกจึงถูกมากเมื่อเดินไปถึงแล้ว" },
      ],
      example: 'node = ll.head\nsteps = 0\nwhile node is not None and node.data != "Siam":\n    steps += 1\n    node = node.next\nprint(steps)',
    },
    task: {
      en: "append is done. Add two methods.\nfind(target) returns the position (0 = head) of the first node with that data, or -1.\ninsert_after(target, data) adds a new node right after the first node holding target and returns True. If target is not there, it returns False and changes nothing.",
      th: "append เสร็จแล้ว เพิ่ม 2 เมธอด\nfind(target) คืนตำแหน่ง (0 = head) ของโหนดแรกที่มีข้อมูลนั้น หรือ -1\ninsert_after(target, data) เพิ่มโหนดใหม่ต่อจากโหนดแรกที่มี target แล้วคืน True ถ้าไม่มี target ให้คืน False และไม่เปลี่ยนอะไร",
    },
    setup: NODE_SETUP,
    starter: FIND_START + "\n    # Write find(self, target) and insert_after(self, target, data)\n",
    tests: [
      {
        kind: "assert",
        label: { en: "find gives the position of a station", th: "find บอกตำแหน่งสถานี" },
        code: 'll = LinkedList()\nfor s in ["Mo Chit", "Ari", "Siam", "Asok"]:\n    ll.append(s)\nassert ll.find("Mo Chit") == 0, f"find(\'Mo Chit\') gave {ll.find(\'Mo Chit\')}, expected 0"\nassert ll.find("Siam") == 2, f"find(\'Siam\') gave {ll.find(\'Siam\')}, expected 2"',
      },
      {
        kind: "assert",
        label: { en: "insert_after adds a station in the middle", th: "insert_after เพิ่มสถานีตรงกลาง" },
        code: 'll = LinkedList()\nfor s in ["Siam", "Chit Lom", "Asok"]:\n    ll.append(s)\nassert ll.insert_after("Siam", "Ratchadamri") == True, "insert_after should return True"\nassert _to_list(ll) == ["Siam", "Ratchadamri", "Chit Lom", "Asok"], f"chain is {_to_list(ll)}"',
      },
      {
        kind: "assert",
        label: { en: "Missing items give -1", th: "หาไม่เจอคืน -1" },
        hidden: true,
        code: 'll = LinkedList()\nassert ll.find("x") == -1, "find on an empty list should give -1"\nfor s in ["a", "b", "a"]:\n    ll.append(s)\nassert ll.find("z") == -1, f"find(\'z\') gave {ll.find(\'z\')!r}, expected -1"\nassert ll.find("a") == 0, "find should give the FIRST match"\nassert ll.find("b") == 1, f"find(\'b\') gave {ll.find(\'b\')}, expected 1"',
      },
      {
        kind: "assert",
        label: { en: "Insert after the last node, or nowhere", th: "แทรกหลังโหนดสุดท้าย หรือไม่แทรกเลย" },
        hidden: true,
        code: 'll = LinkedList()\nassert ll.insert_after("x", 1) == False, "insert_after on an empty list should return False"\nll.append(1)\nll.append(2)\nassert ll.insert_after(2, 3) == True, "inserting after the last node should work"\nassert _to_list(ll) == [1, 2, 3], f"chain is {_to_list(ll)}, expected [1, 2, 3]"\nassert ll.insert_after(9, 4) == False, "insert_after a missing item should return False"\nassert _to_list(ll) == [1, 2, 3], "a failed insert must not change the chain"',
      },
    ],
    mustNotUse: NO_LISTS,
    optimalLines: 31,
    reference: FIND_REF,
    wrongs: [
      FIND_REF.replace("                new.next = node.next\n", ""),
      FIND_REF.replace("        index = 0\n", "        index = 1\n"),
      FIND_REF.replace("            node = node.next\n        return -1", "            node = node.next\n        return None"),
    ],
    intro: {
      en: "A new BTS station has opened! Find the right stop and slot the new station in after it.",
      th: "บีทีเอสเปิดสถานีใหม่! หาสถานีที่ถูกต้องแล้วแทรกสถานีใหม่ต่อจากนั้น",
    },
    win: { en: "Station added, and not one passenger was lost!", th: "เพิ่มสถานีแล้ว และไม่มีผู้โดยสารหายสักคน!" },
    lesson: {
      en: "Finding is a walk through the chain. Inserting only changes two links, but the order matters: link the new node first.",
      th: "การค้นหาคือเดินไปตามโซ่ การแทรกเปลี่ยนแค่ 2 ลิงก์ แต่ลำดับสำคัญ: ต่อโหนดใหม่ก่อน",
    },
    hints: [
      { en: "find: keep an index counter, add 1 each step, return it when node.data == target. After the loop, return -1.", th: "find: มีตัวนับ index บวก 1 ทุกก้าว คืนค่าเมื่อ node.data == target และหลังลูปคืน -1" },
      { en: "insert_after: when you find target, new.next = node.next, then node.next = new, then return True.", th: "insert_after: เจอ target แล้วทำ new.next = node.next ตามด้วย node.next = new แล้วคืน True" },
      { en: FIND_REF, th: FIND_REF },
    ],
  },
  {
    id: "g11-linked-04-delete",
    title: { en: "Cancelled Stop", th: "ยกเลิกจุดส่ง" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Deleting means linking around a node", th: "การลบคือข้ามโหนดนั้นไป" },
      points: [
        { en: "To remove a node, make the node before it point to the node after it.", th: "จะลบโหนด ให้โหนดก่อนหน้าชี้ข้ามไปโหนดถัดไป" },
        { en: "So walk with prev, and look ahead at prev.next.", th: "จึงต้องเดินด้วย prev และมองล่วงหน้าที่ prev.next" },
        { en: "The head has no node before it. Deleting it means head = head.next.", th: "head ไม่มีโหนดก่อนหน้า การลบมันคือ head = head.next" },
        { en: "Keep extra data in step: if you track size, take 1 off.", th: "ข้อมูลเสริมต้องตรงกันเสมอ ถ้าเก็บ size ไว้ ต้องลบ 1 ด้วย" },
      ],
      example: "# skip over b: a -> b -> c becomes a -> c\na.next = a.next.next",
    },
    task: {
      en: "The rider's route keeps self.size up to date, and append is done.\nWrite delete(target). It removes the first stop holding target, takes 1 off self.size and returns True.\nIf target is not there, it returns False and changes nothing.\nIt must work for the head, the middle, the last stop and an empty route.",
      th: "เส้นทางของไรเดอร์เก็บ self.size ไว้ตลอด และ append เสร็จแล้ว\nเขียน delete(target) ลบจุดส่งแรกที่มี target ลด self.size ลง 1 แล้วคืน True\nถ้าไม่มี target ให้คืน False และไม่เปลี่ยนอะไร\nต้องใช้ได้กับ head ตรงกลาง จุดสุดท้าย และเส้นทางว่าง",
    },
    setup: NODE_SETUP,
    starter: DELETE_START + "\n    # Write delete(self, target)\n",
    tests: [
      {
        kind: "assert",
        label: { en: "Delete a stop in the middle", th: "ลบจุดส่งตรงกลาง" },
        code: 'll = LinkedList()\nfor s in ["Sukhumvit", "Silom", "Sathorn"]:\n    ll.append(s)\nassert ll.delete("Silom") == True, "delete should return True"\nassert _to_list(ll) == ["Sukhumvit", "Sathorn"], f"route is {_to_list(ll)}"\nassert ll.size == 2, f"size is {ll.size}, expected 2"',
      },
      {
        kind: "assert",
        label: { en: "Delete the first stop (the head)", th: "ลบจุดส่งแรก (head)" },
        code: 'll = LinkedList()\nfor s in ["A", "B", "C"]:\n    ll.append(s)\nassert ll.delete("A") == True, "deleting the head should return True"\nassert _to_list(ll) == ["B", "C"], f"route is {_to_list(ll)}, expected [\'B\', \'C\']"\nassert ll.size == 2, f"size is {ll.size}, expected 2"',
      },
      {
        kind: "assert",
        label: { en: "Last stop, missing stop and empty route", th: "จุดสุดท้าย จุดที่ไม่มี และเส้นทางว่าง" },
        hidden: true,
        code: 'll = LinkedList()\nassert ll.delete("x") == False, "delete on an empty route should return False"\nfor n in [1, 2, 3]:\n    ll.append(n)\nassert ll.delete(3) == True and _to_list(ll) == [1, 2], f"after deleting the last stop, route is {_to_list(ll)}"\nassert ll.delete(9) == False, "deleting a missing stop should return False"\nassert _to_list(ll) == [1, 2] and ll.size == 2, "a failed delete must not change anything"',
      },
      {
        kind: "assert",
        label: { en: "Only the first match goes; the only stop can go", th: "ลบแค่ตัวแรกที่เจอ และลบจุดเดียวที่มีได้" },
        hidden: true,
        code: 'll = LinkedList()\nfor n in [5, 7, 5]:\n    ll.append(n)\nll.delete(5)\nassert _to_list(ll) == [7, 5], f"route is {_to_list(ll)}, expected [7, 5]"\none = LinkedList()\none.append("only")\nassert one.delete("only") == True, "deleting the only stop should work"\nassert one.head is None and one.size == 0, "the route should now be empty"',
      },
    ],
    mustNotUse: NO_LISTS,
    optimalLines: 29,
    reference: DELETE_REF,
    wrongs: [
      DELETE_REF.replace("        if self.head.data == target:\n            self.head = self.head.next\n            self.size -= 1\n            return True\n", ""),
      DELETE_REF.replace("                prev.next = prev.next.next\n                self.size -= 1\n", "                prev.next = prev.next.next\n"),
      DELETE_REF.replace("        if self.head is None:\n            return False\n        if self.head.data", "        if self.head.data"),
    ],
    intro: {
      en: "A customer cancelled! Take their stop off the delivery route without losing the others.",
      th: "ลูกค้ายกเลิกออร์เดอร์! เอาจุดส่งนั้นออกจากเส้นทางโดยไม่ทำจุดอื่นหาย",
    },
    win: { en: "Stop removed, route intact, size correct. Smooth riding!", th: "ลบจุดส่งแล้ว เส้นทางครบ size ถูกต้อง ขับสบาย!" },
    lesson: {
      en: "Delete by linking the previous node past the target. The head is a special case, and extra data like size must stay in step.",
      th: "ลบโดยให้โหนดก่อนหน้าชี้ข้ามเป้าหมาย head เป็นกรณีพิเศษ และข้อมูลเสริมอย่าง size ต้องอัปเดตตามเสมอ",
    },
    hints: [
      { en: "Check three things in order: empty list, target at the head, then the rest.", th: "เช็ก 3 อย่างตามลำดับ: ลิสต์ว่าง target อยู่ที่ head แล้วค่อยส่วนที่เหลือ" },
      { en: "For the rest: prev = self.head, while prev.next is not None: if prev.next.data == target, set prev.next = prev.next.next.", th: "ส่วนที่เหลือ: prev = self.head, while prev.next is not None: ถ้า prev.next.data == target ให้ prev.next = prev.next.next" },
      { en: DELETE_REF, th: DELETE_REF },
    ],
  },
  {
    id: "g11-linked-05-reverse",
    title: { en: "Train Turnaround", th: "กลับหัวขบวนรถไฟ" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Reversing in place with three pointers", th: "กลับลำดับในที่เดิมด้วยพอยน์เตอร์ 3 ตัว" },
      points: [
        { en: "Walk the chain with prev (starts None) and node (starts at head).", th: "เดินตามโซ่ด้วย prev (เริ่มเป็น None) และ node (เริ่มที่ head)" },
        { en: "Save nxt = node.next first, or you lose the rest of the chain.", th: "เก็บ nxt = node.next ไว้ก่อน ไม่งั้นส่วนที่เหลือของโซ่จะหาย" },
        { en: "Flip the link: node.next = prev. Then step forward: prev = node, node = nxt.", th: "กลับลิงก์: node.next = prev แล้วก้าวต่อ: prev = node, node = nxt" },
        { en: "At the end, prev is the new head. No new nodes, O(n) time, O(1) extra memory.", th: "ตอนจบ prev คือ head ใหม่ ไม่สร้างโหนดใหม่ ใช้เวลา O(n) และหน่วยความจำเพิ่ม O(1)" },
      ],
      example: '# swapping two values needs a spare\nspare = a\na = b\nb = spare',
    },
    task: {
      en: "Build the whole LinkedList class.\nappend(data) adds at the back. length() counts the nodes.\nstr(ll) gives \"1 -> 2 -> 3\", or \"empty\" for an empty list (write __str__).\nreverse() turns the train round in place: re-link the same nodes, do not make new ones.\nNo Python lists.",
      th: "สร้างคลาส LinkedList ทั้งคลาส\nappend(data) ต่อท้าย length() นับโหนด\nstr(ll) ได้ \"1 -> 2 -> 3\" หรือ \"empty\" ถ้าลิสต์ว่าง (เขียน __str__)\nreverse() กลับหัวขบวนในที่เดิม: ต่อลิงก์โหนดเดิมใหม่ ห้ามสร้างโหนดใหม่\nห้ามใช้ลิสต์ของไพทอน",
    },
    setup: NODE_SETUP,
    starter:
      "# A Node class is ready for you\nclass LinkedList:\n    def __init__(self):\n        self.head = None\n\n    def append(self, data):\n        pass\n\n    def length(self):\n        pass\n\n    def __str__(self):\n        pass\n\n    def reverse(self):\n        pass\n",
    tests: [
      {
        kind: "assert",
        label: { en: "append, length and str work", th: "append, length และ str ใช้ได้" },
        code: 'll = LinkedList()\nfor n in [1, 2, 3, 4]:\n    ll.append(n)\nassert str(ll) == "1 -> 2 -> 3 -> 4", f"str gave {str(ll)!r}"\nassert ll.length() == 4, f"length() is {ll.length()}, expected 4"',
      },
      {
        kind: "assert",
        label: { en: "reverse turns the train round", th: "reverse กลับหัวขบวน" },
        code: 'll = LinkedList()\nfor c in ["engine", "A", "B", "C"]:\n    ll.append(c)\nll.reverse()\nassert str(ll) == "C -> B -> A -> engine", f"after reverse, str gave {str(ll)!r}"',
      },
      {
        kind: "assert",
        label: { en: "Empty and one-carriage trains", th: "ขบวนว่างและขบวนตู้เดียว" },
        hidden: true,
        code: 'll = LinkedList()\nassert str(ll) == "empty", f"an empty list should print \'empty\', got {str(ll)!r}"\nassert ll.length() == 0, "length() of an empty list should be 0"\nll.reverse()\nassert ll.head is None, "reversing an empty list keeps it empty"\nll.append("solo")\nll.reverse()\nassert str(ll) == "solo" and ll.head.next is None, "reversing one node changes nothing"',
      },
      {
        kind: "assert",
        label: { en: "The same nodes are re-linked, not copied", th: "ใช้โหนดเดิมต่อใหม่ ไม่ได้คัดลอก" },
        hidden: true,
        code: 'll = LinkedList()\nfor n in range(6):\n    ll.append(n)\nbefore = []\nnode = ll.head\nwhile node is not None:\n    before.append(id(node))\n    node = node.next\nll.reverse()\nafter = []\nnode = ll.head\nwhile node is not None and len(after) < 100:\n    after.append(id(node))\n    node = node.next\nassert after == before[::-1], "reverse() must re-link the same Node objects, not create new ones"\nassert _to_list(ll) == [5, 4, 3, 2, 1, 0], f"chain is {_to_list(ll)}"',
      },
      {
        kind: "assert",
        label: { en: "Reverse twice, then keep appending", th: "กลับสองรอบ แล้วต่อท้ายต่อได้" },
        hidden: true,
        code: 'll = LinkedList()\nfor n in [1, 2, 3]:\n    ll.append(n)\nll.reverse()\nll.append(0)\nassert str(ll) == "3 -> 2 -> 1 -> 0", f"append after reverse gave {str(ll)!r}"\nll.reverse()\nassert str(ll) == "0 -> 1 -> 2 -> 3", f"reversing again gave {str(ll)!r}"\nassert ll.length() == 4, f"length() is {ll.length()}, expected 4"',
      },
    ],
    mustUse: [{ key: "While", label: { en: "a while loop", th: "ใช้ลูป while" } }],
    mustNotUse: [...NO_LISTS, { key: "call:reversed", label: { en: "no reversed()", th: "ห้ามใช้ reversed()" } }],
    optimalLines: 37,
    reference: REVERSE_REF,
    wrongs: [
      REVERSE_REF.replace("            node = nxt\n        self.head = prev", "            node = nxt"),
      REVERSE_REF.replace(
        "        prev = None\n        node = self.head\n        while node is not None:\n            nxt = node.next\n            node.next = prev\n            prev = node\n            node = nxt\n        self.head = prev",
        "        node = self.head\n        self.head = None\n        while node is not None:\n            new = Node(node.data)\n            new.next = self.head\n            self.head = new\n            node = node.next",
      ),
      REVERSE_REF.replace('            return "empty"', '            return ""'),
    ],
    intro: {
      en: "Boss time! The train reached the end of the line. Turn it round by re-coupling every carriage.",
      th: "ด่านบอส! รถไฟถึงปลายทางแล้ว กลับหัวขบวนโดยต่อข้อต่อทุกตู้ใหม่",
    },
    win: { en: "Turned round in place! You have mastered linked lists.", th: "กลับหัวขบวนในที่เดิมสำเร็จ! เราเชี่ยวชาญลิงก์ลิสต์แล้ว" },
    lesson: {
      en: "Reversing re-points every next link with prev, node and nxt. It touches each node once: O(n) time and no extra list.",
      th: "การกลับลำดับคือเปลี่ยนทิศ next ทุกตัวด้วย prev, node และ nxt แตะแต่ละโหนดครั้งเดียว ใช้เวลา O(n) และไม่ต้องใช้ลิสต์เพิ่ม",
    },
    hints: [
      { en: "__str__: start text with the head's data, then add \" -> \" + str(node.data) for each next node.", th: "__str__: เริ่ม text ด้วยข้อมูลของ head แล้วต่อ \" -> \" + str(node.data) ทุกโหนดถัดไป" },
      { en: "reverse: prev = None, node = self.head. Loop: nxt = node.next, node.next = prev, prev = node, node = nxt. Finally self.head = prev.", th: "reverse: prev = None, node = self.head วนลูป: nxt = node.next, node.next = prev, prev = node, node = nxt สุดท้าย self.head = prev" },
      { en: REVERSE_REF, th: REVERSE_REF },
    ],
  },
];
