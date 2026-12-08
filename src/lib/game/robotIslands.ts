import type { Block, BlockKind, Dir, PrimitiveBlock, RobotLevel } from "./robotEngine";
// The .ts extension lets the Node verifier script import this file directly.
import { LOOP_ISLAND } from "./robotLevels.ts";
import type { IslandLevel, Line } from "./robotLevels";

// The robot islands of the CS Grade 4 world, in play order. Every level here is
// checked by scripts/verify-robot-levels.mjs (solvable, fewest blocks, the new idea is
// really needed, difficulty never drops). The List Island is a different mechanic and
// lives in listLevels.ts.

/**
 * How the win screen compares the child's answer. Grade 5 adds nested (loops in loops),
 * until (Repeat-until), input (My Block with a number) and logic (not / and / or).
 */
export type IslandStat =
  | "blocks"
  | "loop"
  | "debug"
  | "maps"
  | "variable"
  | "function"
  | "nested"
  | "until"
  | "input"
  | "logic";

export interface RobotIsland {
  kind: "robot";
  id: string;
  title: Line;
  skill: Line;
  emoji: string;
  /** build: add blocks from the palette. debug: fix a given program in place. */
  mode: "build" | "debug";
  palette: BlockKind[];
  stat: IslandStat;
  /** Overrides the shared "too many blocks" line. */
  tooMany?: Line;
  levels: IslandLevel[];
}

// ─── helpers ────────────────────────────────────────────────────────────────

type Cell = { x: number; y: number };
const STEP: Record<Dir, Cell> = { N: { x: 0, y: -1 }, E: { x: 1, y: 0 }, S: { x: 0, y: 1 }, W: { x: -1, y: 0 } };
const TURN_L: Record<Dir, Dir> = { N: "W", W: "S", S: "E", E: "N" };
const TURN_R: Record<Dir, Dir> = { N: "E", E: "S", S: "W", W: "N" };

/** Cells visited by walking `moves` (F = forward, L/R = turn) from a start. Used to lay coins on a path. */
function walk(start: { x: number; y: number; dir: Dir }, moves: string): Cell[] {
  let { x, y, dir } = start;
  const cells: Cell[] = [];
  for (const m of moves) {
    if (m === "L") dir = TURN_L[dir];
    else if (m === "R") dir = TURN_R[dir];
    else {
      x += STEP[dir].x;
      y += STEP[dir].y;
      cells.push({ x, y });
    }
  }
  return cells;
}

const cells = (...pairs: Array<[number, number]>): Cell[] => pairs.map(([x, y]) => ({ x, y }));

let uid = 0;
const F = (): PrimitiveBlock => ({ id: `b${++uid}`, type: "forward" });
const L = (): PrimitiveBlock => ({ id: `b${++uid}`, type: "left" });
const R = (): PrimitiveBlock => ({ id: `b${++uid}`, type: "right" });
const rep = (count: number, body: PrimitiveBlock[]): Block => ({ id: `b${++uid}`, type: "repeat", count, body });

function board(id: string, b: Omit<RobotLevel, "id">): RobotLevel {
  return { id, ...b };
}

// ─── 1. Sequence Island ─────────────────────────────────────────────────────

const SEQ1_START = { x: 0, y: 1, dir: "E" as Dir };
const SEQ2_START = { x: 0, y: 0, dir: "E" as Dir };
const SEQ3_START = { x: 0, y: 3, dir: "E" as Dir };
const SEQ4_START = { x: 0, y: 1, dir: "E" as Dir };
const SEQ5_START = { x: 0, y: 4, dir: "E" as Dir };

const SEQ2_BOARD = { cols: 4, rows: 4, start: SEQ2_START, coins: walk(SEQ2_START, "FFRFF"), walls: cells([3, 0]) };
const SEQ4_BOARD = {
  cols: 5,
  rows: 3,
  start: SEQ4_START,
  coins: walk(SEQ4_START, "FLFRFFRFLF"),
  walls: cells([2, 1]),
};

