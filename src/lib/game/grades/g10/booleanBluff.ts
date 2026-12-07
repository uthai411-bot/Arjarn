// Grade 10 · Island 4 · Boolean Bluff (logic): 3-input truth tables, Boolean expressions with
// brackets and operator precedence, building circuits from a story, NAND as a universal gate,
// and a half-adder / full-adder boss (sum and carry). สสวท. ม.4 ตรรกะบูลีน; GCSE AQA 8525 3.4.2 /
// OCR J277 2.4 Boolean logic. Uses the Grade 7 engine in ../../logicLevels.ts; every task is
// brute-force checked by scripts/verify-logic-levels.mjs.
import { circuit, switchesOn, type GateType, type LogicLevelData } from "../../logicLevels.ts";

const ALL: GateType[] = ["AND", "OR", "XOR", "NAND", "NOR"];

const N = {
  wet: { en: "Rain", th: "ฝนตก" },
  sun: { en: "Hot sun", th: "แดดจัด" },
  roof: { en: "Roof open", th: "หลังคาเปิด" },
  ref: { en: "Referee", th: "กรรมการ" },
  ball: { en: "Ball ready", th: "ลูกบอลพร้อม" },
  injury: { en: "Injury", th: "มีคนเจ็บ" },
  card: { en: "Key card", th: "คีย์การ์ด" },
  pin: { en: "PIN right", th: "รหัสถูก" },
  guard: { en: "Guard OK", th: "ยามอนุญาต" },
  lockdown: { en: "Lockdown", th: "ปิดล็อก" },
  a: { en: "Bit A", th: "บิต A" },
  b: { en: "Bit B", th: "บิต B" },
  cin: { en: "Carry in", th: "ตัวทดเข้า" },
};

