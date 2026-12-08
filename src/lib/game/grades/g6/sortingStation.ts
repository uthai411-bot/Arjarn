// Grade 6 · Island 5 · Sorting Algorithm Station (puzzle): bubble sort and selection sort step
// by step — the list after a pass, how many swaps, which pair is compared next, ordering the
// passes, and comparing the two algorithms (สสวท. ป.6 การแก้ปัญหาอย่างเป็นขั้นตอน / อัลกอริทึม;
// CSTA 1B-AP-08 / 2-AP-10 comparing algorithms). Every computable round runs the real algorithm.
import type { PuzzleLevelData } from "../../puzzleLevels";

/** Python: the real bubble sort and selection sort, recording every step. */
const SORTS = `def bubble_pass(a):
    a = list(a)
    swaps = 0
    pairs = []
    for i in range(len(a) - 1):
        pairs.append((a[i], a[i + 1]))
        if a[i] > a[i + 1]:
            a[i], a[i + 1] = a[i + 1], a[i]
            swaps += 1
    return a, swaps, pairs

def bubble_sort(a):
    # lists after each pass that swapped, total swaps, passes made (the last pass finds no swaps)
    lists, total, passes = [], 0, 0
    while True:
        a, s, _ = bubble_pass(a)
        passes += 1
        total += s
        if s == 0:
            break
        lists.append(a)
    return lists, total, passes

def selection_sort(a):
    # list after each pass, real swaps made, comparisons made
    a = list(a)
    lists, swaps, comps = [], 0, 0
    for k in range(len(a) - 1):
        m = k
        for j in range(k + 1, len(a)):
            comps += 1
            if a[j] < a[m]:
                m = j
        if m != k:
            a[k], a[m] = a[m], a[k]
            swaps += 1
        lists.append(list(a))
    return lists, swaps, comps

def first_wrong_pair(a):
    for i in range(len(a) - 1):
        if a[i] > a[i + 1]:
            return f"{a[i]} and {a[i + 1]}"
`;

const py = (body: string) => `${SORTS}\n${body}`;