export const SEQUENCE_ISLAND: RobotIsland = {
  kind: "robot",
  id: "sequence",
  title: { en: "Order Island", th: "เกาะลำดับคำสั่ง" },
  skill: { en: "Sequences", th: "ลำดับคำสั่ง" },
  emoji: "🧭",
  mode: "build",
  palette: ["forward", "left", "right"],
  stat: "blocks",
  levels: [
    {
      level: board("seq-01-first-steps", {
        cols: 5,
        rows: 3,
        start: SEQ1_START,
        coins: walk(SEQ1_START, "FFFF"),
        walls: [],
        blockLimit: 5,
      }),
      title: { en: "Level 1: First Steps", th: "ด่าน 1: ก้าวแรก" },
      difficulty: 1,
      optimalBlocks: 4,
      wallStyle: "rock",
      intro: {
        en: "Hi, I'm Bit! I only do exactly what my blocks say. Help me walk to the coins!",
        th: "สวัสดี ฉันชื่อบิต! ฉันทำตามบล็อกแบบเป๊ะๆ ช่วยพาฉันเดินไปเก็บเหรียญหน่อย!",
      },
      win: { en: "We did it! Every block made me take one step.", th: "สำเร็จ! ทุกบล็อกทำให้ฉันเดินหนึ่งก้าว" },
      lesson: {
        en: "A program is a list of instructions. The computer does them one by one.",
        th: "โปรแกรมคือรายการคำสั่ง คอมพิวเตอร์ทำทีละคำสั่งตามลำดับ",
      },
      hints: [
        { en: "How many coins are in front of me?", th: "มีเหรียญอยู่ข้างหน้าฉันกี่เหรียญ?" },
        { en: "One Forward block moves me one square.", th: "บล็อกเดินหน้าหนึ่งอันพาฉันไปหนึ่งช่อง" },
        { en: "Forward, Forward, Forward, Forward.", th: "เดินหน้า เดินหน้า เดินหน้า เดินหน้า" },
      ],
    },
    {
      level: board("seq-02-corner", { ...SEQ2_BOARD, blockLimit: 6 }),
      title: { en: "Level 2: Around the Corner", th: "ด่าน 2: เลี้ยวหัวมุม" },
      difficulty: 1,
      optimalBlocks: 5,
      wallStyle: "rock",
      intro: {
        en: "A rock is in the way! I need to turn. Turning doesn't move me, it only changes where I face.",
        th: "มีก้อนหินขวาง! ฉันต้องเลี้ยว การเลี้ยวไม่ทำให้ฉันเดิน แค่เปลี่ยนทิศที่ฉันหันไป",
      },
      win: { en: "Nice turn! You told me exactly when to turn.", th: "เลี้ยวสวย! เธอบอกฉันได้ถูกจังหวะเลย" },
      lesson: {
        en: "Order matters: the same blocks in a different order give a different path.",
        th: "ลำดับสำคัญ: บล็อกเดียวกันแต่เรียงต่างกัน ได้ทางเดินคนละแบบ",
      },
      hints: [
        { en: "Look at my eyes and the arrow on my chest. That's where I face.", th: "ดูตาและลูกศรที่อกฉัน นั่นคือทิศที่ฉันหันไป" },
        { en: "Walk two squares, then turn right before walking down.", th: "เดินสองช่อง แล้วเลี้ยวขวาก่อนเดินลง" },
        { en: "Forward, Forward, Turn Right, Forward, Forward.", th: "เดินหน้า เดินหน้า เลี้ยวขวา เดินหน้า เดินหน้า" },
      ],
    },
    {
      level: board("seq-03-zigzag", {
        cols: 5,
        rows: 4,
        start: SEQ3_START,
        coins: walk(SEQ3_START, "FLFRFFLFF"),
        walls: cells([4, 3], [0, 0]),
        blockLimit: 10,
      }),
      title: { en: "Level 3: Zig Zag", th: "ด่าน 3: ทางซิกแซก" },
      difficulty: 2,
      optimalBlocks: 9,
      wallStyle: "rock",
      intro: {
        en: "The coins zig and zag up the hill. Left and right are from MY side, so look where I'm facing!",
        th: "เหรียญเรียงซิกแซกขึ้นเนิน ซ้ายและขวาให้ดูจากฝั่งของฉันนะ ดูว่าฉันหันไปทางไหน!",
      },
      win: { en: "Perfect zig zag! You thought like a robot.", th: "ซิกแซกเป๊ะ! เธอคิดแบบหุ่นยนต์ได้แล้ว" },
      lesson: {
        en: "Left and right depend on which way the robot is facing.",
        th: "ซ้ายหรือขวาขึ้นอยู่กับว่าหุ่นยนต์หันหน้าไปทางไหน",
      },
      hints: [
        { en: "Plan one move at a time. Where do I go first?", th: "วางแผนทีละก้าว ฉันต้องไปไหนก่อน?" },
        {
          en: "Forward, turn left, forward, turn right... then two steps before the next turn.",
          th: "เดินหน้า เลี้ยวซ้าย เดินหน้า เลี้ยวขวา... แล้วเดินสองช่องก่อนเลี้ยวครั้งต่อไป",
        },
        {
          en: "Forward, Left, Forward, Right, Forward, Forward, Left, Forward, Forward.",
          th: "เดินหน้า ซ้าย เดินหน้า ขวา เดินหน้า เดินหน้า ซ้าย เดินหน้า เดินหน้า",
        },
      ],
    },
    {
      level: board("seq-04-rocky-road", { ...SEQ4_BOARD, blockLimit: 11 }),
      title: { en: "Level 4: Rocky Road", th: "ด่าน 4: ถนนก้อนหิน" },
      difficulty: 3,
      optimalBlocks: 10,
      wallStyle: "rock",
      intro: {
        en: "A big rock sits in the middle of the road. Plan a path around it and grab every coin!",
        th: "มีหินก้อนใหญ่กลางถนน วางแผนเดินอ้อมหิน แล้วเก็บเหรียญให้ครบทุกเหรียญ!",
      },
      win: { en: "Around the rock and back again. Great planning!", th: "อ้อมหินแล้วกลับมาได้ วางแผนเก่งมาก!" },
      lesson: {
        en: "Plan the whole path first, then turn it into blocks.",
        th: "วางแผนทางเดินทั้งหมดก่อน แล้วค่อยเปลี่ยนเป็นบล็อก",
      },
      hints: [
        { en: "I can't go through the rock. Go over the top of it.", th: "ฉันเดินผ่านหินไม่ได้ ให้อ้อมไปด้านบน" },
        {
          en: "Up and over: forward, left, forward, right, then two forwards.",
          th: "อ้อมขึ้นไป: เดินหน้า ซ้าย เดินหน้า ขวา แล้วเดินหน้าสองครั้ง",
        },
        {
          en: "Forward, Left, Forward, Right, Forward, Forward, Right, Forward, Left, Forward.",
          th: "เดินหน้า ซ้าย เดินหน้า ขวา เดินหน้า เดินหน้า ขวา เดินหน้า ซ้าย เดินหน้า",
        },
      ],
    },
    {
      level: board("seq-05-boss", {
        cols: 6,
        rows: 5,
        start: SEQ5_START,
        coins: walk(SEQ5_START, "FFLFFRFFLFFLFFF"),
        walls: cells([3, 3], [1, 2], [5, 1]),
        blockLimit: 15,
      }),
      title: { en: "Level 5: Treasure Trail (Boss)", th: "ด่าน 5: เส้นทางสมบัติ (ด่านบอส)" },
      difficulty: 4,
      optimalBlocks: 15,
      wallStyle: "rock",
      boss: true,
      intro: {
        en: "Boss level! A long, twisty trail. I have exactly fifteen blocks, so every block counts.",
        th: "ด่านบอส! เส้นทางยาวและคดเคี้ยว ฉันมีบล็อกพอดีสิบห้าอัน ทุกบล็อกมีความหมาย",
      },
      win: {
        en: "Fifteen blocks, zero mistakes! You are a sequence master!",
        th: "สิบห้าบล็อกไม่พลาดเลย! เธอเป็นเซียนลำดับคำสั่งแล้ว!",
      },
      lesson: {
        en: "Long programs are just short pieces, one after another. Test as you go.",
        th: "โปรแกรมยาวก็คือชิ้นสั้นๆ ต่อกัน ทดสอบไปทีละช่วงได้",
      },
      hints: [
        { en: "Break the trail into straight parts. Count each part.", th: "แบ่งเส้นทางเป็นช่วงตรงๆ แล้วนับแต่ละช่วง" },
        {
          en: "Every straight part is two steps, except the last one, which is three.",
          th: "ทุกช่วงตรงยาวสองก้าว ยกเว้นช่วงสุดท้ายที่ยาวสามก้าว",
        },
        {
          en: "F F, Left, F F, Right, F F, Left, F F, Left, F F F.",
          th: "เดินหน้า 2, ซ้าย, เดินหน้า 2, ขวา, เดินหน้า 2, ซ้าย, เดินหน้า 2, ซ้าย, เดินหน้า 3",
        },
      ],
    },
  ],
};

// ─── 2. Loop Island (robotLevels.ts) ────────────────────────────────────────

export const LOOP_ROBOT_ISLAND: RobotIsland = {
  kind: "robot",
  id: "loops",
  title: { en: "Loop Island", th: "เกาะแห่งลูป" },
  skill: { en: "Loops", th: "การวนซ้ำ" },
  emoji: "🔁",
  mode: "build",
  palette: ["forward", "left", "right", "repeat"],
  stat: "loop",
  tooMany: { en: "That is too many blocks. A loop can help!", th: "บล็อกเยอะเกินไป ลูปช่วยได้นะ!" },
  levels: LOOP_ISLAND,
};

// ─── 3. Bug Island ──────────────────────────────────────────────────────────

const LINE_START = { x: 0, y: 1, dir: "E" as Dir };
const POND = LOOP_ISLAND[1].level;
const STAIRS = LOOP_ISLAND[2].level;
const TOUR = LOOP_ISLAND[5].level;

