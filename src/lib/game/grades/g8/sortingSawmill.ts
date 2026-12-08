// Grade 8 · Island 6 · Sorting Sawmill: one bubble pass, bubble sort with a swap count,
// selection sort, insertion sort, and sorting records by a key (สสวท. ม.2 อัลกอริทึมการเรียงลำดับ;
// KS3 sorting algorithms).
import type { CodeLevelData, CodeRequirement } from "../../codeLevels";

const NO_SORTED: CodeRequirement = { key: "call:sorted", label: { en: "no sorted()", th: "ห้ามใช้ sorted()" } };
const NO_SORT: CodeRequirement = { key: "method:sort", label: { en: "no .sort()", th: "ห้ามใช้ .sort()" } };
const NO_MIN: CodeRequirement = { key: "call:min", label: { en: "no min()", th: "ห้ามใช้ min()" } };
const NO_MAX: CodeRequirement = { key: "call:max", label: { en: "no max()", th: "ห้ามใช้ max()" } };
const NO_INDEX: CodeRequirement = { key: "method:index", label: { en: "no .index()", th: "ห้ามใช้ .index()" } };

/** Assert that calling `fn` on `data` sorts that same list in place. */
const sortsInPlace = (fn: string, data: string) => {
  const want = JSON.stringify(JSON.parse(data).sort((a: number, b: number) => a - b)).replace(/,/g, ", ");
  return `nums = ${data}\n${fn}(nums)\nassert nums == ${want}, f"the list became {nums}"`;
};

const ONE_PASS = "def one_pass(logs):\n    for i in range(len(logs) - 1):\n        if logs[i] > logs[i + 1]:\n            logs[i], logs[i + 1] = logs[i + 1], logs[i]\n    return logs";
const BUBBLE =
  "def bubble_sort(logs):\n    swaps = 0\n    for p in range(len(logs) - 1):\n        for i in range(len(logs) - 1 - p):\n            if logs[i] > logs[i + 1]:\n                logs[i], logs[i + 1] = logs[i + 1], logs[i]\n                swaps += 1\n    return swaps";
const SELECTION =
  "def selection_sort(heights):\n    swaps = 0\n    for i in range(len(heights) - 1):\n        small = i\n        for j in range(i + 1, len(heights)):\n            if heights[j] < heights[small]:\n                small = j\n        if small != i:\n            heights[i], heights[small] = heights[small], heights[i]\n            swaps += 1\n    return swaps";
const INSERTION =
  "def insertion_sort(papers):\n    shifts = 0\n    for i in range(1, len(papers)):\n        item = papers[i]\n        j = i - 1\n        while j >= 0 and papers[j] > item:\n            papers[j + 1] = papers[j]\n            j -= 1\n            shifts += 1\n        papers[j + 1] = item\n    return shifts";
const LEADERBOARD =
  'def leaderboard(students):\n    board = students[:]\n    for i in range(1, len(board)):\n        item = board[i]\n        j = i - 1\n        while j >= 0 and board[j][1] < item[1]:\n            board[j + 1] = board[j]\n            j -= 1\n        board[j + 1] = item\n    lines = []\n    for k in range(len(board)):\n        lines.append(f"{k + 1}. {board[k][0]} {board[k][1]}")\n    return lines';

