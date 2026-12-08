// Grade 12 · Island 7 · Assembly Anchorage: Little Man Computer assembly — sequence, memory,
// branching, loops, counters and a sentinel-controlled loop (A-level CS: assembly language,
// the fetch–decode–execute cycle, registers, addressing).
import { answerHint } from "../../lmcLevels.ts";
import type { LmcLevelData } from "../../lmcLevels";

const ADD_TWO = `        INP
        STA FIRST
        INP
        ADD FIRST
        OUT
        HLT
FIRST   DAT`;

const LARGER = `        INP
        STA A
        INP
        SUB A
        BRP BBIG
        LDA A
        OUT
        HLT
BBIG    ADD A
        OUT
        HLT
A       DAT`;

const COUNTDOWN = `        INP
LOOP    OUT
        SUB ONE
        BRP LOOP
        HLT
ONE     DAT 1`;

const MULTIPLY = `        INP
        STA A
        INP
        STA B
LOOP    LDA B
        BRZ DONE
        SUB ONE
        STA B
        LDA RES
        ADD A
        STA RES
        BRA LOOP
DONE    LDA RES
        OUT
        HLT
A       DAT
B       DAT
RES     DAT
ONE     DAT 1`;

const TOTAL_MAX = `LOOP    INP
        BRZ DONE
        STA X
        ADD TOTAL
        STA TOTAL
        LDA X
        SUB MAX
        BRP NEWMAX
        BRA LOOP
NEWMAX  LDA X
        STA MAX
        BRA LOOP
DONE    LDA TOTAL
        OUT
        LDA MAX
        OUT
        HLT
X       DAT
TOTAL   DAT
MAX     DAT`;

