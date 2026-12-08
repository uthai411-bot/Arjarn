// Grade 10 · Island 5 · Data Representation Ridge (puzzle): 8-bit binary addition and overflow,
// logical binary shifts, hex ↔ binary, ASCII vs Unicode, bitmap and sound file sizes, and
// storage units (สสวท. ม.4 การแทนข้อมูล; AQA 8525 3.3 / OCR J277 1.2 data representation).
// Units on this island: 1 KB = 1000 bytes, 1 MB = 1000 KB, 1 GB = 1000 MB; the binary units
// are named KiB (1 KiB = 1024 bytes). Every computable round has a `py` that does the maths.
import type { PuzzleLevelData } from "../../puzzleLevels";

const BITS = { en: "8 binary digits", th: "เลขฐานสอง 8 หลัก" };

export const DATA_REP_RIDGE: PuzzleLevelData[] = [
  {
    id: "g10-data-01-overflow",
    title: { en: "Carry Cliff", th: "หน้าผาตัวทด" },
    difficulty: 1,
    learn: {
      title: { en: "Binary addition and overflow", th: "การบวกเลขฐานสองและโอเวอร์โฟลว์" },
      points: [
        { en: "Add column by column from the right: 0+0=0, 0+1=1, 1+1=10 (write 0, carry 1), 1+1+1=11 (write 1, carry 1).", th: "บวกทีละหลักจากขวา: 0+0=0, 0+1=1, 1+1=10 (เขียน 0 ทด 1), 1+1+1=11 (เขียน 1 ทด 1)" },
        { en: "8 bits hold unsigned numbers from 0 to 255.", th: "8 บิตเก็บจำนวนเต็มไม่มีเครื่องหมายได้ตั้งแต่ 0 ถึง 255" },
        { en: "Overflow: the answer needs more bits than the register has. The extra carry bit is lost.", th: "โอเวอร์โฟลว์ (overflow): ผลลัพธ์ต้องใช้บิตมากกว่าที่รีจิสเตอร์มี บิตตัวทดที่เกินมาจะหายไป" },
        { en: "Check your answer by converting to denary.", th: "ตรวจคำตอบด้วยการแปลงเป็นเลขฐานสิบ" },
      ],
      example: "  00010110   (22)\n+ 00001111   (15)\n= 00100101   (37)",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "Add these 8-bit numbers:\n01011011 + 00110110", th: "บวกเลข 8 บิตนี้:\n01011011 + 00110110" },
        answer: "10010001",
        placeholder: BITS,
        explain: {
          en: "91 + 54 = 145, which is 10010001. It fits in 8 bits, so there is no overflow.",
          th: "91 + 54 = 145 คือ 10010001 ยังอยู่ใน 8 บิต จึงไม่มีโอเวอร์โฟลว์",
        },
        py: "print(format(0b01011011 + 0b00110110, '08b'))",
      },
      {
        kind: "input",
        prompt: {
          en: "GCSE questions can add three numbers. Add:\n00000111 + 00001011 + 00010001",
          th: "ข้อสอบอาจให้บวกสามจำนวน บวก:\n00000111 + 00001011 + 00010001",
        },
        answer: "00100011",
        placeholder: BITS,
        explain: {
          en: "7 + 11 + 17 = 35 = 00100011. In a column with three 1s, write 1 and carry 1.",
          th: "7 + 11 + 17 = 35 = 00100011 หลักที่มีเลข 1 สามตัว ให้เขียน 1 แล้วทด 1",
        },
        hint: { en: "Work out each column from the right. Watch for columns with three 1s.", th: "บวกทีละหลักจากขวา ระวังหลักที่มีเลข 1 สามตัว" },
        py: "print(format(0b00000111 + 0b00001011 + 0b00010001, '08b'))",
      },
      {
        kind: "choice",
        prompt: { en: "An 8-bit register adds 10110011 + 01101101. What happens?", th: "รีจิสเตอร์ 8 บิตบวก 10110011 + 01101101 จะเกิดอะไรขึ้น?" },
        options: [
          "Overflow: the answer needs 9 bits",
          "No problem: the answer fits in 8 bits",
          "The answer becomes negative",
          "The computer adds a ninth bit to the register",
        ],
        answer: 0,
        explain: {
          en: "179 + 109 = 288. The biggest 8-bit number is 255, so a carry falls out of the left end. That is overflow.",
          th: "179 + 109 = 288 แต่ 8 บิตเก็บได้มากสุด 255 ตัวทดจึงหลุดออกทางซ้าย นี่คือโอเวอร์โฟลว์",
        },
        py: "a = 0b10110011\nb = 0b01101101\nprint('Overflow: the answer needs 9 bits' if a + b > 255 else 'No problem: the answer fits in 8 bits')",
      },
      {
        kind: "input",
        prompt: { en: "After that overflow, only the right-most 8 bits are kept. What are they?", th: "หลังโอเวอร์โฟลว์นั้น เก็บไว้แค่ 8 บิตขวาสุด คืออะไร?" },
        answer: "00100000",
        placeholder: BITS,
        explain: {
          en: "288 is 100100000 in 9 bits. Drop the left 1 and 00100000 (32) is left. The answer is now wrong!",
          th: "288 คือ 100100000 (9 บิต) ตัด 1 ทางซ้ายทิ้ง เหลือ 00100000 (32) คำตอบจึงผิดไป!",
        },
        py: "print(format((0b10110011 + 0b01101101) & 0xFF, '08b'))",
      },
      {
        kind: "input",
        prompt: { en: "How many bits do you need to store the denary number 300?", th: "ต้องใช้กี่บิตในการเก็บเลขฐานสิบ 300?" },
        answer: "9",
        explain: {
          en: "8 bits only reach 255. 9 bits reach 511, so 300 needs 9 bits (100101100).",
          th: "8 บิตไปได้แค่ 255 ส่วน 9 บิตไปได้ถึง 511 เลข 300 จึงต้องใช้ 9 บิต (100101100)",
        },
        py: "print((300).bit_length())",
      },
    ],
    intro: {
      en: "Welcome to Data Representation Ridge! Computers add in binary, but registers have a fixed size. Watch the edge!",
      th: "ยินดีต้อนรับสู่สันเขาการแทนข้อมูล! คอมพิวเตอร์บวกเลขฐานสอง แต่รีจิสเตอร์มีขนาดจำกัด ระวังตกขอบ!",
    },
    win: { en: "You added in binary and spotted the overflow!", th: "เราบวกเลขฐานสองได้ และจับโอเวอร์โฟลว์ได้ด้วย!" },
    lesson: {
      en: "Binary addition carries just like denary. If the result needs more bits than the register has, overflow loses the top bit.",
      th: "การบวกเลขฐานสองทดเหมือนเลขฐานสิบ ถ้าผลลัพธ์ต้องใช้บิตมากกว่าที่รีจิสเตอร์มี โอเวอร์โฟลว์จะทำให้บิตบนสุดหายไป",
    },
  },
  {
    id: "g10-data-02-shifts",
    title: { en: "Shift Steps", th: "บันไดเลื่อนบิต" },
    difficulty: 2,
    learn: {
      title: { en: "Logical binary shifts", th: "การเลื่อนบิตแบบตรรกะ" },
      points: [
        { en: "A left shift moves every bit left and puts 0s in on the right. One place left multiplies by 2.", th: "เลื่อนซ้าย (left shift) ย้ายทุกบิตไปทางซ้าย แล้วเติม 0 ทางขวา เลื่อนซ้ายหนึ่งตำแหน่งเท่ากับคูณ 2" },
        { en: "A right shift moves bits right and puts 0s in on the left. One place right divides by 2, rounding down.", th: "เลื่อนขวา (right shift) ย้ายบิตไปทางขวา แล้วเติม 0 ทางซ้าย เลื่อนขวาหนึ่งตำแหน่งเท่ากับหาร 2 ปัดลง" },
        { en: "n places multiplies or divides by 2 to the power n: 3 places is × 8 or ÷ 8.", th: "เลื่อน n ตำแหน่งคือคูณหรือหารด้วย 2 ยกกำลัง n: 3 ตำแหน่งคือ × 8 หรือ ÷ 8" },
        { en: "Bits that fall off the end are lost, which can make the answer wrong.", th: "บิตที่หลุดออกปลายจะหายไป ทำให้คำตอบผิดได้" },
      ],
      example: "00000110 (6)\nleft 1  → 00001100 (12)\nright 1 → 00000011 (3)",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "Shift 00010110 one place to the left. What are the 8 bits now?", th: "เลื่อน 00010110 ไปทางซ้ายหนึ่งตำแหน่ง ได้ 8 บิตอะไร?" },
        answer: "00101100",
        placeholder: BITS,
        explain: {
          en: "Every bit moves left and a 0 comes in on the right. 22 becomes 44: doubled.",
          th: "ทุกบิตขยับไปทางซ้าย แล้วเติม 0 ทางขวา 22 กลายเป็น 44: เพิ่มเป็นสองเท่า",
        },
        py: "print(format((0b00010110 << 1) & 0xFF, '08b'))",
      },
      {
        kind: "input",
        prompt: { en: "Shift 00001101 two places left. What is the new value in denary?", th: "เลื่อน 00001101 ไปทางซ้ายสองตำแหน่ง ค่าใหม่ในฐานสิบคือเท่าไร?" },
        answer: "52",
        explain: {
          en: "00001101 is 13. Two places left multiplies by 2 × 2 = 4. 13 × 4 = 52 (00110100).",
          th: "00001101 คือ 13 เลื่อนซ้ายสองตำแหน่งคือคูณ 2 × 2 = 4 ได้ 13 × 4 = 52 (00110100)",
        },
        py: "print((0b00001101 << 2) & 0xFF)",
      },
      {
        kind: "input",
        prompt: { en: "Shift 01101000 three places to the right. What are the 8 bits now?", th: "เลื่อน 01101000 ไปทางขวาสามตำแหน่ง ได้ 8 บิตอะไร?" },
        answer: "00001101",
        placeholder: BITS,
        explain: {
          en: "Three 0s come in on the left. 104 ÷ 8 = 13, which is 00001101.",
          th: "เติม 0 สามตัวทางซ้าย 104 ÷ 8 = 13 คือ 00001101",
        },
        py: "print(format(0b01101000 >> 3, '08b'))",
      },
      {
        kind: "input",
        prompt: { en: "Shift 00010111 (23) one place right. What denary value is left?", th: "เลื่อน 00010111 (23) ไปทางขวาหนึ่งตำแหน่ง เหลือค่าฐานสิบเท่าไร?" },
        answer: "11",
        explain: {
          en: "The right-most 1 falls off. 23 ÷ 2 = 11.5, but a shift can only give whole numbers, so 11.",
          th: "บิต 1 ขวาสุดหลุดออกไป 23 ÷ 2 = 11.5 แต่การเลื่อนบิตให้ได้แค่จำนวนเต็ม จึงได้ 11",
        },
        py: "print(0b00010111 >> 1)",
      },
      {
        kind: "choice",
        prompt: { en: "Shift 10110001 one place left in an 8-bit register. What goes wrong?", th: "เลื่อน 10110001 ไปทางซ้ายหนึ่งตำแหน่งในรีจิสเตอร์ 8 บิต เกิดปัญหาอะไร?" },
        options: [
          "The left-most 1 falls off, so the answer is not double",
          "Nothing: the answer is exactly double",
          "A 1 is added on the right",
          "The bits move right instead",
        ],
        answer: 0,
        explain: {
          en: "177 × 2 = 354, which needs 9 bits. The top 1 is lost and 01100010 (98) is left.",
          th: "177 × 2 = 354 ต้องใช้ 9 บิต บิต 1 บนสุดหายไป เหลือ 01100010 (98)",
        },
        py: "x = 0b10110001\nprint('The left-most 1 falls off, so the answer is not double' if (x << 1) & 0xFF != x * 2 else 'Nothing: the answer is exactly double')",
      },
      {
        kind: "input",
        prompt: { en: "To multiply a number by 16 with a shift, how many places left do you shift?", th: "ถ้าจะคูณเลขด้วย 16 โดยการเลื่อนบิต ต้องเลื่อนซ้ายกี่ตำแหน่ง?" },
        answer: "4",
        explain: {
          en: "16 = 2 × 2 × 2 × 2 = 2 to the power 4. So shift 4 places left.",
          th: "16 = 2 × 2 × 2 × 2 = 2 ยกกำลัง 4 จึงเลื่อนซ้าย 4 ตำแหน่ง",
        },
        py: "places = 0\nn = 16\nwhile n > 1:\n    n //= 2\n    places += 1\nprint(places)",
      },
    ],
    intro: {
      en: "Shift Steps! Sliding bits left and right is the fastest way for a CPU to multiply and divide by 2.",
      th: "บันไดเลื่อนบิต! การเลื่อนบิตไปซ้ายขวาคือวิธีที่ซีพียูคูณและหารด้วย 2 ได้เร็วที่สุด",
    },
    win: { en: "You shifted bits like a CPU!", th: "เราเลื่อนบิตได้เหมือนซีพียูเลย!" },
    lesson: {
      en: "Left shift multiplies by 2 per place, right shift divides by 2 per place. Bits that fall off are lost.",
      th: "เลื่อนซ้ายคูณ 2 ต่อตำแหน่ง เลื่อนขวาหาร 2 ต่อตำแหน่ง บิตที่หลุดออกจะหายไป",
    },
  },
  {
    id: "g10-data-03-hex",
    title: { en: "Hex Hollow", th: "หุบเขาฐานสิบหก" },
    difficulty: 3,
    learn: {
      title: { en: "Hexadecimal and binary", th: "เลขฐานสิบหกและฐานสอง" },
      points: [
        { en: "Hex digits are 0–9 then A–F (A = 10 … F = 15).", th: "เลขฐานสิบหกมี 0–9 แล้วต่อด้วย A–F (A = 10 … F = 15)" },
        { en: "One hex digit is exactly 4 bits (a nibble). Split binary into groups of 4 from the right.", th: "เลขฐานสิบหกหนึ่งหลักเท่ากับ 4 บิตพอดี (หนึ่งนิบเบิล) แบ่งเลขฐานสองเป็นกลุ่มละ 4 จากขวา" },
        { en: "Hex is shorter and easier for people to read than binary. The computer still stores binary.", th: "ฐานสิบหกสั้นกว่าและคนอ่านง่ายกว่าฐานสอง แต่คอมพิวเตอร์ยังเก็บเป็นฐานสองอยู่ดี" },
        { en: "Web colours use hex: #RRGGBB is red, green, blue, each from 00 to FF.", th: "สีบนเว็บใช้ฐานสิบหก: #RRGGBB คือแดง เขียว น้ำเงิน แต่ละสีตั้งแต่ 00 ถึง FF" },
      ],
      example: "hex 5E\n5 → 0101\nE → 1110\nbinary 01011110",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "Convert hex 3C to 8-bit binary.", th: "แปลงเลขฐานสิบหก 3C เป็นเลขฐานสอง 8 บิต" },
        answer: "00111100",
        placeholder: BITS,
        explain: { en: "3 is 0011 and C (12) is 1100. Put them together: 00111100.", th: "3 คือ 0011 และ C (12) คือ 1100 นำมาต่อกัน: 00111100" },
        py: "print(format(0x3C, '08b'))",
      },
      {
        kind: "input",
        prompt: { en: "Convert the 12-bit binary 101001111110 to hex.", th: "แปลงเลขฐานสอง 12 บิต 101001111110 เป็นฐานสิบหก" },
        answer: "A7E",
        placeholder: { en: "hex digits", th: "เลขฐานสิบหก" },
        explain: { en: "Groups of 4: 1010 | 0111 | 1110 → A, 7, E. So A7E.", th: "แบ่งกลุ่มละ 4: 1010 | 0111 | 1110 → A, 7, E ได้ A7E" },
        hint: { en: "Split into 1010, 0111 and 1110 first.", th: "แบ่งเป็น 1010, 0111 และ 1110 ก่อน" },
        py: "print(format(0b101001111110, 'X'))",
      },
      {
        kind: "input",
        prompt: { en: "Convert denary 200 to hex.", th: "แปลงเลขฐานสิบ 200 เป็นฐานสิบหก" },
        answer: "C8",
        placeholder: { en: "hex digits", th: "เลขฐานสิบหก" },
        explain: {
          en: "200 ÷ 16 = 12 remainder 8. 12 is C, so 200 is C8. Check: 12 × 16 + 8 = 200.",
          th: "200 ÷ 16 = 12 เศษ 8 และ 12 คือ C จึงได้ C8 ตรวจ: 12 × 16 + 8 = 200",
        },
        py: "print(format(200, 'X'))",
      },
      {
        kind: "input",
        prompt: {
          en: "The Loy Krathong poster uses colour #FF8000. What is the green amount in denary?",
          th: "โปสเตอร์ลอยกระทงใช้สี #FF8000 ปริมาณสีเขียวในฐานสิบคือเท่าไร?",
        },
        answer: "128",
        explain: {
          en: "#RRGGBB: red FF, green 80, blue 00. Hex 80 = 8 × 16 = 128. Full red, half green, no blue makes orange.",
          th: "#RRGGBB: แดง FF เขียว 80 น้ำเงิน 00 เลขฐานสิบหก 80 = 8 × 16 = 128 แดงเต็ม เขียวครึ่ง ไม่มีน้ำเงิน ได้สีส้ม",
        },
        py: "colour = 'FF8000'\nprint(int(colour[2:4], 16))",
      },
      {
        kind: "input",
        prompt: { en: "In hex, what is 7F + 1?", th: "ในเลขฐานสิบหก 7F + 1 ได้เท่าไร?" },
        answer: "80",
        placeholder: { en: "hex digits", th: "เลขฐานสิบหก" },
        explain: {
          en: "F is the biggest hex digit. F + 1 makes 0 and carries 1 into the next column: 7 + 1 = 8. So 80 (that is 127 + 1 = 128).",
          th: "F เป็นเลขหลักที่ใหญ่ที่สุด F + 1 ได้ 0 ทด 1 ไปหลักถัดไป: 7 + 1 = 8 จึงได้ 80 (คือ 127 + 1 = 128)",
        },
        py: "print(format(0x7F + 1, 'X'))",
      },
      {
        kind: "choice",
        prompt: { en: "Why do programmers often write hex instead of binary?", th: "ทำไมโปรแกรมเมอร์มักเขียนเลขฐานสิบหกแทนฐานสอง?" },
        options: [
          "It is shorter and easier for people to read, with fewer mistakes",
          "Computers store hex instead of binary",
          "Hex numbers use less memory",
          "Hex makes programs run faster",
        ],
        answer: 0,
        explain: {
          en: "Hex is for humans: 2 hex digits replace 8 bits. The computer still stores the same binary, so memory and speed do not change.",
          th: "ฐานสิบหกมีไว้ให้คนอ่าน: 2 หลักแทน 8 บิต คอมพิวเตอร์ยังเก็บเป็นฐานสองเหมือนเดิม หน่วยความจำและความเร็วจึงไม่เปลี่ยน",
        },
      },
    ],
    intro: {
      en: "Hex Hollow! Every four bits can be written as one hex digit. Let's convert both ways.",
      th: "หุบเขาฐานสิบหก! ทุกสี่บิตเขียนเป็นเลขฐานสิบหกได้หนึ่งหลัก มาแปลงไปกลับกัน",
    },
    win: { en: "Binary to hex and back. Nicely done!", th: "แปลงฐานสองเป็นฐานสิบหกและกลับได้แล้ว เยี่ยมมาก!" },
    lesson: {
      en: "One hex digit is four bits. Hex is a short way for people to write binary, like colour codes.",
      th: "เลขฐานสิบหกหนึ่งหลักคือสี่บิต เป็นวิธีที่คนใช้เขียนเลขฐานสองให้สั้นลง เช่น รหัสสี",
    },
  },
  {
    id: "g10-data-04-chars-images",
    title: { en: "Pixel Pass", th: "ช่องเขาพิกเซล" },
    difficulty: 4,
    learn: {
      title: { en: "Characters and bitmap images", th: "ตัวอักษรและภาพบิตแมป" },
      points: [
        { en: "A character set gives each character a code. ASCII uses 7 bits (128 characters), enough for English only.", th: "ชุดอักขระ (character set) กำหนดรหัสให้แต่ละตัวอักษร ASCII ใช้ 7 บิต (128 ตัว) พอแค่ภาษาอังกฤษ" },
        { en: "Unicode uses more bits per character (often 16 here), so it can store Thai, Chinese, emoji and more.", th: "Unicode ใช้บิตต่อตัวอักษรมากกว่า (ในที่นี้ใช้ 16 บิต) จึงเก็บภาษาไทย จีน อีโมจิ และอื่นๆ ได้" },
        { en: "Colour depth = bits per pixel. n bits give 2 to the power n colours.", th: "ความลึกสี (colour depth) = จำนวนบิตต่อพิกเซล n บิตให้ได้ 2 ยกกำลัง n สี" },
        { en: "Image size in bits = width × height × colour depth. Divide by 8 for bytes.", th: "ขนาดภาพเป็นบิต = กว้าง × สูง × ความลึกสี หารด้วย 8 ได้เป็นไบต์" },
      ],
      example: "10 × 10 pixels, 2-bit colour (4 colours)\n10 × 10 × 2 = 200 bits = 25 bytes",
    },
    rounds: [
      {
        kind: "input",
        prompt: {
          en: "In ASCII, the character '0' has code 48. What is the code of the character '7'?",
          th: "ใน ASCII ตัวอักขระ '0' มีรหัส 48 แล้วตัวอักขระ '7' มีรหัสเท่าไร?",
        },
        answer: "55",
        explain: {
          en: "Digit characters are in order: '7' is 7 places after '0', so 48 + 7 = 55. The character '7' is not the number 7!",
          th: "อักขระตัวเลขเรียงต่อกัน '7' อยู่ถัดจาก '0' ไป 7 ตำแหน่ง จึงได้ 48 + 7 = 55 อักขระ '7' ไม่ใช่ตัวเลข 7 นะ!",
        },
        py: "print(ord('7'))",
      },
      {
        kind: "choice",
        prompt: { en: "Why was Unicode needed when ASCII already existed?", th: "ทำไมต้องมี Unicode ในเมื่อมี ASCII อยู่แล้ว?" },
        options: [
          "ASCII has too few codes for Thai and other languages",
          "ASCII cannot store capital letters",
          "Unicode files are always smaller",
          "ASCII only works on old computers",
        ],
        answer: 0,
        explain: {
          en: "7-bit ASCII has only 128 codes. Unicode has room for over a million, so every writing system, including Thai, gets its own codes.",
          th: "ASCII 7 บิตมีรหัสแค่ 128 ตัว Unicode มีที่ว่างกว่าล้านรหัส ทุกระบบการเขียนรวมถึงภาษาไทยจึงมีรหัสของตัวเอง",
        },
      },
      {
        kind: "input",
        prompt: {
          en: "A Thai text message has 40 characters, stored with 16 bits per character. How many bytes is that?",
          th: "ข้อความภาษาไทยมี 40 ตัวอักษร เก็บแบบตัวละ 16 บิต มีขนาดกี่ไบต์?",
        },
        answer: "80",
        explain: {
          en: "40 × 16 = 640 bits. 640 ÷ 8 = 80 bytes. In 8-bit ASCII the same length would be 40 bytes, but ASCII cannot store Thai.",
          th: "40 × 16 = 640 บิต แล้ว 640 ÷ 8 = 80 ไบต์ ถ้าเป็น ASCII แบบ 8 บิตจะใช้ 40 ไบต์ แต่ ASCII เก็บภาษาไทยไม่ได้",
        },
        py: "print(40 * 16 // 8)",
      },
      {
        kind: "input",
        prompt: { en: "A school badge image can use 16 different colours. What is its colour depth in bits?", th: "ภาพตราโรงเรียนใช้สีได้ 16 สี ความลึกสีเป็นกี่บิต?" },
        answer: "4",
        explain: { en: "2 × 2 × 2 × 2 = 16, so 4 bits per pixel give 16 colours.", th: "2 × 2 × 2 × 2 = 16 ดังนั้น 4 บิตต่อพิกเซลให้ได้ 16 สี" },
        py: "depth = 0\nwhile 2 ** depth < 16:\n    depth += 1\nprint(depth)",
      },
      {
        kind: "input",
        prompt: { en: "The badge is 64 × 48 pixels with that colour depth. How many bytes?", th: "ตรามีขนาด 64 × 48 พิกเซล ใช้ความลึกสีนั้น มีขนาดกี่ไบต์?" },
        answer: "1536",
        explain: {
          en: "64 × 48 × 4 = 12,288 bits. 12,288 ÷ 8 = 1,536 bytes. (Real files also store metadata, like width and height.)",
          th: "64 × 48 × 4 = 12,288 บิต แล้ว 12,288 ÷ 8 = 1,536 ไบต์ (ไฟล์จริงเก็บเมทาดาทาเพิ่มด้วย เช่น ความกว้างและความสูง)",
        },
        hint: { en: "width × height × bits per pixel, then ÷ 8.", th: "กว้าง × สูง × บิตต่อพิกเซล แล้ว ÷ 8" },
        py: "print(64 * 48 * 4 // 8)",
      },
      {
        kind: "order",
        prompt: {
          en: "Put these sizes in order, smallest first. (1 KB = 1000 bytes, 1 KiB = 1024 bytes)",
          th: "เรียงขนาดเหล่านี้จากเล็กไปใหญ่ (1 KB = 1000 ไบต์, 1 KiB = 1024 ไบต์)",
        },
        items: ["1 nibble", "8,000 bits", "1 KiB", "1,500 bytes", "1 MB"],
        explain: {
          en: "In bytes: a nibble is 0.5, 8,000 bits is 1,000, 1 KiB is 1,024, then 1,500, and 1 MB is 1,000,000.",
          th: "คิดเป็นไบต์: นิบเบิลคือ 0.5, 8,000 บิตคือ 1,000, 1 KiB คือ 1,024 ต่อด้วย 1,500 และ 1 MB คือ 1,000,000",
        },
        py: "sizes = {'1 nibble': 4 / 8, '8,000 bits': 8000 / 8, '1 KiB': 1024, '1,500 bytes': 1500, '1 MB': 1000 * 1000}\nfor name in sorted(sizes, key=sizes.get):\n    print(name)",
      },
    ],
    intro: {
      en: "Pixel Pass! Text and pictures are just numbers inside. Let's count how many bits they really need.",
      th: "ช่องเขาพิกเซล! ข้อความและรูปภาพข้างในก็คือตัวเลข มานับกันว่าต้องใช้กี่บิตจริงๆ",
    },
    win: { en: "Characters and pixels counted!", th: "นับตัวอักษรและพิกเซลได้ครบ!" },
    lesson: {
      en: "Characters are codes from a character set. A bitmap's size is width × height × colour depth.",
      th: "ตัวอักษรคือรหัสจากชุดอักขระ ส่วนขนาดภาพบิตแมปคือ กว้าง × สูง × ความลึกสี",
    },
  },
  {
    id: "g10-data-05-summit",
    title: { en: "Storage Summit", th: "ยอดเขาหน่วยเก็บข้อมูล" },
    difficulty: 5,
    boss: true,
    learn: {
      title: { en: "Sound files and storage units", th: "ไฟล์เสียงและหน่วยเก็บข้อมูล" },
      points: [
        { en: "Sound size in bits = sample rate × bit depth (resolution) × seconds.", th: "ขนาดไฟล์เสียงเป็นบิต = อัตราการสุ่มตัวอย่าง × ความละเอียดบิต × จำนวนวินาที" },
        { en: "Sample rate is samples per second (Hz). Bit depth is bits per sample.", th: "อัตราการสุ่มตัวอย่าง (sample rate) คือจำนวนตัวอย่างต่อวินาที (Hz) ความละเอียดบิต (bit depth) คือจำนวนบิตต่อหนึ่งตัวอย่าง" },
        { en: "On this island: 1 KB = 1000 bytes, 1 MB = 1000 KB, 1 GB = 1000 MB.", th: "บนเกาะนี้: 1 KB = 1000 ไบต์, 1 MB = 1000 KB, 1 GB = 1000 MB" },
        { en: "The binary units are named differently: 1 KiB = 1024 bytes.", th: "หน่วยแบบฐานสองใช้ชื่อต่างกัน: 1 KiB = 1024 ไบต์" },
        {
          en: "In Grade 5 we said 1 KB = 1,024 bytes. Many people still say that, but the exact name for 1,024 bytes is 1 KiB.",
          th: "ตอน ป.5 เราใช้ 1 KB = 1,024 ไบต์ หลายคนยังพูดแบบนั้นอยู่ แต่ชื่อที่ถูกต้องของ 1,024 ไบต์คือ 1 KiB",
        },
      ],
      example: "2 seconds, 1000 samples per second, 8-bit\n1000 × 8 × 2 = 16,000 bits = 2,000 bytes = 2 KB",
    },
    rounds: [
      {
        kind: "input",
        prompt: {
          en: "A school bell sound: 8,000 samples per second, 16-bit samples, 5 seconds. How many KB? (1 KB = 1000 bytes)",
          th: "เสียงกริ่งโรงเรียน: 8,000 ตัวอย่างต่อวินาที ตัวอย่างละ 16 บิต ยาว 5 วินาที มีขนาดกี่ KB? (1 KB = 1000 ไบต์)",
        },
        answer: "80",
        explain: {
          en: "8,000 × 16 × 5 = 640,000 bits. ÷ 8 = 80,000 bytes. ÷ 1000 = 80 KB.",
          th: "8,000 × 16 × 5 = 640,000 บิต ÷ 8 = 80,000 ไบต์ ÷ 1000 = 80 KB",
        },
        hint: { en: "Multiply the three numbers for bits, then ÷ 8, then ÷ 1000.", th: "คูณสามตัวเลขได้บิต แล้ว ÷ 8 แล้ว ÷ 1000" },
        py: "bits = 8000 * 16 * 5\nprint(bits // 8 // 1000)",
      },
      {
        kind: "choice",
        prompt: { en: "Which change DOUBLES the size of that bell sound file?", th: "การเปลี่ยนแปลงใดทำให้ไฟล์เสียงกริ่งนั้นใหญ่ขึ้นเป็นสองเท่า?" },
        options: [
          "Sample rate from 8,000 to 16,000 Hz",
          "Bit depth from 16 to 17 bits",
          "Length from 5 to 7.5 seconds",
          "Bit depth from 16 to 8 bits",
        ],
        answer: 0,
        explain: {
          en: "Size is rate × depth × time, so doubling any one of them doubles the file. Twice the samples per second gives twice the bits.",
          th: "ขนาด = อัตรา × ความละเอียด × เวลา เพิ่มตัวใดตัวหนึ่งเป็นสองเท่า ไฟล์ก็ใหญ่ขึ้นสองเท่า ตัวอย่างต่อวินาทีเพิ่มสองเท่าจึงได้บิตสองเท่า",
        },
        py: "base = 8000 * 16 * 5\nchanges = {\n    'Sample rate from 8,000 to 16,000 Hz': 16000 * 16 * 5,\n    'Bit depth from 16 to 17 bits': 8000 * 17 * 5,\n    'Length from 5 to 7.5 seconds': 8000 * 16 * 7.5,\n    'Bit depth from 16 to 8 bits': 8000 * 8 * 5,\n}\nfor name, size in changes.items():\n    if size == 2 * base:\n        print(name)",
      },
      {
        kind: "input",
        prompt: {
          en: "A Sports Day photo is 1920 × 1080 pixels with 24-bit colour. How many MB, to 1 decimal place? (1 MB = 1,000,000 bytes)",
          th: "ภาพกีฬาสีขนาด 1920 × 1080 พิกเซล สี 24 บิต มีขนาดกี่ MB ทศนิยม 1 ตำแหน่ง? (1 MB = 1,000,000 ไบต์)",
        },
        answer: "6.2",
        explain: {
          en: "24 bits = 3 bytes per pixel. 1920 × 1080 × 3 = 6,220,800 bytes, about 6.2 MB.",
          th: "24 บิต = 3 ไบต์ต่อพิกเซล 1920 × 1080 × 3 = 6,220,800 ไบต์ ประมาณ 6.2 MB",
        },
        py: "size = 1920 * 1080 * 24 // 8\nprint(round(size / 1_000_000, 1))",
      },
      {
        kind: "input",
        prompt: {
          en: "How many of those photos (6,220,800 bytes each) fit on a 4 GB memory card? (1 GB = 1000 MB). Count whole photos only.",
          th: "การ์ดหน่วยความจำ 4 GB เก็บภาพนั้น (ภาพละ 6,220,800 ไบต์) ได้กี่ภาพ? (1 GB = 1000 MB) นับเฉพาะภาพเต็ม",
        },
        answer: "643",
        explain: {
          en: "4 GB = 4,000,000,000 bytes. 4,000,000,000 ÷ 6,220,800 ≈ 643.0, so 643 whole photos fit.",
          th: "4 GB = 4,000,000,000 ไบต์ หาร 6,220,800 ได้ราว 643.0 จึงเก็บได้ 643 ภาพเต็ม",
        },
        py: "card = 4 * 1000 * 1000 * 1000\nphoto = 1920 * 1080 * 24 // 8\nprint(card // photo)",
      },
      {
        kind: "choice",
        prompt: { en: "A file is exactly 2,048 bytes. Which is true?", th: "ไฟล์หนึ่งมีขนาด 2,048 ไบต์พอดี ข้อใดถูกต้อง?" },
        options: ["2.048 KB and 2 KiB", "2 KB and 2.048 KiB", "2 KB and 2 KiB", "2.048 KB and 2.048 KiB"],
        answer: 0,
        explain: {
          en: "KB divides by 1000: 2,048 ÷ 1000 = 2.048 KB. KiB divides by 1024: 2,048 ÷ 1024 = 2 KiB. Always say which one you use.",
          th: "KB หารด้วย 1000: 2,048 ÷ 1000 = 2.048 KB ส่วน KiB หารด้วย 1024: 2,048 ÷ 1024 = 2 KiB บอกเสมอว่าใช้หน่วยไหน",
        },
        py: "n = 2048\nprint(f'{n / 1000:g} KB and {n / 1024:g} KiB')",
      },
      {
        kind: "input",
        prompt: {
          en: "Shift hex 3F two places left in an 8-bit register. What is the result in hex?",
          th: "เลื่อนเลขฐานสิบหก 3F ไปทางซ้ายสองตำแหน่งในรีจิสเตอร์ 8 บิต ได้ผลเป็นฐานสิบหกเท่าไร?",
        },
        answer: "FC",
        placeholder: { en: "hex digits", th: "เลขฐานสิบหก" },
        explain: {
          en: "3F = 00111111. Two places left gives 11111100 = FC. No 1s fell off, so it really is 63 × 4 = 252.",
          th: "3F = 00111111 เลื่อนซ้ายสองตำแหน่งได้ 11111100 = FC ไม่มีบิต 1 หลุดออก จึงเท่ากับ 63 × 4 = 252 จริง",
        },
        py: "print(format((0x3F << 2) & 0xFF, 'X'))",
      },
    ],
    intro: {
      en: "The summit! Sound, photos and memory cards. Use every skill from the ridge to plan the school's storage.",
      th: "ถึงยอดเขาแล้ว! เสียง ภาพถ่าย และการ์ดหน่วยความจำ ใช้ทุกทักษะจากสันเขานี้วางแผนพื้นที่เก็บข้อมูลของโรงเรียน",
    },
    win: { en: "You mastered data representation!", th: "เราเชี่ยวชาญการแทนข้อมูลแล้ว!" },
    lesson: {
      en: "Every file is bits. Sound is rate × depth × time; images are width × height × colour depth. Always state 1000 or 1024.",
      th: "ทุกไฟล์คือบิต เสียงคือ อัตรา × ความละเอียด × เวลา ภาพคือ กว้าง × สูง × ความลึกสี บอกเสมอว่าใช้ 1000 หรือ 1024",
    },
  },
];
