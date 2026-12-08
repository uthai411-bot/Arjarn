// Grade 10 · Island 1 · Algorithm Ascent (puzzle): trace the standard GCSE algorithms by hand —
// bubble sort passes, insertion sort steps, merge sort split/merge order, binary search
// midpoints vs linear search (สสวท. ม.4 อัลกอริทึม; AQA 8525 / OCR J277 3.1 / 2.1 standard
// searching and sorting algorithms). Every computable round has a `py` program that runs the
// real algorithm and prints the answer.
import type { PuzzleLevelData } from "../../puzzleLevels";

/** Python: bubble sort that records the list (and swap count) after every pass. Each pass
 *  stops one pair earlier; the sort stops after a pass with no swaps. */
const BUBBLE = `def bubble_passes(a):
    a = list(a)
    passes = []
    n = len(a)
    for p in range(n - 1):
        swaps = 0
        for i in range(n - 1 - p):
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
                swaps += 1
        passes.append((list(a), swaps))
        if swaps == 0:
            break
    return passes

def show(a):
    print(", ".join(str(x) for x in a))
`;

/** Python: insertion sort that records the list (and shift count) after each pass. */
const INSERTION = `def insertion_steps(a):
    a = list(a)
    steps = []
    for i in range(1, len(a)):
        item = a[i]
        j = i - 1
        shifts = 0
        while j >= 0 and a[j] > item:
            a[j + 1] = a[j]
            j -= 1
            shifts += 1
        a[j + 1] = item
        steps.append((list(a), shifts))
    return steps

def show(a):
    print(", ".join(str(x) for x in a))
`;

/** Python: top-down merge sort (left half first) that logs every split and merge. */
const MERGE = `log = []
comparisons = [0]

def merge(left, right):
    out = []
    i = j = 0
    while i < len(left) and j < len(right):
        comparisons[0] += 1
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    return out + left[i:] + right[j:]

def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    log.append(f"Split {a} into {a[:mid]} and {a[mid:]}")
    left = merge_sort(a[:mid])
    right = merge_sort(a[mid:])
    out = merge(left, right)
    log.append(f"Merge {left} and {right} into {out}")
    return out

def show(a):
    print(", ".join(str(x) for x in a))
`;

/** Python: binary search with mid = (low + high) // 2, returning the values it checks. */
const BINARY = `def midpoints(a, target):
    low, high = 0, len(a) - 1
    seen = []
    while low <= high:
        mid = (low + high) // 2
        seen.append(a[mid])
        if a[mid] == target:
            break
        if a[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return seen

def linear_checks(a, target):
    checks = 0
    for x in a:
        checks += 1
        if x == target:
            break
    return checks

def show(a):
    print(", ".join(str(x) for x in a))
`;

const SHELF = "[3, 8, 12, 17, 21, 26, 30, 35, 41, 47, 52]";

