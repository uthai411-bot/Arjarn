// Grade 11 · Island 7 · Big-O Bridge: how running time grows with input size.
// O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ); best / worst case of searches and sorts.
// Most rounds are proven by Python that runs the shown code with a line-counting tracer
// (BIG_O below) or counts the operations directly.
import type { PuzzleLevelData } from "../../puzzleLevels";

/** Python helpers: count executed lines of fn(*args), and name the growth rate of f(n). */
const BIG_O = `import sys, math

def count_lines(fn, *args):
    c = [0]
    def tr(frame, event, arg):
        if event == "line":
            c[0] += 1
        return tr
    sys.settrace(tr)
    try:
        fn(*args)
    finally:
        sys.settrace(None)
    return c[0]

def big_o(f):
    if f(20) / f(10) > 50:
        return "O(2ⁿ)"
    r = f(256) / f(128)
    if r < 1.05:
        return "O(1)"
    if r < 1.5:
        return "O(log n)"
    if r < 2.12:
        return "O(n)"
    if r < 3:
        return "O(n log n)"
    if r < 6:
        return "O(n²)"
    return "O(2ⁿ)"
`;

/** Classify a snippet: run it under the tracer for growing n. `arg` turns n into the call's arguments. */
const classify = (code: string, fn: string, arg = "list(range(n))") =>
  `${BIG_O}\n${code}\n\nprint(big_o(lambda n: count_lines(${fn}, ${arg})))`;

const O_OPTIONS = ["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n²)", "O(2ⁿ)"];

const FIRST_ITEM = `def first_item(items):
    return items[0]`;

const TOTAL = `def total(prices):
    s = 0
    for p in prices:
        s = s + p
    return s`;

const COUNT_LOOP = `count = 0
for i in range(n):
    count += 1`;

const HALVINGS = `def halvings(n):
    steps = 0
    while n > 1:
        n = n // 2
        steps += 1
    return steps`;

const BINARY_SEARCH = `def binary_search(a, target):
    checks = 0
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        checks += 1
        if a[mid] == target:
            return checks
        if a[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return checks

def worst_checks(n):
    a = list(range(0, 2 * n, 2))
    return max(binary_search(a, t) for t in range(-1, 2 * n + 1))`;

const PAIRS = `def count_pairs(items):
    pairs = 0
    for a in items:
        for b in items:
            if a < b:
                pairs += 1
    return pairs`;

const MIN_MAX = `def min_and_max(items):
    lo = items[0]
    for x in items:
        if x < lo:
            lo = x
    hi = items[0]
    for x in items:
        if x > hi:
            hi = x
    return lo, hi`;

const MERGE_SORT = `def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left = merge_sort(a[:mid])
    right = merge_sort(a[mid:])
    out = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    return out + left[i:] + right[j:]`;

const INSERTION_SORT = `def insertion_sort(a):
    for i in range(1, len(a)):
        key = a[i]
        j = i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key
    return a`;

const BUBBLE_SORT = `def bubble_sort(a):
    n = len(a)
    for i in range(n - 1):
        for j in range(n - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
    return a`;

const BUBBLE_EARLY = `def bubble_sort(a):
    n = len(a)
    for i in range(n - 1):
        swapped = False
        for j in range(n - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:
            break
    return a`;

const FIB = `def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)`;

const DOUBLING = `def doubling_steps(n):
    count = 0
    for i in range(n):
        j = 1
        while j < n:
            j = j * 2
            count += 1
    return count`;

const HANDSHAKES = `def handshakes(n):
    count = 0
    for i in range(n):
        for j in range(i):
            count += 1
    return count`;

const FIVE_EACH = `def five_each(n):
    count = 0
    for i in range(n):
        for j in range(5):
            count += 1
    return count`;