export const ASSEMBLY_ANCHORAGE: LmcLevelData[] = [
  {
    id: "g12-lmc-01-add",
    title: { en: "Cargo Count", th: "นับสินค้าขึ้นเรือ" },
    difficulty: 1,
    learn: {
      title: { en: "The Little Man Computer", th: "คอมพิวเตอร์มนุษย์ตัวจิ๋ว (LMC)" },
      points: [
        { en: "LMC has 100 mailboxes (memory), one accumulator (a register for working) and a program counter.", th: "LMC มีช่องจดหมาย 100 ช่อง (หน่วยความจำ) แอคคิวมูเลเตอร์หนึ่งตัว (รีจิสเตอร์ไว้คำนวณ) และตัวนับโปรแกรม" },
        { en: "INP reads a number into the accumulator. OUT prints it. HLT stops.", th: "INP อ่านตัวเลขเข้าแอคคิวมูเลเตอร์ OUT แสดงผล และ HLT หยุดทำงาน" },
        { en: "STA X stores the accumulator in mailbox X. ADD X adds mailbox X to it. SUB X subtracts.", th: "STA X เก็บค่าแอคคิวมูเลเตอร์ไว้ในช่อง X  ADD X บวกค่าในช่อง X  และ SUB X ลบ" },
        { en: "X DAT reserves a mailbox called X. Put DAT lines after HLT, so they are never run.", th: "X DAT จองช่องชื่อ X ไว้ ให้วาง DAT ไว้หลัง HLT จะได้ไม่ถูกรันเป็นคำสั่ง" },
      ],
      example: "// Output first − second\n        INP\n        STA FIRST\n        INP\n        STA SECOND\n        LDA FIRST\n        SUB SECOND\n        OUT\n        HLT\nFIRST   DAT\nSECOND  DAT",
    },
    task: {
      en: "Two boats arrive with crates. Read the two numbers, then output their total.\nInputs 3 and 4 output 7.",
      th: "เรือสองลำมาพร้อมลังสินค้า อ่านตัวเลขสองจำนวน แล้วแสดงผลรวม\nป้อน 3 กับ 4 ต้องแสดง 7",
    },
    starter: "// Add two numbers\nINP\nOUT\nHLT\n",
    tests: [
      { inputs: [3, 4], outputs: [7] },
      { inputs: [10, 25], outputs: [35] },
      { inputs: [0, 0], outputs: [0] },
      { inputs: [123, 456], outputs: [579], hidden: true },
      { inputs: [999, 0], outputs: [999], hidden: true },
      { inputs: [0, 250], outputs: [250], hidden: true },
    ],
    reference: ADD_TWO,
    wrongs: [
      "        INP\n        INP\n        ADD FIRST\n        OUT\n        HLT\nFIRST   DAT",
      "        INP\n        OUT\n        INP\n        OUT\n        HLT",
      "        INP\n        STA FIRST\n        INP\n        SUB FIRST\n        OUT\n        HLT\nFIRST   DAT",
    ],
    optimalLines: 7,
    intro: {
      en: "Welcome to Assembly Anchorage! Here the computer is a tiny worker with 100 mailboxes. Let's give him instructions.",
      th: "ยินดีต้อนรับสู่ท่าเรือแอสเซมบลี! ที่นี่คอมพิวเตอร์คือคนงานตัวจิ๋วกับช่องจดหมาย 100 ช่อง มาสั่งงานเขากัน",
    },
    win: { en: "Crates counted! You stored a value in memory and added it back.", th: "นับลังเสร็จแล้ว! เราเก็บค่าไว้ในหน่วยความจำแล้วดึงมาบวก" },
    lesson: {
      en: "The accumulator holds one number at a time. To keep a value for later, STA it into a mailbox.",
      th: "แอคคิวมูเลเตอร์เก็บได้ทีละหนึ่งค่า ถ้าอยากเก็บไว้ใช้ทีหลัง ต้อง STA ลงช่องความจำ",
    },
    hints: [
      { en: "The second INP overwrites the accumulator. Store the first number before reading the second.", th: "INP ครั้งที่สองจะเขียนทับแอคคิวมูเลเตอร์ ต้องเก็บเลขแรกก่อนอ่านเลขที่สอง" },
      { en: "INP, STA FIRST, INP, ADD FIRST, OUT, HLT, and a FIRST DAT line at the end.", th: "INP, STA FIRST, INP, ADD FIRST, OUT, HLT และบรรทัด FIRST DAT ไว้ท้ายสุด" },
      answerHint(ADD_TWO),
    ],
  },
  {
    id: "g12-lmc-02-larger",
    title: { en: "Bigger Catch", th: "ปลาที่จับได้มากกว่า" },
    difficulty: 2,
    learn: {
      title: { en: "Branching with BRP and BRZ", th: "การแตกแขนงด้วย BRP และ BRZ" },
      points: [
        { en: "BRA L always jumps to the line labelled L. BRZ L jumps if the accumulator is zero.", th: "BRA L กระโดดไปบรรทัดที่มีป้าย L เสมอ  BRZ L กระโดดเมื่อแอคคิวมูเลเตอร์เป็นศูนย์" },
        { en: "BRP L jumps if the accumulator is zero or positive. That is how LMC compares.", th: "BRP L กระโดดเมื่อแอคคิวมูเลเตอร์เป็นศูนย์หรือบวก นี่คือวิธีเปรียบเทียบของ LMC" },
        { en: "To compare A and B, work out B − A. If it is not negative, B is at least as big.", th: "จะเทียบ A กับ B ให้คำนวณ B − A ถ้าไม่ติดลบ แปลว่า B มากกว่าหรือเท่ากับ A" },
        { en: "A label is a name at the start of a line. Branches jump to it.", th: "ป้ายคือชื่อที่อยู่หน้าบรรทัด คำสั่งกระโดดจะกระโดดมาที่นี่" },
      ],
      example: "// Output 1 if the input is 10 or more, else 0\n        INP\n        SUB TEN\n        BRP BIG\n        LDA ZERO\n        OUT\n        HLT\nBIG     LDA ONE\n        OUT\n        HLT\nTEN     DAT 10\nONE     DAT 1\nZERO    DAT 0",
    },
    task: {
      en: "Two fishing boats report their catch. Read both numbers and output the LARGER one. If they are equal, output that number.",
      th: "เรือประมงสองลำรายงานปลาที่จับได้ อ่านตัวเลขทั้งสองแล้วแสดงตัวที่มากกว่า ถ้าเท่ากันก็แสดงตัวเลขนั้น",
    },
    starter: "// Output the larger input\n        INP\n        STA A\n        INP\n        OUT\n        HLT\nA       DAT\n",
    tests: [
      { inputs: [3, 8], outputs: [8] },
      { inputs: [9, 2], outputs: [9] },
      { inputs: [5, 5], outputs: [5] },
      { inputs: [0, 7], outputs: [7], hidden: true },
      { inputs: [400, 399], outputs: [400], hidden: true },
      { inputs: [0, 0], outputs: [0], hidden: true },
      { inputs: [999, 1], outputs: [999], hidden: true },
    ],
    reference: LARGER,
    wrongs: [
      LARGER.replace("BRP BBIG", "BRZ BBIG"),
      LARGER.replace("BBIG    ADD A\n", "BBIG    OUT\n").replace("        OUT\n        HLT\nA", "        HLT\nA"),
      "        INP\n        STA A\n        INP\n        SUB A\n        BRP BBIG\n        ADD A\n        OUT\n        HLT\nBBIG    LDA A\n        OUT\n        HLT\nA       DAT",
    ],
    optimalLines: 12,
    intro: {
      en: "The harbour master wants to know the bigger catch of the day. Teach the Little Man to compare!",
      th: "นายท่าเรืออยากรู้ว่าวันนี้เรือไหนจับปลาได้มากกว่า สอนมนุษย์จิ๋วให้เปรียบเทียบกัน!",
    },
    win: { en: "Compared! Subtract, then branch on the sign. That is how CPUs make decisions.", th: "เปรียบเทียบได้แล้ว! ลบกันแล้วแตกแขนงตามเครื่องหมาย นี่คือวิธีที่ CPU ตัดสินใจ" },
    lesson: {
      en: "Assembly has no if. You subtract, test the result with BRP or BRZ, and jump to a label.",
      th: "แอสเซมบลีไม่มีคำสั่ง if เราต้องลบ ตรวจผลด้วย BRP หรือ BRZ แล้วกระโดดไปที่ป้าย",
    },
    hints: [
      { en: "Store the first number as A. After the second INP, SUB A gives second − first.", th: "เก็บเลขแรกเป็น A หลัง INP ครั้งที่สอง ใช้ SUB A จะได้ เลขที่สอง − เลขแรก" },
      { en: "BRP jumps when second − first ≥ 0. There, ADD A turns the difference back into the second number.", th: "BRP กระโดดเมื่อ เลขที่สอง − เลขแรก ≥ 0 ที่ปลายทาง ใช้ ADD A ทำให้ผลต่างกลับเป็นเลขที่สอง" },
      answerHint(LARGER),
    ],
  },
  {
    id: "g12-lmc-03-countdown",
    title: { en: "Launch Countdown", th: "นับถอยหลังปล่อยเรือ" },
    difficulty: 3,
    learn: {
      title: { en: "Loops: jump backwards", th: "การวนซ้ำ: กระโดดย้อนกลับ" },
      points: [
        { en: "A loop is a branch that jumps back to an earlier label.", th: "ลูปคือการกระโดดย้อนกลับไปที่ป้ายก่อนหน้า" },
        { en: "Every loop needs a way out: a value that changes, and a branch that stops jumping back.", th: "ทุกลูปต้องมีทางออก: ค่าที่เปลี่ยนไปเรื่อยๆ และการกระโดดที่หยุดย้อนกลับ" },
        { en: "Constants live in DAT lines too: ONE DAT 1 makes a mailbox holding 1.", th: "ค่าคงที่ก็เก็บใน DAT ได้: ONE DAT 1 สร้างช่องที่เก็บเลข 1" },
        { en: "Each pass round the loop is many fetch–decode–execute cycles.", th: "วนลูปหนึ่งรอบคือหลายรอบของวงจร ดึงคำสั่ง–ถอดรหัส–ทำงาน" },
      ],
      example: "// Output 1, 2, 3 then stop\nLOOP    LDA N\n        ADD ONE\n        STA N\n        OUT\n        SUB THREE\n        BRZ DONE\n        BRA LOOP\nDONE    HLT\nN       DAT 0\nONE     DAT 1\nTHREE   DAT 3",
    },
    task: {
      en: "The boat launch counts down. Read a number n, then output n, n−1, … down to 0.\nInput 3 outputs 3, 2, 1, 0.",
      th: "การปล่อยเรือต้องนับถอยหลัง อ่านตัวเลข n แล้วแสดง n, n−1, … ลงไปจนถึง 0\nป้อน 3 ต้องแสดง 3, 2, 1, 0",
    },
    starter: "// Count down to 0\n        INP\n        OUT\n        HLT\n",
    tests: [
      { inputs: [3], outputs: [3, 2, 1, 0] },
      { inputs: [1], outputs: [1, 0] },
      { inputs: [0], outputs: [0] },
      { inputs: [5], outputs: [5, 4, 3, 2, 1, 0], hidden: true },
      { inputs: [10], outputs: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0], hidden: true },
    ],
    reference: COUNTDOWN,
    wrongs: [
      COUNTDOWN.replace("BRP LOOP", "BRZ LOOP"),
      "        INP\nLOOP    BRZ END\n        OUT\n        SUB ONE\n        BRA LOOP\nEND     HLT\nONE     DAT 1",
      COUNTDOWN.replace("ONE     DAT 1", "ONE     DAT"),
    ],
    optimalLines: 6,
    intro: {
      en: "The festival boat race starts with a countdown. Make the Little Man count down to zero!",
      th: "การแข่งเรือในงานเทศกาลเริ่มด้วยการนับถอยหลัง ให้มนุษย์จิ๋วนับถอยหลังจนถึงศูนย์กัน!",
    },
    win: { en: "3, 2, 1, 0, go! BRP loops back while the count is not negative.", th: "3, 2, 1, 0 ไป! BRP วนกลับไปตราบใดที่ตัวนับยังไม่ติดลบ" },
    lesson: {
      en: "Output first, then subtract, then BRP back. The loop ends the moment the value goes below zero.",
      th: "แสดงผลก่อน แล้วลบ แล้ว BRP ย้อนกลับ ลูปจบทันทีที่ค่าติดลบ",
    },
    hints: [
      { en: "Put a label on the OUT line. After OUT, subtract 1 using a ONE DAT 1 mailbox.", th: "ติดป้ายที่บรรทัด OUT หลัง OUT ให้ลบ 1 โดยใช้ช่อง ONE DAT 1" },
      { en: "BRP jumps back while the value is 0 or more, so 0 is still printed. Then HLT.", th: "BRP กระโดดกลับเมื่อค่ายังเป็น 0 ขึ้นไป เลข 0 จึงยังถูกแสดง แล้วค่อย HLT" },
      answerHint(COUNTDOWN),
    ],
  },
  {
    id: "g12-lmc-04-multiply",
    title: { en: "Crate Stacks", th: "กองลังสินค้า" },
    difficulty: 4,
    learn: {
      title: { en: "Counters: multiply by repeated addition", th: "ตัวนับ: คูณด้วยการบวกซ้ำ" },
      points: [
        { en: "LMC has no multiply instruction. A × B is A added B times.", th: "LMC ไม่มีคำสั่งคูณ A × B คือการบวก A ซ้ำ B ครั้ง" },
        { en: "Keep a counter in memory. Each pass: test it, take 1 off, store it back.", th: "เก็บตัวนับไว้ในหน่วยความจำ ทุกรอบ: ตรวจค่า ลบ 1 แล้วเก็บกลับ" },
        { en: "The accumulator is the only working register, so you LDA and STA a lot.", th: "แอคคิวมูเลเตอร์เป็นรีจิสเตอร์ทำงานตัวเดียว เราจึงต้อง LDA และ STA บ่อยๆ" },
        { en: "Test the counter BEFORE adding, so B = 0 gives 0.", th: "ตรวจตัวนับก่อนบวก เพื่อให้ B = 0 ได้ผลเป็น 0" },
      ],
      example: "// Output the input three times\n        INP\n        STA X\nLOOP    LDA X\n        OUT\n        LDA C\n        SUB ONE\n        STA C\n        BRZ DONE\n        BRA LOOP\nDONE    HLT\nX       DAT\nC       DAT 3\nONE     DAT 1",
    },
    task: {
      en: "Crates are stacked in rows. Read A (crates per row) and B (rows), then output A × B. Use repeated addition.\nInputs 6 and 7 output 42.",
      th: "ลังสินค้าถูกวางซ้อนเป็นแถว อ่าน A (ลังต่อแถว) และ B (จำนวนแถว) แล้วแสดง A × B โดยใช้การบวกซ้ำ\nป้อน 6 กับ 7 ต้องแสดง 42",
    },
    starter: "// Multiply A by B\n        INP\n        STA A\n        INP\n        STA B\n        LDA A\n        ADD A\n        OUT\n        HLT\nA       DAT\nB       DAT\n",
    tests: [
      { inputs: [6, 7], outputs: [42] },
      { inputs: [3, 0], outputs: [0] },
      { inputs: [0, 5], outputs: [0] },
      { inputs: [12, 12], outputs: [144], hidden: true },
      { inputs: [1, 9], outputs: [9], hidden: true },
      { inputs: [25, 39], outputs: [975], hidden: true },
      { inputs: [9, 1], outputs: [9], hidden: true },
    ],
    reference: MULTIPLY,
    wrongs: [
      // adds one time too many
      "        INP\n        STA A\n        INP\n        STA B\nLOOP    LDA RES\n        ADD A\n        STA RES\n        LDA B\n        SUB ONE\n        STA B\n        BRP LOOP\n        LDA RES\n        OUT\n        HLT\nA       DAT\nB       DAT\nRES     DAT\nONE     DAT 1",
      // never stores the counter back: loops forever
      MULTIPLY.replace("        SUB ONE\n        STA B\n", "        SUB ONE\n"),
      // outputs inside the loop
      MULTIPLY.replace("        STA RES\n        BRA LOOP", "        STA RES\n        OUT\n        BRA LOOP").replace("DONE    LDA RES\n        OUT\n        HLT", "DONE    HLT"),
    ],
    optimalLines: 19,
    intro: {
      en: "The port stacks crates in rows. The Little Man can only add, so how will he multiply?",
      th: "ท่าเรือวางลังเป็นแถว มนุษย์จิ๋วบวกได้อย่างเดียว แล้วเขาจะคูณได้ยังไงนะ?",
    },
    win: { en: "Stacked! A counter in memory turned addition into multiplication.", th: "ซ้อนลังเสร็จแล้ว! ตัวนับในหน่วยความจำเปลี่ยนการบวกให้เป็นการคูณ" },
    lesson: {
      en: "A counted loop: load the counter, branch out if zero, subtract 1, store, do the work, jump back.",
      th: "ลูปแบบนับ: โหลดตัวนับ ถ้าเป็นศูนย์ให้กระโดดออก ลบ 1 เก็บกลับ ทำงาน แล้วกระโดดย้อน",
    },
    hints: [
      { en: "Use three mailboxes: A, the counter B and the result RES (starts at 0). Plus ONE DAT 1.", th: "ใช้สามช่อง: A ตัวนับ B และผลลัพธ์ RES (เริ่มที่ 0) และ ONE DAT 1" },
      { en: "LOOP: LDA B, BRZ DONE, SUB ONE, STA B, then LDA RES, ADD A, STA RES, BRA LOOP. DONE: output RES.", th: "LOOP: LDA B, BRZ DONE, SUB ONE, STA B แล้ว LDA RES, ADD A, STA RES, BRA LOOP ส่วน DONE: แสดง RES" },
      answerHint(MULTIPLY),
    ],
  },
  {
    id: "g12-lmc-05-total-max",
    title: { en: "Harbour Ledger", th: "สมุดบัญชีท่าเรือ" },
    difficulty: 5,
    boss: true,
    learn: {
      title: { en: "Sentinel loops: read until a stop value", th: "ลูปค่าสิ้นสุด: อ่านจนเจอค่าหยุด" },
      points: [
        { en: "A sentinel is a special input that means \"stop\". Here it is 0.", th: "ค่าสิ้นสุดคือข้อมูลพิเศษที่แปลว่า \"หยุด\" ในด่านนี้คือ 0" },
        { en: "INP then BRZ DONE checks for the sentinel straight away.", th: "INP แล้ว BRZ DONE ตรวจค่าสิ้นสุดทันที" },
        { en: "Keep a running total and a running maximum in their own mailboxes.", th: "เก็บผลรวมสะสมและค่ามากสุดสะสมไว้ในช่องของตัวเอง" },
        { en: "STA the input first: comparing with SUB destroys the accumulator.", th: "STA ข้อมูลไว้ก่อน เพราะการเทียบด้วย SUB จะทำให้ค่าในแอคคิวมูเลเตอร์หายไป" },
      ],
      example: "// Count inputs until 0, then output the count\nLOOP    INP\n        BRZ DONE\n        LDA COUNT\n        ADD ONE\n        STA COUNT\n        BRA LOOP\nDONE    LDA COUNT\n        OUT\n        HLT\nCOUNT   DAT 0\nONE     DAT 1",
    },
    task: {
      en: "Boats report their catch, one number each, and 0 means the day is over. Output the TOTAL, then the LARGEST catch.\nInputs 5, 9, 2, 0 output 16 then 9. If the first input is 0, output 0 and 0.",
      th: "เรือแต่ละลำรายงานปลาที่จับได้ทีละตัวเลข และ 0 แปลว่าจบวัน ให้แสดงผลรวม แล้วตามด้วยจำนวนที่มากที่สุด\nป้อน 5, 9, 2, 0 ต้องแสดง 16 แล้ว 9 ถ้าข้อมูลแรกเป็น 0 ให้แสดง 0 และ 0",
    },
    starter: "// Total and largest, until 0\nLOOP    INP\n        BRZ DONE\n        ADD TOTAL\n        STA TOTAL\n        BRA LOOP\nDONE    LDA TOTAL\n        OUT\n        HLT\nTOTAL   DAT\n",
    tests: [
      { inputs: [5, 9, 2, 0], outputs: [16, 9] },
      { inputs: [7, 0], outputs: [7, 7] },
      { inputs: [0], outputs: [0, 0] },
      { inputs: [3, 3, 3, 0], outputs: [9, 3], hidden: true },
      { inputs: [1, 2, 3, 4, 5, 0], outputs: [15, 5], hidden: true },
      { inputs: [100, 250, 50, 0], outputs: [400, 250], hidden: true },
      { inputs: [8, 1, 0], outputs: [9, 8], hidden: true },
    ],
    reference: TOTAL_MAX,
    wrongs: [
      // compares the running total, not the new input
      TOTAL_MAX.replace("        STA TOTAL\n        LDA X\n", "        STA TOTAL\n"),
      // BRZ instead of BRP: only "new max" when equal
      TOTAL_MAX.replace("BRP NEWMAX", "BRZ NEWMAX"),
      // forgets to output the largest
      TOTAL_MAX.replace("        LDA MAX\n        OUT\n", ""),
    ],
    optimalLines: 20,
    intro: {
      en: "The harbour ledger needs the day's total and the best catch. This is the Anchorage boss!",
      th: "สมุดบัญชีท่าเรือต้องการผลรวมของวันและจำนวนปลาที่จับได้มากที่สุด นี่คือบอสของท่าเรือ!",
    },
    win: {
      en: "Ledger balanced! Sentinel loop, running total and running maximum, all in assembly.",
      th: "บัญชีเรียบร้อย! ลูปค่าสิ้นสุด ผลรวมสะสม และค่ามากสุดสะสม ทั้งหมดในภาษาแอสเซมบลี",
    },
    lesson: {
      en: "High-level ideas like while, +=, and max() all become loads, stores, subtractions and branches.",
      th: "แนวคิดภาษาระดับสูงอย่าง while, += และ max() ล้วนกลายเป็นการโหลด เก็บ ลบ และกระโดด",
    },
    hints: [
      { en: "LOOP: INP, BRZ DONE, STA X. Then add X to TOTAL. Then compare X with MAX using SUB.", th: "LOOP: INP, BRZ DONE, STA X แล้วบวก X เข้า TOTAL จากนั้นเทียบ X กับ MAX ด้วย SUB" },
      { en: "LDA X, SUB MAX, BRP NEWMAX. At NEWMAX: LDA X, STA MAX, BRA LOOP. DONE outputs TOTAL then MAX.", th: "LDA X, SUB MAX, BRP NEWMAX ที่ NEWMAX: LDA X, STA MAX, BRA LOOP ส่วน DONE แสดง TOTAL แล้ว MAX" },
      answerHint(TOTAL_MAX),
    ],
  },
];
