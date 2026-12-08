// Grade 5 · AND / OR / NOT Island: combine conditions (สสวท. ป.5 ตรรกะและเงื่อนไข,
// CSTA 1B-AP-10). Every level has several maps; the verifier proves no program that uses
// only single conditions (no not / and / or) fits in the block limit.
import type { RobotIsland } from "../../robotIslands";
import { cells, pathBoard } from "./boards.ts";

const PALETTE: RobotIsland["palette"] = ["forward", "left", "right", "repeat", "until", "if"];

/** A pocket: the robot starts facing a rock and must turn until the way is clear. */
const POCKET = { x: 3, y: 3, dir: "E" as const };
const ROCK_E = cells([4, 3]);
const ROCK_ES = cells([4, 3], [3, 4]);
const ROCK_ESW = cells([4, 3], [3, 4], [2, 3]);
const BIG = { cols: 7, rows: 7 };
const L2 = { x: 0, y: 6, dir: "E" as const };
const ROW3 = { x: 0, y: 3, dir: "E" as const };

export const LOGIC_ISLAND: RobotIsland = {
  kind: "robot",
  id: "g5-logic",
  title: { en: "AND / OR / NOT Island", th: "เกาะ และ / หรือ / ไม่" },
  skill: { en: "Logic", th: "ตรรกะ" },
  emoji: "🔀",
  mode: "build",
  palette: PALETTE,
  stat: "logic",
  tooMany: {
    en: "Too many blocks! Join your checks with AND, OR or NOT.",
    th: "บล็อกเยอะเกินไป! ลองรวมการเช็กด้วย และ หรือ หรือ ไม่",
  },
  levels: [
    {
      level: pathBoard("g5-logic-01-way-out", { ...BIG, blockLimit: 4 }, POCKET, "RFFF", { walls: ROCK_E, flag: true }),
      variants: [
        pathBoard("g5-logic-01-way-out-b", { ...BIG, blockLimit: 4 }, POCKET, "RRFFF", { walls: ROCK_ES, flag: true }),
        pathBoard("g5-logic-01-way-out-c", { ...BIG, blockLimit: 4 }, POCKET, "RRRFF", { walls: ROCK_ESW, flag: true }),
      ],
      conds: ["blocked", "goal"],
      logic: ["not"],
      title: { en: "Level 1: Find the Way Out (NOT)", th: "ด่าน 1: หาทางออก (ไม่)" },
      difficulty: 1,
      optimalBlocks: 4,
      wallStyle: "rock",
      intro: {
        en: "I'm stuck facing rocks! The way out is in a different place on each map. Turn until the way is NOT blocked.",
        th: "ฉันติดอยู่หน้าก้อนหิน! ทางออกอยู่คนละที่ในแต่ละแผนที่ เลี้ยวไปเรื่อยๆ จนกว่าข้างหน้าจะ ไม่ มีหิน",
      },
      win: { en: "NOT blocked means the way is clear. Out I go!", th: "ไม่มีหินขวาง แปลว่าทางโล่ง ออกไปได้แล้ว!" },
      lesson: {
        en: "NOT flips a condition: true becomes false, and false becomes true.",
        th: "ไม่ (NOT) กลับค่าเงื่อนไข: จริงกลายเป็นเท็จ และเท็จกลายเป็นจริง",
      },
      hints: [
        { en: "On each map I need a different number of right turns.", th: "แต่ละแผนที่ฉันต้องเลี้ยวขวาไม่เท่ากัน" },
        {
          en: "Repeat until NOT rock ahead: Turn Right. Then walk to the flag.",
          th: "ทำซ้ำจนกว่า ไม่ มีหินข้างหน้า: เลี้ยวขวา แล้วเดินไปที่ธง",
        },
        {
          en: "Repeat until NOT rock ahead: Right. Repeat until on the flag: Forward.",
          th: "ทำซ้ำจนกว่า ไม่มีหินข้างหน้า: ขวา → ทำซ้ำจนกว่าอยู่บนธง: เดินหน้า",
        },
      ],
    },
    {
      level: pathBoard("g5-logic-02-any-flower", { ...BIG, blockLimit: 5 }, L2, "FFFLFFLFF", {
        flag: true,
        turnPads: { 0: "red", 1: "blue" },
      }),
      variants: [
        pathBoard("g5-logic-02-any-flower-b", { ...BIG, blockLimit: 5 }, L2, "FFFFFFLFFFLFFFLF", {
          flag: true,
          turnPads: { 0: "blue", 1: "blue", 2: "red" },
        }),
      ],
      conds: ["goal", "red", "blue"],
      logic: ["or"],
      title: { en: "Level 2: Any Flower (OR)", th: "ด่าน 2: ดอกไหนก็ได้ (หรือ)" },
      difficulty: 2,
      optimalBlocks: 4,
      wallStyle: "rock",
      intro: {
        en: "Here, red OR blue flowers both mean turn left. One If can check both colours at once!",
        th: "ที่นี่ ดอกแดง หรือ ดอกฟ้า ก็แปลว่าเลี้ยวซ้ายเหมือนกัน บล็อกถ้าอันเดียวเช็กได้ทั้งสองสีพร้อมกัน!",
      },
      win: { en: "One If with OR did the work of two!", th: "บล็อกถ้าอันเดียวที่มี หรือ ทำงานแทนสองอัน!" },
      lesson: {
        en: "A OR B is true when at least one of them is true.",
        th: "A หรือ B เป็นจริง เมื่ออย่างน้อยหนึ่งอย่างเป็นจริง",
      },
      hints: [
        { en: "Both colours give the same turn.", th: "ดอกทั้งสองสีให้เลี้ยวแบบเดียวกัน" },
        {
          en: "In the until loop: Forward, then If red OR blue, turn left.",
          th: "ในลูปจนกว่า: เดินหน้า แล้วถ้าแดง หรือ ฟ้า ให้เลี้ยวซ้าย",
        },
        {
          en: "Repeat until on the flag: Forward, If (red OR blue) → Left.",
          th: "ทำซ้ำจนกว่าอยู่บนธง: เดินหน้า, ถ้า (แดง หรือ ฟ้า) → ซ้าย",
        },
      ],
    },
    {
      level: pathBoard("g5-logic-03-red-rock", { ...BIG, blockLimit: 6 }, ROW3, "FFFLFFRFFF", {
        flag: true,
        rockAtTurns: {},
        turnPads: { 0: "red" },
        pads: [
          { x: 1, y: 3, color: "red" },
          { x: 3, y: 2, color: "red" },
        ],
      }),
      variants: [
        pathBoard("g5-logic-03-red-rock-b", { ...BIG, blockLimit: 6 }, ROW3, "FFRFFFLFFFF", {
          flag: true,
          rockAtTurns: {},
          turnPads: { 1: "red" },
          pads: [
            { x: 2, y: 5, color: "red" },
            { x: 5, y: 6, color: "red" },
          ],
        }),
      ],
      conds: ["blocked", "red", "goal"],
      logic: ["and"],
      title: { en: "Level 3: Red and Rock (AND)", th: "ด่าน 3: ดอกแดงและหิน (และ)" },
      difficulty: 3,
      optimalBlocks: 6,
      wallStyle: "rock",
      intro: {
        en: "At a rock I turn right, unless I am on a red flower: red AND rock means turn left. Red flowers in the open mean nothing!",
        th: "เจอหินฉันเลี้ยวขวา แต่ถ้ายืนบนดอกแดงด้วย: ดอกแดง และ หิน แปลว่าเลี้ยวซ้าย ส่วนดอกแดงที่ทางโล่งไม่มีความหมาย!",
      },
      win: { en: "AND checked two things at once. No tricks fooled me!", th: "และ เช็กสองอย่างพร้อมกัน ไม่มีกลไหนหลอกฉันได้!" },
      lesson: {
        en: "A AND B is true only when both of them are true.",
        th: "A และ B เป็นจริง ก็ต่อเมื่อทั้งสองอย่างเป็นจริง",
      },
      hints: [
        { en: "A red flower alone does not mean turn. Look for red with a rock ahead.", th: "ดอกแดงอย่างเดียวไม่ได้แปลว่าเลี้ยว มองหาดอกแดงที่มีหินอยู่ข้างหน้า" },
        {
          en: "Check red AND rock first: turn left. Then, if a rock is still ahead, turn right.",
          th: "เช็ก แดง และ หิน ก่อน: เลี้ยวซ้าย แล้วถ้ายังมีหินข้างหน้า ให้เลี้ยวขวา",
        },
        {
          en: "Repeat until on the flag: If (red AND rock ahead) → Left. If rock ahead → Right. Forward.",
          th: "ทำซ้ำจนกว่าอยู่บนธง: ถ้า (แดง และ มีหิน) → ซ้าย, ถ้ามีหิน → ขวา, เดินหน้า",
        },
      ],
    },
    {
      level: pathBoard("g5-logic-04-red-open", { ...BIG, blockLimit: 6 }, ROW3, "FFFRFFLFFF", {
        flag: true,
        rockAtTurns: { except: [1] },
        turnPads: { 0: "red", 1: "red" },
      }),
      variants: [
        pathBoard("g5-logic-04-red-open-b", { ...BIG, blockLimit: 6 }, ROW3, "FFLFFFRFFFF", {
          flag: true,
          rockAtTurns: { except: [0] },
          turnPads: { 0: "red", 1: "red" },
        }),
      ],
      conds: ["blocked", "red", "goal"],
      logic: ["not", "and"],
      title: { en: "Level 4: Red in the Open (AND NOT)", th: "ด่าน 4: ดอกแดงในที่โล่ง (และ ไม่)" },
      difficulty: 4,
      optimalBlocks: 6,
      wallStyle: "rock",
      intro: {
        en: "New rule: red AND NOT rock means turn left. At a rock, always turn right, even on red.",
        th: "กฎใหม่: ดอกแดง และ ไม่มี หิน แปลว่าเลี้ยวซ้าย ถ้าเจอหิน ให้เลี้ยวขวาเสมอ แม้จะอยู่บนดอกแดง",
      },
      win: { en: "AND with NOT: a very exact rule. Well done!", th: "และ กับ ไม่: กฎที่แม่นยำมาก เก่งมาก!" },
      lesson: {
        en: "You can flip one part of a condition: red AND NOT rock ahead.",
        th: "กลับค่าแค่บางส่วนของเงื่อนไขได้ เช่น แดง และ ไม่มีหินข้างหน้า",
      },
      hints: [
        { en: "Some red flowers are in front of rocks. Those mean turn right.", th: "ดอกแดงบางดอกอยู่หน้าหิน ดอกพวกนั้นแปลว่าเลี้ยวขวา" },
        {
          en: "Left only when on red AND NOT rock ahead. Right when a rock is ahead.",
          th: "เลี้ยวซ้ายเฉพาะตอนอยู่บนดอกแดง และ ไม่มีหินข้างหน้า เลี้ยวขวาเมื่อมีหินข้างหน้า",
        },
        {
          en: "Repeat until on the flag: If (red AND NOT rock ahead) → Left. If rock ahead → Right. Forward.",
          th: "ทำซ้ำจนกว่าอยู่บนธง: ถ้า (แดง และ ไม่มีหิน) → ซ้าย, ถ้ามีหิน → ขวา, เดินหน้า",
        },
      ],
    },
    {
      level: pathBoard("g5-logic-05-boss", { ...BIG, blockLimit: 6 }, POCKET, "RFFFLFFF", {
        walls: ROCK_E,
        flag: true,
        turnPads: { 1: "red" },
      }),
      variants: [
        pathBoard("g5-logic-05-boss-b", { ...BIG, blockLimit: 6 }, POCKET, "RRFFFLFFF", {
          walls: ROCK_ES,
          flag: true,
          turnPads: { 2: "blue" },
        }),
        pathBoard("g5-logic-05-boss-c", { ...BIG, blockLimit: 6 }, POCKET, "RRRFFLFFFLFF", {
          walls: ROCK_ESW,
          flag: true,
          turnPads: { 3: "red", 4: "blue" },
        }),
      ],
      conds: ["blocked", "goal", "red", "blue"],
      logic: ["not", "or"],
      title: { en: "Level 5: The Logic Escape (Boss)", th: "ด่าน 5: หนีออกด้วยตรรกะ (ด่านบอส)" },
      difficulty: 5,
      optimalBlocks: 6,
      wallStyle: "rock",
      boss: true,
      intro: {
        en: "Boss level! First turn until the way is NOT blocked. Then follow the flowers: red OR blue means turn left. Three maps!",
        th: "ด่านบอส! ก่อนอื่นเลี้ยวจนกว่าข้างหน้า ไม่ มีหิน แล้วเดินตามดอกไม้: แดง หรือ ฟ้า แปลว่าเลี้ยวซ้าย มีสามแผนที่!",
      },
      win: {
        en: "NOT and OR together. You escaped every maze!",
        th: "ไม่ กับ หรือ ทำงานด้วยกัน เธอหนีออกจากทุกเขาวงกตได้!",
      },
      lesson: {
        en: "Logic words build exact rules. Small, exact rules make programs that work everywhere.",
        th: "คำทางตรรกะช่วยสร้างกฎที่แม่นยำ กฎเล็กๆ ที่แม่นยำทำให้โปรแกรมใช้ได้ทุกที่",
      },
      hints: [
        { en: "Two jobs: get out of the pocket, then follow the flowers to the flag.", th: "สองงาน: ออกจากซอก แล้วเดินตามดอกไม้ไปที่ธง" },
        {
          en: "Job 1: Repeat until NOT rock ahead: Right. Job 2: an until-flag loop with Forward and one If.",
          th: "งาน 1: ทำซ้ำจนกว่าไม่มีหินข้างหน้า: ขวา งาน 2: ลูปจนกว่าถึงธง มีเดินหน้ากับถ้าหนึ่งอัน",
        },
        {
          en: "Repeat until NOT rock ahead: Right. Repeat until on the flag: Forward, If (red OR blue) → Left.",
          th: "ทำซ้ำจนกว่าไม่มีหินข้างหน้า: ขวา → ทำซ้ำจนกว่าอยู่บนธง: เดินหน้า, ถ้า (แดง หรือ ฟ้า) → ซ้าย",
        },
      ],
    },
  ],
};
