// Grade 5 · Nested Loop Island: a repeat inside a repeat (สสวท. ป.5 การวนซ้ำ, CSTA 1B-AP-10).
// Checked by scripts/verify-g5-robot.mjs: optimum proven, and no program whose loops do not
// nest fits in the block limit.
import type { RobotIsland } from "../../robotIslands";
import { cells, pathBoard, times } from "./boards.ts";

const PALETTE: RobotIsland["palette"] = ["forward", "left", "right", "repeat"];

export const NESTED_ISLAND: RobotIsland = {
  kind: "robot",
  id: "g5-nested",
  title: { en: "Nested Loop Island", th: "เกาะลูปซ้อนลูป" },
  skill: { en: "Nested loops", th: "ลูปซ้อนลูป" },
  emoji: "🪆",
  mode: "build",
  palette: PALETTE,
  stat: "nested",
  tooMany: {
    en: "Too many blocks! Can you put a loop inside a loop?",
    th: "บล็อกเยอะเกินไป! ลองใส่ลูปไว้ในลูปดูไหม?",
  },
  levels: [
    {
      level: pathBoard("g5-nested-01-big-square", { cols: 5, rows: 5, blockLimit: 4 }, { x: 0, y: 0, dir: "E" }, times("FFFFR", 4)),
      nest: 2,
      title: { en: "Level 1: The Big Square", th: "ด่าน 1: สี่เหลี่ยมใหญ่" },
      difficulty: 1,
      optimalBlocks: 4,
      wallStyle: "rock",
      intro: {
        en: "Walk all the way around the field. I have only four blocks. A Repeat can now go inside another Repeat!",
        th: "เดินรอบสนามให้ครบ ฉันมีบล็อกแค่สี่อัน ตอนนี้ใส่บล็อกทำซ้ำไว้ในบล็อกทำซ้ำได้แล้ว!",
      },
      win: { en: "A loop inside a loop! Sixteen steps from four blocks.", th: "ลูปซ้อนลูป! เดินสิบหกก้าวด้วยสี่บล็อก" },
      lesson: {
        en: "A nested loop is a loop inside a loop. The inner loop runs again every time the outer loop goes round.",
        th: "ลูปซ้อนคือลูปที่อยู่ในลูป ลูปข้างในจะทำงานใหม่ทุกครั้งที่ลูปข้างนอกวนหนึ่งรอบ",
      },
      hints: [
        { en: "Each side is four steps, then a turn. How many sides are there?", th: "แต่ละด้านเดินสี่ก้าวแล้วเลี้ยว มีกี่ด้าน?" },
        {
          en: "One side is: Repeat 4 Forward, then Turn Right. Now repeat that side.",
          th: "หนึ่งด้านคือ ทำซ้ำ 4 เดินหน้า แล้วเลี้ยวขวา จากนั้นทำซ้ำด้านนั้น",
        },
        {
          en: "Repeat 4: (Repeat 4: Forward), Turn Right.",
          th: "ทำซ้ำ 4: (ทำซ้ำ 4: เดินหน้า) แล้วเลี้ยวขวา",
        },
      ],
    },
    {
      level: pathBoard(
        "g5-nested-02-three-rooms",
        { cols: 7, rows: 2, blockLimit: 6 },
        { x: 0, y: 0, dir: "E" },
        times("FRFRFRFRFF", 3),
        { walls: cells([6, 1]) },
      ),
      nest: 2,
      title: { en: "Level 2: Three Little Rooms", th: "ด่าน 2: ห้องเล็กสามห้อง" },
      difficulty: 2,
      optimalBlocks: 6,
      wallStyle: "rock",
      intro: {
        en: "Walk a tiny loop in each room, then step to the next room. Six blocks only!",
        th: "เดินวนรอบเล็กๆ ในแต่ละห้อง แล้วเดินไปห้องถัดไป มีแค่หกบล็อก!",
      },
      win: { en: "Three rooms, one loop that holds another loop!", th: "สามห้อง ด้วยลูปเดียวที่มีลูปอยู่ข้างใน!" },
      lesson: {
        en: "Find the small pattern, loop it, then loop the bigger pattern around it.",
        th: "หาแบบเล็กที่ซ้ำ ใส่ลูป แล้วใส่ลูปใหญ่ครอบแบบที่ใหญ่กว่าอีกชั้น",
      },
      hints: [
        { en: "In one room I go round and come back. Then I walk to the next room.", th: "ในห้องหนึ่งฉันเดินวนแล้วกลับมาที่เดิม แล้วเดินไปห้องถัดไป" },
        {
          en: "A room is Repeat 4: Forward, Turn Right. Then two steps forward.",
          th: "หนึ่งห้องคือ ทำซ้ำ 4: เดินหน้า เลี้ยวขวา แล้วเดินหน้าสองก้าว",
        },
        {
          en: "Repeat 3: (Repeat 4: Forward, Turn Right), Forward, Forward.",
          th: "ทำซ้ำ 3: (ทำซ้ำ 4: เดินหน้า เลี้ยวขวา) เดินหน้า เดินหน้า",
        },
      ],
    },
    {
      level: pathBoard("g5-nested-03-giant-steps", { cols: 7, rows: 7, blockLimit: 7 }, { x: 0, y: 0, dir: "E" }, times("FFFRFFFL", 2)),
      nest: 2,
      title: { en: "Level 3: Giant Steps", th: "ด่าน 3: บันไดยักษ์" },
      difficulty: 3,
      optimalBlocks: 7,
      wallStyle: "rock",
      intro: {
        en: "Two giant steps: three across, three down, twice. Can a loop hold two loops?",
        th: "บันไดยักษ์สองขั้น: ไปทางขวาสาม ลงสาม สองรอบ ลูปหนึ่งมีสองลูปอยู่ข้างในได้ไหม?",
      },
      win: { en: "One big loop with two small loops inside. Neat!", th: "ลูปใหญ่หนึ่งอัน มีลูปเล็กสองอันอยู่ข้างใน เรียบร้อยมาก!" },
      lesson: {
        en: "The outer loop can hold several inner loops, with other blocks between them.",
        th: "ลูปข้างนอกมีลูปข้างในได้หลายอัน และมีบล็อกอื่นคั่นอยู่ได้",
      },
      hints: [
        { en: "One step is: across 3, turn, down 3, turn back.", th: "หนึ่งขั้นคือ ไปขวา 3 เลี้ยว ลง 3 แล้วเลี้ยวกลับ" },
        {
          en: "Inside the big loop: Repeat 3 Forward, Right, Repeat 3 Forward, Left.",
          th: "ในลูปใหญ่: ทำซ้ำ 3 เดินหน้า ขวา ทำซ้ำ 3 เดินหน้า ซ้าย",
        },
        {
          en: "Repeat 2: (Repeat 3: Forward), Right, (Repeat 3: Forward), Left.",
          th: "ทำซ้ำ 2: (ทำซ้ำ 3: เดินหน้า) ขวา (ทำซ้ำ 3: เดินหน้า) ซ้าย",
        },
      ],
    },
    {
      level: pathBoard(
        "g5-nested-04-windmill",
        { cols: 5, rows: 5, blockLimit: 6 },
        { x: 2, y: 2, dir: "N" },
        times(times("FFR", 4) + "R", 4),
      ),
      nest: 2,
      title: { en: "Level 4: The Windmill", th: "ด่าน 4: กังหันลม" },
      difficulty: 4,
      optimalBlocks: 6,
      wallStyle: "rock",
      intro: {
        en: "I stand in the middle. Walk a square in each corner of the field, like the arms of a windmill!",
        th: "ฉันยืนอยู่ตรงกลาง เดินเป็นสี่เหลี่ยมในแต่ละมุมของสนาม เหมือนใบกังหันลม!",
      },
      win: { en: "Four squares, four turns, one tiny program!", th: "สี่เหลี่ยมสี่รูป เลี้ยวสี่ครั้ง โปรแกรมนิดเดียว!" },
      lesson: {
        en: "Nested loops draw patterns of patterns: a square, then the same square again and again.",
        th: "ลูปซ้อนวาดแบบของแบบได้ คือวาดสี่เหลี่ยม แล้ววาดสี่เหลี่ยมเดิมซ้ำอีกหลายครั้ง",
      },
      hints: [
        {
          en: "One arm is a square: two steps and a right turn, four times. I end back in the middle.",
          th: "ใบกังหันหนึ่งใบคือสี่เหลี่ยม: เดินสองก้าวแล้วเลี้ยวขวา สี่ครั้ง แล้วฉันกลับมาตรงกลาง",
        },
        { en: "After each square, turn right once more to face the next arm.", th: "หลังวาดสี่เหลี่ยมแต่ละรูป เลี้ยวขวาอีกครั้งเพื่อหันไปใบถัดไป" },
        {
          en: "Repeat 4: (Repeat 4: Forward, Forward, Right), Right.",
          th: "ทำซ้ำ 4: (ทำซ้ำ 4: เดินหน้า เดินหน้า ขวา) แล้วขวา",
        },
      ],
    },
    {
      level: pathBoard(
        "g5-nested-05-castle",
        { cols: 5, rows: 5, blockLimit: 7 },
        { x: 0, y: 0, dir: "E" },
        times("FRFRFRFR" + "FFFF" + "R", 4),
        { walls: cells([2, 2]) },
      ),
      nest: 2,
      title: { en: "Level 5: Castle Towers (Boss)", th: "ด่าน 5: ป้อมปราสาท (ด่านบอส)" },
      difficulty: 5,
      optimalBlocks: 6,
      wallStyle: "rock",
      boss: true,
      intro: {
        en: "Boss level! Walk round the castle wall, and circle a little tower at every corner. Seven blocks.",
        th: "ด่านบอส! เดินรอบกำแพงปราสาท และเดินวนรอบหอคอยเล็กทุกมุม มีเจ็ดบล็อก",
      },
      win: {
        en: "You guarded the whole castle! Loops inside loops are your superpower.",
        th: "เธอเฝ้าปราสาทได้ทั้งหลัง! ลูปซ้อนลูปคือพลังพิเศษของเธอ",
      },
      lesson: {
        en: "Look for the pattern inside the pattern. Clever loops can do two jobs at once.",
        th: "มองหาแบบที่ซ้อนอยู่ในแบบ ลูปที่ฉลาดทำได้สองงานพร้อมกัน",
      },
      hints: [
        {
          en: "Each wall is the same: walk along it, then go round the tower at the corner.",
          th: "กำแพงทุกด้านเหมือนกัน: เดินไปตามกำแพง แล้ววนรอบหอคอยที่มุม",
        },
        {
          en: "Going round a tower is Forward, Right again and again. One extra round turns the corner too!",
          th: "การวนรอบหอคอยคือ เดินหน้า เลี้ยวขวา ซ้ำๆ ถ้าวนเกินหนึ่งรอบ ก็จะเลี้ยวหัวมุมไปด้วย!",
        },
        {
          en: "Repeat 4: (Repeat 3: Forward), (Repeat 5: Forward, Right).",
          th: "ทำซ้ำ 4: (ทำซ้ำ 3: เดินหน้า) แล้ว (ทำซ้ำ 5: เดินหน้า เลี้ยวขวา)",
        },
      ],
    },
  ],
};
