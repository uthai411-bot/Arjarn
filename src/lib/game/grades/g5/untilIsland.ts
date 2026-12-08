// Grade 5 · Repeat-Until Island: loop until a condition is true (สสวท. ป.5 การวนซ้ำแบบมีเงื่อนไข,
// CSTA 1B-AP-10). Every level has maps of different lengths, so the verifier proves that no
// program without Repeat-until (fixed repeats, If blocks) fits in the block limit.
import type { RobotIsland } from "../../robotIslands";
import { cells, pathBoard } from "./boards.ts";

const PALETTE: RobotIsland["palette"] = ["forward", "left", "right", "repeat", "until"];

const U1 = { x: 0, y: 1, dir: "E" as const };
const U1_SIZE = { cols: 7, rows: 3, blockLimit: 2 };
const U2 = { x: 0, y: 0, dir: "E" as const };
const U2_SIZE = { cols: 6, rows: 5, blockLimit: 5 };
const U3 = { x: 0, y: 5, dir: "E" as const };
const U3_SIZE = { cols: 6, rows: 6, blockLimit: 5 };
const U4 = { x: 0, y: 0, dir: "E" as const };
const U4_SIZE = { cols: 7, rows: 7, blockLimit: 5 };
const U5 = { x: 0, y: 6, dir: "E" as const };
const U5_SIZE = { cols: 7, rows: 7, blockLimit: 6 };

