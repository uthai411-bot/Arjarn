// List Island: Grade 4 "lists" skills (position/index, add & remove, sorting, searching)
// as shelf puzzles. Pure data + pure logic, no React, so scripts/verify-list-levels.mjs
// can prove every level's optimum before it ships.
import type { Line } from "./robotLevels";

export interface ShelfItemInfo {
  emoji: string;
  name: Line;
}

export const SHELF_ITEMS = {
  apple: { emoji: "🍎", name: { en: "Apple", th: "แอปเปิล" } },
  banana: { emoji: "🍌", name: { en: "Banana", th: "กล้วย" } },
  carrot: { emoji: "🥕", name: { en: "Carrot", th: "แครอท" } },
  grapes: { emoji: "🍇", name: { en: "Grapes", th: "องุ่น" } },
  watermelon: { emoji: "🍉", name: { en: "Watermelon", th: "แตงโม" } },
  cheese: { emoji: "🧀", name: { en: "Cheese", th: "ชีส" } },
  strawberry: { emoji: "🍓", name: { en: "Strawberry", th: "สตรอว์เบอร์รี" } },
  corn: { emoji: "🌽", name: { en: "Corn", th: "ข้าวโพด" } },
} satisfies Record<string, ShelfItemInfo>;

export type ShelfItemKey = keyof typeof SHELF_ITEMS;

/** One task inside a level. A level is a short sequence of these. */
export type ShelfPhase =
  | {
      kind: "index";
      items: ShelfItemKey[];
      /** 1-based position the kid must tap. */
      ask: number;
      /** Show position numbers under the crates (training wheels for the first question). */
      showPositions: boolean;
      prompt: Line;
    }
  | {
      kind: "edit";
      start: ShelfItemKey[];
      target: ShelfItemKey[];
      /** Items offered by the "Add … to the end" buttons (may include distractors). */
      addable: ShelfItemKey[];
      /** Fewest remove/add operations; proven by the verifier. */
      optimalOps: number;
      prompt: Line;
    }
  | {
      kind: "sort";
      values: number[];
      /** Fewest neighbour swaps = number of inversions; proven by the verifier. */
      optimalSwaps: number;
      /**
       * Grade 5: passes of bubble sort (left to right, swapping wrong-way neighbours) that
       * swap anything. Proven by the verifier, which also checks the prompt mentions it.
       */
      bubblePasses?: number;
      prompt: Line;
    }
  | {
      kind: "search";
      /** Strictly ascending (unless `unsorted`); hidden until peeked. */
      values: number[];
      target: number;
      /**
       * Worst case of always peeking in the middle; proven by the verifier. For an
       * `unsorted` shelf it is the number of boxes (a linear search may need them all).
       */
      peekLimit: number;
      /** Grade 5 linear search: the boxes are in no order, so a peek only says "not it". */
      unsorted?: boolean;
      prompt: Line;
    };

export interface ShelfLevelData {
  id: string;
  mode: "index" | "edit" | "sort" | "search" | "mixed";
  title: Line;
  /** 1 (easiest) to 5 (boss). Must never go down from one level to the next. */
  difficulty: 1 | 2 | 3 | 4 | 5;
  boss?: boolean;
  /** Crates (default) or books (library boss). Purely visual. */
  look?: "crate" | "book";
  intro: Line;
  /** One line about the rules/limits, shown on the intro card. */
  detail: Line;
  win: Line;
  /** The one idea this level teaches, shown on the win screen. */
  lesson: Line;
  /** Hint ladder: broad nudge → the pattern → the next step. Hint 3 contains "{answer}", filled live. */
  hints: [Line, Line, Line];
  phases: ShelfPhase[];
}

// ─── Pure helpers (shared by the component and the verifier) ─────────────────

export function isSortedAscending(values: number[]): boolean {
  return values.every((v, i) => i === 0 || values[i - 1] < v);
}

/** Fewest swaps of neighbours that sort the list = number of out-of-order pairs. */
export function countInversions(values: number[]): number {
  let n = 0;
  for (let i = 0; i < values.length; i++) for (let j = i + 1; j < values.length; j++) if (values[i] > values[j]) n++;
  return n;
}

/** Bubble-sort passes (left to right) that make at least one swap. */
export function bubblePassCount(values: number[]): number {
  const v = [...values];
  let passes = 0;
  for (;;) {
    let swapped = false;
    for (let i = 0; i + 1 < v.length; i++) {
      if (v[i] > v[i + 1]) {
        [v[i], v[i + 1]] = [v[i + 1], v[i]];
        swapped = true;
      }
    }
    if (!swapped) return passes;
    passes++;
  }
}

