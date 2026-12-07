// Grade 9 · Island 2 · Recursion Rapids: base case + recursive case — factorial, digit sum,
// power, palindrome, and a recursive flatten / count in the boss (KS3→GCSE recursion).
import type { CodeLevelData, CodeRequirement } from "../../codeLevels";
import type { Line } from "../../robotLevels";

const code = String.raw;
const same = (s: string): Line => ({ en: s, th: s });

const RECURSION: CodeRequirement = { key: "Recursion", label: { en: "recursion (the function calls itself)", th: "การเรียกซ้ำ (ฟังก์ชันเรียกตัวเอง)" } };
const NO_FOR: CodeRequirement = { key: "For", label: { en: "for loops (use recursion instead)", th: "ลูป for (ใช้การเรียกซ้ำแทน)" } };
const NO_WHILE: CodeRequirement = { key: "While", label: { en: "while loops (use recursion instead)", th: "ลูป while (ใช้การเรียกซ้ำแทน)" } };

const FACT_REF = code`def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)
`;

const DIGIT_REF = code`def digit_sum(n):
    if n < 10:
        return n
    return n % 10 + digit_sum(n // 10)
`;

const POWER_REF = code`def power(base, exp):
    if exp == 0:
        return 1
    return base * power(base, exp - 1)
`;

const PAL_REF = code`def is_palindrome(word):
    if len(word) <= 1:
        return True
    if word[0] != word[-1]:
        return False
    return is_palindrome(word[1:-1])
`;

const FLAT_REF = code`def flatten(box):
    result = []
    for item in box:
        if isinstance(item, list):
            result.extend(flatten(item))
        else:
            result.append(item)
    return result


def count_items(box):
    return len(flatten(box))
`;

