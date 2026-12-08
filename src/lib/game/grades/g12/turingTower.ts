// Grade 12 · Island 6 · Turing Tower: Turing machines as transition tables — flip bits,
// unary addition, binary increment, deciding aⁿbⁿ, copying (A-level CS: Turing machines,
// transition rules, the universal model of computation).
import { answerHint, rules } from "../../turingLevels.ts";
import type { TuringLevelData } from "../../turingLevels";

const flip = rules(`
q0 0 1 R q0
q0 1 0 R q0
q0 _ _ L HALT
`);

const unaryAdd = rules(`
q0 1 1 R q0
q0 + 1 R q0
q0 _ _ L q1
q1 1 _ L HALT
`);

const increment = rules(`
q0 0 0 R q0
q0 1 1 R q0
q0 _ _ L q1
q1 1 0 L q1
q1 0 1 L HALT
q1 _ 1 L HALT
`);

const anbn = rules(`
q0 a X R q1
q0 Y Y R q3
q0 _ _ R YES
q1 a a R q1
q1 Y Y R q1
q1 b Y L q2
q2 a a L q2
q2 Y Y L q2
q2 X X R q0
q3 Y Y R q3
q3 _ _ R YES
`);

const copy = rules(`
q0 1 X R q1
q0 _ _ L q4
q1 1 1 R q1
q1 _ _ R q2
q2 1 1 R q2
q2 _ 1 L q3
q3 1 1 L q3
q3 _ _ L q3
q3 X X R q0
q4 X 1 L q4
q4 _ _ R HALT
`);

