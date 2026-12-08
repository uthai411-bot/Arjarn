import type { Block, BlockKind, Cond, LogicOp, RobotLevel } from "./robotEngine";

export interface Line {
  en: string;
  th: string;
}

/**
 * One level of a robot island. `optimalBlocks`, `flatBlocks` and `bugs` are stored as
 * data and proven by scripts/verify-robot-levels.mjs, so the app never has to ship or
 * compute solutions at runtime.
 */
export interface IslandLevel {
  /** The main board. */
  level: RobotLevel;
  /** Extra boards the SAME program must also solve (Condition Island). */
  variants?: RobotLevel[];
  title: Line;
  /** 1 (easiest) to 5 (boss). Must never go down from one level to the next. */
  difficulty: 1 | 2 | 3 | 4 | 5;
  /** Fewest blocks that solve the level (Bug Island: size of the program). */
  optimalBlocks: number;
  /** Loop Island: fewest blocks with no loop at all. */
  flatBlocks?: number;
  /** Bug Island: the broken program the child starts with. */
  buggy?: Block[];
  /** Bug Island: fewest edits that fix it. */
  bugs?: number;
  /** Overrides the island's palette for this level. */
  palette?: BlockKind[];
  /** Which checks the If block offers on this level (Condition Island). */
  conds?: Cond[];
  /** Grade 5: how deep loops may nest (1 = no loop inside a loop, the Grade 4 rule). */
  nest?: number;
  /** Grade 5: the same limit inside My Block (defaults to `nest`). */
  nestInMyBlock?: number;
  /** Grade 5 Logic Island: which logic words the If / Repeat-until blocks offer. */
  logic?: Array<"not" | LogicOp>;
  wallStyle: "rock" | "water";
  boss?: boolean;
  intro: Line;
  win: Line;
  /** The one idea this level teaches, shown on the win screen. */
  lesson: Line;
  /** Hint ladder: broad nudge → the pattern → the full structure. */
  hints: [Line, Line, Line];
}

export const SHARED_COPY = {
  bump: {
    en: "Oops, I bumped into something! Check your turns and counts.",
    th: "โอ๊ะ ฉันชนอะไรเข้า! ลองตรวจการเลี้ยวและจำนวนครั้งดูนะ",
  },
  incomplete: {
    en: "Almost! Some coins are still left. Look for the pattern again.",
    th: "ใกล้แล้ว! ยังเหลือเหรียญอยู่ ลองมองหาแบบที่ซ้ำกันอีกครั้ง",
  },
  tooMany: {
    en: "That is too many blocks. Can you make it shorter?",
    th: "บล็อกเยอะเกินไป ทำให้สั้นลงได้ไหม?",
  },
} satisfies Record<string, Line>;