export const BIG_O_BRIDGE: PuzzleLevelData[] = [
  {
    id: "g11-bigo-01-steps",
    title: { en: "Steps That Grow", th: "ก้าวที่เพิ่มขึ้น" },
    difficulty: 1,
    learn: {
      title: { en: "Big-O: how work grows with n", th: "บิ๊กโอ: งานเพิ่มขึ้นอย่างไรเมื่อ n โตขึ้น" },
      points: [
        { en: "n is the size of the input, such as the number of items in a list.", th: "n คือขนาดของข้อมูลเข้า เช่น จำนวนสมาชิกในลิสต์" },
        { en: "O(1) means constant time. The steps stay the same, however big n gets.", th: "O(1) คือเวลาคงที่ จำนวนก้าวเท่าเดิมไม่ว่า n จะใหญ่แค่ไหน" },
        { en: "O(n) means linear time. Double n and the steps roughly double.", th: "O(n) คือเวลาเชิงเส้น n เพิ่มเป็น 2 เท่า ก้าวก็เพิ่มราว 2 เท่า" },
        { en: "Big-O ignores constants: 3n + 5 steps is still O(n).", th: "บิ๊กโอไม่สนค่าคงที่ 3n + 5 ก้าว ก็ยังเป็น O(n)" },
      ],
      example: "def last_item(items):\n    return items[-1]      # O(1)\n\nfor x in items:\n    print(x)              # O(n)",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "How does the time of this function grow with the list size n?", th: "เวลาทำงานของฟังก์ชันนี้เพิ่มขึ้นอย่างไรตามขนาดลิสต์ n?" },
        code: FIRST_ITEM,
        options: ["O(1)", "O(n)", "O(n²)"],
        answer: 0,
        explain: {
          en: "It looks at one item, whether the list has 10 items or 10 million. That is constant time, O(1).",
          th: "มันดูแค่สมาชิกตัวเดียว ไม่ว่าลิสต์จะมี 10 ตัวหรือ 10 ล้านตัว จึงเป็นเวลาคงที่ O(1)",
        },
        py: classify(FIRST_ITEM, "first_item"),
      },
      {
        kind: "choice",
        prompt: { en: "And this one, which adds up every price?", th: "แล้วฟังก์ชันนี้ที่บวกราคาทุกตัวล่ะ?" },
        code: TOTAL,
        options: ["O(1)", "O(n)", "O(n²)"],
        answer: 1,
        explain: {
          en: "The loop body runs once per price. Twice as many prices means about twice the work: O(n).",
          th: "ตัวลูปทำงานครั้งละหนึ่งราคา ราคาเพิ่ม 2 เท่า งานก็เพิ่มราว 2 เท่า จึงเป็น O(n)",
        },
        py: classify(TOTAL, "total"),
      },
      {
        kind: "input",
        prompt: { en: "When n = 500, how many times does count += 1 run?", th: "เมื่อ n = 500 คำสั่ง count += 1 ทำงานกี่ครั้ง?" },
        code: COUNT_LOOP,
        answer: "500",
        placeholder: { en: "a number", th: "ตัวเลข" },
        explain: {
          en: "range(n) gives 500 values, so the body runs 500 times. The count equals n: linear growth.",
          th: "range(n) ให้ค่า 500 ค่า ตัวลูปจึงทำ 500 ครั้ง จำนวนครั้งเท่ากับ n คือโตแบบเชิงเส้น",
        },
        py: `n = 500\n${COUNT_LOOP}\nprint(count)`,
      },
      {
        kind: "input",
        prompt: {
          en: "Linear search checks names one by one. In a list of 1,000 names, how many checks are needed in the worst case?",
          th: "การค้นหาแบบเชิงเส้นตรวจชื่อทีละชื่อ ในลิสต์ 1,000 ชื่อ กรณีแย่ที่สุดต้องตรวจกี่ครั้ง?",
        },
        answer: "1000",
        placeholder: { en: "a number", th: "ตัวเลข" },
        hint: { en: "The worst case is when the name is last, or not there at all.", th: "กรณีแย่ที่สุดคือชื่ออยู่ท้ายสุด หรือไม่มีเลย" },
        explain: {
          en: "If the name is missing, every one of the 1,000 names is checked. Worst case is n checks, so linear search is O(n).",
          th: "ถ้าไม่มีชื่อนั้น ต้องตรวจครบทั้ง 1,000 ชื่อ กรณีแย่ที่สุดคือ n ครั้ง การค้นหาเชิงเส้นจึงเป็น O(n)",
        },
        py: `def linear_search(names, target):\n    checks = 0\n    for name in names:\n        checks += 1\n        if name == target:\n            break\n    return checks\n\nnames = [f"student{i}" for i in range(1000)]\nprint(max(linear_search(names, t) for t in names + ["nobody"]))`,
      },
      {
        kind: "choice",
        prompt: {
          en: "Linear search finds the name on its very first check. Which case is this?",
          th: "การค้นหาเชิงเส้นเจอชื่อตั้งแต่การตรวจครั้งแรก นี่คือกรณีใด?",
        },
        options: ["Best case", "Average case", "Worst case"],
        answer: 0,
        explain: {
          en: "Finding it first time is the best case: 1 check. We usually quote the worst case, because it is a promise that holds for every input.",
          th: "เจอครั้งแรกคือกรณีดีที่สุด ตรวจแค่ 1 ครั้ง แต่เรามักบอกกรณีแย่ที่สุด เพราะรับประกันได้กับข้อมูลทุกแบบ",
        },
        py: `names = ["Mali", "Ton", "Ploy"]\nchecks = 0\nfor name in names:\n    checks += 1\n    if name == "Mali":\n        break\nprint("Best case" if checks == 1 else "Worst case" if checks == len(names) else "Average case")`,
      },
    ],
    intro: {
      en: "Welcome to Big-O Bridge! Before we cross, let's measure how much work code really does.",
      th: "ยินดีต้อนรับสู่สะพานบิ๊กโอ! ก่อนข้ามสะพาน มาวัดกันว่าโค้ดทำงานหนักแค่ไหน",
    },
    win: { en: "You can spot constant and linear time!", th: "แยกเวลาคงที่กับเวลาเชิงเส้นได้แล้ว!" },
    lesson: {
      en: "Big-O describes how the steps grow as n grows. O(1) stays flat; O(n) grows in step with n.",
      th: "บิ๊กโอบอกว่าจำนวนก้าวเพิ่มอย่างไรเมื่อ n โต O(1) คงที่ ส่วน O(n) โตตาม n",
    },
  },
  {
    id: "g11-bigo-02-halving",
    title: { en: "The Halving Bridge", th: "สะพานแบ่งครึ่ง" },
    difficulty: 2,
    learn: {
      title: { en: "O(log n): cut the problem in half", th: "O(log n): ตัดปัญหาทีละครึ่ง" },
      points: [
        { en: "Binary search checks the middle of a sorted list, then throws away half.", th: "การค้นหาแบบทวิภาคตรวจตรงกลางลิสต์ที่เรียงแล้ว แล้วตัดทิ้งครึ่งหนึ่ง" },
        { en: "Halving again and again takes about log₂ n steps.", th: "การแบ่งครึ่งซ้ำ ๆ ใช้ประมาณ log₂ n ก้าว" },
        { en: "Doubling n adds just one more step. That is why O(log n) is so fast.", th: "n เพิ่ม 2 เท่า เพิ่มแค่ 1 ก้าว O(log n) จึงเร็วมาก" },
      ],
      example: "# 2 to the power 5 is 32,\n# so 32 can be halved 5 times:\n# 32 → 16 → 8 → 4 → 2 → 1",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "How does this loop grow with n?", th: "ลูปนี้โตตาม n อย่างไร?" },
        code: HALVINGS,
        options: O_OPTIONS.slice(0, 4),
        answer: 1,
        explain: {
          en: "n is halved each time round the loop, so it runs about log₂ n times: O(log n).",
          th: "n ถูกแบ่งครึ่งทุกรอบ ลูปจึงทำประมาณ log₂ n รอบ คือ O(log n)",
        },
        py: classify(HALVINGS, "halvings", "n"),
      },
      {
        kind: "input",
        prompt: { en: "How many times does that loop run when n = 1,000,000?", th: "ลูปนั้นทำงานกี่รอบเมื่อ n = 1,000,000?" },
        code: HALVINGS,
        answer: "19",
        placeholder: { en: "a number", th: "ตัวเลข" },
        hint: { en: "2 to the power 20 is 1,048,576, a little more than a million.", th: "2 ยกกำลัง 20 คือ 1,048,576 มากกว่าล้านนิดหน่อย" },
        explain: {
          en: "One million halves down to 1 in 19 steps, because 2¹⁹ = 524,288 is the largest power of 2 below it. A million items, only 19 steps!",
          th: "หนึ่งล้านแบ่งครึ่งจนเหลือ 1 ใน 19 ก้าว เพราะ 2¹⁹ = 524,288 เป็นกำลังของ 2 ที่ใหญ่สุดที่ไม่เกิน ข้อมูลล้านตัวใช้แค่ 19 ก้าว!",
        },
        py: `${HALVINGS}\n\nprint(halvings(1000000))`,
      },
      {
        kind: "input",
        prompt: {
          en: "Binary search on a sorted list of 1,024 items. How many checks are needed in the worst case?",
          th: "ค้นหาแบบทวิภาคในลิสต์ที่เรียงแล้ว 1,024 ตัว กรณีแย่ที่สุดต้องตรวจกี่ครั้ง?",
        },
        code: BINARY_SEARCH,
        answer: "11",
        placeholder: { en: "a number", th: "ตัวเลข" },
        hint: { en: "1,024 can be halved 10 times. Then one last check.", th: "1,024 แบ่งครึ่งได้ 10 ครั้ง แล้วตรวจอีกครั้งสุดท้าย" },
        explain: {
          en: "1,024 → 512 → … → 1 is 10 halvings, and the last item still needs a check: 11. That is log₂ n + 1.",
          th: "1,024 → 512 → … → 1 คือแบ่งครึ่ง 10 ครั้ง และตัวสุดท้ายยังต้องตรวจอีก 1 ครั้ง รวม 11 คือ log₂ n + 1",
        },
        py: `${BINARY_SEARCH}\n\nprint(worst_checks(1024))`,
      },
      {
        kind: "choice",
        prompt: {
          en: "The list grows from 1,000 to 2,000 items. How many more checks does binary search need in the worst case?",
          th: "ลิสต์โตจาก 1,000 เป็น 2,000 ตัว การค้นหาแบบทวิภาคกรณีแย่ที่สุดต้องตรวจเพิ่มกี่ครั้ง?",
        },
        options: ["About 1 more", "About twice as many", "About 1,000 more"],
        answer: 0,
        explain: {
          en: "Doubling the list adds only one halving step. Linear search would need 1,000 more checks!",
          th: "ลิสต์ยาวขึ้น 2 เท่า เพิ่มการแบ่งครึ่งแค่ 1 ครั้ง ถ้าเป็นการค้นหาเชิงเส้นต้องตรวจเพิ่ม 1,000 ครั้ง!",
        },
        py: `${BINARY_SEARCH}\n\nd = worst_checks(2000) - worst_checks(1000)\nprint("About 1 more" if d == 1 else "About twice as many" if d == worst_checks(1000) else "About 1,000 more")`,
      },
      {
        kind: "choice",
        prompt: { en: "What is the best-case time of binary search?", th: "เวลากรณีดีที่สุดของการค้นหาแบบทวิภาคคือเท่าไร?" },
        options: ["O(1)", "O(log n)", "O(n)"],
        answer: 0,
        explain: {
          en: "If the target is exactly in the middle, the very first check finds it. One check, whatever n is: O(1).",
          th: "ถ้าค่าที่หาอยู่ตรงกลางพอดี ตรวจครั้งแรกก็เจอ ตรวจครั้งเดียวไม่ว่า n เท่าไร คือ O(1)",
        },
        py: `${BINARY_SEARCH}\n\ndef best_checks(n):\n    a = list(range(0, 2 * n, 2))\n    return min(binary_search(a, t) for t in a)\n\nprint("O(1)" if best_checks(100) == best_checks(100000) == 1 else "O(log n)")`,
      },
      {
        kind: "choice",
        prompt: { en: "Binary search only works if the list is…", th: "การค้นหาแบบทวิภาคใช้ได้ก็ต่อเมื่อลิสต์…" },
        options: ["Sorted", "Short", "Made of numbers"],
        answer: 0,
        explain: {
          en: "Throwing half away is only safe if everything on that side is too small or too big. That needs a sorted list. Words work too, in alphabetical order.",
          th: "ตัดครึ่งทิ้งได้ก็ต่อเมื่อรู้ว่าทั้งฝั่งนั้นเล็กไปหรือใหญ่ไป ลิสต์จึงต้องเรียงแล้ว คำก็ใช้ได้ถ้าเรียงตามตัวอักษร",
        },
      },
    ],
    intro: {
      en: "This bridge drops half its planks at every step. Let's see how fast halving finds the way.",
      th: "สะพานนี้ตัดแผ่นไม้ทิ้งครึ่งหนึ่งทุกก้าว มาดูกันว่าการแบ่งครึ่งหาทางได้เร็วแค่ไหน",
    },
    win: { en: "Halving is your superpower now!", th: "การแบ่งครึ่งกลายเป็นพลังพิเศษของเราแล้ว!" },
    lesson: {
      en: "Halving the problem each step gives O(log n). A million items need only about 20 steps.",
      th: "แบ่งปัญหาครึ่งหนึ่งทุกก้าวได้ O(log n) ข้อมูลล้านตัวใช้แค่ราว 20 ก้าว",
    },
  },
  {
    id: "g11-bigo-03-sorts",
    title: { en: "Loops Inside Loops", th: "ลูปซ้อนลูป" },
    difficulty: 3,
    learn: {
      title: { en: "O(n²) and O(n log n)", th: "O(n²) และ O(n log n)" },
      points: [
        { en: "A loop over n inside another loop over n does n × n steps: O(n²).", th: "ลูป n รอบซ้อนในลูป n รอบ ทำ n × n ก้าว คือ O(n²)" },
        { en: "Two loops one after the other add up: n + n = 2n, still O(n).", th: "ลูปสองอันต่อกัน (ไม่ซ้อน) บวกกัน n + n = 2n ยังเป็น O(n)" },
        { en: "Bubble sort and insertion sort are O(n²) in the worst case. Merge sort is O(n log n).", th: "bubble sort และ insertion sort เป็น O(n²) ในกรณีแย่ที่สุด ส่วน merge sort เป็น O(n log n)" },
        { en: "Insertion sort on a list that is already sorted is only O(n): its best case.", th: "insertion sort กับลิสต์ที่เรียงอยู่แล้วใช้แค่ O(n) คือกรณีดีที่สุด" },
      ],
      example: "for row in range(n):\n    for col in range(n):\n        print(row, col)   # n × n prints",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "How does this function grow with n?", th: "ฟังก์ชันนี้โตตาม n อย่างไร?" },
        code: PAIRS,
        options: ["O(n)", "O(n log n)", "O(n²)"],
        answer: 2,
        explain: {
          en: "For each of the n items, the inner loop runs n times: n × n = n² steps.",
          th: "สมาชิกแต่ละตัวจาก n ตัว ลูปในทำ n รอบ รวม n × n = n² ก้าว",
        },
        py: classify(PAIRS, "count_pairs"),
      },
      {
        kind: "choice",
        prompt: { en: "This one has two loops too. How does it grow?", th: "ฟังก์ชันนี้ก็มีสองลูป โตอย่างไร?" },
        code: MIN_MAX,
        options: ["O(n)", "O(n log n)", "O(n²)"],
        answer: 0,
        explain: {
          en: "The loops are one after the other, not nested. n + n = 2n, and Big-O drops the 2: O(n).",
          th: "ลูปอยู่ต่อกัน ไม่ได้ซ้อนกัน n + n = 2n และบิ๊กโอตัด 2 ทิ้ง จึงเป็น O(n)",
        },
        py: classify(MIN_MAX, "min_and_max"),
      },
      {
        kind: "input",
        prompt: { en: "This bubble sort sorts 10 items. How many comparisons a[j] > a[j + 1] does it make?", th: "bubble sort นี้เรียง 10 ตัว ทำการเปรียบเทียบ a[j] > a[j + 1] กี่ครั้ง?" },
        code: BUBBLE_SORT,
        answer: "45",
        placeholder: { en: "a number", th: "ตัวเลข" },
        hint: { en: "Pass 1 makes 9 comparisons, pass 2 makes 8, and so on.", th: "รอบแรกเปรียบเทียบ 9 ครั้ง รอบสอง 8 ครั้ง ไปเรื่อย ๆ" },
        explain: {
          en: "9 + 8 + … + 1 = 45, which is n(n − 1) / 2. Half of n² is still O(n²).",
          th: "9 + 8 + … + 1 = 45 คือ n(n − 1) / 2 ครึ่งหนึ่งของ n² ก็ยังเป็น O(n²)",
        },
        py: `comparisons = 0\ndef bubble_sort(a):\n    global comparisons\n    n = len(a)\n    for i in range(n - 1):\n        for j in range(n - 1 - i):\n            comparisons += 1\n            if a[j] > a[j + 1]:\n                a[j], a[j + 1] = a[j + 1], a[j]\n    return a\n\nbubble_sort([5, 2, 9, 1, 7, 3, 8, 6, 4, 10])\nprint(comparisons)`,
      },
      {
        kind: "choice",
        prompt: { en: "Merge sort splits the list in half, sorts each half, then merges. How does it grow?", th: "merge sort แบ่งลิสต์ครึ่งหนึ่ง เรียงแต่ละครึ่ง แล้วรวมกัน โตอย่างไร?" },
        code: MERGE_SORT,
        options: ["O(log n)", "O(n)", "O(n log n)", "O(n²)"],
        answer: 2,
        explain: {
          en: "There are about log₂ n levels of halving, and merging each level touches all n items: n × log n.",
          th: "มีการแบ่งครึ่งประมาณ log₂ n ชั้น และการรวมแต่ละชั้นแตะข้อมูลครบ n ตัว จึงได้ n × log n",
        },
        py: classify(MERGE_SORT, "merge_sort", "list(range(n, 0, -1))"),
      },
      {
        kind: "choice",
        prompt: { en: "Insertion sort is given a list that is already sorted. How does its time grow?", th: "ให้ insertion sort เรียงลิสต์ที่เรียงอยู่แล้ว เวลาโตอย่างไร?" },
        code: INSERTION_SORT,
        options: ["O(1)", "O(n)", "O(n²)"],
        answer: 1,
        explain: {
          en: "Each new item is already in place, so the inner while loop stops at once. One pass: O(n). This is its best case.",
          th: "ตัวใหม่แต่ละตัวอยู่ถูกที่แล้ว ลูป while ข้างในจึงหยุดทันที เดินรอบเดียวคือ O(n) นี่คือกรณีดีที่สุด",
        },
        py: classify(INSERTION_SORT, "insertion_sort"),
      },
      {
        kind: "input",
        prompt: {
          en: "Now insertion sort gets 6 items in reverse order: [6, 5, 4, 3, 2, 1]. How many comparisons a[j] > key does it make?",
          th: "คราวนี้ insertion sort ได้ 6 ตัวเรียงกลับด้าน [6, 5, 4, 3, 2, 1] ทำการเปรียบเทียบ a[j] > key กี่ครั้ง?",
        },
        answer: "15",
        placeholder: { en: "a number", th: "ตัวเลข" },
        explain: {
          en: "Each new item slides all the way to the front: 1 + 2 + 3 + 4 + 5 = 15. Reversed input is the worst case, O(n²).",
          th: "ตัวใหม่แต่ละตัวต้องเลื่อนไปจนสุดหน้า 1 + 2 + 3 + 4 + 5 = 15 ข้อมูลกลับด้านคือกรณีแย่ที่สุด O(n²)",
        },
        py: `comparisons = 0\ndef insertion_sort(a):\n    global comparisons\n    for i in range(1, len(a)):\n        key = a[i]\n        j = i - 1\n        while j >= 0:\n            comparisons += 1\n            if not a[j] > key:\n                break\n            a[j + 1] = a[j]\n            j -= 1\n        a[j + 1] = key\n    return a\n\ninsertion_sort([6, 5, 4, 3, 2, 1])\nprint(comparisons)`,
      },
    ],
    intro: {
      en: "The bridge sorting crew uses three different sorts. Which one is fastest, and when?",
      th: "ทีมเรียงของบนสะพานใช้วิธีเรียงสามแบบ แบบไหนเร็วที่สุด และเร็วเมื่อไร?",
    },
    win: { en: "You can read nested loops and sorts like a pro!", th: "อ่านลูปซ้อนและการเรียงลำดับได้อย่างมือโปร!" },
    lesson: {
      en: "Nested loops multiply: O(n²). Loops in a row add: O(n). Merge sort is O(n log n), and the input can change the case.",
      th: "ลูปซ้อนคูณกันเป็น O(n²) ลูปต่อกันบวกกันเป็น O(n) merge sort เป็น O(n log n) และข้อมูลเข้าเปลี่ยนกรณีได้",
    },
  },
  {
    id: "g11-bigo-04-race",
    title: { en: "The Growth Race", th: "การแข่งขันของการเติบโต" },
    difficulty: 4,
    learn: {
      title: { en: "Comparing growth rates", th: "เปรียบเทียบอัตราการเติบโต" },
      points: [
        { en: "From slow to fast growth: O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ).", th: "จากโตช้าไปโตเร็ว: O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ)" },
        { en: "O(2ⁿ) doubles the work every time n goes up by one. It becomes hopeless very quickly.", th: "O(2ⁿ) งานเพิ่ม 2 เท่าทุกครั้งที่ n เพิ่ม 1 ไม่นานก็ทำไม่ไหว" },
        { en: "Use Big-O to predict: if an O(n²) job has 2 × n, it takes about 4 × the time.", th: "ใช้บิ๊กโอทำนายได้ ถ้างาน O(n²) มีข้อมูล 2 เท่า จะใช้เวลาราว 4 เท่า" },
      ],
      example: "# n = 10:\n# n² = 100\n# 2ⁿ = 1,024",
    },
    rounds: [
      {
        kind: "order",
        prompt: { en: "Put these from slowest-growing to fastest-growing.", th: "เรียงจากโตช้าที่สุดไปโตเร็วที่สุด" },
        items: O_OPTIONS,
        explain: {
          en: "At n = 64: 1, 6, 64, 384, 4,096 and over 18 billion billion. Exponential leaves the rest far behind.",
          th: "ที่ n = 64 ได้ 1, 6, 64, 384, 4,096 และมากกว่าหมื่นแปดพันล้านล้าน เลขชี้กำลังทิ้งห่างทุกแบบ",
        },
        py: `import math\nn = 64\nrates = {"O(1)": 1, "O(log n)": math.log2(n), "O(n)": n, "O(n log n)": n * math.log2(n), "O(n²)": n ** 2, "O(2ⁿ)": 2 ** n}\nfor name in sorted(rates, key=rates.get):\n    print(name)`,
      },
      {
        kind: "choice",
        prompt: { en: "This is the simple recursive Fibonacci. How does it grow?", th: "นี่คือฟีโบนักชีแบบเรียกตัวเองอย่างง่าย โตอย่างไร?" },
        code: FIB,
        options: ["O(n)", "O(n²)", "O(2ⁿ)"],
        answer: 2,
        explain: {
          en: "Each call makes two more calls, so the calls branch like a tree. The work roughly doubles each time n grows: exponential.",
          th: "แต่ละครั้งที่เรียกจะเรียกต่ออีก 2 ครั้ง แตกกิ่งเหมือนต้นไม้ งานเพิ่มเกือบเท่าตัวทุกครั้งที่ n เพิ่ม จึงเป็นเลขชี้กำลัง",
        },
        py: classify(FIB, "fib", "n"),
      },
      {
        kind: "input",
        prompt: { en: "How many calls does fib(10) make in total, counting the first call?", th: "fib(10) เรียกฟังก์ชันรวมทั้งหมดกี่ครั้ง นับครั้งแรกด้วย?" },
        code: FIB,
        answer: "177",
        placeholder: { en: "a number", th: "ตัวเลข" },
        hint: { en: "calls(n) = 1 + calls(n − 1) + calls(n − 2), and calls(0) = calls(1) = 1.", th: "calls(n) = 1 + calls(n − 1) + calls(n − 2) และ calls(0) = calls(1) = 1" },
        explain: {
          en: "177 calls just for fib(10), and fib(30) needs over 2.6 million. Storing answers you already worked out (memoisation) fixes this.",
          th: "fib(10) ต้องเรียก 177 ครั้ง ส่วน fib(30) เกิน 2.6 ล้านครั้ง การจำคำตอบที่คิดไว้แล้ว (memoisation) แก้ปัญหานี้ได้",
        },
        py: `calls = 0\ndef fib(n):\n    global calls\n    calls += 1\n    if n < 2:\n        return n\n    return fib(n - 1) + fib(n - 2)\n\nfib(10)\nprint(calls)`,
      },
      {
        kind: "input",
        prompt: {
          en: "An O(n²) program sorts 1,000 exam scores in 2 seconds. About how many seconds for 3,000 scores?",
          th: "โปรแกรม O(n²) เรียงคะแนนสอบ 1,000 คะแนนใน 2 วินาที ถ้ามี 3,000 คะแนนจะใช้ประมาณกี่วินาที?",
        },
        answer: "18",
        placeholder: { en: "seconds", th: "วินาที" },
        explain: {
          en: "n is 3 times bigger, so n² is 3² = 9 times bigger. 2 × 9 = 18 seconds.",
          th: "n ใหญ่ขึ้น 3 เท่า n² จึงใหญ่ขึ้น 3² = 9 เท่า 2 × 9 = 18 วินาที",
        },
        py: `print(round(2 * (3000 / 1000) ** 2))`,
      },
      {
        kind: "choice",
        prompt: { en: "For n = 20, which is bigger?", th: "เมื่อ n = 20 ค่าไหนมากกว่า?" },
        options: ["n² = 400", "2ⁿ = 1,048,576", "They are equal"],
        answer: 1,
        explain: {
          en: "2²⁰ is over a million, while 20² is only 400. For small n they are close, but exponential soon races ahead.",
          th: "2²⁰ เกินล้าน ส่วน 20² แค่ 400 ตอน n เล็กยังใกล้กัน แต่เลขชี้กำลังแซงไปไกลอย่างรวดเร็ว",
        },
        py: `n = 20\na, b = n ** 2, 2 ** n\nprint(f"n² = {a:,}" if a > b else f"2ⁿ = {b:,}" if b > a else "They are equal")`,
      },
      {
        kind: "input",
        prompt: {
          en: "An O(log n) search needs about 20 steps for a million items. About how many steps for a trillion (10¹²) items?",
          th: "การค้นหา O(log n) ใช้ราว 20 ก้าวกับข้อมูลหนึ่งล้านตัว ถ้ามีหนึ่งล้านล้าน (10¹²) ตัวจะใช้ราวกี่ก้าว?",
        },
        answer: "40",
        placeholder: { en: "a number", th: "ตัวเลข" },
        explain: {
          en: "A trillion is a million squared, and squaring n only doubles log n. About 40 steps for a trillion items!",
          th: "หนึ่งล้านล้านคือล้านยกกำลังสอง และการยกกำลังสอง n ทำให้ log n แค่เพิ่มเป็น 2 เท่า ข้อมูลล้านล้านตัวใช้ราว 40 ก้าว!",
        },
        py: `import math\nprint(round(math.log2(10 ** 12)))`,
      },
    ],
    intro: {
      en: "Six growth rates line up for a race across the bridge. Who falls behind first?",
      th: "อัตราการเติบโตหกแบบเข้าแถวแข่งข้ามสะพาน ใครจะตามไม่ทันก่อน?",
    },
    win: { en: "You can predict how code scales!", th: "ทำนายได้แล้วว่าโค้ดจะรับข้อมูลมากขึ้นได้แค่ไหน!" },
    lesson: {
      en: "Growth rates rank O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ). Big-O lets you predict time before you run.",
      th: "อัตราการเติบโตเรียงเป็น O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ) บิ๊กโอช่วยทำนายเวลาได้ก่อนรันจริง",
    },
  },
  {
    id: "g11-bigo-05-inspector",
    title: { en: "Bridge Inspector", th: "ผู้ตรวจสะพาน" },
    difficulty: 5,
    boss: true,
    learn: {
      title: { en: "Analyse like an engineer", th: "วิเคราะห์แบบวิศวกร" },
      points: [
        { en: "Count how many times the innermost line runs, as a formula in n.", th: "นับว่าบรรทัดในสุดทำงานกี่ครั้ง เขียนเป็นสูตรของ n" },
        { en: "An inner loop that doubles j runs log n times. Inside a loop over n, that is n log n.", th: "ลูปในที่ j เพิ่มเป็น 2 เท่าทำ log n รอบ อยู่ในลูป n รอบ จึงได้ n log n" },
        { en: "An inner loop with a fixed size, like range(5), is just a constant.", th: "ลูปในที่ขนาดคงที่ เช่น range(5) เป็นแค่ค่าคงที่" },
        { en: "Sorting once can pay off if you will search many times.", th: "เรียงข้อมูลครั้งเดียวอาจคุ้ม ถ้าจะค้นหาหลายครั้ง" },
      ],
      example: "for i in range(n):\n    k = n\n    while k > 1:\n        k = k // 3     # log₃ n steps\n# total: n log n",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "Inspect this function. How does it grow?", th: "ตรวจฟังก์ชันนี้ โตอย่างไร?" },
        code: DOUBLING,
        options: O_OPTIONS.slice(1, 5),
        answer: 2,
        explain: {
          en: "The outer loop runs n times. The inner loop doubles j until it reaches n: log n times. n × log n.",
          th: "ลูปนอกทำ n รอบ ลูปในเพิ่ม j เป็น 2 เท่าจนถึง n คือ log n รอบ รวม n × log n",
        },
        py: classify(DOUBLING, "doubling_steps", "n"),
      },
      {
        kind: "choice",
        prompt: { en: "The inner loop only goes up to i. Is it still O(n²)?", th: "ลูปในวิ่งแค่ถึง i ยังเป็น O(n²) อยู่ไหม?" },
        code: HANDSHAKES,
        options: ["O(n)", "O(n log n)", "O(n²)"],
        answer: 2,
        explain: {
          en: "0 + 1 + … + (n − 1) = n(n − 1) / 2. That is half of n², and halving is a constant, so it is still O(n²).",
          th: "0 + 1 + … + (n − 1) = n(n − 1) / 2 เป็นครึ่งหนึ่งของ n² ครึ่งหนึ่งเป็นค่าคงที่ จึงยังเป็น O(n²)",
        },
        py: classify(HANDSHAKES, "handshakes", "n"),
      },
      {
        kind: "choice",
        prompt: { en: "Two nested loops again. Is this one O(n²)?", th: "ลูปซ้อนอีกแล้ว อันนี้เป็น O(n²) ไหม?" },
        code: FIVE_EACH,
        options: ["O(1)", "O(n)", "O(n²)"],
        answer: 1,
        explain: {
          en: "The inner loop always runs 5 times, whatever n is. 5n steps is O(n). Nested does not always mean n².",
          th: "ลูปในทำ 5 รอบเสมอไม่ว่า n เท่าไร 5n ก้าวคือ O(n) ลูปซ้อนไม่ได้แปลว่า n² เสมอไป",
        },
        py: classify(FIVE_EACH, "five_each", "n"),
      },
      {
        kind: "choice",
        prompt: {
          en: "A shop has 1,000,000 unsorted product codes and must answer 1,000 searches. Which plan does fewer steps?",
          th: "ร้านมีรหัสสินค้า 1,000,000 รหัสที่ยังไม่เรียง และต้องค้นหา 1,000 ครั้ง แผนไหนใช้ก้าวน้อยกว่า?",
        },
        options: ["Sort once, then binary search", "Linear search every time"],
        answer: 0,
        hint: { en: "Merge sort is about n log₂ n steps. log₂ of a million is about 20.", th: "merge sort ใช้ราว n log₂ n ก้าว log₂ ของหนึ่งล้านประมาณ 20" },
        explain: {
          en: "Sorting is about 20 million steps, then 1,000 × 20 for the searches. Linear search is 1,000 × 1,000,000 = 1 billion. Sorting first wins easily.",
          th: "เรียงใช้ราว 20 ล้านก้าว แล้วค้นหา 1,000 × 20 ก้าว ส่วนค้นแบบเชิงเส้นใช้ 1,000 × 1,000,000 = หนึ่งพันล้านก้าว เรียงก่อนชนะขาด",
        },
        py: `import math\nn, q = 1_000_000, 1000\nsort_then_search = n * math.log2(n) + q * math.log2(n)\nlinear = q * n\nprint("Sort once, then binary search" if sort_then_search < linear else "Linear search every time")`,
      },
      {
        kind: "order",
        prompt: { en: "Order these by worst-case growth, from fastest to slowest for big n.", th: "เรียงตามการเติบโตกรณีแย่ที่สุด จากเร็วที่สุดไปช้าที่สุดเมื่อ n ใหญ่" },
        items: ["Binary search", "Linear search", "Merge sort", "Bubble sort", "Trying every subset"],
        explain: {
          en: "O(log n), O(n), O(n log n), O(n²), then O(2ⁿ): a list of n items has 2ⁿ subsets to try.",
          th: "O(log n), O(n), O(n log n), O(n²) แล้วก็ O(2ⁿ) เพราะลิสต์ n ตัวมีเซตย่อยให้ลองถึง 2ⁿ แบบ",
        },
        py: `import math\nn = 64\ngrowth = {"Bubble sort": n ** 2, "Trying every subset": 2 ** n, "Binary search": math.log2(n), "Merge sort": n * math.log2(n), "Linear search": n}\nfor name in sorted(growth, key=growth.get):\n    print(name)`,
      },
      {
        kind: "input",
        prompt: {
          en: "This bubble sort stops early when a pass makes no swaps. It gets 100 items that are already sorted. How many comparisons?",
          th: "bubble sort นี้หยุดก่อนเมื่อรอบไหนไม่มีการสลับ ได้ข้อมูล 100 ตัวที่เรียงแล้ว เปรียบเทียบกี่ครั้ง?",
        },
        code: BUBBLE_EARLY,
        answer: "99",
        placeholder: { en: "a number", th: "ตัวเลข" },
        explain: {
          en: "One pass compares 99 neighbours, finds no swaps and stops. With the early stop, bubble sort's best case is O(n).",
          th: "รอบเดียวเปรียบเทียบคู่ติดกัน 99 คู่ ไม่มีการสลับเลยจึงหยุด เมื่อมีการหยุดก่อน กรณีดีที่สุดของ bubble sort คือ O(n)",
        },
        py: `comparisons = 0\ndef bubble_sort(a):\n    global comparisons\n    n = len(a)\n    for i in range(n - 1):\n        swapped = False\n        for j in range(n - 1 - i):\n            comparisons += 1\n            if a[j] > a[j + 1]:\n                a[j], a[j + 1] = a[j + 1], a[j]\n                swapped = True\n        if not swapped:\n            break\n    return a\n\nbubble_sort(list(range(100)))\nprint(comparisons)`,
      },
    ],
    intro: {
      en: "Boss time! The bridge needs an inspector who can judge any algorithm before it is built.",
      th: "ด่านบอส! สะพานต้องการผู้ตรวจที่ประเมินอัลกอริทึมได้ทุกแบบก่อนสร้างจริง",
    },
    win: { en: "Bridge inspected and approved! You think like a computer scientist.", th: "ตรวจสะพานผ่านแล้ว! เราคิดแบบนักวิทยาการคอมพิวเตอร์แล้ว" },
    lesson: {
      en: "Count the innermost work as a formula in n, keep the fastest-growing term, and drop constants. That is Big-O.",
      th: "นับงานในสุดเป็นสูตรของ n เก็บพจน์ที่โตเร็วที่สุด และตัดค่าคงที่ทิ้ง นั่นแหละบิ๊กโอ",
    },
  },
];
