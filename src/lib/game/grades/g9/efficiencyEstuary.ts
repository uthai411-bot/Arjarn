// Grade 9 · Island 7 · Efficiency Estuary (puzzle): count the steps of loops and nested loops,
// linear vs binary search, how doubling n changes the work, and picking the faster algorithm
// (สสวท. ม.3 algorithm efficiency; KS3→GCSE comparing algorithms). Every computable round has
// a `py` program that counts the operations for real.
import type { PuzzleLevelData } from "../../puzzleLevels";

/** Python: worst-case checks of a real binary search over range(n). */
const BINARY_WORST = `def checks(n, target):
    lo, hi, count = 0, n - 1, 0
    while lo <= hi:
        count += 1
        mid = (lo + hi) // 2
        if mid == target:
            return count
        if mid < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return count

def worst(n):
    return max(checks(n, t) for t in range(-1, n + 1))
`;

/** Python: halvings until nothing is left = worst-case binary search checks. */
const HALVINGS = `def halvings(n):
    steps = 0
    while n > 0:
        n = n // 2
        steps += 1
    return steps
`;

export const EFFICIENCY_ESTUARY: PuzzleLevelData[] = [
  {
    id: "g9-eff-01-steps",
    title: { en: "Step Counter", th: "ตัวนับขั้นตอน" },
    difficulty: 1,
    learn: {
      title: { en: "Measure work by counting steps", th: "วัดงานด้วยการนับขั้นตอน" },
      points: [
        { en: "Instead of a stopwatch, count how many times the loop body runs.", th: "แทนที่จะใช้นาฬิกาจับเวลา ให้นับว่าตัวลูปทำงานกี่ครั้ง" },
        { en: "range(10) runs 10 times. range(2, 12, 2) gives 2, 4, 6, 8, 10: 5 times.", th: "range(10) ทำ 10 ครั้ง range(2, 12, 2) ได้ 2, 4, 6, 8, 10: 5 ครั้ง" },
        { en: "Loops one after another add up: 10 + 5 = 15.", th: "ลูปที่ต่อกันเป็นลำดับ นับรวมกัน: 10 + 5 = 15" },
      ],
      example: "for i in range(3):\n    print(\"hi\")   # runs 3 times",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "How many times does print run?", th: "print ทำงานกี่ครั้ง?" },
        code: 'for i in range(10):\n    print("Sawasdee")',
        answer: "10",
        explain: { en: "range(10) gives 0 to 9: ten numbers, so ten prints.", th: "range(10) ได้ 0 ถึง 9: สิบตัว จึงพิมพ์สิบครั้ง" },
        py: "count = 0\nfor i in range(10):\n    count += 1\nprint(count)",
      },
      {
        kind: "input",
        prompt: { en: "How many times does print run now?", th: "ครั้งนี้ print ทำงานกี่ครั้ง?" },
        code: "for i in range(2, 12, 2):\n    print(i)",
        answer: "5",
        explain: { en: "It counts 2, 4, 6, 8, 10 and stops before 12. That is 5 steps.", th: "นับ 2, 4, 6, 8, 10 แล้วหยุดก่อน 12 รวม 5 ขั้น" },
        hint: { en: "Write the numbers out: start at 2, jump by 2, stop before 12.", th: "เขียนตัวเลขออกมา: เริ่มที่ 2 กระโดดทีละ 2 หยุดก่อน 12" },
        py: "count = 0\nfor i in range(2, 12, 2):\n    count += 1\nprint(count)",
      },
      {
        kind: "input",
        prompt: { en: "n is halved each time. How many times does the loop run?", th: "n ถูกแบ่งครึ่งทุกครั้ง ลูปทำงานกี่ครั้ง?" },
        code: "n = 64\nwhile n > 1:\n    n = n // 2\n    print(n)",
        answer: "6",
        explain: { en: "64 → 32 → 16 → 8 → 4 → 2 → 1. Six halvings. Halving loops are very short!", th: "64 → 32 → 16 → 8 → 4 → 2 → 1 แบ่งครึ่ง 6 ครั้ง ลูปแบบแบ่งครึ่งสั้นมาก!" },
        py: "n = 64\ncount = 0\nwhile n > 1:\n    n = n // 2\n    count += 1\nprint(count)",
      },
      {
        kind: "choice",
        prompt: { en: "Two loops, one after the other. How many prints in total?", th: "ลูปสองอันต่อกัน พิมพ์ทั้งหมดกี่ครั้ง?" },
        code: 'for i in range(10):\n    print("A")\nfor j in range(5):\n    print("B")',
        options: ["15", "50", "10", "5"],
        answer: 0,
        explain: { en: "The first loop finishes, then the second starts. 10 + 5 = 15, not 10 × 5.", th: "ลูปแรกจบก่อน แล้วลูปที่สองจึงเริ่ม 10 + 5 = 15 ไม่ใช่ 10 × 5" },
        py: "count = 0\nfor i in range(10):\n    count += 1\nfor j in range(5):\n    count += 1\nprint(count)",
      },
      {
        kind: "choice",
        prompt: { en: "Why do computer scientists count steps instead of using a stopwatch?", th: "ทำไมนักวิทยาการคอมพิวเตอร์จึงนับขั้นตอนแทนการใช้นาฬิกาจับเวลา?" },
        options: [
          "Step counts are the same on every computer",
          "Stopwatches are not allowed in labs",
          "Counting steps makes the code run faster",
          "Computers cannot measure time",
        ],
        answer: 0,
        explain: {
          en: "A fast phone and a slow laptop give different times, but the same number of steps. Steps compare algorithms fairly.",
          th: "มือถือเร็วกับโน้ตบุ๊กช้าให้เวลาต่างกัน แต่จำนวนขั้นตอนเท่ากัน การนับขั้นตอนจึงเปรียบเทียบอัลกอริทึมได้ยุติธรรม",
        },
      },
    ],
    intro: {
      en: "Welcome to Efficiency Estuary! Before we race algorithms, let's learn to count their steps.",
      th: "ยินดีต้อนรับสู่ปากน้ำประสิทธิภาพ! ก่อนแข่งอัลกอริทึม มาหัดนับขั้นตอนกันก่อน",
    },
    win: { en: "You can count the work of any loop!", th: "นับงานของลูปไหนก็ได้แล้ว!" },
    lesson: {
      en: "Count how often the loop body runs. Loops in a row add; halving loops are short.",
      th: "นับว่าตัวลูปทำงานกี่ครั้ง ลูปที่ต่อกันให้บวกกัน ลูปแบบแบ่งครึ่งสั้นมาก",
    },
  },
  {
    id: "g9-eff-02-nested",
    title: { en: "Loops in Loops", th: "ลูปซ้อนลูป" },
    difficulty: 2,
    learn: {
      title: { en: "Nested loops multiply", th: "ลูปซ้อนกันจะคูณกัน" },
      points: [
        { en: "A loop inside a loop runs the inner loop fully, for every outer turn.", th: "ลูปในลูป ลูปในทำงานจนครบทุกครั้งที่ลูปนอกวนหนึ่งรอบ" },
        { en: "4 outer turns × 5 inner turns = 20 steps.", th: "ลูปนอก 4 รอบ × ลูปใน 5 รอบ = 20 ขั้น" },
        { en: "Two loops over n items each make n × n steps. That grows fast!", th: "ลูปสองชั้นที่วน n รอบทั้งคู่ ได้ n × n ขั้น ซึ่งโตเร็วมาก!" },
      ],
      example: "for row in range(3):\n    for seat in range(4):\n        print(row, seat)   # 12 seats",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "How many times does print run?", th: "print ทำงานกี่ครั้ง?" },
        code: "for i in range(4):\n    for j in range(5):\n        print(i, j)",
        answer: "20",
        explain: { en: "For each of the 4 outer turns, the inner loop runs 5 times. 4 × 5 = 20.", th: "ลูปนอกแต่ละรอบใน 4 รอบ ลูปในทำ 5 ครั้ง 4 × 5 = 20" },
        py: "count = 0\nfor i in range(4):\n    for j in range(5):\n        count += 1\nprint(count)",
      },
      {
        kind: "input",
        prompt: { en: "With n = 8, how many times does print run?", th: "เมื่อ n = 8 print ทำงานกี่ครั้ง?" },
        code: "n = 8\nfor i in range(n):\n    for j in range(n):\n        print(i, j)",
        answer: "64",
        explain: { en: "n × n = 8 × 8 = 64.", th: "n × n = 8 × 8 = 64" },
        py: "n = 8\ncount = 0\nfor i in range(n):\n    for j in range(n):\n        count += 1\nprint(count)",
      },
      {
        kind: "input",
        prompt: { en: "The inner loop depends on i. How many prints?", th: "ลูปในขึ้นกับ i พิมพ์ทั้งหมดกี่ครั้ง?" },
        code: "for i in range(5):\n    for j in range(i):\n        print(i, j)",
        answer: "10",
        explain: { en: "i = 0, 1, 2, 3, 4 gives 0 + 1 + 2 + 3 + 4 = 10 inner steps. A triangle, about half of 5 × 5.", th: "i = 0, 1, 2, 3, 4 ได้ 0 + 1 + 2 + 3 + 4 = 10 ขั้น เป็นรูปสามเหลี่ยม ประมาณครึ่งหนึ่งของ 5 × 5" },
        hint: { en: "Count the inner turns for each i, then add them.", th: "นับรอบของลูปในสำหรับแต่ละ i แล้วบวกกัน" },
        py: "count = 0\nfor i in range(5):\n    for j in range(i):\n        count += 1\nprint(count)",
      },
      {
        kind: "input",
        prompt: { en: "An n × n nested loop takes 100 steps when n = 10. How many steps when n = 20?", th: "ลูปซ้อน n × n ใช้ 100 ขั้นเมื่อ n = 10 ถ้า n = 20 ใช้กี่ขั้น?" },
        answer: "400",
        explain: { en: "20 × 20 = 400. Doubling n makes n × n work four times bigger.", th: "20 × 20 = 400 เมื่อ n เพิ่มเป็นสองเท่า งาน n × n โตขึ้นสี่เท่า" },
        py: "n = 20\ncount = 0\nfor i in range(n):\n    for j in range(n):\n        count += 1\nprint(count)",
      },
      {
        kind: "input",
        prompt: {
          en: "In a football league of 10 teams, every team plays every other team at home once. How many matches?",
          th: "ลีกฟุตบอลมี 10 ทีม ทุกทีมเล่นในบ้านกับทุกทีมอื่นทีมละครั้ง มีกี่นัด?",
        },
        code: "for home in teams:\n    for away in teams:\n        if home != away:\n            play(home, away)",
        answer: "90",
        explain: { en: "10 × 10 = 100 pairs, minus the 10 where a team meets itself: 90.", th: "10 × 10 = 100 คู่ ลบ 10 คู่ที่ทีมเจอตัวเอง: 90" },
        py: "teams = range(10)\ncount = 0\nfor home in teams:\n    for away in teams:\n        if home != away:\n            count += 1\nprint(count)",
      },
    ],
    intro: {
      en: "Loops inside loops are like rows of seats in a stadium. The steps multiply quickly!",
      th: "ลูปซ้อนลูปเหมือนแถวที่นั่งในสนามกีฬา จำนวนขั้นตอนคูณกันเร็วมาก!",
    },
    win: { en: "You can count nested loops like a pro!", th: "นับลูปซ้อนได้อย่างมือโปร!" },
    lesson: {
      en: "Nested loops multiply: n × n. Watch out, they grow fast as n grows.",
      th: "ลูปซ้อนจะคูณกัน: n × n ระวังนะ มันโตเร็วมากเมื่อ n โตขึ้น",
    },
  },
  {
    id: "g9-eff-03-search",
    title: { en: "Search Showdown", th: "ศึกการค้นหา" },
    difficulty: 3,
    learn: {
      title: { en: "Linear search vs binary search", th: "การค้นหาแบบเชิงเส้น กับ แบบทวิภาค" },
      points: [
        { en: "Linear search checks items one by one. Worst case: it checks all n items.", th: "การค้นหาเชิงเส้นตรวจทีละชิ้น กรณีแย่สุด: ตรวจครบทั้ง n ชิ้น" },
        { en: "Binary search checks the middle, then throws away half. It needs a sorted list.", th: "การค้นหาแบบทวิภาคตรวจตรงกลาง แล้วตัดทิ้งครึ่งหนึ่ง ต้องใช้ลิสต์ที่เรียงแล้ว" },
        { en: "Worst case for binary search = how many times you can halve n until nothing is left.", th: "กรณีแย่สุดของการค้นหาแบบทวิภาค = จำนวนครั้งที่แบ่งครึ่ง n ได้จนไม่เหลือ" },
      ],
      example: "n = 16\n# halve: 16 → 8 → 4 → 2 → 1 → 0\n# 5 checks at most",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "Linear search on 1000 items. Worst case, how many checks?", th: "ค้นหาเชิงเส้นใน 1000 ชิ้น กรณีแย่สุดต้องตรวจกี่ครั้ง?" },
        answer: "1000",
        explain: { en: "If the item is last or missing, linear search looks at every item: 1000 checks.", th: "ถ้าของอยู่ท้ายสุดหรือไม่มีอยู่เลย ต้องดูครบทุกชิ้น: 1000 ครั้ง" },
        py: "items = list(range(1000))\ncount = 0\nfor x in items:\n    count += 1\n    if x == -1:\n        break\nprint(count)",
      },
      {
        kind: "input",
        prompt: { en: "Binary search on 1000 sorted items. Worst case, how many checks?", th: "ค้นหาแบบทวิภาคใน 1000 ชิ้นที่เรียงแล้ว กรณีแย่สุดต้องตรวจกี่ครั้ง?" },
        answer: "10",
        explain: { en: "1000 → 500 → 250 → 125 → 62 → 31 → 15 → 7 → 3 → 1. About 10 checks instead of 1000!", th: "1000 → 500 → 250 → 125 → 62 → 31 → 15 → 7 → 3 → 1 ประมาณ 10 ครั้ง แทนที่จะเป็น 1000!" },
        hint: { en: "Keep halving 1000 and count the steps.", th: "แบ่งครึ่ง 1000 ไปเรื่อยๆ แล้วนับจำนวนครั้ง" },
        py: BINARY_WORST + "print(worst(1000))",
      },
      {
        kind: "input",
        prompt: { en: "Binary search on 1,000,000 sorted items. Worst case, how many checks?", th: "ค้นหาแบบทวิภาคใน 1,000,000 ชิ้นที่เรียงแล้ว กรณีแย่สุดต้องตรวจกี่ครั้ง?" },
        answer: "20",
        explain: { en: "A thousand times more items needs only about 10 more checks: 20. Halving is powerful!", th: "ของเพิ่มขึ้นพันเท่า แต่ตรวจเพิ่มแค่ราว 10 ครั้ง: 20 การแบ่งครึ่งทรงพลังมาก!" },
        py: HALVINGS + "print(halvings(1000000))",
      },
      {
        kind: "choice",
        prompt: { en: "Binary search only works when…", th: "การค้นหาแบบทวิภาคใช้ได้เฉพาะเมื่อ…" },
        options: ["the list is sorted", "the list is short", "the items are numbers", "the list has no repeats"],
        answer: 0,
        explain: {
          en: "Throwing away half only makes sense if everything on that side is too big or too small. That needs sorted data.",
          th: "การตัดทิ้งครึ่งหนึ่งจะถูกต้องก็ต่อเมื่อของฝั่งนั้นมากหรือน้อยเกินไปทั้งหมด ข้อมูลจึงต้องเรียงแล้ว",
        },
      },
      {
        kind: "choice",
        prompt: {
          en: "You must search an UNSORTED list of 1,000,000 names just once. Sorting costs about n × 20 steps. Which plan does less work?",
          th: "ต้องค้นหาชื่อในลิสต์ที่ยังไม่เรียงจำนวน 1,000,000 ชื่อ แค่ครั้งเดียว การเรียงใช้ประมาณ n × 20 ขั้น แผนไหนทำงานน้อยกว่า?",
        },
        options: ["Linear search once", "Sort first, then binary search"],
        answer: 0,
        explain: {
          en: "Linear: 1,000,000 steps. Sort then search: about 20,000,020 steps. For one search, sorting is not worth it.",
          th: "เชิงเส้น: 1,000,000 ขั้น เรียงแล้วค้นหา: ประมาณ 20,000,020 ขั้น ถ้าค้นแค่ครั้งเดียว การเรียงไม่คุ้ม",
        },
        py: HALVINGS + 'n = 1000000\nlinear = n\nsort_then_binary = n * 20 + halvings(n)\nprint("Linear search once" if linear < sort_then_binary else "Sort first, then binary search")',
      },
    ],
    intro: {
      en: "The school library has thousands of books. Which search finds a book faster?",
      th: "ห้องสมุดโรงเรียนมีหนังสือหลายพันเล่ม การค้นหาแบบไหนหาหนังสือได้เร็วกว่า?",
    },
    win: { en: "Binary search wins on sorted data, by a mile!", th: "การค้นหาแบบทวิภาคชนะขาดลอยเมื่อข้อมูลเรียงแล้ว!" },
    lesson: {
      en: "Linear search: up to n checks. Binary search: about log₂ n checks, but only on sorted data.",
      th: "ค้นหาเชิงเส้น: ตรวจได้ถึง n ครั้ง ค้นหาแบบทวิภาค: ประมาณ log₂ n ครั้ง แต่ต้องใช้ข้อมูลที่เรียงแล้ว",
    },
  },
  {
    id: "g9-eff-04-doubling",
    title: { en: "Double Trouble", th: "ทวีคูณปัญหา" },
    difficulty: 4,
    learn: {
      title: { en: "What happens when n doubles?", th: "เกิดอะไรขึ้นเมื่อ n เพิ่มเป็นสองเท่า?" },
      points: [
        { en: "Linear work (one loop): double n → double the work.", th: "งานเชิงเส้น (ลูปเดียว): n สองเท่า → งานสองเท่า" },
        { en: "Quadratic work (n × n): double n → four times the work.", th: "งานกำลังสอง (n × n): n สองเท่า → งานสี่เท่า" },
        { en: "Logarithmic work (halving): double n → just one more step.", th: "งานลอการิทึม (แบ่งครึ่ง): n สองเท่า → เพิ่มแค่หนึ่งขั้น" },
      ],
      example: "n = 100  → n × n = 10,000\nn = 200  → n × n = 40,000  (× 4)",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "A single loop over n items. If n doubles, the work…", th: "ลูปเดียววน n ชิ้น ถ้า n เพิ่มเป็นสองเท่า งาน…" },
        code: "for x in items:\n    check(x)",
        options: ["doubles", "stays the same", "goes up by 1 step", "goes up 4 times"],
        answer: 0,
        explain: { en: "One step per item. Twice the items means twice the steps.", th: "หนึ่งขั้นต่อหนึ่งชิ้น ของสองเท่าก็ขั้นตอนสองเท่า" },
        py: 'def work(n):\n    count = 0\n    for x in range(n):\n        count += 1\n    return count\nnames = {1: "stays the same", 2: "doubles", 4: "goes up 4 times"}\nprint(names[work(2000) // work(1000)])',
      },
      {
        kind: "choice",
        prompt: { en: "A nested n × n loop. If n doubles, the work…", th: "ลูปซ้อน n × n ถ้า n เพิ่มเป็นสองเท่า งาน…" },
        code: "for a in items:\n    for b in items:\n        compare(a, b)",
        options: ["doubles", "stays the same", "goes up by 1 step", "goes up 4 times"],
        answer: 3,
        explain: { en: "(2n) × (2n) = 4 × n × n. Four times the work!", th: "(2n) × (2n) = 4 × n × n งานสี่เท่า!" },
        py: 'def work(n):\n    count = 0\n    for a in range(n):\n        for b in range(n):\n            count += 1\n    return count\nnames = {1: "stays the same", 2: "doubles", 4: "goes up 4 times"}\nprint(names[work(200) // work(100)])',
      },
      {
        kind: "choice",
        prompt: { en: "Binary search. If n doubles, the worst-case work…", th: "การค้นหาแบบทวิภาค ถ้า n เพิ่มเป็นสองเท่า งานกรณีแย่สุด…" },
        options: ["doubles", "stays the same", "goes up by 1 step", "goes up 4 times"],
        answer: 2,
        explain: { en: "The first check halves 2n back to n. After that, it is the same search as before.", th: "การตรวจครั้งแรกแบ่ง 2n เหลือ n หลังจากนั้นก็เหมือนการค้นหาเดิม" },
        py: HALVINGS + 'print("goes up by 1 step" if halvings(2048) - halvings(1024) == 1 else "doubles")',
      },
      {
        kind: "input",
        prompt: { en: "An algorithm was timed in steps. Find the pattern. How many steps for n = 40?", th: "จับจำนวนขั้นตอนของอัลกอริทึมหนึ่งไว้ หารูปแบบแล้วตอบว่า n = 40 ใช้กี่ขั้น?" },
        table: { columns: ["n", "steps"], rows: [[10, 50], [20, 200], [40, "?"]] },
        answer: "800",
        explain: { en: "Doubling n made the steps 4 times bigger (50 → 200). So it is n × n work: 200 × 4 = 800.", th: "n สองเท่าทำให้ขั้นตอนโตสี่เท่า (50 → 200) จึงเป็นงานแบบ n × n: 200 × 4 = 800" },
        hint: { en: "How many times bigger did 50 get when n doubled?", th: "เมื่อ n สองเท่า 50 โตขึ้นกี่เท่า?" },
        py: "steps = {10: 50, 20: 200}\nratio = steps[20] // steps[10]\nprint(steps[20] * ratio)",
      },
      {
        kind: "input",
        prompt: { en: "An n × n program takes 1 second when n = 1000. How many seconds when n = 4000?", th: "โปรแกรมแบบ n × n ใช้ 1 วินาทีเมื่อ n = 1000 ถ้า n = 4000 ใช้กี่วินาที?" },
        answer: "16",
        explain: { en: "n is 4 times bigger, so the work is 4 × 4 = 16 times bigger: 16 seconds.", th: "n ใหญ่ขึ้น 4 เท่า งานจึงใหญ่ขึ้น 4 × 4 = 16 เท่า: 16 วินาที" },
        py: "print((4000 * 4000) // (1000 * 1000))",
      },
      {
        kind: "order",
        prompt: { en: "For n = 1024, put these from LEAST to MOST steps.", th: "เมื่อ n = 1024 เรียงจากขั้นตอนน้อยที่สุดไปมากที่สุด" },
        items: ["binary search", "linear search", "check every pair (nested loop)"],
        explain: { en: "Binary: about 11. Linear: 1024. Every pair: 1024 × 1024 = 1,048,576.", th: "ทวิภาค: ประมาณ 11 เชิงเส้น: 1024 ทุกคู่: 1024 × 1024 = 1,048,576" },
        py: HALVINGS + 'n = 1024\nwork = {"binary search": halvings(n), "linear search": n, "check every pair (nested loop)": n * n}\nfor name in sorted(work, key=work.get):\n    print(name)',
      },
    ],
    intro: {
      en: "The tide brings twice as much data! Which algorithms cope, and which ones drown?",
      th: "น้ำขึ้นพาข้อมูลมาเป็นสองเท่า! อัลกอริทึมไหนรับมือไหว อันไหนจมน้ำ?",
    },
    win: { en: "You can predict the work before you run the code!", th: "ทำนายงานได้ก่อนรันโค้ดจริงแล้ว!" },
    lesson: {
      en: "Double n: linear doubles, n × n quadruples, binary search adds one step.",
      th: "n สองเท่า: เชิงเส้นสองเท่า n × n สี่เท่า ค้นหาแบบทวิภาคเพิ่มแค่หนึ่งขั้น",
    },
  },
  {
    id: "g9-eff-05-race",
    title: { en: "Algorithm Race", th: "การแข่งขันอัลกอริทึม" },
    difficulty: 5,
    boss: true,
    learn: {
      title: { en: "Pick the faster algorithm", th: "เลือกอัลกอริทึมที่เร็วกว่า" },
      points: [
        { en: "Checking every pair of n items takes about n × n ÷ 2 steps.", th: "การตรวจทุกคู่ของ n ชิ้น ใช้ประมาณ n × n ÷ 2 ขั้น" },
        { en: "A dict (or set) remembers what you saw, so one pass of n steps can be enough.", th: "ดิกชันนารี (หรือเซต) จำสิ่งที่เห็นแล้ว การวนรอบเดียว n ขั้นจึงอาจพอ" },
        { en: "Bubble sort compares about n × n ÷ 2 pairs.", th: "การเรียงแบบบับเบิลเปรียบเทียบประมาณ n × n ÷ 2 คู่" },
        { en: "A better algorithm beats a faster computer when n is big.", th: "เมื่อ n ใหญ่ อัลกอริทึมที่ดีกว่าชนะคอมพิวเตอร์ที่เร็วกว่า" },
      ],
      example: "seen = {}\nfor x in [3, 1, 3]:\n    if x in seen:\n        print(\"repeat:\", x)\n    seen[x] = True",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "Find repeated student IDs by comparing every pair. For n = 100, how many comparisons?", th: "หารหัสนักเรียนที่ซ้ำโดยเปรียบเทียบทุกคู่ ถ้า n = 100 ต้องเปรียบเทียบกี่ครั้ง?" },
        code: "for i in range(n):\n    for j in range(i + 1, n):\n        if ids[i] == ids[j]:\n            print(\"repeat!\")",
        answer: "4950",
        explain: { en: "99 + 98 + … + 1 = 100 × 99 ÷ 2 = 4950 comparisons.", th: "99 + 98 + … + 1 = 100 × 99 ÷ 2 = 4950 ครั้ง" },
        py: "n = 100\ncount = 0\nfor i in range(n):\n    for j in range(i + 1, n):\n        count += 1\nprint(count)",
      },
      {
        kind: "input",
        prompt: { en: "Now use a dict of IDs already seen. For n = 100, how many dict checks?", th: "คราวนี้ใช้ดิกชันนารีจดรหัสที่เห็นแล้ว ถ้า n = 100 ต้องตรวจดิกชันนารีกี่ครั้ง?" },
        code: "seen = {}\nfor x in ids:\n    if x in seen:\n        print(\"repeat!\")\n    seen[x] = True",
        answer: "100",
        explain: { en: "One check per ID: 100. That is about 50 times less work than 4950!", th: "ตรวจหนึ่งครั้งต่อหนึ่งรหัส: 100 ครั้ง งานน้อยกว่า 4950 ราว 50 เท่า!" },
        py: "ids = list(range(100))\nseen = {}\ncount = 0\nfor x in ids:\n    count += 1\n    if x in seen:\n        pass\n    seen[x] = True\nprint(count)",
      },
      {
        kind: "input",
        prompt: { en: "Bubble sort with full passes. For n = 10, how many comparisons?", th: "การเรียงแบบบับเบิลที่วนครบทุกรอบ ถ้า n = 10 เปรียบเทียบกี่ครั้ง?" },
        code: "for i in range(n - 1):\n    for j in range(n - 1 - i):\n        if a[j] > a[j + 1]:\n            a[j], a[j + 1] = a[j + 1], a[j]",
        answer: "45",
        explain: { en: "9 + 8 + … + 1 = 45. Bubble sort is n × n work too.", th: "9 + 8 + … + 1 = 45 การเรียงแบบบับเบิลก็เป็นงานแบบ n × n เช่นกัน" },
        py: "n = 10\ncount = 0\nfor i in range(n - 1):\n    for j in range(n - 1 - i):\n        count += 1\nprint(count)",
      },
      {
        kind: "choice",
        prompt: {
          en: "The library has 40,000 books. You will look up 500 titles. A good sort costs about 40,000 × 16 steps. Which plan does the least work?",
          th: "ห้องสมุดมีหนังสือ 40,000 เล่ม ต้องค้นหา 500 ชื่อ การเรียงที่ดีใช้ประมาณ 40,000 × 16 ขั้น แผนไหนทำงานน้อยที่สุด?",
        },
        options: ["Sort once, then binary search each time", "Linear search each time", "Bubble sort before every search"],
        answer: 0,
        explain: {
          en: "Linear: 500 × 40,000 = 20,000,000. Sort once + binary: about 640,000 + 500 × 16 = 648,000. Sorting pays off when you search many times.",
          th: "เชิงเส้น: 500 × 40,000 = 20,000,000 เรียงครั้งเดียว + ทวิภาค: ประมาณ 640,000 + 500 × 16 = 648,000 การเรียงคุ้มเมื่อต้องค้นหาหลายครั้ง",
        },
        py: HALVINGS + 'n = 40000\nsearches = 500\nplans = {\n    "Sort once, then binary search each time": n * 16 + searches * halvings(n),\n    "Linear search each time": searches * n,\n    "Bubble sort before every search": searches * (n * (n - 1) // 2 + halvings(n)),\n}\nprint(min(plans, key=plans.get))',
      },
      {
        kind: "order",
        prompt: { en: "For n = 1000, put these from FASTEST to SLOWEST.", th: "เมื่อ n = 1000 เรียงจากเร็วที่สุดไปช้าที่สุด" },
        items: ["binary search", "linear search", "repeat check with a dict", "compare every pair"],
        explain: {
          en: "Binary: about 10. Linear: 1000. Dict check: 1000 plus remembering each one. Every pair: 499,500.",
          th: "ทวิภาค: ประมาณ 10 เชิงเส้น: 1000 ตรวจซ้ำด้วยดิกชันนารี: 1000 บวกการจดจำแต่ละตัว ทุกคู่: 499,500",
        },
        hint: { en: "The dict method checks AND stores each item, so it does a bit more than linear search.", th: "วิธีดิกชันนารีทั้งตรวจและจดทุกชิ้น จึงทำงานมากกว่าการค้นหาเชิงเส้นนิดหน่อย" },
        py: HALVINGS + 'n = 1000\nwork = {\n    "binary search": halvings(n),\n    "linear search": n,\n    "repeat check with a dict": 2 * n,\n    "compare every pair": n * (n - 1) // 2,\n}\nfor name in sorted(work, key=work.get):\n    print(name)',
      },
      {
        kind: "choice",
        prompt: {
          en: "Your program compares every pair of 1,000,000 items and is far too slow. What helps most?",
          th: "โปรแกรมเปรียบเทียบทุกคู่ของ 1,000,000 ชิ้น และช้าเกินไปมาก อะไรช่วยได้มากที่สุด?",
        },
        options: ["Change the algorithm to one pass with a dict", "Buy a computer twice as fast", "Delete the comments in the code"],
        answer: 0,
        explain: {
          en: "Pairs: about 500,000,000,000 steps. A computer twice as fast still needs half of that. One pass with a dict: about 1,000,000 steps.",
          th: "ทุกคู่: ประมาณ 500,000,000,000 ขั้น คอมพิวเตอร์ที่เร็วสองเท่าก็ยังต้องทำครึ่งหนึ่งของนั้น วนรอบเดียวด้วยดิกชันนารี: ประมาณ 1,000,000 ขั้น",
        },
        py: 'n = 1000000\nplans = {\n    "Change the algorithm to one pass with a dict": n,\n    "Buy a computer twice as fast": n * (n - 1) // 2 // 2,\n    "Delete the comments in the code": n * (n - 1) // 2,\n}\nprint(min(plans, key=plans.get))',
      },
    ],
    intro: {
      en: "Boss time! Algorithms race across the estuary. Count their steps and pick the winner every time.",
      th: "ด่านบอส! อัลกอริทึมแข่งกันข้ามปากน้ำ นับขั้นตอนแล้วเลือกผู้ชนะให้ถูกทุกครั้ง",
    },
    win: { en: "Champion! You choose algorithms by their growth, not by guesswork.", th: "แชมป์! เราเลือกอัลกอริทึมจากการเติบโตของงาน ไม่ใช่การเดา" },
    lesson: {
      en: "For big n, the algorithm matters most: n × n loses to one pass, and one pass loses to halving.",
      th: "เมื่อ n ใหญ่ อัลกอริทึมสำคัญที่สุด: n × n แพ้การวนรอบเดียว และการวนรอบเดียวแพ้การแบ่งครึ่ง",
    },
  },
];
