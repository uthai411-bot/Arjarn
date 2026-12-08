// Grade 6 · Island 7 · Secret Code Cove (puzzle): Caesar cipher encode / decode, finding the
// shift from a hint, brute-forcing a short word, letter frequency, why Caesar is weak, and a
// simple substitution key (สสวท. ป.6 การใช้เทคโนโลยีสารสนเทศอย่างปลอดภัย — the idea of keeping
// data secret; CSTA 1B-NI-05 / 2-NI-06 encryption). Every cipher answer is computed by `py`.
import type { PuzzleLevelData } from "../../puzzleLevels";

/** Python: Caesar shift (capital letters only; other characters stay the same). */
const CAESAR = `def caesar(text, shift):
    out = ""
    for ch in text:
        if "A" <= ch <= "Z":
            out += chr((ord(ch) - 65 + shift) % 26 + 65)
        else:
            out += ch
    return out

def find_shift(plain, code):
    return (ord(code[0]) - ord(plain[0])) % 26

def brute(code, words):
    # try every shift back; print each real word found (a fair puzzle has exactly one)
    for s in range(1, 26):
        d = caesar(code, -s)
        if d in words:
            print(d)
`;

const py = (body: string) => `${CAESAR}\n${body}`;

/** A substitution key for a few letters (plain → code). */
const KEY: Record<string, string> = { A: "M", E: "K", I: "Z", N: "P", R: "B", S: "X", T: "D" };
const KEY_TABLE = { columns: ["Plain", ...Object.keys(KEY)], rows: [["Code", ...Object.values(KEY)]] };
const KEY_PY = `KEY = ${JSON.stringify(KEY)}\nBACK = {v: k for k, v in KEY.items()}`;

const ANIMALS = '{"CAT", "DOG", "COW", "PIG", "RAT", "ANT", "BAT", "OWL", "BEE", "FOX", "HEN", "YAK", "EEL", "APE"}';
const FRUITS = '{"APPLE", "MANGO", "LIME", "GRAPE", "LEMON", "DURIAN", "GUAVA", "PAPAYA", "BANANA", "MELON", "LYCHEE"}';

