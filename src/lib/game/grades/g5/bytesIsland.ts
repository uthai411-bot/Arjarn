// Grade 5 · Bits & Bytes Island (puzzle): 8-bit binary, letters as numbers (ASCII), bits /
// bytes / KB / MB and text sizes (สสวท. ป.5 การแทนข้อมูล, CSTA 1B-DA-06). Nearly every round
// has a `py` program that computes its answer; scripts/verify-puzzle-levels.mjs runs them.
import type { PuzzleLevelData } from "../../puzzleLevels";
import type { PuzzleIsland } from "../../world";

const LEVELS: PuzzleLevelData[] = [
  {
    id: "g5-bytes-01-bits",
    title: { en: "Level 1: Eight Light Bulbs", th: "ด่าน 1: หลอดไฟแปดดวง" },
    difficulty: 1,
    learn: {
      title: { en: "Bits are tiny switches", th: "บิตคือสวิตช์จิ๋ว" },
      points: [
        { en: "A bit is 0 or 1, like a bulb that is off or on.", th: "บิตมีค่า 0 หรือ 1 เหมือนหลอดไฟที่ปิดหรือเปิด" },
        {
          en: "In binary, each place is worth double the one on its right: 128, 64, 32, 16, 8, 4, 2, 1.",
          th: "ในเลขฐานสอง แต่ละหลักมีค่าเป็นสองเท่าของหลักทางขวา: 128, 64, 32, 16, 8, 4, 2, 1",
        },
        { en: "Add the values of the places that hold a 1.", th: "บวกค่าของหลักที่เป็น 1 เข้าด้วยกัน" },
      ],
      example: "00000011  →  2 + 1  =  3",
    },
    intro: {
      en: "Computers store everything with bits: zeros and ones. Let's read some binary numbers!",
      th: "คอมพิวเตอร์เก็บทุกอย่างด้วยบิต คือเลข 0 กับ 1 มาอ่านเลขฐานสองกัน!",
    },
    win: { en: "You can read binary! Every place is worth double.", th: "เธออ่านเลขฐานสองได้แล้ว! แต่ละหลักมีค่าเป็นสองเท่า" },
    lesson: {
      en: "Binary uses only 0 and 1. The places are worth 1, 2, 4, 8 and so on.",
      th: "เลขฐานสองใช้แค่ 0 กับ 1 หลักต่างๆ มีค่า 1, 2, 4, 8 ไปเรื่อยๆ",
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "How many different values can one bit hold?", th: "บิตหนึ่งบิตมีค่าที่ต่างกันได้กี่แบบ?" },
        options: ["1", "2", "8", "10"],
        answer: 1,
        explain: { en: "A bit is 0 or 1, so it has 2 values.", th: "บิตเป็น 0 หรือ 1 จึงมีได้ 2 แบบ" },
        py: "print(len([0, 1]))",
      },
      {
        kind: "input",
        prompt: { en: "What is binary 00000101 as a normal number?", th: "เลขฐานสอง 00000101 คือเลขอะไร?" },
        answer: "5",
        explain: { en: "The 1s sit on the 4 and the 1: 4 + 1 = 5.", th: "เลข 1 อยู่ที่หลัก 4 กับหลัก 1: 4 + 1 = 5" },
        py: "print(int('00000101', 2))",
      },
      {
        kind: "input",
        prompt: { en: "What is binary 00001010?", th: "เลขฐานสอง 00001010 คือเลขอะไร?" },
        answer: "10",
        explain: { en: "8 + 2 = 10.", th: "8 + 2 = 10" },
        py: "print(int('00001010', 2))",
      },
      {
        kind: "input",
        prompt: { en: "What is binary 00010011?", th: "เลขฐานสอง 00010011 คือเลขอะไร?" },
        answer: "19",
        explain: { en: "16 + 2 + 1 = 19.", th: "16 + 2 + 1 = 19" },
        py: "print(int('00010011', 2))",
      },
      {
        kind: "order",
        prompt: {
          en: "Put the place values of the last four bits in order, from the right-most place.",
          th: "เรียงค่าประจำหลักของสี่บิตสุดท้าย เริ่มจากหลักขวาสุด",
        },
        items: ["1", "2", "4", "8"],
        explain: { en: "Each place doubles: 1, 2, 4, 8.", th: "แต่ละหลักเพิ่มเป็นสองเท่า: 1, 2, 4, 8" },
        py: "print('\\n'.join(str(2 ** i) for i in range(4)))",
      },
    ],
  },
  {
    id: "g5-bytes-02-byte",
    title: { en: "Level 2: One Byte", th: "ด่าน 2: หนึ่งไบต์" },
    difficulty: 2,
    learn: {
      title: { en: "8 bits make a byte", th: "8 บิต เป็น 1 ไบต์" },
      points: [
        { en: "A byte is a group of 8 bits.", th: "ไบต์คือกลุ่มของบิต 8 บิต" },
        { en: "To write a number in binary, take away the biggest place values that fit.", th: "จะเขียนเลขเป็นฐานสอง ให้ลบค่าประจำหลักที่ใหญ่ที่สุดที่ยังลบได้ไปเรื่อยๆ" },
        { en: "Write a 1 for each place you used, and a 0 for the others.", th: "หลักที่ใช้เขียน 1 หลักที่ไม่ได้ใช้เขียน 0" },
      ],
      example: "6 = 4 + 2  →  00000110",
    },
    intro: {
      en: "Eight bits together make one byte. How big can one byte get?",
      th: "บิตแปดตัวรวมกันเป็นหนึ่งไบต์ หนึ่งไบต์เก็บเลขได้ใหญ่แค่ไหน?",
    },
    win: { en: "Byte expert! 8 bits can hold 256 different values.", th: "เซียนไบต์! 8 บิตเก็บค่าได้ 256 แบบ" },
    lesson: {
      en: "One byte holds a number from 0 to 255. That is 256 different values.",
      th: "หนึ่งไบต์เก็บเลขได้ตั้งแต่ 0 ถึง 255 คือ 256 แบบ",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "How many bits are in one byte?", th: "หนึ่งไบต์มีกี่บิต?" },
        answer: "8",
        explain: { en: "A byte is always 8 bits.", th: "หนึ่งไบต์มี 8 บิตเสมอ" },
        py: "print(len('01000001'))",
      },
      {
        kind: "input",
        prompt: { en: "Write 12 as an 8-bit binary number.", th: "เขียน 12 เป็นเลขฐานสอง 8 บิต" },
        answer: "00001100",
        exact: true,
        placeholder: { en: "8 binary digits", th: "เลขฐานสอง 8 หลัก" },
        explain: { en: "12 = 8 + 4, so 00001100.", th: "12 = 8 + 4 จึงเป็น 00001100" },
        py: "print(format(12, '08b'))",
      },
      {
        kind: "input",
        prompt: { en: "Write 200 as an 8-bit binary number.", th: "เขียน 200 เป็นเลขฐานสอง 8 บิต" },
        answer: "11001000",
        exact: true,
        placeholder: { en: "8 binary digits", th: "เลขฐานสอง 8 หลัก" },
        explain: { en: "200 = 128 + 64 + 8, so 11001000.", th: "200 = 128 + 64 + 8 จึงเป็น 11001000" },
        py: "print(format(200, '08b'))",
      },
      {
        kind: "input",
        prompt: { en: "What is the biggest number one byte can hold? (all 8 bits are 1)", th: "หนึ่งไบต์เก็บเลขใหญ่ที่สุดได้เท่าไร? (ทั้ง 8 บิตเป็น 1)" },
        answer: "255",
        explain: { en: "128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255.", th: "128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255" },
        py: "print(int('11111111', 2))",
      },
      {
        kind: "choice",
        prompt: { en: "How many different values can one byte hold, counting 0?", th: "หนึ่งไบต์เก็บค่าที่ต่างกันได้กี่แบบ ถ้านับ 0 ด้วย?" },
        options: ["8", "16", "255", "256"],
        answer: 3,
        explain: { en: "From 0 to 255 is 256 values. That is 2 multiplied by itself 8 times.", th: "ตั้งแต่ 0 ถึง 255 มี 256 ค่า คือ 2 คูณกันเอง 8 ครั้ง" },
        py: "print(2 ** 8)",
      },
    ],
  },
  {
    id: "g5-bytes-03-letters",
    title: { en: "Level 3: Letters Are Numbers", th: "ด่าน 3: ตัวอักษรคือตัวเลข" },
    difficulty: 3,
    learn: {
      title: { en: "ASCII codes", th: "รหัสแอสกี (ASCII)" },
      points: [
        { en: "Computers store each letter as a number. This list of codes is called ASCII.", th: "คอมพิวเตอร์เก็บตัวอักษรแต่ละตัวเป็นตัวเลข รายการรหัสนี้เรียกว่า ASCII" },
        { en: "Capital A is 65, B is 66, C is 67, and so on in alphabet order.", th: "ตัว A ใหญ่คือ 65, B คือ 66, C คือ 67 เรียงตามตัวอักษรไปเรื่อยๆ" },
        { en: "Small a is 97. Each letter fits in one byte.", th: "ตัว a เล็กคือ 97 ตัวอักษรหนึ่งตัวใช้หนึ่งไบต์" },
      ],
      example: "E = 65 + 4 = 69",
    },
    intro: {
      en: "When you type a letter, the computer saves a number. Let's crack the letter code!",
      th: "เวลาเราพิมพ์ตัวอักษร คอมพิวเตอร์บันทึกเป็นตัวเลข มาถอดรหัสตัวอักษรกัน!",
    },
    win: { en: "Code cracked! Letters are just numbers inside.", th: "ถอดรหัสได้แล้ว! ข้างในตัวอักษรก็คือตัวเลข" },
    lesson: {
      en: "Text is stored as numbers. Each letter has its own code, like A = 65.",
      th: "ข้อความถูกเก็บเป็นตัวเลข ตัวอักษรแต่ละตัวมีรหัสของตัวเอง เช่น A = 65",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "A is 65. What number is D?", th: "A คือ 65 แล้ว D คือเลขอะไร?" },
        answer: "68",
        explain: { en: "D is 3 letters after A: 65 + 3 = 68.", th: "D อยู่ถัดจาก A ไป 3 ตัว: 65 + 3 = 68" },
        py: "print(ord('D'))",
      },
      {
        kind: "input",
        prompt: { en: "Which capital letter is 72?", th: "เลข 72 คือตัวอักษรใหญ่ตัวไหน?" },
        answer: "H",
        explain: { en: "72 − 65 = 7, and 7 letters after A is H.", th: "72 − 65 = 7 และตัวที่อยู่ถัดจาก A ไป 7 ตัวคือ H" },
        py: "print(chr(72))",
      },
      {
        kind: "input",
        prompt: { en: "Decode the word: 66 73 84", th: "ถอดรหัสคำนี้: 66 73 84" },
        answer: "BIT",
        explain: { en: "66 = B, 73 = I, 84 = T. It spells BIT!", th: "66 = B, 73 = I, 84 = T สะกดว่า BIT!" },
        py: "print(''.join(chr(n) for n in [66, 73, 84]))",
      },
      {
        kind: "input",
        prompt: { en: "Small a is 97 and capital A is 65. How far apart are they?", th: "a เล็กคือ 97 และ A ใหญ่คือ 65 ห่างกันเท่าไร?" },
        answer: "32",
        explain: { en: "97 − 65 = 32. Every small letter is 32 more than its capital.", th: "97 − 65 = 32 ตัวเล็กทุกตัวมีค่ามากกว่าตัวใหญ่ของมัน 32" },
        py: "print(ord('a') - ord('A'))",
      },
      {
        kind: "input",
        prompt: { en: "Write A (65) as 8-bit binary.", th: "เขียน A (65) เป็นเลขฐานสอง 8 บิต" },
        answer: "01000001",
        exact: true,
        placeholder: { en: "8 binary digits", th: "เลขฐานสอง 8 หลัก" },
        explain: { en: "65 = 64 + 1, so 01000001. That is how A really looks inside!", th: "65 = 64 + 1 จึงเป็น 01000001 นี่คือหน้าตาจริงของ A ข้างในคอมพิวเตอร์!" },
        py: "print(format(ord('A'), '08b'))",
      },
    ],
  },
  {
    id: "g5-bytes-04-sizes",
    title: { en: "Level 4: How Big Is a File?", th: "ด่าน 4: ไฟล์ใหญ่แค่ไหน?" },
    difficulty: 4,
    learn: {
      title: { en: "Bits, bytes, KB and MB", th: "บิต ไบต์ กิโลไบต์ และเมกะไบต์" },
      points: [
        { en: "1 byte = 8 bits. One plain letter uses 1 byte.", th: "1 ไบต์ = 8 บิต ตัวอักษรธรรมดาหนึ่งตัวใช้ 1 ไบต์" },
        { en: "In this game, 1 kilobyte (KB) = 1,024 bytes.", th: "ในเกมนี้ 1 กิโลไบต์ (KB) = 1,024 ไบต์" },
        { en: "1 megabyte (MB) = 1,024 KB.", th: "1 เมกะไบต์ (MB) = 1,024 KB" },
      ],
      example: "CAT = 3 letters = 3 bytes = 24 bits",
    },
    intro: {
      en: "How much space does a message take? Count the letters, then the bytes and bits.",
      th: "ข้อความหนึ่งใช้พื้นที่เท่าไร? นับตัวอักษร แล้วคิดเป็นไบต์และบิต",
    },
    win: { en: "You can measure data! Bits, bytes, KB, MB.", th: "เธอวัดขนาดข้อมูลได้แล้ว! บิต ไบต์ KB MB" },
    lesson: {
      en: "Data sizes grow in steps: 8 bits make a byte, 1,024 bytes make a KB, 1,024 KB make an MB.",
      th: "ขนาดข้อมูลเพิ่มเป็นขั้น: 8 บิตเป็น 1 ไบต์ 1,024 ไบต์เป็น 1 KB และ 1,024 KB เป็น 1 MB",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "Each letter is 1 byte. How many bytes is the word HELLO?", th: "ตัวอักษรละ 1 ไบต์ คำว่า HELLO ใช้กี่ไบต์?" },
        answer: "5",
        explain: { en: "HELLO has 5 letters, so 5 bytes.", th: "HELLO มี 5 ตัวอักษร จึงใช้ 5 ไบต์" },
        py: "print(len('HELLO'))",
      },
      {
        kind: "input",
        prompt: { en: "How many bits is the word HELLO?", th: "คำว่า HELLO ใช้กี่บิต?" },
        answer: "40",
        explain: { en: "5 bytes × 8 bits = 40 bits.", th: "5 ไบต์ × 8 บิต = 40 บิต" },
        py: "print(len('HELLO') * 8)",
      },
      {
        kind: "input",
        prompt: { en: "How many bytes are in 3 KB?", th: "3 KB มีกี่ไบต์?" },
        answer: "3072",
        explain: { en: "3 × 1,024 = 3,072 bytes.", th: "3 × 1,024 = 3,072 ไบต์" },
        py: "print(3 * 1024)",
      },
      {
        kind: "input",
        prompt: { en: "How many KB are in 2 MB?", th: "2 MB มีกี่ KB?" },
        answer: "2048",
        explain: { en: "2 × 1,024 = 2,048 KB.", th: "2 × 1,024 = 2,048 KB" },
        py: "print(2 * 1024)",
      },
      {
        kind: "order",
        prompt: { en: "Put these from smallest to biggest.", th: "เรียงจากเล็กที่สุดไปใหญ่ที่สุด" },
        items: ["1 bit", "1 byte", "1 KB", "1 MB"],
        explain: {
          en: "A bit is tiny. 8 bits make a byte, 1,024 bytes make a KB, 1,024 KB make an MB.",
          th: "บิตเล็กที่สุด 8 บิตเป็นไบต์ 1,024 ไบต์เป็น KB และ 1,024 KB เป็น MB",
        },
        py: "sizes = {'1 bit': 1, '1 byte': 8, '1 KB': 8 * 1024, '1 MB': 8 * 1024 * 1024}\nprint('\\n'.join(sorted(sizes, key=sizes.get)))",
      },
    ],
  },
  {
    id: "g5-bytes-05-boss",
    title: { en: "Level 5: The Data Detective (Boss)", th: "ด่าน 5: นักสืบข้อมูล (ด่านบอส)" },
    difficulty: 5,
    boss: true,
    learn: {
      title: { en: "Everything is bits", th: "ทุกอย่างคือบิต" },
      points: [
        { en: "Numbers, letters and files are all stored as bits.", th: "ตัวเลข ตัวอักษร และไฟล์ ล้วนเก็บเป็นบิต" },
        { en: "To find a size, count the bytes, then change units.", th: "จะหาขนาด ให้นับไบต์ก่อน แล้วค่อยเปลี่ยนหน่วย" },
        { en: "Binary letters come in groups of 8 bits: one byte each.", th: "ตัวอักษรในเลขฐานสองมาเป็นกลุ่มละ 8 บิต กลุ่มละหนึ่งไบต์" },
      ],
      example: "01000010 = 66 = B",
    },
    intro: {
      en: "Boss level! Decode secret bytes and work out file sizes, like a real data detective.",
      th: "ด่านบอส! ถอดรหัสไบต์ลับ และคำนวณขนาดไฟล์ เหมือนนักสืบข้อมูลตัวจริง",
    },
    win: { en: "Case closed! You speak the language of computers.", th: "ปิดคดีได้! เธอพูดภาษาคอมพิวเตอร์ได้แล้ว" },
    lesson: {
      en: "Binary, letter codes and file sizes are all about counting bits and bytes.",
      th: "เลขฐานสอง รหัสตัวอักษร และขนาดไฟล์ ล้วนเป็นเรื่องการนับบิตและไบต์",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "Decode these two bytes into letters: 01001000 01001001", th: "ถอดรหัสสองไบต์นี้เป็นตัวอักษร: 01001000 01001001" },
        answer: "HI",
        explain: { en: "01001000 = 72 = H and 01001001 = 73 = I. HI!", th: "01001000 = 72 = H และ 01001001 = 73 = I ได้คำว่า HI!" },
        py: "print(''.join(chr(int(b, 2)) for b in '01001000 01001001'.split()))",
      },
      {
        kind: "input",
        prompt: { en: "Write the letter M (77) as 8-bit binary.", th: "เขียนตัว M (77) เป็นเลขฐานสอง 8 บิต" },
        answer: "01001101",
        exact: true,
        placeholder: { en: "8 binary digits", th: "เลขฐานสอง 8 หลัก" },
        explain: { en: "77 = 64 + 8 + 4 + 1, so 01001101.", th: "77 = 64 + 8 + 4 + 1 จึงเป็น 01001101" },
        py: "print(format(ord('M'), '08b'))",
      },
      {
        kind: "input",
        prompt: { en: "A story has 4,096 letters. How many KB is it?", th: "นิทานเรื่องหนึ่งมี 4,096 ตัวอักษร มีขนาดกี่ KB?" },
        answer: "4",
        explain: { en: "4,096 bytes ÷ 1,024 = 4 KB.", th: "4,096 ไบต์ ÷ 1,024 = 4 KB" },
        py: "print(4096 // 1024)",
      },
      {
        kind: "choice",
        prompt: { en: "Which is bigger: 3,000 bytes or 3 KB?", th: "อะไรใหญ่กว่า: 3,000 ไบต์ หรือ 3 KB?" },
        options: ["3,000 bytes", "3 KB", "They are the same"],
        answer: 1,
        explain: { en: "3 KB = 3,072 bytes, which is a little more than 3,000.", th: "3 KB = 3,072 ไบต์ ซึ่งมากกว่า 3,000 นิดหน่อย" },
        py: "a, b = 3000, 3 * 1024\nprint('3 KB' if b > a else '3,000 bytes' if a > b else 'They are the same')",
      },
      {
        kind: "input",
        prompt: { en: "How many 1 KB notes fit in 1 MB?", th: "โน้ตขนาด 1 KB ใส่ใน 1 MB ได้กี่อัน?" },
        answer: "1024",
        explain: { en: "1 MB = 1,024 KB, so 1,024 notes.", th: "1 MB = 1,024 KB จึงใส่ได้ 1,024 อัน" },
        py: "print(1024 * 1024 // 1024)",
      },
      {
        kind: "input",
        prompt: {
          en: "A class sends 30 messages of 50 letters each. How many bytes is that?",
          th: "ห้องเรียนส่งข้อความ 30 ข้อความ ข้อความละ 50 ตัวอักษร รวมกี่ไบต์?",
        },
        answer: "1500",
        explain: { en: "30 × 50 = 1,500 letters, and each letter is 1 byte.", th: "30 × 50 = 1,500 ตัวอักษร ตัวละ 1 ไบต์" },
        py: "print(30 * 50)",
      },
    ],
  },
];

export const BYTES_ISLAND: PuzzleIsland = {
  kind: "puzzle",
  id: "g5-bytes",
  title: { en: "Bits & Bytes Island", th: "เกาะบิตและไบต์" },
  skill: { en: "Binary & data size", th: "เลขฐานสองและขนาดข้อมูล" },
  emoji: "💾",
  levels: LEVELS,
};
