// Grade 12 · Island 8 · Number Systems Summit: two's complement, Boolean algebra,
// fixed-point binary fractions, normalised floating point, and toy RSA (A-level CS:
// data representation, Boolean algebra, encryption with modular arithmetic).
import type { PuzzleLevelData } from "../../puzzleLevels";

/** Python helpers shared by the rounds' py checks. */
const TC = `def tc(bits):
    v = int(bits, 2)
    return v - (1 << len(bits)) if bits[0] == "1" else v
`;

const FP =
  TC +
  `def fp(m, e):
    return tc(m) / 2 ** (len(m) - 1) * 2 ** tc(e)
`;

/** Truth table of an expression written with AND / OR / NOT over A, B, C. Prints the one
 *  option equivalent to the target, and fails if more or fewer than one option matches.
 *  Runs only in the verifier, on our own fixed expressions (eval is safe here). */
const BOOL = (target: string, options: string[]) => `from itertools import product
def table(expr):
    e = expr.replace("NOT", " not ").replace("AND", " and ").replace("OR", " or ")
    return tuple(eval(e, {}, dict(zip("ABC", v))) for v in product([False, True], repeat=3))
opts = ${JSON.stringify(options)}
m = [o for o in opts if table(o) == table(${JSON.stringify(target)})]
assert len(m) == 1, m
print(m[0])
`;

const BOOL_OPTS_1 = ["NOT A OR NOT B", "NOT A AND NOT B", "A OR B", "NOT A AND B"];
const BOOL_OPTS_2 = ["A", "B", "A AND B", "A OR B"];
const BOOL_OPTS_3 = ["A", "B", "NOT B", "A AND B"];
const BOOL_OPTS_4 = ["A AND NOT B", "NOT A AND B", "NOT A OR B", "A OR NOT B"];

