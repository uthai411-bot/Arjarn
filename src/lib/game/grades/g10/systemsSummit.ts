// Grade 10 · Island 7 · Systems Summit (puzzle): CPU parts and registers (ALU, CU, PC, MAR, MDR,
// CIR, ACC), the fetch–decode–execute cycle traced on a tiny accumulator machine, clock speed /
// cores / cache, RAM vs ROM vs virtual memory, choosing secondary storage, embedded systems,
// operating systems and utility software (สสวท. ม.4 องค์ประกอบของระบบคอมพิวเตอร์; GCSE AQA 8525
// 3.4 / OCR J277 1.1, 1.2, 1.5). Units here: 1 GB = 1000 MB, 1 TB = 1000 GB.
// Every computable round has a `py`: the CPU rounds run a real fetch–decode–execute simulator.
import type { PuzzleLevelData, PuzzleTable } from "../../puzzleLevels";

/** Python: a tiny von Neumann accumulator machine. run(mem) returns one record per cycle. */
const SIM = `def run(mem):
    mem = dict(mem)
    pc, acc, cycles = 0, 0, []
    while True:
        mar = pc                 # fetch: PC -> MAR
        mdr = mem[mar]           # memory -> MDR
        pc += 1                  # PC + 1
        cir = mdr                # MDR -> CIR
        op, addr = cir           # decode
        if op == "LOAD":
            acc = mem[addr]
        elif op == "ADD":
            acc = acc + mem[addr]
        elif op == "STORE":
            mem[addr] = acc
        cycles.append({"mar": mar, "pc": pc, "acc": acc, "op": op, "mem": dict(mem)})
        if op == "HALT":
            return cycles
`;

const PROGRAM_1 = `${SIM}
PROG = {0: ("LOAD", 5), 1: ("ADD", 6), 2: ("STORE", 7), 3: ("HALT", 0), 5: 12, 6: 30, 7: 0}
cycles = run(PROG)
`;

const TABLE_1: PuzzleTable = {
  columns: ["Address", "Contents"],
  rows: [
    [0, "LOAD 5"],
    [1, "ADD 6"],
    [2, "STORE 7"],
    [3, "HALT"],
    [5, 12],
    [6, 30],
    [7, 0],
  ],
};

const PROGRAM_2 = `${SIM}
PROG = {0: ("LOAD", 5), 1: ("ADD", 6), 2: ("ADD", 6), 3: ("STORE", 7), 4: ("HALT", 0), 5: 9, 6: 4, 7: 0}
cycles = run(PROG)
`;

const TABLE_2: PuzzleTable = {
  columns: ["Address", "Contents"],
  rows: [
    [0, "LOAD 5"],
    [1, "ADD 6"],
    [2, "ADD 6"],
    [3, "STORE 7"],
    [4, "HALT"],
    [5, 9],
    [6, 4],
    [7, 0],
  ],
};