export const BOOLEAN_BLUFF: LogicLevelData[] = [
  {
    id: "g10-bool-01-three-inputs",
    title: { en: "Eight-Row Tables", th: "ตารางแปดแถว" },
    difficulty: 1,
    learn: {
      title: { en: "Truth tables with three inputs", th: "ตารางค่าความจริงที่มีสามอินพุต" },
      points: [
        { en: "n inputs give 2 to the power n rows. Three inputs give 8 rows.", th: "อินพุต n ตัวให้ 2 ยกกำลัง n แถว สามอินพุตจึงมี 8 แถว" },
        { en: "List the rows by counting in binary: 000, 001, 010 … 111. A is the left bit.", th: "เรียงแถวโดยนับเลขฐานสอง: 000, 001, 010 … 111 โดย A เป็นบิตซ้ายสุด" },
        { en: "GCSE symbols: A AND B is A.B, A OR B is A+B, NOT A is A with a bar on top.", th: "สัญลักษณ์ที่ใช้ในข้อสอบ: A AND B เขียน A.B, A OR B เขียน A+B, NOT A เขียน A มีขีดด้านบน" },
        { en: "XOR (⊕) is 1 when its two inputs are different.", th: "XOR (⊕) ให้ 1 เมื่ออินพุตสองตัวต่างกัน" },
      ],
      example: "A B C | A.B.C\n0 0 0 |   0\n…     |   …\n1 1 0 |   0\n1 1 1 |   1",
    },
    tasks: [
      {
        kind: "table",
        prompt: {
          en: "Fill in the 8 rows for A AND B AND C. One 3-input AND gate.",
          th: "เติม 8 แถวของ A AND B AND C ซึ่งเป็นเกต AND แบบ 3 อินพุตตัวเดียว",
        },
        circuit: circuit("A AND B AND C"),
        answer: "00000001",
      },
      {
        kind: "table",
        prompt: {
          en: "The stadium roof closes if it is Rain OR Hot sun OR the Referee asks. Fill in A OR B OR C.",
          th: "หลังคาสนามจะปิดเมื่อ ฝนตก OR แดดจัด OR กรรมการสั่ง เติมตารางของ A OR B OR C",
        },
        circuit: circuit("A OR B OR C", { A: N.wet, B: N.sun, C: N.ref }),
        answer: "01111111",
      },
      {
        kind: "table",
        prompt: {
          en: "Two XOR gates in a row: (A XOR B) XOR C. Work out A XOR B first, then XOR it with C.",
          th: "เกต XOR สองตัวต่อกัน: (A XOR B) XOR C หา A XOR B ก่อน แล้วนำไป XOR กับ C",
        },
        circuit: circuit("(A XOR B) XOR C"),
        answer: "01101001",
      },
      {
        kind: "switches",
        prompt: {
          en: "Kick-off needs Referee AND Ball ready AND NOT Injury. Start the match in as few flips as you can.",
          th: "เริ่มเตะได้เมื่อ กรรมการพร้อม AND ลูกบอลพร้อม AND NOT มีคนเจ็บ เริ่มการแข่งขันโดยกดสวิตช์ให้น้อยที่สุด",
        },
        circuit: circuit("A AND B AND NOT C", { A: N.ref, B: N.ball, C: N.injury }),
        start: switchesOn("AC"),
        target: true,
        optimalFlips: 2,
      },
    ],
    intro: {
      en: "Welcome to Boolean Bluff! Up here circuits have three inputs and eight cases. Let's test them all.",
      th: "ยินดีต้อนรับสู่หน้าผาบูลีน! วงจรบนนี้มีสามอินพุตและแปดกรณี มาทดสอบให้ครบทุกกรณีกัน",
    },
    win: { en: "Eight rows, no mistakes. Your tables are complete!", th: "แปดแถว ไม่พลาดเลย ตารางของเราสมบูรณ์!" },
    lesson: {
      en: "Three inputs give eight rows. Count them in binary so you never miss a case.",
      th: "สามอินพุตให้แปดแถว นับแถวแบบเลขฐานสองจะได้ไม่พลาดกรณีไหนเลย",
    },
    hints: [
      { en: "Tap each row in order. The rows count 000 to 111.", th: "แตะทีละแถวตามลำดับ แถวนับจาก 000 ถึง 111" },
      { en: "A 3-input AND has one 1 (the last row). (A XOR B) XOR C is 1 when an odd number of inputs are 1.", th: "AND แบบ 3 อินพุตมีเลข 1 ตัวเดียว (แถวสุดท้าย) ส่วน (A XOR B) XOR C เป็น 1 เมื่อมีอินพุตเป็น 1 จำนวนคี่" },
      { en: "Answer: {answer}", th: "เฉลย: {answer}" },
    ],
  },
  {
    id: "g10-bool-02-brackets",
    title: { en: "Bracket Battles", th: "ศึกวงเล็บ" },
    difficulty: 2,
    learn: {
      title: { en: "Brackets and the order of operations", th: "วงเล็บและลำดับการทำงาน" },
      points: [
        { en: "Work out brackets first, like in maths.", th: "ทำในวงเล็บก่อน เหมือนในคณิตศาสตร์" },
        { en: "Without brackets: NOT first, then AND, then OR.", th: "ถ้าไม่มีวงเล็บ: ทำ NOT ก่อน แล้ว AND แล้วจึง OR" },
        { en: "So NOT A OR B AND C means (NOT A) OR (B AND C).", th: "ดังนั้น NOT A OR B AND C หมายถึง (NOT A) OR (B AND C)" },
        { en: "Moving a bracket changes the circuit, and often the truth table.", th: "ย้ายวงเล็บเปลี่ยนวงจร และมักเปลี่ยนตารางค่าความจริงด้วย" },
      ],
      example: "A OR B AND C   = A OR (B AND C)\n(A OR B) AND C ≠ A OR (B AND C)\n  check row A=1, B=0, C=0",
    },
    tasks: [
      {
        kind: "table",
        prompt: { en: "Fill in A AND (B OR C). The OR in brackets happens first.", th: "เติมตารางของ A AND (B OR C) ทำ OR ในวงเล็บก่อน" },
        circuit: circuit("A AND (B OR C)"),
        answer: "00000111",
      },
      {
        kind: "table",
        prompt: { en: "Move the bracket: (A AND B) OR C. Is the table the same?", th: "ย้ายวงเล็บ: (A AND B) OR C ตารางเหมือนเดิมไหม?" },
        circuit: circuit("(A AND B) OR C"),
        answer: "01010111",
      },
      {
        kind: "table",
        prompt: {
          en: "No brackets this time: NOT A OR B AND C. Remember: NOT, then AND, then OR.",
          th: "ข้อนี้ไม่มีวงเล็บ: NOT A OR B AND C จำไว้: NOT ก่อน แล้ว AND แล้วจึง OR",
        },
        circuit: circuit("NOT A OR B AND C"),
        answer: "11110001",
      },
      {
        kind: "table",
        prompt: {
          en: "NOT on a bracket flips the whole bracket: NOT (A OR B) AND C.",
          th: "NOT หน้าวงเล็บกลับค่าทั้งวงเล็บ: NOT (A OR B) AND C",
        },
        circuit: circuit("NOT (A OR B) AND C"),
        answer: "01000000",
      },
      {
        kind: "switches",
        prompt: {
          en: "The science lab door opens for (Key card OR PIN right) AND NOT (Lockdown AND NOT Guard OK). Open it with the fewest flips.",
          th: "ประตูห้องแล็บเปิดเมื่อ (มีคีย์การ์ด OR รหัสถูก) AND NOT (ปิดล็อก AND NOT ยามอนุญาต) เปิดประตูโดยกดสวิตช์ให้น้อยที่สุด",
        },
        circuit: circuit("(A OR B) AND NOT (C AND NOT D)", { A: N.card, B: N.pin, C: N.lockdown, D: N.guard }),
        start: switchesOn("C"),
        target: true,
        optimalFlips: 2,
      },
    ],
    intro: {
      en: "Two engineers wrote the same words but put the brackets in different places. Who built the right circuit?",
      th: "วิศวกรสองคนเขียนคำเหมือนกัน แต่ใส่วงเล็บคนละที่ ใครสร้างวงจรถูก?",
    },
    win: { en: "You read every bracket the right way!", th: "เราอ่านวงเล็บได้ถูกทุกตัว!" },
    lesson: {
      en: "Brackets come first. Without them, NOT beats AND, and AND beats OR.",
      th: "ทำในวงเล็บก่อน ถ้าไม่มีวงเล็บ NOT มาก่อน AND และ AND มาก่อน OR",
    },
    hints: [
      { en: "Find the gate next to the lamp. That is the last operation in the expression.", th: "หาเกตที่อยู่ติดโคมไฟ นั่นคือการทำงานสุดท้ายของนิพจน์" },
      { en: "Add a column for each bracket in your head, then combine the columns.", th: "คิดคอลัมน์ของแต่ละวงเล็บในใจ แล้วนำคอลัมน์มารวมกัน" },
      { en: "Answer: {answer}", th: "เฉลย: {answer}" },
    ],
  },
  {
    id: "g10-bool-03-design",
    title: { en: "Circuit Designer", th: "นักออกแบบวงจร" },
    difficulty: 3,
    learn: {
      title: { en: "From a problem to a circuit", th: "จากโจทย์สู่วงจร" },
      points: [
        { en: "Read the rule in words, then write it as an expression: P = (A OR B) AND C.", th: "อ่านกฎเป็นคำพูด แล้วเขียนเป็นนิพจน์: P = (A OR B) AND C" },
        { en: "Each operator becomes one gate. Brackets show which gate feeds which.", th: "ตัวดำเนินการแต่ละตัวกลายเป็นเกตหนึ่งตัว วงเล็บบอกว่าเกตไหนต่อเข้าเกตไหน" },
        { en: "Check a circuit with its truth table: every row must match the rule.", th: "ตรวจวงจรด้วยตารางค่าความจริง: ทุกแถวต้องตรงตามกฎ" },
        { en: "Look at the rows where the output is 1. What do they have in common?", th: "ดูแถวที่เอาต์พุตเป็น 1 แถวเหล่านั้นมีอะไรเหมือนกัน?" },
      ],
      example: "Fan on = Hot AND (Someone in OR Timer on)\nF = H AND (S OR T)",
    },
    tasks: [
      {
        kind: "gates",
        prompt: {
          en: "The greenhouse sprinkler runs when (A or B is dry) and C, the water tank, is full. Fill both gates to match the target column.",
          th: "สปริงเกลอร์ในโรงเรือนทำงานเมื่อ (ดิน A หรือ B แห้ง) และ C ถังน้ำเต็ม ใส่เกตทั้งสองช่องให้ตรงกับคอลัมน์เป้าหมาย",
        },
        circuit: circuit("(A ? B) ? C"),
        palette: ALL,
        target: "00010101",
        answer: { g1: "OR", g2: "AND" },
      },
      {
        kind: "gates",
        prompt: {
          en: "A quiz buzzer lights when exactly one of A and B buzzes, unless C (the host) has paused. Pick both gates.",
          th: "ไฟออดตอบคำถามจะติดเมื่อ A กับ B กดอยู่คนเดียวพอดี เว้นแต่ C (พิธีกร) กดหยุดไว้ เลือกเกตทั้งสองช่อง",
        },
        circuit: circuit("(A ? B) ? NOT C"),
        palette: ALL,
        target: "00101000",
        answer: { g1: "XOR", g3: "AND" },
      },
      {
        kind: "gates",
        prompt: {
          en: "Here NOT comes after the first gate. Pick both gates so the lamp matches the target column.",
          th: "ข้อนี้ NOT อยู่หลังเกตแรก เลือกเกตทั้งสองช่องให้โคมไฟตรงกับคอลัมน์เป้าหมาย",
        },
        circuit: circuit("NOT (A ? B) ? C"),
        palette: ALL,
        target: "11010101",
        answer: { g1: "OR", g3: "OR" },
      },
      {
        kind: "table",
        prompt: {
          en: "Check this design with a truth table: (A XOR B) AND NOT (B AND C).",
          th: "ตรวจงานออกแบบนี้ด้วยตารางค่าความจริง: (A XOR B) AND NOT (B AND C)",
        },
        circuit: circuit("(A XOR B) AND NOT (B AND C)"),
        answer: "00101100",
      },
    ],
    intro: {
      en: "Now you are the designer. Each rule needs the right gates in the right places.",
      th: "ตอนนี้เราเป็นนักออกแบบ กฎแต่ละข้อต้องใช้เกตที่ถูกต้องในตำแหน่งที่ถูกต้อง",
    },
    win: { en: "Every design matches its truth table!", th: "ทุกงานออกแบบตรงกับตารางค่าความจริง!" },
    lesson: {
      en: "Turn the words into an expression, the expression into gates, and test it with a truth table.",
      th: "เปลี่ยนคำพูดเป็นนิพจน์ เปลี่ยนนิพจน์เป็นเกต แล้วทดสอบด้วยตารางค่าความจริง",
    },
    hints: [
      { en: "Find the rows where the target is 1. Which inputs are on in all of them?", th: "หาแถวที่เป้าหมายเป็น 1 อินพุตไหนติดอยู่ในทุกแถวเหล่านั้น?" },
      { en: "Choose the gate next to the lamp first. Then pick the first gate to fit the rest.", th: "เลือกเกตที่ติดโคมไฟก่อน แล้วค่อยเลือกเกตแรกให้เข้ากับส่วนที่เหลือ" },
      { en: "Answer: {answer}", th: "เฉลย: {answer}" },
    ],
  },
  {
    id: "g10-bool-04-nand",
    title: { en: "NAND Can Do Anything", th: "NAND ทำได้ทุกอย่าง" },
    difficulty: 4,
    learn: {
      title: { en: "NAND is a universal gate", th: "NAND เป็นเกตสากล (universal gate)" },
      points: [
        { en: "NAND is 0 only when both inputs are 1.", th: "NAND ให้ 0 เฉพาะเมื่ออินพุตเป็น 1 ทั้งคู่" },
        { en: "Wire both inputs of a NAND to the same signal and you get NOT.", th: "ต่ออินพุตทั้งสองของ NAND เข้ากับสัญญาณเดียวกัน จะได้ NOT" },
        { en: "With only NAND gates you can build NOT, AND, OR, XOR: every circuit!", th: "ใช้แค่เกต NAND ก็สร้าง NOT, AND, OR, XOR ได้ คือสร้างได้ทุกวงจร!" },
        { en: "Chip makers like this: one kind of gate is cheap to make millions of.", th: "ผู้ผลิตชิปชอบแบบนี้ เพราะผลิตเกตชนิดเดียวเป็นล้านตัวได้ถูก" },
      ],
      example: "NOR is universal too:\nNOT A = A NOR A",
    },
    tasks: [
      {
        kind: "table",
        prompt: {
          en: "Both inputs of this NAND come from switch A. Fill in A NAND A. Which gate does it act like?",
          th: "อินพุตทั้งสองของ NAND นี้มาจากสวิตช์ A เติมตารางของ A NAND A มันทำงานเหมือนเกตอะไร?",
        },
        circuit: circuit("A NAND A"),
        answer: "10",
      },
      {
        kind: "table",
        prompt: {
          en: "Two NANDs: (A NAND B) NAND (A NAND B). The second NAND flips the first. Fill it in.",
          th: "NAND สองชั้น: (A NAND B) NAND (A NAND B) NAND ตัวที่สองกลับค่าตัวแรก เติมตาราง",
        },
        circuit: circuit("(A NAND B) NAND (A NAND B)"),
        answer: "0001",
      },
      {
        kind: "table",
        prompt: {
          en: "Flip each input first, then NAND them: (A NAND A) NAND (B NAND B).",
          th: "กลับค่าอินพุตแต่ละตัวก่อน แล้วนำมา NAND กัน: (A NAND A) NAND (B NAND B)",
        },
        circuit: circuit("(A NAND A) NAND (B NAND B)"),
        answer: "0111",
      },
      {
        kind: "gates",
        prompt: {
          en: "Two copies of A NAND B feed one last gate. Pick that gate so the lamp acts like AND: 0001.",
          th: "A NAND B สองชุดต่อเข้าเกตสุดท้ายตัวเดียว เลือกเกตนั้นให้โคมไฟทำงานเหมือน AND: 0001",
        },
        circuit: circuit("(A NAND B) ? (A NAND B)"),
        palette: ["AND", "OR", "XOR", "NAND"],
        target: "0001",
        answer: { g3: "NAND" },
      },
      {
        kind: "table",
        prompt: {
          en: "Boss of NANDs: four NAND gates in a famous pattern. Fill in the table. Which gate did they build?",
          th: "ขั้นสุดของ NAND: เกต NAND สี่ตัวในรูปแบบที่มีชื่อเสียง เติมตาราง พวกมันสร้างเป็นเกตอะไร?",
        },
        circuit: circuit("(A NAND (A NAND B)) NAND (B NAND (A NAND B))"),
        answer: "0110",
      },
    ],
    intro: {
      en: "A chip factory only makes NAND gates. Can you still build every circuit? Let's prove it!",
      th: "โรงงานชิปแห่งหนึ่งผลิตแต่เกต NAND เรายังสร้างได้ทุกวงจรไหม? มาพิสูจน์กัน!",
    },
    win: { en: "NOT, AND, OR and XOR, all from NAND!", th: "NOT, AND, OR และ XOR ทั้งหมดสร้างจาก NAND!" },
    lesson: {
      en: "NAND is universal: NOT, AND, OR and XOR can all be built from NAND gates alone.",
      th: "NAND เป็นเกตสากล: NOT, AND, OR และ XOR สร้างได้จากเกต NAND อย่างเดียว",
    },
    hints: [
      { en: "A NAND A: if A is 1, both inputs are 1, so the output is 0.", th: "A NAND A: ถ้า A เป็น 1 อินพุตทั้งสองเป็น 1 เอาต์พุตจึงเป็น 0" },
      { en: "NAND of a signal with itself is NOT. NOT of NAND is AND.", th: "NAND สัญญาณกับตัวเองคือ NOT และ NOT ของ NAND คือ AND" },
      { en: "Answer: {answer}", th: "เฉลย: {answer}" },
    ],
  },
  {
    id: "g10-bool-05-adders",
    title: { en: "Adder Summit", th: "ยอดเขาวงจรบวก" },
    difficulty: 5,
    boss: true,
    learn: {
      title: { en: "Adders: logic that does maths", th: "วงจรบวก: ตรรกะที่คิดเลขได้" },
      points: [
        { en: "Adding two bits gives a Sum bit and a Carry bit: 1 + 1 = 10, Sum 0, Carry 1.", th: "บวกสองบิตได้บิตผลบวก (Sum) และบิตตัวทด (Carry): 1 + 1 = 10 คือ Sum 0, Carry 1" },
        { en: "A half adder adds A and B: Sum = A XOR B, Carry = A AND B.", th: "วงจรบวกครึ่ง (half adder) บวก A กับ B: Sum = A XOR B, Carry = A AND B" },
        { en: "A full adder also adds a Carry in from the column on its right.", th: "วงจรบวกเต็ม (full adder) บวกตัวทดเข้า (Carry in) จากหลักทางขวาด้วย" },
        { en: "Chain full adders together and the CPU's ALU can add whole binary numbers.", th: "นำวงจรบวกเต็มมาต่อกัน ALU ของซีพียูก็บวกเลขฐานสองทั้งจำนวนได้" },
      ],
      example: "  1        A\n+ 1        B\n----\n 10   →  Carry 1, Sum 0",
    },
    tasks: [
      {
        kind: "table",
        prompt: {
          en: "Half adder, Sum lamp: A XOR B. Fill in the Sum column for adding two bits.",
          th: "วงจรบวกครึ่ง โคมไฟ Sum: A XOR B เติมคอลัมน์ Sum ของการบวกสองบิต",
        },
        circuit: circuit("A XOR B", { A: N.a, B: N.b }),
        answer: "0110",
      },
      {
        kind: "table",
        prompt: {
          en: "Half adder, Carry lamp: A AND B. Only 1 + 1 makes a carry.",
          th: "วงจรบวกครึ่ง โคมไฟ Carry: A AND B มีแค่ 1 + 1 ที่เกิดตัวทด",
        },
        circuit: circuit("A AND B", { A: N.a, B: N.b }),
        answer: "0001",
      },
      {
        kind: "gates",
        prompt: {
          en: "Full adder, Sum lamp. Sum is 1 when an odd number of A, B and Carry in are 1. Pick both gates.",
          th: "วงจรบวกเต็ม โคมไฟ Sum มีค่า 1 เมื่อ A, B และตัวทดเข้า เป็น 1 จำนวนคี่ตัว เลือกเกตทั้งสองช่อง",
        },
        circuit: circuit("(A ? B) ? C", { A: N.a, B: N.b, C: N.cin }),
        palette: ALL,
        target: "01101001",
        answer: { g1: "XOR", g2: "XOR" },
      },
      {
        kind: "gates",
        prompt: {
          en: "Full adder, Carry lamp. Carry out is 1 when at least two of A, B and Carry in are 1. Pick both gates.",
          th: "วงจรบวกเต็ม โคมไฟ Carry ตัวทดออกเป็น 1 เมื่อ A, B และตัวทดเข้า เป็น 1 อย่างน้อยสองตัว เลือกเกตทั้งสองช่อง",
        },
        circuit: circuit("(A ? B) OR (C AND (A ? B))", { A: N.a, B: N.b, C: N.cin }),
        palette: ["AND", "OR", "NAND", "NOR"],
        target: "00010111",
        answer: { g1: "AND", g2: "OR" },
      },
      {
        kind: "switches",
        prompt: {
          en: "This is the full adder's Carry circuit, adding 1 + 1 + 1. Make the Carry lamp go OFF with the fewest flips.",
          th: "นี่คือวงจร Carry ของวงจรบวกเต็ม กำลังบวก 1 + 1 + 1 ทำให้โคมไฟ Carry ดับโดยกดสวิตช์ให้น้อยที่สุด",
        },
        circuit: circuit("(A AND B) OR (C AND (A XOR B))", { A: N.a, B: N.b, C: N.cin }),
        start: switchesOn("ABC"),
        target: false,
        optimalFlips: 2,
      },
    ],
    intro: {
      en: "Boss time! Every CPU adds numbers with logic gates. Build the adders at the top of the bluff.",
      th: "ด่านบอส! ซีพียูทุกตัวบวกเลขด้วยเกตตรรกะ มาสร้างวงจรบวกบนยอดหน้าผากัน",
    },
    win: { en: "Your gates can add! That is the heart of an ALU.", th: "เกตของเราบวกเลขได้แล้ว! นี่คือหัวใจของ ALU" },
    lesson: {
      en: "Half adder: Sum = A XOR B, Carry = A AND B. A full adder adds a carry in too, so adders can be chained.",
      th: "วงจรบวกครึ่ง: Sum = A XOR B, Carry = A AND B วงจรบวกเต็มบวกตัวทดเข้าด้วย จึงนำมาต่อกันเป็นสายได้",
    },
    hints: [
      { en: "Write the sum in binary: 1 + 1 = 10, 1 + 1 + 1 = 11. The right bit is Sum, the left bit is Carry.", th: "เขียนผลบวกเป็นเลขฐานสอง: 1 + 1 = 10, 1 + 1 + 1 = 11 บิตขวาคือ Sum บิตซ้ายคือ Carry" },
      { en: "Sum is XOR, then XOR again with Carry in. Carry is 1 if A AND B, or if Carry in is 1 and at least one of A, B is 1.", th: "Sum คือ XOR แล้ว XOR อีกครั้งกับตัวทดเข้า Carry เป็น 1 ถ้า A AND B หรือถ้าตัวทดเข้าเป็น 1 และ A, B เป็น 1 อย่างน้อยหนึ่งตัว" },
      { en: "Answer: {answer}", th: "เฉลย: {answer}" },
    ],
  },
];