export const NUMBER_SUMMIT: PuzzleLevelData[] = [
  {
    id: "g12-numbers-01-twos-complement",
    title: { en: "Below Sea Level", th: "ต่ำกว่าระดับน้ำทะเล" },
    difficulty: 1,
    learn: {
      title: { en: "Two's complement: negative binary", th: "ส่วนเติมเต็มสอง: เลขฐานสองติดลบ" },
      points: [
        { en: "In 8-bit two's complement the leftmost bit is worth −128 instead of +128.", th: "ในส่วนเติมเต็มสองแบบ 8 บิต บิตซ้ายสุดมีค่า −128 แทนที่จะเป็น +128" },
        { en: "To negate a number: write it in binary, flip every bit, then add 1.", th: "จะทำให้ติดลบ: เขียนเป็นฐานสอง กลับทุกบิต แล้วบวก 1" },
        { en: "So 8 bits hold −128 to 127. A leading 1 means the number is negative.", th: "8 บิตจึงเก็บได้ตั้งแต่ −128 ถึง 127 และถ้าบิตแรกเป็น 1 แปลว่าเป็นเลขติดลบ" },
        { en: "Subtraction is just adding the negative. If two positives add to a negative, that is overflow.", th: "การลบก็คือการบวกเลขติดลบ ถ้าบวกเลขบวกสองตัวแล้วได้เลขติดลบ แปลว่าเกิดโอเวอร์โฟลว์" },
      ],
      example: "−3 in 8 bits:\n+3      = 00000011\nflip    = 11111100\nadd 1   = 11111101",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "Write −5 as an 8-bit two's complement number.", th: "เขียน −5 เป็นเลขส่วนเติมเต็มสองแบบ 8 บิต" },
        answer: "11111011",
        placeholder: { en: "8 bits", th: "8 บิต" },
        hint: { en: "+5 is 00000101. Flip every bit, then add 1.", th: "+5 คือ 00000101 กลับทุกบิต แล้วบวก 1" },
        explain: { en: "00000101 → flip → 11111010 → add 1 → 11111011.", th: "00000101 → กลับบิต → 11111010 → บวก 1 → 11111011" },
        py: 'print(format(-5 & 0xFF, "08b"))',
      },
      {
        kind: "input",
        prompt: { en: "What denary number is 10110100 in 8-bit two's complement?", th: "10110100 ในส่วนเติมเต็มสองแบบ 8 บิต คือเลขฐานสิบเท่าไหร่?" },
        answer: "-76",
        hint: { en: "The first bit is worth −128. Add the rest: 32 + 16 + 4.", th: "บิตแรกมีค่า −128 แล้วบวกที่เหลือ: 32 + 16 + 4" },
        explain: { en: "−128 + 32 + 16 + 4 = −76.", th: "−128 + 32 + 16 + 4 = −76" },
        py: TC + 'print(tc("10110100"))',
      },
      {
        kind: "choice",
        prompt: { en: "What range can 8-bit two's complement hold?", th: "ส่วนเติมเต็มสองแบบ 8 บิตเก็บค่าได้ช่วงไหน?" },
        options: ["-128 to 127", "-127 to 127", "0 to 255", "-128 to 128"],
        answer: 0,
        explain: { en: "From 10000000 (−128) to 01111111 (127). There is one more negative than positive, because 0 uses a positive pattern.", th: "ตั้งแต่ 10000000 (−128) ถึง 01111111 (127) ฝั่งลบมีมากกว่าฝั่งบวกหนึ่งค่า เพราะ 0 ใช้รูปแบบฝั่งบวก" },
        py: 'print(f"{-2**7} to {2**7 - 1}")',
      },
      {
        kind: "order",
        prompt: { en: "Put these 8-bit two's complement numbers in order, smallest first.", th: "เรียงเลขส่วนเติมเต็มสองแบบ 8 บิตเหล่านี้จากน้อยไปมาก" },
        items: ["10000000", "11111111", "00000000", "00000001", "01111111"],
        explain: { en: "−128, −1, 0, 1, 127. Patterns starting with 1 are the negatives, and 11111111 is −1.", th: "−128, −1, 0, 1, 127 รูปแบบที่ขึ้นต้นด้วย 1 เป็นเลขติดลบ และ 11111111 คือ −1" },
        py: TC + 'print("\\n".join(sorted(["00000001", "11111111", "01111111", "10000000", "00000000"], key=tc)))',
      },
      {
        kind: "input",
        prompt: { en: "Work out 20 − 25 by adding 00010100 and the two's complement of 00011001. What 8 bits do you get?", th: "หา 20 − 25 โดยบวก 00010100 กับส่วนเติมเต็มสองของ 00011001 ได้ผลลัพธ์ 8 บิตอะไร?" },
        answer: "11111011",
        placeholder: { en: "8 bits", th: "8 บิต" },
        explain: { en: "−25 is 11100111. 00010100 + 11100111 = 11111011, which is −5. Correct!", th: "−25 คือ 11100111 แล้ว 00010100 + 11100111 = 11111011 ซึ่งคือ −5 ถูกต้อง!" },
        py: 'print(format((20 + (-25 & 0xFF)) & 0xFF, "08b"))',
      },
      {
        kind: "input",
        prompt: { en: "Add 01100100 (100) and 00111100 (60) in 8 bits. What denary value does the 8-bit result show in two's complement?", th: "บวก 01100100 (100) กับ 00111100 (60) แบบ 8 บิต ผลลัพธ์ 8 บิตแสดงค่าฐานสิบเท่าไหร่ในส่วนเติมเต็มสอง?" },
        answer: "-96",
        hint: { en: "160 is 10100000. Now read that as two's complement.", th: "160 คือ 10100000 ลองอ่านแบบส่วนเติมเต็มสอง" },
        explain: { en: "10100000 = −128 + 32 = −96. 160 doesn't fit in 8-bit two's complement: this is overflow.", th: "10100000 = −128 + 32 = −96 เพราะ 160 ใส่ในส่วนเติมเต็มสองแบบ 8 บิตไม่ได้ นี่คือโอเวอร์โฟลว์" },
        py: TC + 'print(tc(format((100 + 60) & 0xFF, "08b")))',
      },
    ],
    intro: {
      en: "Welcome to Number Systems Summit! Divers measure depth below sea level, so we need negative numbers in binary.",
      th: "ยินดีต้อนรับสู่ยอดเขาระบบตัวเลข! นักดำน้ำวัดความลึกใต้ระดับน้ำทะเล เราจึงต้องมีเลขติดลบในฐานสอง",
    },
    win: { en: "Deep dive done! Two's complement makes subtraction just another addition.", th: "ดำน้ำลึกสำเร็จ! ส่วนเติมเต็มสองทำให้การลบเป็นแค่การบวกอีกแบบหนึ่ง" },
    lesson: {
      en: "Two's complement gives the top bit a negative weight. Negate by flipping and adding 1, and watch out for overflow.",
      th: "ส่วนเติมเต็มสองให้บิตบนสุดมีน้ำหนักติดลบ ทำให้ติดลบได้ด้วยการกลับบิตแล้วบวก 1 และต้องระวังโอเวอร์โฟลว์",
    },
  },
  {
    id: "g12-numbers-02-boolean-algebra",
    title: { en: "Logic Ledge", th: "หน้าผาตรรกะ" },
    difficulty: 2,
    learn: {
      title: { en: "Boolean algebra and De Morgan's laws", th: "พีชคณิตบูลีนและกฎของเดอมอร์แกน" },
      points: [
        { en: "De Morgan: NOT (A AND B) = NOT A OR NOT B, and NOT (A OR B) = NOT A AND NOT B.", th: "เดอมอร์แกน: NOT (A AND B) = NOT A OR NOT B และ NOT (A OR B) = NOT A AND NOT B" },
        { en: "Absorption: A OR (A AND B) = A. Complement: B OR NOT B = 1.", th: "การดูดกลืน: A OR (A AND B) = A  ส่วนเติมเต็ม: B OR NOT B = 1" },
        { en: "Double negation: NOT NOT A = A. Distribution works like algebra: A AND (B OR C) = (A AND B) OR (A AND C).", th: "ปฏิเสธซ้อน: NOT NOT A = A และการกระจายทำได้เหมือนพีชคณิต: A AND (B OR C) = (A AND B) OR (A AND C)" },
        { en: "Two expressions are equal if they match on every row of the truth table. n inputs give 2ⁿ rows.", th: "นิพจน์สองตัวเท่ากันถ้าตรงกันทุกแถวของตารางค่าความจริง ข้อมูลเข้า n ตัวมี 2ⁿ แถว" },
      ],
      example: "Simplify NOT (NOT A AND NOT B):\n= NOT NOT A OR NOT NOT B   (De Morgan)\n= A OR B                   (double negation)",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "Which expression equals NOT (A AND B)?", th: "นิพจน์ไหนเท่ากับ NOT (A AND B)?" },
        options: BOOL_OPTS_1,
        answer: 0,
        explain: { en: "De Morgan: break the bar and change AND to OR. NOT (A AND B) = NOT A OR NOT B.", th: "เดอมอร์แกน: แยกนิเสธออกแล้วเปลี่ยน AND เป็น OR จึงได้ NOT A OR NOT B" },
        py: BOOL("NOT (A AND B)", BOOL_OPTS_1),
      },
      {
        kind: "choice",
        prompt: { en: "Simplify A OR (A AND B).", th: "ทำให้ A OR (A AND B) ง่ายลง" },
        options: BOOL_OPTS_2,
        answer: 0,
        explain: { en: "Absorption: whenever A AND B is true, A is already true. So the whole thing is just A.", th: "การดูดกลืน: เมื่อไหร่ที่ A AND B เป็นจริง A ก็จริงอยู่แล้ว ทั้งหมดจึงเหลือแค่ A" },
        py: BOOL("A OR (A AND B)", BOOL_OPTS_2),
      },
      {
        kind: "choice",
        prompt: { en: "Simplify (A AND B) OR (A AND NOT B).", th: "ทำให้ (A AND B) OR (A AND NOT B) ง่ายลง" },
        options: BOOL_OPTS_3,
        answer: 0,
        explain: { en: "Factor out A: A AND (B OR NOT B) = A AND 1 = A.", th: "ดึง A ออกมา: A AND (B OR NOT B) = A AND 1 = A" },
        py: BOOL("(A AND B) OR (A AND NOT B)", BOOL_OPTS_3),
      },
      {
        kind: "choice",
        prompt: { en: "Which expression equals NOT (NOT A OR B)?", th: "นิพจน์ไหนเท่ากับ NOT (NOT A OR B)?" },
        options: BOOL_OPTS_4,
        answer: 0,
        explain: { en: "De Morgan gives NOT NOT A AND NOT B, and NOT NOT A = A. So A AND NOT B.", th: "เดอมอร์แกนได้ NOT NOT A AND NOT B และ NOT NOT A = A จึงได้ A AND NOT B" },
        py: BOOL("NOT (NOT A OR B)", BOOL_OPTS_4),
      },
      {
        kind: "input",
        prompt: { en: "How many rows does a truth table with 4 inputs have?", th: "ตารางค่าความจริงที่มีข้อมูลเข้า 4 ตัวมีกี่แถว?" },
        answer: "16",
        explain: { en: "Each input doubles the rows: 2⁴ = 16.", th: "ข้อมูลเข้าแต่ละตัวทำให้แถวเพิ่มเป็นสองเท่า: 2⁴ = 16" },
        py: "print(2 ** 4)",
      },
      {
        kind: "input",
        prompt: { en: "For how many of the 8 rows of A, B, C is (A OR B) AND NOT C true?", th: "ในตาราง 8 แถวของ A, B, C นิพจน์ (A OR B) AND NOT C เป็นจริงกี่แถว?" },
        answer: "3",
        hint: { en: "C must be 0 (4 rows). Of those, A OR B fails only when A = B = 0.", th: "C ต้องเป็น 0 (มี 4 แถว) ในนั้น A OR B เป็นเท็จแค่ตอน A = B = 0" },
        explain: { en: "NOT C leaves 4 rows, and A OR B is true in 3 of them.", th: "NOT C เหลือ 4 แถว และ A OR B เป็นจริงใน 3 แถวจากนั้น" },
        py: "from itertools import product\nprint(sum(1 for a, b, c in product([0, 1], repeat=3) if (a or b) and not c))",
      },
    ],
    intro: {
      en: "On Logic Ledge, simpler circuits use fewer gates and less power. Let's simplify with Boolean algebra!",
      th: "บนหน้าผาตรรกะ วงจรที่ง่ายกว่าใช้เกตน้อยกว่าและกินไฟน้อยกว่า มาทำให้ง่ายด้วยพีชคณิตบูลีนกัน!",
    },
    win: { en: "Simplified! De Morgan and absorption cut the gates down.", th: "ทำให้ง่ายแล้ว! เดอมอร์แกนและการดูดกลืนช่วยลดจำนวนเกต" },
    lesson: {
      en: "Boolean identities let you rewrite logic into fewer gates. Any claimed identity can be checked with a truth table.",
      th: "เอกลักษณ์บูลีนช่วยเขียนตรรกะใหม่ให้ใช้เกตน้อยลง และเอกลักษณ์ใดๆ ตรวจได้ด้วยตารางค่าความจริง",
    },
  },
  {
    id: "g12-numbers-03-fixed-point",
    title: { en: "Fraction Falls", th: "น้ำตกเศษส่วน" },
    difficulty: 3,
    learn: {
      title: { en: "Binary fractions and fixed point", th: "เศษส่วนฐานสองและจุดตรึง" },
      points: [
        { en: "After the binary point, places are worth ½, ¼, ⅛, 1/16 … So 0.11 = 0.5 + 0.25 = 0.75.", th: "หลังจุดฐานสอง หลักมีค่า ½, ¼, ⅛, 1/16 … ดังนั้น 0.11 = 0.5 + 0.25 = 0.75" },
        { en: "Fixed point puts the binary point in a set place, for example 4 bits before and 4 after.", th: "จุดตรึงวางจุดฐานสองไว้ที่ตำแหน่งตายตัว เช่น 4 บิตหน้าจุดและ 4 บิตหลังจุด" },
        { en: "Only sums of halves, quarters, eighths… are exact. 0.1 in denary repeats forever in binary.", th: "ค่าที่แม่นยำมีแค่ผลรวมของครึ่ง หนึ่งในสี่ หนึ่งในแปด… ส่วน 0.1 ฐานสิบจะซ้ำไม่รู้จบในฐานสอง" },
        { en: "Fixed point can be two's complement too: the leftmost bit has a negative weight.", th: "จุดตรึงใช้ส่วนเติมเต็มสองได้ด้วย: บิตซ้ายสุดมีน้ำหนักติดลบ" },
      ],
      example: "11.01 = 2 + 1 + 0.25 = 3.25\n3.25 × 4 = 13 = 1101, then put the point 2 places from the right: 11.01",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "What is the binary number 101.11 in denary?", th: "เลขฐานสอง 101.11 คือเลขฐานสิบเท่าไหร่?" },
        answer: "5.75",
        explain: { en: "4 + 1 + 0.5 + 0.25 = 5.75.", th: "4 + 1 + 0.5 + 0.25 = 5.75" },
        py: 'print(int("10111", 2) / 4)',
      },
      {
        kind: "input",
        prompt: { en: "Write 6.625 in binary with 3 bits after the point.", th: "เขียน 6.625 เป็นฐานสองโดยมี 3 บิตหลังจุด" },
        answer: "110.101",
        hint: { en: "6 = 110. And 0.625 = 0.5 + 0.125.", th: "6 = 110 และ 0.625 = 0.5 + 0.125" },
        explain: { en: "6 = 110 and 0.625 = ½ + ⅛ = .101, so 110.101.", th: "6 = 110 และ 0.625 = ½ + ⅛ = .101 จึงได้ 110.101" },
        py: 'b = format(int(6.625 * 8), "b")\nprint(b[:-3] + "." + b[-3:])',
      },
      {
        kind: "choice",
        prompt: { en: "Which of these can NOT be stored exactly as a binary fraction?", th: "ข้อไหนเก็บเป็นเศษส่วนฐานสองแบบแม่นยำไม่ได้?" },
        options: ["0.1", "0.5", "0.75", "0.375"],
        answer: 0,
        explain: { en: "0.1 = 1/10, and 10 has a factor of 5, so its binary form repeats: 0.000110011… The others are sums of powers of ½.", th: "0.1 = 1/10 และ 10 มีตัวประกอบ 5 รูปฐานสองจึงซ้ำไม่จบ: 0.000110011… ส่วนข้ออื่นเป็นผลรวมของกำลังของ ½" },
        py: 'from fractions import Fraction\nopts = ["0.1", "0.5", "0.75", "0.375"]\nbad = [o for o in opts if Fraction(o).denominator & (Fraction(o).denominator - 1)]\nassert len(bad) == 1\nprint(bad[0])',
      },
      {
        kind: "input",
        prompt: { en: "Unsigned fixed point with 4 bits before the point and 4 after (1111.1111 is the top). What is the largest value?", th: "จุดตรึงแบบไม่มีเครื่องหมาย มี 4 บิตหน้าจุดและ 4 บิตหลังจุด (สูงสุดคือ 1111.1111) ค่าที่มากที่สุดคือเท่าไหร่?" },
        answer: "15.9375",
        explain: { en: "1111 = 15 and .1111 = 15/16 = 0.9375, so 15.9375.", th: "1111 = 15 และ .1111 = 15/16 = 0.9375 จึงได้ 15.9375" },
        py: "print((2 ** 8 - 1) / 16)",
      },
      {
        kind: "input",
        prompt: { en: "In the same format, what is the smallest gap between two values?", th: "ในรูปแบบเดียวกัน ช่องว่างที่เล็กที่สุดระหว่างสองค่าคือเท่าไหร่?" },
        answer: "0.0625",
        explain: { en: "The last bit is worth 1/16 = 0.0625. That is the precision of this format.", th: "บิตสุดท้ายมีค่า 1/16 = 0.0625 นี่คือความละเอียดของรูปแบบนี้" },
        py: "print(1 / 16)",
      },
      {
        kind: "input",
        prompt: { en: "Two's complement fixed point, 4 bits before the point and 4 after: what is 1110.1000 in denary?", th: "จุดตรึงแบบส่วนเติมเต็มสอง 4 บิตหน้าจุดและ 4 บิตหลังจุด: 1110.1000 คือเลขฐานสิบเท่าไหร่?" },
        answer: "-1.5",
        hint: { en: "The leftmost bit is worth −8. Then add 4 + 2 + 0.5.", th: "บิตซ้ายสุดมีค่า −8 แล้วบวก 4 + 2 + 0.5" },
        explain: { en: "−8 + 4 + 2 + 0.5 = −1.5.", th: "−8 + 4 + 2 + 0.5 = −1.5" },
        py: TC + 'print(tc("11101000") / 16)',
      },
    ],
    intro: {
      en: "The waterfall gauge measures water in fractions of a metre. How does a computer store 5.75 in binary?",
      th: "มาตรวัดที่น้ำตกวัดน้ำเป็นเศษส่วนของเมตร คอมพิวเตอร์เก็บ 5.75 เป็นฐานสองยังไงนะ?",
    },
    win: { en: "Measured! Fixed point is simple and fast, but its range and precision are fixed.", th: "วัดได้แล้ว! จุดตรึงง่ายและเร็ว แต่ช่วงค่าและความละเอียดตายตัว" },
    lesson: {
      en: "Binary fractions use ½, ¼, ⅛… Fixed point fixes where the point goes, so the gap between values never changes.",
      th: "เศษส่วนฐานสองใช้ ½, ¼, ⅛… และจุดตรึงกำหนดตำแหน่งจุดไว้ ช่องว่างระหว่างค่าจึงไม่เปลี่ยน",
    },
  },
  {
    id: "g12-numbers-04-floating-point",
    title: { en: "Floating Clouds", th: "เมฆลอยตัว" },
    difficulty: 4,
    learn: {
      title: { en: "Floating point: mantissa × 2^exponent", th: "จุดลอยตัว: แมนทิสซา × 2^เลขชี้กำลัง" },
      points: [
        { en: "Here: an 8-bit two's complement mantissa with the point after the first bit, and a 4-bit two's complement exponent.", th: "ในด่านนี้: แมนทิสซาส่วนเติมเต็มสอง 8 บิตที่มีจุดอยู่หลังบิตแรก และเลขชี้กำลังส่วนเติมเต็มสอง 4 บิต" },
        { en: "Value = mantissa × 2^exponent. A positive exponent moves the point right.", th: "ค่า = แมนทิสซา × 2^เลขชี้กำลัง ถ้าเลขชี้กำลังเป็นบวก จุดจะเลื่อนไปทางขวา" },
        { en: "Normalised means the first two bits differ: 0.1… for positive, 1.0… for negative. It gives the most precision.", th: "นอร์มัลไลซ์คือสองบิตแรกต่างกัน: 0.1… สำหรับเลขบวก 1.0… สำหรับเลขลบ ทำให้ได้ความละเอียดสูงสุด" },
        { en: "More mantissa bits = more precision. More exponent bits = more range.", th: "บิตแมนทิสซามากขึ้น = ละเอียดขึ้น บิตเลขชี้กำลังมากขึ้น = ช่วงกว้างขึ้น" },
      ],
      example: "Mantissa 0.1100000, exponent 0010 (+2)\n0.11 × 2² = 11.0 = 3",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "Mantissa 0.1010000, exponent 0011. What denary value is this?", th: "แมนทิสซา 0.1010000 เลขชี้กำลัง 0011 คือเลขฐานสิบเท่าไหร่?" },
        answer: "5",
        accept: ["5.0"],
        hint: { en: "The exponent is +3, so move the point 3 places right: 0101.0000.", th: "เลขชี้กำลังคือ +3 เลื่อนจุดไปทางขวา 3 ตำแหน่ง: 0101.0000" },
        explain: { en: "0.101 × 2³ = 101 = 5.", th: "0.101 × 2³ = 101 = 5" },
        py: FP + 'print(f"{fp("01010000", "0011"):g}")',
      },
      {
        kind: "input",
        prompt: { en: "Mantissa 1.0110000, exponent 0010. What denary value is this?", th: "แมนทิสซา 1.0110000 เลขชี้กำลัง 0010 คือเลขฐานสิบเท่าไหร่?" },
        answer: "-2.5",
        hint: { en: "The mantissa is negative: −1 + 0.25 + 0.125 = −0.625. Then multiply by 2².", th: "แมนทิสซาติดลบ: −1 + 0.25 + 0.125 = −0.625 แล้วคูณด้วย 2²" },
        explain: { en: "Mantissa = −0.625, and −0.625 × 4 = −2.5.", th: "แมนทิสซา = −0.625 และ −0.625 × 4 = −2.5" },
        py: FP + 'print(f"{fp("10110000", "0010"):g}")',
      },
      {
        kind: "choice",
        prompt: { en: "Which mantissa is normalised?", th: "แมนทิสซาไหนอยู่ในรูปนอร์มัลไลซ์?" },
        options: ["0.1011000", "0.0101100", "1.1010000", "0.0010110"],
        answer: 0,
        explain: { en: "Normalised mantissas start 0.1 or 1.0. The others waste bits on leading 0s or 1s.", th: "แมนทิสซาที่นอร์มัลไลซ์แล้วขึ้นต้นด้วย 0.1 หรือ 1.0 ส่วนข้ออื่นเสียบิตไปกับ 0 หรือ 1 ที่นำหน้า" },
        py: 'opts = ["0.1011000", "0.0101100", "1.1010000", "0.0010110"]\nok = [o for o in opts if o[0] != o[2]]\nassert len(ok) == 1\nprint(ok[0])',
      },
      {
        kind: "input",
        prompt: { en: "Normalise mantissa 0.0011010 with exponent 0101. What is the new exponent, as 4 bits?", th: "นอร์มัลไลซ์แมนทิสซา 0.0011010 ที่มีเลขชี้กำลัง 0101 เลขชี้กำลังใหม่เป็น 4 บิตคืออะไร?" },
        answer: "0011",
        hint: { en: "Shift the mantissa left until it starts 0.1. Each shift left takes 1 off the exponent.", th: "เลื่อนแมนทิสซาไปทางซ้ายจนขึ้นต้นด้วย 0.1 ทุกครั้งที่เลื่อนซ้าย ให้ลดเลขชี้กำลังลง 1" },
        explain: { en: "Shift left twice: 0.1101000. The exponent drops from 5 to 3, which is 0011.", th: "เลื่อนซ้ายสองครั้ง: 0.1101000 เลขชี้กำลังลดจาก 5 เป็น 3 คือ 0011" },
        py: TC + 'm = "00011010"\ns = 0\nwhile m[1 + s] == m[0]:\n    s += 1\nprint(format(tc("0101") - s, "04b"))',
      },
      {
        kind: "choice",
        prompt: { en: "A system moves one bit from the exponent to the mantissa. What happens?", th: "ระบบหนึ่งย้ายบิตหนึ่งบิตจากเลขชี้กำลังไปให้แมนทิสซา จะเกิดอะไรขึ้น?" },
        options: ["More precision, less range", "More range, less precision", "More of both", "No change"],
        answer: 0,
        explain: { en: "Mantissa bits give precision; exponent bits give range. It is always a trade-off for a fixed number of bits.", th: "บิตแมนทิสซาให้ความละเอียด บิตเลขชี้กำลังให้ช่วงค่า เมื่อจำนวนบิตรวมตายตัว ก็ต้องแลกกันเสมอ" },
      },
      {
        kind: "input",
        prompt: { en: "Mantissa 0.1100000, exponent 1110. What denary value is this?", th: "แมนทิสซา 0.1100000 เลขชี้กำลัง 1110 คือเลขฐานสิบเท่าไหร่?" },
        answer: "0.1875",
        hint: { en: "1110 is −2, so move the point 2 places LEFT.", th: "1110 คือ −2 จึงเลื่อนจุดไปทางซ้าย 2 ตำแหน่ง" },
        explain: { en: "0.75 × 2⁻² = 0.1875 (binary 0.0011).", th: "0.75 × 2⁻² = 0.1875 (ฐานสอง 0.0011)" },
        py: FP + 'print(f"{fp("01100000", "1110"):g}")',
      },
    ],
    intro: {
      en: "Cloud heights range from tiny to huge. Floating point stores both, by letting the binary point float!",
      th: "ความสูงของเมฆมีตั้งแต่น้อยมากไปจนมหาศาล จุดลอยตัวเก็บได้ทั้งสองแบบ ด้วยการปล่อยให้จุดฐานสองลอยไปมา!",
    },
    win: { en: "Afloat! Mantissa for precision, exponent for range.", th: "ลอยได้แล้ว! แมนทิสซาให้ความละเอียด เลขชี้กำลังให้ช่วงค่า" },
    lesson: {
      en: "Floating point = mantissa × 2^exponent. Normalising keeps the most significant bits, so you get the best precision.",
      th: "จุดลอยตัว = แมนทิสซา × 2^เลขชี้กำลัง การนอร์มัลไลซ์เก็บบิตที่สำคัญที่สุดไว้ จึงได้ความละเอียดดีที่สุด",
    },
  },
  {
    id: "g12-numbers-05-rsa",
    title: { en: "Secret Summit Signal", th: "สัญญาณลับบนยอดเขา" },
    difficulty: 5,
    boss: true,
    learn: {
      title: { en: "Toy RSA: public-key encryption", th: "RSA ฉบับย่อ: การเข้ารหัสแบบกุญแจสาธารณะ" },
      points: [
        { en: "Pick two primes p and q. Then n = p × q, and φ(n) = (p − 1)(q − 1).", th: "เลือกจำนวนเฉพาะสองตัว p และ q แล้ว n = p × q และ φ(n) = (p − 1)(q − 1)" },
        { en: "Choose e with no common factor with φ(n). The public key is (e, n).", th: "เลือก e ที่ไม่มีตัวประกอบร่วมกับ φ(n) กุญแจสาธารณะคือ (e, n)" },
        { en: "Find d so that e × d mod φ(n) = 1. The private key is (d, n).", th: "หา d ที่ทำให้ e × d mod φ(n) = 1 กุญแจส่วนตัวคือ (d, n)" },
        { en: "Encrypt: c = mᵉ mod n. Decrypt: m = cᵈ mod n. It is safe because factorising a huge n is very hard.", th: "เข้ารหัส: c = mᵉ mod n  ถอดรหัส: m = cᵈ mod n ปลอดภัยเพราะการแยกตัวประกอบ n ที่ใหญ่มากนั้นยากมาก" },
      ],
      example: "Tiny example: p = 5, q = 11\nn = 55, φ = 40, e = 3, d = 27 (3 × 27 = 81 = 2 × 40 + 1)\nEncrypt m = 9: 9³ mod 55 = 729 mod 55 = 14\nDecrypt: 14²⁷ mod 55 = 9",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "Our primes are p = 7 and q = 13. What is n = p × q?", th: "จำนวนเฉพาะของเราคือ p = 7 และ q = 13 แล้ว n = p × q เท่ากับเท่าไหร่?" },
        answer: "91",
        explain: { en: "7 × 13 = 91. n is public; p and q stay secret.", th: "7 × 13 = 91 โดย n เปิดเผยได้ แต่ p และ q ต้องเก็บเป็นความลับ" },
        py: "print(7 * 13)",
      },
      {
        kind: "input",
        prompt: { en: "What is φ(n) = (p − 1)(q − 1)?", th: "φ(n) = (p − 1)(q − 1) เท่ากับเท่าไหร่?" },
        answer: "72",
        explain: { en: "6 × 12 = 72.", th: "6 × 12 = 72" },
        py: "print((7 - 1) * (13 - 1))",
      },
      {
        kind: "choice",
        prompt: { en: "Which e can we use? It must share no factor (except 1) with 72.", th: "ใช้ e ตัวไหนได้? ต้องไม่มีตัวประกอบร่วมกับ 72 (ยกเว้น 1)" },
        options: ["3", "4", "5", "6"],
        answer: 2,
        explain: { en: "72 = 2³ × 3², so any e with a factor 2 or 3 fails. 5 is coprime with 72.", th: "72 = 2³ × 3² ดังนั้น e ที่มีตัวประกอบ 2 หรือ 3 ใช้ไม่ได้ และ 5 เป็นจำนวนเฉพาะสัมพัทธ์กับ 72" },
        py: 'from math import gcd\nok = [o for o in ["3", "4", "5", "6"] if gcd(int(o), 72) == 1]\nassert len(ok) == 1\nprint(ok[0])',
      },
      {
        kind: "input",
        prompt: { en: "Find the private exponent d: 5 × d mod 72 = 1, with d between 1 and 71.", th: "หาเลขชี้กำลังส่วนตัว d: 5 × d mod 72 = 1 โดย d อยู่ระหว่าง 1 ถึง 71" },
        answer: "29",
        hint: { en: "Look for a multiple of 72, plus 1, that divides by 5: 73? 145?", th: "หาพหุคูณของ 72 บวก 1 ที่หารด้วย 5 ลงตัว: 73? 145?" },
        explain: { en: "5 × 29 = 145 = 2 × 72 + 1. So d = 29.", th: "5 × 29 = 145 = 2 × 72 + 1 ดังนั้น d = 29" },
        py: "print(pow(5, -1, 72))",
      },
      {
        kind: "input",
        prompt: { en: "Encrypt the message m = 10 with the public key (5, 91): c = 10⁵ mod 91.", th: "เข้ารหัสข้อความ m = 10 ด้วยกุญแจสาธารณะ (5, 91): c = 10⁵ mod 91" },
        answer: "82",
        hint: { en: "10² = 100 = 9 (mod 91). So 10⁴ = 81, and 10⁵ = 810 mod 91.", th: "10² = 100 ≡ 9 (mod 91) ดังนั้น 10⁴ ≡ 81 และ 10⁵ ≡ 810 mod 91" },
        explain: { en: "Reduce as you go: 10⁵ mod 91 = 82. Anyone can encrypt with the public key.", th: "ลดค่าไปเรื่อยๆ ระหว่างคำนวณ: 10⁵ mod 91 = 82 ใครก็เข้ารหัสด้วยกุญแจสาธารณะได้" },
        py: "print(pow(10, 5, 91))",
      },
      {
        kind: "input",
        prompt: { en: "A friend sends you c = 3. Decrypt it with your private key: m = 3²⁹ mod 91.", th: "เพื่อนส่ง c = 3 มา ถอดรหัสด้วยกุญแจส่วนตัวของเรา: m = 3²⁹ mod 91" },
        answer: "61",
        hint: { en: "Square and multiply: 3² = 9, 3⁴ = 81, 3⁸ = 81² mod 91 … then combine 29 = 16 + 8 + 4 + 1.", th: "ยกกำลังสองแล้วคูณ: 3² = 9, 3⁴ = 81, 3⁸ = 81² mod 91 … แล้วรวม 29 = 16 + 8 + 4 + 1" },
        explain: { en: "3²⁹ mod 91 = 61. Check: 61⁵ mod 91 = 3. Only the holder of d can do this quickly.", th: "3²⁹ mod 91 = 61 ตรวจสอบ: 61⁵ mod 91 = 3 มีแค่คนที่ถือ d เท่านั้นที่ทำได้เร็ว" },
        py: "m = pow(3, 29, 91)\nassert pow(m, 5, 91) == 3\nprint(m)",
      },
    ],
    intro: {
      en: "At the summit, you must send a secret signal that only your friend can read. Build a tiny RSA! This is the final boss.",
      th: "บนยอดเขา เราต้องส่งสัญญาณลับที่เพื่อนอ่านได้คนเดียว มาสร้าง RSA ตัวจิ๋วกัน! นี่คือบอสสุดท้าย",
    },
    win: {
      en: "Signal sent and decrypted! RSA turns modular arithmetic into public-key security.",
      th: "ส่งสัญญาณและถอดรหัสสำเร็จ! RSA เปลี่ยนเลขคณิตมอดุลาร์ให้เป็นความปลอดภัยแบบกุญแจสาธารณะ",
    },
    lesson: {
      en: "RSA: public (e, n) to encrypt, private (d, n) to decrypt. Real keys use primes hundreds of digits long.",
      th: "RSA: ใช้ (e, n) สาธารณะเข้ารหัส และ (d, n) ส่วนตัวถอดรหัส กุญแจจริงใช้จำนวนเฉพาะยาวหลายร้อยหลัก",
    },
  },
];