export const SYSTEMS_SUMMIT: PuzzleLevelData[] = [
  {
    id: "g10-sys-01-cpu-parts",
    title: { en: "Inside the CPU", th: "ภายในซีพียู" },
    difficulty: 1,
    learn: {
      title: { en: "The parts of the CPU", th: "ส่วนประกอบของซีพียู" },
      points: [
        { en: "The ALU (arithmetic logic unit) does maths and logic: add, subtract, compare, AND, OR.", th: "ALU (หน่วยคำนวณและตรรกะ) ทำงานคำนวณและตรรกะ: บวก ลบ เปรียบเทียบ AND OR" },
        { en: "The CU (control unit) decodes instructions and sends control signals to the other parts.", th: "CU (หน่วยควบคุม) ถอดรหัสคำสั่ง และส่งสัญญาณควบคุมไปยังส่วนอื่นๆ" },
        { en: "Registers are tiny, very fast stores inside the CPU: PC, MAR, MDR, CIR and the accumulator (ACC).", th: "รีจิสเตอร์คือที่เก็บข้อมูลจิ๋วและเร็วมากในซีพียู: PC, MAR, MDR, CIR และตัวสะสม (ACC)" },
        { en: "Von Neumann architecture: instructions and data are stored together in the same main memory.", th: "สถาปัตยกรรมฟอน นอยมันน์: คำสั่งและข้อมูลเก็บรวมกันในหน่วยความจำหลักเดียวกัน" },
      ],
      example: "Cache: fast memory inside the CPU\nthat keeps copies of data used often.\nIt is NOT a register.",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "Which part of the CPU adds numbers and compares values?", th: "ส่วนไหนของซีพียูที่บวกเลขและเปรียบเทียบค่า?" },
        options: ["ALU", "Control unit", "Program counter", "Cache"],
        answer: 0,
        explain: {
          en: "The arithmetic logic unit does calculations and logical comparisons, like 5 > 3.",
          th: "หน่วยคำนวณและตรรกะ (ALU) ทำการคำนวณและเปรียบเทียบเชิงตรรกะ เช่น 5 > 3",
        },
      },
      {
        kind: "choice",
        prompt: { en: "Which part decodes each instruction and controls how data moves?", th: "ส่วนไหนถอดรหัสคำสั่ง และควบคุมการเคลื่อนที่ของข้อมูล?" },
        options: ["Control unit", "ALU", "Accumulator", "Memory data register"],
        answer: 0,
        explain: {
          en: "The control unit is like a conductor. It decodes instructions and sends signals to everything else.",
          th: "หน่วยควบคุมเหมือนวาทยกร มันถอดรหัสคำสั่งและส่งสัญญาณไปสั่งส่วนอื่นทั้งหมด",
        },
      },
      {
        kind: "choice",
        prompt: { en: "Which register holds the address of the NEXT instruction to fetch?", th: "รีจิสเตอร์ไหนเก็บที่อยู่ (address) ของคำสั่ง ถัดไป ที่จะดึงมา?" },
        options: ["Program counter (PC)", "Memory address register (MAR)", "Memory data register (MDR)", "Accumulator (ACC)"],
        answer: 0,
        explain: {
          en: "The PC keeps track of where the program is up to. The MAR holds whichever address is being used right now.",
          th: "PC จำว่าโปรแกรมทำถึงไหนแล้ว ส่วน MAR เก็บที่อยู่ที่กำลังใช้งานอยู่ตอนนี้",
        },
      },
      {
        kind: "choice",
        prompt: { en: "What is the difference between the MAR and the MDR?", th: "MAR กับ MDR ต่างกันอย่างไร?" },
        options: [
          "MAR holds an address; MDR holds the data or instruction at that address",
          "MAR holds data; MDR holds an address",
          "MAR is in RAM; MDR is in the CPU",
          "MAR does maths; MDR decodes instructions",
        ],
        answer: 0,
        explain: {
          en: "The MAR says WHERE in memory. The MDR holds WHAT was read from, or will be written to, that place.",
          th: "MAR บอกว่า ที่ไหน ในหน่วยความจำ ส่วน MDR เก็บ สิ่งที่ อ่านมาจากที่นั้น หรือจะเขียนลงที่นั้น",
        },
      },
      {
        kind: "input",
        prompt: { en: "The PC holds 17. One instruction is fetched. What does the PC hold now?", th: "PC เก็บค่า 17 ดึงคำสั่งมาหนึ่งคำสั่ง ตอนนี้ PC เก็บค่าอะไร?" },
        answer: "18",
        explain: {
          en: "During the fetch, the PC goes up by 1, so it points at the next instruction.",
          th: "ระหว่างการดึงคำสั่ง PC เพิ่มขึ้น 1 จึงชี้ไปที่คำสั่งถัดไป",
        },
        py: "pc = 17\nmar = pc\npc = pc + 1\nprint(pc)",
      },
      {
        kind: "choice",
        prompt: { en: "In von Neumann architecture, where are the program's instructions kept?", th: "ในสถาปัตยกรรมฟอน นอยมันน์ คำสั่งของโปรแกรมเก็บไว้ที่ไหน?" },
        options: [
          "In main memory, together with the data",
          "In the ALU",
          "In a separate memory that data can never use",
          "Only on the hard disk",
        ],
        answer: 0,
        explain: {
          en: "The stored program idea: instructions and data share one memory, and the CPU fetches both the same way.",
          th: "แนวคิดโปรแกรมที่เก็บในหน่วยความจำ: คำสั่งและข้อมูลใช้หน่วยความจำเดียวกัน และซีพียูดึงทั้งสองแบบเดียวกัน",
        },
      },
    ],
    intro: {
      en: "Welcome to Systems Summit! Let's climb inside the CPU and meet the parts that run every program.",
      th: "ยินดีต้อนรับสู่ยอดเขาระบบคอมพิวเตอร์! มาปีนเข้าไปในซีพียู และรู้จักส่วนที่รันทุกโปรแกรมกัน",
    },
    win: { en: "You know every part of the CPU by name!", th: "เรารู้จักชื่อทุกส่วนของซีพียูแล้ว!" },
    lesson: {
      en: "The ALU calculates, the CU controls, and registers hold addresses and data inside the CPU.",
      th: "ALU คำนวณ CU ควบคุม และรีจิสเตอร์เก็บที่อยู่และข้อมูลไว้ในซีพียู",
    },
  },
  {
    id: "g10-sys-02-fde",
    title: { en: "Fetch, Decode, Execute", th: "ดึง ถอดรหัส ทำงาน" },
    difficulty: 2,
    learn: {
      title: { en: "The fetch–decode–execute cycle", th: "วงจรดึง–ถอดรหัส–ทำงาน" },
      points: [
        { en: "Fetch: the address in the PC goes to the MAR. The instruction comes back into the MDR. The PC adds 1.", th: "ดึงคำสั่ง (fetch): ที่อยู่ใน PC ถูกคัดลอกไป MAR คำสั่งถูกอ่านมาไว้ใน MDR แล้ว PC เพิ่ม 1" },
        { en: "The instruction is copied to the CIR (current instruction register).", th: "คำสั่งถูกคัดลอกไปไว้ใน CIR (รีจิสเตอร์คำสั่งปัจจุบัน)" },
        { en: "Decode: the CU works out what the instruction means.", th: "ถอดรหัส (decode): CU แปลว่าคำสั่งนั้นหมายถึงอะไร" },
        { en: "Execute: it is carried out, e.g. the ALU adds and the answer goes in the accumulator.", th: "ทำงาน (execute): ทำตามคำสั่ง เช่น ALU บวกเลขแล้วเก็บผลไว้ในตัวสะสม (ACC)" },
      ],
      example: "LOAD 9   → ACC = the value at address 9\nADD 9    → ACC = ACC + value at 9\nSTORE 9  → address 9 = ACC",
    },
    rounds: [
      {
        kind: "order",
        prompt: { en: "Put one cycle in order.", th: "เรียงขั้นตอนของหนึ่งรอบให้ถูก" },
        items: [
          "Copy the address in the PC to the MAR",
          "Read the instruction into the MDR and add 1 to the PC",
          "Copy the instruction from the MDR to the CIR",
          "The CU decodes the instruction",
          "Execute the instruction",
        ],
        explain: {
          en: "Fetch (PC → MAR → memory → MDR → CIR), then decode, then execute. Then it starts again.",
          th: "ดึงคำสั่ง (PC → MAR → หน่วยความจำ → MDR → CIR) แล้วถอดรหัส แล้วทำงาน จากนั้นเริ่มรอบใหม่",
        },
      },
      {
        kind: "input",
        prompt: { en: "This program starts with PC = 0. After LOAD 5 is executed, what is in the accumulator?", th: "โปรแกรมนี้เริ่มที่ PC = 0 หลังทำคำสั่ง LOAD 5 แล้ว ตัวสะสม (ACC) มีค่าเท่าไร?" },
        table: TABLE_1,
        answer: "12",
        explain: { en: "LOAD 5 copies the value at address 5 into the accumulator. Address 5 holds 12.", th: "LOAD 5 คัดลอกค่าที่ address 5 ไปไว้ในตัวสะสม address 5 เก็บค่า 12" },
        py: `${PROGRAM_1}print(cycles[0]["acc"])`,
      },
      {
        kind: "input",
        prompt: { en: "When the second instruction is fetched, which address is in the MAR?", th: "ตอนดึงคำสั่งที่สอง MAR เก็บ address อะไร?" },
        table: TABLE_1,
        answer: "1",
        explain: { en: "The PC moved from 0 to 1 during the first fetch. Now 1 is copied to the MAR to fetch ADD 6.", th: "PC เปลี่ยนจาก 0 เป็น 1 ตอนดึงคำสั่งแรก ตอนนี้ 1 จึงถูกคัดลอกไป MAR เพื่อดึง ADD 6" },
        py: `${PROGRAM_1}print(cycles[1]["mar"])`,
      },
      {
        kind: "input",
        prompt: { en: "When the program halts, what is stored at address 7?", th: "เมื่อโปรแกรมหยุด (HALT) address 7 เก็บค่าอะไร?" },
        table: TABLE_1,
        answer: "42",
        explain: { en: "LOAD 5 gives 12, ADD 6 gives 12 + 30 = 42, and STORE 7 writes 42 to address 7.", th: "LOAD 5 ได้ 12, ADD 6 ได้ 12 + 30 = 42 แล้ว STORE 7 เขียน 42 ลง address 7" },
        py: `${PROGRAM_1}print(cycles[-1]["mem"][7])`,
      },
      {
        kind: "input",
        prompt: { en: "How many fetch–decode–execute cycles run in total, counting HALT?", th: "วงจรดึง–ถอดรหัส–ทำงาน ทำทั้งหมดกี่รอบ นับ HALT ด้วย?" },
        table: TABLE_1,
        answer: "4",
        explain: { en: "One cycle per instruction: LOAD, ADD, STORE, HALT. Addresses 5 to 7 are data, so they are never fetched.", th: "หนึ่งรอบต่อหนึ่งคำสั่ง: LOAD, ADD, STORE, HALT ส่วน address 5 ถึง 7 เป็นข้อมูล จึงไม่ถูกดึงมาทำงาน" },
        py: `${PROGRAM_1}print(len(cycles))`,
      },
      {
        kind: "choice",
        prompt: { en: "During ADD 6, which part of the CPU actually does the adding?", th: "ระหว่างคำสั่ง ADD 6 ส่วนไหนของซีพียูเป็นตัวบวกเลขจริงๆ?" },
        options: ["ALU", "Control unit", "Program counter", "MAR"],
        answer: 0,
        explain: { en: "The CU decodes ADD and tells the ALU to add. The result goes into the accumulator.", th: "CU ถอดรหัส ADD แล้วสั่งให้ ALU บวก ผลลัพธ์ไปอยู่ในตัวสะสม" },
      },
    ],
    intro: {
      en: "The CPU repeats one cycle billions of times a second. Let's run a tiny program by hand.",
      th: "ซีพียูทำวงจรเดิมซ้ำหลายพันล้านครั้งต่อวินาที มาลองรันโปรแกรมจิ๋วด้วยมือกัน",
    },
    win: { en: "You ran the CPU by hand, one cycle at a time!", th: "เรารันซีพียูด้วยมือได้ ทีละรอบ!" },
    lesson: {
      en: "Fetch with the PC, MAR and MDR. Decode in the CU. Execute, often in the ALU. Repeat.",
      th: "ดึงคำสั่งด้วย PC, MAR และ MDR ถอดรหัสใน CU ทำงาน ซึ่งมักใช้ ALU แล้วทำซ้ำ",
    },
  },
  {
    id: "g10-sys-03-performance",
    title: { en: "Speed Factors", th: "ปัจจัยความเร็ว" },
    difficulty: 3,
    learn: {
      title: { en: "What makes a CPU faster?", th: "อะไรทำให้ซีพียูเร็วขึ้น?" },
      points: [
        { en: "Clock speed: cycles per second. 1 GHz = 1,000,000,000 cycles per second.", th: "ความเร็วสัญญาณนาฬิกา: จำนวนรอบต่อวินาที 1 GHz = 1,000,000,000 รอบต่อวินาที" },
        { en: "More cores run more tasks at once, but only if the work can be split.", th: "แกน (core) มากขึ้นทำงานได้หลายงานพร้อมกัน แต่ต้องแบ่งงานได้ด้วย" },
        { en: "Cache is small, fast memory in the CPU. A hit finds data in cache; a miss must go to slower RAM.", th: "แคชคือหน่วยความจำเล็กและเร็วในซีพียู hit คือเจอข้อมูลในแคช miss คือต้องไปเอาจาก RAM ที่ช้ากว่า" },
        { en: "Bigger cache means more hits, so less waiting for RAM.", th: "แคชใหญ่ขึ้น hit บ่อยขึ้น จึงรอ RAM น้อยลง" },
      ],
      example: "2 GHz for 3 seconds\n= 2,000,000,000 × 3\n= 6,000,000,000 cycles",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "A CPU runs at 3.2 GHz. How many clock cycles is that in one second?", th: "ซีพียูทำงานที่ 3.2 GHz หนึ่งวินาทีมีกี่รอบสัญญาณนาฬิกา?" },
        answer: "3200000000",
        accept: ["3.2 billion", "3200 million"],
        placeholder: { en: "cycles", th: "รอบ" },
        explain: { en: "Giga means a billion. 3.2 × 1,000,000,000 = 3,200,000,000 cycles every second.", th: "Giga แปลว่าพันล้าน 3.2 × 1,000,000,000 = 3,200,000,000 รอบทุกวินาที" },
        py: "print(round(3.2 * 10**9))",
      },
      {
        kind: "input",
        prompt: {
          en: "A video export is split into 4 equal parts. Each part takes 6 seconds on one core. With 3 cores, how many seconds does it take?",
          th: "งานส่งออกวิดีโอแบ่งเป็น 4 ส่วนเท่ากัน แต่ละส่วนใช้ 6 วินาทีบนหนึ่งแกน ถ้ามี 3 แกน ใช้เวลากี่วินาที?",
        },
        answer: "12",
        placeholder: { en: "seconds", th: "วินาที" },
        explain: {
          en: "3 parts run at once (6 s). The 4th part runs alone after them (6 s more). 12 seconds, not 8.",
          th: "3 ส่วนทำพร้อมกัน (6 วินาที) ส่วนที่ 4 ทำต่อทีหลังคนเดียว (อีก 6 วินาที) รวม 12 วินาที ไม่ใช่ 8",
        },
        hint: { en: "Fill the cores in rounds. How many rounds do 4 parts need on 3 cores?", th: "ใส่งานลงแกนทีละรอบ งาน 4 ส่วนบน 3 แกนต้องใช้กี่รอบ?" },
        py: "parts, secs, cores = 4, 6, 3\nrounds = 0\nleft = parts\nwhile left > 0:\n    left -= cores\n    rounds += 1\nprint(rounds * secs)",
      },
      {
        kind: "choice",
        prompt: { en: "A program can only do one step after another. It cannot be split. Which upgrade helps it most?", th: "โปรแกรมหนึ่งทำงานได้ทีละขั้นต่อกันเท่านั้น แบ่งงานไม่ได้ อัปเกรดแบบไหนช่วยได้มากที่สุด?" },
        options: ["A faster clock speed", "More cores", "A bigger hard disk", "A higher screen resolution"],
        answer: 0,
        explain: { en: "Extra cores would sit idle. A faster clock runs every step of that one task sooner.", th: "แกนที่เพิ่มมาจะว่างเปล่า แต่สัญญาณนาฬิกาที่เร็วขึ้นทำทุกขั้นของงานนั้นเสร็จเร็วขึ้น" },
      },
      {
        kind: "input",
        prompt: {
          en: "A cache hit takes 2 ns. A miss takes 100 ns. A program reads memory 100 times and 90 are hits. Total time in ns?",
          th: "cache hit ใช้ 2 ns ส่วน miss ใช้ 100 ns โปรแกรมอ่านหน่วยความจำ 100 ครั้ง เป็น hit 90 ครั้ง ใช้เวลารวมกี่ ns?",
        },
        answer: "1180",
        placeholder: { en: "nanoseconds", th: "นาโนวินาที" },
        explain: {
          en: "90 × 2 = 180 ns for hits, plus 10 × 100 = 1000 ns for misses. 1180 ns, versus 10,000 ns with no cache.",
          th: "hit: 90 × 2 = 180 ns บวก miss: 10 × 100 = 1000 ns รวม 1180 ns เทียบกับ 10,000 ns ถ้าไม่มีแคช",
        },
        py: "reads, hits = 100, 90\nprint(hits * 2 + (reads - hits) * 100)",
      },
      {
        kind: "order",
        prompt: { en: "Order these from fastest to slowest to read.", th: "เรียงจากอ่านเร็วที่สุดไปช้าที่สุด" },
        items: ["Registers", "Cache", "RAM", "Solid state drive (SSD)", "Hard disk drive (HDD)"],
        explain: {
          en: "The closer to the ALU, the faster and smaller. Registers and cache are in the CPU; RAM is main memory; drives are secondary storage.",
          th: "ยิ่งใกล้ ALU ยิ่งเร็วแต่ยิ่งเล็ก รีจิสเตอร์และแคชอยู่ในซีพียู RAM คือหน่วยความจำหลัก ไดรฟ์คือหน่วยเก็บข้อมูลสำรอง",
        },
        py: '# typical read times in nanoseconds\nns = {"Registers": 0.3, "Cache": 2, "RAM": 80, "Solid state drive (SSD)": 50_000, "Hard disk drive (HDD)": 5_000_000}\nfor name in sorted(ns, key=ns.get):\n    print(name)',
      },
    ],
    intro: {
      en: "Two laptops, two prices. Which is really faster? Let's measure clock speed, cores and cache.",
      th: "โน้ตบุ๊กสองเครื่อง ราคาต่างกัน เครื่องไหนเร็วกว่าจริงๆ? มาวัดสัญญาณนาฬิกา แกน และแคชกัน",
    },
    win: { en: "You can explain CPU speed like an engineer!", th: "เราอธิบายความเร็วซีพียูได้เหมือนวิศวกรแล้ว!" },
    lesson: {
      en: "Faster clocks do more cycles, more cores help only split work, and more cache means fewer slow trips to RAM.",
      th: "สัญญาณนาฬิกาเร็วขึ้นทำรอบได้มากขึ้น แกนมากขึ้นช่วยเฉพาะงานที่แบ่งได้ และแคชมากขึ้นทำให้ไป RAM ที่ช้าน้อยครั้งลง",
    },
  },
  {
    id: "g10-sys-04-memory-storage",
    title: { en: "Memory and Storage", th: "หน่วยความจำและหน่วยเก็บข้อมูล" },
    difficulty: 4,
    learn: {
      title: { en: "Primary memory and secondary storage", th: "หน่วยความจำหลักและหน่วยเก็บข้อมูลสำรอง" },
      points: [
        { en: "RAM is volatile: it loses its contents when the power goes off. It holds running programs and data.", th: "RAM เป็นหน่วยความจำแบบลบเลือนได้ (volatile): ไฟดับข้อมูลหาย ใช้เก็บโปรแกรมและข้อมูลที่กำลังทำงาน" },
        { en: "ROM is non-volatile and read-only. It holds the start-up instructions (the BIOS).", th: "ROM ไม่ลบเลือน (non-volatile) และอ่านได้อย่างเดียว ใช้เก็บคำสั่งเริ่มระบบ (BIOS)" },
        { en: "Virtual memory: when RAM is full, part of the drive is used as extra RAM. It is much slower.", th: "หน่วยความจำเสมือน: เมื่อ RAM เต็ม จะใช้พื้นที่บางส่วนของไดรฟ์เป็น RAM เพิ่ม ซึ่งช้ากว่ามาก" },
        { en: "Secondary storage is magnetic (HDD), optical (CD, DVD, Blu-ray) or solid state (SSD, USB, SD card).", th: "หน่วยเก็บข้อมูลสำรองมีแบบแม่เหล็ก (HDD) แบบแสง (CD, DVD, Blu-ray) และแบบโซลิดสเตต (SSD, USB, SD card)" },
      ],
      example: "Choose storage by:\ncapacity · speed · cost per GB\nportability · durability · reliability",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "Which memory keeps the start-up instructions safe when the power is off?", th: "หน่วยความจำแบบไหนเก็บคำสั่งเริ่มระบบไว้ได้แม้ไฟดับ?" },
        options: ["ROM", "RAM", "Cache", "Virtual memory"],
        answer: 0,
        explain: { en: "ROM is non-volatile and cannot be changed by normal programs, so the BIOS is safe there.", th: "ROM ไม่ลบเลือนและโปรแกรมทั่วไปแก้ไขไม่ได้ BIOS จึงปลอดภัยที่นั่น" },
      },
      {
        kind: "input",
        prompt: {
          en: "A laptop has 8 GB of RAM. The OS uses 3 GB, a browser 2.5 GB and a game 4 GB. How many GB must go into virtual memory?",
          th: "โน้ตบุ๊กมี RAM 8 GB ระบบปฏิบัติการใช้ 3 GB เบราว์เซอร์ 2.5 GB และเกม 4 GB ต้องใช้หน่วยความจำเสมือนกี่ GB?",
        },
        answer: "1.5",
        placeholder: { en: "GB", th: "GB" },
        explain: { en: "3 + 2.5 + 4 = 9.5 GB is needed, but only 8 GB fits in RAM. 1.5 GB is swapped out to the drive.", th: "ต้องใช้ 3 + 2.5 + 4 = 9.5 GB แต่ RAM มีแค่ 8 GB อีก 1.5 GB จึงถูกย้ายไปไว้บนไดรฟ์" },
        py: "need = 3 + 2.5 + 4\nprint(max(0, need - 8))",
      },
      {
        kind: "choice",
        prompt: { en: "Why does a computer slow down when it uses a lot of virtual memory?", th: "ทำไมคอมพิวเตอร์ช้าลงเมื่อใช้หน่วยความจำเสมือนมาก?" },
        options: [
          "Data keeps moving between RAM and the much slower drive",
          "The CPU clock speed goes down",
          "Virtual memory deletes files to make space",
          "The ROM fills up",
        ],
        answer: 0,
        explain: { en: "Swapping pages in and out of secondary storage takes far longer than reading RAM. Too much swapping is called thrashing.", th: "การสลับข้อมูลเข้าออกหน่วยเก็บข้อมูลสำรองใช้เวลานานกว่าอ่าน RAM มาก ถ้าสลับมากเกินไปเรียกว่า thrashing" },
      },
      {
        kind: "choice",
        prompt: {
          en: "The school wants to archive 20 TB of old CCTV video as cheaply as possible. Which storage has the lowest cost per GB?",
          th: "โรงเรียนอยากเก็บวิดีโอกล้องวงจรปิดเก่า 20 TB ให้ถูกที่สุด หน่วยเก็บข้อมูลแบบไหนมีราคาต่อ GB ต่ำที่สุด?",
        },
        table: {
          columns: ["Storage", "Capacity", "Price (baht)"],
          rows: [
            ["Hard disk drive", "4 TB", 3600],
            ["Solid state drive", "2 TB", 4400],
            ["Blu-ray disc", "25 GB", 30],
          ],
        },
        options: ["Hard disk drive", "Solid state drive", "Blu-ray disc"],
        answer: 0,
        explain: {
          en: "Per GB: HDD 0.9 baht, Blu-ray 1.2 baht, SSD 2.2 baht. Magnetic storage is the cheapest for big archives.",
          th: "ราคาต่อ GB: HDD 0.9 บาท, Blu-ray 1.2 บาท, SSD 2.2 บาท หน่วยเก็บแบบแม่เหล็กถูกที่สุดสำหรับคลังข้อมูลขนาดใหญ่",
        },
        hint: { en: "Divide the price by the capacity in GB (1 TB = 1000 GB).", th: "นำราคามาหารด้วยความจุเป็น GB (1 TB = 1000 GB)" },
        py: 'cost = {"Hard disk drive": 3600 / 4000, "Solid state drive": 4400 / 2000, "Blu-ray disc": 30 / 25}\nprint(min(cost, key=cost.get))',
      },
      {
        kind: "choice",
        prompt: { en: "A drone films a school sports day. Its storage gets shaken a lot and must be light. Which type is best?", th: "โดรนถ่ายวิดีโองานกีฬาสีโรงเรียน หน่วยเก็บข้อมูลถูกเขย่าบ่อยและต้องเบา แบบไหนดีที่สุด?" },
        options: ["Solid state (SD card)", "Magnetic (hard disk drive)", "Optical (DVD)"],
        answer: 0,
        explain: { en: "Solid state has no moving parts, so it is durable, light and uses little power. A hard disk's spinning platter could be damaged.", th: "โซลิดสเตตไม่มีชิ้นส่วนเคลื่อนที่ จึงทนทาน เบา และใช้ไฟน้อย จานหมุนของฮาร์ดดิสก์อาจเสียหายได้" },
      },
      {
        kind: "input",
        prompt: { en: "How many 4 MB photos fit on a 64 GB SD card? (1 GB = 1000 MB)", th: "การ์ด SD 64 GB เก็บรูปขนาด 4 MB ได้กี่รูป? (1 GB = 1000 MB)" },
        answer: "16000",
        placeholder: { en: "photos", th: "รูป" },
        explain: { en: "64 GB = 64,000 MB. 64,000 ÷ 4 = 16,000 photos.", th: "64 GB = 64,000 MB แล้ว 64,000 ÷ 4 = 16,000 รูป" },
        py: "print(64 * 1000 // 4)",
      },
    ],
    intro: {
      en: "Where does your work live while you play, and after you switch off? Let's sort memory from storage.",
      th: "งานของเราอยู่ที่ไหนตอนที่ใช้งาน และหลังปิดเครื่อง? มาแยกหน่วยความจำกับหน่วยเก็บข้อมูลกัน",
    },
    win: { en: "You picked the right memory and storage every time!", th: "เราเลือกหน่วยความจำและหน่วยเก็บข้อมูลได้ถูกทุกข้อ!" },
    lesson: {
      en: "RAM is volatile working memory, ROM keeps the boot code, virtual memory is slow overflow, and storage is chosen by cost, speed and durability.",
      th: "RAM คือหน่วยความจำทำงานที่ลบเลือนได้ ROM เก็บโค้ดเริ่มระบบ หน่วยความจำเสมือนคือที่สำรองที่ช้า และเลือกหน่วยเก็บข้อมูลตามราคา ความเร็ว และความทนทาน",
    },
  },
  {
    id: "g10-sys-05-summit",
    title: { en: "System Summit Challenge", th: "ภารกิจพิชิตยอดเขาระบบ" },
    difficulty: 5,
    boss: true,
    learn: {
      title: { en: "Systems software and embedded systems", th: "ซอฟต์แวร์ระบบและระบบฝังตัว" },
      points: [
        { en: "An embedded system is a computer built into a device to do one job, like a microwave's controller.", th: "ระบบฝังตัว (embedded system) คือคอมพิวเตอร์ที่ฝังในอุปกรณ์เพื่อทำงานเฉพาะอย่าง เช่น ตัวควบคุมไมโครเวฟ" },
        { en: "The operating system manages memory, processes (multitasking), files, users and peripherals (with drivers).", th: "ระบบปฏิบัติการจัดการหน่วยความจำ โปรเซส (การทำงานหลายงาน) ไฟล์ ผู้ใช้ และอุปกรณ์ต่อพ่วง (ผ่านไดรเวอร์)" },
        { en: "Utility software keeps the computer healthy: backup, compression, encryption, defragmentation.", th: "ซอฟต์แวร์อรรถประโยชน์ดูแลเครื่อง: สำรองข้อมูล บีบอัด เข้ารหัส และจัดเรียงข้อมูลบนดิสก์ (defrag)" },
      ],
      example: "Embedded: traffic lights, a rice cooker,\na car's anti-lock brakes.\nNot embedded: a laptop (many jobs).",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "Which one is an embedded system?", th: "ข้อไหนเป็นระบบฝังตัว?" },
        options: [
          "The controller inside a washing machine",
          "A desktop PC in the computer lab",
          "A web browser",
          "A USB flash drive",
        ],
        answer: 0,
        explain: { en: "It is a small computer inside a bigger device, doing one dedicated job. A PC is general purpose.", th: "มันคือคอมพิวเตอร์เล็กๆ ในอุปกรณ์ที่ใหญ่กว่า ทำงานเฉพาะอย่างเดียว ส่วน PC เป็นเครื่องอเนกประสงค์" },
      },
      {
        kind: "choice",
        prompt: { en: "You plug a new printer into a school PC. What does the OS need to talk to it?", th: "เสียบเครื่องพิมพ์ใหม่เข้ากับคอมพิวเตอร์โรงเรียน ระบบปฏิบัติการต้องใช้อะไรเพื่อสื่อสารกับมัน?" },
        options: ["A device driver", "A compiler", "More cache", "A defragmenter"],
        answer: 0,
        explain: { en: "A driver translates between the OS and that exact device. Managing peripherals is an OS job.", th: "ไดรเวอร์แปลคำสั่งระหว่างระบบปฏิบัติการกับอุปกรณ์รุ่นนั้น การจัดการอุปกรณ์ต่อพ่วงเป็นหน้าที่ของ OS" },
      },
      {
        kind: "choice",
        prompt: { en: "Music, a browser and a game all run at once on one core. How does the OS manage that?", th: "เพลง เบราว์เซอร์ และเกมทำงานพร้อมกันบนแกนเดียว ระบบปฏิบัติการจัดการอย่างไร?" },
        options: [
          "It gives each process short turns on the CPU, very quickly",
          "It runs all three in the ALU at the same moment",
          "It stores them in ROM",
          "It compresses two of them until the first one ends",
        ],
        answer: 0,
        explain: { en: "Multitasking: the OS schedules processes in tiny time slices, so they all seem to run together.", th: "การทำงานหลายงาน: OS จัดคิวให้แต่ละโปรเซสได้ใช้ซีพียูทีละช่วงสั้นๆ จึงดูเหมือนทำพร้อมกัน" },
      },
      {
        kind: "choice",
        prompt: { en: "Why should you NOT defragment a solid state drive?", th: "ทำไม ไม่ควร จัดเรียงข้อมูล (defrag) บนไดรฟ์โซลิดสเตต?" },
        options: [
          "It gives no speed gain and adds wear to the SSD",
          "It deletes all the files",
          "SSDs are optical, not magnetic",
          "Only ROM can be defragmented",
        ],
        answer: 0,
        explain: { en: "Defrag helps a hard disk's moving head. An SSD reads any place equally fast, and extra writes wear it out.", th: "defrag ช่วยหัวอ่านที่ต้องเคลื่อนที่ของฮาร์ดดิสก์ แต่ SSD อ่านทุกตำแหน่งเร็วเท่ากัน และการเขียนเพิ่มทำให้เสื่อมเร็ว" },
      },
      {
        kind: "input",
        prompt: { en: "The washing machine's CPU runs this program from PC = 0. What is stored at address 7 when it halts?", th: "ซีพียูของเครื่องซักผ้ารันโปรแกรมนี้โดยเริ่มที่ PC = 0 เมื่อหยุด address 7 เก็บค่าอะไร?" },
        table: TABLE_2,
        answer: "17",
        explain: { en: "LOAD 5 gives 9. ADD 6 twice gives 9 + 4 + 4 = 17. STORE 7 writes 17.", th: "LOAD 5 ได้ 9 แล้ว ADD 6 สองครั้งได้ 9 + 4 + 4 = 17 จากนั้น STORE 7 เขียน 17 ลงไป" },
        py: `${PROGRAM_2}print(cycles[-1]["mem"][7])`,
      },
      {
        kind: "input",
        prompt: { en: "In that program, what is in the PC just after STORE 7 is fetched?", th: "ในโปรแกรมนั้น PC มีค่าเท่าไรทันทีหลังดึงคำสั่ง STORE 7?" },
        table: TABLE_2,
        answer: "4",
        explain: { en: "STORE 7 is at address 3. Fetching it adds 1 to the PC, so the PC now points at 4 (HALT).", th: "STORE 7 อยู่ที่ address 3 เมื่อดึงมา PC บวก 1 ตอนนี้ PC จึงชี้ไปที่ 4 (HALT)" },
        py: `${PROGRAM_2}print([c["pc"] for c in cycles if c["op"] == "STORE"][0])`,
      },
    ],
    intro: {
      en: "Boss time! From the chip inside a washing machine to the OS on your laptop, show everything you know.",
      th: "ด่านบอส! ตั้งแต่ชิปในเครื่องซักผ้าไปจนถึงระบบปฏิบัติการในโน้ตบุ๊ก แสดงทุกอย่างที่เรารู้ออกมา",
    },
    win: { en: "You reached the Systems Summit!", th: "เราพิชิตยอดเขาระบบคอมพิวเตอร์ได้แล้ว!" },
    lesson: {
      en: "Hardware runs the fetch–decode–execute cycle; the OS and utilities manage it all; embedded systems do one job well.",
      th: "ฮาร์ดแวร์ทำวงจรดึง–ถอดรหัส–ทำงาน ระบบปฏิบัติการและซอฟต์แวร์อรรถประโยชน์คอยจัดการทั้งหมด ส่วนระบบฝังตัวทำงานเดียวให้ดี",
    },
  },
];