export const SORTING_SAWMILL: CodeLevelData[] = [
  {
    id: "g8-sort-01-one-pass",
    title: { en: "Log Roll", th: "กลิ้งท่อนซุง" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "Swapping neighbours", th: "สลับตัวที่อยู่ติดกัน" },
      points: [
        { en: "a, b = b, a swaps two values in one line.", th: "a, b = b, a สลับค่าสองค่าในบรรทัดเดียว" },
        { en: "Compare each item with the one on its right: logs[i] and logs[i + 1].", th: "เทียบแต่ละตัวกับตัวทางขวา: logs[i] กับ logs[i + 1]" },
        { en: "Stop at len(logs) - 1, or logs[i + 1] falls off the end.", th: "หยุดที่ len(logs) - 1 ไม่งั้น logs[i + 1] จะเลยท้ายลิสต์" },
        { en: "One pass pushes the biggest item all the way to the end, like a bubble rising.", th: "เดินหนึ่งรอบจะดันตัวที่ใหญ่ที่สุดไปท้ายสุด เหมือนฟองอากาศลอยขึ้น" },
      ],
      example: 'cups = [3, 9]\ncups[0], cups[1] = cups[1], cups[0]\nprint(cups)  # [9, 3]',
    },
    task: {
      en: "Write one_pass(logs). Walk left to right once. If a log is longer than the one on its right, swap them. Change the list itself and return it.\none_pass([5, 3, 8, 1]) gives [3, 5, 1, 8].\nNo sorted() or .sort().",
      th: "เขียน one_pass(logs) เดินจากซ้ายไปขวาหนึ่งรอบ ถ้าท่อนซุงยาวกว่าท่อนทางขวา ให้สลับกัน แก้ลิสต์เดิมแล้วคืนลิสต์นั้น\none_pass([5, 3, 8, 1]) ได้ [3, 5, 1, 8]\nห้ามใช้ sorted() และ .sort()",
    },
    starter: "def one_pass(logs):\n    # compare logs[i] with logs[i + 1]\n    return logs\n\nprint(one_pass([5, 3, 8, 1]))\n",
    tests: [
      { kind: "call", call: "one_pass([5, 3, 8, 1])", expect: "[3, 5, 1, 8]" },
      {
        kind: "assert",
        label: { en: "Changes the list itself", th: "แก้ลิสต์เดิมเลย" },
        code: 'logs = [40, 10, 30, 20]\none_pass(logs)\nassert logs == [10, 30, 20, 40], f"logs became {logs}"',
      },
      { kind: "call", call: "one_pass([9, 8, 7, 6])", expect: "[8, 7, 6, 9]", hidden: true },
      { kind: "call", call: "one_pass([1, 2, 3])", expect: "[1, 2, 3]", hidden: true },
      { kind: "call", call: "one_pass([])", expect: "[]", hidden: true },
      { kind: "call", call: "one_pass([4, 4, 2])", expect: "[4, 2, 4]", hidden: true },
    ],
    mustNotUse: [NO_SORTED, NO_SORT],
    optimalLines: 5,
    reference: ONE_PASS + "\n",
    wrongs: [
      "def one_pass(logs):\n    for i in range(len(logs)):\n        if logs[i] > logs[i + 1]:\n            logs[i], logs[i + 1] = logs[i + 1], logs[i]\n    return logs\n",
      "def one_pass(logs):\n    for i in range(len(logs) - 1):\n        if logs[i] > logs[i + 1]:\n            logs[i] = logs[i + 1]\n            logs[i + 1] = logs[i]\n    return logs\n",
      "def one_pass(logs):\n    for i in range(len(logs) - 1):\n        if logs[i] < logs[i + 1]:\n            logs[i], logs[i + 1] = logs[i + 1], logs[i]\n    return logs\n",
    ],
    intro: {
      en: "Welcome to the Sorting Sawmill! The logs on the belt are all mixed up. Let's roll the long ones to the end.",
      th: "ยินดีต้อนรับสู่โรงเลื่อยเรียงลำดับ! ท่อนซุงบนสายพานปนกันหมด มากลิ้งท่อนยาวไปไว้ท้ายกัน",
    },
    win: { en: "The longest log rolled to the end in one pass!", th: "ท่อนที่ยาวที่สุดกลิ้งไปท้ายสุดในรอบเดียว!" },
    lesson: {
      en: "One pass compares neighbours and swaps them if they are in the wrong order. The biggest item ends up last.",
      th: "หนึ่งรอบคือเทียบตัวที่ติดกัน และสลับถ้าลำดับผิด ตัวที่ใหญ่ที่สุดจะไปอยู่ท้ายสุด",
    },
    hints: [
      { en: "Loop with for i in range(len(logs) - 1).", th: "วนด้วย for i in range(len(logs) - 1)" },
      { en: "If logs[i] > logs[i + 1], swap with logs[i], logs[i + 1] = logs[i + 1], logs[i].", th: "ถ้า logs[i] > logs[i + 1] ให้สลับด้วย logs[i], logs[i + 1] = logs[i + 1], logs[i]" },
      { en: ONE_PASS, th: ONE_PASS },
    ],
  },
  {
    id: "g8-sort-02-bubble",
    title: { en: "Bubble Belt", th: "สายพานฟองอากาศ" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Bubble sort: pass after pass", th: "การเรียงแบบบับเบิล: เดินหลายรอบ" },
      points: [
        { en: "Each pass puts one more big item in its final place at the end.", th: "แต่ละรอบจะวางตัวใหญ่เข้าที่ท้ายลิสต์เพิ่มอีกหนึ่งตัว" },
        { en: "A list of n items needs n - 1 passes.", th: "ลิสต์ n ตัวต้องเดิน n - 1 รอบ" },
        { en: "After pass p, the last p items are done, so the inner loop can stop earlier.", th: "หลังรอบที่ p ตัวท้าย p ตัวเรียงเสร็จแล้ว ลูปข้างในจึงหยุดเร็วขึ้นได้" },
        { en: "Counting swaps shows how much work the sort did.", th: "การนับจำนวนครั้งที่สลับ บอกว่าการเรียงทำงานไปมากแค่ไหน" },
      ],
      example: 'for p in range(3):\n    for i in range(4 - p):\n        print(p, i)',
    },
    task: {
      en: "Write bubble_sort(logs). Sort the list itself from shortest to longest using bubble sort, and return how many swaps you made.\nbubble_sort([5, 1, 4, 2, 8]) makes 4 swaps.\nNo sorted() or .sort().",
      th: "เขียน bubble_sort(logs) เรียงลิสต์เดิมจากสั้นไปยาวด้วยการเรียงแบบบับเบิล แล้วคืนจำนวนครั้งที่สลับ\nbubble_sort([5, 1, 4, 2, 8]) สลับ 4 ครั้ง\nห้ามใช้ sorted() และ .sort()",
    },
    starter: "def bubble_sort(logs):\n    swaps = 0\n    # passes go here\n    return swaps\n\nprint(bubble_sort([5, 1, 4, 2, 8]))\n",
    tests: [
      { kind: "call", call: "bubble_sort([5, 1, 4, 2, 8])", expect: "4" },
      { kind: "assert", label: { en: "Sorts [5, 1, 4, 2, 8]", th: "เรียง [5, 1, 4, 2, 8] ได้" }, code: sortsInPlace("bubble_sort", "[5, 1, 4, 2, 8]") },
      { kind: "call", call: "bubble_sort([5, 4, 3, 2, 1])", expect: "10", hidden: true },
      { kind: "call", call: "bubble_sort([1, 2, 3])", expect: "0", hidden: true },
      { kind: "call", call: "bubble_sort([3, 1, 3, 1])", expect: "3", hidden: true },
      { kind: "assert", label: { en: "Sorts a longer list", th: "เรียงลิสต์ที่ยาวขึ้นได้" }, code: sortsInPlace("bubble_sort", "[9, 7, 9, 2, 6, 1, 8]"), hidden: true },
    ],
    mustNotUse: [NO_SORTED, NO_SORT],
    optimalLines: 8,
    reference: BUBBLE + "\n",
    wrongs: [
      "def bubble_sort(logs):\n    swaps = 0\n    for i in range(len(logs) - 1):\n        if logs[i] > logs[i + 1]:\n            logs[i], logs[i + 1] = logs[i + 1], logs[i]\n            swaps += 1\n    return swaps\n",
      "def bubble_sort(logs):\n    swaps = 0\n    for p in range(len(logs) - 1):\n        for i in range(len(logs) - 1 - p):\n            if logs[i] >= logs[i + 1]:\n                logs[i], logs[i + 1] = logs[i + 1], logs[i]\n                swaps += 1\n    return swaps\n",
      "def bubble_sort(logs):\n    swaps = 0\n    for p in range(len(logs) - 1):\n        for i in range(len(logs) - 1 - p):\n            if logs[i] > logs[i + 1]:\n                logs[i], logs[i + 1] = logs[i + 1], logs[i]\n            swaps += 1\n    return swaps\n",
    ],
    intro: {
      en: "One pass was not enough. Keep the belt rolling until every log is in order, and count the swaps!",
      th: "รอบเดียวยังไม่พอ ให้สายพานหมุนต่อไปจนท่อนซุงเรียงครบ แล้วนับจำนวนครั้งที่สลับด้วย!",
    },
    win: { en: "All logs in order! Bubble sort counted every swap.", th: "ท่อนซุงเรียงครบแล้ว! การเรียงแบบบับเบิลนับทุกการสลับ" },
    lesson: {
      en: "Bubble sort repeats passes until the list is sorted. It is simple, but it makes many swaps on a messy list.",
      th: "การเรียงแบบบับเบิลเดินซ้ำหลายรอบจนเรียงเสร็จ เขียนง่าย แต่สลับหลายครั้งเมื่อลิสต์ยุ่งมาก",
    },
    hints: [
      { en: "Put the one-pass loop inside another loop: for p in range(len(logs) - 1).", th: "เอาลูปหนึ่งรอบไปใส่ในอีกลูป: for p in range(len(logs) - 1)" },
      { en: "Add 1 to swaps only inside the if, right after you swap.", th: "บวก 1 ให้ swaps เฉพาะใน if หลังสลับเท่านั้น" },
      { en: BUBBLE, th: BUBBLE },
    ],
  },
  {
    id: "g8-sort-03-selection",
    title: { en: "Class Photo Line", th: "เข้าแถวถ่ายรูปห้อง" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Selection sort: pick the smallest", th: "การเรียงแบบเลือก: หยิบตัวที่เล็กที่สุด" },
      points: [
        { en: "For each spot i, find the smallest item from i to the end.", th: "สำหรับแต่ละตำแหน่ง i ให้หาตัวที่เล็กที่สุดตั้งแต่ i ถึงท้าย" },
        { en: "Remember its position in a variable, like small. Compare with heights[small], not heights[i].", th: "จำตำแหน่งของมันไว้ในตัวแปร เช่น small แล้วเทียบกับ heights[small] ไม่ใช่ heights[i]" },
        { en: "Then swap it into spot i. Only one swap per spot, at most.", th: "แล้วสลับมันมาไว้ที่ตำแหน่ง i แต่ละตำแหน่งสลับไม่เกินหนึ่งครั้ง" },
      ],
      example: 'prices = [40, 25, 60, 15]\nbest = 0\nfor j in range(1, len(prices)):\n    if prices[j] < prices[best]:\n        best = j\nprint(best)  # 3',
    },
    task: {
      en: "Line up students for the class photo, shortest first. Write selection_sort(heights) to sort the list itself with selection sort. Return how many swaps you made (do not count a spot that is already right).\nselection_sort([150, 142, 160, 138]) makes 2 swaps.\nNo min(), sorted() or .sort().",
      th: "จัดแถวนักเรียนถ่ายรูปห้อง คนเตี้ยสุดอยู่หน้า เขียน selection_sort(heights) เรียงลิสต์เดิมด้วยการเรียงแบบเลือก แล้วคืนจำนวนครั้งที่สลับ (ตำแหน่งที่ถูกอยู่แล้วไม่นับ)\nselection_sort([150, 142, 160, 138]) สลับ 2 ครั้ง\nห้ามใช้ min(), sorted() และ .sort()",
    },
    starter: "def selection_sort(heights):\n    swaps = 0\n    for i in range(len(heights) - 1):\n        small = i\n        # find the smallest from i to the end\n    return swaps\n",
    tests: [
      { kind: "call", call: "selection_sort([150, 142, 160, 138])", expect: "2" },
      { kind: "assert", label: { en: "Sorts [150, 142, 160, 138]", th: "เรียง [150, 142, 160, 138] ได้" }, code: sortsInPlace("selection_sort", "[150, 142, 160, 138]") },
      { kind: "call", call: "selection_sort([5, 4, 3, 2, 1])", expect: "2", hidden: true },
      { kind: "call", call: "selection_sort([1, 2, 3, 4])", expect: "0", hidden: true },
      { kind: "assert", label: { en: "Sorts [3, 1, 2]", th: "เรียง [3, 1, 2] ได้" }, code: sortsInPlace("selection_sort", "[3, 1, 2]"), hidden: true },
      { kind: "assert", label: { en: "Sorts a longer list", th: "เรียงลิสต์ที่ยาวขึ้นได้" }, code: sortsInPlace("selection_sort", "[155, 148, 162, 148, 139, 171, 150]"), hidden: true },
    ],
    mustNotUse: [NO_MIN, NO_SORTED, NO_SORT, NO_INDEX],
    optimalLines: 11,
    reference: SELECTION + "\n",
    wrongs: [
      "def selection_sort(heights):\n    swaps = 0\n    for i in range(len(heights) - 1):\n        small = i\n        for j in range(i + 1, len(heights)):\n            if heights[j] < heights[i]:\n                small = j\n        if small != i:\n            heights[i], heights[small] = heights[small], heights[i]\n            swaps += 1\n    return swaps\n",
      "def selection_sort(heights):\n    swaps = 0\n    for i in range(len(heights) - 1):\n        small = i\n        for j in range(i + 1, len(heights)):\n            if heights[j] < heights[small]:\n                small = j\n        heights[i], heights[small] = heights[small], heights[i]\n        swaps += 1\n    return swaps\n",
      "def selection_sort(heights):\n    swaps = 0\n    for i in range(len(heights) - 1):\n        small = i\n        for j in range(i + 1, len(heights) - 1):\n            if heights[j] < heights[small]:\n                small = j\n        if small != i:\n            heights[i], heights[small] = heights[small], heights[i]\n            swaps += 1\n    return swaps\n",
    ],
    intro: {
      en: "Photo day! The photographer wants the shortest student at the front. Pick the smallest each time.",
      th: "วันถ่ายรูป! ช่างภาพอยากให้คนเตี้ยที่สุดอยู่หน้า หยิบคนที่เตี้ยที่สุดทีละคน",
    },
    win: { en: "Say cheese! Everyone is in line, with very few swaps.", th: "ยิ้ม! ทุกคนเข้าแถวเรียบร้อย สลับไม่กี่ครั้งเอง" },
    lesson: {
      en: "Selection sort finds the smallest item and swaps it into place. It makes far fewer swaps than bubble sort.",
      th: "การเรียงแบบเลือกหาตัวเล็กที่สุดแล้วสลับเข้าที่ สลับน้อยกว่าการเรียงแบบบับเบิลมาก",
    },
    hints: [
      { en: "Inside, loop for j in range(i + 1, len(heights)) and keep the position of the smallest in small.", th: "ข้างในวน for j in range(i + 1, len(heights)) และเก็บตำแหน่งตัวเล็กสุดไว้ใน small" },
      { en: "Compare heights[j] < heights[small]. After the inner loop, swap only if small != i.", th: "เทียบ heights[j] < heights[small] หลังลูปข้างในจบ สลับเฉพาะเมื่อ small != i" },
      { en: SELECTION, th: SELECTION },
    ],
  },
  {
    id: "g8-sort-04-insertion",
    title: { en: "Exam Paper Pile", th: "กองกระดาษข้อสอบ" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Insertion sort: slide into place", th: "การเรียงแบบแทรก: เลื่อนเข้าที่" },
      points: [
        { en: "The left part of the list is already sorted. Take the next item and hold it.", th: "ส่วนซ้ายของลิสต์เรียงแล้ว หยิบตัวถัดไปมาถือไว้" },
        { en: "While the item to its left is bigger, shift that item one step right.", th: "ตราบใดที่ตัวทางซ้ายใหญ่กว่า ให้เลื่อนตัวนั้นไปทางขวาหนึ่งช่อง" },
        { en: "Check j >= 0 first, so you never fall off the front of the list.", th: "เช็ก j >= 0 ก่อน จะได้ไม่หลุดหน้าลิสต์" },
        { en: "Drop the held item into the gap at j + 1.", th: "วางตัวที่ถือไว้ลงในช่องว่างที่ j + 1" },
      ],
      example: 'cards = [2, 5, 9, 4]\nitem = cards[3]\nj = 2\nwhile j >= 0 and cards[j] > item:\n    j -= 1\nprint("goes after position", j)  # 0',
    },
    task: {
      en: "Exam papers arrive with numbers in any order. Write insertion_sort(papers) to sort the list itself with insertion sort. Return how many times you shifted an item right.\ninsertion_sort([31, 12, 25, 8]) makes 5 shifts.\nUse a while loop. No sorted() or .sort().",
      th: "กระดาษข้อสอบมาถึงแบบเลขไม่เรียง เขียน insertion_sort(papers) เรียงลิสต์เดิมด้วยการเรียงแบบแทรก แล้วคืนจำนวนครั้งที่เลื่อนของไปทางขวา\ninsertion_sort([31, 12, 25, 8]) เลื่อน 5 ครั้ง\nใช้ลูป while ห้ามใช้ sorted() และ .sort()",
    },
    starter: "def insertion_sort(papers):\n    shifts = 0\n    for i in range(1, len(papers)):\n        item = papers[i]\n        # slide item left into place\n    return shifts\n",
    tests: [
      { kind: "call", call: "insertion_sort([31, 12, 25, 8])", expect: "5" },
      { kind: "assert", label: { en: "Sorts [31, 12, 25, 8]", th: "เรียง [31, 12, 25, 8] ได้" }, code: sortsInPlace("insertion_sort", "[31, 12, 25, 8]") },
      { kind: "call", call: "insertion_sort([1, 2, 3, 4, 5])", expect: "0", hidden: true },
      { kind: "call", call: "insertion_sort([4, 3, 2, 1])", expect: "6", hidden: true },
      { kind: "assert", label: { en: "Sorts [3, 1]", th: "เรียง [3, 1] ได้" }, code: sortsInPlace("insertion_sort", "[3, 1]"), hidden: true },
      { kind: "assert", label: { en: "Sorts a longer list", th: "เรียงลิสต์ที่ยาวขึ้นได้" }, code: sortsInPlace("insertion_sort", "[5, 2, 9, 1, 5, 6]"), hidden: true },
    ],
    mustUse: [{ key: "While", label: { en: "a while loop", th: "ลูป while" } }],
    mustNotUse: [NO_SORTED, NO_SORT],
    optimalLines: 11,
    reference: INSERTION + "\n",
    wrongs: [
      "def insertion_sort(papers):\n    shifts = 0\n    for i in range(1, len(papers)):\n        item = papers[i]\n        j = i - 1\n        while j > 0 and papers[j] > item:\n            papers[j + 1] = papers[j]\n            j -= 1\n            shifts += 1\n        papers[j + 1] = item\n    return shifts\n",
      "def insertion_sort(papers):\n    shifts = 0\n    for i in range(1, len(papers)):\n        item = papers[i]\n        j = i - 1\n        while j >= 0 and papers[j] > papers[i]:\n            papers[j + 1] = papers[j]\n            j -= 1\n            shifts += 1\n        papers[j + 1] = item\n    return shifts\n",
      "def insertion_sort(papers):\n    shifts = 0\n    for i in range(1, len(papers)):\n        item = papers[i]\n        j = i - 1\n        while j >= 0 and papers[j] > item:\n            papers[j + 1] = papers[j]\n            j -= 1\n            shifts += 1\n        papers[j] = item\n    return shifts\n",
    ],
    intro: {
      en: "The teacher drops exam papers on the desk one by one. Slide each new paper into the right place in the pile.",
      th: "คุณครูวางกระดาษข้อสอบบนโต๊ะทีละแผ่น เลื่อนแผ่นใหม่แต่ละแผ่นให้เข้าที่ในกอง",
    },
    win: { en: "The pile is in order, and you know how many shifts it took!", th: "กองกระดาษเรียงแล้ว และรู้ด้วยว่าเลื่อนไปกี่ครั้ง!" },
    lesson: {
      en: "Insertion sort grows a sorted part on the left. It is very fast when the list is almost sorted already.",
      th: "การเรียงแบบแทรกขยายส่วนที่เรียงแล้วทางซ้ายทีละตัว เร็วมากเมื่อลิสต์เกือบเรียงอยู่แล้ว",
    },
    hints: [
      { en: "Start with j = i - 1. Loop while j >= 0 and papers[j] > item.", th: "เริ่มที่ j = i - 1 แล้ววนขณะที่ j >= 0 and papers[j] > item" },
      { en: "Inside: papers[j + 1] = papers[j], j -= 1, shifts += 1. After the loop: papers[j + 1] = item.", th: "ข้างใน: papers[j + 1] = papers[j], j -= 1, shifts += 1 หลังลูป: papers[j + 1] = item" },
      { en: INSERTION, th: INSERTION },
    ],
  },
  {
    id: "g8-sort-05-leaderboard",
    title: { en: "Sports Day Leaderboard", th: "กระดานคะแนนวันกีฬาสี" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Sorting records by a key", th: "เรียงข้อมูลตามคีย์" },
      points: [
        { en: "Each student is a pair: [\"Ton\", 95]. pair[0] is the name, pair[1] is the score.", th: "นักเรียนแต่ละคนเป็นคู่: [\"Ton\", 95] โดย pair[0] คือชื่อ และ pair[1] คือคะแนน" },
        { en: "Sort by comparing the scores, but move the whole pair.", th: "เรียงโดยเทียบคะแนน แต่ย้ายทั้งคู่ไปด้วยกัน" },
        { en: "Highest first means you flip the comparison.", th: "อยากให้มากสุดอยู่ก่อน ก็กลับเครื่องหมายเปรียบเทียบ" },
        { en: "items[:] makes a copy, so the original list stays the same.", th: "items[:] ทำสำเนา ลิสต์เดิมจะได้ไม่เปลี่ยน" },
      ],
      example: 'fruit = [["mango", 30], ["durian", 150]]\ncopy = fruit[:]\nif copy[0][1] < copy[1][1]:\n    print(copy[1][0], "costs more")',
    },
    task: {
      en: "students is a list of [name, score]. Write leaderboard(students). Return a new list of lines like \"1. Ton 95\", highest score first.\nIf two scores tie, keep the order they had in the list.\nDo not change students. No sorted(), .sort(), max() or min().",
      th: "students คือลิสต์ของ [ชื่อ, คะแนน] เขียน leaderboard(students) ให้คืนลิสต์ใหม่ของบรรทัดแบบ \"1. Ton 95\" คะแนนมากสุดอยู่ก่อน\nถ้าคะแนนเท่ากัน ให้คงลำดับเดิมในลิสต์\nห้ามแก้ students และห้ามใช้ sorted(), .sort(), max(), min()",
    },
    setup: 'students = [["Mali", 82], ["Ton", 95], ["Ploy", 88], ["Beam", 82], ["Nok", 91]]',
    starter: "# students is made for you\ndef leaderboard(students):\n    lines = []\n    return lines\n\nprint(leaderboard(students))\n",
    tests: [
      { kind: "call", call: "leaderboard(students)", expect: '["1. Ton 95", "2. Nok 91", "3. Ploy 88", "4. Mali 82", "5. Beam 82"]' },
      {
        kind: "assert",
        label: { en: "students is not changed", th: "ไม่แก้ลิสต์ students" },
        code: 'before = [list(s) for s in students]\nleaderboard(students)\nassert students == before, "leaderboard changed the students list. Sort a copy!"',
      },
      { kind: "call", call: 'leaderboard([["Fah", 70], ["Gun", 70], ["Ice", 99]])', expect: '["1. Ice 99", "2. Fah 70", "3. Gun 70"]', hidden: true },
      { kind: "call", call: 'leaderboard([["Jay", 50]])', expect: '["1. Jay 50"]', hidden: true },
      { kind: "call", call: "leaderboard([])", expect: "[]", hidden: true },
      {
        kind: "call",
        call: 'leaderboard([["A", 1], ["B", 2], ["C", 3], ["D", 4]])',
        expect: '["1. D 4", "2. C 3", "3. B 2", "4. A 1"]',
        hidden: true,
      },
    ],
    mustNotUse: [NO_SORTED, NO_SORT, NO_MAX, NO_MIN],
    optimalLines: 13,
    reference: LEADERBOARD + "\n",
    wrongs: [
      LEADERBOARD.replace("board[j][1] < item[1]", "board[j][1] <= item[1]") + "\n",
      LEADERBOARD.replace("board[j][1] < item[1]", "board[j][1] > item[1]") + "\n",
      LEADERBOARD.replace("board = students[:]", "board = students") + "\n",
    ],
    intro: {
      en: "Boss time! Sports day is over. Build the leaderboard, best score first, without messing up the score sheet.",
      th: "ด่านบอส! วันกีฬาสีจบแล้ว สร้างกระดานคะแนน คะแนนสูงสุดอยู่บน โดยไม่ทำให้ใบคะแนนเดิมเสีย",
    },
    win: { en: "The leaderboard is up! Fair ties, and the score sheet is safe.", th: "กระดานคะแนนขึ้นแล้ว! คะแนนเท่ากันก็ยุติธรรม และใบคะแนนเดิมยังอยู่ครบ" },
    lesson: {
      en: "To sort records, compare one field (the key) and move the whole record. A strict comparison keeps ties in their old order.",
      th: "จะเรียงข้อมูล ให้เทียบช่องเดียว (คีย์) แล้วย้ายทั้งก้อน การเปรียบเทียบแบบไม่มีเท่ากับจะคงลำดับเดิมของคะแนนที่เท่ากัน",
    },
    hints: [
      { en: "Copy first: board = students[:]. Then insertion sort the copy, comparing board[j][1] with item[1].", th: "ทำสำเนาก่อน: board = students[:] แล้วเรียงแบบแทรกบนสำเนา โดยเทียบ board[j][1] กับ item[1]" },
      { en: "Use < (not <=) so equal scores keep their order. Then build f\"{k + 1}. {name} {score}\" lines.", th: "ใช้ < (ไม่ใช่ <=) คะแนนเท่ากันจะคงลำดับเดิม แล้วสร้างบรรทัด f\"{k + 1}. {name} {score}\"" },
      { en: LEADERBOARD, th: LEADERBOARD },
    ],
  },
];
