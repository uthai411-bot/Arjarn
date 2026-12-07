// Grade 7 · Island 8 · Logic Gate Lighthouse: AND / OR / NOT, truth tables, two-gate
// circuits, then XOR / NAND / NOR. Uses the logic engine in ../../logicLevels.ts;
// every task is brute-force checked by scripts/verify-logic-levels.mjs.
import { circuit, switchesOn, type LogicLevelData } from "../../logicLevels.ts";

const N = {
  power: { en: "Power", th: "ไฟหลัก" },
  light: { en: "Light", th: "สวิตช์ไฟ" },
  front: { en: "Front", th: "ประตูหน้า" },
  back: { en: "Back", th: "ประตูหลัง" },
  day: { en: "Day", th: "กลางวัน" },
  fan1: { en: "Switch 1", th: "สวิตช์ 1" },
  fan2: { en: "Switch 2", th: "สวิตช์ 2" },
  ticket: { en: "Ticket", th: "ตั๋ว" },
  bag: { en: "Bag check", th: "ตรวจกระเป๋า" },
  staff: { en: "Staff pass", th: "บัตรทีมงาน" },
  lid: { en: "Lid open", th: "ฝาเปิด" },
  plug: { en: "Plugged in", th: "เสียบปลั๊ก" },
  morning: { en: "Morning", th: "ตอนเช้า" },
  evening: { en: "Evening", th: "ตอนเย็น" },
  rain: { en: "Rain", th: "ฝนตก" },
  dark: { en: "Dark", th: "มืด" },
  fog: { en: "Fog", th: "หมอก" },
  ship: { en: "Ship near", th: "เรือใกล้" },
  repair: { en: "Repair", th: "ซ่อมบำรุง" },
};