export const BUG_ISLAND: RobotIsland = {
  kind: "robot",
  id: "bugs",
  title: { en: "Bug Island", th: "เกาะนักล่าบั๊ก" },
  skill: { en: "Debugging", th: "การหาและแก้บั๊ก" },
  emoji: "🐞",
  mode: "debug",
  palette: [],
  stat: "debug",
  levels: [
    {
      level: board("bug-01-wrong-turn", { ...SEQ2_BOARD, blockLimit: 5 }),
      buggy: [F(), F(), L(), F(), F()],
      bugs: 1,
      title: { en: "Level 1: Wrong Turn", th: "ด่าน 1: เลี้ยวผิดทาง" },
      difficulty: 1,
      optimalBlocks: 5,
      wallStyle: "rock",
      intro: {
        en: "Uh oh, someone wrote my program with a bug! Press Run to watch what goes wrong, then tap the wrong block to change it.",
        th: "แย่แล้ว มีคนเขียนโปรแกรมให้ฉันแต่มีบั๊ก! กดเริ่มเพื่อดูว่าผิดตรงไหน แล้วแตะบล็อกที่ผิดเพื่อเปลี่ยน",
      },
      win: { en: "Bug squashed! You found it by watching me run.", th: "จับบั๊กได้แล้ว! เธอหาเจอจากการดูฉันเดิน" },
      lesson: {
        en: "A bug is a mistake in a program. Run it and watch where it goes wrong.",
        th: "บั๊กคือจุดผิดในโปรแกรม ลองรันแล้วดูว่าเริ่มผิดตรงไหน",
      },
      hints: [
        { en: "Run it first. Where did I go the wrong way?", th: "ลองรันก่อน ฉันไปผิดทางตรงไหน?" },
        { en: "The turn is the wrong way round.", th: "บล็อกเลี้ยวหันผิดด้าน" },
        { en: "Tap Turn Left to change it into Turn Right.", th: "แตะเลี้ยวซ้ายเพื่อเปลี่ยนเป็นเลี้ยวขวา" },
      ],
    },
    {
      level: board("bug-02-count", {
        cols: 7,
        rows: 3,
        start: LINE_START,
        coins: walk(LINE_START, "FFFFFF"),
        walls: [],
        blockLimit: 2,
      }),
      buggy: [rep(4, [F()])],
      bugs: 1,
      title: { en: "Level 2: Counting Bug", th: "ด่าน 2: บั๊กนับผิด" },
      difficulty: 2,
      optimalBlocks: 2,
      wallStyle: "rock",
      intro: {
        en: "This loop stops too early! Numbers can have bugs too. Fix the count.",
        th: "ลูปนี้หยุดเร็วเกินไป! ตัวเลขก็มีบั๊กได้นะ แก้จำนวนครั้งให้ถูก",
      },
      win: { en: "Counted right! Now the loop goes all the way.", th: "นับถูกแล้ว! ตอนนี้ลูปพาไปจนสุดทาง" },
      lesson: {
        en: "Some bugs are wrong numbers. Count what you need, then check the program.",
        th: "บั๊กบางตัวคือตัวเลขผิด นับสิ่งที่ต้องใช้ แล้วเทียบกับโปรแกรม",
      },
      hints: [
        { en: "Count the coins. How many steps do I need?", th: "นับเหรียญดู ฉันต้องเดินกี่ก้าว?" },
        { en: "The loop repeats too few times.", th: "ลูปทำซ้ำน้อยเกินไป" },
        { en: "Change Repeat 4 into Repeat 6.", th: "เปลี่ยนทำซ้ำ 4 ครั้งเป็น 6 ครั้ง" },
      ],
    },
    {
      level: { ...POND, id: "bug-03-pond", coins: [...POND.coins], walls: [...POND.walls] },
      buggy: [rep(4, [F(), F(), F(), L()])],
      bugs: 1,
      title: { en: "Level 3: Pond Patrol", th: "ด่าน 3: ลาดตระเวนรอบสระ" },
      difficulty: 2,
      optimalBlocks: 5,
      wallStyle: "water",
      intro: {
        en: "My pond walk falls off the island! The bug is inside the loop, so it happens every time.",
        th: "ฉันเดินรอบสระแล้วตกเกาะ! บั๊กอยู่ในลูป มันเลยเกิดซ้ำทุกรอบ",
      },
      win: { en: "Fixed inside the loop, fixed every time!", th: "แก้ในลูปครั้งเดียว ถูกทุกรอบเลย!" },
      lesson: {
        en: "A bug inside a loop repeats too, so one fix there fixes every round.",
        th: "บั๊กในลูปก็ถูกทำซ้ำด้วย แก้ตรงนั้นจุดเดียวก็ถูกทุกรอบ",
      },
      hints: [
        { en: "Watch the first corner. Which way should I turn?", th: "ดูหัวมุมแรก ฉันควรเลี้ยวไปทางไหน?" },
        { en: "To go around the pond this way, every turn is a right turn.", th: "เดินรอบสระทางนี้ ทุกการเลี้ยวต้องเป็นเลี้ยวขวา" },
        { en: "Change the Turn Left inside the loop to Turn Right.", th: "เปลี่ยนเลี้ยวซ้ายในลูปเป็นเลี้ยวขวา" },
      ],
    },
    {
      level: board("bug-04-long-road", { ...SEQ4_BOARD, blockLimit: 10 }),
      buggy: [F(), L(), F(), R(), F(), F(), L(), F(), L(), F()],
      bugs: 1,
      title: { en: "Level 4: Needle in the Road", th: "ด่าน 4: บั๊กซ่อนกลางทาง" },
      difficulty: 3,
      optimalBlocks: 10,
      wallStyle: "rock",
      intro: {
        en: "Ten blocks and one tiny bug hiding in the middle. Watch which block lights up when I bump!",
        th: "สิบบล็อก มีบั๊กเล็กๆ ซ่อนอยู่ตรงกลางหนึ่งตัว ดูว่าบล็อกไหนสว่างตอนฉันชน!",
      },
      win: { en: "Found it in the middle! Great detective work.", th: "เจอตรงกลางเลย! สืบเก่งมาก" },
      lesson: {
        en: "The block that runs right before the crash is the best place to look.",
        th: "บล็อกที่ทำงานก่อนชนพอดี คือที่แรกที่ควรตรวจ",
      },
      hints: [
        { en: "Run it and watch the glowing block when I bump.", th: "รันแล้วดูบล็อกที่เรืองแสงตอนฉันชน" },
        { en: "After walking along the top, I should turn to go down.", th: "เดินไปตามด้านบนแล้ว ฉันต้องเลี้ยวลง" },
        { en: "The seventh block should be Turn Right.", th: "บล็อกที่เจ็ดต้องเป็นเลี้ยวขวา" },
      ],
    },
    {
      level: { ...STAIRS, id: "bug-05-stairs", coins: [...STAIRS.coins], walls: [...STAIRS.walls], blockLimit: 5 },
      buggy: [rep(3, [F(), L(), F(), L()])],
      bugs: 2,
      title: { en: "Level 5: Double Trouble", th: "ด่าน 5: บั๊กคู่" },
      difficulty: 4,
      optimalBlocks: 5,
      wallStyle: "rock",
      intro: {
        en: "Two bugs this time! Fix one, run again, and see what changes.",
        th: "คราวนี้มีบั๊กสองตัว! แก้ทีละตัว รันอีกครั้ง แล้วดูว่าอะไรเปลี่ยน",
      },
      win: { en: "Both bugs gone! Fix, test, fix again. That's how coders work.", th: "บั๊กหายทั้งสองตัว! แก้ ทดสอบ แก้อีก นี่แหละวิธีของโปรแกรมเมอร์" },
      lesson: {
        en: "When there are several bugs, fix one, test, and repeat.",
        th: "ถ้ามีหลายบั๊ก แก้ทีละตัว ทดสอบ แล้วทำซ้ำ",
      },
      hints: [
        { en: "The stairs go down. Which turn takes me down?", th: "บันไดเดินลง เลี้ยวทางไหนถึงจะลง?" },
        {
          en: "One step is forward, right, forward, left. And count the steps.",
          th: "หนึ่งขั้นคือ เดินหน้า ขวา เดินหน้า ซ้าย แล้วนับจำนวนขั้นด้วย",
        },
        { en: "Make the first turn Turn Right, and Repeat 4 times.", th: "เปลี่ยนการเลี้ยวแรกเป็นเลี้ยวขวา และทำซ้ำ 4 ครั้ง" },
      ],
    },
    {
      level: { ...TOUR, id: "bug-06-boss", coins: [...TOUR.coins], walls: [...TOUR.walls] },
      buggy: [rep(2, [F(), R(), F(), R()]), rep(2, [F()])],
      bugs: 3,
      title: { en: "Level 6: Bug Nest (Boss)", th: "ด่าน 6: รังบั๊ก (ด่านบอส)" },
      difficulty: 5,
      optimalBlocks: 7,
      wallStyle: "rock",
      boss: true,
      intro: {
        en: "Boss level! Three bugs are hiding in two loops. Look at the coins to see what the program SHOULD do.",
        th: "ด่านบอส! มีบั๊กสามตัวซ่อนในสองลูป ดูเหรียญเพื่อรู้ว่าโปรแกรมควรทำอะไร",
      },
      win: { en: "You cleared the bug nest! You're a real bug hunter!", th: "กวาดรังบั๊กเรียบ! เธอคือนักล่าบั๊กตัวจริง!" },
      lesson: {
        en: "First decide what the program should do, then compare it with what it does.",
        th: "ตัดสินใจก่อนว่าโปรแกรมควรทำอะไร แล้วเทียบกับสิ่งที่มันทำจริง",
      },
      hints: [
        { en: "The stairs come first, then a straight road. Count both.", th: "บันไดมาก่อน แล้วเป็นถนนตรง นับทั้งสองช่วง" },
        {
          en: "One stair is forward, right, forward, left. The road is three steps.",
          th: "หนึ่งขั้นบันไดคือ เดินหน้า ขวา เดินหน้า ซ้าย ถนนยาวสามก้าว",
        },
        {
          en: "Repeat 3: Forward, Right, Forward, Left. Then Repeat 3: Forward.",
          th: "ทำซ้ำ 3: เดินหน้า ขวา เดินหน้า ซ้าย แล้วทำซ้ำ 3: เดินหน้า",
        },
      ],
    },
  ],
};