export const SECRET_CODE_COVE: PuzzleLevelData[] = [
  {
    id: "g6-cipher-01-shift",
    title: { en: "Shift by One", th: "เลื่อนทีละตัว" },
    difficulty: 1,
    learn: {
      title: { en: "The Caesar cipher shifts letters", th: "รหัสซีซาร์เลื่อนตัวอักษร" },
      points: [
        { en: "A cipher turns a message into a secret code. Julius Caesar used this one 2000 years ago.", th: "รหัสลับเปลี่ยนข้อความให้เป็นรหัส จูเลียส ซีซาร์ใช้วิธีนี้เมื่อ 2000 ปีก่อน" },
        { en: "With shift 3, every letter moves 3 places along the alphabet: A → D, B → E.", th: "ถ้าเลื่อน 3 ทุกตัวอักษรขยับไป 3 ตำแหน่งในตัวอักษร: A → D, B → E" },
        { en: "At the end, wrap around to the start: with shift 1, Z → A.", th: "เมื่อถึงตัวสุดท้าย ให้วนกลับไปเริ่มใหม่: เลื่อน 1 จะได้ Z → A" },
      ],
      example: "A B C D E F G H I J K L M\nN O P Q R S T U V W X Y Z\nshift 2: SUN → UWP",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "Encode CAT with shift 1.", th: "เข้ารหัสคำว่า CAT ด้วยการเลื่อน 1" },
        answer: "DBU",
        placeholder: { en: "the code", th: "รหัส" },
        explain: { en: "Move each letter one step: C → D, A → B, T → U.", th: "ขยับแต่ละตัวไปหนึ่งตำแหน่ง: C → D, A → B, T → U" },
        py: py('print(caesar("CAT", 1))'),
      },
      {
        kind: "choice",
        prompt: { en: "With shift 3, what does A become?", th: "ถ้าเลื่อน 3 ตัว A จะกลายเป็นอะไร?" },
        options: ["D", "C", "B", "X"],
        answer: 0,
        explain: { en: "Count 3 steps: A → B → C → D.", th: "นับไป 3 ขั้น: A → B → C → D" },
        py: py('print(caesar("A", 3))'),
      },
      {
        kind: "input",
        prompt: { en: "Encode DOG with shift 2.", th: "เข้ารหัสคำว่า DOG ด้วยการเลื่อน 2" },
        answer: "FQI",
        placeholder: { en: "the code", th: "รหัส" },
        explain: { en: "D → F, O → Q, G → I. Every letter moves the same 2 steps.", th: "D → F, O → Q, G → I ทุกตัวขยับ 2 ขั้นเท่ากัน" },
        py: py('print(caesar("DOG", 2))'),
      },
      {
        kind: "choice",
        prompt: { en: "With shift 1, what does Z become?", th: "ถ้าเลื่อน 1 ตัว Z จะกลายเป็นอะไร?" },
        options: ["A", "Y", "B", "Z"],
        answer: 0,
        explain: { en: "There is no letter after Z, so we wrap around to the start: Z → A.", th: "ไม่มีตัวอักษรหลัง Z จึงวนกลับไปเริ่มต้น: Z → A" },
        hint: { en: "Imagine the alphabet in a circle.", th: "นึกภาพตัวอักษรเรียงเป็นวงกลม" },
        py: py('print(caesar("Z", 1))'),
      },
      {
        kind: "input",
        prompt: { en: "Encode MANGO with shift 3.", th: "เข้ารหัสคำว่า MANGO ด้วยการเลื่อน 3" },
        answer: "PDQJR",
        placeholder: { en: "the code", th: "รหัส" },
        explain: { en: "M → P, A → D, N → Q, G → J, O → R.", th: "M → P, A → D, N → Q, G → J, O → R" },
        py: py('print(caesar("MANGO", 3))'),
      },
    ],
    intro: {
      en: "Ahoy, code breaker! Pirates left secret notes in this cove. First, learn to make a code yourself.",
      th: "สวัสดีนักถอดรหัส! โจรสลัดทิ้งข้อความลับไว้ในอ่าวนี้ ก่อนอื่นมาหัดสร้างรหัสเองกันก่อน",
    },
    win: { en: "You can write in Caesar code!", th: "เขียนรหัสซีซาร์ได้แล้ว!" },
    lesson: {
      en: "Caesar cipher: move every letter the same number of steps, and wrap from Z back to A.",
      th: "รหัสซีซาร์: ขยับทุกตัวอักษรไปเท่า ๆ กัน และวนจาก Z กลับไป A",
    },
  },
  {
    id: "g6-cipher-02-decode",
    title: { en: "Decode the Note", th: "ถอดรหัสข้อความ" },
    difficulty: 2,
    learn: {
      title: { en: "Decoding goes backwards", th: "การถอดรหัสคือการถอยกลับ" },
      points: [
        { en: "To decode, move every letter back by the same shift.", th: "การถอดรหัส ให้ขยับทุกตัวอักษรถอยหลังด้วยจำนวนเท่าเดิม" },
        { en: "The shift is the key. Sender and receiver must both know it.", th: "จำนวนที่เลื่อนคือกุญแจ ทั้งผู้ส่งและผู้รับต้องรู้" },
        { en: "Going back from A wraps to Z: with shift 1, A decodes to Z.", th: "ถอยจาก A จะวนไป Z: ถ้าเลื่อน 1 ตัว A ถอดได้ Z" },
      ],
      example: "Code: VXQ, shift 3\nV → S, X → U, Q → N\nMessage: SUN",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "Decode SJDF. The shift was 1.", th: "ถอดรหัส SJDF ใช้การเลื่อน 1" },
        answer: "RICE",
        placeholder: { en: "the message", th: "ข้อความ" },
        explain: { en: "Move each letter 1 back: S → R, J → I, D → C, F → E.", th: "ถอยแต่ละตัวไป 1: S → R, J → I, D → C, F → E" },
        py: py('print(caesar("SJDF", -1))'),
      },
      {
        kind: "input",
        prompt: { en: "Decode DQQM. The shift was 2.", th: "ถอดรหัส DQQM ใช้การเลื่อน 2" },
        answer: "BOOK",
        placeholder: { en: "the message", th: "ข้อความ" },
        explain: { en: "Move each letter 2 back: D → B, Q → O, Q → O, M → K.", th: "ถอยแต่ละตัวไป 2: D → B, Q → O, Q → O, M → K" },
        py: py('print(caesar("DQQM", -2))'),
      },
      {
        kind: "choice",
        prompt: { en: "A message was coded with shift 3. How do you decode it?", th: "ข้อความถูกเข้ารหัสด้วยการเลื่อน 3 จะถอดรหัสอย่างไร?" },
        options: ["Move every letter 3 back", "Move every letter 3 forward", "Move only the first letter", "Read it backwards"],
        answer: 0,
        explain: { en: "Decoding undoes encoding. Forward 3 is undone by back 3.", th: "การถอดรหัสคือการย้อนการเข้ารหัส เดินหน้า 3 ต้องย้อนกลับด้วยการถอย 3" },
      },
      {
        kind: "input",
        prompt: { en: "Decode WHPSOH. The shift was 3.", th: "ถอดรหัส WHPSOH ใช้การเลื่อน 3" },
        answer: "TEMPLE",
        placeholder: { en: "the message", th: "ข้อความ" },
        explain: { en: "W → T, H → E, P → M, S → P, O → L, H → E.", th: "W → T, H → E, P → M, S → P, O → L, H → E" },
        py: py('print(caesar("WHPSOH", -3))'),
      },
      {
        kind: "input",
        prompt: { en: "Careful at the start of the alphabet! Decode CRR. The shift was 3.", th: "ระวังตรงต้นตัวอักษร! ถอดรหัส CRR ใช้การเลื่อน 3" },
        answer: "ZOO",
        placeholder: { en: "the message", th: "ข้อความ" },
        explain: { en: "C back 3 is B, A, then wrap to Z. R back 3 is O. ZOO!", th: "C ถอย 3 คือ B, A แล้ววนไป Z ส่วน R ถอย 3 คือ O ได้ ZOO!" },
        hint: { en: "Before A comes Z.", th: "ก่อน A คือ Z" },
        py: py('print(caesar("CRR", -3))'),
      },
      {
        kind: "choice",
        prompt: { en: "You encode a word with shift 5, then decode it with shift 5. What do you get?", th: "เข้ารหัสคำหนึ่งด้วยการเลื่อน 5 แล้วถอดด้วยการเลื่อน 5 จะได้อะไร?" },
        options: ["The original word", "A new secret word", "The word shifted by 10", "Only the letter E"],
        answer: 0,
        explain: { en: "Back 5 exactly undoes forward 5, so you get the word you started with.", th: "ถอย 5 ย้อนการเดินหน้า 5 ได้พอดี จึงได้คำเดิมที่เริ่มต้น" },
        py: py('word = "KRATHONG"\nprint("The original word" if caesar(caesar(word, 5), -5) == word else "A new secret word")'),
      },
    ],
    intro: {
      en: "We found notes in a bottle! Each one says its shift. Decode them.",
      th: "เจอข้อความในขวด! แต่ละข้อความบอกจำนวนที่เลื่อนไว้ มาถอดรหัสกัน",
    },
    win: { en: "Every note decoded!", th: "ถอดรหัสได้ครบทุกข้อความ!" },
    lesson: {
      en: "To decode, move each letter back by the shift. The shift is the secret key.",
      th: "การถอดรหัส ให้ถอยแต่ละตัวอักษรตามจำนวนที่เลื่อน จำนวนนี้คือกุญแจลับ",
    },
  },
  {
    id: "g6-cipher-03-crack",
    title: { en: "Find the Shift", th: "หาจำนวนที่เลื่อน" },
    difficulty: 3,
    learn: {
      title: { en: "Cracking Caesar without the key", th: "ถอดรหัสซีซาร์โดยไม่มีกุญแจ" },
      points: [
        { en: "If you know one letter of the message, count the steps to its code letter. That is the shift.", th: "ถ้ารู้ตัวอักษรหนึ่งตัวของข้อความ นับขั้นไปหาตัวอักษรในรหัส นั่นคือจำนวนที่เลื่อน" },
        { en: "Brute force means trying every possible key until one makes sense.", th: "การเดาทุกแบบ (brute force) คือการลองกุญแจทุกตัวจนเจอตัวที่อ่านออก" },
        { en: "Caesar has only 25 useful shifts. That is very easy to try.", th: "รหัสซีซาร์มีจำนวนที่เลื่อนได้แค่ 25 แบบ ลองครบได้ง่ายมาก" },
      ],
      example: "We know K became N.\nK → L → M → N: 3 steps, so the shift is 3.",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "A became E in the code. What is the shift?", th: "A กลายเป็น E ในรหัส เลื่อนไปเท่าไร?" },
        answer: "4",
        explain: { en: "A → B → C → D → E is 4 steps.", th: "A → B → C → D → E คือ 4 ขั้น" },
        py: py('print(find_shift("A", "E"))'),
      },
      {
        kind: "input",
        prompt: { en: "The message starts with S. The code starts with V. What is the shift?", th: "ข้อความขึ้นต้นด้วย S รหัสขึ้นต้นด้วย V เลื่อนไปเท่าไร?" },
        answer: "3",
        explain: { en: "S → T → U → V is 3 steps. Now you could decode the whole message!", th: "S → T → U → V คือ 3 ขั้น ตอนนี้ถอดรหัสทั้งข้อความได้แล้ว!" },
        py: py('print(find_shift("S", "V"))'),
      },
      {
        kind: "choice",
        prompt: { en: "The code is IBU. Try shifting back 1, 2, 3, 4. Which is a real word?", th: "รหัสคือ IBU ลองถอยกลับ 1, 2, 3, 4 คำไหนเป็นคำจริง?" },
        options: ["HAT", "GZS", "FYR", "EXQ"],
        answer: 0,
        explain: { en: "Back 1 gives HAT. The others are nonsense, so the shift was 1.", th: "ถอย 1 ได้ HAT ส่วนคำอื่นอ่านไม่ออก จึงเลื่อนไป 1" },
        py: py('brute("IBU", {"HAT", "CAT", "SUN", "MAP", "BUS"})'),
      },
      {
        kind: "input",
        prompt: { en: "The code FDW hides an animal. What animal is it?", th: "รหัส FDW ซ่อนชื่อสัตว์ไว้ สัตว์อะไร?" },
        answer: "CAT",
        placeholder: { en: "the animal", th: "ชื่อสัตว์" },
        explain: { en: "Try each shift back. Shift 3 gives CAT, a real animal. Brute force works!", th: "ลองถอยทีละแบบ ถอย 3 ได้ CAT ซึ่งเป็นสัตว์จริง การเดาทุกแบบได้ผล!" },
        hint: { en: "Try shifting back 1, then 2, then 3…", th: "ลองถอย 1 แล้ว 2 แล้ว 3…" },
        py: py(`brute("FDW", ${ANIMALS})`),
      },
      {
        kind: "input",
        prompt: { en: "At most, how many different shifts do you need to try?", th: "อย่างมากที่สุด ต้องลองการเลื่อนกี่แบบ?" },
        answer: "25",
        explain: { en: "Shifts 1 to 25. Shift 26 goes all the way round and changes nothing.", th: "เลื่อน 1 ถึง 25 การเลื่อน 26 วนครบรอบพอดีจึงไม่เปลี่ยนอะไร" },
        py: py('print(sum(1 for s in range(1, 27) if caesar("ABC", s) != "ABC"))'),
      },
      {
        kind: "choice",
        prompt: { en: "Why is the Caesar cipher a weak secret code?", th: "ทำไมรหัสซีซาร์จึงเป็นรหัสลับที่อ่อนแอ?" },
        options: [
          "There are only 25 shifts, so you can try them all",
          "It only uses capital letters",
          "The messages are too short to read",
          "Computers cannot read letters",
        ],
        answer: 0,
        explain: { en: "A person can try 25 keys in minutes, and a computer in a blink. Real codes have far more keys.", th: "คนลองกุญแจ 25 ตัวได้ในไม่กี่นาที คอมพิวเตอร์ลองได้ในพริบตา รหัสจริงมีกุญแจมากกว่านี้มหาศาล" },
      },
    ],
    intro: {
      en: "This pirate note has no key! Can you crack it anyway?",
      th: "ข้อความของโจรสลัดฉบับนี้ไม่มีกุญแจ! จะถอดรหัสได้ไหม?",
    },
    win: { en: "You cracked codes with no key!", th: "ถอดรหัสได้โดยไม่ต้องมีกุญแจ!" },
    lesson: {
      en: "One known letter reveals the shift. Without one, just try all 25 shifts. That is why Caesar is weak.",
      th: "รู้ตัวอักษรหนึ่งตัวก็หาจำนวนที่เลื่อนได้ ถ้าไม่รู้ก็ลองให้ครบ 25 แบบ รหัสซีซาร์จึงอ่อนแอ",
    },
  },
  {
    id: "g6-cipher-04-frequency",
    title: { en: "Letter Detective", th: "นักสืบตัวอักษร" },
    difficulty: 4,
    learn: {
      title: { en: "Letters leave clues", th: "ตัวอักษรทิ้งร่องรอย" },
      points: [
        { en: "E is the most common letter in English. In a long code, the most common letter is probably E.", th: "E เป็นตัวอักษรที่พบบ่อยที่สุดในภาษาอังกฤษ ในรหัสยาว ๆ ตัวที่พบบ่อยที่สุดน่าจะเป็น E" },
        { en: "Counting letters is called frequency analysis.", th: "การนับความถี่ของตัวอักษรเรียกว่าการวิเคราะห์ความถี่" },
        { en: "A substitution cipher swaps each letter using a key table, not a fixed shift.", th: "รหัสแทนที่จะเปลี่ยนแต่ละตัวอักษรตามตารางกุญแจ ไม่ใช่เลื่อนเท่ากันทุกตัว" },
      ],
      example: "Code: XLI GEX\nGuess I stands for E → shift 4\nDecode: THE CAT",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "Which letter appears most often in this code?", th: "ตัวอักษรไหนปรากฏบ่อยที่สุดในรหัสนี้?" },
        code: "QIIX QI EX XLI KVIIR XVII",
        answer: "I",
        placeholder: { en: "one letter", th: "ตัวอักษรหนึ่งตัว" },
        explain: { en: "I appears 8 times. X is next with 4.", th: "I ปรากฏ 8 ครั้ง รองลงมาคือ X มี 4 ครั้ง" },
        py: 'from collections import Counter\nprint(Counter("QIIX QI EX XLI KVIIR XVII".replace(" ", "")).most_common(1)[0][0])',
      },
      {
        kind: "input",
        prompt: { en: "Guess that I stands for E. What is the shift?", th: "เดาว่า I แทน E เลื่อนไปเท่าไร?" },
        code: "QIIX QI EX XLI KVIIR XVII",
        answer: "4",
        explain: { en: "E → F → G → H → I is 4 steps.", th: "E → F → G → H → I คือ 4 ขั้น" },
        py: py('print(find_shift("E", "I"))'),
      },
      {
        kind: "input",
        prompt: { en: "Use shift 4. Decode the whole message.", th: "ใช้การเลื่อน 4 ถอดรหัสทั้งข้อความ" },
        code: "QIIX QI EX XLI KVIIR XVII",
        answer: "MEET ME AT THE GREEN TREE",
        placeholder: { en: "the message", th: "ข้อความ" },
        explain: { en: "Counting letters cracked it: MEET ME AT THE GREEN TREE.", th: "การนับตัวอักษรช่วยถอดรหัสได้: MEET ME AT THE GREEN TREE" },
        py: py('print(caesar("QIIX QI EX XLI KVIIR XVII", -4))'),
      },
      {
        kind: "input",
        prompt: { en: "Now a substitution key! Encode RAIN with this key.", th: "ต่อไปเป็นกุญแจแบบแทนที่! เข้ารหัสคำว่า RAIN ด้วยกุญแจนี้" },
        table: KEY_TABLE,
        answer: "BMZP",
        placeholder: { en: "the code", th: "รหัส" },
        explain: { en: "Look up each letter: R → B, A → M, I → Z, N → P.", th: "เปิดตารางทีละตัว: R → B, A → M, I → Z, N → P" },
        py: `${KEY_PY}\nprint("".join(KEY[c] for c in "RAIN"))`,
      },
      {
        kind: "input",
        prompt: { en: "Decode XDMB with the same key.", th: "ถอดรหัส XDMB ด้วยกุญแจเดียวกัน" },
        table: KEY_TABLE,
        answer: "STAR",
        placeholder: { en: "the message", th: "ข้อความ" },
        explain: { en: "Find each code letter in the bottom row: X → S, D → T, M → A, B → R.", th: "หาตัวอักษรรหัสในแถวล่าง: X → S, D → T, M → A, B → R" },
        hint: { en: "Read the table from the Code row up to the Plain row.", th: "อ่านตารางจากแถว Code ขึ้นไปหาแถว Plain" },
        py: `${KEY_PY}\nprint("".join(BACK[c] for c in "XDMB"))`,
      },
      {
        kind: "choice",
        prompt: { en: "Why is a substitution key harder to crack than Caesar?", th: "ทำไมกุญแจแบบแทนที่จึงถอดยากกว่ารหัสซีซาร์?" },
        options: [
          "There are far more possible keys than 25 shifts",
          "It uses numbers instead of letters",
          "It cannot be decoded, even with the key",
          "It only works on short words",
        ],
        answer: 0,
        explain: {
          en: "Any letter can stand for any other, so there are millions of millions of keys. But letter counting can still crack long messages!",
          th: "ตัวอักษรไหนก็แทนตัวไหนก็ได้ จึงมีกุญแจมากมายมหาศาล แต่การนับความถี่ตัวอักษรก็ยังถอดข้อความยาว ๆ ได้อยู่ดี!",
        },
      },
    ],
    intro: {
      en: "A long pirate message with no key. Time to be a letter detective!",
      th: "ข้อความยาวของโจรสลัดที่ไม่มีกุญแจ ถึงเวลาเป็นนักสืบตัวอักษรแล้ว!",
    },
    win: { en: "Brilliant detective work!", th: "สืบได้ยอดเยี่ยม!" },
    lesson: {
      en: "The most common code letter is probably E. A substitution key has many more keys than Caesar.",
      th: "ตัวอักษรที่พบบ่อยที่สุดในรหัสน่าจะเป็น E กุญแจแบบแทนที่มีจำนวนกุญแจมากกว่ารหัสซีซาร์มาก",
    },
  },
  {
    id: "g6-cipher-05-boss",
    title: { en: "Cove Code Boss", th: "บอสรหัสลับแห่งอ่าว" },
    difficulty: 5,
    boss: true,
    learn: {
      title: { en: "Be a code master", th: "เป็นยอดนักรหัสลับ" },
      points: [
        { en: "Encode: move forward by the shift. Decode: move back.", th: "เข้ารหัส: เลื่อนไปข้างหน้า ถอดรหัส: เลื่อนถอยหลัง" },
        { en: "No key? Use a known word, letter counting, or try every shift.", th: "ไม่มีกุญแจ? ใช้คำที่รู้อยู่แล้ว นับความถี่ตัวอักษร หรือลองทุกการเลื่อน" },
        { en: "Fun ciphers are puzzles, not real protection. Real passwords stay private.", th: "รหัสลับแบบสนุกเป็นแค่ปริศนา ไม่ใช่การป้องกันจริง รหัสผ่านจริงต้องเก็บเป็นความลับ" },
      ],
      example: "Shift 5: LOY KRATHONG → QTD PWFYMTSL",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "Encode SONGKRAN with shift 5.", th: "เข้ารหัสคำว่า SONGKRAN ด้วยการเลื่อน 5" },
        answer: "XTSLPWFS",
        placeholder: { en: "the code", th: "รหัส" },
        explain: { en: "S → X, O → T, N → S, G → L, K → P, R → W, A → F, N → S.", th: "S → X, O → T, N → S, G → L, K → P, R → W, A → F, N → S" },
        py: py('print(caesar("SONGKRAN", 5))'),
      },
      {
        kind: "input",
        prompt: { en: "Decode BJQHTRJ. The shift was 5.", th: "ถอดรหัส BJQHTRJ ใช้การเลื่อน 5" },
        answer: "WELCOME",
        placeholder: { en: "the message", th: "ข้อความ" },
        explain: { en: "B back 5 wraps past A to W. Then J → E, Q → L … WELCOME.", th: "B ถอย 5 วนผ่าน A ไปถึง W แล้ว J → E, Q → L … ได้ WELCOME" },
        py: py('print(caesar("BJQHTRJ", -5))'),
      },
      {
        kind: "input",
        prompt: { en: "The message ends with THAI. The code ends with BPIQ. What is the shift?", th: "ข้อความลงท้ายด้วย THAI รหัสลงท้ายด้วย BPIQ เลื่อนไปเท่าไร?" },
        answer: "8",
        explain: { en: "A → I is 8 steps. Check: T + 8 wraps to B. Every letter agrees, so the shift is 8.", th: "A → I คือ 8 ขั้น ตรวจดู: T + 8 วนไปเป็น B ทุกตัวตรงกัน จึงเลื่อน 8" },
        hint: { en: "A → I is the easiest pair to count.", th: "คู่ A → I นับง่ายที่สุด" },
        py: py('shifts = {find_shift(p, c) for p, c in zip("THAI", "BPIQ")}\nprint(shifts.pop() if len(shifts) == 1 else "no single shift")'),
      },
      {
        kind: "input",
        prompt: { en: "The code THUNV hides a fruit. What fruit?", th: "รหัส THUNV ซ่อนชื่อผลไม้ไว้ ผลไม้อะไร?" },
        answer: "MANGO",
        placeholder: { en: "the fruit", th: "ชื่อผลไม้" },
        explain: { en: "Trying every shift, only shift 7 gives a fruit: MANGO.", th: "ลองทุกการเลื่อน มีแค่เลื่อน 7 ที่ได้ชื่อผลไม้: MANGO" },
        py: py(`brute("THUNV", ${FRUITS})`),
      },
      {
        kind: "order",
        prompt: { en: "Put the steps to crack a long Caesar message in order.", th: "เรียงขั้นตอนการถอดรหัสซีซาร์ข้อความยาว" },
        items: [
          "Count which code letter appears most",
          "Guess that this letter stands for E",
          "Work out the shift",
          "Decode the whole message",
          "Check that it makes real words",
        ],
        explain: {
          en: "Count, guess, work out the shift, decode, then check. If it is nonsense, try the next most common letter.",
          th: "นับ เดา หาจำนวนที่เลื่อน ถอดรหัส แล้วตรวจ ถ้าอ่านไม่ออก ให้ลองตัวอักษรที่พบบ่อยรองลงมา",
        },
      },
      {
        kind: "choice",
        prompt: { en: "A friend wants to send you their game password in Caesar code. What is the best advice?", th: "เพื่อนอยากส่งรหัสผ่านเกมให้เราเป็นรหัสซีซาร์ คำแนะนำที่ดีที่สุดคืออะไร?" },
        options: [
          "Don't send it at all. Passwords stay private, and Caesar is easy to crack",
          "Use shift 25 so nobody can crack it",
          "Send it twice so it is safer",
          "Post it in the class chat in code",
        ],
        answer: 0,
        explain: {
          en: "Anyone can try all 25 shifts. Passwords are only for you and your parent or guardian. Ciphers are for fun puzzles.",
          th: "ใครก็ลองครบ 25 แบบได้ รหัสผ่านเป็นของเราและผู้ปกครองเท่านั้น รหัสลับไว้เล่นเป็นปริศนาสนุก ๆ",
        },
      },
    ],
    intro: {
      en: "The pirate captain's final message! Use every trick you know to crack the cove's code.",
      th: "ข้อความสุดท้ายของกัปตันโจรสลัด! ใช้ทุกเทคนิคที่มีถอดรหัสของอ่าวนี้",
    },
    win: { en: "Code master! The cove's secrets are yours.", th: "ยอดนักรหัสลับ! ความลับของอ่าวเป็นของเราแล้ว" },
    lesson: {
      en: "You can encode, decode and crack Caesar. Because it is so easy to crack, never use it to hide real secrets.",
      th: "เข้ารหัส ถอดรหัส และเจาะรหัสซีซาร์ได้แล้ว เพราะมันเจาะง่ายมาก จึงไม่ควรใช้ซ่อนความลับจริง",
    },
  },
];