export const UNTIL_ISLAND: RobotIsland = {
  kind: "robot",
  id: "g5-until",
  title: { en: "Repeat-Until Island", th: "เกาะทำซ้ำจนกว่า" },
  skill: { en: "Repeat until", th: "ทำซ้ำจนกว่า" },
  emoji: "⏳",
  mode: "build",
  palette: PALETTE,
  stat: "until",
  tooMany: {
    en: "Too many blocks! The maps are different lengths. Repeat until something is true!",
    th: "บล็อกเยอะเกินไป! แต่ละแผนที่ยาวไม่เท่ากัน ลองทำซ้ำจนกว่าจะเจอสิ่งที่ต้องการ!",
  },
  levels: [
    {
      level: pathBoard("g5-until-01-to-the-wall", U1_SIZE, U1, "FFF", { walls: cells([4, 1]) }),
      variants: [
        pathBoard("g5-until-01-to-the-wall-b", U1_SIZE, U1, "FFFFF", { walls: cells([6, 1]) }),
        pathBoard("g5-until-01-to-the-wall-c", U1_SIZE, U1, "FFFFFF"),
      ],
      conds: ["blocked"],
      title: { en: "Level 1: Walk to the Wall", th: "ด่าน 1: เดินจนถึงกำแพง" },
      difficulty: 1,
      optimalBlocks: 2,
      wallStyle: "rock",
      intro: {
        en: "Three maps, three different lengths! A Repeat 3 is too short for one and too long for another. Repeat until a rock is ahead!",
        th: "สามแผนที่ ยาวไม่เท่ากันเลย! ทำซ้ำ 3 ครั้งสั้นไปสำหรับแผนที่หนึ่ง และยาวไปสำหรับอีกแผนที่ ลองทำซ้ำจนกว่าข้างหน้าจะมีหิน!",
      },
      win: { en: "I stopped at the right place on every map!", th: "ฉันหยุดถูกที่ทุกแผนที่เลย!" },
      lesson: {
        en: "Repeat until keeps going until a condition becomes true. You don't need to know the count.",
        th: "ทำซ้ำจนกว่า จะทำต่อไปเรื่อยๆ จนกว่าเงื่อนไขจะเป็นจริง เราไม่ต้องรู้จำนวนครั้งล่วงหน้า",
      },
      hints: [
        { en: "Count the steps on each map. Are they the same?", th: "นับก้าวในแต่ละแผนที่ เท่ากันไหม?" },
        { en: "Instead of counting, keep walking until a rock or the edge is ahead.", th: "แทนที่จะนับ ให้เดินไปเรื่อยๆ จนกว่าข้างหน้าจะเป็นหินหรือขอบ" },
        { en: "Repeat until rock ahead: Forward.", th: "ทำซ้ำจนกว่าข้างหน้ามีหิน: เดินหน้า" },
      ],
    },
    {
      level: pathBoard("g5-until-02-corner-flag", U2_SIZE, U2, "FFFRFFF", { walls: cells([4, 0]), flag: true }),
      variants: [
        pathBoard("g5-until-02-corner-flag-b", U2_SIZE, U2, "FFRFFFF", { walls: cells([3, 0]), flag: true }),
        pathBoard("g5-until-02-corner-flag-c", U2_SIZE, U2, "FFFFFRFF", { flag: true }),
      ],
      conds: ["blocked", "goal"],
      title: { en: "Level 2: Corner and Flag", th: "ด่าน 2: เลี้ยวมุมไปหาธง" },
      difficulty: 2,
      optimalBlocks: 5,
      wallStyle: "rock",
      intro: {
        en: "Walk to the wall, turn right, then walk until you stand on the flag. You must stop ON the flag!",
        th: "เดินจนถึงกำแพง เลี้ยวขวา แล้วเดินจนกว่าจะยืนบนธง ต้องหยุดบนธงพอดีนะ!",
      },
      win: { en: "Two until loops, one after the other. Perfect stop!", th: "ลูปจนกว่าสองอันต่อกัน หยุดได้พอดีเป๊ะ!" },
      lesson: {
        en: "Each until loop can wait for a different thing: a wall, or the flag.",
        th: "ลูปจนกว่าแต่ละอันรอคนละอย่างได้ เช่น รอเจอกำแพง หรือรอถึงธง",
      },
      hints: [
        { en: "The first part ends at a wall. The second part ends at the flag.", th: "ช่วงแรกจบที่กำแพง ช่วงที่สองจบที่ธง" },
        {
          en: "Use two Repeat until blocks, with a Turn Right between them.",
          th: "ใช้บล็อกทำซ้ำจนกว่าสองอัน และมีเลี้ยวขวาอยู่ตรงกลาง",
        },
        {
          en: "Repeat until rock ahead: Forward. Turn Right. Repeat until on the flag: Forward.",
          th: "ทำซ้ำจนกว่าข้างหน้ามีหิน: เดินหน้า → เลี้ยวขวา → ทำซ้ำจนกว่าอยู่บนธง: เดินหน้า",
        },
      ],
    },
    {
      level: pathBoard("g5-until-03-stairs-flag", U3_SIZE, U3, "FLFRFLFR", { flag: true }),
      variants: [
        pathBoard("g5-until-03-stairs-flag-b", U3_SIZE, U3, "FLFRFLFRFLFR", { flag: true }),
        pathBoard("g5-until-03-stairs-flag-c", U3_SIZE, U3, "FLFRFLFRFLFRFLFR", { flag: true }),
      ],
      conds: ["blocked", "goal"],
      title: { en: "Level 3: Stairs to the Flag", th: "ด่าน 3: บันไดไปหาธง" },
      difficulty: 3,
      optimalBlocks: 5,
      wallStyle: "rock",
      intro: {
        en: "Climb the stairs to the flag. One map has two steps, one has three, one has four!",
        th: "ปีนบันไดไปหาธง แผนที่หนึ่งมีสองขั้น อีกแผนที่มีสามขั้น และอีกแผนที่มีสี่ขั้น!",
      },
      win: { en: "Step, step, step, until the flag. Brilliant!", th: "ก้าว ก้าว ก้าว จนถึงธง เยี่ยมมาก!" },
      lesson: {
        en: "The body of an until loop can be a whole pattern, not just one block.",
        th: "ข้างในลูปจนกว่าใส่ได้ทั้งแบบ ไม่ใช่แค่บล็อกเดียว",
      },
      hints: [
        { en: "One stair step is the same on every map.", th: "บันไดหนึ่งขั้นเหมือนกันทุกแผนที่" },
        { en: "A step is: Forward, Left, Forward, Right. Do it until the flag.", th: "หนึ่งขั้นคือ เดินหน้า ซ้าย เดินหน้า ขวา ทำจนกว่าจะถึงธง" },
        {
          en: "Repeat until on the flag: Forward, Left, Forward, Right.",
          th: "ทำซ้ำจนกว่าอยู่บนธง: เดินหน้า ซ้าย เดินหน้า ขวา",
        },
      ],
    },
    {
      level: pathBoard("g5-until-04-spiral", U4_SIZE, U4, "FFFFFFRFFFFFFRFFFFFFRFFFFRFFFFRFFRFF", {
        flag: true,
        corridor: true,
      }),
      variants: [
        pathBoard("g5-until-04-spiral-b", U4_SIZE, U4, "FFFFFFRFFFFRFFFFFFRFFRFFFF", { flag: true, corridor: true }),
        pathBoard("g5-until-04-spiral-c", U4_SIZE, U4, "FFFFRFFFFFFRFFFFRFFFF", { flag: true, corridor: true }),
      ],
      nest: 2,
      conds: ["blocked", "goal"],
      title: { en: "Level 4: Snail Corridors", th: "ด่าน 4: ทางเดินหอยทาก" },
      difficulty: 4,
      optimalBlocks: 4,
      wallStyle: "rock",
      intro: {
        en: "Corridors that wind inwards! Every side is a different length. Walk to each wall, turn, and keep going until the flag.",
        th: "ทางเดินที่วนเข้าข้างใน! แต่ละด้านยาวไม่เท่ากัน เดินจนถึงกำแพง เลี้ยว แล้วไปต่อจนกว่าจะถึงธง",
      },
      win: { en: "An until loop inside an until loop. Wow!", th: "ลูปจนกว่าซ้อนอยู่ในลูปจนกว่า ว้าว!" },
      lesson: {
        en: "Until loops can nest too: the inner loop finds the wall, the outer loop finds the flag.",
        th: "ลูปจนกว่าซ้อนกันได้ด้วย ลูปข้างในหากำแพง ลูปข้างนอกหาธง",
      },
      hints: [
        { en: "Every side ends at a wall, then I turn right.", th: "ทุกด้านจบที่กำแพง แล้วฉันเลี้ยวขวา" },
        {
          en: "Inside a big until loop: walk until a rock is ahead, then turn right.",
          th: "ในลูปจนกว่าอันใหญ่: เดินจนกว่าข้างหน้ามีหิน แล้วเลี้ยวขวา",
        },
        {
          en: "Repeat until on the flag: (Repeat until rock ahead: Forward), Turn Right.",
          th: "ทำซ้ำจนกว่าอยู่บนธง: (ทำซ้ำจนกว่าข้างหน้ามีหิน: เดินหน้า) แล้วเลี้ยวขวา",
        },
      ],
    },
    {
      level: pathBoard("g5-until-05-flower-trail", U5_SIZE, U5, "FFFLFFFRFF", { flag: true, turnPads: { 0: "red", 1: "blue" } }),
      variants: [
        pathBoard("g5-until-05-flower-trail-b", U5_SIZE, U5, "FFLFFFFRFFFFRFF", {
          flag: true,
          turnPads: { 0: "red", 1: "blue", 2: "blue" },
        }),
        pathBoard("g5-until-05-flower-trail-c", U5_SIZE, U5, "FFFFFFLFFFLFFFFLFF", {
          flag: true,
          turnPads: { 0: "red", 1: "red", 2: "red" },
        }),
      ],
      palette: [...PALETTE, "if"],
      nest: 2,
      conds: ["goal", "red", "blue"],
      title: { en: "Level 5: Flower Trail (Boss)", th: "ด่าน 5: เส้นทางดอกไม้ (ด่านบอส)" },
      difficulty: 5,
      optimalBlocks: 6,
      wallStyle: "rock",
      boss: true,
      intro: {
        en: "Boss level! Red flowers mean turn left, blue flowers mean turn right. Follow the trail until the flag, on all three maps.",
        th: "ด่านบอส! ดอกแดงคือเลี้ยวซ้าย ดอกฟ้าคือเลี้ยวขวา เดินตามเส้นทางจนกว่าจะถึงธง ให้ผ่านทั้งสามแผนที่",
      },
      win: {
        en: "Until and If, working together. You are a loop master!",
        th: "ทำซ้ำจนกว่ากับถ้า ทำงานด้วยกัน เธอคือเซียนลูปตัวจริง!",
      },
      lesson: {
        en: "Put If blocks inside an until loop: check and decide every step, until the job is done.",
        th: "ใส่บล็อกถ้าไว้ในลูปจนกว่า: เช็กและตัดสินใจทุกก้าว จนกว่างานจะเสร็จ",
      },
      hints: [
        { en: "Each step: move, then look at the flower under you.", th: "ทุกก้าว: เดิน แล้วดูดอกไม้ใต้เท้า" },
        {
          en: "Inside Repeat until on the flag: Forward, If red turn left, If blue turn right.",
          th: "ในทำซ้ำจนกว่าอยู่บนธง: เดินหน้า ถ้าแดงเลี้ยวซ้าย ถ้าฟ้าเลี้ยวขวา",
        },
        {
          en: "Repeat until on the flag: Forward, If red → Left, If blue → Right.",
          th: "ทำซ้ำจนกว่าอยู่บนธง: เดินหน้า, ถ้าแดง → ซ้าย, ถ้าฟ้า → ขวา",
        },
      ],
    },
  ],
};