export const LOGIC_LIGHTHOUSE: LogicLevelData[] = [
  {
    id: "g7-gates-01-switch-on",
    title: { en: "Switch On!", th: "เปิดไฟกันเถอะ!" },
    difficulty: 1,
    learn: {
      title: { en: "Logic gates make decisions", th: "เกตตรรกะช่วยตัดสินใจ" },
      points: [
        { en: "A computer is full of tiny switches. On means 1 (true). Off means 0 (false).", th: "คอมพิวเตอร์มีสวิตช์จิ๋วเต็มไปหมด ติดคือ 1 (จริง) ดับคือ 0 (เท็จ)" },
        { en: "AND is on only if BOTH inputs are on.", th: "AND ติดเมื่ออินพุตติด ทั้งสอง ตัว" },
        { en: "OR is on if AT LEAST ONE input is on.", th: "OR ติดเมื่ออินพุตติด อย่างน้อยหนึ่ง ตัว" },
        { en: "NOT flips its one input: on becomes off, off becomes on.", th: "NOT กลับค่าอินพุตตัวเดียว: ติดเป็นดับ ดับเป็นติด" },
      ],
      example: "Ice cream = Money AND Shop open\nUmbrella  = Rain OR Hot sun\nGo out    = NOT Storm",
    },
    tasks: [
      {
        kind: "switches",
        prompt: {
          en: "The market sign lights only if the Power AND the Light switch are both on. Light it up!",
          th: "ป้ายตลาดนัดจะติดเมื่อไฟหลัก AND สวิตช์ไฟเปิดทั้งคู่ ทำให้ป้ายติดเลย!",
        },
        circuit: circuit("A AND B", { A: N.power, B: N.light }),
        start: {},
        target: true,
        optimalFlips: 2,
      },
      {
        kind: "switches",
        prompt: {
          en: "The doorbell rings if the Front OR the Back button is pressed. Ring it with one flip!",
          th: "กริ่งจะดังเมื่อกดปุ่มประตูหน้า OR ประตูหลัง ทำให้กริ่งดังด้วยการกดครั้งเดียว!",
        },
        circuit: circuit("A OR B", { A: N.front, B: N.back }),
        start: {},
        target: true,
        optimalFlips: 1,
      },
      {
        kind: "switches",
        prompt: {
          en: "The night light turns on when it is NOT day. Make it night time!",
          th: "ไฟกลางคืนจะติดเมื่อ NOT กลางวัน ทำให้เป็นเวลากลางคืนสิ!",
        },
        circuit: circuit("NOT A", { A: N.day }),
        start: switchesOn("A"),
        target: true,
        optimalFlips: 1,
      },
      {
        kind: "switches",
        prompt: {
          en: "This fan runs if Switch 1 OR Switch 2 is on. Turn the fan OFF.",
          th: "พัดลมนี้หมุนเมื่อสวิตช์ 1 OR สวิตช์ 2 เปิด ทำให้พัดลมหยุด (ไฟดับ)",
        },
        circuit: circuit("A OR B", { A: N.fan1, B: N.fan2 }),
        start: switchesOn("AB"),
        target: false,
        optimalFlips: 2,
      },
    ],
    intro: {
      en: "Welcome to the Logic Gate Lighthouse! Gates decide when the lamp turns on. Let's flip some switches.",
      th: "ยินดีต้อนรับสู่ประภาคารเกตตรรกะ! เกตเป็นตัวตัดสินว่าโคมไฟจะติดเมื่อไหร่ มาลองกดสวิตช์กัน",
    },
    win: { en: "You controlled AND, OR and NOT!", th: "เราควบคุม AND, OR และ NOT ได้แล้ว!" },
    lesson: {
      en: "AND needs all inputs on. OR needs at least one. NOT flips its input.",
      th: "AND ต้องการอินพุตติดทุกตัว OR ต้องการอย่างน้อยหนึ่งตัว NOT กลับค่าอินพุต",
    },
    hints: [
      { en: "Yellow wires are on. Grey wires are off. Follow them to the lamp.", th: "สายสีเหลืองคือติด สายสีเทาคือดับ ไล่ตามสายไปถึงโคมไฟ" },
      { en: "AND wants both inputs on. OR wants one. NOT wants its input off to light up.", th: "AND ต้องติดทั้งสอง OR ต้องติดหนึ่งตัว NOT ต้องให้อินพุตดับไฟจึงจะติด" },
      { en: "Answer: {answer}", th: "เฉลย: {answer}" },
    ],
  },
  {
    id: "g7-gates-02-truth-tables",
    title: { en: "Truth Tables", th: "ตารางค่าความจริง" },
    difficulty: 2,
    learn: {
      title: { en: "A truth table lists every case", th: "ตารางค่าความจริงแสดงทุกกรณี" },
      points: [
        { en: "Each row is one way to set the switches. 2 switches give 4 rows.", th: "แต่ละแถวคือการตั้งสวิตช์หนึ่งแบบ สวิตช์ 2 ตัวมี 4 แถว" },
        { en: "The rows count up in binary: 00, 01, 10, 11.", th: "แถวเรียงแบบนับเลขฐานสอง: 00, 01, 10, 11" },
        { en: "Write 1 if the lamp is on for that row, 0 if it is off.", th: "เขียน 1 ถ้าโคมไฟติดในแถวนั้น เขียน 0 ถ้าดับ" },
        { en: "Tap a row to set the switches and test it on the circuit.", th: "แตะแถวเพื่อตั้งสวิตช์ตามแถวนั้น แล้วทดลองกับวงจรได้" },
      ],
      example: "NOT A\nA | lamp\n0 |  1\n1 |  0",
    },
    tasks: [
      {
        kind: "table",
        prompt: { en: "Fill in the lamp column for A AND B.", th: "เติมช่องโคมไฟของ A AND B" },
        circuit: circuit("A AND B"),
        answer: "0001",
      },
      {
        kind: "table",
        prompt: { en: "Now the truth table for A OR B.", th: "ต่อไปคือตารางค่าความจริงของ A OR B" },
        circuit: circuit("A OR B"),
        answer: "0111",
      },
      {
        kind: "table",
        prompt: { en: "Only one switch here! Fill in NOT A.", th: "ข้อนี้มีสวิตช์ตัวเดียว! เติมตารางของ NOT A" },
        circuit: circuit("NOT A"),
        answer: "10",
      },
      {
        kind: "table",
        prompt: {
          en: "Two gates now: A AND NOT B. B goes through NOT first.",
          th: "ตอนนี้มีสองเกต: A AND NOT B โดย B ผ่าน NOT ก่อน",
        },
        circuit: circuit("A AND NOT B"),
        answer: "0010",
      },
    ],
    intro: {
      en: "Engineers test every case. A truth table shows what the lamp does for each switch setting.",
      th: "วิศวกรทดสอบทุกกรณี ตารางค่าความจริงบอกว่าโคมไฟทำอะไรในการตั้งสวิตช์แต่ละแบบ",
    },
    win: { en: "Every case checked! Your tables are true.", th: "ตรวจครบทุกกรณีแล้ว! ตารางของเราถูกต้อง" },
    lesson: {
      en: "A truth table lists every input setting and the output. n switches give 2 to the power n rows.",
      th: "ตารางค่าความจริงแสดงทุกการตั้งค่าอินพุตและเอาต์พุต สวิตช์ n ตัวมี 2 ยกกำลัง n แถว",
    },
    hints: [
      { en: "Tap a row, then look at the lamp. Is it on or off?", th: "แตะแถว แล้วดูโคมไฟ ติดหรือดับ?" },
      { en: "AND has just one 1 at the bottom. OR has just one 0 at the top.", th: "AND มีเลข 1 แค่ตัวเดียวที่แถวล่างสุด OR มีเลข 0 แค่ตัวเดียวที่แถวบนสุด" },
      { en: "Answer: {answer}", th: "เฉลย: {answer}" },
    ],
  },
  {
    id: "g7-gates-03-two-gates",
    title: { en: "Gate Chains", th: "เกตต่อกัน" },
    difficulty: 3,
    learn: {
      title: { en: "Gates can feed other gates", th: "เอาต์พุตของเกตต่อเข้าเกตอื่นได้" },
      points: [
        { en: "Work from left to right: find each gate's output, then use it as the next gate's input.", th: "คิดจากซ้ายไปขวา: หาเอาต์พุตของแต่ละเกต แล้วใช้เป็นอินพุตของเกตถัดไป" },
        { en: "Brackets show what happens first: (A AND B) OR C.", th: "วงเล็บบอกว่าอะไรทำก่อน: (A AND B) OR C" },
        { en: "A lock means that switch cannot be changed. Find another way!", th: "แม่กุญแจแปลว่าสวิตช์นั้นเปลี่ยนไม่ได้ ต้องหาทางอื่น!" },
      ],
      example: "Play football = (Ball AND Field free) OR Coach says yes",
    },
    tasks: [
      {
        kind: "switches",
        prompt: {
          en: "The stadium gate opens for (Ticket AND Bag check) OR a Staff pass. You have no staff pass. Open the gate!",
          th: "ประตูสนามบอลเปิดเมื่อ (มีตั๋ว AND ตรวจกระเป๋าแล้ว) OR มีบัตรทีมงาน เราไม่มีบัตรทีมงาน เปิดประตูให้ได้!",
        },
        circuit: circuit("(A AND B) OR C", { A: N.ticket, B: N.bag, C: N.staff }),
        start: {},
        locked: ["C"],
        target: true,
        optimalFlips: 2,
      },
      {
        kind: "switches",
        prompt: {
          en: "The rice cooker's light: NOT Lid open AND Plugged in. Make it cook!",
          th: "ไฟหม้อหุงข้าว: NOT ฝาเปิด AND เสียบปลั๊ก ทำให้หม้อหุงข้าวทำงาน!",
        },
        circuit: circuit("NOT A AND B", { A: N.lid, B: N.plug }),
        start: switchesOn("A"),
        target: true,
        optimalFlips: 2,
      },
      {
        kind: "switches",
        prompt: {
          en: "The garden sprinkler runs in the (Morning OR Evening) AND NOT when it rains. Water the garden in as few flips as you can.",
          th: "สปริงเกลอร์ในสวนทำงาน (ตอนเช้า OR ตอนเย็น) AND NOT ฝนตก รดน้ำสวนโดยกดสวิตช์ให้น้อยที่สุด",
        },
        circuit: circuit("(A OR B) AND NOT C", { A: N.morning, B: N.evening, C: N.rain }),
        start: switchesOn("C"),
        target: true,
        optimalFlips: 2,
      },
      {
        kind: "table",
        prompt: {
          en: "Fill in the table for NOT (A AND B). The AND happens first, then NOT flips it.",
          th: "เติมตารางของ NOT (A AND B) ทำ AND ก่อน แล้ว NOT กลับค่า",
        },
        circuit: circuit("NOT (A AND B)"),
        answer: "1110",
      },
    ],
    intro: {
      en: "Real circuits chain gates together. Follow the signal from the switches to the lamp.",
      th: "วงจรจริงนำเกตมาต่อกัน ไล่สัญญาณจากสวิตช์ไปถึงโคมไฟ",
    },
    win: { en: "You traced signals through gate chains!", th: "เราไล่สัญญาณผ่านเกตที่ต่อกันได้แล้ว!" },
    lesson: {
      en: "In a chain, each gate's output is the next gate's input. Work left to right, like brackets first.",
      th: "ในวงจรที่ต่อกัน เอาต์พุตของเกตหนึ่งคืออินพุตของเกตถัดไป คิดจากซ้ายไปขวา เหมือนทำในวงเล็บก่อน",
    },
    hints: [
      { en: "Look at the gate next to the lamp first. What does it need?", th: "ดูเกตที่อยู่ติดโคมไฟก่อน มันต้องการอะไร?" },
      { en: "A NOT gate gives on only when its input is off.", th: "เกต NOT ให้ค่าติดเฉพาะเมื่ออินพุตดับ" },
      { en: "Answer: {answer}", th: "เฉลย: {answer}" },
    ],
  },
  {
    id: "g7-gates-04-pick-gate",
    title: { en: "Pick the Gate", th: "เลือกเกตให้ถูก" },
    difficulty: 4,
    learn: {
      title: { en: "Three more gates: XOR, NAND, NOR", th: "เกตเพิ่มอีกสามแบบ: XOR, NAND, NOR" },
      points: [
        { en: "XOR (exclusive OR) is on if the inputs are DIFFERENT: 0110.", th: "XOR ติดเมื่ออินพุตต่างกัน: 0110" },
        { en: "NAND is NOT AND: off only when both are on: 1110.", th: "NAND คือ NOT AND: ดับเฉพาะเมื่อติดทั้งคู่: 1110" },
        { en: "NOR is NOT OR: on only when both are off: 1000.", th: "NOR คือ NOT OR: ติดเฉพาะเมื่อดับทั้งคู่: 1000" },
        { en: "Match the target column, then press Check.", th: "ทำให้ตรงกับคอลัมน์เป้าหมาย แล้วกดตรวจ" },
      ],
      example: "AND 0001 · OR 0111\nXOR 0110 · NAND 1110 · NOR 1000",
    },
    tasks: [
      {
        kind: "gates",
        prompt: {
          en: "Stair lights: flip either switch, upstairs or downstairs, and the light changes. Pick the gate for 0110.",
          th: "ไฟบันได: กดสวิตช์ชั้นบนหรือชั้นล่างตัวไหนก็ได้ ไฟจะเปลี่ยน เลือกเกตที่ให้ 0110",
        },
        circuit: circuit("A ? B"),
        palette: ["AND", "OR", "XOR", "NAND", "NOR"],
        target: "0110",
        answer: { g1: "XOR" },
      },
      {
        kind: "gates",
        prompt: {
          en: "The warning light is on unless both safety checks are done. Pick the gate for 1110.",
          th: "ไฟเตือนจะติดอยู่ จนกว่าจะตรวจความปลอดภัยครบทั้งสองข้อ เลือกเกตที่ให้ 1110",
        },
        circuit: circuit("A ? B"),
        palette: ["AND", "OR", "XOR", "NAND", "NOR"],
        target: "1110",
        answer: { g1: "NAND" },
      },
      {
        kind: "gates",
        prompt: {
          en: "The 'all clear' lamp is on only when no alarm is on. Pick the gate for 1000.",
          th: "ไฟ 'ปลอดภัย' จะติดเฉพาะเมื่อไม่มีสัญญาณเตือนเลย เลือกเกตที่ให้ 1000",
        },
        circuit: circuit("A ? B"),
        palette: ["AND", "OR", "XOR", "NAND", "NOR"],
        target: "1000",
        answer: { g1: "NOR" },
      },
      {
        kind: "gates",
        prompt: {
          en: "Three switches now. Pick the missing gate so the lamp matches the target column.",
          th: "ตอนนี้มีสวิตช์สามตัว เลือกเกตที่หายไปให้โคมไฟตรงกับคอลัมน์เป้าหมาย",
        },
        circuit: circuit("(A ? B) AND NOT C"),
        palette: ["AND", "OR", "XOR", "NAND", "NOR"],
        target: "00101010",
        answer: { g1: "OR" },
      },
    ],
    intro: {
      en: "Some gates are missing! Read the target truth table and pick the right gate.",
      th: "เกตบางตัวหายไป! อ่านตารางค่าความจริงเป้าหมาย แล้วเลือกเกตให้ถูก",
    },
    win: { en: "Every gate is in place. The circuits match!", th: "ใส่เกตครบทุกตัว วงจรตรงตามเป้าหมาย!" },
    lesson: {
      en: "Each gate has its own truth table. XOR means different, NAND is NOT AND, NOR is NOT OR.",
      th: "แต่ละเกตมีตารางค่าความจริงของตัวเอง XOR คือต่างกัน NAND คือ NOT AND และ NOR คือ NOT OR",
    },
    hints: [
      { en: "Look at the target column. Where are the 1s?", th: "ดูคอลัมน์เป้าหมาย เลข 1 อยู่ตรงไหนบ้าง?" },
      { en: "0001 AND · 0111 OR · 0110 XOR · 1110 NAND · 1000 NOR.", th: "0001 AND · 0111 OR · 0110 XOR · 1110 NAND · 1000 NOR" },
      { en: "Answer: {answer}", th: "เฉลย: {answer}" },
    ],
  },
  {
    id: "g7-gates-05-lighthouse",
    title: { en: "Lighthouse Control", th: "ห้องควบคุมประภาคาร" },
    difficulty: 5,
    boss: true,
    learn: {
      title: { en: "Design the lighthouse logic", th: "ออกแบบตรรกะของประภาคาร" },
      points: [
        { en: "A gate can have more than two inputs: a 3-input AND needs all three on.", th: "เกตมีอินพุตมากกว่าสองตัวได้: AND แบบ 3 อินพุตต้องติดทั้งสามตัว" },
        { en: "3 switches give 8 rows: 000, 001, 010 … 111.", th: "สวิตช์ 3 ตัวมี 8 แถว: 000, 001, 010 … 111" },
        { en: "Split a big circuit into small gates. Solve one gate at a time.", th: "แบ่งวงจรใหญ่เป็นเกตเล็กๆ แล้วแก้ทีละเกต" },
      ],
      example: "School bus leaves =\n  Time up AND (All aboard OR Teacher says go) AND NOT Flat tyre",
    },
    tasks: [
      {
        kind: "switches",
        prompt: {
          en: "The lighthouse lamp shines when it is Dark AND (Fog OR a Ship near) AND NOT under Repair. Light the lamp!",
          th: "โคมประภาคารจะส่องเมื่อ มืด AND (มีหมอก OR มีเรือใกล้) AND NOT กำลังซ่อม ทำให้โคมส่องแสง!",
        },
        circuit: circuit("D AND (F OR S) AND NOT R", { D: N.dark, F: N.fog, S: N.ship, R: N.repair }, ["D", "F", "S", "R"]),
        start: switchesOn("FR"),
        target: true,
        optimalFlips: 2,
      },
      {
        kind: "gates",
        prompt: {
          en: "The fog horn needs two gates. Fill both slots so the horn matches the target column.",
          th: "แตรหมอกต้องใช้สองเกต ใส่เกตทั้งสองช่องให้แตรตรงกับคอลัมน์เป้าหมาย",
        },
        circuit: circuit("(A ? B) ? C"),
        palette: ["AND", "OR", "XOR", "NAND", "NOR"],
        target: "00010100",
        answer: { g1: "XOR", g2: "AND" },
      },
      {
        kind: "table",
        prompt: {
          en: "Eight rows! Fill in the table for (A AND B) OR NOT C.",
          th: "แปดแถว! เติมตารางของ (A AND B) OR NOT C",
        },
        circuit: circuit("(A AND B) OR NOT C"),
        answer: "10101011",
      },
      {
        kind: "switches",
        prompt: {
          en: "The signal flag rises for (A XOR B) AND (C OR D). Switch A is locked. Raise the flag!",
          th: "ธงสัญญาณจะขึ้นเมื่อ (A XOR B) AND (C OR D) สวิตช์ A ถูกล็อก ทำให้ธงขึ้น!",
        },
        circuit: circuit("(A XOR B) AND (C OR D)"),
        start: switchesOn("AB"),
        locked: ["A"],
        target: true,
        optimalFlips: 2,
      },
    ],
    intro: {
      en: "Boss time! Ships need the lighthouse tonight. Use every gate you know to control it.",
      th: "ด่านบอส! คืนนี้เรือต้องพึ่งประภาคาร ใช้ทุกเกตที่รู้มาควบคุมมันกัน",
    },
    win: { en: "The lighthouse shines and the ships are safe!", th: "ประภาคารส่องแสงแล้ว เรือทุกลำปลอดภัย!" },
    lesson: {
      en: "Big decisions are built from small gates. Truth tables let you test every case before ships rely on it.",
      th: "การตัดสินใจใหญ่ๆ สร้างจากเกตเล็กๆ ตารางค่าความจริงช่วยทดสอบทุกกรณีก่อนที่เรือจะพึ่งพามัน",
    },
    hints: [
      { en: "Solve the gate next to the lamp first, then work backwards.", th: "แก้เกตที่อยู่ติดโคมไฟก่อน แล้วย้อนกลับมาทางซ้าย" },
      { en: "XOR means different. A 3-input AND needs all three inputs on.", th: "XOR คือต่างกัน AND แบบ 3 อินพุตต้องติดทั้งสามตัว" },
      { en: "Answer: {answer}", th: "เฉลย: {answer}" },
    ],
  },
];
