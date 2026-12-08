// Grade 6 · Typing Town: the robot's commands typed as text, one per line (สสวท. ป.6
// การเขียนโปรแกรมด้วยภาษาข้อความ, CSTA 1B-AP-10/1B-AP-15). Translate blocks into text, fix
// typos the way Python reports them, and plan one route for two maps.
import type { RobotLevel } from "../../robotEngine";
import type { TextRobotLevelData } from "../../textRobot";
import { cells, pathBoard } from "../g5/boards.ts";

/** Typed levels have no block limit; RobotLevel still needs a number. */
const NO_LIMIT = 99;

/** A board with coins exactly where listed (not on a whole path). */
function spots(
  id: string,
  cols: number,
  rows: number,
  start: RobotLevel["start"],
  coins: Array<[number, number]>,
  walls: Array<[number, number]>,
  flag: [number, number],
): RobotLevel {
  return { id, cols, rows, start, coins: cells(...coins), walls: cells(...walls), goal: { x: flag[0], y: flag[1] }, blockLimit: NO_LIMIT };
}

export const TYPING_TOWN: TextRobotLevelData[] = [
  {
    id: "g6-textmoves-01-blocks-to-text",
    title: { en: "Level 1: Blocks to Text", th: "ด่าน 1: แปลงบล็อกเป็นตัวอักษร" },
    difficulty: 1,
    learn: {
      title: { en: "Commands you can type", th: "คำสั่งที่พิมพ์ได้" },
      points: [
        { en: "Each block becomes one line of code: forward(), left() or right().", th: "บล็อกหนึ่งอันกลายเป็นโค้ดหนึ่งบรรทัด: forward(), left() หรือ right()" },
        { en: "The brackets () tell Python: do it now!", th: "วงเล็บ () บอกไพทอนว่า: ทำเลยตอนนี้!" },
        { en: "Python runs the lines from top to bottom, like reading a book.", th: "ไพทอนทำงานทีละบรรทัดจากบนลงล่าง เหมือนอ่านหนังสือ" },
        { en: "Small letters only: Forward() is not the same as forward().", th: "ใช้ตัวพิมพ์เล็กเท่านั้น: Forward() ไม่เหมือนกับ forward()" },
      ],
      example: "left()\nforward()\nright()",
    },
    task: {
      en: "Type the blocks below as Python, one command per line. End on the flag.",
      th: "พิมพ์บล็อกด้านล่างเป็นไพทอน บรรทัดละหนึ่งคำสั่ง แล้วหยุดบนธง",
    },
    starter: "# Type one command on each line.\nforward()\n",
    shownBlocks: [{ type: "forward" }, { type: "forward" }, { type: "right" }, { type: "forward" }, { type: "forward" }],
    boards: [pathBoard("g6-textmoves-01-blocks-to-text", { cols: 5, rows: 4, blockLimit: NO_LIMIT }, { x: 0, y: 1, dir: "E" }, "FFRFF", { flag: true })],
    reference: "forward()\nforward()\nright()\nforward()\nforward()",
    optimalLines: 5,
    mustUse: ["right"],
    wrongs: [
      "forward()\nforward()\nleft()\nforward()\nforward()",
      "forward()\nright()\nforward()\nforward()",
    ],
    intro: {
      en: "Welcome to Typing Town! Here we type our commands instead of tapping blocks. Copy the blocks as code.",
      th: "ยินดีต้อนรับสู่เมืองนักพิมพ์! ที่นี่เราพิมพ์คำสั่งแทนการแตะบล็อก ลองพิมพ์บล็อกเป็นโค้ดดูนะ",
    },
    win: { en: "You wrote your first text program!", th: "เธอเขียนโปรแกรมแบบตัวอักษรได้เป็นครั้งแรกแล้ว!" },
    lesson: {
      en: "Text code says the same thing as blocks: one command per line, run from top to bottom.",
      th: "โค้ดตัวอักษรสั่งได้เหมือนบล็อก: บรรทัดละหนึ่งคำสั่ง ทำงานจากบนลงล่าง",
    },
    hints: [
      { en: "There are 5 blocks, so you need 5 lines.", th: "มี 5 บล็อก จึงต้องมี 5 บรรทัด" },
      { en: "Turn Right is right(). Don't forget the brackets on every line.", th: "เลี้ยวขวาคือ right() อย่าลืมวงเล็บทุกบรรทัด" },
      { en: "forward(), forward(), right(), forward(), forward() — each on its own line.", th: "forward(), forward(), right(), forward(), forward() บรรทัดละหนึ่งคำสั่ง" },
    ],
  },
  {
    id: "g6-textmoves-02-fix-typos",
    title: { en: "Level 2: Fix the Typos", th: "ด่าน 2: แก้คำพิมพ์ผิด" },
    difficulty: 2,
    learn: {
      title: { en: "Reading error messages", th: "อ่านข้อความแจ้งข้อผิดพลาด" },
      points: [
        { en: "Python is fussy: one wrong letter and it stops.", th: "ไพทอนละเอียดมาก: ผิดตัวเดียวก็หยุดทำงาน" },
        { en: "The error tells you the line number. Look there first!", th: "ข้อความแจ้งข้อผิดพลาดบอกเลขบรรทัด ให้ดูที่บรรทัดนั้นก่อน!" },
        { en: "Common slips: a missing letter, a capital letter, or missing ().", th: "ที่พลาดบ่อย: ตัวอักษรหาย ใช้ตัวพิมพ์ใหญ่ หรือลืม ()" },
        { en: "Fix one error, press Run, and read the next message.", th: "แก้ทีละจุด กดรัน แล้วอ่านข้อความถัดไป" },
      ],
      example: "rihgt()   # wrong: letters swapped\nright()   # right!",
    },
    task: {
      en: "Bit typed too fast! Fix the 3 mistakes so the robot reaches the flag.",
      th: "บิตพิมพ์เร็วเกินไป! แก้ที่ผิด 3 จุด ให้หุ่นยนต์ไปถึงธง",
    },
    starter: "# Bit typed this too fast. Fix the 3 mistakes!\nfoward()\nforward()\nleft\nforward()\nForward()\n",
    boards: [pathBoard("g6-textmoves-02-fix-typos", { cols: 5, rows: 4, blockLimit: NO_LIMIT }, { x: 0, y: 3, dir: "E" }, "FFLFF", { flag: true })],
    reference: "forward()\nforward()\nleft()\nforward()\nforward()",
    optimalLines: 5,
    mustUse: ["left"],
    wrongs: [
      "forward()\nforward()\nright()\nforward()\nforward()",
      "forward()\nforward()\nleft()\nforward()",
    ],
    intro: {
      en: "Oh no, I typed my program too fast! Press Run, read what Python says, and fix one line at a time.",
      th: "แย่แล้ว ฉันพิมพ์โปรแกรมเร็วเกินไป! กดรัน อ่านว่าไพทอนบอกอะไร แล้วแก้ทีละบรรทัดนะ",
    },
    win: { en: "All fixed! You read the errors like a real coder.", th: "แก้ครบแล้ว! เธออ่านข้อผิดพลาดได้เหมือนนักโค้ดตัวจริง" },
    lesson: {
      en: "Error messages are clues: they tell you which line to fix and what is wrong.",
      th: "ข้อความแจ้งข้อผิดพลาดคือเบาะแส บอกว่าต้องแก้บรรทัดไหนและผิดตรงไหน",
    },
    hints: [
      { en: "Press Run first. The red line number shows where the first mistake is.", th: "กดรันก่อน เลขบรรทัดสีแดงบอกว่าที่ผิดจุดแรกอยู่ตรงไหน" },
      { en: "Look for a missing letter, a missing (), and a capital letter.", th: "มองหาตัวอักษรที่หายไป วงเล็บ () ที่หายไป และตัวพิมพ์ใหญ่" },
      { en: "foward() → forward(), left → left(), Forward() → forward().", th: "foward() → forward(), left → left(), Forward() → forward()" },
    ],
  },
  {
    id: "g6-textmoves-03-two-maps",
    title: { en: "Level 3: One Program, Two Maps", th: "ด่าน 3: โปรแกรมเดียว สองแผนที่" },
    difficulty: 3,
    learn: {
      title: { en: "Testing on more than one map", th: "ทดสอบกับหลายแผนที่" },
      points: [
        { en: "Real programs must work in many situations, not just one.", th: "โปรแกรมจริงต้องใช้ได้หลายสถานการณ์ ไม่ใช่แค่แบบเดียว" },
        { en: "Run checks your code on every map, one after another.", th: "ปุ่มรันจะตรวจโค้ดกับทุกแผนที่ทีละแผนที่" },
        { en: "Tap a map tab to look at it before you run.", th: "แตะแท็บแผนที่เพื่อดูก่อนกดรันได้" },
      ],
      example: "forward()\nleft()\nleft()\nforward()",
    },
    task: {
      en: "Type the 8 blocks as Python. The same program must win on both maps.",
      th: "พิมพ์บล็อก 8 อันเป็นไพทอน โปรแกรมเดียวกันต้องผ่านทั้งสองแผนที่",
    },
    starter: "# Type the blocks, one per line.\n",
    shownBlocks: [
      { type: "forward" },
      { type: "forward" },
      { type: "left" },
      { type: "forward" },
      { type: "forward" },
      { type: "right" },
      { type: "forward" },
      { type: "forward" },
    ],
    boards: [
      pathBoard("g6-textmoves-03-two-maps", { cols: 6, rows: 5, blockLimit: NO_LIMIT }, { x: 0, y: 4, dir: "E" }, "FFLFFRFF", { flag: true }),
      spots("g6-textmoves-03-two-maps-b", 6, 5, { x: 0, y: 4, dir: "E" }, [[2, 4], [2, 2], [4, 2]], [[3, 4], [3, 3], [1, 2], [5, 2]], [4, 2]),
    ],
    reference: "forward()\nforward()\nleft()\nforward()\nforward()\nright()\nforward()\nforward()",
    optimalLines: 8,
    mustUse: ["left", "right"],
    wrongs: [
      "forward()\nforward()\nright()\nforward()\nforward()\nleft()\nforward()\nforward()",
      "forward()\nforward()\nleft()\nforward()\nforward()\nright()\nforward()",
    ],
    intro: {
      en: "Two maps, one program! Type the blocks, then watch me test it on map 1 and map 2.",
      th: "สองแผนที่ โปรแกรมเดียว! พิมพ์บล็อกเป็นโค้ด แล้วดูฉันทดสอบกับแผนที่ 1 และแผนที่ 2",
    },
    win: { en: "It works on both maps!", th: "ใช้ได้ทั้งสองแผนที่เลย!" },
    lesson: {
      en: "Testing on several maps shows that a program really works.",
      th: "การทดสอบกับหลายแผนที่ช่วยยืนยันว่าโปรแกรมใช้ได้จริง",
    },
    hints: [
      { en: "8 blocks means 8 lines. Go block by block from the top.", th: "8 บล็อกคือ 8 บรรทัด ไล่ทีละบล็อกจากบนลงล่าง" },
      { en: "Turn Left is left() and Turn Right is right().", th: "เลี้ยวซ้ายคือ left() และเลี้ยวขวาคือ right()" },
      { en: "forward() ×2, left(), forward() ×2, right(), forward() ×2.", th: "forward() 2 บรรทัด, left(), forward() 2 บรรทัด, right(), forward() 2 บรรทัด" },
    ],
  },
  {
    id: "g6-textmoves-04-fix-and-test",
    title: { en: "Level 4: Fix It, Then Test It", th: "ด่าน 4: แก้แล้วทดสอบ" },
    difficulty: 4,
    learn: {
      title: { en: "Two kinds of bugs", th: "บั๊กสองแบบ" },
      points: [
        { en: "A typing bug stops Python before the robot moves. The error message finds it.", th: "บั๊กจากการพิมพ์ทำให้ไพทอนหยุดก่อนหุ่นยนต์จะขยับ ข้อความแจ้งข้อผิดพลาดช่วยหาได้" },
        { en: "A logic bug runs fine but goes the wrong way. Watch the robot to find it.", th: "บั๊กทางตรรกะรันได้ แต่ไปผิดทาง ต้องดูหุ่นยนต์เดินเพื่อหามัน" },
        { en: "The yellow line shows which command is running right now.", th: "บรรทัดสีเหลืองบอกว่าคำสั่งไหนกำลังทำงานอยู่" },
      ],
      example: "forward()\nright()    # oops! the map needs left() here\nforward()",
    },
    task: {
      en: "This program has 2 typing bugs and 1 logic bug. Fix all 3 so it wins on both maps.",
      th: "โปรแกรมนี้มีบั๊กจากการพิมพ์ 2 จุด และบั๊กทางตรรกะ 1 จุด แก้ทั้ง 3 จุดให้ผ่านทั้งสองแผนที่",
    },
    starter:
      "# 2 typing bugs + 1 logic bug. Find them all!\nforward()\nforward()\nright()\nforward\nforward()\nright()\nforward()\nforwrd()\nright()\nforward()\n",
    boards: [
      pathBoard("g6-textmoves-04-fix-and-test", { cols: 6, rows: 5, blockLimit: NO_LIMIT }, { x: 0, y: 0, dir: "E" }, "FFRFFLFFRF", { flag: true }),
      spots("g6-textmoves-04-fix-and-test-b", 6, 5, { x: 0, y: 0, dir: "E" }, [[2, 1], [3, 2], [4, 3]], [[1, 2], [3, 1], [5, 3], [3, 4]], [4, 3]),
    ],
    reference: "forward()\nforward()\nright()\nforward()\nforward()\nleft()\nforward()\nforward()\nright()\nforward()",
    optimalLines: 10,
    mustUse: ["left", "right"],
    wrongs: [
      "forward()\nforward()\nright()\nforward()\nforward()\nright()\nforward()\nforward()\nright()\nforward()",
      "forward()\nforward()\nright()\nforward()\nforward()\nleft()\nforward()\nforward()\nright()",
    ],
    intro: {
      en: "This program has bugs! Fix the typing bugs first, then run it and watch where I go wrong.",
      th: "โปรแกรมนี้มีบั๊ก! แก้บั๊กจากการพิมพ์ก่อน แล้วรันดูว่าฉันเดินผิดตรงไหน",
    },
    win: { en: "Bug-free on both maps!", th: "ไม่มีบั๊กแล้ว ผ่านทั้งสองแผนที่!" },
    lesson: {
      en: "Fix typing bugs by reading the error. Fix logic bugs by watching the program run.",
      th: "แก้บั๊กการพิมพ์ด้วยการอ่านข้อความแจ้งข้อผิดพลาด แก้บั๊กตรรกะด้วยการดูโปรแกรมทำงาน",
    },
    hints: [
      { en: "Run it. Python points to the first typing bug.", th: "กดรันดู ไพทอนจะชี้ไปที่บั๊กจากการพิมพ์จุดแรก" },
      { en: "When it runs, watch the yellow line: where does the robot turn the wrong way?", th: "พอรันได้แล้ว ดูบรรทัดสีเหลือง: หุ่นยนต์เลี้ยวผิดทางตรงไหน?" },
      { en: "Line 5 needs (), line 9 is forward(), and the right() on line 7 should be left().", th: "บรรทัด 5 ต้องมี () บรรทัด 9 คือ forward() และ right() ในบรรทัด 7 ต้องเป็น left()" },
    ],
  },
  {
    id: "g6-textmoves-05-town-tour",
    title: { en: "Boss: Town Tour", th: "บอส: ทัวร์รอบเมือง" },
    difficulty: 5,
    boss: true,
    learn: {
      title: { en: "Plan before you type", th: "วางแผนก่อนพิมพ์" },
      points: [
        { en: "Look at both maps first. Which cells have coins on map 1? On map 2?", th: "ดูทั้งสองแผนที่ก่อน แผนที่ 1 มีเหรียญช่องไหน แผนที่ 2 ล่ะ?" },
        { en: "Your route must pass every coin on both maps and miss every rock.", th: "เส้นทางต้องผ่านเหรียญทุกเหรียญของทั้งสองแผนที่ และไม่ชนหินเลย" },
        { en: "Trace the route with your finger, then write one line per move.", th: "ใช้นิ้วลากตามเส้นทางก่อน แล้วค่อยเขียนบรรทัดละหนึ่งการเคลื่อนที่" },
        { en: "Comments start with #. Python skips them, so use them for notes.", th: "คอมเมนต์ขึ้นต้นด้วย # ไพทอนจะข้ามไป ใช้จดโน้ตได้" },
      ],
      example: "# go up to the tree\nleft()\nforward()",
    },
    task: {
      en: "Write ONE route that collects the coins of both maps and stops on the flag.",
      th: "เขียนเส้นทางเดียวที่เก็บเหรียญของทั้งสองแผนที่ แล้วหยุดบนธง",
    },
    starter: "# Plan a route that collects the coins on BOTH maps.\n# Then stop on the flag.\n",
    boards: [
      spots("g6-textmoves-05-town-tour", 5, 3, { x: 0, y: 2, dir: "E" }, [[1, 2], [3, 0]], [[2, 2], [3, 1]], [4, 0]),
      spots("g6-textmoves-05-town-tour-b", 5, 3, { x: 0, y: 2, dir: "E" }, [[0, 1], [2, 0]], [[2, 1], [4, 2]], [4, 0]),
    ],
    reference:
      "forward()\nleft()\nforward()\nleft()\nforward()\nright()\nforward()\nright()\nforward()\nforward()\nforward()\nforward()",
    optimalLines: 12,
    mustUse: ["left", "right"],
    wrongs: [
      // The shortest route for map 1 only.
      "forward()\nleft()\nforward()\nforward()\nright()\nforward()\nforward()\nforward()",
      // The shortest route for map 2 only.
      "left()\nforward()\nforward()\nright()\nforward()\nforward()\nforward()\nforward()",
      // One step short of the flag.
      "forward()\nleft()\nforward()\nleft()\nforward()\nright()\nforward()\nright()\nforward()\nforward()\nforward()",
    ],
    intro: {
      en: "Boss time! Map 1 and map 2 have coins in different places. Find one route that grabs them all.",
      th: "ถึงด่านบอสแล้ว! แผนที่ 1 กับแผนที่ 2 มีเหรียญอยู่คนละที่ หาเส้นทางเดียวที่เก็บได้ครบทุกเหรียญ",
    },
    win: { en: "What a tour! One program, every coin, both maps.", th: "ทัวร์สุดยอด! โปรแกรมเดียว เก็บครบทุกเหรียญทั้งสองแผนที่" },
    lesson: {
      en: "Plan the whole route first, then turn the plan into code, one line per step.",
      th: "วางแผนเส้นทางทั้งหมดก่อน แล้วค่อยเปลี่ยนแผนเป็นโค้ด บรรทัดละหนึ่งขั้น",
    },
    hints: [
      { en: "Map 1 has a coin just ahead of you. Map 2 has a coin just above you.", th: "แผนที่ 1 มีเหรียญอยู่ข้างหน้า แผนที่ 2 มีเหรียญอยู่ข้างบน" },
      { en: "Step forward, go up one, then go LEFT one to reach map 2's coin. Then up and along the top.", th: "เดินหน้า ขึ้นไป 1 ช่อง แล้วไปทางซ้าย 1 ช่องเพื่อเก็บเหรียญของแผนที่ 2 จากนั้นขึ้นบนแล้วเดินไปตามแถวบนสุด" },
      {
        en: "forward(), left(), forward(), left(), forward(), right(), forward(), right(), then forward() 4 times.",
        th: "forward(), left(), forward(), left(), forward(), right(), forward(), right() แล้ว forward() อีก 4 ครั้ง",
      },
    ],
  },
];