// ─── 4. Condition Island ────────────────────────────────────────────────────
// The same program must work on every map, so the robot has to look and decide.

const C1_START = { x: 0, y: 0, dir: "E" as Dir };
const C2_START = { x: 0, y: 4, dir: "E" as Dir };
const C3_START = { x: 0, y: 5, dir: "E" as Dir };
const C4_START = { x: 0, y: 4, dir: "E" as Dir };
const C5_START = { x: 0, y: 5, dir: "E" as Dir };

export const CONDITION_ISLAND: RobotIsland = {
  kind: "robot",
  id: "conditions",
  title: { en: "If Island", th: "เกาะแห่งเงื่อนไข" },
  skill: { en: "Conditions", th: "เงื่อนไข" },
  emoji: "🚦",
  mode: "build",
  palette: ["forward", "left", "right", "repeat", "if"],
  stat: "maps",
  tooMany: {
    en: "Too many blocks! Let me look and decide with an If block.",
    th: "บล็อกเยอะเกินไป! ให้ฉันมองแล้วตัดสินใจด้วยบล็อกถ้า",
  },
  levels: [
    {
      level: board("if-01-rock-ahead", {
        cols: 5,
        rows: 4,
        start: C1_START,
        coins: walk(C1_START, "FFFRFFF"),
        walls: cells([4, 0]),
        blockLimit: 5,
      }),
      variants: [
        board("if-01-rock-ahead-b", {
          cols: 5,
          rows: 4,
          start: C1_START,
          coins: walk(C1_START, "FRFFF"),
          walls: cells([2, 0]),
          blockLimit: 5,
        }),
      ],
      conds: ["blocked"],
      title: { en: "Level 1: Rock Ahead?", th: "ด่าน 1: ข้างหน้ามีหินไหม?" },
      difficulty: 1,
      optimalBlocks: 4,
      wallStyle: "rock",
      intro: {
        en: "Two maps, ONE program! The rock moves, so I must look: if a rock is ahead, turn right.",
        th: "สองแผนที่ แต่โปรแกรมเดียว! หินย้ายที่ได้ ฉันจึงต้องมอง: ถ้าข้างหน้ามีหิน ให้เลี้ยวขวา",
      },
      win: { en: "I looked, I decided, I won! On both maps!", th: "ฉันมอง ตัดสินใจ แล้วชนะ! ทั้งสองแผนที่!" },
      lesson: {
        en: "An If block lets the robot check something and decide what to do.",
        th: "บล็อกถ้า ทำให้หุ่นยนต์ตรวจสิ่งต่างๆ แล้วตัดสินใจเองได้",
      },
      hints: [
        { en: "Look at both maps. Where is the rock each time?", th: "ดูทั้งสองแผนที่ หินอยู่ตรงไหนบ้าง?" },
        {
          en: "In a loop: if a rock is ahead, turn right. Then step forward.",
          th: "ในลูป: ถ้ามีหินข้างหน้า ให้เลี้ยวขวา แล้วเดินหน้า",
        },
        {
          en: "Repeat 6: If rock ahead → Turn Right. Forward.",
          th: "ทำซ้ำ 6: ถ้ามีหินข้างหน้า → เลี้ยวขวา แล้วเดินหน้า",
        },
      ],
    },
    {
      level: board("if-02-red-flower", {
        cols: 5,
        rows: 5,
        start: C2_START,
        coins: walk(C2_START, "FFLFFFF"),
        walls: cells([3, 4]),
        pads: [{ x: 2, y: 4, color: "red" }],
        blockLimit: 5,
      }),
      variants: [
        board("if-02-red-flower-b", {
          cols: 5,
          rows: 5,
          start: C2_START,
          coins: walk(C2_START, "FFFFLFF"),
          walls: cells([2, 3]),
          pads: [{ x: 4, y: 4, color: "red" }],
          blockLimit: 5,
        }),
      ],
      conds: ["red"],
      title: { en: "Level 2: Red Means Left", th: "ด่าน 2: ดอกแดงเลี้ยวซ้าย" },
      difficulty: 2,
      optimalBlocks: 4,
      wallStyle: "rock",
      intro: {
        en: "See the red flower? It's a sign: when I stand on red, I turn left. It's in a different place on each map!",
        th: "เห็นดอกไม้สีแดงไหม? มันคือป้าย: ถ้าฉันยืนบนสีแดง ให้เลี้ยวซ้าย แต่ละแผนที่ดอกไม้อยู่คนละที่!",
      },
      win: { en: "I followed the flower signs on both maps!", th: "ฉันทำตามป้ายดอกไม้ได้ทั้งสองแผนที่!" },
      lesson: {
        en: "Conditions can check what is under you, not only what is ahead.",
        th: "เงื่อนไขตรวจได้ทั้งสิ่งที่อยู่ข้างหน้า และสิ่งที่อยู่ใต้เท้า",
      },
      hints: [
        { en: "I should check for red after each step.", th: "ฉันควรเช็กสีแดงหลังเดินแต่ละก้าว" },
        { en: "In a loop: forward, then if on red, turn left.", th: "ในลูป: เดินหน้า แล้วถ้าอยู่บนสีแดง ให้เลี้ยวซ้าย" },
        { en: "Repeat 6: Forward. If on red → Turn Left.", th: "ทำซ้ำ 6: เดินหน้า แล้วถ้าอยู่บนสีแดง → เลี้ยวซ้าย" },
      ],
    },
    {
      level: board("if-03-two-colors", {
        cols: 6,
        rows: 6,
        start: C3_START,
        coins: walk(C3_START, "FFLFFRFFLFF"),
        walls: cells([1, 4]),
        pads: [
          { x: 2, y: 5, color: "red" },
          { x: 2, y: 3, color: "blue" },
          { x: 4, y: 3, color: "red" },
        ],
        blockLimit: 7,
      }),
      variants: [
        board("if-03-two-colors-b", {
          cols: 6,
          rows: 6,
          start: C3_START,
          coins: walk(C3_START, "FLFFFRFFFF"),
          walls: cells([2, 5]),
          pads: [
            { x: 1, y: 5, color: "red" },
            { x: 1, y: 2, color: "blue" },
          ],
          blockLimit: 7,
        }),
      ],
      conds: ["red", "blue"],
      title: { en: "Level 3: Red Left, Blue Right", th: "ด่าน 3: แดงซ้าย น้ำเงินขวา" },
      difficulty: 3,
      optimalBlocks: 6,
      wallStyle: "rock",
      intro: {
        en: "Two kinds of flowers now! Red means turn left, blue means turn right. I need two If blocks.",
        th: "ตอนนี้มีดอกไม้สองแบบ! แดงคือเลี้ยวซ้าย น้ำเงินคือเลี้ยวขวา ฉันต้องใช้บล็อกถ้าสองอัน",
      },
      win: { en: "Two rules, two maps, one program. Brilliant!", th: "สองกฎ สองแผนที่ โปรแกรมเดียว ยอดเยี่ยม!" },
      lesson: {
        en: "A program can check several conditions, one after another.",
        th: "โปรแกรมหนึ่งตรวจได้หลายเงื่อนไข ต่อกันทีละอัน",
      },
      hints: [
        { en: "After each step, check red AND check blue.", th: "หลังเดินแต่ละก้าว เช็กทั้งสีแดงและสีน้ำเงิน" },
        {
          en: "Loop: forward, if red turn left, if blue turn right.",
          th: "ลูป: เดินหน้า ถ้าแดงเลี้ยวซ้าย ถ้าน้ำเงินเลี้ยวขวา",
        },
        {
          en: "Repeat 8: Forward. If red → Left. If blue → Right.",
          th: "ทำซ้ำ 8: เดินหน้า ถ้าแดง → ซ้าย ถ้าน้ำเงิน → ขวา",
        },
      ],
    },
    {
      level: board("if-04-three-maps", {
        cols: 5,
        rows: 5,
        start: C4_START,
        coins: walk(C4_START, "FFFLFFFFLF"),
        walls: cells([4, 4]),
        blockLimit: 5,
      }),
      variants: [
        board("if-04-three-maps-b", {
          cols: 5,
          rows: 5,
          start: C4_START,
          coins: walk(C4_START, "FLFFFFLFLFF"),
          walls: cells([2, 4]),
          blockLimit: 5,
        }),
        board("if-04-three-maps-c", {
          cols: 5,
          rows: 5,
          start: C4_START,
          coins: walk(C4_START, "FFFLFFLFFF"),
          walls: cells([4, 4], [3, 1]),
          blockLimit: 5,
        }),
      ],
      conds: ["blocked"],
      title: { en: "Level 4: Three Maps", th: "ด่าน 4: สามแผนที่" },
      difficulty: 4,
      optimalBlocks: 4,
      wallStyle: "rock",
      intro: {
        en: "Three maps now, and this time the turns go LEFT. One program has to solve them all!",
        th: "ตอนนี้มีสามแผนที่ และคราวนี้ต้องเลี้ยวซ้าย โปรแกรมเดียวต้องผ่านทุกแผนที่!",
      },
      win: { en: "Three maps, one smart program!", th: "สามแผนที่ ด้วยโปรแกรมฉลาดอันเดียว!" },
      lesson: {
        en: "A good program works in every situation, not just one.",
        th: "โปรแกรมที่ดีใช้ได้ทุกสถานการณ์ ไม่ใช่แค่แบบเดียว",
      },
      hints: [
        { en: "On every map, I turn when something blocks my way.", th: "ทุกแผนที่ ฉันเลี้ยวเมื่อมีอะไรขวางทาง" },
        { en: "If blocked, turn left. Then forward. Loop it.", th: "ถ้ามีอะไรขวาง ให้เลี้ยวซ้าย แล้วเดินหน้า ใส่ในลูป" },
        { en: "Repeat 8: If rock ahead → Turn Left. Forward.", th: "ทำซ้ำ 8: ถ้ามีหินข้างหน้า → เลี้ยวซ้าย แล้วเดินหน้า" },
      ],
    },
    {
      level: board("if-05-boss", {
        cols: 6,
        rows: 6,
        start: C5_START,
        coins: walk(C5_START, "FLFFRFFLFFF"),
        walls: cells([1, 2]),
        pads: [
          { x: 1, y: 5, color: "red" },
          { x: 3, y: 3, color: "red" },
        ],
        blockLimit: 7,
      }),
      variants: [
        board("if-05-boss-b", {
          cols: 6,
          rows: 6,
          start: C5_START,
          coins: walk(C5_START, "FFLFRFLFFRFF"),
          walls: cells([2, 3], [3, 1]),
          pads: [
            { x: 2, y: 5, color: "red" },
            { x: 3, y: 4, color: "red" },
          ],
          blockLimit: 7,
        }),
      ],
      conds: ["blocked", "red"],
      title: { en: "Level 5: Flower Maze (Boss)", th: "ด่าน 5: เขาวงกตดอกไม้ (ด่านบอส)" },
      difficulty: 5,
      optimalBlocks: 6,
      wallStyle: "rock",
      boss: true,
      intro: {
        en: "Boss level! Red flowers mean turn left, and rocks mean turn right. Check both, every step!",
        th: "ด่านบอส! ดอกแดงคือเลี้ยวซ้าย และหินคือเลี้ยวขวา เช็กทั้งสองอย่างทุกก้าว!",
      },
      win: {
        en: "You solved the maze with two rules! You think like a programmer!",
        th: "เธอผ่านเขาวงกตด้วยสองกฎ! เธอคิดแบบโปรแกรมเมอร์แล้ว!",
      },
      lesson: {
        en: "The order of checks matters. Check, then move, every time around the loop.",
        th: "ลำดับการเช็กสำคัญ เช็กก่อน แล้วค่อยเดิน ทุกรอบของลูป",
      },
      hints: [
        { en: "Two rules: red → left, rock ahead → right.", th: "สองกฎ: แดง → ซ้าย, มีหินข้างหน้า → ขวา" },
        {
          en: "In the loop, check red first, then check for a rock, then step.",
          th: "ในลูป เช็กสีแดงก่อน แล้วเช็กหิน แล้วค่อยเดิน",
        },
        {
          en: "Repeat 8: If red → Left. If rock ahead → Right. Forward.",
          th: "ทำซ้ำ 8: ถ้าแดง → ซ้าย ถ้ามีหินข้างหน้า → ขวา แล้วเดินหน้า",
        },
      ],
    },
  ],
};

