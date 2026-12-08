// Grade 5 · Input Block Island: My Block takes a number n (สสวท. ป.5 การแบ่งปัญหาและ
// การหารูปแบบทั่วไป, CSTA 1B-AP-11/12). The call block carries n; "Repeat n" inside My Block
// uses it. The verifier proves no program without My Block, and none with a Grade 4 My Block
// (no input), fits in the block limit.
import type { RobotIsland } from "../../robotIslands";
import { pathBoard, times } from "./boards.ts";

const BASIC: RobotIsland["palette"] = ["forward", "left", "right", "call", "repeatN"];
const WITH_LOOP: RobotIsland["palette"] = ["forward", "left", "right", "repeat", "call", "repeatN"];

export const INPUT_ISLAND: RobotIsland = {
  kind: "robot",
  id: "g5-inputs",
  title: { en: "Input Block Island", th: "เกาะบล็อกรับค่า" },
  skill: { en: "Blocks with inputs", th: "บล็อกที่รับค่า" },
  emoji: "🎛️",
  mode: "build",
  palette: BASIC,
  stat: "input",
  tooMany: {
    en: "Too many blocks! Give My Block a number, so one block can do jobs of different sizes.",
    th: "บล็อกเยอะเกินไป! ส่งตัวเลขให้บล็อกของฉัน แล้วบล็อกเดียวจะทำงานขนาดต่างกันได้",
  },
  levels: [
    {
      level: pathBoard("g5-inputs-01-walk-n", { cols: 10, rows: 3, blockLimit: 7 }, { x: 0, y: 0, dir: "E" }, "FFFFRFFLFFFFF"),
      title: { en: "Level 1: Walk n Steps", th: "ด่าน 1: เดิน n ก้าว" },
      difficulty: 1,
      optimalBlocks: 7,
      wallStyle: "rock",
      intro: {
        en: "My Block can take a number now, called n! Put 'Repeat n: Forward' inside, and it walks as far as the number says.",
        th: "ตอนนี้บล็อกของฉันรับตัวเลขได้แล้ว ชื่อว่า n! ใส่ 'ทำซ้ำ n: เดินหน้า' ไว้ข้างใน แล้วมันจะเดินไกลตามตัวเลขที่บอก",
      },
      win: { en: "Walk 4, walk 2, walk 5. One block, three sizes!", th: "เดิน 4 เดิน 2 เดิน 5 บล็อกเดียว สามขนาด!" },
      lesson: {
        en: "An input is a number you give a block when you use it. The block uses that number inside.",
        th: "ค่าที่รับเข้า คือตัวเลขที่เราส่งให้บล็อกตอนใช้งาน แล้วบล็อกจะใช้ตัวเลขนั้นข้างใน",
      },
      hints: [
        { en: "The straight parts are 4, then 2, then 5 long.", th: "ทางตรงยาว 4 แล้ว 2 แล้ว 5 ช่อง" },
        {
          en: "My Block: Repeat n, Forward. Use it with n = 4, then 2, then 5.",
          th: "บล็อกของฉัน: ทำซ้ำ n ครั้ง เดินหน้า แล้วใช้กับ n = 4, 2, 5",
        },
        {
          en: "My Block: Repeat n (Forward). Program: My Block 4, Right, My Block 2, Left, My Block 5.",
          th: "บล็อกของฉัน: ทำซ้ำ n (เดินหน้า) แล้วโปรแกรม: บล็อกของฉัน 4, ขวา, บล็อกของฉัน 2, ซ้าย, บล็อกของฉัน 5",
        },
      ],
    },
    {
      level: pathBoard(
        "g5-inputs-02-rectangle",
        { cols: 6, rows: 3, blockLimit: 6 },
        { x: 0, y: 0, dir: "E" },
        times("FFFFFRFFR", 2),
      ),
      palette: WITH_LOOP,
      title: { en: "Level 2: The Long Garden", th: "ด่าน 2: สวนยาว" },
      difficulty: 2,
      optimalBlocks: 6,
      wallStyle: "rock",
      intro: {
        en: "Walk round a long garden: long side, short side, long side, short side. Six blocks.",
        th: "เดินรอบสวนยาว: ด้านยาว ด้านสั้น ด้านยาว ด้านสั้น มีหกบล็อก",
      },
      win: { en: "One side block, used with two sizes inside a loop!", th: "บล็อกด้านเดียว ใช้สองขนาดอยู่ในลูป!" },
      lesson: {
        en: "Use the same block with different inputs, even inside a loop.",
        th: "ใช้บล็อกเดียวกันกับค่าที่ต่างกันได้ แม้จะอยู่ในลูป",
      },
      hints: [
        { en: "A side is: walk n steps, then turn right. The sides are 5 and 2 long.", th: "หนึ่งด้านคือ เดิน n ก้าวแล้วเลี้ยวขวา ด้านยาว 5 และ 2" },
        {
          en: "My Block: Repeat n Forward, Turn Right. Loop: long side, short side.",
          th: "บล็อกของฉัน: ทำซ้ำ n เดินหน้า แล้วเลี้ยวขวา แล้ววนลูป: ด้านยาว ด้านสั้น",
        },
        {
          en: "My Block: Repeat n (Forward), Right. Program: Repeat 2 (My Block 5, My Block 2).",
          th: "บล็อกของฉัน: ทำซ้ำ n (เดินหน้า) ขวา แล้วโปรแกรม: ทำซ้ำ 2 (บล็อกของฉัน 5, บล็อกของฉัน 2)",
        },
      ],
    },
    {
      level: pathBoard(
        "g5-inputs-03-wide-steps",
        { cols: 8, rows: 4, blockLimit: 8 },
        { x: 0, y: 3, dir: "E" },
        "FFFLFR" + "FLFR" + "FFLFR",
      ),
      title: { en: "Level 3: Wide and Narrow Steps", th: "ด่าน 3: ขั้นบันไดกว้างแคบ" },
      difficulty: 3,
      optimalBlocks: 8,
      wallStyle: "rock",
      intro: {
        en: "Climb steps of different widths: 3, then 1, then 2. Every step goes up one.",
        th: "ปีนบันไดที่กว้างไม่เท่ากัน: 3 แล้ว 1 แล้ว 2 ทุกขั้นสูงขึ้นหนึ่งช่อง",
      },
      win: { en: "One step block for every size of step!", th: "บล็อกขั้นบันไดอันเดียว ใช้ได้กับทุกขนาด!" },
      lesson: {
        en: "Generalise: find what changes (the width) and make it the input. Keep the rest the same.",
        th: "หารูปแบบทั่วไป: หาส่วนที่เปลี่ยน (ความกว้าง) ให้เป็นค่าที่รับเข้า ส่วนอื่นเหมือนเดิม",
      },
      hints: [
        { en: "Every step: walk across, go up one, face forward again.", th: "ทุกขั้น: เดินไปข้างหน้า ขึ้นหนึ่งช่อง แล้วหันกลับมาทางเดิม" },
        {
          en: "My Block: Repeat n Forward, Left, Forward, Right.",
          th: "บล็อกของฉัน: ทำซ้ำ n เดินหน้า ซ้าย เดินหน้า ขวา",
        },
        {
          en: "My Block: Repeat n (Forward), Left, Forward, Right. Program: My Block 3, My Block 1, My Block 2.",
          th: "บล็อกของฉัน: ทำซ้ำ n (เดินหน้า) ซ้าย เดินหน้า ขวา แล้วโปรแกรม: บล็อกของฉัน 3, 1, 2",
        },
      ],
    },
    {
      level: pathBoard(
        "g5-inputs-04-two-squares",
        { cols: 4, rows: 4, blockLimit: 6 },
        { x: 0, y: 3, dir: "N" },
        times("FFFR", 4) + times("FFR", 4),
      ),
      palette: WITH_LOOP,
      nestInMyBlock: 2,
      title: { en: "Level 4: Square of Any Size", th: "ด่าน 4: สี่เหลี่ยมทุกขนาด" },
      difficulty: 4,
      optimalBlocks: 6,
      wallStyle: "rock",
      intro: {
        en: "Draw a big square, then a smaller square, from the same corner. Build one square block that fits any size!",
        th: "วาดสี่เหลี่ยมใหญ่ แล้ววาดสี่เหลี่ยมเล็กจากมุมเดียวกัน สร้างบล็อกสี่เหลี่ยมที่ใช้ได้ทุกขนาด!",
      },
      win: { en: "square(3), square(2). You made a shape tool!", th: "สี่เหลี่ยม(3) สี่เหลี่ยม(2) เธอสร้างเครื่องมือวาดรูปได้แล้ว!" },
      lesson: {
        en: "A block with an input can hold loops too. Repeat n inside Repeat 4 makes a square of side n.",
        th: "บล็อกที่รับค่ามีลูปข้างในได้ ทำซ้ำ n อยู่ในทำซ้ำ 4 จะได้สี่เหลี่ยมด้านยาว n",
      },
      hints: [
        { en: "Both squares start at my corner and end there too.", th: "สี่เหลี่ยมทั้งสองเริ่มที่มุมของฉัน และจบที่มุมเดิม" },
        {
          en: "A square of side n: Repeat 4 (Repeat n Forward, Turn Right).",
          th: "สี่เหลี่ยมด้านยาว n: ทำซ้ำ 4 (ทำซ้ำ n เดินหน้า แล้วเลี้ยวขวา)",
        },
        {
          en: "My Block: Repeat 4 (Repeat n (Forward), Right). Program: My Block 3, My Block 2.",
          th: "บล็อกของฉัน: ทำซ้ำ 4 (ทำซ้ำ n (เดินหน้า) ขวา) แล้วโปรแกรม: บล็อกของฉัน 3, บล็อกของฉัน 2",
        },
      ],
    },
    {
      level: pathBoard(
        "g5-inputs-05-hooks",
        { cols: 6, rows: 6, blockLimit: 7 },
        { x: 0, y: 0, dir: "E" },
        times("FFFRFFFR" + "FRFR", 2),
      ),
      palette: WITH_LOOP,
      nestInMyBlock: 2,
      title: { en: "Level 5: Big Hook, Little Hook (Boss)", th: "ด่าน 5: ตะขอใหญ่ ตะขอเล็ก (ด่านบอส)" },
      difficulty: 5,
      optimalBlocks: 7,
      wallStyle: "rock",
      boss: true,
      intro: {
        en: "Boss level! The path is made of hooks: a big hook of 3, a little hook of 1, twice. Plan My Block and the loop.",
        th: "ด่านบอส! ทางเดินเป็นรูปตะขอ: ตะขอใหญ่ขนาด 3 ตะขอเล็กขนาด 1 สองรอบ วางแผนบล็อกของฉันและลูปให้ดี",
      },
      win: {
        en: "Decompose, generalise, repeat. You think like a real programmer!",
        th: "แตกปัญหา หารูปแบบทั่วไป แล้ววนซ้ำ เธอคิดแบบโปรแกรมเมอร์ตัวจริง!",
      },
      lesson: {
        en: "Good blocks take inputs, hold loops, and get used inside loops. That is how big programs stay small.",
        th: "บล็อกที่ดีรับค่าได้ มีลูปข้างใน และถูกใช้ในลูป โปรแกรมใหญ่จึงสั้นได้",
      },
      hints: [
        {
          en: "A hook of size n: walk n, turn right, walk n, turn right.",
          th: "ตะขอขนาด n: เดิน n ช่อง เลี้ยวขวา เดิน n ช่อง เลี้ยวขวา",
        },
        {
          en: "My Block: Repeat 2 (Repeat n Forward, Right). Then loop: hook 3, hook 1.",
          th: "บล็อกของฉัน: ทำซ้ำ 2 (ทำซ้ำ n เดินหน้า ขวา) แล้ววนลูป: ตะขอ 3, ตะขอ 1",
        },
        {
          en: "My Block: Repeat 2 (Repeat n (Forward), Right). Program: Repeat 2 (My Block 3, My Block 1).",
          th: "บล็อกของฉัน: ทำซ้ำ 2 (ทำซ้ำ n (เดินหน้า) ขวา) แล้วโปรแกรม: ทำซ้ำ 2 (บล็อกของฉัน 3, บล็อกของฉัน 1)",
        },
      ],
    },
  ],
};
