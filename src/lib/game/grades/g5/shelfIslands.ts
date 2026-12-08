// Grade 5 · Search Island and Sort Island: shelf puzzles (สสวท. ป.5 การค้นหาและการเรียงลำดับ,
// CSTA 1B-AP-08 / 1B-AP-13). Proven by scripts/verify-list-levels.mjs: fewest swaps, bubble-sort
// passes, best worst-case peeks for binary search, one peek per box for linear search.
import type { ShelfLevelData } from "../../listLevels";
import type { ShelfIsland } from "../../world";

const SORTED_15 = [2, 5, 9, 13, 17, 20, 24, 28, 31, 35, 40, 44, 47, 51, 56];
const SORTED_20 = [3, 8, 11, 15, 19, 22, 26, 30, 34, 37, 41, 45, 48, 52, 57, 60, 64, 68, 71, 75];
const SORTED_31 = [
  3, 7, 11, 12, 16, 20, 21, 25, 29, 30, 34, 38, 39, 43, 47, 48, 52, 56, 57, 61, 65, 66, 70, 74, 75, 79, 83, 84, 88, 92, 93,
];
const MESSY_10 = [19, 4, 33, 12, 27, 8, 40, 15, 2, 23];

const SEARCH_LEVELS: ShelfLevelData[] = [
  {
    id: "g5-search-01-messy-shelf",
    mode: "search",
    title: { en: "Level 1: The Messy Shelf", th: "ด่าน 1: ชั้นวางรก" },
    difficulty: 1,
    intro: {
      en: "These boxes are NOT in order. A peek only tells me 'yes' or 'not this one'. Check them one by one: that is a linear search.",
      th: "กล่องพวกนี้ ไม่ได้ เรียงลำดับ แอบดูแล้วรู้แค่ว่า 'ใช่' หรือ 'ไม่ใช่กล่องนี้' ต้องเช็กทีละกล่อง เรียกว่า การค้นหาแบบเชิงเส้น",
    },
    detail: { en: "Two searches. You may need to open every box.", th: "ค้นหาสองครั้ง อาจต้องเปิดทุกกล่องเลย" },
    win: {
      en: "Found them! On a messy shelf, the worst case is checking every box.",
      th: "เจอแล้ว! บนชั้นที่ไม่เรียง กรณีแย่ที่สุดคือต้องเช็กทุกกล่อง",
    },
    lesson: {
      en: "Linear search checks items one after another. It works on any list, but it can be slow.",
      th: "การค้นหาแบบเชิงเส้นเช็กของทีละชิ้นต่อกันไป ใช้ได้กับทุกลิสต์ แต่อาจช้า",
    },
    hints: [
      { en: "The numbers are mixed up, so the middle tells you nothing.", th: "ตัวเลขปนกันอยู่ ดูตรงกลางก็ไม่ได้ช่วยอะไร" },
      { en: "Start at one end and check every box in turn.", th: "เริ่มที่ปลายด้านหนึ่ง แล้วเช็กทีละกล่องไปเรื่อยๆ" },
      { en: "{answer}", th: "{answer}" },
    ],
    phases: [
      {
        kind: "search",
        unsorted: true,
        values: [14, 3, 27, 9, 21, 6, 18, 11],
        target: 21,
        peekLimit: 8,
        prompt: { en: "Find the box with 21. The boxes are mixed up.", th: "หากล่องเลข 21 กล่องปนกันอยู่นะ" },
      },
      {
        kind: "search",
        unsorted: true,
        values: [33, 8, 15, 42, 4, 29, 12, 37],
        target: 37,
        peekLimit: 8,
        prompt: { en: "Now find 37. How many peeks will it take?", th: "คราวนี้หาเลข 37 จะต้องแอบดูกี่ครั้งนะ?" },
      },
    ],
  },
  {
    id: "g5-search-02-sorted-shelf",
    mode: "search",
    title: { en: "Level 2: Fifteen in a Row", th: "ด่าน 2: สิบห้ากล่องเรียงแถว" },
    difficulty: 2,
    intro: {
      en: "Fifteen boxes, sorted from small to big. Peek in the middle, and throw away half each time. That is a binary search!",
      th: "สิบห้ากล่อง เรียงจากน้อยไปมาก แอบดูตรงกลาง แล้วตัดทิ้งครึ่งหนึ่งทุกครั้ง นี่คือการค้นหาแบบทวิภาค!",
    },
    detail: { en: "Only 4 peeks for each search.", th: "แอบดูได้แค่ 4 ครั้งต่อการค้นหา" },
    win: { en: "Fifteen boxes in four peeks. Halving is powerful!", th: "สิบห้ากล่อง ใช้แค่สี่ครั้ง การแบ่งครึ่งทรงพลังมาก!" },
    lesson: {
      en: "Binary search only works on a sorted list. Each peek cuts the boxes left in half.",
      th: "การค้นหาแบบทวิภาคใช้ได้กับลิสต์ที่เรียงแล้วเท่านั้น แอบดูแต่ละครั้งตัดกล่องที่เหลือลงครึ่งหนึ่ง",
    },
    hints: [
      { en: "The boxes are in order, so the middle box tells you which half to keep.", th: "กล่องเรียงอยู่ กล่องตรงกลางบอกได้ว่าควรเก็บครึ่งไหนไว้" },
      { en: "15 boxes, then 7, then 3, then 1.", th: "15 กล่อง แล้ว 7 แล้ว 3 แล้ว 1" },
      { en: "{answer}", th: "{answer}" },
    ],
    phases: [
      {
        kind: "search",
        values: SORTED_15,
        target: 31,
        peekLimit: 4,
        prompt: { en: "Find 31 in 4 peeks.", th: "หาเลข 31 ภายใน 4 ครั้ง" },
      },
      {
        kind: "search",
        values: SORTED_15,
        target: 9,
        peekLimit: 4,
        prompt: { en: "Same shelf. Now find 9 in 4 peeks.", th: "ชั้นเดิม คราวนี้หาเลข 9 ภายใน 4 ครั้ง" },
      },
    ],
  },
  {
    id: "g5-search-03-same-boxes",
    mode: "search",
    title: { en: "Level 3: Messy or Sorted?", th: "ด่าน 3: รกหรือเรียง?" },
    difficulty: 3,
    intro: {
      en: "The same ten numbers, twice. First they are mixed up, then they are sorted. Which search is faster?",
      th: "ตัวเลขสิบตัวชุดเดียวกัน สองครั้ง ครั้งแรกปนกัน ครั้งที่สองเรียงแล้ว การค้นหาแบบไหนเร็วกว่ากัน?",
    },
    detail: {
      en: "Messy shelf: up to 10 peeks. Sorted shelf: only 4.",
      th: "ชั้นรก: แอบดูได้ถึง 10 ครั้ง ชั้นเรียง: แค่ 4 ครั้ง",
    },
    win: {
      en: "Same numbers, but sorting made the search much faster!",
      th: "ตัวเลขเหมือนกัน แต่การเรียงทำให้ค้นหาได้เร็วกว่ามาก!",
    },
    lesson: {
      en: "Pick the search to fit the list: linear for messy lists, binary for sorted ones.",
      th: "เลือกวิธีค้นหาให้เหมาะกับลิสต์: เชิงเส้นสำหรับลิสต์ที่ไม่เรียง ทวิภาคสำหรับลิสต์ที่เรียงแล้ว",
    },
    hints: [
      { en: "Is this shelf sorted? That decides how you search.", th: "ชั้นนี้เรียงหรือยัง? คำตอบบอกว่าควรค้นหาแบบไหน" },
      { en: "Messy: go one by one. Sorted: start in the middle.", th: "ไม่เรียง: ดูทีละกล่อง เรียงแล้ว: เริ่มที่ตรงกลาง" },
      { en: "{answer}", th: "{answer}" },
    ],
    phases: [
      {
        kind: "search",
        unsorted: true,
        values: MESSY_10,
        target: 2,
        peekLimit: 10,
        prompt: { en: "Messy shelf: find 2.", th: "ชั้นรก: หาเลข 2" },
      },
      {
        kind: "search",
        values: [...MESSY_10].sort((a, b) => a - b),
        target: 2,
        peekLimit: 4,
        prompt: { en: "Sorted shelf: find 2 again, in 4 peeks.", th: "ชั้นที่เรียงแล้ว: หาเลข 2 อีกครั้ง ภายใน 4 ครั้ง" },
      },
    ],
  },
  {
    id: "g5-search-04-big-library",
    mode: "search",
    look: "book",
    title: { en: "Level 4: Thirty-One Books", th: "ด่าน 4: หนังสือสามสิบเอ็ดเล่ม" },
    difficulty: 4,
    intro: {
      en: "A big library shelf with 31 books in number order. Can you find a book in just 5 peeks?",
      th: "ชั้นหนังสือใหญ่ มีหนังสือ 31 เล่มเรียงตามเลข หาหนังสือให้เจอด้วยการแอบดูแค่ 5 ครั้งได้ไหม?",
    },
    detail: { en: "Only 5 peeks for each search.", th: "แอบดูได้แค่ 5 ครั้งต่อการค้นหา" },
    win: { en: "31 books, 5 peeks. A linear search could need 31!", th: "31 เล่ม 5 ครั้ง ถ้าค้นแบบเชิงเส้นอาจต้องดูถึง 31 ครั้ง!" },
    lesson: {
      en: "Double the books and binary search needs only one more peek.",
      th: "ถ้าหนังสือเพิ่มเป็นสองเท่า การค้นหาแบบทวิภาคใช้เพิ่มแค่หนึ่งครั้ง",
    },
    hints: [
      { en: "31 books, then 15, 7, 3, 1. That is five peeks.", th: "31 เล่ม แล้ว 15, 7, 3, 1 รวมห้าครั้ง" },
      { en: "Always peek at the middle of the books that are still possible.", th: "แอบดูเล่มตรงกลางของช่วงที่ยังเป็นไปได้เสมอ" },
      { en: "{answer}", th: "{answer}" },
    ],
    phases: [
      {
        kind: "search",
        values: SORTED_31,
        target: 66,
        peekLimit: 5,
        prompt: { en: "Find book 66 in 5 peeks.", th: "หาหนังสือเลข 66 ภายใน 5 ครั้ง" },
      },
      {
        kind: "search",
        values: SORTED_31,
        target: 20,
        peekLimit: 5,
        prompt: { en: "Now find book 20 in 5 peeks.", th: "คราวนี้หาหนังสือเลข 20 ภายใน 5 ครั้ง" },
      },
    ],
  },
  {
    id: "g5-search-05-boss",
    mode: "search",
    look: "book",
    boss: true,
    title: { en: "Level 5: The Search Contest (Boss)", th: "ด่าน 5: การแข่งขันค้นหา (ด่านบอส)" },
    difficulty: 5,
    intro: {
      en: "Boss level! Three shelves: one messy, two sorted. Choose the right search for each one!",
      th: "ด่านบอส! มีสามชั้น: ชั้นรกหนึ่งชั้น และชั้นที่เรียงแล้วสองชั้น เลือกวิธีค้นหาให้ถูกกับแต่ละชั้น!",
    },
    detail: {
      en: "Messy shelf of 12, then sorted shelves of 20 and 31 with 5 peeks each.",
      th: "ชั้นรก 12 เล่ม แล้วชั้นเรียงแล้ว 20 และ 31 เล่ม แอบดูได้ชั้นละ 5 ครั้ง",
    },
    win: {
      en: "Search champion! You know when to scan and when to split.",
      th: "แชมป์การค้นหา! เธอรู้ว่าเมื่อไรควรดูทีละเล่ม และเมื่อไรควรแบ่งครึ่ง",
    },
    lesson: {
      en: "Computers search huge lists all the time. Keeping data sorted makes searching fast.",
      th: "คอมพิวเตอร์ค้นหาในลิสต์ใหญ่มากตลอดเวลา การเก็บข้อมูลให้เรียงไว้ทำให้ค้นหาเร็ว",
    },
    hints: [
      { en: "First ask: is this shelf sorted?", th: "ถามตัวเองก่อน: ชั้นนี้เรียงหรือยัง?" },
      { en: "Messy: one by one. Sorted: middle, then half, then half again.", th: "ไม่เรียง: ทีละเล่ม เรียงแล้ว: ตรงกลาง แล้วครึ่ง แล้วครึ่งอีก" },
      { en: "{answer}", th: "{answer}" },
    ],
    phases: [
      {
        kind: "search",
        unsorted: true,
        values: [45, 12, 78, 33, 5, 61, 27, 90, 18, 54, 39, 70],
        target: 54,
        peekLimit: 12,
        prompt: { en: "Shelf 1 is messy. Find book 54.", th: "ชั้นที่ 1 ไม่เรียง หาหนังสือเลข 54" },
      },
      {
        kind: "search",
        values: SORTED_20,
        target: 71,
        peekLimit: 5,
        prompt: { en: "Shelf 2 is sorted. Find book 71 in 5 peeks.", th: "ชั้นที่ 2 เรียงแล้ว หาหนังสือเลข 71 ภายใน 5 ครั้ง" },
      },
      {
        kind: "search",
        values: SORTED_31,
        target: 79,
        peekLimit: 5,
        prompt: { en: "Shelf 3 is sorted too. Find book 79 in 5 peeks.", th: "ชั้นที่ 3 ก็เรียงแล้ว หาหนังสือเลข 79 ภายใน 5 ครั้ง" },
      },
    ],
  },
];