// ─── 5. Variable Island ─────────────────────────────────────────────────────
// One variable, x (starts at 0). Set it, change it, and walk x steps.

const V1_START = { x: 0, y: 0, dir: "E" as Dir };
const V2_START = { x: 0, y: 0, dir: "E" as Dir };
const V3_START = { x: 2, y: 2, dir: "E" as Dir };
const V4_START = { x: 0, y: 6, dir: "E" as Dir };
const V5_START = { x: 0, y: 0, dir: "E" as Dir };

export const VARIABLE_ISLAND: RobotIsland = {
  kind: "robot",
  id: "variables",
  title: { en: "Number Island", th: "เกาะตัวแปร" },
  skill: { en: "Variables", th: "ตัวแปร" },
  emoji: "🎒",
  mode: "build",
  palette: ["forward", "left", "right", "repeat", "set", "change", "forwardX"],
  stat: "variable",
  tooMany: {
    en: "Too many blocks! Could my backpack number x help?",
    th: "บล็อกเยอะเกินไป! ตัวเลข x ในกระเป๋าช่วยได้ไหม?",
  },
  levels: [
    {
      level: board("var-01-remember", {
        cols: 5,
        rows: 5,
        start: V1_START,
        coins: walk(V1_START, "FFFRFFF"),
        walls: cells([4, 0]),
        blockLimit: 5,
      }),
      palette: ["forward", "left", "right", "set", "forwardX"],
      title: { en: "Level 1: Backpack Number", th: "ด่าน 1: ตัวเลขในกระเป๋า" },
      difficulty: 1,
      optimalBlocks: 4,
      wallStyle: "rock",
      intro: {
        en: "This is my backpack. It holds one number called x. Put 3 in it, and 'Forward x' walks 3 steps!",
        th: "นี่คือกระเป๋าของฉัน เก็บตัวเลขได้หนึ่งตัว ชื่อว่า x ใส่ 3 ลงไป แล้ว 'เดินหน้า x' จะเดิน 3 ก้าว!",
      },
      win: { en: "I remembered the 3 and used it twice!", th: "ฉันจำเลข 3 ไว้ แล้วใช้ได้สองครั้ง!" },
      lesson: {
        en: "A variable is a named box that stores a value, so you can use it again.",
        th: "ตัวแปรคือกล่องที่มีชื่อ เก็บค่าไว้เพื่อนำมาใช้ซ้ำได้",
      },
      hints: [
        { en: "Both straight parts are the same length. How long?", th: "สองช่วงตรงยาวเท่ากัน ยาวกี่ช่อง?" },
        { en: "Set x to 3 first. Then Forward x, turn, Forward x.", th: "ตั้ง x เป็น 3 ก่อน แล้วเดินหน้า x เลี้ยว เดินหน้า x" },
        { en: "Set x = 3, Forward x, Turn Right, Forward x.", th: "ตั้ง x = 3, เดินหน้า x, เลี้ยวขวา, เดินหน้า x" },
      ],
    },
    {
      level: board("var-02-square", {
        cols: 5,
        rows: 5,
        start: V2_START,
        coins: walk(V2_START, "FFFFRFFFFRFFFFRFFF"),
        walls: cells([2, 2]),
        blockLimit: 5,
      }),
      palette: ["forward", "left", "right", "repeat", "set", "forwardX"],
      title: { en: "Level 2: Square Garden", th: "ด่าน 2: สวนสี่เหลี่ยม" },
      difficulty: 2,
      optimalBlocks: 4,
      wallStyle: "rock",
      intro: {
        en: "Walk all the way around the garden. Every side is the same, and a loop plus x makes it tiny!",
        th: "เดินรอบสวนให้ครบ ทุกด้านยาวเท่ากัน ใช้ลูปกับ x แล้วโปรแกรมจะสั้นนิดเดียว!",
      },
      win: { en: "Loop plus variable: a whole garden in four blocks!", th: "ลูปบวกตัวแปร: เดินรอบสวนด้วยสี่บล็อก!" },
      lesson: {
        en: "Loops and variables work together. The loop repeats, the variable remembers.",
        th: "ลูปกับตัวแปรทำงานด้วยกัน ลูปทำซ้ำ ตัวแปรจำค่า",
      },
      hints: [
        { en: "How long is one side of the garden?", th: "สวนด้านหนึ่งยาวกี่ช่อง?" },
        { en: "Set x to 4, then loop: Forward x, turn right.", th: "ตั้ง x เป็น 4 แล้ววนลูป: เดินหน้า x เลี้ยวขวา" },
        { en: "Set x = 4. Repeat 4: Forward x, Turn Right.", th: "ตั้ง x = 4 แล้วทำซ้ำ 4: เดินหน้า x เลี้ยวขวา" },
      ],
    },
    {
      level: board("var-03-snail", {
        cols: 6,
        rows: 5,
        start: V3_START,
        coins: walk(V3_START, "FRFFRFFFRFFFFRFFFFF"),
        walls: [],
        blockLimit: 5,
      }),
      title: { en: "Level 3: Snail Shell", th: "ด่าน 3: เปลือกหอยทาก" },
      difficulty: 3,
      optimalBlocks: 4,
      wallStyle: "rock",
      intro: {
        en: "A snail-shell path! Each side is one step longer than the last. My number x can grow!",
        th: "ทางเป็นรูปเปลือกหอยทาก! แต่ละด้านยาวกว่าด้านก่อนหนึ่งช่อง ตัวเลข x ของฉันเพิ่มขึ้นได้นะ!",
      },
      win: { en: "x grew 1, 2, 3, 4, 5. What a spiral!", th: "x โตขึ้น 1, 2, 3, 4, 5 เกลียวสวยมาก!" },
      lesson: {
        en: "A variable can change while the program runs. Add 1 each time around a loop.",
        th: "ตัวแปรเปลี่ยนค่าได้ระหว่างโปรแกรมทำงาน เพิ่มทีละ 1 ทุกรอบของลูป",
      },
      hints: [
        { en: "Count each side: 1, 2, 3... what comes next?", th: "นับแต่ละด้าน: 1, 2, 3... ถัดไปคืออะไร?" },
        { en: "In a loop: add 1 to x, Forward x, turn right.", th: "ในลูป: เพิ่ม x ทีละ 1 เดินหน้า x เลี้ยวขวา" },
        { en: "Repeat 5: x + 1, Forward x, Turn Right.", th: "ทำซ้ำ 5: x + 1, เดินหน้า x, เลี้ยวขวา" },
      ],
    },
    {
      level: board("var-04-growing-stairs", {
        cols: 7,
        rows: 7,
        start: V4_START,
        coins: walk(V4_START, "FLFRFFLFFRFFFLFFF"),
        walls: cells([0, 0], [5, 5]),
        blockLimit: 7,
      }),
      title: { en: "Level 4: Growing Stairs", th: "ด่าน 4: บันไดโตขึ้นเรื่อยๆ" },
      difficulty: 4,
      optimalBlocks: 6,
      wallStyle: "rock",
      intro: {
        en: "Each stair is bigger than the last: across and up by 1, then 2, then 3. Use x twice in each step!",
        th: "บันไดแต่ละขั้นใหญ่กว่าขั้นก่อน: ไปทางขวาและขึ้น 1 แล้ว 2 แล้ว 3 ใช้ x สองครั้งในแต่ละขั้น!",
      },
      win: { en: "Growing stairs, one tiny program. Wow!", th: "บันไดที่โตขึ้นเรื่อยๆ ด้วยโปรแกรมนิดเดียว ว้าว!" },
      lesson: {
        en: "You can use the same variable in more than one place.",
        th: "ใช้ตัวแปรเดียวกันได้หลายที่ในโปรแกรม",
      },
      hints: [
        { en: "Each stair goes across x, then up x.", th: "แต่ละขั้นเดินไปทางขวา x ช่อง แล้วขึ้น x ช่อง" },
        {
          en: "Loop: add 1 to x, Forward x, turn left, Forward x, turn right.",
          th: "ลูป: เพิ่ม x ทีละ 1 เดินหน้า x เลี้ยวซ้าย เดินหน้า x เลี้ยวขวา",
        },
        {
          en: "Repeat 3: x + 1, Forward x, Turn Left, Forward x, Turn Right.",
          th: "ทำซ้ำ 3: x + 1, เดินหน้า x, เลี้ยวซ้าย, เดินหน้า x, เลี้ยวขวา",
        },
      ],
    },
    {
      level: board("var-05-boss", {
        cols: 5,
        rows: 5,
        start: V5_START,
        coins: walk(V5_START, "FFFFRFFFFRFFFRFFFRFFRFFRFRF"),
        walls: [],
        blockLimit: 7,
      }),
      title: { en: "Level 5: Spiral Tower (Boss)", th: "ด่าน 5: หอคอยเกลียว (ด่านบอส)" },
      difficulty: 5,
      optimalBlocks: 7,
      wallStyle: "rock",
      boss: true,
      intro: {
        en: "Boss level! Spiral inwards to the middle. The sides get SHORTER: 4, 4, 3, 3, 2, 2, 1, 1.",
        th: "ด่านบอส! เดินวนเข้าหาตรงกลาง แต่ละด้านสั้นลง: 4, 4, 3, 3, 2, 2, 1, 1",
      },
      win: { en: "You reached the center! Variable master!", th: "ถึงตรงกลางแล้ว! เธอคือเซียนตัวแปร!" },
      lesson: {
        en: "Variables can count down too. Start big and take away 1 each round.",
        th: "ตัวแปรนับถอยหลังได้ด้วย เริ่มจากค่ามาก แล้วลดทีละ 1 ทุกรอบ",
      },
      hints: [
        { en: "Each length happens twice before it shrinks.", th: "แต่ละความยาวเกิดขึ้นสองครั้งก่อนจะสั้นลง" },
        {
          en: "Start with x = 4. In the loop walk x, turn, walk x, turn, then take 1 away.",
          th: "เริ่ม x = 4 ในลูปเดิน x เลี้ยว เดิน x เลี้ยว แล้วลด x ลง 1",
        },
        {
          en: "Set x = 4. Repeat 4: Forward x, Right, Forward x, Right, x − 1.",
          th: "ตั้ง x = 4 แล้วทำซ้ำ 4: เดินหน้า x, ขวา, เดินหน้า x, ขวา, x − 1",
        },
      ],
    },
  ],
};

