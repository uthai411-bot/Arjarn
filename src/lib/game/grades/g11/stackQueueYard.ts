// Grade 11 · Island 3 · Stack & Queue Yard: abstract data types built as classes —
// a stack (LIFO), a queue (FIFO), bracket matching and undo/redo with stacks, and a
// circular queue on a fixed-size array (GCSE → AS Computer Science).
import type { CodeLevelData } from "../../codeLevels";

/** The finished Stack from level 1, given as `setup` in later levels. */
const STACK_CLASS = `class Stack:
    def __init__(self):
        self.items = []

    def push(self, item):
        self.items.append(item)

    def pop(self):
        if self.is_empty():
            return None
        return self.items.pop()

    def peek(self):
        if self.is_empty():
            return None
        return self.items[-1]

    def is_empty(self):
        return len(self.items) == 0

    def size(self):
        return len(self.items)
`;

const QUEUE_REF = `class Queue:
    def __init__(self):
        self.items = []

    def enqueue(self, item):
        self.items.append(item)

    def dequeue(self):
        if self.is_empty():
            return None
        return self.items.pop(0)

    def peek(self):
        if self.is_empty():
            return None
        return self.items[0]

    def is_empty(self):
        return len(self.items) == 0

    def size(self):
        return len(self.items)
`;

const BRACKETS_REF = `def balanced(text):
    pairs = {")": "(", "]": "[", "}": "{"}
    s = Stack()
    for ch in text:
        if ch in "([{":
            s.push(ch)
        elif ch in pairs:
            if s.pop() != pairs[ch]:
                return False
    return s.is_empty()
`;

const UNDO_REF = `class Editor:
    def __init__(self):
        self.text = ""
        self.undo_stack = Stack()
        self.redo_stack = Stack()

    def write(self, words):
        self.undo_stack.push(self.text)
        self.text += words
        self.redo_stack = Stack()

    def undo(self):
        if not self.undo_stack.is_empty():
            self.redo_stack.push(self.text)
            self.text = self.undo_stack.pop()

    def redo(self):
        if not self.redo_stack.is_empty():
            self.undo_stack.push(self.text)
            self.text = self.redo_stack.pop()
`;

const CIRCULAR_REF = `class CircularQueue:
    def __init__(self, capacity):
        self.capacity = capacity
        self.items = [None] * capacity
        self.front = 0
        self.rear = 0
        self.count = 0

    def is_empty(self):
        return self.count == 0

    def is_full(self):
        return self.count == self.capacity

    def size(self):
        return self.count

    def peek(self):
        if self.is_empty():
            return None
        return self.items[self.front]

    def enqueue(self, item):
        if self.is_full():
            return False
        self.items[self.rear] = item
        self.rear = (self.rear + 1) % self.capacity
        self.count += 1
        return True

    def dequeue(self):
        if self.is_empty():
            return None
        item = self.items[self.front]
        self.items[self.front] = None
        self.front = (self.front + 1) % self.capacity
        self.count -= 1
        return item
`;