export const TURING_TOWER: TuringLevelData[] = [
  {
    id: "g12-turing-01-flip",
    title: { en: "Flip the Lights", th: "สลับไฟทั้งแถว" },
    difficulty: 1,
    learn: {
      title: { en: "A Turing machine: a tape, a head and a rule table", th: "เครื่องทัวริง: เทป หัวอ่าน และตารางกฎ" },
      points: [
        { en: "The tape is a long row of cells. The head reads one cell at a time. _ is a blank cell.", th: "เทปคือแถวช่องยาวๆ หัวอ่านอ่านทีละช่อง และ _ คือช่องว่าง" },
        { en: "A rule says: in this state, reading this symbol, write a symbol, move Left or Right, go to a new state.", th: "กฎบอกว่า: อยู่สถานะนี้ อ่านสัญลักษณ์นี้ ให้เขียนสัญลักษณ์ เลื่อนซ้ายหรือขวา แล้วไปสถานะใหม่" },
        { en: "The machine starts in q0 on the first input symbol. It stops when it reaches HALT.", th: "เครื่องเริ่มที่ q0 บนสัญลักษณ์แรกของข้อมูล และหยุดเมื่อถึง HALT" },
        { en: "Fewer rules is better. Each rule is one row: state, read → write, move, next.", th: "กฎยิ่งน้อยยิ่งดี กฎหนึ่งข้อคือหนึ่งแถว: สถานะ, อ่าน → เขียน, เลื่อน, ถัดไป" },
      ],
      example: "Task: turn every a into b (tape of a's and b's)\nq0, a → b, R, q0\nq0, b → b, R, q0\nq0, _ → _, L, HALT",
    },
    task: {
      en: "The tape holds a row of lights, 1 = on and 0 = off. Flip every light (0 becomes 1, 1 becomes 0), then HALT.\nExample: 0110 becomes 1001.",
      th: "เทปเก็บไฟหนึ่งแถว 1 = เปิด 0 = ปิด ให้สลับไฟทุกดวง (0 เป็น 1 และ 1 เป็น 0) แล้ว HALT\nตัวอย่าง: 0110 กลายเป็น 1001",
    },
    goal: "transform",
    symbols: ["0", "1"],
    states: ["q0", "q1"],
    tests: [
      { input: "0110", output: "1001" },
      { input: "1", output: "0" },
      { input: "000", output: "111" },
      { input: "10101", output: "01010", hidden: true },
      { input: "1111", output: "0000", hidden: true },
    ],
    starter: rules(`
q0 0 1 R q0
q0 _ _ L HALT
`),
    reference: flip,
    wrongs: [
      rules(`
q0 0 1 R q0
q0 1 1 R q0
q0 _ _ L HALT
`),
      rules(`
q0 0 1 R q0
q0 1 0 R q0
`),
      rules(`
q0 0 1 R HALT
q0 1 0 R HALT
`),
    ],
    optimalRules: 3,
    intro: {
      en: "Welcome to Turing Tower! The tower lights are wrong. Build a machine that flips every one.",
      th: "ยินดีต้อนรับสู่หอคอยทัวริง! ไฟบนหอคอยผิดหมดเลย สร้างเครื่องที่สลับไฟทุกดวงกัน",
    },
    win: { en: "All lights flipped! Your machine walked right and rewrote every cell.", th: "สลับไฟครบแล้ว! เครื่องของเราเดินไปทางขวาและเขียนทับทุกช่อง" },
    lesson: {
      en: "A Turing machine is just a rule table. Here one state is enough: rewrite and move right until the blank.",
      th: "เครื่องทัวริงก็คือตารางกฎ ด่านนี้ใช้สถานะเดียวพอ: เขียนทับแล้วเลื่อนขวาจนเจอช่องว่าง",
    },
    hints: [
      { en: "Stay in q0 the whole time. You need one rule for 0, one for 1 and one for the blank.", th: "อยู่ที่ q0 ตลอด ต้องมีกฎสำหรับ 0 สำหรับ 1 และสำหรับช่องว่าง" },
      { en: "Reading 0: write 1 and move R. Reading 1: write 0 and move R. Reading _: go to HALT.", th: "อ่าน 0: เขียน 1 เลื่อน R อ่าน 1: เขียน 0 เลื่อน R อ่าน _: ไปที่ HALT" },
      answerHint(flip),
    ],
  },
  {
    id: "g12-turing-02-unary-add",
    title: { en: "Tally Sticks", th: "ไม้นับเลข" },
    difficulty: 2,
    learn: {
      title: { en: "Unary numbers and moving symbols", th: "เลขฐานหนึ่งกับการย้ายสัญลักษณ์" },
      points: [
        { en: "In unary, a number is a row of 1s: 3 is 111. Zero is no 1s at all.", th: "ในเลขฐานหนึ่ง ตัวเลขคือแถวของ 1: 3 คือ 111 ส่วนศูนย์คือไม่มี 1 เลย" },
        { en: "111+11 means 3 + 2. The answer 5 is 11111.", th: "111+11 หมายถึง 3 + 2 คำตอบ 5 คือ 11111" },
        { en: "You don't have to shuffle every 1. Change one symbol and erase one 1 at the end.", th: "ไม่ต้องย้าย 1 ทุกตัว แค่เปลี่ยนสัญลักษณ์หนึ่งตัว แล้วลบ 1 ตัวท้ายออกหนึ่งตัว" },
        { en: "To work on the last cell, run right to the blank, then step back Left.", th: "จะทำงานกับช่องสุดท้าย ให้วิ่งไปทางขวาจนเจอช่องว่าง แล้วถอยซ้ายหนึ่งก้าว" },
      ],
      example: "Task: erase the LAST 1 of a unary number\nq0, 1 → 1, R, q0\nq0, _ → _, L, q1\nq1, 1 → _, L, HALT",
    },
    task: {
      en: "The tape holds two unary numbers with + between them, like 111+11. Leave just their sum, like 11111, then HALT.\nEither number may be zero: +11 gives 11.",
      th: "เทปมีเลขฐานหนึ่งสองจำนวนคั่นด้วย + เช่น 111+11 ให้เหลือแค่ผลบวก เช่น 11111 แล้ว HALT\nเลขตัวไหนเป็นศูนย์ก็ได้ เช่น +11 ได้ 11",
    },
    goal: "transform",
    symbols: ["1", "+"],
    states: ["q0", "q1", "q2"],
    tests: [
      { input: "111+11", output: "11111" },
      { input: "1+1", output: "11" },
      { input: "+11", output: "11" },
      { input: "11+", output: "11", hidden: true },
      { input: "+", output: "", hidden: true },
      { input: "1111+111", output: "1111111", hidden: true },
    ],
    starter: rules(`
q0 1 1 R q0
q0 + _ R q0
q0 _ _ L HALT
`),
    reference: unaryAdd,
    wrongs: [
      // replaces + but forgets to erase one 1: one too many
      rules(`
q0 1 1 R q0
q0 + 1 R q0
q0 _ _ L HALT
`),
      // erases the + and leaves a gap
      rules(`
q0 1 1 R q0
q0 + _ R q0
q0 _ _ L q1
q1 1 1 L HALT
`),
      // erases the FIRST 1 instead of the last: fails when the first number is 0
      rules(`
q0 1 _ R q1
q1 1 1 R q1
q1 + 1 R q1
q1 _ _ L HALT
`),
    ],
    optimalRules: 4,
    intro: {
      en: "The tower keeps score with tally sticks. Add two tallies together with a Turing machine.",
      th: "หอคอยนับแต้มด้วยไม้นับเลข มาบวกไม้นับสองกองด้วยเครื่องทัวริงกัน",
    },
    win: { en: "Added! Swap the + for a 1, then erase the last 1. Clever and short.", th: "บวกเสร็จแล้ว! เปลี่ยน + เป็น 1 แล้วลบ 1 ตัวท้าย ฉลาดและสั้น" },
    lesson: {
      en: "Think about the tape, not the arithmetic. Filling the gap adds one 1 too many, so erase one at the end.",
      th: "คิดถึงเทป ไม่ใช่คิดเลข การเติมช่องว่างทำให้มี 1 เกินมาหนึ่งตัว จึงลบออกหนึ่งตัวตอนท้าย",
    },
    hints: [
      { en: "Turn the + into a 1. Now the tape has one 1 too many.", th: "เปลี่ยน + เป็น 1 ตอนนี้เทปจะมี 1 เกินมาหนึ่งตัว" },
      { en: "Keep moving right to the blank, step Left into a new state, and erase that last 1.", th: "เลื่อนขวาไปจนเจอช่องว่าง ถอยซ้ายเข้าสถานะใหม่ แล้วลบ 1 ตัวสุดท้ายนั้น" },
      answerHint(unaryAdd),
    ],
  },
  {
    id: "g12-turing-03-increment",
    title: { en: "Floor Counter", th: "ตัวนับชั้น" },
    difficulty: 3,
    learn: {
      title: { en: "Adding 1 in binary: the carry moves left", th: "บวก 1 ในเลขฐานสอง: ตัวทดเลื่อนไปทางซ้าย" },
      points: [
        { en: "To add 1, start at the rightmost bit. A 1 becomes 0 and the carry moves left.", th: "จะบวก 1 ให้เริ่มที่บิตขวาสุด บิต 1 กลายเป็น 0 แล้วตัวทดเลื่อนไปทางซ้าย" },
        { en: "The first 0 you meet becomes 1, and you are done.", th: "เจอ 0 ตัวแรกเมื่อไหร่ ให้เปลี่ยนเป็น 1 แล้วจบ" },
        { en: "If you run off the left end, the carry needs a new cell: 111 + 1 = 1000.", th: "ถ้าเลยขอบซ้ายไป ตัวทดต้องใช้ช่องใหม่: 111 + 1 = 1000" },
        { en: "Use one state to walk right, and another state to carry left.", th: "ใช้สถานะหนึ่งเดินไปทางขวา และอีกสถานะพาตัวทดไปทางซ้าย" },
      ],
      example: "Binary carry in your head:\n 1011\n+   1\n= 1100  (two 1s became 0s, then a 0 became 1)",
    },
    task: {
      en: "The tape holds a binary number, like 1011. Add 1 to it (1011 becomes 1100), then HALT. The head starts on the leftmost bit.",
      th: "เทปเก็บเลขฐานสอง เช่น 1011 ให้บวก 1 (1011 กลายเป็น 1100) แล้ว HALT หัวอ่านเริ่มที่บิตซ้ายสุด",
    },
    goal: "transform",
    symbols: ["0", "1"],
    states: ["q0", "q1", "q2"],
    tests: [
      { input: "1011", output: "1100" },
      { input: "0", output: "1" },
      { input: "111", output: "1000" },
      { input: "1001", output: "1010", hidden: true },
      { input: "10", output: "11", hidden: true },
      { input: "1", output: "10", hidden: true },
      { input: "100111", output: "101000", hidden: true },
    ],
    starter: rules(`
q0 0 0 R q0
q0 1 1 R q0
q0 _ _ L q1
q1 0 1 L HALT
`),
    reference: increment,
    wrongs: [
      // no new cell when the carry runs off the left
      rules(`
q0 0 0 R q0
q0 1 1 R q0
q0 _ _ L q1
q1 1 0 L q1
q1 0 1 L HALT
`),
      // flips only the last bit
      rules(`
q0 0 0 R q0
q0 1 1 R q0
q0 _ _ L q1
q1 1 0 L HALT
q1 0 1 L HALT
`),
      // carries from the LEFT end
      rules(`
q0 1 0 R q0
q0 0 1 R HALT
q0 _ 1 R HALT
`),
    ],
    optimalRules: 6,
    intro: {
      en: "The tower lift shows its floor in binary. Each time it goes up, add 1!",
      th: "ลิฟต์ของหอคอยแสดงชั้นเป็นเลขฐานสอง ทุกครั้งที่ขึ้นไปหนึ่งชั้น ให้บวก 1!",
    },
    win: { en: "Going up! The carry rippled left until it found a 0.", th: "ขึ้นแล้ว! ตัวทดไหลไปทางซ้ายจนเจอ 0" },
    lesson: {
      en: "Binary increment: walk to the right end, then turn 1s into 0s moving left until a 0 or a blank becomes 1.",
      th: "การบวกหนึ่งในฐานสอง: เดินไปขวาสุด แล้วเปลี่ยน 1 เป็น 0 ขณะเลื่อนซ้าย จนเจอ 0 หรือช่องว่างก็เปลี่ยนเป็น 1",
    },
    hints: [
      { en: "q0 walks right over 0s and 1s. At the blank, step Left into q1, the carry state.", th: "q0 เดินขวาผ่าน 0 และ 1 พอเจอช่องว่างให้ถอยซ้ายเข้า q1 ซึ่งเป็นสถานะตัวทด" },
      { en: "In q1: 1 becomes 0 and keep going Left. A 0 or a blank becomes 1, then HALT.", th: "ใน q1: 1 เปลี่ยนเป็น 0 แล้วไปซ้ายต่อ ส่วน 0 หรือช่องว่างเปลี่ยนเป็น 1 แล้ว HALT" },
      answerHint(increment),
    ],
  },
  {
    id: "g12-turing-04-anbn",
    title: { en: "Balanced Bridge", th: "สะพานสมดุล" },
    difficulty: 4,
    learn: {
      title: { en: "Deciding a language by crossing off symbols", th: "ตัดสินภาษาด้วยการขีดฆ่าสัญลักษณ์" },
      points: [
        { en: "aⁿbⁿ means some a's followed by the SAME number of b's. No FSM can do this, but a Turing machine can.", th: "aⁿbⁿ คือ a จำนวนหนึ่งตามด้วย b จำนวนเท่ากัน FSM ทำไม่ได้ แต่เครื่องทัวริงทำได้" },
        { en: "Cross off an a (write X), run right to the first b, cross it off (write Y), then come back.", th: "ขีดฆ่า a (เขียน X) วิ่งขวาไปหา b ตัวแรก ขีดฆ่า (เขียน Y) แล้ววิ่งกลับ" },
        { en: "Accept by going to YES. Going to NO, or having no rule that fits, rejects.", th: "ยอมรับด้วยการไป YES ส่วนการไป NO หรือไม่มีกฎที่ใช้ได้ คือปฏิเสธ" },
        { en: "Marks like X and Y are extra tape symbols. The tape is the machine's memory.", th: "เครื่องหมายอย่าง X และ Y คือสัญลักษณ์เพิ่มบนเทป เทปก็คือหน่วยความจำของเครื่อง" },
      ],
      example: "Idea on the tape aabb:\naabb → Xabb → XaYb → XXYb → XXYY → all matched: YES",
    },
    task: {
      en: "Accept exactly the strings aⁿbⁿ: some a's then the same number of b's (the empty string counts, n = 0). Reject everything else, like aab, abb or ba.",
      th: "ยอมรับเฉพาะสตริง aⁿbⁿ คือ a จำนวนหนึ่งตามด้วย b จำนวนเท่ากัน (สตริงว่างก็นับ n = 0) และปฏิเสธที่เหลือ เช่น aab, abb หรือ ba",
    },
    goal: "decide",
    symbols: ["a", "b", "X", "Y"],
    states: ["q0", "q1", "q2", "q3", "q4"],
    tests: [
      { input: "ab", accept: true },
      { input: "aabb", accept: true },
      { input: "aab", accept: false },
      { input: "ba", accept: false },
      { input: "", accept: true, hidden: true },
      { input: "aaabbb", accept: true, hidden: true },
      { input: "abb", accept: false, hidden: true },
      { input: "abab", accept: false, hidden: true },
      { input: "a", accept: false, hidden: true },
      { input: "b", accept: false, hidden: true },
      { input: "aabbb", accept: false, hidden: true },
      { input: "aaabb", accept: false, hidden: true },
    ],
    starter: rules(`
q0 a a R q0
q0 b b R q0
q0 _ _ R YES
`),
    reference: anbn,
    wrongs: [
      // only checks a's come before b's (a*b*)
      rules(`
q0 a a R q0
q0 b b R q1
q0 _ _ R YES
q1 b b R q1
q1 _ _ R YES
`),
      // forgets to check that only Y's are left at the end: accepts aabbb
      rules(`
q0 a X R q1
q0 Y Y R YES
q0 _ _ R YES
q1 a a R q1
q1 Y Y R q1
q1 b Y L q2
q2 a a L q2
q2 Y Y L q2
q2 X X R q0
`),
      // forgets to skip Y's while looking for the next b
      rules(`
q0 a X R q1
q0 Y Y R q3
q0 _ _ R YES
q1 a a R q1
q1 b Y L q2
q2 a a L q2
q2 Y Y L q2
q2 X X R q0
q3 Y Y R q3
q3 _ _ R YES
`),
    ],
    optimalRules: 11,
    stepLimit: 5000,
    intro: {
      en: "The rope bridge only stays level with the same number of people on each side. Build the checker!",
      th: "สะพานเชือกจะสมดุลก็ต่อเมื่อคนสองฝั่งมีจำนวนเท่ากัน มาสร้างเครื่องตรวจกัน!",
    },
    win: {
      en: "Balanced! Your machine matched each a with a b, which no finite-state machine can do.",
      th: "สมดุลแล้ว! เครื่องของเราจับคู่ a กับ b ทีละคู่ ซึ่ง FSM ทำไม่ได้เลย",
    },
    lesson: {
      en: "A Turing machine can use its tape as memory. Crossing off pairs lets it compare counts of any size.",
      th: "เครื่องทัวริงใช้เทปเป็นหน่วยความจำได้ การขีดฆ่าทีละคู่ทำให้เปรียบเทียบจำนวนได้ไม่จำกัด",
    },
    hints: [
      {
        en: "q0: cross off an a with X. q1: run right over a's and Y's to the first b, make it Y. q2: run left back to the X.",
        th: "q0: ขีดฆ่า a ด้วย X  q1: วิ่งขวาผ่าน a และ Y ไปหา b ตัวแรก เปลี่ยนเป็น Y  q2: วิ่งซ้ายกลับไปที่ X",
      },
      {
        en: "When q0 sees a Y, all a's are used. Use q3 to check only Y's remain, then YES at the blank. Missing rules reject.",
        th: "เมื่อ q0 เจอ Y แปลว่าใช้ a หมดแล้ว ใช้ q3 ตรวจว่าเหลือแต่ Y แล้วไป YES ที่ช่องว่าง กฎที่ไม่มีคือปฏิเสธ",
      },
      answerHint(anbn),
    ],
  },
  {
    id: "g12-turing-05-copy",
    title: { en: "Tower Twin", th: "หอคอยแฝด" },
    difficulty: 5,
    boss: true,
    learn: {
      title: { en: "Copying: carry one symbol at a time", th: "การคัดลอก: ขนสัญลักษณ์ไปทีละตัว" },
      points: [
        { en: "Mark the symbol you are copying (write X), so you can find your place again.", th: "ทำเครื่องหมายตัวที่กำลังคัดลอก (เขียน X) จะได้หาที่เดิมเจอ" },
        { en: "Run right past the blank gap and the copy so far, and add a 1 at the end.", th: "วิ่งขวาข้ามช่องว่างคั่นกลางและส่วนที่คัดลอกแล้ว แล้วเติม 1 ที่ท้าย" },
        { en: "Run back left to the X, step right, and copy the next symbol.", th: "วิ่งซ้ายกลับไปที่ X ก้าวขวาหนึ่งช่อง แล้วคัดลอกตัวถัดไป" },
        { en: "When nothing is left to copy, turn every X back into 1.", th: "เมื่อไม่มีอะไรเหลือให้คัดลอก ให้เปลี่ยน X ทุกตัวกลับเป็น 1" },
      ],
      example: "Tape while copying 111:\n111        start\nX11_1      first 1 copied\nXX1_11     second 1 copied\nXXX_111    third 1 copied\n111_111    X's restored, HALT",
    },
    task: {
      en: "The tape holds a unary number like 111. Make a copy to its right, with one blank between: 111 becomes 111_111. Then HALT.\nAn empty tape stays empty.",
      th: "เทปเก็บเลขฐานหนึ่ง เช่น 111 ให้คัดลอกไว้ทางขวาโดยเว้นช่องว่างหนึ่งช่อง: 111 กลายเป็น 111_111 แล้ว HALT\nเทปว่างก็ให้ว่างเหมือนเดิม",
    },
    goal: "transform",
    symbols: ["1", "X"],
    states: ["q0", "q1", "q2", "q3", "q4", "q5"],
    tests: [
      { input: "1", output: "1_1" },
      { input: "11", output: "11_11" },
      { input: "111", output: "111_111" },
      { input: "", output: "", hidden: true },
      { input: "11111", output: "11111_11111", hidden: true },
      { input: "1111", output: "1111_1111", hidden: true },
    ],
    starter: rules(`
q0 1 1 R q0
q0 _ _ R q1
q1 _ 1 L HALT
`),
    reference: copy,
    wrongs: [
      // never restores the X's
      rules(`
q0 1 X R q1
q0 _ _ L HALT
q1 1 1 R q1
q1 _ _ R q2
q2 1 1 R q2
q2 _ 1 L q3
q3 1 1 L q3
q3 _ _ L q3
q3 X X R q0
`),
      // forgets to skip the gap on the way back: stops at the blank
      rules(`
q0 1 X R q1
q0 _ _ L q4
q1 1 1 R q1
q1 _ _ R q2
q2 1 1 R q2
q2 _ 1 L q3
q3 1 1 L q3
q3 X X R q0
q4 X 1 L q4
q4 _ _ R HALT
`),
      // writes the copy straight after the gap each time (overwrites instead of appending)
      rules(`
q0 1 X R q1
q0 _ _ L q4
q1 1 1 R q1
q1 _ _ R q2
q2 _ 1 L q3
q2 1 1 L q3
q3 1 1 L q3
q3 _ _ L q3
q3 X X R q0
q4 X 1 L q4
q4 _ _ R HALT
`),
    ],
    optimalRules: 11,
    stepLimit: 5000,
    intro: {
      en: "The king wants a twin tower, exactly as tall as the first. Copy the tower on the tape!",
      th: "พระราชาอยากได้หอคอยแฝดที่สูงเท่าหอคอยแรกพอดี มาคัดลอกหอคอยบนเทปกัน!",
    },
    win: {
      en: "Twin towers! Marking, carrying and restoring: that is how Turing machines copy data.",
      th: "หอคอยแฝดเสร็จแล้ว! ทำเครื่องหมาย ขนไป แล้วคืนค่า นี่คือวิธีที่เครื่องทัวริงคัดลอกข้อมูล",
    },
    lesson: {
      en: "Copying needs a mark to remember the place, a state to carry the symbol, and a clean-up pass at the end.",
      th: "การคัดลอกต้องมีเครื่องหมายจำตำแหน่ง สถานะที่ใช้ขนสัญลักษณ์ และรอบเก็บกวาดตอนท้าย",
    },
    hints: [
      {
        en: "q0 marks a 1 as X. q1 runs right to the gap. q2 runs right through the copy and writes 1 at the blank.",
        th: "q0 เปลี่ยน 1 เป็น X  q1 วิ่งขวาไปถึงช่องคั่น  q2 วิ่งขวาผ่านส่วนที่คัดลอกแล้ว และเขียน 1 ที่ช่องว่าง",
      },
      {
        en: "q3 runs left over 1s AND blanks until it meets an X, then steps right into q0. When q0 reads the gap, q4 turns X's back into 1s.",
        th: "q3 วิ่งซ้ายผ่านทั้ง 1 และช่องว่างจนเจอ X แล้วก้าวขวาเข้า q0 พอ q0 อ่านเจอช่องคั่น ให้ q4 เปลี่ยน X กลับเป็น 1",
      },
      answerHint(copy),
    ],
  },
];