/** Index of the first neighbour pair that is the wrong way round, or -1 when sorted. */
export function firstAdjacentInversion(values: number[]): number {
  for (let i = 0; i + 1 < values.length; i++) if (values[i] > values[i + 1]) return i;
  return -1;
}

/**
 * Worst-case peeks to find any item among n sorted hidden boxes when you always
 * peek in the middle (= ceil(log2(n + 1))). This is also the best possible worst case.
 */
export function worstCasePeeks(n: number): number {
  return n <= 0 ? 0 : 1 + worstCasePeeks(Math.floor(n / 2));
}

/** Middle of the still-possible range [lo, hi] (inclusive). */
export function middleIndex(lo: number, hi: number): number {
  return Math.floor((lo + hi) / 2);
}

/**
 * With "remove any item" and "add to the end" only, the items you keep must be a prefix
 * of the target that appears (in order) in the current list. Returns that prefix length.
 */
export function keptPrefixLength(current: readonly string[], target: readonly string[]): number {
  let k = 0;
  for (const item of current) if (k < target.length && item === target[k]) k++;
  return k;
}

export function minEditOps(current: readonly string[], target: readonly string[]): number {
  const k = keptPrefixLength(current, target);
  return current.length - k + (target.length - k);
}

/** The fewest-steps plan from `current`: which indices to remove, then which items to append. */
export function editPlan<K extends string>(current: readonly K[], target: readonly K[]): { remove: number[]; add: K[] } {
  const remove: number[] = [];
  let k = 0;
  current.forEach((item, i) => {
    if (k < target.length && item === target[k]) k++;
    else remove.push(i);
  });
  return { remove, add: target.slice(k) };
}

export function sameList(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((x, i) => x === b[i]);
}

// ─── Levels ─────────────────────────────────────────────────────────────────

const FRUIT_SHELF: ShelfItemKey[] = ["apple", "banana", "carrot", "grapes", "watermelon", "cheese"];