export const LOOP_ISLAND: IslandLevel[] = [
  {
    level: {
      id: "loops-01-straight",
      cols: 7,
      rows: 3,
      start: { x: 0, y: 1, dir: "E" },
      coins: [1, 2, 3, 4, 5, 6].map((x) => ({ x, y: 1 })),
      walls: [],
      blockLimit: 2,
    },
    title: { en: "Level 1: Straight Shot", th: "ด่าน 1: ทางตรงเหรียญทอง" },
    difficulty: 1,
    optimalBlocks: 2,
    flatBlocks: 6,
    wallStyle: "rock",
    intro: {
      en: "Let's warm up! The coins are in a straight line, but I only have two blocks. Can a repeat block help me walk all the way?",
      th: "อุ่นเครื่องกัน! เหรียญเรียงเป็นเส้นตรง แต่ฉันมีบล็อกแค่สองอัน บล็อกทำซ้ำช่วยให้ฉันเดินไปจนสุดได้ไหม?",
    },
    win: {
      en: "Yes! One loop did the work of six blocks!",
      th: "เย้! ลูปเดียวทำงานแทนหกบล็อกเลย!",
    },
    lesson: {
      en: "A loop repeats the blocks inside it as many times as you choose.",
      th: "ลูปทำบล็อกที่อยู่ข้างในซ้ำ ตามจำนวนครั้งที่เราเลือก",
    },
    hints: [
      { en: "How many steps forward do I need to take?", th: "ฉันต้องเดินหน้ากี่ก้าวนะ?" },
      { en: "Put one Forward block inside a Repeat block.", th: "ใส่บล็อกเดินหน้าหนึ่งอันไว้ในบล็อกทำซ้ำ" },
      { en: "Repeat 6 times: Forward.", th: "ทำซ้ำ 6 ครั้ง: เดินหน้า" },
    ],
  },
  {
    level: {
      id: "loops-02-pond",
      cols: 4,
      rows: 4,
      start: { x: 0, y: 0, dir: "E" },
      coins: [
        { x: 1, y: 0 },
        { x: 2, y: 0 },
        { x: 3, y: 0 },
        { x: 3, y: 1 },
        { x: 3, y: 2 },
        { x: 3, y: 3 },
        { x: 2, y: 3 },
        { x: 1, y: 3 },
        { x: 0, y: 3 },
        { x: 0, y: 2 },
        { x: 0, y: 1 },
      ],
      walls: [
        { x: 1, y: 1 },
        { x: 2, y: 1 },
        { x: 1, y: 2 },
        { x: 2, y: 2 },
      ],
      blockLimit: 5,
    },
    title: { en: "Level 2: Around the Pond", th: "ด่าน 2: เดินรอบสระน้ำ" },
    difficulty: 2,
    optimalBlocks: 5,
    flatBlocks: 14,
    wallStyle: "water",
    intro: {
      en: "There's a pond in the middle! Walk all the way around it to collect the coins. I only have five blocks.",
      th: "มีสระน้ำอยู่ตรงกลาง! เดินรอบสระเพื่อเก็บเหรียญให้หมด ฉันมีบล็อกแค่ห้าอัน",
    },
    win: {
      en: "Amazing! You put a turn inside a loop to go around the pond!",
      th: "สุดยอด! เธอใส่การเลี้ยวไว้ในลูปเพื่อเดินรอบสระ!",
    },
    lesson: {
      en: "A loop can hold more than one block, including turns.",
      th: "ในลูปใส่ได้หลายบล็อก รวมถึงการเลี้ยวด้วย",
    },
    hints: [
      {
        en: "Each side of the pond looks the same. What do I do on one side?",
        th: "แต่ละด้านของสระเหมือนกัน ด้านหนึ่งฉันต้องทำอะไรบ้าง?",
      },
      {
        en: "One side is: forward, forward, forward, then turn right.",
        th: "หนึ่งด้านคือ เดินหน้า เดินหน้า เดินหน้า แล้วเลี้ยวขวา",
      },
      {
        en: "Repeat 4 times: Forward, Forward, Forward, Turn Right.",
        th: "ทำซ้ำ 4 ครั้ง: เดินหน้า เดินหน้า เดินหน้า เลี้ยวขวา",
      },
    ],
  },
  {
    level: {
      id: "loops-03-staircase",
      cols: 6,
      rows: 6,
      start: { x: 0, y: 0, dir: "E" },
      coins: [
        { x: 1, y: 0 },
        { x: 1, y: 1 },
        { x: 2, y: 1 },
        { x: 2, y: 2 },
        { x: 3, y: 2 },
        { x: 3, y: 3 },
        { x: 4, y: 3 },
        { x: 4, y: 4 },
      ],
      walls: [],
      blockLimit: 6,
    },
    title: { en: "Level 3: The Coin Staircase", th: "ด่าน 3: บันไดเหรียญทอง" },
    difficulty: 3,
    optimalBlocks: 5,
    flatBlocks: 15,
    wallStyle: "rock",
    intro: {
      en: "This time the coins go down like stairs! I have six blocks. Can you find the pattern of one step?",
      th: "คราวนี้เหรียญเรียงลงเป็นขั้นบันได! ฉันมีบล็อกหกอัน หาแบบของหนึ่งขั้นให้เจอไหม?",
    },
    win: {
      en: "Great job! You found the pattern of one step and looped it!",
      th: "เก่งมาก! เธอหาแบบของหนึ่งขั้นเจอ แล้วใส่ลูป!",
    },
    lesson: {
      en: "Look for the smallest piece that repeats, then loop it.",
      th: "หาชิ้นเล็กที่สุดที่ซ้ำกัน แล้วใส่ลูป",
    },
    hints: [
      {
        en: "Look at the coins. Do you see steps going down like a staircase?",
        th: "ดูเหรียญสิ เห็นขั้นบันไดเดินลงไหม?",
      },
      {
        en: "Each step is the same: forward, turn right, forward, turn left.",
        th: "ทุกขั้นเหมือนกัน: เดินหน้า เลี้ยวขวา เดินหน้า เลี้ยวซ้าย",
      },
      {
        en: "Repeat 4 times: Forward, Turn Right, Forward, Turn Left.",
        th: "ทำซ้ำ 4 ครั้ง: เดินหน้า เลี้ยวขวา เดินหน้า เลี้ยวซ้าย",
      },
    ],
  },
  {
    level: {
      id: "loops-04-corner",
      cols: 6,
      rows: 5,
      start: { x: 0, y: 0, dir: "E" },
      coins: [
        { x: 1, y: 0 },
        { x: 2, y: 0 },
        { x: 3, y: 0 },
        { x: 4, y: 0 },
        { x: 5, y: 0 },
        { x: 5, y: 1 },
        { x: 5, y: 2 },
        { x: 5, y: 3 },
        { x: 5, y: 4 },
      ],
      walls: [
        { x: 2, y: 2 },
        { x: 3, y: 3 },
        { x: 1, y: 4 },
      ],
      blockLimit: 5,
    },
    title: { en: "Level 4: Two Loops", th: "ด่าน 4: สองลูปต่อกัน" },
    difficulty: 3,
    optimalBlocks: 5,
    flatBlocks: 10,
    wallStyle: "rock",
    intro: {
      en: "The path turns a corner! One loop is not enough this time. I have five blocks.",
      th: "ทางเลี้ยวหัวมุม! คราวนี้ลูปเดียวไม่พอ ฉันมีบล็อกห้าอัน",
    },
    win: {
      en: "Brilliant! You used two loops, one after the other!",
      th: "เยี่ยมมาก! เธอใช้สองลูปต่อกัน!",
    },
    lesson: {
      en: "A program can have several loops, one after another.",
      th: "โปรแกรมหนึ่งมีหลายลูปต่อกันได้",
    },
    hints: [
      {
        en: "Split the path into two straight parts. What happens in between?",
        th: "แบ่งทางเป็นสองช่วงตรง ระหว่างสองช่วงเกิดอะไรขึ้น?",
      },
      {
        en: "Walk straight, turn right once, then walk straight again.",
        th: "เดินตรง เลี้ยวขวาหนึ่งครั้ง แล้วเดินตรงอีก",
      },
      {
        en: "Repeat 5 times: Forward. Then Turn Right. Then Repeat 4 times: Forward.",
        th: "ทำซ้ำ 5 ครั้ง: เดินหน้า → เลี้ยวขวา → ทำซ้ำ 4 ครั้ง: เดินหน้า",
      },
    ],
  },
  {
    level: {
      id: "loops-05-giant-stairs",
      cols: 7,
      rows: 7,
      start: { x: 0, y: 0, dir: "E" },
      coins: [
        { x: 1, y: 0 },
        { x: 2, y: 0 },
        { x: 2, y: 1 },
        { x: 2, y: 2 },
        { x: 3, y: 2 },
        { x: 4, y: 2 },
        { x: 4, y: 3 },
        { x: 4, y: 4 },
        { x: 5, y: 4 },
        { x: 6, y: 4 },
        { x: 6, y: 5 },
        { x: 6, y: 6 },
      ],
      walls: [
        { x: 3, y: 0 },
        { x: 0, y: 2 },
        { x: 5, y: 1 },
        { x: 1, y: 4 },
        { x: 2, y: 5 },
        { x: 4, y: 6 },
      ],
      blockLimit: 7,
    },
    title: { en: "Level 5: Giant Stairs", th: "ด่าน 5: บันไดยักษ์" },
    difficulty: 4,
    optimalBlocks: 7,
    flatBlocks: 17,
    wallStyle: "rock",
    intro: {
      en: "Giant stairs! Each step is twice as big, and rocks block the wrong way. I have seven blocks.",
      th: "บันไดยักษ์! แต่ละขั้นใหญ่เป็นสองเท่า และมีก้อนหินขวางทางผิด ฉันมีบล็อกเจ็ดอัน",
    },
    win: {
      en: "Wow! Your loop had six blocks inside. That's a big pattern!",
      th: "ว้าว! ลูปของเธอมีหกบล็อกข้างใน เป็นแบบที่ใหญ่มาก!",
    },
    lesson: {
      en: "Patterns can be long. Find exactly where one repeat ends and the next one begins.",
      th: "แบบที่ซ้ำอาจยาว ต้องหาให้เจอว่าแต่ละรอบเริ่มและจบตรงไหน",
    },
    hints: [
      {
        en: "Count how many squares each step goes across, and how many it goes down.",
        th: "นับดูว่าแต่ละขั้นเดินไปกี่ช่อง และลงกี่ช่อง",
      },
      {
        en: "One step: forward, forward, turn right, forward, forward, turn left.",
        th: "หนึ่งขั้น: เดินหน้า เดินหน้า เลี้ยวขวา เดินหน้า เดินหน้า เลี้ยวซ้าย",
      },
      {
        en: "Repeat 3 times: those six blocks.",
        th: "ทำซ้ำ 3 ครั้ง: หกบล็อกนั้น",
      },
    ],
  },
  {
    level: {
      id: "loops-06-boss",
      cols: 7,
      rows: 5,
      start: { x: 0, y: 0, dir: "E" },
      coins: [
        { x: 1, y: 0 },
        { x: 1, y: 1 },
        { x: 2, y: 1 },
        { x: 2, y: 2 },
        { x: 3, y: 2 },
        { x: 3, y: 3 },
        { x: 4, y: 3 },
        { x: 5, y: 3 },
        { x: 6, y: 3 },
      ],
      walls: [
        { x: 4, y: 1 },
        { x: 5, y: 2 },
        { x: 0, y: 3 },
        { x: 6, y: 1 },
        { x: 2, y: 4 },
      ],
      blockLimit: 7,
    },
    title: { en: "Level 6: Island Tour (Boss)", th: "ด่าน 6: ทัวร์รอบเกาะ (ด่านบอส)" },
    difficulty: 5,
    optimalBlocks: 7,
    flatBlocks: 15,
    wallStyle: "rock",
    boss: true,
    intro: {
      en: "Boss level! First come the stairs, then a straight road to the end. I have seven blocks. Can you plan it all?",
      th: "ด่านบอส! ขั้นแรกเป็นบันได แล้วเป็นถนนตรงไปจนสุด ฉันมีบล็อกเจ็ดอัน วางแผนทั้งหมดได้ไหม?",
    },
    win: {
      en: "You beat the boss! You planned two different loops all by yourself!",
      th: "ชนะบอสแล้ว! เธอวางแผนสองลูปที่ต่างกันได้เองเลย!",
    },
    lesson: {
      en: "Big problems are made of smaller patterns. Find each one, then loop it.",
      th: "ปัญหาใหญ่ประกอบด้วยแบบเล็กๆ หาให้เจอทีละแบบ แล้วใส่ลูป",
    },
    hints: [
      {
        en: "There are two different patterns. Find where the stairs end.",
        th: "มีสองแบบที่ต่างกัน หาให้เจอว่าบันไดจบตรงไหน",
      },
      {
        en: "Stairs: forward, right, forward, left, three times. Then the road.",
        th: "บันได: เดินหน้า ขวา เดินหน้า ซ้าย สามครั้ง แล้วต่อด้วยถนน",
      },
      {
        en: "Repeat 3: Forward, Right, Forward, Left. Then Repeat 3: Forward.",
        th: "ทำซ้ำ 3: เดินหน้า ขวา เดินหน้า ซ้าย แล้วทำซ้ำ 3: เดินหน้า",
      },
    ],
  },
];
