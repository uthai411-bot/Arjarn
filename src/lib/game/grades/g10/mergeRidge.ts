// Grade 10 · Island 2 · Merge Ridge: merge two sorted lists, recursive merge sort, recursive
// binary search with low/high bounds, first-occurrence binary search (checked by counting how
// many items it reads), and a boss that merge-sorts records by a key and counts comparisons
// (สสวท. ม.4 อัลกอริทึม; GCSE AQA 8525 / OCR J277 merge sort and binary search).
import type { CodeLevelData, CodeRequirement } from "../../codeLevels";

const NO_SORTED: CodeRequirement = { key: "call:sorted", label: { en: "no sorted()", th: "ห้ามใช้ sorted()" } };
const NO_SORT: CodeRequirement = { key: "method:sort", label: { en: "no .sort()", th: "ห้ามใช้ .sort()" } };
const NO_INDEX: CodeRequirement = { key: "method:index", label: { en: "no .index()", th: "ห้ามใช้ .index()" } };
const NO_IN: CodeRequirement = { key: "In", label: { en: "no `in` test", th: "ห้ามใช้การตรวจด้วย in" } };
const NO_BISECT: CodeRequirement = { key: "import:bisect", label: { en: "no bisect module", th: "ห้ามใช้โมดูล bisect" } };
const NO_LOOPS: CodeRequirement[] = [
  { key: "While", label: { en: "no while loop", th: "ห้ามใช้ลูป while" } },
  { key: "For", label: { en: "no for loop", th: "ห้ามใช้ลูป for" } },
];
const RECURSION: CodeRequirement = { key: "Recursion", label: { en: "calls itself (recursion)", th: "เรียกตัวเอง (การเรียกซ้ำ)" } };

const MERGE =
  "def merge(a, b):\n    result = []\n    i = 0\n    j = 0\n    while i < len(a) and j < len(b):\n        if a[i] <= b[j]:\n            result.append(a[i])\n            i += 1\n        else:\n            result.append(b[j])\n            j += 1\n    result = result + a[i:] + b[j:]\n    return result";

const MERGE_SORT =
  "def merge_sort(nums):\n    if len(nums) <= 1:\n        return nums\n    mid = len(nums) // 2\n    left = merge_sort(nums[:mid])\n    right = merge_sort(nums[mid:])\n    return merge(left, right)";

const BINARY_REC =
  "def binary_search(nums, target, low, high):\n    if low > high:\n        return -1\n    mid = (low + high) // 2\n    if nums[mid] == target:\n        return mid\n    if nums[mid] < target:\n        return binary_search(nums, target, mid + 1, high)\n    return binary_search(nums, target, low, mid - 1)";

const FIRST =
  "def first_position(nums, target):\n    low = 0\n    high = len(nums) - 1\n    found = -1\n    while low <= high:\n        mid = (low + high) // 2\n        if nums[mid] == target:\n            found = mid\n            high = mid - 1\n        elif nums[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return found";

const LEAGUE =
  "def merge_sort(teams):\n    if len(teams) <= 1:\n        return teams, 0\n    mid = len(teams) // 2\n    left, c1 = merge_sort(teams[:mid])\n    right, c2 = merge_sort(teams[mid:])\n    merged = []\n    count = c1 + c2\n    i = j = 0\n    while i < len(left) and j < len(right):\n        count += 1\n        if left[i][1] >= right[j][1]:\n            merged.append(left[i])\n            i += 1\n        else:\n            merged.append(right[j])\n            j += 1\n    merged += left[i:] + right[j:]\n    return merged, count";

/** Python for tests: a list that counts how many items are read with nums[i]. */
const PEEK =
  "class Peek(list):\n    reads = 0\n    def __getitem__(self, k):\n        Peek.reads += 1\n        return list.__getitem__(self, k)\n";

/** Python for tests: wrap binary_search so every call (recursive ones too) is counted. */
const COUNT_CALLS =
  "calls = [0]\n_inner = binary_search\ndef binary_search(nums, target, low, high):\n    calls[0] += 1\n    return _inner(nums, target, low, high)\n";