export const STACK_QUEUE_YARD: CodeLevelData[] = [
  {
    id: "g11-stacks-01-stack",
    title: { en: "Plate Stack", th: "กองจาน" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "A stack is last in, first out (LIFO)", th: "สแตกคือเข้าทีหลัง ออกก่อน (LIFO)" },
      points: [
        { en: "Think of plates at a noodle stall. You add to the top and take from the top.", th: "นึกถึงกองจานที่ร้านก๋วยเตี๋ยว วางเพิ่มด้านบน และหยิบออกจากด้านบน" },
        { en: "push adds to the top. pop removes the top and returns it. peek looks at the top without removing it.", th: "push วางบนสุด pop เอาตัวบนสุดออกแล้วคืนค่า peek ดูตัวบนสุดโดยไม่เอาออก" },
        { en: "A Python list works as the store: the end of the list is the top. items.pop() takes from the end.", th: "ใช้ลิสต์ของไพทอนเก็บข้อมูลได้ ท้ายลิสต์คือด้านบน items.pop() เอาออกจากท้าย" },
        { en: "Never crash on an empty stack. Return None instead.", th: "สแตกว่างต้องไม่พัง ให้คืนค่า None แทน" },
      ],
      example: 'class Tray:\n    def __init__(self):\n        self.cups = []\n\n    def add(self, cup):\n        self.cups.append(cup)\n\n    def count(self):\n        return len(self.cups)',
    },
    task: {
      en: "Finish the Stack class.\npush(item) adds to the top.\npop() removes and returns the top item, or None if empty.\npeek() returns the top item without removing it, or None if empty.\nis_empty() returns True or False.\nsize() returns how many items there are.",
      th: "เขียนคลาส Stack ให้เสร็จ\npush(item) วางบนสุด\npop() เอาตัวบนสุดออกแล้วคืนค่า ถ้าว่างคืน None\npeek() คืนตัวบนสุดโดยไม่เอาออก ถ้าว่างคืน None\nis_empty() คืน True หรือ False\nsize() คืนจำนวนของในสแตก",
    },
    starter:
      "class Stack:\n    def __init__(self):\n        self.items = []\n\n    def push(self, item):\n        self.items.append(item)\n\n    # Write pop, peek, is_empty and size\n",
    tests: [
      {
        kind: "assert",
        label: { en: "pop returns the last plate pushed", th: "pop คืนจานที่วางล่าสุด" },
        code: 's = Stack()\ns.push("red")\ns.push("green")\ns.push("blue")\ngot = s.pop()\nassert got == "blue", f"pop() gave {got!r}, expected \'blue\'"\nassert s.size() == 2, f"size() is {s.size()} after one pop, expected 2"',
      },
      {
        kind: "assert",
        label: { en: "peek looks but does not remove", th: "peek ดูแต่ไม่เอาออก" },
        code: 's = Stack()\ns.push(1)\ns.push(2)\nassert s.peek() == 2, f"peek() gave {s.peek()!r}, expected 2"\nassert s.size() == 2, "peek() must not remove the item"\nassert s.peek() == 2, "peek() twice should give the same item"',
      },
      {
        kind: "assert",
        label: { en: "An empty stack returns None, never crashes", th: "สแตกว่างคืน None ไม่พัง" },
        hidden: true,
        code: 's = Stack()\nassert s.is_empty() == True, "a new stack should be empty"\nassert s.size() == 0, "a new stack has size 0"\nassert s.pop() is None, "pop() on an empty stack should return None"\nassert s.peek() is None, "peek() on an empty stack should return None"\ns.push(5)\nassert s.is_empty() == False, "after a push the stack is not empty"',
      },
      {
        kind: "assert",
        label: { en: "Last in, first out, all the way down", th: "เข้าทีหลังออกก่อนจนหมดกอง" },
        hidden: true,
        code: 's = Stack()\nfor n in range(1, 6):\n    s.push(n)\nout = [s.pop() for _ in range(5)]\nassert out == [5, 4, 3, 2, 1], f"popped {out}, expected [5, 4, 3, 2, 1]"\nassert s.is_empty(), "the stack should be empty after 5 pops"',
      },
    ],
    optimalLines: 17,
    reference: STACK_CLASS,
    wrongs: [
      STACK_CLASS.replace("return self.items.pop()", "return self.items.pop(0)"),
      STACK_CLASS.replace("    def pop(self):\n        if self.is_empty():\n            return None\n", "    def pop(self):\n"),
      STACK_CLASS.replace("return self.items[-1]", "return self.items.pop()"),
    ],
    intro: {
      en: "Welcome to Stack & Queue Yard! First job: the noodle stall needs a smart plate stack.",
      th: "ยินดีต้อนรับสู่ลานสแตกและคิว! งานแรก: ร้านก๋วยเตี๋ยวอยากได้กองจานอัจฉริยะ",
    },
    win: { en: "Last in, first out! Your stack works perfectly.", th: "เข้าทีหลังออกก่อน! สแตกของเราทำงานเป๊ะ" },
    lesson: {
      en: "A stack only touches its top. push, pop and peek are all quick, and an empty stack must be handled safely.",
      th: "สแตกยุ่งแค่ด้านบนสุด push pop และ peek ทำได้เร็ว และต้องจัดการสแตกว่างอย่างปลอดภัย",
    },
    hints: [
      { en: "The top of the stack is the end of the list: self.items[-1].", th: "ด้านบนของสแตกคือท้ายลิสต์: self.items[-1]" },
      { en: "In pop and peek, check is_empty() first and return None. is_empty is len(self.items) == 0.", th: "ใน pop และ peek เช็ก is_empty() ก่อน แล้วคืน None ส่วน is_empty คือ len(self.items) == 0" },
      { en: STACK_CLASS, th: STACK_CLASS },
    ],
  },
  {
    id: "g11-stacks-02-queue",
    title: { en: "Som Tam Queue", th: "คิวร้านส้มตำ" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "A queue is first in, first out (FIFO)", th: "คิวคือเข้าก่อน ออกก่อน (FIFO)" },
      points: [
        { en: "People join at the back of the line. The person at the front is served first.", th: "คนใหม่ต่อท้ายแถว คนที่อยู่หน้าสุดได้ก่อน" },
        { en: "enqueue adds at the back. dequeue removes from the front and returns it.", th: "enqueue เพิ่มที่ท้ายคิว dequeue เอาออกจากหน้าคิวแล้วคืนค่า" },
        { en: "With a list, append adds at the back, and items.pop(0) takes from the front.", th: "ถ้าใช้ลิสต์ append เพิ่มท้าย และ items.pop(0) เอาออกจากหน้า" },
        { en: "The front of the queue is items[0], not items[-1].", th: "หน้าคิวคือ items[0] ไม่ใช่ items[-1]" },
      ],
      example: 'line = ["Ton", "Ploy"]\nline.append("Mali")\nfirst = line.pop(0)\nprint(first, line)',
    },
    task: {
      en: "Write a Queue class.\nenqueue(item) joins the back.\ndequeue() removes and returns the front item, or None if empty.\npeek() returns the front item without removing it, or None if empty.\nis_empty() and size() work like the stack.",
      th: "เขียนคลาส Queue\nenqueue(item) ต่อท้ายคิว\ndequeue() เอาคนหน้าสุดออกแล้วคืนค่า ถ้าว่างคืน None\npeek() คืนคนหน้าสุดโดยไม่เอาออก ถ้าว่างคืน None\nis_empty() และ size() ทำงานเหมือนสแตก",
    },
    starter:
      "class Queue:\n    def __init__(self):\n        self.items = []\n\n    def enqueue(self, item):\n        self.items.append(item)\n\n    # Write dequeue, peek, is_empty and size\n",
    tests: [
      {
        kind: "assert",
        label: { en: "The first customer is served first", th: "ลูกค้าคนแรกได้ก่อน" },
        code: 'q = Queue()\nq.enqueue("Ton")\nq.enqueue("Ploy")\nq.enqueue("Mali")\ngot = q.dequeue()\nassert got == "Ton", f"dequeue() gave {got!r}, expected \'Ton\'"\nassert q.size() == 2, f"size() is {q.size()}, expected 2"',
      },
      {
        kind: "assert",
        label: { en: "peek shows the front of the line", th: "peek ดูคนหน้าสุด" },
        code: 'q = Queue()\nq.enqueue("A")\nq.enqueue("B")\nassert q.peek() == "A", f"peek() gave {q.peek()!r}, expected \'A\'"\nassert q.size() == 2, "peek() must not remove anyone"',
      },
      {
        kind: "assert",
        label: { en: "An empty queue returns None", th: "คิวว่างคืน None" },
        hidden: true,
        code: 'q = Queue()\nassert q.is_empty() == True, "a new queue should be empty"\nassert q.dequeue() is None, "dequeue() on an empty queue should return None"\nassert q.peek() is None, "peek() on an empty queue should return None"\nassert q.size() == 0, "size() should be 0"',
      },
      {
        kind: "assert",
        label: { en: "First in, first out, even when people join late", th: "เข้าก่อนออกก่อน แม้มีคนมาต่อทีหลัง" },
        hidden: true,
        code: 'q = Queue()\nfor n in [1, 2, 3]:\n    q.enqueue(n)\nout = [q.dequeue(), q.dequeue()]\nq.enqueue(4)\nout += [q.dequeue(), q.dequeue()]\nassert out == [1, 2, 3, 4], f"served {out}, expected [1, 2, 3, 4]"\nassert q.is_empty(), "the queue should be empty now"',
      },
    ],
    optimalLines: 17,
    reference: QUEUE_REF,
    wrongs: [
      QUEUE_REF.replace("return self.items.pop(0)", "return self.items.pop()"),
      QUEUE_REF.replace("return self.items[0]", "return self.items[-1]"),
      QUEUE_REF.replace("self.items.append(item)", "self.items.insert(0, item)"),
    ],
    intro: {
      en: "The som tam stall is busy! Build a fair queue so everyone is served in order.",
      th: "ร้านส้มตำคนเยอะมาก! สร้างคิวที่ยุติธรรมให้ทุกคนได้ตามลำดับ",
    },
    win: { en: "Fair and square! First come, first served.", th: "ยุติธรรมสุดๆ! มาก่อนได้ก่อน" },
    lesson: {
      en: "A queue adds at the back and removes from the front. Stacks and queues store the same data but in a different order.",
      th: "คิวเพิ่มที่ท้ายและเอาออกที่หน้า สแตกกับคิวเก็บข้อมูลเหมือนกัน แต่ลำดับการเอาออกต่างกัน",
    },
    hints: [
      { en: "The front is items[0]. Which end does dequeue take from?", th: "หน้าคิวคือ items[0] dequeue ต้องเอาออกจากด้านไหน?" },
      { en: "dequeue: if empty return None, else return self.items.pop(0).", th: "dequeue: ถ้าว่างคืน None ไม่งั้นคืน self.items.pop(0)" },
      { en: QUEUE_REF, th: QUEUE_REF },
    ],
  },
  {
    id: "g11-stacks-03-brackets",
    title: { en: "Bracket Checker", th: "ตัวตรวจวงเล็บ" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Stacks remember what is still open", th: "สแตกจำสิ่งที่ยังเปิดค้างอยู่" },
      points: [
        { en: "When you see an opening bracket ( [ {, push it.", th: "เจอวงเล็บเปิด ( [ { ให้ push ลงสแตก" },
        { en: "When you see a closing bracket, pop. The popped bracket must be its partner.", th: "เจอวงเล็บปิดให้ pop วงเล็บที่ได้ต้องเป็นคู่ของมัน" },
        { en: "At the end, the stack must be empty. Leftovers mean something was never closed.", th: "ตอนจบสแตกต้องว่าง ถ้ามีเหลือแปลว่ามีวงเล็บที่ไม่ได้ปิด" },
        { en: "Counting brackets is not enough: {[}] has equal counts but is wrong.", th: "แค่นับจำนวนไม่พอ: {[}] มีจำนวนเท่ากันแต่ผิด" },
      ],
      example: 'close_of = {"(": ")", "[": "]"}\nprint(close_of["["])\nprint("}" in ")]}")',
    },
    task: {
      en: "A Stack class is ready for you (from level 1; pop on empty gives None).\nWrite balanced(text). It returns True if every bracket ( ) [ ] { } is closed in the right order, otherwise False.\nIgnore all other characters.",
      th: "มีคลาส Stack ให้แล้ว (จากด่าน 1 ถ้า pop ตอนว่างจะได้ None)\nเขียน balanced(text) คืน True ถ้าวงเล็บ ( ) [ ] { } ทุกตัวปิดถูกลำดับ ไม่งั้นคืน False\nไม่ต้องสนใจตัวอักษรอื่น",
    },
    setup: STACK_CLASS,
    starter: "# A Stack class is ready for you\ndef balanced(text):\n    s = Stack()\n    return True\n",
    tests: [
      { kind: "call", call: 'balanced("(a + b) * [c - d]")', expect: "True" },
      { kind: "call", call: 'balanced("{[}]")', expect: "False" },
      { kind: "call", call: 'balanced("((x)")', expect: "False", hidden: true },
      { kind: "call", call: 'balanced("x)")', expect: "False", hidden: true },
      { kind: "call", call: 'balanced("")', expect: "True", hidden: true },
      { kind: "call", call: 'balanced("{print([1, 2])}")', expect: "True", hidden: true },
      { kind: "call", call: 'balanced("([)]")', expect: "False", hidden: true },
    ],
    mustUse: [{ key: "call:Stack", label: { en: "a Stack", th: "ใช้ Stack" } }],
    optimalLines: 10,
    reference: BRACKETS_REF,
    wrongs: [
      'def balanced(text):\n    s = Stack()\n    opens = 0\n    closes = 0\n    for ch in text:\n        if ch in "([{":\n            opens += 1\n        elif ch in ")]}":\n            closes += 1\n    return opens == closes\n',
      BRACKETS_REF.replace("return s.is_empty()", "return True"),
      'def balanced(text):\n    s = Stack()\n    for ch in text:\n        if ch in "([{":\n            s.push(ch)\n        elif ch in ")]}":\n            if s.pop() is None:\n                return False\n    return s.is_empty()\n',
    ],
    intro: {
      en: "The code editor in the yard office needs a bracket checker. A stack is the perfect tool!",
      th: "โปรแกรมแก้โค้ดในสำนักงานลานอยากได้ตัวตรวจวงเล็บ สแตกคือเครื่องมือที่ใช่!",
    },
    win: { en: "Every bracket matched! This is how real code editors check your code.", th: "วงเล็บเข้าคู่ครบ! โปรแกรมแก้โค้ดจริงก็ตรวจแบบนี้" },
    lesson: {
      en: "A stack remembers the most recent thing that is still open. Nested structures, like brackets, fit a stack perfectly.",
      th: "สแตกจำสิ่งล่าสุดที่ยังเปิดอยู่ โครงสร้างซ้อนกันอย่างวงเล็บจึงเหมาะกับสแตกที่สุด",
    },
    hints: [
      { en: "Use a dict that maps each closing bracket to its opening partner.", th: "ใช้ดิกชันนารีจับคู่วงเล็บปิดกับวงเล็บเปิดของมัน" },
      { en: "On a closing bracket: if s.pop() != pairs[ch], return False. At the end, return s.is_empty().", th: "เจอวงเล็บปิด: ถ้า s.pop() != pairs[ch] ให้คืน False ตอนจบคืน s.is_empty()" },
      { en: BRACKETS_REF, th: BRACKETS_REF },
    ],
  },
  {
    id: "g11-stacks-04-undo",
    title: { en: "Undo & Redo", th: "ย้อนกลับและทำซ้ำ" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Two stacks make undo and redo", th: "สองสแตกทำให้ย้อนกลับและทำซ้ำได้" },
      points: [
        { en: "Before each change, push the old text onto the undo stack.", th: "ก่อนแก้ไขทุกครั้ง push ข้อความเดิมลงสแตก undo" },
        { en: "Undo: push the current text onto the redo stack, then pop the undo stack.", th: "ย้อนกลับ: push ข้อความปัจจุบันลงสแตก redo แล้ว pop สแตก undo" },
        { en: "Redo is the mirror: push the current text onto undo, then pop redo.", th: "ทำซ้ำคือกลับด้าน: push ข้อความปัจจุบันลง undo แล้ว pop redo" },
        { en: "A new change clears the redo stack. You cannot redo after a new edit.", th: "การแก้ไขใหม่ล้างสแตก redo ทิ้ง แก้ใหม่แล้วทำซ้ำของเก่าไม่ได้" },
      ],
      example: 'history = Stack()\nhistory.push("v1")\nhistory.push("v2")\nprint(history.pop())\nprint(history.peek())',
    },
    task: {
      en: "A Stack class is ready for you.\nWrite an Editor class with self.text (starts as \"\").\nwrite(words) adds words to the end of the text.\nundo() goes back one change. redo() puts it back.\nBoth do nothing when there is nothing to undo or redo.\nA new write() clears the redo history.",
      th: "มีคลาส Stack ให้แล้ว\nเขียนคลาส Editor ที่มี self.text (เริ่มเป็น \"\")\nwrite(words) ต่อคำท้ายข้อความ\nundo() ย้อนกลับไป 1 ขั้น redo() ทำกลับมา\nถ้าไม่มีอะไรให้ย้อนหรือทำซ้ำ ไม่ต้องทำอะไร\nwrite() ครั้งใหม่ล้างประวัติ redo",
    },
    setup: STACK_CLASS,
    starter:
      '# A Stack class is ready for you\nclass Editor:\n    def __init__(self):\n        self.text = ""\n\n    def write(self, words):\n        self.text += words\n\n    # Write undo and redo\n',
    tests: [
      {
        kind: "assert",
        label: { en: "undo goes back one step at a time", th: "undo ย้อนทีละขั้น" },
        code: 'e = Editor()\ne.write("Sawasdee")\ne.write(" krub")\nassert e.text == "Sawasdee krub", f"text is {e.text!r}"\ne.undo()\nassert e.text == "Sawasdee", f"after 1 undo, text is {e.text!r}, expected \'Sawasdee\'"\ne.undo()\nassert e.text == "", f"after 2 undos, text is {e.text!r}, expected \'\'"',
      },
      {
        kind: "assert",
        label: { en: "redo brings back what undo removed", th: "redo เอาสิ่งที่ undo ไปกลับมา" },
        code: 'e = Editor()\ne.write("a")\ne.write("b")\ne.undo()\ne.redo()\nassert e.text == "ab", f"after undo then redo, text is {e.text!r}, expected \'ab\'"',
      },
      {
        kind: "assert",
        label: { en: "Nothing to undo or redo: no change, no crash", th: "ไม่มีอะไรให้ย้อน: ไม่เปลี่ยน ไม่พัง" },
        hidden: true,
        code: 'e = Editor()\ne.undo()\nassert e.text == "", f"undo on a new editor changed text to {e.text!r}"\ne.redo()\nassert e.text == "", f"redo on a new editor changed text to {e.text!r}"\ne.write("hi")\ne.redo()\nassert e.text == "hi", f"redo with nothing to redo changed text to {e.text!r}"',
      },
      {
        kind: "assert",
        label: { en: "A new write clears the redo history", th: "write ใหม่ล้างประวัติ redo" },
        hidden: true,
        code: 'e = Editor()\ne.write("a")\ne.write("b")\ne.undo()\ne.write("c")\nassert e.text == "ac", f"text is {e.text!r}, expected \'ac\'"\ne.redo()\nassert e.text == "ac", f"redo after a new write changed text to {e.text!r}; it should do nothing"',
      },
      {
        kind: "assert",
        label: { en: "Undo and redo many times in a row", th: "ย้อนและทำซ้ำหลายครั้งติดกัน" },
        hidden: true,
        code: 'e = Editor()\nfor w in ["1", "2", "3"]:\n    e.write(w)\ne.undo()\ne.undo()\nassert e.text == "1", f"after 2 undos, text is {e.text!r}, expected \'1\'"\ne.redo()\nassert e.text == "12", f"after redo, text is {e.text!r}, expected \'12\'"\ne.undo()\nassert e.text == "1", f"undo after redo gave {e.text!r}, expected \'1\'"\ne.redo()\ne.redo()\nassert e.text == "123", f"after 2 redos, text is {e.text!r}, expected \'123\'"',
      },
    ],
    mustUse: [{ key: "call:Stack", label: { en: "Stacks for the history", th: "ใช้ Stack เก็บประวัติ" } }],
    optimalLines: 17,
    reference: UNDO_REF,
    wrongs: [
      UNDO_REF.replace("        self.redo_stack = Stack()\n\n    def undo", "\n    def undo"),
      UNDO_REF.replace(
        "        if not self.undo_stack.is_empty():\n            self.redo_stack.push(self.text)\n            self.text = self.undo_stack.pop()",
        "        self.redo_stack.push(self.text)\n        self.text = self.undo_stack.pop()",
      ),
      UNDO_REF.replace("            self.undo_stack.push(self.text)\n            self.text = self.redo_stack.pop()", "            self.text = self.redo_stack.pop()"),
    ],
    intro: {
      en: "The yard's note app needs undo and redo, just like a real text editor. Two stacks will do it!",
      th: "แอปจดโน้ตของลานอยากมีปุ่มย้อนกลับและทำซ้ำเหมือนโปรแกรมจริง ใช้สองสแตกก็ทำได้!",
    },
    win: { en: "Ctrl+Z and Ctrl+Y, built by you!", th: "Ctrl+Z กับ Ctrl+Y ที่เราสร้างเอง!" },
    lesson: {
      en: "Undo history is a stack: the latest change comes back first. A second stack holds the changes you can redo.",
      th: "ประวัติการย้อนกลับคือสแตก การแก้ไขล่าสุดถูกย้อนก่อน และสแตกที่สองเก็บสิ่งที่ทำซ้ำได้",
    },
    hints: [
      { en: "In __init__, make self.undo_stack = Stack() and self.redo_stack = Stack(). write() must save the old text first.", th: "ใน __init__ สร้าง self.undo_stack = Stack() และ self.redo_stack = Stack() แล้ว write() ต้องเก็บข้อความเดิมก่อน" },
      { en: "undo: if the undo stack is not empty, push self.text onto redo, then self.text = undo pop. redo is the mirror.", th: "undo: ถ้าสแตก undo ไม่ว่าง push self.text ลง redo แล้ว self.text = pop จาก undo ส่วน redo กลับด้านกัน" },
      { en: UNDO_REF, th: UNDO_REF },
    ],
  },
  {
    id: "g11-stacks-05-circular",
    title: { en: "Food Court Ring", th: "วงคิวศูนย์อาหาร" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "A circular queue reuses a fixed array", th: "คิววงกลมใช้อาร์เรย์ขนาดคงที่ซ้ำ" },
      points: [
        { en: "The array never grows or shrinks. front points at the first item. rear points at the next free slot.", th: "อาร์เรย์ไม่ยืดไม่หด front ชี้ของชิ้นแรก rear ชี้ช่องว่างถัดไป" },
        { en: "Moving a pointer wraps round: (rear + 1) % capacity goes from the last slot back to 0.", th: "เลื่อนพอยน์เตอร์แบบวนรอบ: (rear + 1) % capacity จากช่องสุดท้ายวนกลับไป 0" },
        { en: "Keep a count, so you can tell full (count == capacity) from empty (count == 0).", th: "เก็บตัวนับ count ไว้ จะแยกได้ว่าเต็ม (count == capacity) หรือว่าง (count == 0)" },
        { en: "Dequeue is O(1): no items shift along, unlike list.pop(0).", th: "dequeue ใช้เวลา O(1) ไม่ต้องเลื่อนของทั้งแถวเหมือน list.pop(0)" },
      ],
      example: 'capacity = 4\nslot = 2\nfor step in range(4):\n    print(slot)\n    slot = (slot + 1) % capacity',
    },
    task: {
      en: "The order screen holds a fixed number of orders. Write CircularQueue(capacity) using self.items = [None] * capacity, self.front, self.rear and self.count.\nenqueue(item) stores at rear and returns True, or returns False if full.\ndequeue() returns the front item and sets that slot back to None, or returns None if empty.\nAlso write peek(), is_empty(), is_full() and size().\nDo not append, pop or insert: the array stays the same size.",
      th: "จอออร์เดอร์เก็บออร์เดอร์ได้จำนวนคงที่ เขียน CircularQueue(capacity) ที่ใช้ self.items = [None] * capacity, self.front, self.rear และ self.count\nenqueue(item) เก็บที่ rear แล้วคืน True ถ้าเต็มคืน False\ndequeue() คืนของหน้าสุดแล้วตั้งช่องนั้นกลับเป็น None ถ้าว่างคืน None\nเขียน peek(), is_empty(), is_full() และ size() ด้วย\nห้ามใช้ append, pop หรือ insert อาร์เรย์ต้องมีขนาดเท่าเดิม",
    },
    starter:
      "class CircularQueue:\n    def __init__(self, capacity):\n        self.capacity = capacity\n        self.items = [None] * capacity\n        self.front = 0\n        self.rear = 0\n        self.count = 0\n\n    # Write is_empty, is_full, size, peek, enqueue and dequeue\n",
    tests: [
      {
        kind: "assert",
        label: { en: "Fills up, refuses when full, serves the first order", th: "เติมจนเต็ม ปฏิเสธเมื่อเต็ม และเสิร์ฟออร์เดอร์แรก" },
        code: 'q = CircularQueue(3)\nfor o in ["pad thai", "khao man gai", "boat noodles"]:\n    assert q.enqueue(o) == True, f"enqueue({o!r}) should return True"\nassert q.is_full(), "3 orders in a queue of 3 should be full"\nassert q.enqueue("extra") == False, "enqueue on a full queue should return False"\nassert q.dequeue() == "pad thai", "the first order in should come out first"\nassert q.size() == 2, f"size() is {q.size()}, expected 2"',
      },
      {
        kind: "assert",
        label: { en: "rear wraps round to the start of the array", th: "rear วนกลับไปต้นอาร์เรย์" },
        code: 'q = CircularQueue(3)\nfor n in [1, 2, 3]:\n    q.enqueue(n)\nq.dequeue()\nq.dequeue()\nassert q.enqueue(4) == True and q.enqueue(5) == True, "after 2 dequeues there is room for 2 more"\nassert q.items == [4, 5, 3], f"items is {q.items}, expected [4, 5, 3]"\nout = [q.dequeue(), q.dequeue(), q.dequeue()]\nassert out == [3, 4, 5], f"served {out}, expected [3, 4, 5]"\nassert q.is_empty(), "the queue should be empty now"',
      },
      {
        kind: "assert",
        label: { en: "An empty queue returns None", th: "คิวว่างคืน None" },
        hidden: true,
        code: 'q = CircularQueue(2)\nassert q.is_empty() == True and q.is_full() == False, "a new queue is empty and not full"\nassert q.dequeue() is None, "dequeue() on an empty queue should return None"\nassert q.peek() is None, "peek() on an empty queue should return None"\nassert q.size() == 0, "size() should be 0"\nq.enqueue("x")\nassert q.peek() == "x" and q.size() == 1, "peek() shows the front without removing it"',
      },
      {
        kind: "assert",
        label: { en: "The array stays fixed and emptied slots become None", th: "อาร์เรย์ขนาดคงที่ ช่องที่เอาออกกลายเป็น None" },
        hidden: true,
        code: 'q = CircularQueue(4)\nfor n in range(6):\n    q.enqueue(n)\nassert len(q.items) == 4, f"items has {len(q.items)} slots, expected 4"\nwhile not q.is_empty():\n    q.dequeue()\nassert q.items == [None, None, None, None], f"after emptying, items is {q.items}"\nassert q.front == q.rear, "front and rear should meet when the queue is empty"',
      },
      {
        kind: "assert",
        label: { en: "Many laps round the ring keep the order", th: "วนหลายรอบลำดับยังถูก" },
        hidden: true,
        code: 'q = CircularQueue(4)\nq.enqueue(0)\nq.enqueue(1)\nfor n in range(2, 22):\n    q.enqueue(n)\n    got = q.dequeue()\n    assert got == n - 2, f"dequeue gave {got}, expected {n - 2}"\nassert q.size() == 2 and len(q.items) == 4, "size should be 2 and the array 4 slots"',
      },
    ],
    mustNotUse: [
      { key: "method:append", label: { en: "no append (fixed array)", th: "ห้าม append (อาร์เรย์คงที่)" } },
      { key: "method:pop", label: { en: "no pop", th: "ห้าม pop" } },
      { key: "method:insert", label: { en: "no insert", th: "ห้าม insert" } },
      { key: "import:collections", label: { en: "no collections.deque", th: "ห้ามใช้ collections.deque" } },
    ],
    optimalLines: 32,
    reference: CIRCULAR_REF,
    wrongs: [
      CIRCULAR_REF.replace("self.rear = (self.rear + 1) % self.capacity", "self.rear = self.rear + 1"),
      CIRCULAR_REF.replace("return self.count == self.capacity", "return self.count == self.capacity - 1"),
      CIRCULAR_REF.replace("        self.items[self.front] = None\n", ""),
    ],
    intro: {
      en: "Boss time! The food court order screen has fixed slots. Build a circular queue that never runs out of room.",
      th: "ด่านบอส! จอออร์เดอร์ศูนย์อาหารมีช่องจำกัด สร้างคิววงกลมที่ใช้ช่องซ้ำได้ไม่มีวันหมด",
    },
    win: { en: "Round and round, never wasted! Your circular queue runs the food court.", th: "วนรอบไม่เสียช่องสักช่อง! คิววงกลมของเราดูแลศูนย์อาหารได้แล้ว" },
    lesson: {
      en: "A circular queue uses a fixed array and two pointers that wrap with %. Enqueue and dequeue are O(1), and memory never grows.",
      th: "คิววงกลมใช้อาร์เรย์ขนาดคงที่กับพอยน์เตอร์สองตัวที่วนด้วย % ทั้ง enqueue และ dequeue เป็น O(1) และไม่ใช้หน่วยความจำเพิ่ม",
    },
    hints: [
      { en: "is_full is self.count == self.capacity. Check it first in enqueue, and check is_empty first in dequeue.", th: "is_full คือ self.count == self.capacity เช็กก่อนใน enqueue และเช็ก is_empty ก่อนใน dequeue" },
      { en: "enqueue: self.items[self.rear] = item, then self.rear = (self.rear + 1) % self.capacity, count += 1. dequeue moves front the same way.", th: "enqueue: self.items[self.rear] = item แล้ว self.rear = (self.rear + 1) % self.capacity และ count += 1 ส่วน dequeue เลื่อน front แบบเดียวกัน" },
      { en: CIRCULAR_REF, th: CIRCULAR_REF },
    ],
  },
];
