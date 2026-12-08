// Grade 12 · Island 5 · Automata Atoll: finite-state machines (DFAs), accepting states,
// trap states, regular expressions to FSMs, and a remainder machine (A-level CS: theory of
// computation — FSMs, regular languages, regular expressions).
import { answerHint, machine } from "../../fsmLevels.ts";
import type { FsmLevelData } from "../../fsmLevels";

const BIN = ["0", "1"];
const AB = ["a", "b"];

const endsIn1 = machine(["q1"], { q0: { "0": "q0", "1": "q1" }, q1: { "0": "q0", "1": "q1" } });
const evenZeros = machine(["q0"], { q0: { "0": "q1", "1": "q0" }, q1: { "0": "q0", "1": "q1" } });
const containsAb = machine(["q2"], { q0: { a: "q1", b: "q0" }, q1: { a: "q1", b: "q2" }, q2: { a: "q2", b: "q2" } });
const aThenB = machine(["q2"], { q0: { a: "q1" }, q1: { a: "q1", b: "q2" }, q2: { a: "q1", b: "q2" } });
const mod3 = machine(["q0"], { q0: { "0": "q0", "1": "q1" }, q1: { "0": "q2", "1": "q0" }, q2: { "0": "q1", "1": "q2" } });

export const AUTOMATA_ATOLL: FsmLevelData[] = [
  {
    id: "g12-fsm-01-ends-in-1",
    title: { en: "Lighthouse Signal", th: "สัญญาณประภาคาร" },
    difficulty: 1,
    learn: {
      title: { en: "A finite-state machine reads one symbol at a time", th: "เครื่องสถานะจำกัดอ่านสัญลักษณ์ทีละตัว" },
      points: [
        { en: "An FSM has states, a start state, accepting states and transitions.", th: "FSM มีสถานะ สถานะเริ่มต้น สถานะยอมรับ และการเปลี่ยนสถานะ" },
        { en: "It starts in the start state and follows one arrow for each symbol it reads.", th: "เริ่มที่สถานะเริ่มต้น แล้วเดินตามลูกศรหนึ่งเส้นต่อสัญลักษณ์หนึ่งตัวที่อ่าน" },
        { en: "After the last symbol: in an accepting state means accept, otherwise reject.", th: "อ่านตัวสุดท้ายจบแล้ว ถ้าอยู่ในสถานะยอมรับก็ยอมรับ ถ้าไม่ใช่ก็ปฏิเสธ" },
        { en: "Each state remembers just enough about what it has seen so far.", th: "แต่ละสถานะจำเรื่องที่อ่านมาแล้วไว้แค่พอใช้" },
      ],
      example: "Language: strings that START with 1\nq0 (start): 1→q1, 0→q2\nq1 (accepting): 0→q1, 1→q1\nq2: 0→q2, 1→q2",
    },
    task: {
      en: "The lighthouse sends 0s and 1s. Accept a signal exactly when it ends in 1.",
      th: "ประภาคารส่งสัญญาณเป็น 0 และ 1 ให้ยอมรับสัญญาณเมื่อลงท้ายด้วย 1 เท่านั้น",
    },
    alphabet: BIN,
    accepts: (s) => s.endsWith("1"),
    examples: { accept: ["1", "01", "0011", "111"], reject: ["", "0", "10", "0110"] },
    starter: machine([], { q0: { "0": "q0", "1": "q0" } }),
    reference: endsIn1,
    minStates: 2,
    maxStates: 4,
    intro: {
      en: "Welcome to Automata Atoll! The lighthouse keeper needs a machine that spots signals ending in 1.",
      th: "ยินดีต้อนรับสู่อะทอลล์ออโตมาตา! ผู้ดูแลประภาคารอยากได้เครื่องที่จับสัญญาณที่ลงท้ายด้วย 1",
    },
    win: { en: "Signal spotted! Your machine remembers only the last symbol.", th: "จับสัญญาณได้แล้ว! เครื่องของเราจำแค่สัญลักษณ์ตัวล่าสุด" },
    lesson: {
      en: "A state stands for what the machine needs to remember. Here that is just: was the last symbol a 1?",
      th: "สถานะแทนสิ่งที่เครื่องต้องจำ ในด่านนี้จำแค่ว่า สัญลักษณ์ล่าสุดเป็น 1 หรือเปล่า",
    },
    hints: [
      { en: "You need two states: \"last symbol was 1\" and \"not\".", th: "ต้องใช้สองสถานะ: \"ตัวล่าสุดเป็น 1\" กับ \"ไม่ใช่\"" },
      { en: "Every 1 goes to the accepting state, and every 0 goes back to the start.", th: "ทุก 1 ไปที่สถานะยอมรับ และทุก 0 กลับไปที่สถานะเริ่มต้น" },
      answerHint(endsIn1, BIN),
    ],
  },
  {
    id: "g12-fsm-02-even-zeros",
    title: { en: "Coconut Pairs", th: "มะพร้าวเป็นคู่" },
    difficulty: 2,
    learn: {
      title: { en: "States can count, but only up to a limit", th: "สถานะนับได้ แต่นับได้จำกัด" },
      points: [
        { en: "An FSM has finitely many states, so it can only count in a loop, like a clock.", th: "FSM มีสถานะจำนวนจำกัด จึงนับได้แบบวนรอบ เหมือนนาฬิกา" },
        { en: "Counting even or odd needs just two states that swap.", th: "นับคู่หรือคี่ใช้แค่สองสถานะที่สลับกันไปมา" },
        { en: "The start state can be accepting. Then the empty string ε is accepted.", th: "สถานะเริ่มต้นเป็นสถานะยอมรับได้ แบบนั้นสตริงว่าง ε จะถูกยอมรับ" },
        { en: "A symbol that does not matter can loop back to the same state.", th: "สัญลักษณ์ที่ไม่เกี่ยว ให้วนกลับมาที่สถานะเดิมได้" },
      ],
      example: "Language: an ODD number of a's (alphabet a, b)\nq0 (start): a→q1, b→q0\nq1 (accepting): a→q0, b→q1",
    },
    task: {
      en: "Coconuts are packed in pairs. Accept a string of 0s and 1s exactly when it has an EVEN number of 0s. Zero 0s counts as even.",
      th: "มะพร้าวต้องแพ็กเป็นคู่ ให้ยอมรับสตริงของ 0 และ 1 เมื่อมีเลข 0 เป็นจำนวนคู่เท่านั้น ไม่มี 0 เลยก็นับว่าคู่",
    },
    alphabet: BIN,
    accepts: (s) => [...s].filter((c) => c === "0").length % 2 === 0,
    examples: { accept: ["", "1", "00", "1010", "0110"], reject: ["0", "10", "000", "0111"] },
    starter: machine(["q0"], { q0: { "0": "q0", "1": "q0" } }),
    reference: evenZeros,
    minStates: 2,
    maxStates: 4,
    intro: {
      en: "The coconut farm packs coconuts in pairs. Build a machine that checks the 0s come in pairs.",
      th: "สวนมะพร้าวแพ็กมะพร้าวเป็นคู่ สร้างเครื่องที่ตรวจว่าเลข 0 มาเป็นคู่ครบ",
    },
    win: { en: "All paired up! Two states were enough to track even and odd.", th: "ครบคู่! แค่สองสถานะก็ติดตามคู่กับคี่ได้" },
    lesson: {
      en: "Parity needs only two states. The 1s don't change the count, so they loop back to the same state.",
      th: "การนับคู่คี่ใช้แค่สองสถานะ ส่วนเลข 1 ไม่เปลี่ยนจำนวน จึงวนกลับมาที่สถานะเดิม",
    },
    hints: [
      { en: "One state means \"even so far\", the other \"odd so far\". Which one is the start?", th: "สถานะหนึ่งหมายถึง \"ตอนนี้คู่\" อีกสถานะ \"ตอนนี้คี่\" สถานะไหนเป็นจุดเริ่ม?" },
      { en: "A 0 swaps between even and odd. A 1 stays where it is. Only \"even\" accepts.", th: "เลข 0 สลับระหว่างคู่กับคี่ เลข 1 อยู่ที่เดิม และมีแค่ \"คู่\" ที่ยอมรับ" },
      answerHint(evenZeros, BIN),
    ],
  },
  {
    id: "g12-fsm-03-contains-ab",
    title: { en: "Treasure Code", th: "รหัสสมบัติ" },
    difficulty: 3,
    learn: {
      title: { en: "Regular expressions and pattern-spotting machines", th: "นิพจน์ปรกติกับเครื่องจับรูปแบบ" },
      points: [
        { en: "A regular expression describes a language: | means or, * means repeat zero or more times.", th: "นิพจน์ปรกติบรรยายภาษา: | แปลว่า หรือ และ * แปลว่า ซ้ำศูนย์ครั้งขึ้นไป" },
        { en: "(a|b)* means any string of a's and b's, even the empty one.", th: "(a|b)* หมายถึงสตริงใดๆ ของ a กับ b รวมถึงสตริงว่างด้วย" },
        { en: "Every regular expression has an FSM that accepts the same language, and the other way round.", th: "ทุกนิพจน์ปรกติมี FSM ที่ยอมรับภาษาเดียวกัน และกลับกันก็จริง" },
        { en: "To spot a pattern, let each state mean \"how much of the pattern I have matched\".", th: "จะจับรูปแบบ ให้แต่ละสถานะหมายถึง \"จับคู่รูปแบบได้ถึงไหนแล้ว\"" },
      ],
      example: "Regex: (a|b)*bb  — ends in bb\nq0 (start): a→q0, b→q1\nq1: a→q0, b→q2\nq2 (accepting): a→q0, b→q2",
    },
    task: {
      en: "The treasure opens for any string that contains \"ab\" somewhere. As a regular expression: (a|b)*ab(a|b)*",
      th: "หีบสมบัติเปิดเมื่อสตริงมี \"ab\" อยู่ที่ไหนก็ได้ เขียนเป็นนิพจน์ปรกติได้ว่า (a|b)*ab(a|b)*",
    },
    alphabet: AB,
    regex: "(a|b)*ab(a|b)*",
    accepts: (s) => s.includes("ab"),
    examples: { accept: ["ab", "aab", "bab", "abba", "bbbaba"], reject: ["", "a", "b", "ba", "bbaa"] },
    starter: machine(["q1"], { q0: { a: "q1", b: "q0" }, q1: { a: "q1", b: "q0" } }),
    reference: containsAb,
    minStates: 3,
    maxStates: 5,
    intro: {
      en: "Pirates hid a chest on the atoll. It opens when the code contains \"ab\". Build the lock!",
      th: "โจรสลัดซ่อนหีบไว้บนอะทอลล์ หีบจะเปิดเมื่อรหัสมี \"ab\" มาสร้างแม่กุญแจกัน!",
    },
    win: { en: "The chest is open! Once \"ab\" is found, the machine stays happy forever.", th: "หีบเปิดแล้ว! เจอ \"ab\" เมื่อไหร่ เครื่องก็ยอมรับตลอดไป" },
    lesson: {
      en: "States track progress through the pattern: nothing yet, seen \"a\", seen \"ab\". The last state loops on everything.",
      th: "สถานะติดตามความคืบหน้าในรูปแบบ: ยังไม่เจอ เจอ \"a\" แล้ว เจอ \"ab\" แล้ว และสถานะสุดท้ายวนกลับตัวเองทุกสัญลักษณ์",
    },
    hints: [
      { en: "Use three states: nothing matched, just saw \"a\", found \"ab\".", th: "ใช้สามสถานะ: ยังไม่เจอ เพิ่งเห็น \"a\" และเจอ \"ab\" แล้ว" },
      { en: "From \"just saw a\", another a keeps you there. A b finishes the pattern. Once found, stay found.", th: "จาก \"เพิ่งเห็น a\" ถ้าเจอ a อีกก็อยู่ที่เดิม เจอ b ก็ครบรูปแบบ และเมื่อเจอแล้วก็อยู่ตรงนั้นตลอด" },
      answerHint(containsAb, AB),
    ],
  },
  {
    id: "g12-fsm-04-regex-trap",
    title: { en: "Ferry Ticket Checker", th: "เครื่องตรวจตั๋วเรือ" },
    difficulty: 4,
    learn: {
      title: { en: "Trap states: missing arrows reject", th: "สถานะกับดัก: ไม่มีลูกศรคือปฏิเสธ" },
      points: [
        { en: "In this game, a missing arrow means the machine falls into a trap and rejects.", th: "ในเกมนี้ ถ้าไม่มีลูกศร เครื่องจะตกกับดักและปฏิเสธทันที" },
        { en: "A full DFA would draw that trap as a dead state that loops on every symbol.", th: "DFA แบบเต็มจะวาดกับดักเป็นสถานะตายที่วนกลับตัวเองทุกสัญลักษณ์" },
        { en: "Read a regex left to right: a(a|b)*b means an a, then anything, then a final b.", th: "อ่านนิพจน์ปรกติจากซ้ายไปขวา: a(a|b)*b คือ a ตามด้วยอะไรก็ได้ แล้วปิดด้วย b" },
        { en: "The machine cannot see the future, so it must accept every time it sits on a b.", th: "เครื่องมองอนาคตไม่ได้ จึงต้องยอมรับทุกครั้งที่ตัวล่าสุดเป็น b" },
      ],
      example: "Regex: b(a|b)*  — starts with b\nq0 (start): b→q1, a→✗\nq1 (accepting): a→q1, b→q1",
    },
    task: {
      en: "A valid ferry ticket matches the regular expression a(a|b)*b: it starts with a and ends with b. Build a machine for it.",
      th: "ตั๋วเรือที่ถูกต้องตรงกับนิพจน์ปรกติ a(a|b)*b คือขึ้นต้นด้วย a และลงท้ายด้วย b สร้างเครื่องตรวจตั๋วนี้",
    },
    alphabet: AB,
    regex: "a(a|b)*b",
    accepts: (s) => s.length >= 2 && s.startsWith("a") && s.endsWith("b"),
    examples: { accept: ["ab", "aab", "abb", "abab", "aaabbb"], reject: ["", "a", "b", "ba", "bab", "aba"] },
    starter: machine(["q1"], { q0: { a: "q1", b: "q1" }, q1: { a: "q1", b: "q1" } }),
    reference: aThenB,
    minStates: 3,
    maxStates: 5,
    intro: {
      en: "The island ferry needs a ticket checker. Tickets must start with a and end with b.",
      th: "เรือข้ามเกาะต้องการเครื่องตรวจตั๋ว ตั๋วต้องขึ้นต้นด้วย a และลงท้ายด้วย b",
    },
    win: { en: "Ticket checker ready! A missing arrow rejected the bad starts.", th: "เครื่องตรวจตั๋วพร้อมแล้ว! การไม่มีลูกศรช่วยปฏิเสธตั๋วที่ขึ้นต้นผิด" },
    lesson: {
      en: "Turning a regex into an FSM: one part of the regex at a time. A wrong first symbol goes nowhere, which is a trap state.",
      th: "แปลงนิพจน์ปรกติเป็น FSM ทีละส่วน สัญลักษณ์แรกที่ผิดไม่มีที่ไป ซึ่งก็คือสถานะกับดัก",
    },
    hints: [
      { en: "From the start, only a is allowed. Leave the b arrow empty: that rejects.", th: "จากจุดเริ่ม อนุญาตแค่ a ปล่อยลูกศร b ว่างไว้ เท่ากับปฏิเสธ" },
      { en: "After the first a, keep two states: \"last was a\" and \"last was b\". Only the second accepts.", th: "หลัง a ตัวแรก ใช้สองสถานะ: \"ตัวล่าสุดเป็น a\" กับ \"ตัวล่าสุดเป็น b\" มีแค่อย่างหลังที่ยอมรับ" },
      answerHint(aThenB, AB),
    ],
  },
  {
    id: "g12-fsm-05-mod3",
    title: { en: "Three-Way Treasure Split", th: "แบ่งสมบัติสามส่วน" },
    difficulty: 5,
    boss: true,
    learn: {
      title: { en: "Machines that remember a remainder", th: "เครื่องที่จำเศษจากการหาร" },
      points: [
        { en: "Reading a binary number left to right: each new bit doubles the value, then adds the bit.", th: "อ่านเลขฐานสองจากซ้ายไปขวา: บิตใหม่แต่ละตัวทำให้ค่าเป็นสองเท่า แล้วบวกบิตนั้น" },
        { en: "So new value = 2 × old value + bit. You only need the old value's remainder.", th: "ค่าใหม่ = 2 × ค่าเดิม + บิต และเราต้องรู้แค่เศษของค่าเดิมก็พอ" },
        { en: "Make one state per remainder. The machine never needs the whole number.", th: "สร้างหนึ่งสถานะต่อหนึ่งเศษ เครื่องไม่ต้องจำตัวเลขทั้งตัวเลย" },
        { en: "This is why FSMs are powerful: finite memory, but numbers of any length.", th: "นี่คือพลังของ FSM: หน่วยความจำจำกัด แต่อ่านตัวเลขยาวแค่ไหนก็ได้" },
      ],
      example: "Language: binary numbers that are EVEN (multiple of 2)\nq0 (start, accepting) = remainder 0: 0→q0, 1→q1\nq1 = remainder 1: 0→q0, 1→q1",
    },
    task: {
      en: "Pirates split treasure three ways. Accept a binary number exactly when its value is a multiple of 3. Read it left to right. The empty string counts as 0.",
      th: "โจรสลัดแบ่งสมบัติเป็นสามส่วน ให้ยอมรับเลขฐานสองเมื่อค่าของมันหารด้วย 3 ลงตัวเท่านั้น อ่านจากซ้ายไปขวา และสตริงว่างนับเป็น 0",
    },
    alphabet: BIN,
    accepts: (s) => (s === "" ? 0 : parseInt(s, 2)) % 3 === 0,
    examples: { accept: ["", "0", "11", "110", "1001", "1111"], reject: ["1", "10", "100", "101", "111"] },
    starter: evenZeros,
    reference: mod3,
    minStates: 3,
    maxStates: 6,
    intro: {
      en: "The pirate captain only splits treasure that divides by 3. Build a machine that checks any binary number!",
      th: "กัปตันโจรสลัดจะแบ่งสมบัติเฉพาะจำนวนที่หารด้วย 3 ลงตัว สร้างเครื่องตรวจเลขฐานสองได้ทุกตัว!",
    },
    win: {
      en: "Perfect split! Three states, one per remainder, check numbers of any length.",
      th: "แบ่งได้ลงตัว! สามสถานะ หนึ่งสถานะต่อหนึ่งเศษ ตรวจเลขยาวแค่ไหนก็ได้",
    },
    lesson: {
      en: "The state is the remainder so far. On bit b, remainder r goes to (2r + b) mod 3. Only remainder 0 accepts.",
      th: "สถานะคือเศษ ณ ตอนนั้น เมื่อเจอบิต b เศษ r จะไปเป็น (2r + b) mod 3 และมีแค่เศษ 0 ที่ยอมรับ",
    },
    hints: [
      { en: "Use three states: remainder 0, 1 and 2. Remainder 0 is the start and the accepting state.", th: "ใช้สามสถานะ: เศษ 0, 1 และ 2 โดยเศษ 0 เป็นทั้งจุดเริ่มและสถานะยอมรับ" },
      { en: "Reading bit b from remainder r goes to (2r + b) mod 3. For example, remainder 1 then bit 0 gives 2.", th: "อ่านบิต b ตอนมีเศษ r จะไปที่ (2r + b) mod 3 เช่น เศษ 1 แล้วเจอบิต 0 จะได้ 2" },
      answerHint(mod3, BIN),
    ],
  },
];
