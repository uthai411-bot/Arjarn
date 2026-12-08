// Grade 6 · Loop Lagoon: typed loops (สสวท. ป.6 การวนซ้ำในภาษาข้อความ, CSTA 1B-AP-10).
// for i in range(n), a loop inside a loop, while not wall_ahead(), while not on_flag().
// The while levels have maps of different sizes, so a program hard-coded for one map fails.
import type { TextRobotLevelData } from "../../textRobot";
import { cells, pathBoard } from "../g5/boards.ts";

const NO_LIMIT = 99;
const size = (cols: number, rows: number) => ({ cols, rows, blockLimit: NO_LIMIT });

export const LOOP_LAGOON: TextRobotLevelData[] = [
  {
    id: "g6-textloops-01-for-loop",
    title: { en: "Level 1: The for Loop", th: "ด่าน 1: ลูป for" },
    difficulty: 1,
    wallStyle: "water",
    learn: {
      title: { en: "for i in range(n):", th: "for i in range(n):" },
      points: [
        { en: "for i in range(3): repeats the lines under it 3 times.", th: "for i in range(3): ทำบรรทัดข้างใต้ซ้ำ 3 ครั้ง" },
        { en: "The line ends with a colon :", th: "บรรทัดนี้ต้องจบด้วยโคลอน :" },
        { en: "The lines to repeat are pushed in by 4 spaces (press Tab).", th: "บรรทัดที่จะทำซ้ำต้องย่อหน้าเข้าไป 4 ช่อง (กด Tab)" },
        { en: "i is the loop's counter. You can call it anything, even _.", th: "i คือตัวนับของลูป จะตั้งชื่ออะไรก็ได้ แม้แต่ _" },
      ],
      example: "for i in range(2):\n    right()",
    },
    task: {
      en: "Walk 6 steps to the flag using a for loop (only 2 lines!).",
      th: "เดิน 6 ก้าวไปที่ธงด้วยลูป for (แค่ 2 บรรทัด!)",
    },
    starter: "# Change the number so the robot reaches the flag.\nfor i in range(1):\n    forward()\n",
    boards: [pathBoard("g6-textloops-01-for-loop", size(7, 3), { x: 0, y: 1, dir: "E" }, "FFFFFF", { flag: true })],
    reference: "for i in range(6):\n    forward()",
    optimalLines: 2,
    mustUse: ["for"],
    wrongs: [
      "for i in range(5):\n    forward()",
      "for i in range(7):\n    forward()",
      "forward()\nforward()\nforward()\nforward()\nforward()\nforward()",
    ],
    intro: {
      en: "Welcome to Loop Lagoon! Typing forward() six times is boring. A for loop can do it for us.",
      th: "ยินดีต้อนรับสู่ลากูนลูป! พิมพ์ forward() หกครั้งน่าเบื่อจัง ลูป for ช่วยทำแทนเราได้",
    },
    win: { en: "Two lines did the work of six!", th: "สองบรรทัดทำงานแทนหกบรรทัดได้!" },
    lesson: {
      en: "for i in range(n): repeats the indented lines n times.",
      th: "for i in range(n): ทำบรรทัดที่ย่อหน้าไว้ซ้ำ n ครั้ง",
    },
    hints: [
      { en: "Count the steps from the robot to the flag.", th: "นับก้าวจากหุ่นยนต์ไปถึงธง" },
      { en: "The number in range() is how many times the loop repeats.", th: "ตัวเลขใน range() คือจำนวนครั้งที่ลูปทำซ้ำ" },
      { en: "for i in range(6):\n    forward()", th: "for i in range(6):\n    forward()" },
    ],
  },
  {
    id: "g6-textloops-02-stairs",
    title: { en: "Level 2: Loop the Stairs", th: "ด่าน 2: บันไดวนลูป" },
    difficulty: 2,
    wallStyle: "water",
    learn: {
      title: { en: "Loop a whole pattern", th: "วนซ้ำทั้งรูปแบบ" },
      points: [
        { en: "A loop can repeat many lines, not just one.", th: "ลูปทำซ้ำได้หลายบรรทัด ไม่ใช่แค่บรรทัดเดียว" },
        { en: "Every line inside the loop has the same 4 spaces in front.", th: "ทุกบรรทัดในลูปต้องมีช่องว่าง 4 ช่องข้างหน้าเท่ากัน" },
        { en: "A line with no spaces runs after the loop has finished.", th: "บรรทัดที่ไม่มีช่องว่างข้างหน้าจะทำงานหลังลูปจบแล้ว" },
      ],
      example: "for i in range(2):\n    forward()\n    right()\nleft()   # runs once, after the loop",
    },
    task: {
      en: "Find the move pattern that repeats, and put it inside a for loop.",
      th: "หารูปแบบการเดินที่ซ้ำกัน แล้วใส่ไว้ในลูป for",
    },
    starter: "# Find the pattern that repeats.\n",
    boards: [pathBoard("g6-textloops-02-stairs", size(6, 5), { x: 0, y: 4, dir: "E" }, "FLFR".repeat(4), { flag: true })],
    reference: "for step in range(4):\n    forward()\n    left()\n    forward()\n    right()",
    optimalLines: 5,
    mustUse: ["for"],
    wrongs: [
      "for step in range(3):\n    forward()\n    left()\n    forward()\n    right()",
      "for step in range(4):\n    forward()\n    right()\n    forward()\n    left()",
      "for step in range(4):\n    forward()\n    left()\nforward()\nright()",
    ],
    intro: {
      en: "Stairs! Each step is the same four moves. Can you spot them and loop them?",
      th: "บันได! แต่ละขั้นใช้ท่าเดิน 4 ท่าเหมือนกัน หาให้เจอแล้วใส่ในลูปได้ไหม?",
    },
    win: { en: "Up the stairs with one loop!", th: "ขึ้นบันไดได้ด้วยลูปเดียว!" },
    lesson: {
      en: "Find the pattern, write it once, and let the loop repeat it.",
      th: "หารูปแบบ เขียนครั้งเดียว แล้วให้ลูปทำซ้ำให้",
    },
    hints: [
      { en: "One step of the stairs: forward, turn, forward, turn.", th: "บันไดหนึ่งขั้น: เดินหน้า เลี้ยว เดินหน้า เลี้ยว" },
      { en: "There are 4 steps. Put all 4 moves of one step inside the loop.", th: "มีบันได 4 ขั้น ใส่ท่าเดินทั้ง 4 ท่าของหนึ่งขั้นไว้ในลูป" },
      {
        en: "for step in range(4):\n    forward()\n    left()\n    … then forward() and right()",
        th: "for step in range(4):\n    forward()\n    left()\n    … แล้วต่อด้วย forward() และ right()",
      },
    ],
  },
  {
    id: "g6-textloops-03-nested",
    title: { en: "Level 3: A Loop Inside a Loop", th: "ด่าน 3: ลูปซ้อนลูป" },
    difficulty: 3,
    wallStyle: "water",
    learn: {
      title: { en: "Nested loops", th: "ลูปซ้อน" },
      points: [
        { en: "A loop can go inside another loop. The inner one runs fully, every time.", th: "ลูปใส่ไว้ในลูปอีกอันได้ ลูปข้างในจะทำจนครบทุกรอบของลูปข้างนอก" },
        { en: "The inner loop's lines get 8 spaces: 4 for each loop.", th: "บรรทัดในลูปข้างในต้องย่อหน้า 8 ช่อง: ลูปละ 4 ช่อง" },
        { en: "Give each loop its own counter name, like side and step.", th: "ตั้งชื่อตัวนับของแต่ละลูปให้ต่างกัน เช่น side และ step" },
      ],
      example: "for row in range(2):\n    for clap in range(3):\n        left()\n    right()",
    },
    task: {
      en: "Walk around the pond: 3 sides of 3 steps. Use a loop inside a loop.",
      th: "เดินรอบสระน้ำ: 3 ด้าน ด้านละ 3 ก้าว ใช้ลูปซ้อนลูป",
    },
    starter: "for side in range(3):\n    pass  # walk one side, then turn\n",
    boards: [
      pathBoard("g6-textloops-03-nested", size(5, 5), { x: 0, y: 0, dir: "E" }, "FFFR".repeat(3), {
        flag: true,
        walls: cells([1, 1], [2, 1], [1, 2], [2, 2]),
      }),
    ],
    reference: "for side in range(3):\n    for step in range(3):\n        forward()\n    right()",
    optimalLines: 4,
    mustUse: ["for", "nested"],
    wrongs: [
      "for side in range(4):\n    for step in range(3):\n        forward()\n    right()",
      "for side in range(3):\n    for step in range(3):\n        forward()\n        right()",
      "for side in range(3):\n    forward()\n    forward()\n    forward()\n    right()",
    ],
    intro: {
      en: "A pond is in the way! Each side is 3 steps, and there are 3 sides. That's a loop inside a loop.",
      th: "มีสระน้ำขวางอยู่! แต่ละด้านยาว 3 ก้าว และมี 3 ด้าน นี่แหละลูปซ้อนลูป",
    },
    win: { en: "Round the pond in 4 lines!", th: "เดินรอบสระได้ในแค่ 4 บรรทัด!" },
    lesson: {
      en: "In nested loops the inner loop runs completely each time the outer loop goes round once.",
      th: "ในลูปซ้อน ลูปข้างในทำงานจนครบทุกครั้งที่ลูปข้างนอกวนหนึ่งรอบ",
    },
    hints: [
      { en: "The outer loop counts sides. The inner loop counts steps on one side.", th: "ลูปข้างนอกนับด้าน ลูปข้างในนับก้าวของด้านหนึ่ง" },
      { en: "Turn after each side, not after each step: right() lines up with the inner for.", th: "เลี้ยวหลังเดินครบด้าน ไม่ใช่ทุกก้าว: right() ต้องย่อหน้าตรงกับ for ข้างใน" },
      {
        en: "for side in range(3):\n    for step in range(3):\n        forward()\n    …turn here",
        th: "for side in range(3):\n    for step in range(3):\n        forward()\n    …เลี้ยวตรงนี้",
      },
    ],
  },
  {
    id: "g6-textloops-04-to-the-wall",
    title: { en: "Level 4: Walk Until the Wall", th: "ด่าน 4: เดินจนเจอกำแพง" },
    difficulty: 4,
    wallStyle: "water",
    learn: {
      title: { en: "while: repeat while something is true", th: "while: ทำซ้ำตราบที่ยังเป็นจริง" },
      points: [
        { en: "while not wall_ahead(): keeps going as long as the way is clear.", th: "while not wall_ahead(): ทำต่อไปเรื่อยๆ ตราบที่ทางข้างหน้ายังโล่ง" },
        { en: "Python checks the question before every round, then stops when it is False.", th: "ไพทอนถามคำถามก่อนทุกรอบ และหยุดเมื่อคำตอบเป็น False" },
        { en: "not flips an answer: not True is False.", th: "not กลับคำตอบ: not True คือ False" },
        { en: "Use while when you don't know how many times to repeat.", th: "ใช้ while เมื่อไม่รู้ว่าต้องทำซ้ำกี่ครั้ง" },
      ],
      example: "while not wall_ahead():\n    left()   # spin until facing a wall",
    },
    task: {
      en: "Walk to the water, turn left, and walk to the end. Each map is a different size!",
      th: "เดินจนถึงน้ำ เลี้ยวซ้าย แล้วเดินไปจนสุด แต่ละแผนที่ขนาดไม่เท่ากัน!",
    },
    starter: "# Walk until the water, turn left, walk until the end.\n# A for loop works for one map only...\n",
    boards: [
      pathBoard("g6-textloops-04-to-the-wall", size(7, 5), { x: 0, y: 4, dir: "E" }, "FFFFLFFF", {
        flag: true,
        rockAtTurns: {},
        walls: cells([4, 0]),
      }),
      pathBoard("g6-textloops-04-to-the-wall-b", size(7, 5), { x: 0, y: 4, dir: "E" }, "FFLFFFF", { flag: true, rockAtTurns: {} }),
      pathBoard("g6-textloops-04-to-the-wall-c", size(7, 5), { x: 0, y: 4, dir: "E" }, "FFFFFFLFF", {
        flag: true,
        walls: cells([6, 1]),
      }),
    ],
    reference: "while not wall_ahead():\n    forward()\nleft()\nwhile not wall_ahead():\n    forward()",
    optimalLines: 5,
    mustUse: ["while", "not"],
    wrongs: [
      "for i in range(4):\n    forward()\nleft()\nfor i in range(3):\n    forward()",
      "while wall_ahead():\n    forward()\nleft()\nwhile wall_ahead():\n    forward()",
      "while not wall_ahead():\n    forward()\nright()\nwhile not wall_ahead():\n    forward()",
    ],
    intro: {
      en: "Three maps, three sizes! A for loop needs a number, but I don't know it. Let's walk while the way is clear.",
      th: "สามแผนที่ สามขนาด! ลูป for ต้องรู้ตัวเลข แต่ฉันไม่รู้ ลองเดินไปตราบที่ทางยังโล่งดีกว่า",
    },
    win: { en: "One program fits every map!", th: "โปรแกรมเดียวใช้ได้กับทุกแผนที่!" },
    lesson: {
      en: "while repeats until its question turns False, so it fits paths of any length.",
      th: "while ทำซ้ำจนกว่าคำถามจะเป็น False จึงใช้ได้กับทางทุกความยาว",
    },
    hints: [
      { en: "You need two walks with a left turn between them.", th: "ต้องเดินสองช่วง และเลี้ยวซ้ายตรงกลาง" },
      { en: "Each walk: while not wall_ahead(): then forward() pushed in 4 spaces.", th: "แต่ละช่วง: while not wall_ahead(): แล้ว forward() ย่อหน้า 4 ช่อง" },
      {
        en: "while not wall_ahead():\n    forward()\nleft()\n…and the same while loop again.",
        th: "while not wall_ahead():\n    forward()\nleft()\n…แล้วลูป while แบบเดิมอีกครั้ง",
      },
    ],
  },
  {
    id: "g6-textloops-05-lagoon-stairs",
    title: { en: "Boss: Lagoon Stairs", th: "บอส: บันไดลากูน" },
    difficulty: 5,
    boss: true,
    wallStyle: "water",
    learn: {
      title: { en: "while not on_flag():", th: "while not on_flag():" },
      points: [
        { en: "while not on_flag(): keeps repeating until the robot stands on the flag.", th: "while not on_flag(): ทำซ้ำไปจนกว่าหุ่นยนต์จะยืนบนธง" },
        { en: "A while loop can hold another while loop, 4 more spaces in.", th: "ลูป while ใส่ลูป while อีกอันไว้ข้างในได้ โดยย่อหน้าเพิ่มอีก 4 ช่อง" },
        { en: "If the question never becomes False, the loop never ends. Think it through!", th: "ถ้าคำถามไม่เคยเป็น False ลูปจะไม่มีวันจบ คิดให้ดีนะ!" },
      ],
      example: "while not on_flag():\n    forward()",
    },
    task: {
      en: "Climb to the flag. Every map has steps of different widths and a different number of steps.",
      th: "ปีนบันไดไปที่ธง แต่ละแผนที่มีขั้นบันไดกว้างไม่เท่ากัน และจำนวนขั้นก็ไม่เท่ากัน",
    },
    starter: "# Climb the stairs to the flag.\n# Every map has different steps!\n",
    boards: [
      pathBoard("g6-textloops-05-lagoon-stairs", size(7, 6), { x: 0, y: 5, dir: "E" }, "FFLFR" + "FLFR" + "FFFLFR", {
        flag: true,
        rockAtTurns: { except: [1, 3, 5] },
      }),
      pathBoard("g6-textloops-05-lagoon-stairs-b", size(7, 6), { x: 0, y: 5, dir: "E" }, "FLFR" + "FFLFR" + "FLFR" + "FFLFR", {
        flag: true,
        rockAtTurns: { except: [1, 3, 5, 7] },
      }),
      pathBoard("g6-textloops-05-lagoon-stairs-c", size(7, 6), { x: 0, y: 5, dir: "E" }, "FFFLFR" + "FFFLFR", {
        flag: true,
        rockAtTurns: { except: [1, 3] },
      }),
    ],
    reference:
      "while not on_flag():\n    while not wall_ahead():\n        forward()\n    left()\n    forward()\n    right()",
    optimalLines: 6,
    mustUse: ["while", "nested", "not"],
    wrongs: [
      "while not on_flag():\n    for i in range(2):\n        forward()\n    left()\n    forward()\n    right()",
      "while not wall_ahead():\n    forward()\nleft()\nforward()\nright()",
      "for i in range(2):\n    forward()\nleft()\nforward()\nright()\nforward()\nleft()\nforward()\nright()\nfor i in range(3):\n    forward()\nleft()\nforward()\nright()",
    ],
    intro: {
      en: "The Lagoon Stairs! Each step ends at the water, then I climb up one. Repeat until I reach the flag.",
      th: "บันไดลากูน! แต่ละขั้นไปจบที่น้ำ แล้วฉันปีนขึ้นหนึ่งช่อง ทำซ้ำจนกว่าจะถึงธง",
    },
    win: { en: "Loop inside a loop, every map climbed!", th: "ลูปซ้อนลูป ปีนได้ทุกแผนที่!" },
    lesson: {
      en: "An outer while loop repeats a whole job; an inner while loop handles each part of any length.",
      th: "ลูป while ข้างนอกทำงานทั้งชิ้นซ้ำ ส่วนลูป while ข้างในจัดการแต่ละช่วงไม่ว่าจะยาวเท่าไร",
    },
    hints: [
      { en: "One step of the stairs: walk to the water, turn left, go up one, turn right.", th: "บันไดหนึ่งขั้น: เดินจนถึงน้ำ เลี้ยวซ้าย ขึ้นไปหนึ่งช่อง เลี้ยวขวา" },
      { en: "Repeat that step while not on_flag(). The walk to the water is its own while loop.", th: "ทำขั้นนั้นซ้ำ while not on_flag(): ส่วนการเดินจนถึงน้ำก็เป็นลูป while อีกอัน" },
      {
        en: "while not on_flag():\n    while not wall_ahead():\n        forward()\n    …then left(), forward(), right()",
        th: "while not on_flag():\n    while not wall_ahead():\n        forward()\n    …แล้วต่อด้วย left(), forward(), right()",
      },
    ],
  },
];