export const RECURSION_RAPIDS: CodeLevelData[] = [
  {
    id: "g9-rec-01-factorial",
    title: { en: "Factorial Falls", th: "น้ำตกแฟกทอเรียล" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "A function that calls itself", th: "ฟังก์ชันที่เรียกตัวเอง" },
      points: [
        { en: "Recursion: a function solves a big problem by calling itself on a smaller one.", th: "การเรียกซ้ำ: ฟังก์ชันแก้ปัญหาใหญ่โดยเรียกตัวเองกับปัญหาที่เล็กลง" },
        { en: "The base case is the tiny problem you answer straight away. It stops the calls.", th: "กรณีฐานคือปัญหาเล็กสุดที่ตอบได้ทันที มันทำให้การเรียกหยุด" },
        { en: "No base case means the calls never stop: RecursionError!", th: "ถ้าไม่มีกรณีฐาน การเรียกจะไม่หยุด: RecursionError!" },
        { en: "5! = 5 × 4 × 3 × 2 × 1 = 120, and 0! = 1.", th: "5! = 5 × 4 × 3 × 2 × 1 = 120 และ 0! = 1" },
      ],
      example: "def total(n):  # 1 + 2 + ... + n\n    if n == 0:\n        return 0\n    return n + total(n - 1)",
    },
    task: {
      en: "The starter has no base case, so it crashes. Fix factorial(n): when n is 0 or 1, return 1. Otherwise return n * factorial(n - 1).",
      th: "โค้ดเริ่มต้นไม่มีกรณีฐาน เลยพัง แก้ factorial(n): เมื่อ n เป็น 0 หรือ 1 ให้คืนค่า 1 นอกนั้นคืนค่า n * factorial(n - 1)",
    },
    starter: "def factorial(n):\n    # Every recursive function needs a base case!\n    return n * factorial(n - 1)\n",
    tests: [
      { kind: "call", call: "factorial(5)", expect: "120" },
      { kind: "call", call: "factorial(1)", expect: "1" },
      { kind: "call", call: "factorial(0)", expect: "1", hidden: true },
      { kind: "call", call: "factorial(10)", expect: "3628800", hidden: true },
    ],
    mustUse: [RECURSION],
    mustNotUse: [NO_FOR, NO_WHILE, { key: "import:math", label: { en: "math (build it yourself)", th: "math (สร้างเองนะ)" } }],
    optimalLines: 4,
    reference: FACT_REF,
    wrongs: [
      "def factorial(n):\n    if n == 1:\n        return 1\n    return n * factorial(n - 1)\n",
      "def factorial(n):\n    if n <= 1:\n        return 0\n    return n * factorial(n - 1)\n",
      "def factorial(n):\n    if n <= 1:\n        return 1\n    return n + factorial(n - 1)\n",
    ],
    intro: {
      en: "Welcome to Recursion Rapids! Each waterfall drops into a smaller one, until the calm pool at the bottom.",
      th: "ยินดีต้อนรับสู่แก่งเรียกซ้ำ! น้ำตกแต่ละชั้นไหลลงสู่ชั้นที่เล็กกว่า จนถึงแอ่งน้ำนิ่งด้านล่าง",
    },
    win: { en: "The calls stop at the base case. No more crash!", th: "การเรียกหยุดที่กรณีฐานแล้ว ไม่พังอีกต่อไป!" },
    lesson: {
      en: "Every recursive function needs a base case that stops it, and a recursive case that makes the problem smaller.",
      th: "ฟังก์ชันเรียกซ้ำทุกตัวต้องมีกรณีฐานที่ทำให้หยุด และกรณีเรียกซ้ำที่ทำให้ปัญหาเล็กลง",
    },
    hints: [
      { en: "Add an if at the top: when should factorial stop calling itself?", th: "เพิ่ม if ไว้บนสุด: factorial ควรหยุดเรียกตัวเองเมื่อไร?" },
      { en: "if n <= 1: return 1. Then the line n * factorial(n - 1) is safe.", th: "if n <= 1: return 1 แล้วบรรทัด n * factorial(n - 1) จะปลอดภัย" },
      same(FACT_REF),
    ],
  },
  {
    id: "g9-rec-02-digits",
    title: { en: "Locker Number Puzzle", th: "ปริศนาเลขล็อกเกอร์" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Peeling off digits", th: "แกะตัวเลขทีละหลัก" },
      points: [
        { en: "n % 10 is the last digit: 2024 % 10 = 4.", th: "n % 10 คือหลักสุดท้าย: 2024 % 10 = 4" },
        { en: "n // 10 removes the last digit: 2024 // 10 = 202.", th: "n // 10 ตัดหลักสุดท้ายออก: 2024 // 10 = 202" },
        { en: "Base case: a one-digit number is its own digit sum.", th: "กรณีฐาน: เลขหลักเดียว ผลรวมหลักคือตัวมันเอง" },
      ],
      example: "def count_digits(n):\n    if n < 10:\n        return 1\n    return 1 + count_digits(n // 10)",
    },
    task: {
      en: "Write digit_sum(n) with recursion. It adds up the digits: digit_sum(2024) is 2 + 0 + 2 + 4 = 8. Use % and //, no loops and no str().",
      th: "เขียน digit_sum(n) แบบเรียกซ้ำ รวมทุกหลักของตัวเลข: digit_sum(2024) คือ 2 + 0 + 2 + 4 = 8 ใช้ % และ // ห้ามใช้ลูปและ str()",
    },
    starter: "def digit_sum(n):\n    # base case, then the recursive case\n    return n\n",
    tests: [
      { kind: "call", call: "digit_sum(2024)", expect: "8" },
      { kind: "call", call: "digit_sum(7)", expect: "7" },
      { kind: "call", call: "digit_sum(99999)", expect: "45", hidden: true },
      { kind: "call", call: "digit_sum(1000)", expect: "1", hidden: true },
      { kind: "call", call: "digit_sum(0)", expect: "0", hidden: true },
    ],
    mustUse: [RECURSION],
    mustNotUse: [NO_FOR, NO_WHILE, { key: "call:str", label: { en: "str() (use % and // instead)", th: "str() (ใช้ % และ // แทน)" } }],
    optimalLines: 4,
    reference: DIGIT_REF,
    wrongs: [
      "def digit_sum(n):\n    if n < 10:\n        return n\n    return n % 10 + digit_sum(n / 10)\n",
      "def digit_sum(n):\n    if n < 10:\n        return 0\n    return n % 10 + digit_sum(n // 10)\n",
      "def digit_sum(n):\n    if n < 10:\n        return n\n    return n // 10 + digit_sum(n % 10)\n",
    ],
    intro: {
      en: "The rafting club lockers open with the digit sum of the locker number. Crack them with recursion!",
      th: "ล็อกเกอร์ชมรมล่องแก่งเปิดด้วยผลรวมหลักของเลขล็อกเกอร์ ไขด้วยการเรียกซ้ำกัน!",
    },
    win: { en: "Click! Every locker opens.", th: "แกร๊ก! ล็อกเกอร์เปิดทุกตู้" },
    lesson: {
      en: "Take one small piece (n % 10), and let recursion handle the rest (n // 10).",
      th: "หยิบชิ้นเล็กหนึ่งชิ้น (n % 10) แล้วให้การเรียกซ้ำจัดการส่วนที่เหลือ (n // 10)",
    },
    hints: [
      { en: "If n < 10, the answer is just n.", th: "ถ้า n < 10 คำตอบก็คือ n" },
      { en: "Otherwise: last digit + digit_sum of the rest. Use // so the number stays whole.", th: "นอกนั้น: หลักสุดท้าย + digit_sum ของส่วนที่เหลือ ใช้ // ตัวเลขจะได้เป็นจำนวนเต็ม" },
      same(DIGIT_REF),
    ],
  },
  {
    id: "g9-rec-03-power",
    title: { en: "Chain Message", th: "ข้อความลูกโซ่" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Power with recursion", th: "เลขยกกำลังด้วยการเรียกซ้ำ" },
      points: [
        { en: "3 to the power 4 is 3 × 3 × 3 × 3 = 81.", th: "3 ยกกำลัง 4 คือ 3 × 3 × 3 × 3 = 81" },
        { en: "So base^exp = base × base^(exp − 1). That is the recursive case.", th: "ดังนั้น base^exp = base × base^(exp − 1) นี่คือกรณีเรียกซ้ำ" },
        { en: "Anything to the power 0 is 1. That is the base case.", th: "อะไรก็ตามยกกำลัง 0 ได้ 1 นี่คือกรณีฐาน" },
      ],
      example: "def repeat(word, times):\n    if times == 0:\n        return \"\"\n    return word + repeat(word, times - 1)",
    },
    task: {
      en: "One student sends a message to some friends, and each friend sends it on. Write power(base, exp) with recursion. Do not use ** or pow().",
      th: "นักเรียนคนหนึ่งส่งข้อความให้เพื่อน แล้วเพื่อนแต่ละคนส่งต่อ เขียน power(base, exp) แบบเรียกซ้ำ ห้ามใช้ ** หรือ pow()",
    },
    starter: "def power(base, exp):\n    # base case: exp == 0\n    return base\n",
    tests: [
      { kind: "call", call: "power(2, 10)", expect: "1024" },
      { kind: "call", call: "power(3, 4)", expect: "81" },
      { kind: "call", call: "power(5, 0)", expect: "1", hidden: true },
      { kind: "call", call: "power(7, 1)", expect: "7", hidden: true },
      { kind: "call", call: "power(10, 6)", expect: "1000000", hidden: true },
    ],
    mustUse: [RECURSION],
    mustNotUse: [
      NO_FOR,
      NO_WHILE,
      { key: "Pow", label: { en: "** (build it with recursion)", th: "** (สร้างด้วยการเรียกซ้ำ)" } },
      { key: "call:pow", label: { en: "pow()", th: "pow()" } },
    ],
    optimalLines: 4,
    reference: POWER_REF,
    wrongs: [
      "def power(base, exp):\n    if exp == 1:\n        return base\n    return base * power(base, exp - 1)\n",
      "def power(base, exp):\n    if exp == 0:\n        return 0\n    return base * power(base, exp - 1)\n",
      "def power(base, exp):\n    if exp == 0:\n        return 1\n    return exp * power(base, exp - 1)\n",
    ],
    intro: {
      en: "A chain message grows fast! Count how many people get it with a power function.",
      th: "ข้อความลูกโซ่เพิ่มขึ้นเร็วมาก! นับว่ามีกี่คนได้รับด้วยฟังก์ชันยกกำลัง",
    },
    win: { en: "Power, built from nothing but recursion!", th: "สร้างเลขยกกำลังได้ด้วยการเรียกซ้ำล้วนๆ!" },
    lesson: {
      en: "Pick the smallest case (exp = 0 gives 1) as the base. Make exp smaller in every call.",
      th: "เลือกกรณีเล็กสุด (exp = 0 ได้ 1) เป็นกรณีฐาน และทำให้ exp เล็กลงทุกครั้งที่เรียก",
    },
    hints: [
      { en: "What is any number to the power 0? That is your base case.", th: "เลขใดๆ ยกกำลัง 0 ได้เท่าไร? นั่นคือกรณีฐาน" },
      { en: "Recursive case: base * power(base, exp - 1).", th: "กรณีเรียกซ้ำ: base * power(base, exp - 1)" },
      same(POWER_REF),
    ],
  },
  {
    id: "g9-rec-04-palindrome",
    title: { en: "Mirror Words", th: "คำกระจกเงา" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Recursion on text", th: "การเรียกซ้ำกับข้อความ" },
      points: [
        { en: "A palindrome reads the same both ways: level, noon, rotor.", th: "พาลินโดรมคือคำที่อ่านกลับหน้ากลับหลังได้เหมือนกัน: level, noon, rotor" },
        { en: "word[0] is the first letter, word[-1] is the last.", th: "word[0] คือตัวแรก word[-1] คือตัวสุดท้าย" },
        { en: "word[1:-1] is the middle, without the first and last letters.", th: "word[1:-1] คือส่วนกลาง ไม่รวมตัวแรกและตัวสุดท้าย" },
        { en: "A function can have two base cases: one says True, one says False.", th: "ฟังก์ชันมีกรณีฐานได้สองแบบ: แบบหนึ่งตอบ True อีกแบบตอบ False" },
      ],
      example: "def has_a(word):\n    if word == \"\":\n        return False\n    if word[0] == \"a\":\n        return True\n    return has_a(word[1:])",
    },
    task: {
      en: "Write is_palindrome(word) with recursion. Words are lowercase. An empty word or a one-letter word counts as a palindrome.",
      th: "เขียน is_palindrome(word) แบบเรียกซ้ำ คำเป็นตัวพิมพ์เล็กทั้งหมด คำว่างหรือคำที่มีตัวเดียวนับเป็นพาลินโดรม",
    },
    starter: "def is_palindrome(word):\n    # compare the ends, then check the middle\n    return True\n",
    tests: [
      { kind: "call", call: 'is_palindrome("level")', expect: "True" },
      { kind: "call", call: 'is_palindrome("mango")', expect: "False" },
      { kind: "call", call: 'is_palindrome("noon")', expect: "True", hidden: true },
      { kind: "call", call: 'is_palindrome("")', expect: "True", hidden: true },
      { kind: "call", call: 'is_palindrome("abca")', expect: "False", hidden: true },
      { kind: "call", call: 'is_palindrome("ab")', expect: "False", hidden: true },
    ],
    mustUse: [RECURSION],
    mustNotUse: [NO_FOR, NO_WHILE, { key: "call:reversed", label: { en: "reversed()", th: "reversed()" } }],
    optimalLines: 6,
    reference: PAL_REF,
    wrongs: [
      "def is_palindrome(word):\n    if len(word) == 1:\n        return True\n    if word[0] != word[-1]:\n        return False\n    return is_palindrome(word[1:-1])\n",
      "def is_palindrome(word):\n    if len(word) <= 1:\n        return True\n    if word[0] != word[-1]:\n        return False\n    return is_palindrome(word[1:])\n",
      "def is_palindrome(word):\n    if len(word) <= 1:\n        return True\n    if word[0] == word[-1]:\n        return True\n    return is_palindrome(word[1:-1])\n",
    ],
    intro: {
      en: "On calm water, words reflect like a mirror. Find the words that read the same both ways!",
      th: "บนผิวน้ำนิ่ง คำสะท้อนเหมือนกระจก หาคำที่อ่านได้เหมือนกันทั้งสองทาง!",
    },
    win: { en: "You can spot a mirror word every time!", th: "จับคำกระจกเงาได้ทุกครั้ง!" },
    lesson: {
      en: "Check the ends, then trust recursion with the middle. Stop when 0 or 1 letters are left.",
      th: "ตรวจตัวหัวท้าย แล้วไว้ใจให้การเรียกซ้ำจัดการส่วนกลาง หยุดเมื่อเหลือ 0 หรือ 1 ตัว",
    },
    hints: [
      { en: "Base case: len(word) <= 1 is True. If the ends differ, it is False.", th: "กรณีฐาน: len(word) <= 1 ตอบ True ถ้าหัวท้ายไม่เหมือนกัน ตอบ False" },
      { en: "If the ends match, the answer is is_palindrome(word[1:-1]).", th: "ถ้าหัวท้ายเหมือนกัน คำตอบคือ is_palindrome(word[1:-1])" },
      same(PAL_REF),
    ],
  },
  {
    id: "g9-rec-05-flatten",
    title: { en: "Gift Box Unpacker", th: "เครื่องแกะกล่องของขวัญ" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Recursion for nested data", th: "การเรียกซ้ำกับข้อมูลซ้อนกัน" },
      points: [
        { en: "Boxes can hold boxes, which hold more boxes. You never know how deep!", th: "กล่องเก็บกล่อง ซึ่งเก็บกล่องอีกต่อหนึ่ง ไม่รู้เลยว่าซ้อนลึกแค่ไหน!" },
        { en: "isinstance(x, list) tells you if x is a list (a box).", th: "isinstance(x, list) บอกว่า x เป็นลิสต์ (กล่อง) หรือไม่" },
        { en: "For a box, call the function on it. For a thing, keep it.", th: "ถ้าเป็นกล่อง เรียกฟังก์ชันกับมัน ถ้าเป็นของ ก็เก็บไว้" },
        { en: "a.extend(b) adds every item of b to a. a.append(x) adds x as one item.", th: "a.extend(b) เพิ่มทุกชิ้นของ b ลงใน a ส่วน a.append(x) เพิ่ม x เป็นชิ้นเดียว" },
      ],
      example: "def total(box):\n    s = 0\n    for item in box:\n        if isinstance(item, list):\n            s += total(item)\n        else:\n            s += item\n    return s",
    },
    task: {
      en: "Write flatten(box): return one flat list of every thing inside, in order. flatten([1, [2, [3, 4]], 5]) is [1, 2, 3, 4, 5]. Then write count_items(box): how many things are inside (empty boxes count 0).",
      th: "เขียน flatten(box): คืนลิสต์แบนๆ ของของทุกชิ้นข้างใน ตามลำดับ flatten([1, [2, [3, 4]], 5]) ได้ [1, 2, 3, 4, 5] แล้วเขียน count_items(box): ข้างในมีของกี่ชิ้น (กล่องเปล่านับเป็น 0)",
    },
    starter: "def flatten(box):\n    result = []\n    # unpack every box\n    return box\n\n\ndef count_items(box):\n    return len(box)\n",
    tests: [
      { kind: "call", call: "flatten([1, [2, [3, 4]], 5])", expect: "[1, 2, 3, 4, 5]" },
      { kind: "call", call: "flatten([])", expect: "[]" },
      { kind: "call", call: 'count_items(["pen", ["ruler", ["eraser", "glue"]], "book"])', expect: "5" },
      { kind: "call", call: 'flatten([[["a"]], "b", [[], ["c", ["d"]]]])', expect: '["a", "b", "c", "d"]', hidden: true },
      { kind: "call", call: "count_items([[], [[]], [[[]]]])", expect: "0", hidden: true },
      { kind: "call", call: 'count_items([["kanom"], "tea", [["rice", "egg"], "fish"]])', expect: "5", hidden: true },
    ],
    mustUse: [RECURSION, { key: "FunctionDef", label: { en: "functions", th: "ฟังก์ชัน" } }],
    mustNotUse: [NO_WHILE],
    optimalLines: 10,
    reference: FLAT_REF,
    wrongs: [
      "def flatten(box):\n    result = []\n    for item in box:\n        if isinstance(item, list):\n            result.extend(item)\n        else:\n            result.append(item)\n    return result\n\n\ndef count_items(box):\n    return len(flatten(box))\n",
      "def flatten(box):\n    result = []\n    for item in box:\n        if isinstance(item, list):\n            result.append(flatten(item))\n        else:\n            result.append(item)\n    return result\n\n\ndef count_items(box):\n    return len(flatten(box))\n",
      "def flatten(box):\n    result = []\n    for item in box:\n        if isinstance(item, list):\n            result.extend(flatten(item))\n        else:\n            result.append(item)\n    return result\n\n\ndef count_items(box):\n    return len(box)\n",
    ],
    intro: {
      en: "Boss time! A New Year gift box is full of boxes inside boxes. Unpack them all!",
      th: "ด่านบอส! กล่องของขวัญปีใหม่มีกล่องซ้อนกล่องเต็มไปหมด แกะให้หมดเลย!",
    },
    win: { en: "Every gift unpacked, however deep it was hidden!", th: "แกะของขวัญได้ครบ ไม่ว่าจะซ่อนลึกแค่ไหน!" },
    lesson: {
      en: "Recursion shines on nested data: handle one layer, and call yourself for every inner box.",
      th: "การเรียกซ้ำเก่งมากกับข้อมูลซ้อนกัน: จัดการทีละชั้น แล้วเรียกตัวเองกับทุกกล่องข้างใน",
    },
    hints: [
      { en: "Loop over box. If an item is a list, flatten it too. Otherwise append it.", th: "วนลูปใน box ถ้าชิ้นไหนเป็นลิสต์ ให้ flatten มันด้วย ถ้าไม่ใช่ก็ append" },
      { en: "Use result.extend(flatten(item)) so the inner things join your flat list. count_items can reuse flatten.", th: "ใช้ result.extend(flatten(item)) ของข้างในจะเข้ามาอยู่ในลิสต์แบน count_items ใช้ flatten ซ้ำได้" },
      same(FLAT_REF),
    ],
  },
];