export const SORTING_STATION: PuzzleLevelData[] = [
  {
    id: "g6-sortalgo-01-compare",
    title: { en: "Compare and Swap", th: "เปรียบเทียบแล้วสลับ" },
    difficulty: 1,
    learn: {
      title: { en: "Sorting = many small swaps", th: "การเรียงลำดับ = การสลับเล็ก ๆ หลายครั้ง" },
      points: [
        { en: "A list is sorted (small to big) when every number is not bigger than the next one.", th: "รายการเรียงแล้ว (น้อยไปมาก) เมื่อทุกตัวไม่มากกว่าตัวถัดไป" },
        { en: "Look at two neighbours. If the left one is bigger, they are in the wrong order.", th: "ดูตัวที่อยู่ติดกันสองตัว ถ้าตัวซ้ายมากกว่า แปลว่าอยู่ผิดลำดับ" },
        { en: "Swap a wrong pair and that part is fixed. A sorting algorithm repeats this with exact rules.", th: "สลับคู่ที่ผิดแล้วส่วนนั้นจะถูกต้อง อัลกอริทึมเรียงลำดับทำแบบนี้ซ้ำ ๆ ด้วยกฎที่ชัดเจน" },
      ],
      example: "[1, 4, 3, 8]\n4 and 3 are in the wrong order → swap\n[1, 3, 4, 8]  sorted!",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "Which neighbour pair is in the wrong order?", th: "คู่ที่อยู่ติดกันคู่ไหนอยู่ผิดลำดับ?" },
        code: "[3, 5, 9, 7, 12]",
        options: ["9 and 7", "3 and 5", "5 and 9", "7 and 12"],
        answer: 0,
        explain: { en: "9 is bigger than 7 but comes first. Every other pair goes small then big.", th: "9 มากกว่า 7 แต่อยู่ก่อน คู่อื่น ๆ เรียงจากน้อยไปมากหมดแล้ว" },
        py: py("print(first_wrong_pair([3, 5, 9, 7, 12]))"),
      },
      {
        kind: "choice",
        prompt: { en: "Is this list sorted from small to big?", th: "รายการนี้เรียงจากน้อยไปมากแล้วหรือยัง?" },
        code: "[2, 4, 4, 8, 10]",
        options: ["Yes", "No"],
        answer: 0,
        explain: { en: "Two 4s side by side is fine: 4 is not bigger than 4. No pair is wrong, so it is sorted.", th: "4 สองตัวติดกันไม่ผิด เพราะ 4 ไม่มากกว่า 4 ไม่มีคู่ไหนผิด จึงเรียงแล้ว" },
        py: py('a = [2, 4, 4, 8, 10]\nprint("Yes" if a == sorted(a) else "No")'),
      },
      {
        kind: "choice",
        prompt: { en: "Swap the 8 and the 6. What is the list now?", th: "สลับ 8 กับ 6 ตอนนี้รายการเป็นอย่างไร?" },
        code: "[2, 8, 6, 9]",
        options: ["[2, 6, 8, 9]", "[2, 8, 6, 9]", "[6, 2, 8, 9]", "[2, 6, 9, 8]"],
        answer: 0,
        explain: { en: "Only the 8 and 6 change places. Now the whole list is sorted.", th: "เฉพาะ 8 กับ 6 ที่สลับที่กัน ตอนนี้ทั้งรายการเรียงแล้ว" },
        py: "a = [2, 8, 6, 9]\na[1], a[2] = a[2], a[1]\nprint(a)",
      },
      {
        kind: "input",
        prompt: { en: "How many neighbour pairs are in the wrong order?", th: "มีคู่ที่อยู่ติดกันและผิดลำดับกี่คู่?" },
        code: "[5, 1, 4, 2, 8]",
        answer: "2",
        explain: { en: "Check each pair: 5,1 wrong; 1,4 ok; 4,2 wrong; 2,8 ok. Two wrong pairs.", th: "ตรวจทีละคู่: 5,1 ผิด; 1,4 ถูก; 4,2 ผิด; 2,8 ถูก ผิดสองคู่" },
        hint: { en: "A list of 5 numbers has 4 neighbour pairs.", th: "รายการ 5 ตัวมีคู่ที่ติดกัน 4 คู่" },
        py: "a = [5, 1, 4, 2, 8]\nprint(sum(1 for i in range(len(a) - 1) if a[i] > a[i + 1]))",
      },
      {
        kind: "choice",
        prompt: { en: "Bubble sort starts at the left. Which pair does it compare first?", th: "การเรียงแบบบับเบิลเริ่มจากซ้าย เปรียบเทียบคู่ไหนก่อน?" },
        code: "[7, 3, 5, 1]",
        options: ["7 and 3", "3 and 5", "5 and 1", "7 and 1"],
        answer: 0,
        explain: { en: "Bubble sort always starts with the first two numbers, then moves one step right.", th: "การเรียงแบบบับเบิลเริ่มที่สองตัวแรกเสมอ แล้วขยับไปทางขวาทีละช่อง" },
        py: py("_, _, pairs = bubble_pass([7, 3, 5, 1])\nprint(f\"{pairs[0][0]} and {pairs[0][1]}\")"),
      },
      {
        kind: "choice",
        prompt: { en: "Why do computers need a sorting algorithm?", th: "ทำไมคอมพิวเตอร์ต้องใช้อัลกอริทึมการเรียงลำดับ?" },
        options: [
          "A computer needs exact steps to follow",
          "Computers can see the whole list at a glance",
          "Algorithms make numbers smaller",
          "Sorting only works on paper",
        ],
        answer: 0,
        explain: {
          en: "People can eyeball a short list. A computer can only follow clear steps: compare, swap, move on.",
          th: "คนมองรายการสั้น ๆ ก็เรียงได้ แต่คอมพิวเตอร์ทำได้แค่ตามขั้นตอนที่ชัดเจน: เปรียบเทียบ สลับ ขยับต่อ",
        },
      },
    ],
    intro: {
      en: "All aboard Sorting Algorithm Station! First, learn the one move every sort uses: compare and swap.",
      th: "ขึ้นรถไฟที่สถานีอัลกอริทึมเรียงลำดับ! ก่อนอื่นมาเรียนท่าเดียวที่ทุกการเรียงใช้: เปรียบเทียบแล้วสลับ",
    },
    win: { en: "You can spot and fix any wrong pair!", th: "หาคู่ที่ผิดและแก้ได้ทุกคู่แล้ว!" },
    lesson: {
      en: "Compare two neighbours. If the left is bigger, swap. Sorting algorithms repeat this with clear rules.",
      th: "เปรียบเทียบสองตัวที่ติดกัน ถ้าตัวซ้ายมากกว่าให้สลับ อัลกอริทึมเรียงลำดับทำซ้ำแบบนี้ด้วยกฎที่ชัดเจน",
    },
  },
  {
    id: "g6-sortalgo-02-bubble-pass",
    title: { en: "One Bubble Pass", th: "บับเบิลหนึ่งรอบ" },
    difficulty: 2,
    learn: {
      title: { en: "A bubble sort pass", th: "หนึ่งรอบของการเรียงแบบบับเบิล" },
      points: [
        { en: "Compare the 1st and 2nd numbers, then the 2nd and 3rd, and so on to the end.", th: "เปรียบเทียบตัวที่ 1 กับ 2 แล้ว 2 กับ 3 ไปเรื่อย ๆ จนสุดรายการ" },
        { en: "Swap whenever the left number is bigger. That whole walk is one pass.", th: "สลับทุกครั้งที่ตัวซ้ายมากกว่า การเดินครบหนึ่งเที่ยวคือหนึ่งรอบ (pass)" },
        { en: "A list of n numbers needs n − 1 comparisons per pass.", th: "รายการ n ตัว เปรียบเทียบรอบละ n − 1 ครั้ง" },
        { en: "The biggest number 'bubbles' to the end in the first pass.", th: "ตัวที่ใหญ่ที่สุดจะ 'ลอย' ไปอยู่ท้ายสุดในรอบแรก" },
      ],
      example: "[3, 1, 2]\n3,1 swap → [1, 3, 2]\n3,2 swap → [1, 2, 3]",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "What is the list after one bubble pass?", th: "หลังเรียงแบบบับเบิลหนึ่งรอบ รายการเป็นอย่างไร?" },
        code: "[4, 2, 7, 1]",
        options: ["[2, 4, 1, 7]", "[1, 2, 4, 7]", "[2, 4, 7, 1]", "[2, 1, 4, 7]"],
        answer: 0,
        explain: {
          en: "4,2 swap → [2, 4, 7, 1]. 4,7 fine. 7,1 swap → [2, 4, 1, 7]. One pass is not always enough to finish!",
          th: "4,2 สลับ → [2, 4, 7, 1] 4,7 ถูกแล้ว 7,1 สลับ → [2, 4, 1, 7] รอบเดียวยังเรียงไม่เสร็จเสมอไป!",
        },
        py: py("print(bubble_pass([4, 2, 7, 1])[0])"),
      },
      {
        kind: "input",
        prompt: { en: "How many swaps were made in that pass?", th: "รอบนั้นสลับไปกี่ครั้ง?" },
        code: "[4, 2, 7, 1]",
        answer: "2",
        explain: { en: "4 with 2, and 7 with 1. The 4,7 pair was already fine.", th: "4 กับ 2 และ 7 กับ 1 ส่วนคู่ 4,7 ถูกอยู่แล้ว" },
        py: py("print(bubble_pass([4, 2, 7, 1])[1])"),
      },
      {
        kind: "input",
        prompt: { en: "A list has 6 numbers. How many comparisons are in one pass?", th: "รายการมี 6 ตัว หนึ่งรอบเปรียบเทียบกี่ครั้ง?" },
        code: "[9, 4, 6, 1, 8, 3]",
        answer: "5",
        explain: { en: "6 numbers make 5 neighbour pairs, so 5 comparisons.", th: "6 ตัวมีคู่ที่ติดกัน 5 คู่ จึงเปรียบเทียบ 5 ครั้ง" },
        py: py("print(len(bubble_pass([9, 4, 6, 1, 8, 3])[2]))"),
      },
      {
        kind: "choice",
        prompt: { en: "After one pass, which number is surely in its final place?", th: "หลังหนึ่งรอบ ตัวไหนอยู่ในตำแหน่งสุดท้ายแน่นอนแล้ว?" },
        code: "[6, 9, 3, 5, 2]",
        options: ["9", "2", "6", "3"],
        answer: 0,
        explain: { en: "Once bubble sort meets the 9, it keeps swapping it right until it reaches the end.", th: "เมื่อเจอ 9 การเรียงแบบบับเบิลจะสลับมันไปทางขวาเรื่อย ๆ จนถึงท้ายสุด" },
        py: py("print(bubble_pass([6, 9, 3, 5, 2])[0][-1])"),
      },
      {
        kind: "order",
        prompt: { en: "Put the comparisons in the order bubble sort makes them.", th: "เรียงการเปรียบเทียบตามลำดับที่การเรียงแบบบับเบิลทำ" },
        code: "[5, 1, 4, 2]",
        items: ["5 and 1", "5 and 4", "5 and 2"],
        explain: {
          en: "5 swaps with 1, then it is next to 4, swaps again, then meets 2. The big 5 is carried along.",
          th: "5 สลับกับ 1 แล้วไปอยู่ติด 4 สลับอีก แล้วเจอ 2 เลข 5 ตัวใหญ่ถูกพาไปเรื่อย ๆ",
        },
        hint: { en: "After a swap, the big number moves right with you.", th: "หลังสลับ ตัวใหญ่จะขยับไปทางขวาพร้อมกับเรา" },
        py: py('for x, y in bubble_pass([5, 1, 4, 2])[2]:\n    print(f"{x} and {y}")'),
      },
      {
        kind: "choice",
        prompt: { en: "What is the list after one bubble pass?", th: "หลังเรียงแบบบับเบิลหนึ่งรอบ รายการเป็นอย่างไร?" },
        code: "[3, 8, 5, 9, 1]",
        options: ["[3, 5, 8, 1, 9]", "[1, 3, 5, 8, 9]", "[3, 8, 5, 1, 9]", "[3, 5, 1, 8, 9]"],
        answer: 0,
        explain: {
          en: "3,8 fine. 8,5 swap. 8,9 fine. 9,1 swap. Result: [3, 5, 8, 1, 9].",
          th: "3,8 ถูก 8,5 สลับ 8,9 ถูก 9,1 สลับ ผลลัพธ์: [3, 5, 8, 1, 9]",
        },
        py: py("print(bubble_pass([3, 8, 5, 9, 1])[0])"),
      },
    ],
    intro: {
      en: "The bubble train walks along the list once, comparing neighbours. Ride one full pass!",
      th: "รถไฟบับเบิลวิ่งผ่านรายการหนึ่งเที่ยว เปรียบเทียบตัวที่ติดกัน มานั่งให้ครบหนึ่งรอบกัน!",
    },
    win: { en: "You can do a bubble pass by hand!", th: "ทำบับเบิลหนึ่งรอบด้วยมือได้แล้ว!" },
    lesson: {
      en: "One pass compares every neighbour pair from left to right. The biggest number ends up last.",
      th: "หนึ่งรอบคือเปรียบเทียบทุกคู่ที่ติดกันจากซ้ายไปขวา ตัวที่ใหญ่ที่สุดจะไปอยู่ท้ายสุด",
    },
  },
  {
    id: "g6-sortalgo-03-bubble-sort",
    title: { en: "Bubble to the End", th: "บับเบิลจนเสร็จ" },
    difficulty: 3,
    learn: {
      title: { en: "Keep passing until no swaps", th: "ทำซ้ำจนไม่มีการสลับ" },
      points: [
        { en: "Bubble sort repeats passes. Each pass puts one more big number in place.", th: "การเรียงแบบบับเบิลทำหลายรอบ แต่ละรอบวางตัวใหญ่เข้าที่เพิ่มอีกหนึ่งตัว" },
        { en: "If a whole pass makes no swaps, the list is sorted. Stop!", th: "ถ้าทั้งรอบไม่มีการสลับเลย แปลว่าเรียงแล้ว หยุดได้!" },
        { en: "A small number at the end is slow: it moves left only one step per pass.", th: "ตัวเล็กที่อยู่ท้ายสุดจะช้า: มันขยับไปทางซ้ายได้แค่รอบละหนึ่งช่อง" },
      ],
      example: "[3, 2, 1]\npass 1 → [2, 1, 3]\npass 2 → [1, 2, 3]\npass 3 → no swaps, stop",
    },
    rounds: [
      {
        kind: "order",
        prompt: { en: "Put the lists in order: the start, then after each bubble pass.", th: "เรียงรายการ: เริ่มต้น แล้วตามด้วยหลังบับเบิลแต่ละรอบ" },
        items: ["[6, 2, 5, 3, 1]", "[2, 5, 3, 1, 6]", "[2, 3, 1, 5, 6]", "[2, 1, 3, 5, 6]", "[1, 2, 3, 5, 6]"],
        explain: {
          en: "Each pass sends the biggest unsorted number to the end: 6, then 5, then 3. The 1 creeps left one step each time.",
          th: "แต่ละรอบส่งตัวที่ใหญ่สุดที่ยังไม่เข้าที่ไปท้ายสุด: 6 แล้ว 5 แล้ว 3 ส่วนเลข 1 ค่อย ๆ คลานไปทางซ้ายทีละช่อง",
        },
        hint: { en: "Look at the end of each list: more and more big numbers are in place.", th: "ดูท้ายของแต่ละรายการ: ตัวใหญ่ที่เข้าที่จะมากขึ้นเรื่อย ๆ" },
        py: py("start = [6, 2, 5, 3, 1]\nprint(start)\nfor a in bubble_sort(start)[0]:\n    print(a)"),
      },
      {
        kind: "input",
        prompt: { en: "How many swaps in total to bubble sort this list?", th: "เรียงแบบบับเบิลจนเสร็จ ต้องสลับทั้งหมดกี่ครั้ง?" },
        code: "[3, 1, 2]",
        answer: "2",
        explain: { en: "Pass 1: 3,1 swap → [1, 3, 2]; 3,2 swap → [1, 2, 3]. Pass 2 finds no swaps. Total 2.", th: "รอบ 1: 3,1 สลับ → [1, 3, 2]; 3,2 สลับ → [1, 2, 3] รอบ 2 ไม่มีการสลับ รวม 2 ครั้ง" },
        py: py("print(bubble_sort([3, 1, 2])[1])"),
      },
      {
        kind: "input",
        prompt: { en: "How many passes make at least one swap?", th: "มีกี่รอบที่มีการสลับอย่างน้อยหนึ่งครั้ง?" },
        code: "[2, 3, 4, 5, 1]",
        answer: "4",
        explain: {
          en: "The 1 starts at the far end and moves left one step per pass: 4 steps, so 4 passes with a swap.",
          th: "เลข 1 อยู่ท้ายสุดและขยับไปซ้ายได้รอบละช่อง: 4 ช่อง จึงมี 4 รอบที่มีการสลับ",
        },
        py: py("print(len(bubble_sort([2, 3, 4, 5, 1])[0]))"),
      },
      {
        kind: "choice",
        prompt: { en: "When can bubble sort stop early?", th: "การเรียงแบบบับเบิลหยุดก่อนได้เมื่อไร?" },
        options: [
          "When a whole pass makes no swaps",
          "When the first number is the smallest",
          "After exactly 2 passes",
          "As soon as it finds the biggest number",
        ],
        answer: 0,
        explain: {
          en: "No swaps in a pass means every neighbour pair is in order, so the whole list is sorted.",
          th: "รอบที่ไม่มีการสลับเลย แปลว่าทุกคู่ที่ติดกันเรียงถูกแล้ว ทั้งรายการจึงเรียงเสร็จ",
        },
      },
      {
        kind: "input",
        prompt: { en: "How many swaps in total for this list?", th: "รายการนี้ต้องสลับทั้งหมดกี่ครั้ง?" },
        code: "[4, 3, 2, 1]",
        answer: "6",
        explain: { en: "Pass 1 makes 3 swaps, pass 2 makes 2, pass 3 makes 1. 3 + 2 + 1 = 6.", th: "รอบ 1 สลับ 3 ครั้ง รอบ 2 สลับ 2 ครั้ง รอบ 3 สลับ 1 ครั้ง 3 + 2 + 1 = 6" },
        py: py("print(bubble_sort([4, 3, 2, 1])[1])"),
      },
      {
        kind: "choice",
        prompt: { en: "5 numbers in reverse order. How many swaps does bubble sort make?", th: "ตัวเลข 5 ตัวเรียงกลับด้าน การเรียงแบบบับเบิลสลับกี่ครั้ง?" },
        code: "[5, 4, 3, 2, 1]",
        options: ["10", "5", "4", "25"],
        answer: 0,
        explain: { en: "4 + 3 + 2 + 1 = 10. Every pair of numbers is in the wrong order, and each swap fixes one pair.", th: "4 + 3 + 2 + 1 = 10 ทุกคู่ของตัวเลขอยู่ผิดลำดับ และการสลับแต่ละครั้งแก้ได้หนึ่งคู่" },
        py: py("print(bubble_sort([5, 4, 3, 2, 1])[1])"),
      },
    ],
    intro: {
      en: "One pass is not enough. Keep the bubble train running until the list is sorted!",
      th: "รอบเดียวยังไม่พอ ให้รถไฟบับเบิลวิ่งต่อไปจนรายการเรียงเสร็จ!",
    },
    win: { en: "You ran bubble sort all the way!", th: "เรียงแบบบับเบิลได้จนจบ!" },
    lesson: {
      en: "Bubble sort repeats passes and stops after a pass with no swaps. Reversed lists need the most swaps.",
      th: "การเรียงแบบบับเบิลทำซ้ำหลายรอบ และหยุดเมื่อรอบนั้นไม่มีการสลับ รายการที่กลับด้านต้องสลับมากที่สุด",
    },
  },
  {
    id: "g6-sortalgo-04-selection",
    title: { en: "Selection Station", th: "ชานชาลาการเรียงแบบเลือก" },
    difficulty: 4,
    learn: {
      title: { en: "Selection sort picks the smallest", th: "การเรียงแบบเลือก หยิบตัวที่เล็กที่สุด" },
      points: [
        { en: "Look through the unsorted part and find the smallest number.", th: "มองหาตัวที่เล็กที่สุดในส่วนที่ยังไม่เรียง" },
        { en: "Swap it with the first unsorted number. Now the sorted part is one longer.", th: "สลับกับตัวแรกของส่วนที่ยังไม่เรียง ตอนนี้ส่วนที่เรียงแล้วยาวขึ้นหนึ่งช่อง" },
        { en: "Each pass makes at most one swap. If the smallest is already first, no swap.", th: "แต่ละรอบสลับได้มากสุดหนึ่งครั้ง ถ้าตัวเล็กสุดอยู่หน้าสุดแล้ว ก็ไม่ต้องสลับ" },
        { en: "n numbers need n − 1 passes.", th: "ตัวเลข n ตัวใช้ n − 1 รอบ" },
      ],
      example: "[8, 3, 6]\npass 1: smallest is 3 → swap with 8 → [3, 8, 6]\npass 2: smallest of [8, 6] is 6 → [3, 6, 8]",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "Which number does selection sort pick in pass 1?", th: "รอบที่ 1 การเรียงแบบเลือกหยิบตัวไหน?" },
        code: "[7, 4, 9, 2, 5]",
        options: ["2", "7", "4", "9"],
        answer: 0,
        explain: { en: "It searches the whole list for the smallest number: 2.", th: "ค้นทั้งรายการเพื่อหาตัวที่เล็กที่สุด: 2" },
        py: "print(min([7, 4, 9, 2, 5]))",
      },
      {
        kind: "choice",
        prompt: { en: "What is the list after pass 1?", th: "หลังรอบที่ 1 รายการเป็นอย่างไร?" },
        code: "[7, 4, 9, 2, 5]",
        options: ["[2, 4, 9, 7, 5]", "[2, 7, 4, 9, 5]", "[4, 7, 2, 5, 9]", "[2, 4, 5, 7, 9]"],
        answer: 0,
        explain: {
          en: "The 2 swaps places with the 7 at the front. Nothing else moves.",
          th: "เลข 2 สลับที่กับเลข 7 ที่อยู่หน้าสุด ตัวอื่นไม่ขยับ",
        },
        hint: { en: "Selection sort swaps, it does not shift everyone along.", th: "การเรียงแบบเลือกใช้การสลับ ไม่ได้เลื่อนทุกตัว" },
        py: py("print(selection_sort([7, 4, 9, 2, 5])[0][0])"),
      },
      {
        kind: "choice",
        prompt: { en: "What is the list after pass 2?", th: "หลังรอบที่ 2 รายการเป็นอย่างไร?" },
        code: "[7, 4, 9, 2, 5]",
        options: ["[2, 4, 9, 7, 5]", "[2, 4, 5, 7, 9]", "[2, 5, 9, 7, 4]", "[2, 4, 7, 9, 5]"],
        answer: 0,
        explain: {
          en: "Pass 2 looks at [4, 9, 7, 5]. The smallest, 4, is already first, so nothing changes.",
          th: "รอบ 2 ดู [4, 9, 7, 5] ตัวเล็กสุดคือ 4 ซึ่งอยู่หน้าสุดแล้ว จึงไม่มีอะไรเปลี่ยน",
        },
        py: py("print(selection_sort([7, 4, 9, 2, 5])[0][1])"),
      },
      {
        kind: "input",
        prompt: { en: "How many swaps does selection sort make on this list in total?", th: "การเรียงแบบเลือกสลับรายการนี้ทั้งหมดกี่ครั้ง?" },
        code: "[7, 4, 9, 2, 5]",
        answer: "2",
        explain: {
          en: "Pass 1 swaps 2 and 7. Pass 2: no swap. Pass 3 swaps 5 and 9. Pass 4: no swap. Total 2.",
          th: "รอบ 1 สลับ 2 กับ 7 รอบ 2 ไม่สลับ รอบ 3 สลับ 5 กับ 9 รอบ 4 ไม่สลับ รวม 2 ครั้ง",
        },
        py: py("print(selection_sort([7, 4, 9, 2, 5])[1])"),
      },
      {
        kind: "input",
        prompt: { en: "How many comparisons does selection sort make on 5 numbers?", th: "การเรียงแบบเลือกกับตัวเลข 5 ตัว เปรียบเทียบกี่ครั้ง?" },
        code: "[7, 4, 9, 2, 5]",
        answer: "10",
        explain: {
          en: "Finding the smallest takes 4 checks, then 3, then 2, then 1. 4 + 3 + 2 + 1 = 10, even if the list is already sorted.",
          th: "หาตัวเล็กสุดใช้ 4 ครั้ง แล้ว 3, 2, 1 ครั้ง 4 + 3 + 2 + 1 = 10 แม้รายการจะเรียงอยู่แล้วก็ตาม",
        },
        py: py("print(selection_sort([7, 4, 9, 2, 5])[2])"),
      },
      {
        kind: "order",
        prompt: { en: "Put the lists in order: the start, then after each selection pass.", th: "เรียงรายการ: เริ่มต้น แล้วตามด้วยหลังการเรียงแบบเลือกแต่ละรอบ" },
        items: ["[4, 3, 1, 2]", "[1, 3, 4, 2]", "[1, 2, 4, 3]", "[1, 2, 3, 4]"],
        explain: {
          en: "The sorted part grows from the front: first 1, then 1, 2, then 1, 2, 3.",
          th: "ส่วนที่เรียงแล้วโตขึ้นจากด้านหน้า: 1 ก่อน แล้ว 1, 2 แล้ว 1, 2, 3",
        },
        py: py("start = [4, 3, 1, 2]\nprint(start)\nfor a in selection_sort(start)[0]:\n    print(a)"),
      },
    ],
    intro: {
      en: "Next stop: Selection Station! Here we hunt for the smallest number and bring it to the front.",
      th: "สถานีต่อไป: ชานชาลาการเรียงแบบเลือก! ที่นี่เราตามหาตัวที่เล็กที่สุดแล้วพามาไว้ข้างหน้า",
    },
    win: { en: "You sorted by selection!", th: "เรียงแบบเลือกได้แล้ว!" },
    lesson: {
      en: "Selection sort finds the smallest unsorted number and swaps it to the front. Few swaps, but always the same number of checks.",
      th: "การเรียงแบบเลือกหาตัวที่เล็กสุดในส่วนที่ยังไม่เรียงแล้วสลับไปไว้หน้า สลับน้อย แต่เปรียบเทียบจำนวนเท่าเดิมเสมอ",
    },
  },
  {
    id: "g6-sortalgo-05-boss",
    title: { en: "Sort Showdown", th: "ศึกการเรียงลำดับ" },
    difficulty: 5,
    boss: true,
    learn: {
      title: { en: "Two sorts, same answer, different work", th: "สองวิธีได้คำตอบเดียวกัน แต่ทำงานต่างกัน" },
      points: [
        { en: "Bubble sort swaps neighbours, many times. It can stop early on a sorted list.", th: "บับเบิลสลับตัวที่ติดกันหลายครั้ง และหยุดก่อนได้ถ้ารายการเรียงแล้ว" },
        { en: "Selection sort makes at most one swap per pass, but always checks everything.", th: "การเรียงแบบเลือกสลับไม่เกินรอบละครั้ง แต่ต้องตรวจทุกตัวเสมอ" },
        { en: "Count swaps and passes to see which algorithm does less work on a list.", th: "นับจำนวนการสลับและจำนวนรอบ เพื่อดูว่าอัลกอริทึมไหนทำงานน้อยกว่าสำหรับรายการนั้น" },
      ],
      example: "[2, 1, 3]\nbubble: 1 swap, then a pass with no swaps\nselection: 1 swap, 2 passes",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "How many swaps does BUBBLE sort make on this list?", th: "การเรียงแบบบับเบิลสลับรายการนี้กี่ครั้ง?" },
        code: "[5, 2, 4, 1, 3]",
        answer: "7",
        explain: {
          en: "Pass 1: 4 swaps → [2, 4, 1, 3, 5]. Pass 2: 2 swaps → [2, 1, 3, 4, 5]. Pass 3: 1 swap. Total 7.",
          th: "รอบ 1: สลับ 4 ครั้ง → [2, 4, 1, 3, 5] รอบ 2: สลับ 2 ครั้ง → [2, 1, 3, 4, 5] รอบ 3: สลับ 1 ครั้ง รวม 7",
        },
        py: py("print(bubble_sort([5, 2, 4, 1, 3])[1])"),
      },
      {
        kind: "input",
        prompt: { en: "How many swaps does SELECTION sort make on the same list?", th: "การเรียงแบบเลือกสลับรายการเดียวกันนี้กี่ครั้ง?" },
        code: "[5, 2, 4, 1, 3]",
        answer: "3",
        explain: {
          en: "Pass 1 swaps 1 and 5. Pass 2: 2 is in place. Pass 3 swaps 3 and 4. Pass 4 swaps 4 and 5. Total 3.",
          th: "รอบ 1 สลับ 1 กับ 5 รอบ 2: 2 อยู่ที่แล้ว รอบ 3 สลับ 3 กับ 4 รอบ 4 สลับ 4 กับ 5 รวม 3",
        },
        py: py("print(selection_sort([5, 2, 4, 1, 3])[1])"),
      },
      {
        kind: "choice",
        prompt: { en: "Which algorithm made fewer swaps on this list?", th: "อัลกอริทึมไหนสลับรายการนี้น้อยกว่า?" },
        code: "[5, 2, 4, 1, 3]",
        options: ["Selection sort", "Bubble sort", "They made the same"],
        answer: 0,
        explain: { en: "3 swaps beats 7 swaps. Selection sort moves each number straight to its place.", th: "สลับ 3 ครั้งน้อยกว่า 7 ครั้ง การเรียงแบบเลือกย้ายแต่ละตัวไปที่ของมันตรง ๆ" },
        py: py(
          'b = bubble_sort([5, 2, 4, 1, 3])[1]\ns = selection_sort([5, 2, 4, 1, 3])[1]\nprint("Selection sort" if s < b else "Bubble sort" if b < s else "They made the same")',
        ),
      },
      {
        kind: "choice",
        prompt: { en: "Bubble sort, pass 1. It just swapped 6 and 3. Which pair does it compare next?", th: "บับเบิลรอบที่ 1 เพิ่งสลับ 6 กับ 3 คู่ต่อไปที่เปรียบเทียบคือคู่ไหน?" },
        code: "[2, 6, 3, 8, 1]",
        options: ["6 and 8", "3 and 8", "2 and 3", "8 and 1"],
        answer: 0,
        explain: {
          en: "After the swap the list is [2, 3, 6, 8, 1]. Bubble sort moves one step right, so the 6 meets the 8.",
          th: "หลังสลับ รายการเป็น [2, 3, 6, 8, 1] การเรียงแบบบับเบิลขยับไปขวาหนึ่งช่อง เลข 6 จึงเจอเลข 8",
        },
        hint: { en: "The 6 moved right. Who is its new neighbour?", th: "เลข 6 ขยับไปทางขวา เพื่อนบ้านใหม่ของมันคือใคร?" },
        py: py('pairs = bubble_pass([2, 6, 3, 8, 1])[2]\nx, y = pairs[pairs.index((6, 3)) + 1]\nprint(f"{x} and {y}")'),
      },
      {
        kind: "choice",
        prompt: { en: "The list is already sorted. Which algorithm can finish after just one pass?", th: "รายการเรียงอยู่แล้ว อัลกอริทึมไหนจบได้ในรอบเดียว?" },
        code: "[1, 2, 3, 4, 5]",
        options: ["Bubble sort", "Selection sort"],
        answer: 0,
        explain: {
          en: "Bubble sort's first pass makes no swaps, so it stops. Selection sort still does all 4 passes to be sure.",
          th: "บับเบิลรอบแรกไม่มีการสลับเลยจึงหยุดได้ ส่วนการเรียงแบบเลือกยังต้องทำครบ 4 รอบเพื่อให้แน่ใจ",
        },
        py: py('a = [1, 2, 3, 4, 5]\nb = bubble_sort(a)[2]\ns = len(selection_sort(a)[0])\nprint("Bubble sort" if b == 1 else "Selection sort" if s == 1 else "neither")'),
      },
      {
        kind: "order",
        prompt: { en: "Put the steps of selection sort in order.", th: "เรียงขั้นตอนของการเรียงแบบเลือก" },
        items: [
          "Find the smallest number in the unsorted part",
          "Swap it with the first unsorted number",
          "The sorted part is now one number longer",
          "Repeat until only one unsorted number is left",
        ],
        explain: {
          en: "Find, swap, grow, repeat. Writing steps like this is how we describe an algorithm.",
          th: "หา สลับ ขยาย ทำซ้ำ การเขียนขั้นตอนแบบนี้คือการอธิบายอัลกอริทึม",
        },
      },
    ],
    intro: {
      en: "Showdown time! Bubble sort and selection sort race on the same lists. Count their work.",
      th: "ถึงเวลาประลอง! การเรียงแบบบับเบิลกับแบบเลือกแข่งกันบนรายการเดียวกัน มานับงานของมันกัน",
    },
    win: { en: "Station master! You can run and compare both sorts.", th: "นายสถานีตัวจริง! ทำและเปรียบเทียบการเรียงได้ทั้งสองแบบ" },
    lesson: {
      en: "Both sorts give the same sorted list. Counting swaps and passes shows which one does less work.",
      th: "ทั้งสองวิธีได้รายการที่เรียงเหมือนกัน การนับการสลับและจำนวนรอบบอกได้ว่าวิธีไหนทำงานน้อยกว่า",
    },
  },
];