export const LIST_ISLAND: ShelfLevelData[] = [
  {
    id: "list-01-positions",
    mode: "index",
    title: { en: "Level 1: Count the Crates", th: "ด่าน 1: นับลังบนชั้น" },
    difficulty: 1,
    intro: {
      en: "Welcome to List Island! A list keeps things in order, like crates on a shelf. Every crate has a position number, counting from the left.",
      th: "ยินดีต้อนรับสู่เกาะลิสต์! ลิสต์เก็บของเรียงตามลำดับ เหมือนลังบนชั้นวาง ลังทุกใบมีเลขตำแหน่ง นับจากทางซ้าย",
    },
    detail: { en: "Answer 3 questions.", th: "ตอบ 3 ข้อ" },
    win: {
      en: "Perfect counting! You found every item by its position.",
      th: "นับเก่งมาก! เธอหาของเจอทุกชิ้นจากตำแหน่งของมัน",
    },
    lesson: {
      en: "Every item in a list has a position. We count positions from the start of the list.",
      th: "ของทุกชิ้นในลิสต์มีตำแหน่ง เรานับตำแหน่งจากต้นลิสต์",
    },
    hints: [
      { en: "Start at the left end of the shelf.", th: "เริ่มที่ปลายซ้ายของชั้นวาง" },
      { en: "Touch each crate and count out loud: 1, 2, 3…", th: "แตะลังทีละใบแล้วนับออกเสียง 1, 2, 3…" },
      { en: "The answer is {answer}.", th: "คำตอบคือ {answer}" },
    ],
    phases: [
      {
        kind: "index",
        items: FRUIT_SHELF,
        ask: 2,
        showPositions: true,
        prompt: { en: "Please hand me item number 2!", th: "ช่วยหยิบของชิ้นที่ 2 ให้หน่อย!" },
      },
      {
        kind: "index",
        items: FRUIT_SHELF,
        ask: 5,
        showPositions: false,
        prompt: {
          en: "Now the numbers are hidden. Can you find item number 5?",
          th: "คราวนี้ซ่อนเลขแล้ว หาของชิ้นที่ 5 เจอไหม?",
        },
      },
      {
        kind: "index",
        items: FRUIT_SHELF,
        ask: 4,
        showPositions: false,
        prompt: { en: "Last one: item number 4, please!", th: "ข้อสุดท้าย: ขอของชิ้นที่ 4 หน่อย!" },
      },
    ],
  },
  {
    id: "list-02-shopping",
    mode: "edit",
    title: { en: "Level 2: Fix the Shopping List", th: "ด่าน 2: แก้ลิสต์ของที่ต้องซื้อ" },
    difficulty: 2,
    intro: {
      en: "My shopping shelf is wrong! Make it match the order card. You can take out any crate, but new crates only go on the end.",
      th: "ชั้นของที่ต้องซื้อของฉันผิด! ทำให้ตรงกับการ์ดรายการ เอาลังไหนออกก็ได้ แต่ลังใหม่ต่อได้แค่ท้ายแถว",
    },
    detail: { en: "It can be done in 4 changes.", th: "ทำได้ใน 4 ครั้ง" },
    win: {
      en: "The shelf matches the card! You took out and added just the right crates.",
      th: "ชั้นวางตรงกับการ์ดแล้ว! เธอเอาออกและเพิ่มลังได้ถูกต้อง",
    },
    lesson: {
      en: "We can change a list: take items out of it, or add new items to the end.",
      th: "เราเปลี่ยนลิสต์ได้ เอาของออก หรือเพิ่มของใหม่ต่อท้าย",
    },
    hints: [
      {
        en: "Compare the shelf with the card, one crate at a time from the left.",
        th: "เทียบชั้นวางกับการ์ดทีละลัง จากทางซ้าย",
      },
      {
        en: "Take out the crates that are not on the card first. Then add the missing ones in order.",
        th: "เอาลังที่ไม่มีในการ์ดออกก่อน แล้วค่อยเพิ่มลังที่ขาดตามลำดับ",
      },
      { en: "{answer}", th: "{answer}" },
    ],
    phases: [
      {
        kind: "edit",
        start: ["apple", "cheese", "banana", "carrot", "grapes"],
        target: ["apple", "banana", "grapes", "strawberry", "watermelon"],
        addable: ["strawberry", "watermelon", "cheese"],
        optimalOps: 4,
        prompt: { en: "Make the shelf match the order card.", th: "ทำให้ชั้นวางตรงกับการ์ดรายการ" },
      },
    ],
  },
  {
    id: "list-03-sort",
    mode: "sort",
    title: { en: "Level 3: Line Up by Size", th: "ด่าน 3: เรียงตามขนาด" },
    difficulty: 3,
    intro: {
      en: "The crates are all mixed up! Sort them from smallest to biggest. You can only swap two crates that are next to each other.",
      th: "ลังปนกันหมดเลย! เรียงจากเล็กไปใหญ่ สลับได้เฉพาะลังสองใบที่อยู่ติดกัน",
    },
    detail: { en: "It can be done in 6 swaps.", th: "ทำได้ใน 6 ครั้ง" },
    win: { en: "Sorted! Small to big, all in a row.", th: "เรียงเสร็จแล้ว! จากเล็กไปใหญ่ครบทั้งแถว" },
    lesson: {
      en: "Sorting puts a list in order. Swapping neighbours again and again can sort any list.",
      th: "การเรียงลำดับทำให้ลิสต์เป็นระเบียบ การสลับของที่อยู่ติดกันซ้ำๆ เรียงลิสต์ได้ทุกแบบ",
    },
    hints: [
      {
        en: "Look for two neighbours where the bigger one is on the left.",
        th: "หาลังสองใบที่ติดกัน ที่ใบใหญ่กว่าอยู่ทางซ้าย",
      },
      {
        en: "Swap any pair that is the wrong way round. Every good swap gets you closer!",
        th: "สลับคู่ที่กลับด้านอยู่ ทุกการสลับที่ถูกทำให้ใกล้เสร็จขึ้น!",
      },
      { en: "{answer}", th: "{answer}" },
    ],
    phases: [
      {
        kind: "sort",
        values: [3, 5, 1, 4, 2],
        optimalSwaps: 6,
        prompt: { en: "Sort the crates from 1 to 5.", th: "เรียงลังจาก 1 ถึง 5" },
      },
    ],
  },
  {
    id: "list-04-search",
    mode: "search",
    title: { en: "Level 4: The Mystery Boxes", th: "ด่าน 4: กล่องปริศนา" },
    difficulty: 4,
    intro: {
      en: "These boxes are in order from smallest to biggest, but the numbers are hidden. Find the right box with only 3 peeks!",
      th: "กล่องพวกนี้เรียงจากน้อยไปมาก แต่ซ่อนตัวเลขไว้ หากล่องที่ถูกให้เจอโดยแอบดูได้แค่ 3 ครั้ง!",
    },
    detail: { en: "Only 3 peeks for each search.", th: "แอบดูได้แค่ 3 ครั้งต่อการค้นหา" },
    win: {
      en: "Found it! Peeking in the middle cuts the boxes in half every time.",
      th: "เจอแล้ว! แอบดูตรงกลางทำให้กล่องที่ต้องหาเหลือครึ่งเดียวทุกครั้ง",
    },
    lesson: {
      en: "In a sorted list, check the middle first. Then you can skip half of the list each time.",
      th: "ในลิสต์ที่เรียงแล้ว ให้ดูตรงกลางก่อน แล้วจะตัดลิสต์ทิ้งได้ครึ่งหนึ่งทุกครั้ง",
    },
    hints: [
      {
        en: "The boxes are in order. Which box tells you the most?",
        th: "กล่องเรียงตามลำดับ กล่องไหนบอกข้อมูลได้มากที่สุด?",
      },
      {
        en: "Peek at the middle box. Too small? Go right. Too big? Go left.",
        th: "แอบดูกล่องตรงกลาง น้อยไป? ไปทางขวา มากไป? ไปทางซ้าย",
      },
      { en: "{answer}", th: "{answer}" },
    ],
    phases: [
      {
        kind: "search",
        values: [3, 8, 12, 15, 21, 27, 30],
        target: 21,
        peekLimit: 3,
        prompt: { en: "Find the box with 21 inside. You have 3 peeks.", th: "หากล่องที่มีเลข 21 แอบดูได้ 3 ครั้ง" },
      },
      {
        kind: "search",
        values: [2, 6, 9, 14, 19, 23, 28],
        target: 9,
        peekLimit: 3,
        prompt: { en: "New boxes! Now find 9, with 3 peeks.", th: "กล่องชุดใหม่! คราวนี้หาเลข 9 แอบดูได้ 3 ครั้ง" },
      },
    ],
  },
  {
    id: "list-05-library",
    mode: "mixed",
    title: { en: "Level 5: The Great Library", th: "ด่าน 5: ห้องสมุดยักษ์" },
    difficulty: 5,
    boss: true,
    look: "book",
    intro: {
      en: "Boss level! First sort the new books, then find one book in the giant library. Use everything you learned!",
      th: "ด่านบอส! เรียงหนังสือใหม่ก่อน แล้วหาหนังสือเล่มหนึ่งในห้องสมุดยักษ์ ใช้ทุกอย่างที่เรียนมา!",
    },
    detail: {
      en: "Sort in 7 swaps, then find the book with 4 peeks.",
      th: "เรียงให้ได้ใน 7 ครั้ง แล้วหาหนังสือโดยแอบดู 4 ครั้ง",
    },
    win: {
      en: "You beat the library boss! Sorted lists are super fast to search.",
      th: "เธอชนะบอสห้องสมุดแล้ว! ลิสต์ที่เรียงแล้วค้นหาได้เร็วมาก",
    },
    lesson: {
      en: "Sorted lists are fast to search. That is why computers sort their data so often.",
      th: "ลิสต์ที่เรียงแล้วค้นหาได้เร็ว นี่คือเหตุผลที่คอมพิวเตอร์ชอบเรียงข้อมูล",
    },
    hints: [
      {
        en: "To sort, fix neighbours that are the wrong way round. To search, start in the middle.",
        th: "ตอนเรียง ให้แก้คู่ที่ติดกันแต่กลับด้าน ตอนค้นหา ให้เริ่มที่ตรงกลาง",
      },
      {
        en: "Each middle peek cuts the shelf in half: 15 books, then 7, then 3, then 1.",
        th: "แอบดูตรงกลางแต่ละครั้งตัดชั้นครึ่งหนึ่ง: 15 เล่ม แล้ว 7 แล้ว 3 แล้ว 1",
      },
      { en: "{answer}", th: "{answer}" },
    ],
    phases: [
      {
        kind: "sort",
        values: [2, 5, 1, 6, 4, 3],
        optimalSwaps: 7,
        prompt: {
          en: "Step 1: sort the 6 new books from 1 to 6.",
          th: "ขั้นที่ 1: เรียงหนังสือใหม่ 6 เล่มจาก 1 ถึง 6",
        },
      },
      {
        kind: "search",
        values: [3, 7, 10, 14, 18, 22, 25, 29, 33, 37, 41, 45, 50, 54, 58],
        target: 41,
        peekLimit: 4,
        prompt: {
          en: "Step 2: find book 41 in the big library. You have 4 peeks!",
          th: "ขั้นที่ 2: หาหนังสือเลข 41 ในห้องสมุดใหญ่ แอบดูได้ 4 ครั้ง!",
        },
      },
    ],
  },
];
