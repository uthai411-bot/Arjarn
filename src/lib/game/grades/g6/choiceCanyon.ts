// Grade 6 · Choice Canyon: typed decisions (สสวท. ป.6 การเขียนโปรแกรมแบบมีเงื่อนไข,
// CSTA 1B-AP-10/1B-AP-11). if, if/else, elif, and / or / not, and a function with an input.
// Every level has 2–3 maps with the flowers in different places, so only a program that
// really checks the flowers wins on all of them.
import type { TextRobotLevelData } from "../../textRobot";
import { cells, pathBoard } from "../g5/boards.ts";

const NO_LIMIT = 99;
const size = (cols: number, rows: number) => ({ cols, rows, blockLimit: NO_LIMIT });

export const CHOICE_CANYON: TextRobotLevelData[] = [
  {
    id: "g6-textif-01-red-means-left",
    title: { en: "Level 1: Red Means Left", th: "ด่าน 1: ดอกแดงคือเลี้ยวซ้าย" },
    difficulty: 1,
    learn: {
      title: { en: "if: do it only when it's true", th: "if: ทำเฉพาะเมื่อเป็นจริง" },
      points: [
        { en: "if on_red(): runs the lines under it only when the robot is on a red flower.", th: "if on_red(): ทำบรรทัดข้างใต้เฉพาะตอนที่หุ่นยนต์อยู่บนดอกไม้สีแดง" },
        { en: "Like for and while, the if line ends with : and its lines are pushed in 4 spaces.", th: "เหมือน for และ while บรรทัด if ต้องจบด้วย : และบรรทัดข้างใต้ย่อหน้า 4 ช่อง" },
        { en: "Questions the robot can ask: on_red(), on_blue(), on_flag(), wall_ahead().", th: "คำถามที่หุ่นยนต์ถามได้: on_red(), on_blue(), on_flag(), wall_ahead()" },
      ],
      example: "if wall_ahead():\n    right()",
    },
    task: {
      en: "Walk to the flag. Turn left only when you are on a red flower. It must work on both maps.",
      th: "เดินไปที่ธง เลี้ยวซ้ายเฉพาะตอนที่อยู่บนดอกไม้สีแดง ต้องใช้ได้ทั้งสองแผนที่",
    },
    starter: "while not on_flag():\n    forward()\n    # Ask: am I on a red flower?\n",
    boards: [
      pathBoard("g6-textif-01-red-means-left", size(6, 5), { x: 0, y: 4, dir: "E" }, "FFFLFFF", {
        flag: true,
        turnPads: { 0: "red" },
      }),
      pathBoard("g6-textif-01-red-means-left-b", size(6, 5), { x: 0, y: 4, dir: "E" }, "FLFFFF", {
        flag: true,
        turnPads: { 0: "red" },
      }),
    ],
    reference: "while not on_flag():\n    forward()\n    if on_red():\n        left()",
    optimalLines: 4,
    mustUse: ["while", "if"],
    wrongs: [
      "for i in range(3):\n    forward()\nleft()\nfor i in range(3):\n    forward()",
      "while not on_flag():\n    forward()\n    if on_blue():\n        left()",
      "while not on_flag():\n    forward()\n    if on_red():\n        right()",
    ],
    intro: {
      en: "Welcome to Choice Canyon! The red flower is in a different place on each map. Ask before you turn!",
      th: "ยินดีต้อนรับสู่หุบเขาทางเลือก! ดอกไม้สีแดงอยู่คนละที่ในแต่ละแผนที่ ถามก่อนเลี้ยวนะ!",
    },
    win: { en: "My code made a choice by itself!", th: "โค้ดของฉันตัดสินใจเองได้แล้ว!" },
    lesson: {
      en: "if lets a program decide: the indented lines run only when the question is True.",
      th: "if ทำให้โปรแกรมตัดสินใจได้: บรรทัดที่ย่อหน้าไว้จะทำงานเฉพาะเมื่อคำถามเป็น True",
    },
    hints: [
      { en: "After each step, ask the question: am I on red?", th: "หลังเดินแต่ละก้าว ให้ถามว่า: ฉันอยู่บนดอกแดงไหม?" },
      { en: "Put if on_red(): inside the while loop, lined up with forward().", th: "ใส่ if on_red(): ไว้ในลูป while ให้ตรงกับ forward()" },
      {
        en: "while not on_flag():\n    forward()\n    if on_red():\n        …turn which way?",
        th: "while not on_flag():\n    forward()\n    if on_red():\n        …เลี้ยวทางไหนนะ?",
      },
    ],
  },
  {
    id: "g6-textif-02-zigzag",
    title: { en: "Level 2: Zigzag (if / else)", th: "ด่าน 2: ซิกแซก (if / else)" },
    difficulty: 2,
    learn: {
      title: { en: "else: the other way", th: "else: อีกทางหนึ่ง" },
      points: [
        { en: "else: runs when the if question is False.", th: "else: ทำงานเมื่อคำถามของ if เป็น False" },
        { en: "So exactly one of the two parts runs, never both.", th: "จึงมีแค่ส่วนเดียวที่ทำงาน ไม่มีทางทำทั้งสองส่วน" },
        { en: "else lines up with its if, and has no question of its own.", th: "else ต้องตรงกับ if ของมัน และไม่มีคำถามของตัวเอง" },
      ],
      example: "if wall_ahead():\n    left()\nelse:\n    forward()",
    },
    task: {
      en: "After every step, turn: left on a red flower, otherwise right.",
      th: "หลังเดินทุกก้าวให้เลี้ยว: ถ้าอยู่บนดอกแดงเลี้ยวซ้าย ถ้าไม่ใช่เลี้ยวขวา",
    },
    starter: "# Red flower: turn left. No flower: turn right.\nwhile not on_flag():\n    forward()\n",
    boards: [
      pathBoard("g6-textif-02-zigzag", size(6, 6), { x: 0, y: 5, dir: "E" }, "FLFRFLFRFLF", {
        flag: true,
        turnPads: { 0: "red", 2: "red", 4: "red" },
      }),
      pathBoard("g6-textif-02-zigzag-b", size(6, 6), { x: 0, y: 0, dir: "E" }, "FRFLFRFLFRF", {
        flag: true,
        turnPads: { 1: "red", 3: "red" },
      }),
    ],
    reference: "while not on_flag():\n    forward()\n    if on_red():\n        left()\n    else:\n        right()",
    optimalLines: 6,
    mustUse: ["if", "else"],
    wrongs: [
      "while not on_flag():\n    forward()\n    if on_red():\n        left()\n    right()",
      "while not on_flag():\n    forward()\n    if on_red():\n        right()\n    else:\n        left()",
      "for i in range(3):\n    forward()\n    left()\n    forward()\n    right()",
    ],
    intro: {
      en: "A zigzag path! After every step I turn, but which way? The flowers tell me.",
      th: "ทางซิกแซก! เดินทุกก้าวแล้วต้องเลี้ยว แต่เลี้ยวทางไหนล่ะ? ดอกไม้จะบอกฉันเอง",
    },
    win: { en: "Left, right, left, right... perfect zigzag!", th: "ซ้าย ขวา ซ้าย ขวา... ซิกแซกเป๊ะ!" },
    lesson: {
      en: "if / else picks one of two paths: the if part when True, the else part when False.",
      th: "if / else เลือกหนึ่งในสองทาง: ส่วน if เมื่อเป็น True ส่วน else เมื่อเป็น False",
    },
    hints: [
      { en: "Every step ends with a turn. Only the direction changes.", th: "ทุกก้าวจบด้วยการเลี้ยว ต่างกันแค่ทิศทาง" },
      { en: "Ask if on_red(): and use else: for the other turn.", th: "ถาม if on_red(): แล้วใช้ else: สำหรับการเลี้ยวอีกทาง" },
      {
        en: "while not on_flag():\n    forward()\n    if on_red():\n        left()\n    else:\n        …",
        th: "while not on_flag():\n    forward()\n    if on_red():\n        left()\n    else:\n        …",
      },
    ],
  },
  {
    id: "g6-textif-03-two-colours",
    title: { en: "Level 3: Two Colours (elif)", th: "ด่าน 3: ดอกไม้สองสี (elif)" },
    difficulty: 3,
    learn: {
      title: { en: "elif: else + if", th: "elif: else + if" },
      points: [
        { en: "elif asks another question when the one before it was False.", th: "elif ถามคำถามใหม่เมื่อคำถามก่อนหน้าเป็น False" },
        { en: "Python checks from the top and runs only the first part that is True.", th: "ไพทอนตรวจจากบนลงล่าง และทำแค่ส่วนแรกที่เป็น True" },
        { en: "If no question is True, nothing in the if block runs (unless there is an else).", th: "ถ้าไม่มีคำถามไหนเป็น True ก็ไม่มีอะไรในบล็อก if ทำงาน (ยกเว้นมี else)" },
      ],
      example: "if on_flag():\n    pass\nelif wall_ahead():\n    left()",
    },
    task: {
      en: "On a red flower turn left; on a blue flower turn right. Then always step forward.",
      th: "บนดอกแดงเลี้ยวซ้าย บนดอกฟ้าเลี้ยวขวา แล้วเดินหน้าหนึ่งก้าวทุกครั้ง",
    },
    starter: "# Red: turn left. Blue: turn right. Then step forward.\nwhile not on_flag():\n    forward()\n",
    boards: [
      pathBoard("g6-textif-03-two-colours", size(7, 5), { x: 0, y: 4, dir: "E" }, "FFLFFRFFRF", {
        flag: true,
        turnPads: { 0: "red", 1: "blue", 2: "blue" },
      }),
      pathBoard("g6-textif-03-two-colours-b", size(7, 5), { x: 0, y: 0, dir: "E" }, "FFFRFFLFFF", {
        flag: true,
        turnPads: { 0: "blue", 1: "red" },
      }),
    ],
    reference: "while not on_flag():\n    if on_red():\n        left()\n    elif on_blue():\n        right()\n    forward()",
    optimalLines: 6,
    mustUse: ["elif"],
    wrongs: [
      "while not on_flag():\n    if on_red():\n        left()\n    elif on_blue():\n        right()\n    else:\n        forward()",
      "while not on_flag():\n    if on_red():\n        right()\n    elif on_blue():\n        left()\n    forward()",
      "for i in range(2):\n    forward()\nleft()\nfor i in range(2):\n    forward()\nright()\nfor i in range(2):\n    forward()\nright()\nforward()",
    ],
    intro: {
      en: "Now there are red AND blue flowers. Red means left, blue means right. One if is not enough!",
      th: "ตอนนี้มีทั้งดอกแดงและดอกฟ้า แดงคือซ้าย ฟ้าคือขวา if อันเดียวไม่พอแล้ว!",
    },
    win: { en: "if, elif... I can tell my colours!", th: "if, elif... ฉันแยกสีได้แล้ว!" },
    lesson: {
      en: "if / elif checks questions in order and runs the first one that is True.",
      th: "if / elif ตรวจคำถามตามลำดับ แล้วทำส่วนแรกที่เป็น True",
    },
    hints: [
      { en: "Turn first (if there is a flower), then step forward every time.", th: "เลี้ยวก่อน (ถ้ามีดอกไม้) แล้วเดินหน้าทุกครั้ง" },
      { en: "if on_red(): left() … elif on_blue(): right() … and forward() lined up with if.", th: "if on_red(): left() … elif on_blue(): right() … และ forward() ย่อหน้าตรงกับ if" },
      {
        en: "while not on_flag():\n    if on_red():\n        left()\n    elif on_blue():\n        …\n    forward()",
        th: "while not on_flag():\n    if on_red():\n        left()\n    elif on_blue():\n        …\n    forward()",
      },
    ],
  },
  {
    id: "g6-textif-04-signposts",
    title: { en: "Level 4: Flower Signposts (and / or)", th: "ด่าน 4: ป้ายดอกไม้ (and / or)" },
    difficulty: 4,
    learn: {
      title: { en: "and, or, not", th: "and, or, not" },
      points: [
        { en: "a and b is True only when both are True.", th: "a and b เป็น True เมื่อทั้งสองเป็น True เท่านั้น" },
        { en: "a or b is True when at least one is True.", th: "a or b เป็น True เมื่ออย่างน้อยหนึ่งอันเป็น True" },
        { en: "Python does not first, then and, then or. not a and b means (not a) and b.", th: "ไพทอนทำ not ก่อน แล้ว and แล้วจึง or: not a and b หมายถึง (not a) and b" },
        { en: "Use brackets when you want a different order: not (a and b).", th: "ใช้วงเล็บเมื่ออยากได้ลำดับอื่น: not (a and b)" },
      ],
      example: "if on_flag() or wall_ahead():\n    left()\nif on_red() and not on_flag():\n    right()",
    },
    task: {
      en: "At a rock: a red flower means left, no red means right. A blue flower means right. Red flowers in the open mean nothing!",
      th: "ตรงหิน: มีดอกแดงให้เลี้ยวซ้าย ไม่มีดอกแดงให้เลี้ยวขวา ดอกฟ้าคือเลี้ยวขวา ส่วนดอกแดงที่ไม่มีหินข้างหน้าไม่ต้องสนใจ!",
    },
    starter:
      "# Rock + red flower: turn left.\n# Rock (no red) or blue flower: turn right.\n# Red flower with no rock: keep going!\nwhile not on_flag():\n    forward()\n",
    boards: [
      pathBoard("g6-textif-04-signposts", size(7, 6), { x: 0, y: 5, dir: "E" }, "FFFLFFRFFRF", {
        flag: true,
        turnPads: { 0: "red", 1: "blue" },
        pads: [{ x: 1, y: 5, color: "red" }],
        walls: cells([4, 5], [6, 3]),
      }),
      pathBoard("g6-textif-04-signposts-b", size(7, 6), { x: 0, y: 0, dir: "E" }, "FFRFFFLFRFF", {
        flag: true,
        turnPads: { 1: "red", 2: "blue" },
        pads: [{ x: 2, y: 1, color: "red" }],
        walls: cells([3, 0], [2, 4]),
      }),
    ],
    reference:
      "while not on_flag():\n    if on_red() and wall_ahead():\n        left()\n    elif on_blue() or wall_ahead():\n        right()\n    forward()",
    optimalLines: 6,
    mustUse: ["and", "or", "not"],
    wrongs: [
      "while not on_flag():\n    if on_red() or wall_ahead():\n        left()\n    elif on_blue():\n        right()\n    forward()",
      "while not on_flag():\n    if on_red():\n        left()\n    elif on_blue() or wall_ahead():\n        right()\n    forward()",
      "while not on_flag():\n    if on_red() and wall_ahead():\n        left()\n    elif on_blue():\n        right()\n    forward()",
    ],
    intro: {
      en: "The flowers are signposts, but some red ones are tricks! Only a red flower at a rock means turn left.",
      th: "ดอกไม้เป็นป้ายบอกทาง แต่ดอกแดงบางดอกเป็นตัวหลอก! ดอกแดงที่อยู่ตรงหินเท่านั้นที่แปลว่าเลี้ยวซ้าย",
    },
    win: { en: "Not fooled by a single flower!", th: "ไม่โดนดอกไม้หลอกเลยสักดอก!" },
    lesson: {
      en: "and needs both parts True; or needs just one. Together they make precise rules.",
      th: "and ต้องเป็น True ทั้งสองส่วน or ขอแค่ส่วนเดียว ใช้ร่วมกันจะได้กฎที่แม่นยำ",
    },
    hints: [
      { en: "Turning left needs two things at once: a red flower AND a rock ahead.", th: "การเลี้ยวซ้ายต้องมีสองอย่างพร้อมกัน: ดอกแดง และ หินข้างหน้า" },
      { en: "Turning right happens on blue OR at a rock. Check the left rule first, then elif.", th: "การเลี้ยวขวาเกิดเมื่อเจอดอกฟ้า หรือ เจอหิน ตรวจกฎเลี้ยวซ้ายก่อน แล้วค่อย elif" },
      {
        en: "while not on_flag():\n    if on_red() and wall_ahead():\n        left()\n    elif … or …:\n        right()\n    forward()",
        th: "while not on_flag():\n    if on_red() and wall_ahead():\n        left()\n    elif … or …:\n        right()\n    forward()",
      },
    ],
  },
  {
    id: "g6-textif-05-canyon-run",
    title: { en: "Boss: Canyon Run", th: "บอส: วิ่งฝ่าหุบเขา" },
    difficulty: 5,
    boss: true,
    learn: {
      title: { en: "Functions with an input", th: "ฟังก์ชันที่รับค่า" },
      points: [
        { en: "def hop(n): makes your own command. n is its input: a number you give it.", th: "def hop(n): สร้างคำสั่งของเราเอง n คือค่าที่รับเข้ามา เป็นตัวเลขที่เราส่งให้" },
        { en: "hop(3) runs the function with n = 3; hop(5) runs it again with n = 5.", th: "hop(3) เรียกฟังก์ชันโดยให้ n = 3 และ hop(5) เรียกอีกครั้งโดยให้ n = 5" },
        { en: "Inside, range(n) repeats n times, whatever n is.", th: "ข้างในฟังก์ชัน range(n) จะทำซ้ำ n ครั้ง ไม่ว่า n จะเป็นเท่าไร" },
        { en: "Write the def first. Python must read it before you use it.", th: "เขียน def ไว้ก่อน ไพทอนต้องอ่านเจอก่อนที่เราจะเรียกใช้" },
      ],
      example: "def spin(n):\n    for i in range(n):\n        left()\n\nspin(2)\nspin(4)",
    },
    task: {
      en: "Make leg(n): walk n steps, then turn by the flower (red left, blue right). The legs are 3, 2, 4 and 2 steps.",
      th: "สร้าง leg(n): เดิน n ก้าว แล้วเลี้ยวตามดอกไม้ (แดงซ้าย ฟ้าขวา) ช่วงทางยาว 3, 2, 4 และ 2 ก้าว",
    },
    starter: "# Make leg(n): walk n steps, then turn by the flower.\ndef leg(n):\n    pass\n\nleg(3)\n",
    boards: [
      pathBoard("g6-textif-05-canyon-run", size(8, 7), { x: 0, y: 6, dir: "E" }, "FFFLFFRFFFFRFF", {
        flag: true,
        turnPads: { 0: "red", 1: "blue", 2: "blue" },
      }),
      pathBoard("g6-textif-05-canyon-run-b", size(8, 7), { x: 4, y: 6, dir: "E" }, "FFFLFFLFFFFRFF", {
        flag: true,
        turnPads: { 0: "red", 1: "red", 2: "blue" },
      }),
      pathBoard("g6-textif-05-canyon-run-c", size(8, 7), { x: 0, y: 0, dir: "E" }, "FFFRFFLFFFFRFF", {
        flag: true,
        turnPads: { 0: "blue", 1: "red", 2: "blue" },
      }),
    ],
    reference:
      "def leg(n):\n    for i in range(n):\n        forward()\n    if on_red():\n        left()\n    elif on_blue():\n        right()\n\nleg(3)\nleg(2)\nleg(4)\nleg(2)",
    optimalLines: 11,
    mustUse: ["def", "param", "elif"],
    wrongs: [
      "def leg(n):\n    for i in range(n):\n        forward()\n\nleg(3)\nleft()\nleg(2)\nright()\nleg(4)\nright()\nleg(2)",
      "def leg(n):\n    for i in range(n):\n        forward()\n    if on_red():\n        left()\n    elif on_blue():\n        right()\n\nleg(3)\nleg(2)\nleg(4)\nleg(1)",
      "def leg(n):\n    for i in range(3):\n        forward()\n    if on_red():\n        left()\n    elif on_blue():\n        right()\n\nleg(3)\nleg(2)\nleg(4)\nleg(2)",
      "leg(3)\nleg(2)\nleg(4)\nleg(2)\ndef leg(n):\n    for i in range(n):\n        forward()",
    ],
    intro: {
      en: "The Canyon Run! Three maps, the same leg lengths, but the flowers change. Build one command, leg(n), and use it four times.",
      th: "วิ่งฝ่าหุบเขา! สามแผนที่ ช่วงทางยาวเท่ากัน แต่ดอกไม้เปลี่ยนที่ สร้างคำสั่ง leg(n) หนึ่งอัน แล้วใช้มันสี่ครั้ง",
    },
    win: { en: "One function, three canyons. You're ready for Python!", th: "ฟังก์ชันเดียว ผ่านสามหุบเขา เธอพร้อมสำหรับไพทอนแล้ว!" },
    lesson: {
      en: "A function with an input is a reusable recipe: the input changes what it does each time.",
      th: "ฟังก์ชันที่รับค่าเหมือนสูตรที่ใช้ซ้ำได้ ค่าที่ส่งเข้าไปทำให้แต่ละครั้งทำงานต่างกัน",
    },
    hints: [
      { en: "Inside leg(n): first walk n steps, then check the flower.", th: "ใน leg(n): เดิน n ก้าวก่อน แล้วค่อยดูดอกไม้" },
      { en: "Walk with for i in range(n):, turn with if on_red(): … elif on_blue(): …", th: "เดินด้วย for i in range(n): และเลี้ยวด้วย if on_red(): … elif on_blue(): …" },
      {
        en: "def leg(n):\n    for i in range(n):\n        forward()\n    if on_red():\n        left()\n    elif on_blue():\n        right()\nthen call leg(3), leg(2), leg(4), leg(2)",
        th: "def leg(n):\n    for i in range(n):\n        forward()\n    if on_red():\n        left()\n    elif on_blue():\n        right()\nแล้วเรียก leg(3), leg(2), leg(4), leg(2)",
      },
    ],
  },
];