const passPrompt = (top: number, passes: number) => ({
  en: `Sort the crates from 1 to ${top}. Bubble sort needs ${passes} ${passes === 1 ? "pass" : "passes"} here.`,
  th: `เรียงลังจาก 1 ถึง ${top} ถ้าใช้การเรียงแบบบับเบิล ต้องไล่ ${passes} รอบ`,
});

const SORT_LEVELS: ShelfLevelData[] = [
  {
    id: "g5-sort-01-bubble",
    mode: "sort",
    title: { en: "Level 1: Bubble Up", th: "ด่าน 1: ฟองลอยขึ้น" },
    difficulty: 1,
    intro: {
      en: "Bubble sort: go along the shelf from the left. If two neighbours are the wrong way round, swap them. Big numbers bubble to the end!",
      th: "การเรียงแบบบับเบิล: ไล่จากซ้ายไปขวา ถ้าลังสองใบที่ติดกันสลับที่ผิด ให้สลับมัน เลขใหญ่จะลอยไปท้ายแถวเหมือนฟอง!",
    },
    detail: { en: "It can be done in 7 swaps.", th: "ทำได้ใน 7 ครั้ง" },
    win: { en: "Sorted! The biggest crate bubbled to the end first.", th: "เรียงเสร็จแล้ว! ลังใหญ่สุดลอยไปท้ายแถวก่อน" },
    lesson: {
      en: "One pass of bubble sort moves the biggest number to the end. Repeat passes until nothing swaps.",
      th: "บับเบิลหนึ่งรอบ ทำให้เลขใหญ่สุดไปอยู่ท้ายแถว ทำซ้ำหลายรอบจนไม่มีอะไรต้องสลับ",
    },
    hints: [
      { en: "Start at the left. Compare the first two crates.", th: "เริ่มทางซ้าย เทียบลังสองใบแรก" },
      { en: "Swap only neighbours that are the wrong way round, then move one step right.", th: "สลับเฉพาะคู่ที่ผิดลำดับ แล้วขยับไปทางขวาหนึ่งช่อง" },
      { en: "{answer}", th: "{answer}" },
    ],
    phases: [{ kind: "sort", values: [4, 1, 6, 2, 5, 3], optimalSwaps: 7, bubblePasses: 3, prompt: passPrompt(6, 3) }],
  },
  {
    id: "g5-sort-02-almost-sorted",
    mode: "sort",
    title: { en: "Level 2: Almost Sorted", th: "ด่าน 2: เกือบเรียงแล้ว" },
    difficulty: 2,
    intro: {
      en: "This shelf is nearly in order. Only a few crates are swapped. How quick can you be?",
      th: "ชั้นนี้เกือบเรียงแล้ว มีแค่ไม่กี่ลังที่สลับที่อยู่ เธอจะทำได้เร็วแค่ไหน?",
    },
    detail: { en: "It can be done in 3 swaps.", th: "ทำได้ใน 3 ครั้ง" },
    win: { en: "Just three swaps! One pass was enough.", th: "แค่สามครั้ง! ไล่รอบเดียวก็พอ" },
    lesson: {
      en: "A list that is almost sorted needs very few swaps. The work depends on how mixed up it is.",
      th: "ลิสต์ที่เกือบเรียงแล้วต้องสลับน้อยมาก งานจะมากหรือน้อยขึ้นกับว่าลิสต์ปนกันแค่ไหน",
    },
    hints: [
      { en: "Look for pairs of neighbours that are the wrong way round.", th: "มองหาคู่ที่ติดกันแต่ผิดลำดับ" },
      { en: "There are only three wrong pairs. Fix each one.", th: "มีคู่ที่ผิดแค่สามคู่ แก้ทีละคู่" },
      { en: "{answer}", th: "{answer}" },
    ],
    phases: [
      { kind: "sort", values: [2, 1, 3, 5, 4, 6, 8, 7], optimalSwaps: 3, bubblePasses: 1, prompt: passPrompt(8, 1) },
    ],
  },
  {
    id: "g5-sort-03-backwards",
    mode: "sort",
    title: { en: "Level 3: Totally Backwards", th: "ด่าน 3: กลับหัวหมดเลย" },
    difficulty: 3,
    intro: {
      en: "Oh no, the shelf is completely backwards! Every pair is the wrong way round. This is the worst case.",
      th: "แย่แล้ว ชั้นกลับด้านหมดเลย! ทุกคู่ผิดลำดับ นี่คือกรณีที่แย่ที่สุด",
    },
    detail: { en: "It can be done in 10 swaps.", th: "ทำได้ใน 10 ครั้ง" },
    win: { en: "Ten swaps for five crates. That is the most it can ever take!", th: "ห้าลังสลับสิบครั้ง นี่คือจำนวนมากที่สุดที่เป็นไปได้!" },
    lesson: {
      en: "A backwards list is the worst case: every pair of crates must swap once.",
      th: "ลิสต์ที่กลับด้านคือกรณีแย่ที่สุด ลังทุกคู่ต้องสลับกันหนึ่งครั้ง",
    },
    hints: [
      { en: "Move the 5 to the end first, one swap at a time.", th: "ย้ายเลข 5 ไปท้ายแถวก่อน สลับทีละครั้ง" },
      { en: "Then do the same with 4, then 3, then 2.", th: "แล้วทำแบบเดียวกันกับ 4 แล้ว 3 แล้ว 2" },
      { en: "{answer}", th: "{answer}" },
    ],
    phases: [{ kind: "sort", values: [5, 4, 3, 2, 1], optimalSwaps: 10, bubblePasses: 4, prompt: passPrompt(5, 4) }],
  },
  {
    id: "g5-sort-04-two-shelves",
    mode: "sort",
    title: { en: "Level 4: Two Big Shelves", th: "ด่าน 4: ชั้นใหญ่สองชั้น" },
    difficulty: 4,
    intro: {
      en: "Two shelves to sort, with seven and eight crates. Use the fewest swaps you can.",
      th: "มีสองชั้นต้องเรียง เจ็ดลังและแปดลัง ใช้จำนวนครั้งที่สลับให้น้อยที่สุด",
    },
    detail: { en: "10 swaps, then 8 swaps.", th: "สลับ 10 ครั้ง แล้ว 8 ครั้ง" },
    win: { en: "Two shelves, no wasted swaps. Super sorter!", th: "สองชั้น ไม่มีการสลับที่เสียเปล่า นักเรียงตัวจริง!" },
    lesson: {
      en: "Every swap of a wrong-way pair fixes exactly one pair. So the fewest swaps = the number of wrong-way pairs.",
      th: "สลับคู่ที่ผิดหนึ่งครั้ง แก้ได้หนึ่งคู่พอดี จำนวนครั้งน้อยที่สุดจึงเท่ากับจำนวนคู่ที่ผิดลำดับ",
    },
    hints: [
      { en: "Never swap two crates that are already in order.", th: "อย่าสลับลังสองใบที่เรียงถูกอยู่แล้ว" },
      { en: "Bubble the biggest crate to the end, then the next biggest.", th: "ดันลังใหญ่สุดไปท้ายแถว แล้วตามด้วยลังใหญ่รองลงมา" },
      { en: "{answer}", th: "{answer}" },
    ],
    phases: [
      { kind: "sort", values: [3, 7, 1, 5, 2, 6, 4], optimalSwaps: 10, bubblePasses: 3, prompt: passPrompt(7, 3) },
      { kind: "sort", values: [1, 5, 2, 8, 3, 6, 4, 7], optimalSwaps: 8, bubblePasses: 3, prompt: passPrompt(8, 3) },
    ],
  },
  {
    id: "g5-sort-05-boss",
    mode: "mixed",
    look: "book",
    boss: true,
    title: { en: "Level 5: Sort, Then Search (Boss)", th: "ด่าน 5: เรียงแล้วค้นหา (ด่านบอส)" },
    difficulty: 5,
    intro: {
      en: "Boss level! Sort eight new books, then find a book on the big sorted shelf. Sorting pays off!",
      th: "ด่านบอส! เรียงหนังสือใหม่แปดเล่ม แล้วหาหนังสือในชั้นใหญ่ที่เรียงแล้ว การเรียงมีประโยชน์จริงๆ!",
    },
    detail: { en: "Sort in 11 swaps, then find the book with 4 peeks.", th: "เรียงให้ได้ใน 11 ครั้ง แล้วหาหนังสือโดยแอบดู 4 ครั้ง" },
    win: { en: "Sorted and found! You beat the sorting boss.", th: "เรียงเสร็จและหาเจอ! เธอชนะบอสการเรียงแล้ว" },
    lesson: {
      en: "We sort data so that later we can search it fast.",
      th: "เราเรียงข้อมูล เพื่อให้ค้นหาได้เร็วในภายหลัง",
    },
    hints: [
      { en: "Sort first, with as few swaps as you can.", th: "เรียงก่อน โดยสลับให้น้อยที่สุด" },
      { en: "On the sorted shelf, always peek at the middle.", th: "บนชั้นที่เรียงแล้ว ให้แอบดูตรงกลางเสมอ" },
      { en: "{answer}", th: "{answer}" },
    ],
    phases: [
      {
        kind: "sort",
        values: [4, 2, 7, 1, 6, 3, 8, 5],
        optimalSwaps: 11,
        bubblePasses: 3,
        prompt: {
          en: "Step 1: sort the books from 1 to 8. Bubble sort needs 3 passes here.",
          th: "ขั้นที่ 1: เรียงหนังสือจาก 1 ถึง 8 ถ้าใช้การเรียงแบบบับเบิล ต้องไล่ 3 รอบ",
        },
      },
      {
        kind: "search",
        values: SORTED_15,
        target: 47,
        peekLimit: 4,
        prompt: { en: "Step 2: find book 47 on the sorted shelf, in 4 peeks.", th: "ขั้นที่ 2: หาหนังสือเลข 47 ในชั้นที่เรียงแล้ว ภายใน 4 ครั้ง" },
      },
    ],
  },
];

export const SEARCH_ISLAND: ShelfIsland = {
  kind: "shelf",
  id: "g5-search",
  title: { en: "Search Island", th: "เกาะการค้นหา" },
  skill: { en: "Linear & binary search", th: "ค้นหาแบบเชิงเส้นและทวิภาค" },
  emoji: "🔎",
  levels: SEARCH_LEVELS,
};

export const SORT_ISLAND: ShelfIsland = {
  kind: "shelf",
  id: "g5-sort",
  title: { en: "Sort Island", th: "เกาะการเรียงลำดับ" },
  skill: { en: "Bubble sort", th: "การเรียงแบบบับเบิล" },
  emoji: "📶",
  levels: SORT_LEVELS,
};