export const MERGE_RIDGE: CodeLevelData[] = [
  {
    id: "g10-merge-01-merge",
    title: { en: "Two Queues, One Line", th: "สองแถว รวมเป็นแถวเดียว" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "Merging two sorted lists", th: "การผสานลิสต์สองลิสต์ที่เรียงแล้ว" },
      points: [
        { en: "Both lists are already sorted. Keep one pointer in each list: i and j.", th: "ลิสต์ทั้งสองเรียงอยู่แล้ว ใช้ตัวชี้หนึ่งตัวในแต่ละลิสต์: i และ j" },
        { en: "Compare the two front items. Copy the smaller one, then move that pointer on.", th: "เทียบตัวหน้าสุดของทั้งสองลิสต์ คัดลอกตัวที่เล็กกว่า แล้วเลื่อนตัวชี้ของลิสต์นั้น" },
        { en: "When one list runs out, copy everything left in the other list.", th: "เมื่อลิสต์หนึ่งหมด ให้คัดลอกที่เหลือในอีกลิสต์ต่อท้ายทั้งหมด" },
        { en: "This merge step is the heart of merge sort.", th: "ขั้นการผสานนี้คือหัวใจของการเรียงแบบผสาน (merge sort)" },
      ],
      example: "a = [2, 8]\nb = [5]\n# compare 2 and 5 -> take 2\n# compare 8 and 5 -> take 5\n# b is empty -> copy 8\n# result [2, 5, 8]",
    },
    task: {
      en: "Two canteen queues are sorted by order number. Write merge(a, b) that returns ONE new sorted list with every number from both.\nmerge([1, 4, 9], [2, 3, 10]) gives [1, 2, 3, 4, 9, 10].\nNo sorted() or .sort().",
      th: "แถวโรงอาหารสองแถวเรียงตามเลขคิวแล้ว เขียน merge(a, b) ที่คืนลิสต์ใหม่หนึ่งลิสต์ที่เรียงแล้วและมีเลขทุกตัวจากทั้งสองแถว\nmerge([1, 4, 9], [2, 3, 10]) ได้ [1, 2, 3, 4, 9, 10]\nห้ามใช้ sorted() และ .sort()",
    },
    starter: "def merge(a, b):\n    result = []\n    i = 0\n    j = 0\n    # compare a[i] and b[j]\n    return result\n\nprint(merge([1, 4, 9], [2, 3, 10]))\n",
    tests: [
      { kind: "call", call: "merge([1, 4, 9], [2, 3, 10])", expect: "[1, 2, 3, 4, 9, 10]" },
      { kind: "call", call: "merge([5, 6], [1, 2, 3])", expect: "[1, 2, 3, 5, 6]" },
      { kind: "call", call: "merge([], [4, 7])", expect: "[4, 7]", hidden: true },
      { kind: "call", call: "merge([3, 8, 20, 21], [])", expect: "[3, 8, 20, 21]", hidden: true },
      { kind: "call", call: "merge([2, 2, 5], [2, 4, 4, 9])", expect: "[2, 2, 2, 4, 4, 5, 9]", hidden: true },
      { kind: "call", call: "merge([10, 30, 50, 70], [20, 40])", expect: "[10, 20, 30, 40, 50, 70]", hidden: true },
    ],
    mustNotUse: [NO_SORTED, NO_SORT],
    optimalLines: 13,
    reference: MERGE + "\n",
    wrongs: [
      "def merge(a, b):\n    return a + b\n",
      "def merge(a, b):\n    result = []\n    i = 0\n    j = 0\n    while i < len(a) and j < len(b):\n        if a[i] <= b[j]:\n            result.append(a[i])\n            i += 1\n        else:\n            result.append(b[j])\n            j += 1\n    return result\n",
      "def merge(a, b):\n    result = []\n    i = 0\n    j = 0\n    while i < len(a) and j < len(b):\n        if a[i] <= b[j]:\n            result.append(a[i])\n            i += 1\n        else:\n            result.append(b[j])\n            j += 1\n    result = result + a[i:]\n    return result\n",
    ],
    intro: {
      en: "Welcome to Merge Ridge! Two lunch queues must become one, and it must stay in order.",
      th: "ยินดีต้อนรับสู่สันเขาการผสาน! แถวซื้ออาหารสองแถวต้องรวมเป็นแถวเดียว และต้องยังเรียงลำดับอยู่",
    },
    win: { en: "One neat queue! You merged without sorting again.", th: "ได้แถวเดียวเรียบร้อย! เราผสานได้โดยไม่ต้องเรียงใหม่" },
    lesson: {
      en: "Merging compares only the two front items each time. It takes about as many steps as there are items.",
      th: "การผสานเทียบแค่ตัวหน้าสุดสองตัวในแต่ละครั้ง จำนวนขั้นตอนจึงพอๆ กับจำนวนข้อมูลทั้งหมด",
    },
    hints: [
      { en: "Loop while i < len(a) and j < len(b). Append the smaller of a[i] and b[j].", th: "วนตราบที่ i < len(a) and j < len(b) แล้วเพิ่มตัวที่เล็กกว่าระหว่าง a[i] กับ b[j]" },
      { en: "After the loop, one list still has items. Add a[i:] and b[j:] to the end.", th: "หลังจบลูป ยังมีลิสต์หนึ่งที่เหลือข้อมูล ให้ต่อ a[i:] และ b[j:] ท้ายผลลัพธ์" },
      { en: MERGE, th: MERGE },
    ],
  },
  {
    id: "g10-merge-02-merge-sort",
    title: { en: "Split and Merge", th: "แบ่งแล้วผสาน" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Merge sort: divide and conquer", th: "การเรียงแบบผสาน: แบ่งแยกแล้วเอาชนะ" },
      points: [
        { en: "A list of 0 or 1 items is already sorted. That is the base case.", th: "ลิสต์ที่มี 0 หรือ 1 ตัวเรียงอยู่แล้ว นี่คือกรณีฐาน (base case)" },
        { en: "Otherwise split it in half at mid = len(nums) // 2.", th: "ถ้าไม่ใช่ ให้แบ่งครึ่งที่ mid = len(nums) // 2" },
        { en: "Merge sort each half (recursion), then merge the two sorted halves.", th: "เรียงแต่ละครึ่งด้วย merge sort (เรียกซ้ำ) แล้วผสานสองครึ่งที่เรียงแล้วเข้าด้วยกัน" },
        { en: "Slices like nums[:mid] make new lists, so the original list is not changed.", th: "การตัดลิสต์ เช่น nums[:mid] สร้างลิสต์ใหม่ ลิสต์เดิมจึงไม่ถูกเปลี่ยน" },
      ],
      example: "nums = [6, 2, 9, 4, 1]\nmid = len(nums) // 2\nprint(nums[:mid], nums[mid:])  # [6, 2] [9, 4, 1]",
    },
    task: {
      en: "merge(a, b) from the last level is ready for you. Write merge_sort(nums) that returns a NEW sorted list, smallest first, using recursion.\nmerge_sort([38, 27, 43, 3, 9]) gives [3, 9, 27, 38, 43].\nNo sorted() or .sort().",
      th: "ฟังก์ชัน merge(a, b) จากด่านที่แล้วพร้อมใช้แล้ว เขียน merge_sort(nums) ที่คืนลิสต์ใหม่ที่เรียงจากน้อยไปมาก โดยใช้การเรียกซ้ำ\nmerge_sort([38, 27, 43, 3, 9]) ได้ [3, 9, 27, 38, 43]\nห้ามใช้ sorted() และ .sort()",
    },
    setup: MERGE + "\n",
    starter: "def merge_sort(nums):\n    # base case, split, sort each half, merge\n    return nums\n\nprint(merge_sort([38, 27, 43, 3, 9]))\n",
    tests: [
      { kind: "call", call: "merge_sort([38, 27, 43, 3, 9])", expect: "[3, 9, 27, 38, 43]" },
      { kind: "call", call: "merge_sort([5, 1])", expect: "[1, 5]" },
      { kind: "call", call: "merge_sort([])", expect: "[]", hidden: true },
      { kind: "call", call: "merge_sort([7])", expect: "[7]", hidden: true },
      { kind: "call", call: "merge_sort([9, 8, 7, 6, 5, 4, 3, 2, 1])", expect: "[1, 2, 3, 4, 5, 6, 7, 8, 9]", hidden: true },
      { kind: "call", call: "merge_sort([4, 1, 4, 2, 1, 3])", expect: "[1, 1, 2, 3, 4, 4]", hidden: true },
      {
        kind: "assert",
        label: { en: "Leaves the original list alone", th: "ไม่เปลี่ยนลิสต์เดิม" },
        code: 'data = [30, 10, 20]\nout = merge_sort(data)\nassert out == [10, 20, 30], f"got {out}"\nassert data == [30, 10, 20], f"the original list became {data}"',
        hidden: true,
      },
    ],
    mustUse: [RECURSION],
    mustNotUse: [NO_SORTED, NO_SORT],
    optimalLines: 7,
    reference: MERGE_SORT + "\n",
    wrongs: [
      "def merge_sort(nums):\n    if len(nums) == 0:\n        return nums\n    mid = len(nums) // 2\n    left = merge_sort(nums[:mid])\n    right = merge_sort(nums[mid:])\n    return merge(left, right)\n",
      "def merge_sort(nums):\n    if len(nums) <= 1:\n        return nums\n    mid = len(nums) // 2\n    left = merge_sort(nums[:mid])\n    right = merge_sort(nums[mid + 1:])\n    return merge(left, right)\n",
      "def merge_sort(nums):\n    if len(nums) <= 1:\n        return nums\n    mid = len(nums) // 2\n    return merge(nums[:mid], nums[mid:])\n",
    ],
    intro: {
      en: "A whole class handed in test papers in a mess. Split the pile, sort the small piles, then merge them back!",
      th: "ทั้งห้องส่งกระดาษสอบมาไม่เป็นระเบียบ แบ่งกอง เรียงกองเล็ก แล้วผสานกลับเข้าด้วยกัน!",
    },
    win: { en: "Divide and conquer! Your merge sort works.", th: "แบ่งแยกแล้วเอาชนะ! merge sort ของเราใช้ได้แล้ว" },
    lesson: {
      en: "Merge sort keeps halving until lists have one item, then merges them back up. It takes about n log n steps.",
      th: "merge sort แบ่งครึ่งไปเรื่อยๆ จนเหลือลิสต์ละหนึ่งตัว แล้วผสานกลับขึ้นมา ใช้ราว n log n ขั้น",
    },
    hints: [
      { en: "Start with the base case: if len(nums) <= 1, return nums.", th: "เริ่มจากกรณีฐาน: ถ้า len(nums) <= 1 ให้คืน nums" },
      { en: "left = merge_sort(nums[:mid]) and right = merge_sort(nums[mid:]), then return merge(left, right).", th: "left = merge_sort(nums[:mid]) และ right = merge_sort(nums[mid:]) แล้วคืน merge(left, right)" },
      { en: MERGE_SORT, th: MERGE_SORT },
    ],
  },
  {
    id: "g10-merge-03-recursive-search",
    title: { en: "Recursive Library Search", th: "ค้นห้องสมุดแบบเรียกซ้ำ" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Binary search with low and high", th: "การค้นหาแบบทวิภาคด้วย low และ high" },
      points: [
        { en: "low and high mark the part of the list that could still hold the target.", th: "low และ high บอกช่วงของลิสต์ที่ยังอาจมีค่าที่ค้นหาอยู่" },
        { en: "Base case: if low > high, the part is empty, so return -1.", th: "กรณีฐาน: ถ้า low > high แปลว่าช่วงว่างแล้ว ให้คืน -1" },
        { en: "Check the middle item. Then search only the left half or the right half, by calling yourself.", th: "ตรวจตัวกลาง แล้วค้นเฉพาะครึ่งซ้ายหรือครึ่งขวา โดยเรียกฟังก์ชันตัวเองซ้ำ" },
        { en: "Use mid + 1 and mid - 1, or the search can get stuck forever.", th: "ใช้ mid + 1 และ mid - 1 ไม่งั้นการค้นหาอาจวนไม่จบ" },
      ],
      example: "def countdown(n):\n    if n == 0:\n        return \"lift off\"\n    return countdown(n - 1)",
    },
    task: {
      en: "books is a sorted list of book numbers. Write binary_search(nums, target, low, high). Look only between positions low and high. Return the position of target, or -1.\nbinary_search(books, 23, 0, 8) is 5.\nUse recursion: no loops, no .index(), no `in`. A hidden test counts your calls on 1000 books.",
      th: "books คือลิสต์เลขหนังสือที่เรียงแล้ว เขียน binary_search(nums, target, low, high) ค้นเฉพาะตำแหน่ง low ถึง high คืนตำแหน่งของ target หรือ -1 ถ้าไม่พบ\nbinary_search(books, 23, 0, 8) ได้ 5\nใช้การเรียกซ้ำ: ห้ามใช้ลูป ห้ามใช้ .index() และห้ามใช้ in มีการทดสอบลับนับจำนวนครั้งที่เรียกกับหนังสือ 1000 เล่ม",
    },
    setup: "books = [3, 8, 12, 15, 21, 23, 30, 41, 56]\n",
    starter: "def binary_search(nums, target, low, high):\n    # base case first: low > high\n    return -1\n\nprint(binary_search(books, 23, 0, len(books) - 1))\n",
    tests: [
      { kind: "call", call: "binary_search(books, 23, 0, 8)", expect: "5" },
      { kind: "call", call: "binary_search(books, 3, 0, 8)", expect: "0" },
      { kind: "call", call: "binary_search(books, 20, 0, 8)", expect: "-1" },
      { kind: "call", call: "binary_search(books, 56, 0, 8)", expect: "8", hidden: true },
      { kind: "call", call: "binary_search(books, 3, 2, 8)", expect: "-1", hidden: true },
      { kind: "call", call: "binary_search([], 5, 0, -1)", expect: "-1", hidden: true },
      {
        kind: "assert",
        label: { en: "At most 11 calls on 1000 books", th: "เรียกไม่เกิน 11 ครั้งกับหนังสือ 1000 เล่ม" },
        code:
          COUNT_CALLS +
          "shelf = list(range(0, 3000, 3))\nfor t in [0, 2997, 1500, 1501, -4, 5000]:\n    calls[0] = 0\n    got = binary_search(shelf, t, 0, 999)\n    want = t // 3 if t % 3 == 0 and 0 <= t < 3000 else -1\n    assert got == want, f\"binary_search(shelf, {t}, 0, 999) gave {got}\"\n    assert calls[0] <= 11, f\"searching for {t} took {calls[0]} calls\"",
        hidden: true,
      },
    ],
    mustUse: [RECURSION],
    mustNotUse: [...NO_LOOPS, NO_INDEX, NO_IN],
    optimalLines: 9,
    reference: BINARY_REC + "\n",
    wrongs: [
      "def binary_search(nums, target, low, high):\n    mid = (low + high) // 2\n    if nums[mid] == target:\n        return mid\n    if nums[mid] < target:\n        return binary_search(nums, target, mid + 1, high)\n    return binary_search(nums, target, low, mid - 1)\n",
      "def binary_search(nums, target, low, high):\n    if low > high:\n        return -1\n    mid = (low + high) // 2\n    if nums[mid] == target:\n        return mid\n    if nums[mid] < target:\n        return binary_search(nums, target, mid, high)\n    return binary_search(nums, target, low, mid)\n",
      "def binary_search(nums, target, low, high):\n    if low > high:\n        return -1\n    if nums[low] == target:\n        return low\n    return binary_search(nums, target, low + 1, high)\n",
    ],
    intro: {
      en: "The school library has a huge shelf. Search it the smart way, and let the function call itself!",
      th: "ห้องสมุดโรงเรียนมีชั้นหนังสือยาวมาก ค้นแบบฉลาด และให้ฟังก์ชันเรียกตัวเองซ้ำ!",
    },
    win: { en: "Found in a few calls! Recursive binary search done.", th: "เจอในไม่กี่ครั้ง! การค้นหาแบบทวิภาคแบบเรียกซ้ำสำเร็จ" },
    lesson: {
      en: "Each call halves the range from low to high. 1000 items need at most about 10 calls.",
      th: "การเรียกแต่ละครั้งลดช่วง low ถึง high ลงครึ่งหนึ่ง ข้อมูล 1000 ตัวใช้ไม่เกินราว 10 ครั้ง",
    },
    hints: [
      { en: "First line: if low > high, return -1. Then mid = (low + high) // 2.", th: "บรรทัดแรก: ถ้า low > high ให้คืน -1 จากนั้น mid = (low + high) // 2" },
      { en: "Too small? Search mid + 1 to high. Too big? Search low to mid - 1. Return what the call gives back.", th: "ตัวกลางเล็กไป? ค้น mid + 1 ถึง high ใหญ่ไป? ค้น low ถึง mid - 1 และคืนค่าที่การเรียกนั้นส่งกลับมา" },
      { en: BINARY_REC, th: BINARY_REC },
    ],
  },
  {
    id: "g10-merge-04-first",
    title: { en: "First in the Queue", th: "คนแรกในแถว" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Binary search with repeats", th: "การค้นหาแบบทวิภาคเมื่อมีค่าซ้ำ" },
      points: [
        { en: "A sorted list can hold the same value many times: [50, 70, 70, 70, 85].", th: "ลิสต์ที่เรียงแล้วอาจมีค่าเดียวกันหลายตัว: [50, 70, 70, 70, 85]" },
        { en: "Plain binary search stops at ANY match, maybe the middle 70.", th: "การค้นหาแบบทวิภาคธรรมดาหยุดที่ตัวที่ตรงตัวไหนก็ได้ อาจเป็น 70 ตัวกลาง" },
        { en: "To find the FIRST one: when you find a match, remember it, then keep searching the LEFT half.", th: "ถ้าจะหาตัวแรก: เมื่อเจอตัวที่ตรง ให้จำตำแหน่งไว้ แล้วค้นต่อในครึ่งซ้าย" },
        { en: "It is still about log₂ n steps, not n.", th: "ยังใช้ราว log₂ n ขั้น ไม่ใช่ n ขั้น" },
      ],
      example: "nums = [10, 20, 30, 40]\nlow, high = 0, len(nums) - 1\nmid = (low + high) // 2\nprint(mid, nums[mid])  # 1 20",
    },
    task: {
      en: "scores is sorted, lowest first, and has repeats. Write first_position(nums, target): return the position of the FIRST target, or -1.\nfirst_position([50, 70, 70, 70, 85], 70) is 1.\nIt must be a binary search: a hidden test counts how many items you read in a list of 1000. No .index() or bisect.",
      th: "scores เรียงจากน้อยไปมากและมีค่าซ้ำ เขียน first_position(nums, target) คืนตำแหน่งของ target ตัวแรก หรือ -1 ถ้าไม่พบ\nfirst_position([50, 70, 70, 70, 85], 70) ได้ 1\nต้องเป็นการค้นหาแบบทวิภาค: มีการทดสอบลับนับว่าเราอ่านข้อมูลกี่ตัวในลิสต์ 1000 ตัว ห้ามใช้ .index() และ bisect",
    },
    starter: "def first_position(nums, target):\n    low = 0\n    high = len(nums) - 1\n    found = -1\n    # binary search, but keep going left after a match\n    return found\n\nprint(first_position([50, 70, 70, 70, 85], 70))\n",
    tests: [
      { kind: "call", call: "first_position([50, 70, 70, 70, 85], 70)", expect: "1" },
      { kind: "call", call: "first_position([50, 70, 70, 70, 85], 60)", expect: "-1" },
      { kind: "call", call: "first_position([7, 7, 7, 7, 7, 7, 7], 7)", expect: "0", hidden: true },
      { kind: "call", call: "first_position([1, 2, 3, 4, 4], 4)", expect: "3", hidden: true },
      { kind: "call", call: "first_position([], 4)", expect: "-1", hidden: true },
      { kind: "call", call: "first_position([2, 4, 4, 4, 4, 4, 4, 9], 9)", expect: "7", hidden: true },
      {
        kind: "assert",
        label: { en: "Reads at most 30 items out of 1000", th: "อ่านข้อมูลไม่เกิน 30 ตัวจาก 1000 ตัว" },
        code:
          PEEK +
          "for t, want in [(990, 990), (3, 3), (500, 500)]:\n    Peek.reads = 0\n    got = first_position(Peek(range(1000)), t)\n    assert got == want, f\"gave {got} for {t}\"\n    assert Peek.reads <= 30, f\"read {Peek.reads} items to find {t}\"\nPeek.reads = 0\ngot = first_position(Peek([5] * 400 + [8] * 600), 8)\nassert got == 400, f\"gave {got} for the first 8\"\nassert Peek.reads <= 30, f\"read {Peek.reads} items\"",
        hidden: true,
      },
    ],
    mustNotUse: [NO_INDEX, NO_BISECT, NO_SORTED],
    optimalLines: 14,
    reference: FIRST + "\n",
    wrongs: [
      "def first_position(nums, target):\n    low = 0\n    high = len(nums) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if nums[mid] == target:\n            return mid\n        elif nums[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1\n",
      "def first_position(nums, target):\n    i = 0\n    while i < len(nums):\n        if nums[i] == target:\n            return i\n        i += 1\n    return -1\n",
      "def first_position(nums, target):\n    low = 0\n    high = len(nums) - 1\n    found = -1\n    while low <= high:\n        mid = (low + high) // 2\n        if nums[mid] == target:\n            found = mid\n            low = mid + 1\n        elif nums[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return found\n",
    ],
    intro: {
      en: "Exam results are sorted, but many students share a score. Find the first one, fast!",
      th: "ผลสอบเรียงแล้ว แต่นักเรียนหลายคนได้คะแนนเท่ากัน หาคนแรกให้เจอ แบบเร็วๆ!",
    },
    win: { en: "The very first match, in about ten reads!", th: "เจอตัวแรกจริงๆ โดยอ่านแค่ราวสิบครั้ง!" },
    lesson: {
      en: "On a match, save the position and keep halving to the left. You get the first match and keep binary search speed.",
      th: "เมื่อเจอตัวที่ตรง ให้จำตำแหน่งแล้วแบ่งครึ่งไปทางซ้ายต่อ จะได้ตัวแรกและยังเร็วแบบการค้นหาแบบทวิภาค",
    },
    hints: [
      { en: "Write a normal binary search loop: while low <= high.", th: "เขียนลูปค้นหาแบบทวิภาคปกติ: while low <= high" },
      { en: "On a match, do not return. Set found = mid and high = mid - 1 to look further left.", th: "เมื่อเจอ อย่าเพิ่งคืนค่า ให้ found = mid และ high = mid - 1 เพื่อค้นทางซ้ายต่อ" },
      { en: FIRST, th: FIRST },
    ],
  },
  {
    id: "g10-merge-05-league",
    title: { en: "League Table Boss", th: "บอสตารางคะแนนลีก" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Sorting records and counting comparisons", th: "เรียงระเบียนและนับจำนวนการเปรียบเทียบ" },
      points: [
        { en: "A record like (\"Lions\", 15) is sorted by one field: the key. Here the key is team[1], the points.", th: "ระเบียนอย่าง (\"Lions\", 15) เรียงตามฟิลด์เดียวที่เรียกว่าคีย์ ในที่นี้คีย์คือ team[1] คือคะแนน" },
        { en: "A stable sort keeps equal keys in their old order. In the merge, take from the LEFT on a tie (>=).", th: "การเรียงแบบเสถียร (stable) รักษาลำดับเดิมของคีย์ที่เท่ากัน ตอนผสานถ้าเท่ากันให้หยิบจากฝั่งซ้าย (>=)" },
        { en: "A comparison is one check of a left item against a right item.", th: "การเปรียบเทียบหนึ่งครั้งคือการเช็กตัวฝั่งซ้ายกับตัวฝั่งขวาหนึ่งครั้ง" },
        { en: "A function can return two values as a tuple: return merged, count.", th: "ฟังก์ชันคืนค่าสองค่าเป็นทูเพิลได้: return merged, count" },
      ],
      example: "def min_max(nums):\n    return nums[0], nums[-1]\n\nlow, high = min_max([2, 5, 9])\nprint(low, high)  # 2 9",
    },
    task: {
      en: "Write merge_sort(teams). teams is a list of (name, points). Return a tuple: (sorted teams, comparisons).\nSort by points, HIGHEST first. Teams with equal points keep their old order.\nSplit at mid = len(teams) // 2. Count 1 comparison each time you compare a left team with a right team.\nmerge_sort(league) gives Lions, Eagles, Bears, Tigers, Sharks with 8 comparisons.\nUse recursion. No sorted() or .sort().",
      th: "เขียน merge_sort(teams) โดย teams คือลิสต์ของ (ชื่อ, คะแนน) คืนทูเพิล: (ทีมที่เรียงแล้ว, จำนวนการเปรียบเทียบ)\nเรียงตามคะแนน มากไปน้อย ทีมที่คะแนนเท่ากันคงลำดับเดิมไว้\nแบ่งที่ mid = len(teams) // 2 นับ 1 ครั้งทุกครั้งที่เทียบทีมฝั่งซ้ายกับทีมฝั่งขวา\nmerge_sort(league) ได้ Lions, Eagles, Bears, Tigers, Sharks และเปรียบเทียบ 8 ครั้ง\nใช้การเรียกซ้ำ ห้ามใช้ sorted() และ .sort()",
    },
    setup: 'league = [("Tigers", 7), ("Eagles", 12), ("Sharks", 7), ("Lions", 15), ("Bears", 12)]\n',
    starter: "def merge_sort(teams):\n    if len(teams) <= 1:\n        return teams, 0\n    # split, sort both halves, merge by points and count\n    return teams, 0\n\nprint(merge_sort(league))\n",
    tests: [
      {
        kind: "call",
        call: "merge_sort(league)",
        expect: '([("Lions", 15), ("Eagles", 12), ("Bears", 12), ("Tigers", 7), ("Sharks", 7)], 8)',
      },
      { kind: "call", call: 'merge_sort([("A", 1), ("B", 2)])', expect: '([("B", 2), ("A", 1)], 1)' },
      { kind: "call", call: 'merge_sort([("Solo", 3)])', expect: '([("Solo", 3)], 0)', hidden: true },
      { kind: "call", call: "merge_sort([])", expect: "([], 0)", hidden: true },
      {
        kind: "call",
        call: 'merge_sort([("P", 4), ("Q", 4), ("R", 4), ("S", 4)])',
        expect: '([("P", 4), ("Q", 4), ("R", 4), ("S", 4)], 4)',
        hidden: true,
      },
      {
        kind: "call",
        call: 'merge_sort([("a", 1), ("b", 2), ("c", 3), ("d", 4), ("e", 5), ("f", 6)])',
        expect: '([("f", 6), ("e", 5), ("d", 4), ("c", 3), ("b", 2), ("a", 1)], 9)',
        hidden: true,
      },
      {
        kind: "assert",
        label: { en: "Sorts a bigger league correctly", th: "เรียงลีกที่ใหญ่ขึ้นได้ถูกต้อง" },
        code: 'import random\nrandom.seed(10)\nteams = [("T" + str(k), random.randint(0, 9)) for k in range(40)]\nout, count = merge_sort(teams)\nwant = sorted(teams, key=lambda t: -t[1])\nassert out == want, "the order is wrong (check ties keep their old order)"\nassert 0 < count <= 40 * 6, f"{count} comparisons is not right"',
        hidden: true,
      },
    ],
    mustUse: [RECURSION],
    mustNotUse: [NO_SORTED, NO_SORT],
    optimalLines: 19,
    reference: LEAGUE + "\n",
    wrongs: [
      "def merge_sort(teams):\n    if len(teams) <= 1:\n        return teams, 0\n    mid = len(teams) // 2\n    left, c1 = merge_sort(teams[:mid])\n    right, c2 = merge_sort(teams[mid:])\n    merged = []\n    count = c1 + c2\n    i = j = 0\n    while i < len(left) and j < len(right):\n        count += 1\n        if left[i][1] > right[j][1]:\n            merged.append(left[i])\n            i += 1\n        else:\n            merged.append(right[j])\n            j += 1\n    merged += left[i:] + right[j:]\n    return merged, count\n",
      "def merge_sort(teams):\n    if len(teams) <= 1:\n        return teams, 0\n    mid = len(teams) // 2\n    left, c1 = merge_sort(teams[:mid])\n    right, c2 = merge_sort(teams[mid:])\n    merged = []\n    count = 0\n    i = j = 0\n    while i < len(left) and j < len(right):\n        count += 1\n        if left[i][1] >= right[j][1]:\n            merged.append(left[i])\n            i += 1\n        else:\n            merged.append(right[j])\n            j += 1\n    merged += left[i:] + right[j:]\n    return merged, count\n",
      "def merge_sort(teams):\n    if len(teams) <= 1:\n        return teams, 0\n    mid = len(teams) // 2\n    left, c1 = merge_sort(teams[:mid])\n    right, c2 = merge_sort(teams[mid:])\n    merged = []\n    count = c1 + c2\n    i = j = 0\n    while i < len(left) and j < len(right):\n        count += 1\n        if left[i][1] <= right[j][1]:\n            merged.append(left[i])\n            i += 1\n        else:\n            merged.append(right[j])\n            j += 1\n    merged += left[i:] + right[j:]\n    return merged, count\n",
    ],
    intro: {
      en: "Boss time! The school football league needs its table. Sort the teams by points and prove how much work it took.",
      th: "ด่านบอส! ลีกฟุตบอลของโรงเรียนต้องการตารางคะแนน เรียงทีมตามคะแนน แล้วพิสูจน์ว่าใช้งานไปเท่าไร",
    },
    win: { en: "The league table is up! Stable, correct, and every comparison counted.", th: "ตารางลีกขึ้นแล้ว! เสถียร ถูกต้อง และนับการเปรียบเทียบครบทุกครั้ง" },
    lesson: {
      en: "Merge sort can sort records by any key. Taking the left item on a tie keeps it stable. Counting comparisons measures its n log n work.",
      th: "merge sort เรียงระเบียนตามคีย์ใดก็ได้ การหยิบฝั่งซ้ายเมื่อเท่ากันทำให้เสถียร และการนับการเปรียบเทียบวัดงานแบบ n log n ของมัน",
    },
    hints: [
      { en: "Each recursive call returns (list, count). Unpack both: left, c1 = merge_sort(teams[:mid]).", th: "การเรียกซ้ำแต่ละครั้งคืน (ลิสต์, จำนวน) ให้แยกค่าทั้งคู่: left, c1 = merge_sort(teams[:mid])" },
      { en: "Start count at c1 + c2. In the merge loop add 1 each turn, and take the left team when left[i][1] >= right[j][1].", th: "เริ่ม count ที่ c1 + c2 ในลูปผสานบวก 1 ทุกรอบ และหยิบทีมซ้ายเมื่อ left[i][1] >= right[j][1]" },
      { en: LEAGUE, th: LEAGUE },
    ],
  },
];