export const ALGORITHM_ASCENT: PuzzleLevelData[] = [
  {
    id: "g10-algo-01-bubble-passes",
    title: { en: "Bubble Base Camp", th: "แคมป์ฐานบับเบิล" },
    difficulty: 1,
    learn: {
      title: { en: "Tracing bubble sort pass by pass", th: "ไล่การเรียงแบบบับเบิลทีละรอบ" },
      points: [
        { en: "A pass compares each pair of neighbours from left to right, and swaps them if they are in the wrong order.", th: "หนึ่งรอบ (pass) คือเทียบตัวที่อยู่ติดกันทีละคู่จากซ้ายไปขวา ถ้าลำดับผิดก็สลับ" },
        { en: "After pass 1, the biggest item is at the end. Each pass can stop one pair earlier.", th: "หลังรอบที่ 1 ตัวที่ใหญ่ที่สุดจะอยู่ท้ายสุด รอบถัดไปจึงหยุดก่อนได้หนึ่งคู่" },
        { en: "If a pass makes no swaps, the list is sorted and the algorithm stops.", th: "ถ้ารอบไหนไม่มีการสลับเลย แปลว่าเรียงเสร็จแล้ว อัลกอริทึมก็หยุด" },
        { en: "In an exam, write the whole list after each pass.", th: "ในข้อสอบ ให้เขียนลิสต์ทั้งหมดหลังจบแต่ละรอบ" },
      ],
      example: "[5, 2, 4]\ncompare 5,2 → swap → [2, 5, 4]\ncompare 5,4 → swap → [2, 4, 5]\nafter pass 1: [2, 4, 5]",
    },
    rounds: [
      {
        kind: "input",
        prompt: {
          en: "Bubble sort [6, 2, 9, 4, 1], smallest first. What is the list after pass 1?",
          th: "เรียง [6, 2, 9, 4, 1] จากน้อยไปมากด้วยการเรียงแบบบับเบิล หลังรอบที่ 1 ลิสต์เป็นอย่างไร?",
        },
        answer: "2, 6, 4, 1, 9",
        placeholder: { en: "e.g. 1, 2, 3, 4, 5", th: "เช่น 1, 2, 3, 4, 5" },
        explain: {
          en: "6>2 swap, 6<9 keep, 9>4 swap, 9>1 swap. The 9 bubbles to the end: 2, 6, 4, 1, 9.",
          th: "6>2 สลับ, 6<9 ไม่สลับ, 9>4 สลับ, 9>1 สลับ เลข 9 ลอยไปท้ายสุด: 2, 6, 4, 1, 9",
        },
        hint: { en: "Compare 6 and 2 first. Then carry on with the next pair.", th: "เทียบ 6 กับ 2 ก่อน แล้วไล่คู่ถัดไป" },
        py: BUBBLE + "show(bubble_passes([6, 2, 9, 4, 1])[0][0])",
      },
      {
        kind: "input",
        prompt: { en: "Carry on. What is the list after pass 2?", th: "ทำต่อ หลังรอบที่ 2 ลิสต์เป็นอย่างไร?" },
        answer: "2, 4, 1, 6, 9",
        placeholder: { en: "e.g. 1, 2, 3, 4, 5", th: "เช่น 1, 2, 3, 4, 5" },
        explain: {
          en: "Start from 2, 6, 4, 1, 9. 2<6 keep, 6>4 swap, 6>1 swap. Now 6 and 9 are both in place.",
          th: "เริ่มจาก 2, 6, 4, 1, 9: 2<6 ไม่สลับ, 6>4 สลับ, 6>1 สลับ ตอนนี้ 6 และ 9 เข้าที่แล้ว",
        },
        py: BUBBLE + "show(bubble_passes([6, 2, 9, 4, 1])[1][0])",
      },
      {
        kind: "input",
        prompt: { en: "How many swaps did pass 1 make?", th: "รอบที่ 1 สลับไปกี่ครั้ง?" },
        answer: "3",
        explain: {
          en: "Swaps: 6↔2, 9↔4 and 9↔1. The pair 6, 9 was already in order. That is 3 swaps.",
          th: "สลับ 6↔2, 9↔4 และ 9↔1 ส่วนคู่ 6, 9 เรียงถูกอยู่แล้ว รวม 3 ครั้ง",
        },
        py: BUBBLE + "print(bubble_passes([6, 2, 9, 4, 1])[0][1])",
      },
      {
        kind: "input",
        prompt: {
          en: "Bubble sort [3, 1, 2, 4, 5]. How many passes does it make, counting the last pass that has no swaps?",
          th: "เรียง [3, 1, 2, 4, 5] แบบบับเบิล ทำทั้งหมดกี่รอบ? (นับรอบสุดท้ายที่ไม่มีการสลับด้วย)",
        },
        answer: "2",
        explain: {
          en: "Pass 1 gives 1, 2, 3, 4, 5. Pass 2 makes no swaps, so the sort knows it is done and stops.",
          th: "รอบที่ 1 ได้ 1, 2, 3, 4, 5 รอบที่ 2 ไม่มีการสลับ อัลกอริทึมจึงรู้ว่าเรียงเสร็จแล้วและหยุด",
        },
        hint: { en: "A pass with no swaps proves the list is sorted.", th: "รอบที่ไม่มีการสลับเลย คือหลักฐานว่าเรียงเสร็จแล้ว" },
        py: BUBBLE + "print(len(bubble_passes([3, 1, 2, 4, 5])))",
      },
      {
        kind: "choice",
        prompt: { en: "What is always true after pass 1 of bubble sort?", th: "ข้อใดเป็นจริงเสมอหลังรอบที่ 1 ของการเรียงแบบบับเบิล?" },
        options: [
          "The biggest item is at the end",
          "The smallest item is at the front",
          "The whole list is sorted",
          "Every item has moved",
        ],
        answer: 0,
        explain: {
          en: "The biggest item wins every comparison, so it is carried all the way to the end. Small items only move one place left per pass.",
          th: "ตัวที่ใหญ่ที่สุดชนะทุกการเทียบ จึงถูกพาไปจนถึงท้ายสุด ส่วนตัวเล็กขยับไปทางซ้ายได้แค่รอบละหนึ่งช่อง",
        },
      },
    ],
    intro: {
      en: "Welcome to Algorithm Ascent! Examiners love asking you to trace sorts by hand. Let's start with bubble sort.",
      th: "ยินดีต้อนรับสู่ทางขึ้นเขาอัลกอริทึม! ข้อสอบชอบให้ไล่การเรียงด้วยมือ เริ่มจากการเรียงแบบบับเบิลกัน",
    },
    win: { en: "You traced bubble sort like a pro!", th: "เราไล่การเรียงแบบบับเบิลได้อย่างมือโปร!" },
    lesson: {
      en: "Bubble sort compares neighbours and swaps them. Each pass fixes one more item at the end. No swaps means done.",
      th: "การเรียงแบบบับเบิลเทียบตัวที่ติดกันแล้วสลับ แต่ละรอบจัดตัวท้ายเข้าที่เพิ่มหนึ่งตัว ไม่มีการสลับแปลว่าเสร็จ",
    },
  },
  {
    id: "g10-algo-02-insertion-steps",
    title: { en: "Insertion Ledge", th: "ชะง่อนผาการแทรก" },
    difficulty: 2,
    learn: {
      title: { en: "Tracing insertion sort", th: "ไล่การเรียงแบบแทรก" },
      points: [
        { en: "The left part is a sorted list. Each pass takes the next item and inserts it into that sorted part.", th: "ส่วนซ้ายคือลิสต์ที่เรียงแล้ว แต่ละรอบหยิบตัวถัดไปมาแทรกลงในส่วนที่เรียงแล้วนั้น" },
        { en: "Bigger items in the sorted part shift one place right to make a gap.", th: "ตัวที่ใหญ่กว่าในส่วนที่เรียงแล้ว จะเลื่อนไปทางขวาหนึ่งช่องเพื่อเปิดช่องว่าง" },
        { en: "A list of n items needs n - 1 passes. Pass 1 inserts the second item.", th: "ลิสต์ n ตัวต้องทำ n - 1 รอบ รอบที่ 1 แทรกตัวที่สอง" },
        { en: "A nearly sorted list needs very few shifts, so insertion sort is quick on it.", th: "ลิสต์ที่เกือบเรียงแล้วต้องเลื่อนน้อยมาก การเรียงแบบแทรกจึงเร็วกับลิสต์แบบนี้" },
      ],
      example: "[4, 9, 2]\npass 1: insert 9 → [4, 9, 2]   (0 shifts)\npass 2: insert 2 → [2, 4, 9]   (2 shifts)",
    },
    rounds: [
      {
        kind: "input",
        prompt: {
          en: "Insertion sort [5, 8, 3, 7, 1], smallest first. What is the list after pass 2?",
          th: "เรียง [5, 8, 3, 7, 1] จากน้อยไปมากด้วยการเรียงแบบแทรก หลังรอบที่ 2 ลิสต์เป็นอย่างไร?",
        },
        answer: "3, 5, 8, 7, 1",
        placeholder: { en: "e.g. 1, 2, 3, 4, 5", th: "เช่น 1, 2, 3, 4, 5" },
        explain: {
          en: "Pass 1 inserts 8 after 5 (no move). Pass 2 inserts 3: 8 and 5 shift right, 3 goes to the front.",
          th: "รอบที่ 1 แทรก 8 ต่อจาก 5 (ไม่ต้องเลื่อน) รอบที่ 2 แทรก 3: 8 และ 5 เลื่อนไปขวา แล้ว 3 ไปอยู่หน้าสุด",
        },
        py: INSERTION + "show(insertion_steps([5, 8, 3, 7, 1])[1][0])",
      },
      {
        kind: "input",
        prompt: { en: "In pass 4, the 1 is inserted. How many items shift right?", th: "ในรอบที่ 4 แทรกเลข 1 มีกี่ตัวที่ต้องเลื่อนไปทางขวา?" },
        answer: "4",
        explain: {
          en: "Before pass 4 the list is 3, 5, 7, 8, 1. All four sorted items are bigger than 1, so all four shift.",
          th: "ก่อนรอบที่ 4 ลิสต์คือ 3, 5, 7, 8, 1 ทั้งสี่ตัวที่เรียงแล้วใหญ่กว่า 1 จึงต้องเลื่อนทั้งสี่ตัว",
        },
        py: INSERTION + "print(insertion_steps([5, 8, 3, 7, 1])[3][1])",
      },
      {
        kind: "input",
        prompt: { en: "How many shifts does the whole sort make?", th: "ทั้งการเรียงนี้ต้องเลื่อนทั้งหมดกี่ครั้ง?" },
        answer: "7",
        explain: {
          en: "Pass 1: 0 shifts. Pass 2: 2. Pass 3 (insert 7): 1. Pass 4: 4. Total 0 + 2 + 1 + 4 = 7.",
          th: "รอบที่ 1: 0 ครั้ง รอบที่ 2: 2 ครั้ง รอบที่ 3 (แทรก 7): 1 ครั้ง รอบที่ 4: 4 ครั้ง รวม 0 + 2 + 1 + 4 = 7",
        },
        hint: { en: "Count the shifts in each pass, then add them up.", th: "นับการเลื่อนในแต่ละรอบ แล้วรวมกัน" },
        py: INSERTION + "print(sum(s for _, s in insertion_steps([5, 8, 3, 7, 1])))",
      },
      {
        kind: "order",
        prompt: {
          en: "Insertion sort [4, 2, 3, 1]. Put the lists in the order the sort makes them, starting list first.",
          th: "เรียง [4, 2, 3, 1] แบบแทรก เรียงลิสต์ตามลำดับที่การเรียงสร้างขึ้น เริ่มจากลิสต์ตั้งต้น",
        },
        items: ["[4, 2, 3, 1]", "[2, 4, 3, 1]", "[2, 3, 4, 1]", "[1, 2, 3, 4]"],
        explain: {
          en: "Each pass grows the sorted part on the left by one: insert 2, then 3, then 1.",
          th: "แต่ละรอบส่วนที่เรียงแล้วทางซ้ายจะยาวขึ้นหนึ่งตัว: แทรก 2 แล้ว 3 แล้ว 1",
        },
        py: INSERTION + "start = [4, 2, 3, 1]\nprint(start)\nfor lst, _ in insertion_steps(start):\n    print(lst)",
      },
      {
        kind: "choice",
        prompt: { en: "Which list makes insertion sort do the fewest shifts?", th: "ลิสต์ใดทำให้การเรียงแบบแทรกเลื่อนน้อยที่สุด?" },
        options: ["[1, 2, 3, 5, 4]", "[5, 4, 3, 2, 1]", "[3, 1, 4, 5, 2]", "[2, 1, 5, 4, 3]"],
        answer: 0,
        explain: {
          en: "[1, 2, 3, 5, 4] is nearly sorted: only one shift. A reversed list is the worst case: every item shifts all the way.",
          th: "[1, 2, 3, 5, 4] เกือบเรียงแล้ว เลื่อนแค่ครั้งเดียว ส่วนลิสต์ที่เรียงกลับด้านเป็นกรณีแย่ที่สุด ทุกตัวต้องเลื่อนไปจนสุด",
        },
        py:
          INSERTION +
          "lists = [[1, 2, 3, 5, 4], [5, 4, 3, 2, 1], [3, 1, 4, 5, 2], [2, 1, 5, 4, 3]]\nprint(min(lists, key=lambda l: sum(s for _, s in insertion_steps(l))))",
      },
    ],
    intro: {
      en: "Up to the Insertion Ledge! Sort like you sort playing cards in your hand: one card at a time.",
      th: "ขึ้นมาถึงชะง่อนผาการแทรกแล้ว! เรียงเหมือนจัดไพ่ในมือ ทีละใบ",
    },
    win: { en: "Every item slid into place!", th: "ทุกตัวเลื่อนเข้าที่เรียบร้อย!" },
    lesson: {
      en: "Insertion sort inserts each item into the sorted part on the left. It is fast when the list is nearly sorted.",
      th: "การเรียงแบบแทรกนำแต่ละตัวไปแทรกในส่วนที่เรียงแล้วทางซ้าย ทำงานเร็วเมื่อลิสต์เกือบเรียงแล้ว",
    },
  },
  {
    id: "g10-algo-03-merge-order",
    title: { en: "Merge Pass", th: "ช่องเขาการผสาน" },
    difficulty: 3,
    learn: {
      title: { en: "Merge sort: split, then merge", th: "การเรียงแบบผสาน: แบ่ง แล้วผสาน" },
      points: [
        { en: "Split the list in half again and again until every list has 1 item. A 1-item list is already sorted.", th: "แบ่งลิสต์ครึ่งหนึ่งซ้ำไปเรื่อยๆ จนทุกลิสต์มี 1 ตัว ลิสต์ 1 ตัวถือว่าเรียงแล้ว" },
        { en: "Merge two sorted lists by comparing their front items and taking the smaller one each time.", th: "ผสานลิสต์ที่เรียงแล้วสองลิสต์ โดยเทียบตัวหน้าสุดของทั้งคู่ แล้วหยิบตัวที่เล็กกว่าทุกครั้ง" },
        { en: "When one list runs out, copy the rest of the other list. No more comparisons needed.", th: "เมื่อลิสต์หนึ่งหมด ให้คัดลอกที่เหลือของอีกลิสต์ต่อท้าย ไม่ต้องเทียบอีก" },
        { en: "Here the left half is always finished before the right half starts. With an odd length, the right half gets the extra item.", th: "ในที่นี้ครึ่งซ้ายทำจนเสร็จก่อนเริ่มครึ่งขวาเสมอ ถ้าความยาวเป็นเลขคี่ ครึ่งขวาได้ตัวที่เกินไป" },
      ],
      example: "merge [1, 6] and [4, 5]\n1<4 → 1 · 6>4 → 4 · 6>5 → 5 · copy 6\n→ [1, 4, 5, 6]",
    },
    rounds: [
      {
        kind: "order",
        prompt: {
          en: "Merge sort [7, 3, 9, 2]. Put the steps in order. It finishes the left half before the right half.",
          th: "เรียง [7, 3, 9, 2] แบบผสาน เรียงขั้นตอนให้ถูก โดยทำครึ่งซ้ายให้เสร็จก่อนครึ่งขวา",
        },
        items: [
          "Split [7, 3, 9, 2] into [7, 3] and [9, 2]",
          "Split [7, 3] into [7] and [3]",
          "Merge [7] and [3] into [3, 7]",
          "Split [9, 2] into [9] and [2]",
          "Merge [9] and [2] into [2, 9]",
          "Merge [3, 7] and [2, 9] into [2, 3, 7, 9]",
        ],
        explain: {
          en: "Merge sort is recursive: it sorts the whole left half (split and merge) before it touches the right half. The big merge comes last.",
          th: "การเรียงแบบผสานเป็นแบบเรียกซ้ำ: เรียงครึ่งซ้ายทั้งหมด (แบ่งและผสาน) ก่อนแตะครึ่งขวา การผสานใหญ่จึงมาเป็นขั้นสุดท้าย",
        },
        py: MERGE + "merge_sort([7, 3, 9, 2])\nfor step in log:\n    print(step)",
      },
      {
        kind: "input",
        prompt: { en: "Merge [2, 5, 8] and [3, 4, 9]. What is the merged list?", th: "ผสาน [2, 5, 8] กับ [3, 4, 9] ได้ลิสต์อะไร?" },
        answer: "2, 3, 4, 5, 8, 9",
        placeholder: { en: "e.g. 1, 2, 3, 4, 5, 6", th: "เช่น 1, 2, 3, 4, 5, 6" },
        explain: {
          en: "Take the smaller front item each time: 2, 3, 4, 5, 8. Then the left list is empty, so copy the 9.",
          th: "หยิบตัวหน้าที่เล็กกว่าทุกครั้ง: 2, 3, 4, 5, 8 แล้วลิสต์ซ้ายหมด จึงคัดลอก 9 ต่อท้าย",
        },
        py: MERGE + "show(merge([2, 5, 8], [3, 4, 9]))",
      },
      {
        kind: "input",
        prompt: { en: "How many comparisons did that merge make?", th: "การผสานนั้นเทียบกันไปกี่ครั้ง?" },
        answer: "5",
        explain: {
          en: "2v3, 5v3, 5v4, 5v9, 8v9: five comparisons. The last item, 9, was copied without comparing.",
          th: "2กับ3, 5กับ3, 5กับ4, 5กับ9, 8กับ9: ห้าครั้ง ตัวสุดท้ายคือ 9 คัดลอกมาโดยไม่ต้องเทียบ",
        },
        hint: { en: "Count one comparison for every item taken while both lists still have items.", th: "นับหนึ่งครั้งทุกครั้งที่หยิบตัวออกมา ตอนที่ทั้งสองลิสต์ยังมีของอยู่" },
        py: MERGE + "merge([2, 5, 8], [3, 4, 9])\nprint(comparisons[0])",
      },
      {
        kind: "choice",
        prompt: {
          en: "Merge sort [6, 1, 5, 3, 8, 2, 7, 4]. What does the very first merge make?",
          th: "เรียง [6, 1, 5, 3, 8, 2, 7, 4] แบบผสาน การผสานครั้งแรกสุดได้ลิสต์อะไร?",
        },
        options: ["[1, 6]", "[3, 5]", "[1, 3, 5, 6]", "[1, 2, 3, 4, 5, 6, 7, 8]"],
        answer: 0,
        explain: {
          en: "It splits down the left side first: [6, 1, 5, 3] → [6, 1] → [6] and [1]. The first merge joins those two: [1, 6].",
          th: "มันแบ่งทางซ้ายลงไปก่อน: [6, 1, 5, 3] → [6, 1] → [6] กับ [1] การผสานครั้งแรกจึงรวมสองตัวนี้ได้ [1, 6]",
        },
        py: MERGE + "merge_sort([6, 1, 5, 3, 8, 2, 7, 4])\nfirst = [s for s in log if s.startswith('Merge')][0]\nprint(first.split(' into ')[1])",
      },
      {
        kind: "input",
        prompt: {
          en: "A list has 16 items. How many levels of halving until every list has 1 item?",
          th: "ลิสต์มี 16 ตัว ต้องแบ่งครึ่งกี่ชั้นจนทุกลิสต์เหลือ 1 ตัว?",
        },
        answer: "4",
        explain: {
          en: "16 → 8 → 4 → 2 → 1: four levels. Each level of merging touches all 16 items, so merge sort does about 16 × 4 steps.",
          th: "16 → 8 → 4 → 2 → 1: สี่ชั้น การผสานแต่ละชั้นแตะของครบทั้ง 16 ตัว การเรียงแบบผสานจึงใช้ราว 16 × 4 ขั้น",
        },
        py: "n = 16\nlevels = 0\nwhile n > 1:\n    n //= 2\n    levels += 1\nprint(levels)",
      },
      {
        kind: "choice",
        prompt: { en: "What is a disadvantage of merge sort compared with bubble sort?", th: "ข้อเสียของการเรียงแบบผสานเมื่อเทียบกับการเรียงแบบบับเบิลคืออะไร?" },
        options: [
          "It needs extra memory to hold the merged lists",
          "It is slower on big lists",
          "It only works on numbers",
          "It cannot sort a list with an odd length",
        ],
        answer: 0,
        explain: {
          en: "Merge sort is much faster on big lists, but it builds new lists while merging, so it uses more memory. Bubble sort sorts in place.",
          th: "การเรียงแบบผสานเร็วกว่ามากกับลิสต์ใหญ่ แต่ต้องสร้างลิสต์ใหม่ตอนผสาน จึงใช้หน่วยความจำมากกว่า ส่วนบับเบิลเรียงในลิสต์เดิมได้เลย",
        },
      },
    ],
    intro: {
      en: "Merge Pass! Here big lists are split into tiny ones, then merged back together in order.",
      th: "ช่องเขาการผสาน! ที่นี่ลิสต์ใหญ่ถูกแบ่งเป็นลิสต์จิ๋ว แล้วผสานกลับคืนอย่างเป็นระเบียบ",
    },
    win: { en: "Split, merge, sorted! You traced merge sort.", th: "แบ่ง ผสาน เรียงเสร็จ! เราไล่การเรียงแบบผสานได้แล้ว" },
    lesson: {
      en: "Merge sort splits until lists have one item, then merges pairs of sorted lists. Fast, but it needs extra memory.",
      th: "การเรียงแบบผสานแบ่งจนลิสต์เหลือตัวเดียว แล้วผสานลิสต์ที่เรียงแล้วทีละคู่ เร็ว แต่ใช้หน่วยความจำเพิ่ม",
    },
  },
  {
    id: "g10-algo-04-midpoints",
    title: { en: "Search Switchback", th: "ทางคดเคี้ยวแห่งการค้นหา" },
    difficulty: 4,
    learn: {
      title: { en: "Binary search midpoints", th: "จุดกึ่งกลางของการค้นหาแบบทวิภาค" },
      points: [
        { en: "Positions start at 0. low = 0, high = the last position.", th: "ตำแหน่งเริ่มที่ 0 ให้ low = 0 และ high = ตำแหน่งสุดท้าย" },
        { en: "mid = (low + high) // 2, rounded down. Check the item at mid.", th: "mid = (low + high) // 2 ปัดลง แล้วตรวจตัวที่ตำแหน่ง mid" },
        { en: "Too small: low = mid + 1. Too big: high = mid - 1. Stop when found, or when low > high.", th: "ถ้าเล็กไป: low = mid + 1 ถ้าใหญ่ไป: high = mid - 1 หยุดเมื่อเจอ หรือเมื่อ low > high" },
        { en: "Binary search only works on a sorted list. Linear search checks from the front and works on any list.", th: "การค้นหาแบบทวิภาคใช้ได้กับลิสต์ที่เรียงแล้วเท่านั้น ส่วนการค้นหาแบบลำดับตรวจจากหน้าสุดและใช้ได้กับทุกลิสต์" },
      ],
      example: "[2, 4, 6, 8, 10, 12, 14], find 12\nmid 3 → 8 (too small) → low = 4\nmid 5 → 12 found",
    },
    rounds: [
      {
        kind: "input",
        prompt: {
          en: `Sorted list: ${SHELF}. Binary search for 35. Which value is checked first?`,
          th: `ลิสต์ที่เรียงแล้ว: ${SHELF} ค้นหา 35 แบบทวิภาค ตัวแรกที่ถูกตรวจคือค่าใด?`,
        },
        answer: "26",
        explain: {
          en: "11 items: low = 0, high = 10. mid = (0 + 10) // 2 = 5. Position 5 holds 26.",
          th: "มี 11 ตัว: low = 0, high = 10 ได้ mid = (0 + 10) // 2 = 5 ตำแหน่งที่ 5 คือ 26",
        },
        py: BINARY + `print(midpoints(${SHELF}, 35)[0])`,
      },
      {
        kind: "input",
        prompt: { en: "Keep going. Type every value checked while searching for 35, in order.", th: "ทำต่อ พิมพ์ทุกค่าที่ถูกตรวจระหว่างค้นหา 35 ตามลำดับ" },
        answer: "26, 41, 30, 35",
        placeholder: { en: "e.g. 10, 20, 30", th: "เช่น 10, 20, 30" },
        explain: {
          en: "26 too small → low 6, mid 8 = 41. Too big → high 7, mid 6 = 30. Too small → low 7, mid 7 = 35. Found!",
          th: "26 เล็กไป → low 6, mid 8 = 41 ใหญ่ไป → high 7, mid 6 = 30 เล็กไป → low 7, mid 7 = 35 เจอแล้ว!",
        },
        hint: { en: "After each check, move low or high, then work out the new mid.", th: "หลังตรวจแต่ละครั้ง ขยับ low หรือ high แล้วคำนวณ mid ใหม่" },
        py: BINARY + `show(midpoints(${SHELF}, 35))`,
      },
      {
        kind: "input",
        prompt: {
          en: "Now search for 13, which is NOT in the list. How many values are checked before the search gives up?",
          th: "ทีนี้ค้นหา 13 ซึ่งไม่มีในลิสต์ ต้องตรวจกี่ค่าก่อนที่การค้นหาจะยอมแพ้?",
        },
        answer: "3",
        explain: {
          en: "26 (too big) → 12 (too small) → 17 (too big). Now low is 3 and high is 2. low > high, so 13 is not there.",
          th: "26 (ใหญ่ไป) → 12 (เล็กไป) → 17 (ใหญ่ไป) ตอนนี้ low = 3 และ high = 2 low > high จึงสรุปได้ว่าไม่มี 13",
        },
        py: BINARY + `print(len(midpoints(${SHELF}, 13)))`,
      },
      {
        kind: "input",
        prompt: { en: "A linear search for 35 checks from the front. How many checks does it make?", th: "การค้นหาแบบลำดับหา 35 โดยตรวจจากหน้าสุด ต้องตรวจกี่ครั้ง?" },
        answer: "8",
        explain: {
          en: "35 is at position 7, the 8th item, so linear search checks 8 items. Binary search needed only 4.",
          th: "35 อยู่ตำแหน่งที่ 7 คือตัวที่ 8 การค้นหาแบบลำดับจึงตรวจ 8 ตัว ส่วนแบบทวิภาคใช้แค่ 4 ครั้ง",
        },
        py: BINARY + `print(linear_checks(${SHELF}, 35))`,
      },
      {
        kind: "choice",
        prompt: {
          en: "A teacher has an unsorted list of 30 names and needs to find one name, once. Which search should she use?",
          th: "ครูมีรายชื่อ 30 คนที่ยังไม่เรียง และต้องหาชื่อเดียวครั้งเดียว ควรใช้การค้นหาแบบใด?",
        },
        options: [
          "Linear search: it works on an unsorted list",
          "Binary search: it is always faster",
          "Binary search, without sorting first",
          "Neither: you cannot search an unsorted list",
        ],
        answer: 0,
        explain: {
          en: "Binary search needs a sorted list. Sorting first costs more than one linear search, so linear search is the sensible choice here.",
          th: "การค้นหาแบบทวิภาคต้องใช้ลิสต์ที่เรียงแล้ว การเรียงก่อนเสียเวลามากกว่าค้นหาแบบลำดับครั้งเดียว ข้อนี้จึงควรใช้แบบลำดับ",
        },
      },
    ],
    intro: {
      en: "The path twists here. Binary search jumps to the middle, then halves the list each time. Track every midpoint!",
      th: "ทางตรงนี้คดเคี้ยว การค้นหาแบบทวิภาคกระโดดไปตรงกลาง แล้วตัดลิสต์ครึ่งหนึ่งทุกครั้ง ตามจุดกึ่งกลางให้ทัน!",
    },
    win: { en: "Every midpoint found. Binary search traced!", th: "เจอทุกจุดกึ่งกลาง ไล่การค้นหาแบบทวิภาคสำเร็จ!" },
    lesson: {
      en: "Binary search checks the middle and throws away half each time, but needs a sorted list. Linear search works on any list.",
      th: "การค้นหาแบบทวิภาคตรวจตรงกลางแล้วทิ้งครึ่งหนึ่งทุกครั้ง แต่ต้องใช้ลิสต์ที่เรียงแล้ว ส่วนแบบลำดับใช้ได้กับทุกลิสต์",
    },
  },
  {
    id: "g10-algo-05-summit",
    title: { en: "Summit Showdown", th: "ศึกบนยอดเขา" },
    difficulty: 5,
    boss: true,
    learn: {
      title: { en: "Know every algorithm by its footprints", th: "จำอัลกอริทึมได้จากรอยเท้าของมัน" },
      points: [
        { en: "Bubble sort: after pass 1, the biggest item is at the end.", th: "บับเบิล: หลังรอบที่ 1 ตัวที่ใหญ่ที่สุดอยู่ท้ายสุด" },
        { en: "Insertion sort: after pass k, the first k + 1 items are sorted, the rest are untouched.", th: "แบบแทรก: หลังรอบที่ k ตัวแรก k + 1 ตัวเรียงแล้ว ที่เหลือยังไม่ถูกแตะ" },
        { en: "Merge sort: split in half until single items, then merge. The left half is done first.", th: "แบบผสาน: แบ่งครึ่งจนเหลือตัวเดียว แล้วผสาน ครึ่งซ้ายทำเสร็จก่อน" },
        { en: "Binary search: mid = (low + high) // 2 on a sorted list.", th: "ทวิภาค: mid = (low + high) // 2 บนลิสต์ที่เรียงแล้ว" },
      ],
      example: "[8, 3, 5]\nbubble pass 1    → [3, 5, 8]\ninsertion pass 1 → [3, 8, 5]",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "Bubble sort [9, 4, 7, 1, 5]. What is the list after pass 1?", th: "เรียง [9, 4, 7, 1, 5] แบบบับเบิล หลังรอบที่ 1 ลิสต์เป็นอย่างไร?" },
        answer: "4, 7, 1, 5, 9",
        placeholder: { en: "e.g. 1, 2, 3, 4, 5", th: "เช่น 1, 2, 3, 4, 5" },
        explain: {
          en: "The 9 wins every comparison and is swapped four times, all the way to the end.",
          th: "เลข 9 ชนะทุกการเทียบ จึงถูกสลับสี่ครั้งไปจนถึงท้ายสุด",
        },
        py: BUBBLE + "show(bubble_passes([9, 4, 7, 1, 5])[0][0])",
      },
      {
        kind: "input",
        prompt: { en: "Insertion sort the same list, [9, 4, 7, 1, 5]. What is the list after pass 2?", th: "เรียงลิสต์เดิม [9, 4, 7, 1, 5] แบบแทรก หลังรอบที่ 2 ลิสต์เป็นอย่างไร?" },
        answer: "4, 7, 9, 1, 5",
        placeholder: { en: "e.g. 1, 2, 3, 4, 5", th: "เช่น 1, 2, 3, 4, 5" },
        explain: {
          en: "Pass 1 inserts 4 before 9. Pass 2 inserts 7 between 4 and 9. The 1 and 5 are not touched yet.",
          th: "รอบที่ 1 แทรก 4 ไว้หน้า 9 รอบที่ 2 แทรก 7 ระหว่าง 4 กับ 9 ส่วน 1 และ 5 ยังไม่ถูกแตะ",
        },
        py: INSERTION + "show(insertion_steps([9, 4, 7, 1, 5])[1][0])",
      },
      {
        kind: "choice",
        prompt: {
          en: "One pass on [9, 4, 7, 1, 5] gave [4, 9, 7, 1, 5]. Which sort made that pass?",
          th: "ทำหนึ่งรอบกับ [9, 4, 7, 1, 5] แล้วได้ [4, 9, 7, 1, 5] เป็นการเรียงแบบใด?",
        },
        options: ["Insertion sort", "Bubble sort", "Merge sort", "Binary search"],
        answer: 0,
        explain: {
          en: "Only the first two items changed, and the 9 is not at the end. Bubble sort would have moved the 9 to the end.",
          th: "มีแค่สองตัวแรกที่เปลี่ยน และ 9 ไม่ได้อยู่ท้ายสุด ถ้าเป็นบับเบิล เลข 9 ต้องไปอยู่ท้ายแล้ว",
        },
        py:
          BUBBLE +
          INSERTION +
          "start = [9, 4, 7, 1, 5]\ngoal = [4, 9, 7, 1, 5]\nif insertion_steps(start)[0][0] == goal and bubble_passes(start)[0][0] != goal:\n    print('Insertion sort')\nelse:\n    print('Bubble sort')",
      },
      {
        kind: "input",
        prompt: {
          en: "Merge sort [9, 4, 7, 1, 5, 3]. Just before the final merge, what is the sorted right half?",
          th: "เรียง [9, 4, 7, 1, 5, 3] แบบผสาน ก่อนการผสานครั้งสุดท้าย ครึ่งขวาที่เรียงแล้วคืออะไร?",
        },
        answer: "1, 3, 5",
        placeholder: { en: "e.g. 2, 4, 6", th: "เช่น 2, 4, 6" },
        explain: {
          en: "The first split gives [9, 4, 7] and [1, 5, 3]. Each half is sorted to [4, 7, 9] and [1, 3, 5], then merged.",
          th: "การแบ่งครั้งแรกได้ [9, 4, 7] และ [1, 5, 3] แต่ละครึ่งเรียงเป็น [4, 7, 9] และ [1, 3, 5] แล้วจึงผสานกัน",
        },
        py: MERGE + "merge_sort([9, 4, 7, 1, 5, 3])\nlast = log[-1]\nright = last.split(' and ')[1].split(' into ')[0]\nimport ast\nshow(ast.literal_eval(right))",
      },
      {
        kind: "input",
        prompt: {
          en: "Binary search the sorted list [1, 3, 4, 5, 7, 9] for 9. Type the values checked, in order.",
          th: "ค้นหา 9 แบบทวิภาคในลิสต์ที่เรียงแล้ว [1, 3, 4, 5, 7, 9] พิมพ์ค่าที่ถูกตรวจตามลำดับ",
        },
        answer: "4, 7, 9",
        placeholder: { en: "e.g. 10, 20, 30", th: "เช่น 10, 20, 30" },
        explain: {
          en: "mid (0+5)//2 = 2 → 4. low 3, mid (3+5)//2 = 4 → 7. low 5, mid 5 → 9. Found in 3 checks.",
          th: "mid (0+5)//2 = 2 → 4 แล้ว low 3, mid (3+5)//2 = 4 → 7 แล้ว low 5, mid 5 → 9 เจอใน 3 ครั้ง",
        },
        py: BINARY + "show(midpoints([1, 3, 4, 5, 7, 9], 9))",
      },
      {
        kind: "order",
        prompt: {
          en: "1000 items in reverse order (searches look for a missing item). Order by comparisons made, fewest first.",
          th: "ข้อมูล 1000 ตัวที่เรียงกลับด้าน (การค้นหาหาค่าที่ไม่มีอยู่) เรียงตามจำนวนการเทียบ จากน้อยไปมาก",
        },
        items: ["Binary search", "Linear search", "Merge sort", "Bubble sort"],
        explain: {
          en: "Binary search: about 10. Linear search: 1000. Merge sort: a few thousand (n log n). Bubble sort: about half a million (n²).",
          th: "ทวิภาค: ราว 10 ครั้ง แบบลำดับ: 1000 ครั้ง แบบผสาน: หลักพันครั้ง (n log n) บับเบิล: ราวครึ่งล้านครั้ง (n²)",
        },
        hint: { en: "Halving beats one-by-one. n log n beats n × n.", th: "การแบ่งครึ่งชนะการตรวจทีละตัว และ n log n ชนะ n × n" },
        py:
          MERGE +
          `def bubble_count(a):
    a = list(a)
    count = 0
    for p in range(len(a) - 1):
        swapped = False
        for i in range(len(a) - 1 - p):
            count += 1
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
                swapped = True
        if not swapped:
            break
    return count

def binary_count(a, target):
    low, high, count = 0, len(a) - 1, 0
    while low <= high:
        count += 1
        mid = (low + high) // 2
        if a[mid] == target:
            break
        if a[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return count

def linear_count(a, target):
    count = 0
    for x in a:
        count += 1
        if x == target:
            break
    return count

data = list(range(1000, 0, -1))
merge_sort(data)
counts = {
    "Binary search": binary_count(sorted(data), 5000),
    "Linear search": linear_count(data, 5000),
    "Merge sort": comparisons[0],
    "Bubble sort": bubble_count(data),
}
for name in sorted(counts, key=counts.get):
    print(name)`,
      },
    ],
    intro: {
      en: "The summit! Every algorithm you met on the way is here. Trace them all to reach the top.",
      th: "ถึงยอดเขาแล้ว! อัลกอริทึมทุกตัวที่เจอระหว่างทางมารวมกันที่นี่ ไล่ให้ครบเพื่อขึ้นสู่ยอด",
    },
    win: { en: "You conquered Algorithm Ascent!", th: "เราพิชิตทางขึ้นเขาอัลกอริทึมได้แล้ว!" },
    lesson: {
      en: "Each algorithm leaves its own trace. Spot it, and you can predict every step, and its cost.",
      th: "อัลกอริทึมแต่ละตัวทิ้งร่องรอยของตัวเองไว้ ถ้าจับได้ ก็ทำนายได้ทุกขั้นตอนและต้นทุนของมัน",
    },
  },
];