// ─── 6. Build-a-Block Island ────────────────────────────────────────────────
// Decomposition: spot the piece of the path that repeats, build it once as "My Block",
// then use it as one block. My Block's own blocks count toward the limit once.

const B1_START = { x: 0, y: 0, dir: "E" as Dir };
const B2_START = { x: 0, y: 3, dir: "E" as Dir };
const B3_START = { x: 0, y: 0, dir: "E" as Dir };
const B4_START = { x: 0, y: 6, dir: "E" as Dir };
const B5_START = { x: 0, y: 0, dir: "E" as Dir };

export const FUNCTION_ISLAND: RobotIsland = {
  kind: "robot",
  id: "blocks",
  title: { en: "Build-a-Block Island", th: "เกาะสร้างบล็อก" },
  skill: { en: "Decomposition", th: "การแตกปัญหา" },
  emoji: "🧩",
  mode: "build",
  palette: ["forward", "left", "right", "call"],
  stat: "function",
  tooMany: {
    en: "Too many blocks! Which part of the path repeats? Put it in My Block.",
    th: "บล็อกเยอะเกินไป! ทางช่วงไหนซ้ำกัน? ใส่ช่วงนั้นไว้ในบล็อกของฉัน",
  },
  levels: [
    {
      level: board("fn-01-corners", {
        cols: 3,
        rows: 3,
        start: B1_START,
        coins: walk(B1_START, "FFRFFRFF"),
        walls: [],
        blockLimit: 6,
      }),
      title: { en: "Level 1: Corner Block", th: "ด่าน 1: บล็อกเลี้ยวมุม" },
      difficulty: 1,
      optimalBlocks: 6,
      flatBlocks: 8,
      wallStyle: "rock",
      intro: {
        en: "See the green box? That is My Block. Put moves inside it, then use the star block to run them all!",
        th: "เห็นกล่องสีเขียวไหม? นั่นคือบล็อกของฉัน ใส่ท่าเดินไว้ข้างใน แล้วใช้บล็อกดาวเพื่อทำทั้งหมดในครั้งเดียว!",
      },
      win: { en: "One block I built, used three times!", th: "บล็อกเดียวที่สร้างเอง ใช้ได้ตั้งสามครั้ง!" },
      lesson: {
        en: "Break a big job into small pieces. Build a piece once, then use it again and again.",
        th: "แบ่งงานใหญ่เป็นชิ้นเล็กๆ สร้างชิ้นนั้นครั้งเดียว แล้วนำมาใช้ซ้ำได้เรื่อยๆ",
      },
      hints: [
        { en: "The path has three parts that look the same. What is one part?", th: "ทางนี้มีสามช่วงที่หน้าตาเหมือนกัน ช่วงหนึ่งคืออะไร?" },
        { en: "One part is: two steps, then turn right.", th: "หนึ่งช่วงคือ เดินสองก้าว แล้วเลี้ยวขวา" },
        {
          en: "My Block: Forward, Forward, Turn Right. Program: My Block three times.",
          th: "บล็อกของฉัน: เดินหน้า เดินหน้า เลี้ยวขวา แล้วโปรแกรม: บล็อกของฉัน สามครั้ง",
        },
      ],
    },
    {
      level: board("fn-02-stairs", {
        cols: 4,
        rows: 4,
        start: B2_START,
        coins: walk(B2_START, "FLFRFLFRFLFR"),
        walls: cells([0, 0]),
        blockLimit: 7,
      }),
      title: { en: "Level 2: Step Block", th: "ด่าน 2: บล็อกขั้นบันได" },
      difficulty: 2,
      optimalBlocks: 7,
      flatBlocks: 11,
      wallStyle: "rock",
      intro: {
        en: "Stairs! Every step is the same: across, then up. Build one step in My Block.",
        th: "บันได! ทุกขั้นเหมือนกัน คือไปทางขวาแล้วขึ้น สร้างบันไดหนึ่งขั้นไว้ในบล็อกของฉัน",
      },
      win: { en: "Build one step, climb the whole staircase!", th: "สร้างขั้นเดียว ปีนได้ทั้งบันได!" },
      lesson: {
        en: "Finding the piece that repeats is called decomposition.",
        th: "การหาชิ้นส่วนที่ซ้ำกันเรียกว่า การแตกปัญหา",
      },
      hints: [
        { en: "How many steps are on the stairs?", th: "บันไดมีกี่ขั้น?" },
        { en: "One step: forward, turn left, forward, turn right.", th: "หนึ่งขั้น: เดินหน้า เลี้ยวซ้าย เดินหน้า เลี้ยวขวา" },
        {
          en: "My Block: Forward, Left, Forward, Right. Program: My Block three times.",
          th: "บล็อกของฉัน: เดินหน้า ซ้าย เดินหน้า ขวา แล้วโปรแกรม: บล็อกของฉัน สามครั้ง",
        },
      ],
    },
    {
      level: board("fn-03-hills", {
        cols: 5,
        rows: 5,
        start: B3_START,
        coins: walk(B3_START, "FRFFLFFFRFFL"),
        walls: cells([4, 0], [0, 4]),
        blockLimit: 9,
      }),
      title: { en: "Level 3: Mix and Match", th: "ด่าน 3: ผสมบล็อก" },
      difficulty: 3,
      optimalBlocks: 9,
      flatBlocks: 11,
      wallStyle: "rock",
      intro: {
        en: "Two hills with a flat road between them. Use My Block for each hill, and normal blocks for the road.",
        th: "มีเนินสองลูก และมีถนนเรียบอยู่ตรงกลาง ใช้บล็อกของฉันสำหรับเนิน และบล็อกธรรมดาสำหรับถนน",
      },
      win: { en: "My Block and normal blocks, working together!", th: "บล็อกของฉันกับบล็อกธรรมดา ทำงานด้วยกันได้!" },
      lesson: {
        en: "A program can mix your own blocks with ordinary ones.",
        th: "โปรแกรมผสมบล็อกที่เราสร้างเองกับบล็อกธรรมดาได้",
      },
      hints: [
        { en: "Find the two hills. Are they the same shape?", th: "หาเนินสองลูก รูปร่างเหมือนกันไหม?" },
        {
          en: "A hill: forward, turn right, forward twice, turn left.",
          th: "หนึ่งเนิน: เดินหน้า เลี้ยวขวา เดินหน้าสองครั้ง เลี้ยวซ้าย",
        },
        {
          en: "My Block: Forward, Right, Forward, Forward, Left. Program: My Block, Forward, Forward, My Block.",
          th: "บล็อกของฉัน: เดินหน้า ขวา เดินหน้า เดินหน้า ซ้าย แล้วโปรแกรม: บล็อกของฉัน เดินหน้า เดินหน้า บล็อกของฉัน",
        },
      ],
    },
    {
      level: board("fn-04-dash", {
        cols: 7,
        rows: 7,
        start: B4_START,
        coins: walk(B4_START, "FFFLFFFRFFFLFFFR"),
        walls: cells([6, 6], [0, 0]),
        blockLimit: 7,
      }),
      palette: ["forward", "left", "right", "repeat", "call"],
      title: { en: "Level 4: Dash Block", th: "ด่าน 4: บล็อกพุ่งตัว" },
      difficulty: 4,
      optimalBlocks: 7,
      wallStyle: "rock",
      intro: {
        en: "Long dashes of 3 steps. Make a Dash in My Block, then use a loop around it!",
        th: "ทางพุ่งยาว 3 ช่องหลายครั้ง สร้างท่าพุ่งตัวไว้ในบล็อกของฉัน แล้วใส่ไว้ในลูป!",
      },
      win: { en: "A block inside a loop. Super short!", th: "บล็อกของฉันอยู่ในลูป สั้นสุดๆ!" },
      lesson: {
        en: "Your own block can go inside a loop, just like any other block.",
        th: "บล็อกที่สร้างเองใส่ในลูปได้ เหมือนบล็อกอื่นๆ",
      },
      hints: [
        { en: "Every straight part is 3 steps long.", th: "ทางตรงทุกช่วงยาว 3 ช่อง" },
        {
          en: "My Block: Repeat 3 Forward. Then: dash, left, dash, right — twice.",
          th: "บล็อกของฉัน: ทำซ้ำ 3 เดินหน้า แล้ว: พุ่ง ซ้าย พุ่ง ขวา สองรอบ",
        },
        {
          en: "My Block: Repeat 3 (Forward). Program: Repeat 2 (My Block, Left, My Block, Right).",
          th: "บล็อกของฉัน: ทำซ้ำ 3 (เดินหน้า) แล้วโปรแกรม: ทำซ้ำ 2 (บล็อกของฉัน ซ้าย บล็อกของฉัน ขวา)",
        },
      ],
    },
    {
      level: board("fn-05-boss", {
        cols: 8,
        rows: 2,
        start: B5_START,
        // Every cell except the start and the two rocks (the path visits some twice).
        coins: cells([1, 0], [1, 1], [0, 1], [2, 0], [3, 0], [4, 0], [4, 1], [3, 1], [5, 0], [6, 0], [7, 0], [7, 1], [6, 1]),
        walls: cells([2, 1], [5, 1]),
        blockLimit: 9,
      }),
      palette: ["forward", "left", "right", "repeat", "call"],
      title: { en: "Level 5: Three Rooms (Boss)", th: "ด่าน 5: สามห้อง (ด่านบอส)" },
      difficulty: 5,
      optimalBlocks: 9,
      wallStyle: "rock",
      boss: true,
      intro: {
        en: "Boss level! Walk a little square in each of the three rooms. Use a loop inside My Block, and My Block inside a loop!",
        th: "ด่านบอส! เดินเป็นสี่เหลี่ยมเล็กๆ ในห้องทั้งสาม ใช้ลูปในบล็อกของฉัน และใช้บล็อกของฉันในลูป!",
      },
      win: { en: "Three rooms, one clever block. You are a builder!", th: "สามห้อง บล็อกฉลาดอันเดียว เธอคือนักสร้างตัวจริง!" },
      lesson: {
        en: "Big programs are made of small blocks, and small blocks can hold loops.",
        th: "โปรแกรมใหญ่สร้างจากบล็อกเล็กๆ และบล็อกเล็กก็มีลูปอยู่ข้างในได้",
      },
      hints: [
        { en: "In each room I walk a square and end where I started.", th: "ในแต่ละห้อง ฉันเดินเป็นสี่เหลี่ยมแล้วกลับมาที่เดิม" },
        {
          en: "A square is Repeat 4 (Forward, Right). Between rooms, walk 3 steps.",
          th: "สี่เหลี่ยมคือ ทำซ้ำ 4 (เดินหน้า ขวา) ระหว่างห้องเดิน 3 ก้าว",
        },
        {
          en: "My Block: Repeat 4 (Forward, Right). Program: Repeat 2 (My Block, Forward, Forward, Forward), then My Block.",
          th: "บล็อกของฉัน: ทำซ้ำ 4 (เดินหน้า ขวา) แล้วโปรแกรม: ทำซ้ำ 2 (บล็อกของฉัน เดินหน้า 3 ครั้ง) แล้วบล็อกของฉัน",
        },
      ],
    },
  ],
};

export const ROBOT_ISLANDS: RobotIsland[] = [
  SEQUENCE_ISLAND,
  LOOP_ROBOT_ISLAND,
  BUG_ISLAND,
  CONDITION_ISLAND,
  VARIABLE_ISLAND,
  FUNCTION_ISLAND,
];
