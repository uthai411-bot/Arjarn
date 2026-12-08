// Grade 7 · Island 5 · While Wharf: while loops, sentinel input (stop on 0 / "quit"),
// digit sums, input validation loops and a guessing game driven by input.
import type { CodeLevelData } from "../../codeLevels";

const useWhile = { key: "While", label: { en: "a while loop", th: "ลูป while" } };

export const WHILE_WHARF: CodeLevelData[] = [
  {
    id: "g7-while-01-countdown",
    title: { en: "Departure Countdown", th: "นับถอยหลังออกเรือ" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "while repeats as long as a condition is true", th: "while ทำซ้ำตราบใดที่เงื่อนไขยังเป็นจริง" },
      points: [
        { en: "while x > 0: checks the condition, runs the indented lines, then checks again.", th: "while x > 0: ตรวจเงื่อนไข ทำบรรทัดที่ย่อหน้า แล้วกลับไปตรวจใหม่" },
        { en: "Something inside the loop must change, or it never stops! x -= 1 takes 1 away.", th: "ต้องมีบางอย่างในลูปเปลี่ยนไป ไม่งั้นลูปไม่หยุด! x -= 1 คือลบออก 1" },
        { en: "When the condition becomes false, Python goes on to the lines after the loop.", th: "เมื่อเงื่อนไขเป็นเท็จ ไพทอนจะไปทำบรรทัดหลังลูปต่อ" },
      ],
      example: 'water = 3\nwhile water > 0:\n    print("Sip! Glasses left:", water)\n    water -= 1\nprint("All done")',
    },
    task: {
      en: "start is made for you. Count down from start to 1, then print Go!. With start = 5:\n5\n4\n3\n2\n1\nGo!",
      th: "มีตัวแปร start ให้แล้ว นับถอยหลังจาก start ถึง 1 แล้วพิมพ์ Go! เมื่อ start = 5:\n5\n4\n3\n2\n1\nGo!",
    },
    setup: "start = 5",
    starter: '# start is made for you. Use a while loop!\nprint(start)\nprint("Go!")\n',
    tests: [
      { kind: "io", stdout: "5\n4\n3\n2\n1\nGo!" },
      { kind: "io", pre: "start = 3", stdout: "3\n2\n1\nGo!", hidden: true },
      { kind: "io", pre: "start = 1", stdout: "1\nGo!", hidden: true },
    ],
    mustUse: [useWhile],
    optimalLines: 4,
    reference: 'while start > 0:\n    print(start)\n    start -= 1\nprint("Go!")\n',
    wrongs: [
      'while start >= 0:\n    print(start)\n    start -= 1\nprint("Go!")\n',
      'while start > 0:\n    start -= 1\n    print(start)\nprint("Go!")\n',
      'while start > 0:\n    print(start)\nprint("Go!")\n',
    ],
    intro: {
      en: "Welcome to While Wharf! The boat leaves when the countdown ends. Let's count down with a while loop.",
      th: "ยินดีต้อนรับสู่ท่าเทียบเรือ while! เรือจะออกเมื่อนับถอยหลังจบ มานับถอยหลังด้วยลูป while กัน",
    },
    win: { en: "Go! The boat is off, right on time.", th: "ไปเลย! เรือออกตรงเวลาพอดี" },
    lesson: {
      en: "while repeats while its condition is true. Change something inside the loop so it can stop.",
      th: "while ทำซ้ำตราบที่เงื่อนไขเป็นจริง ต้องเปลี่ยนค่าบางอย่างในลูปเพื่อให้มันหยุดได้",
    },
    hints: [
      { en: "Keep going while start is bigger than 0. Print first, then take 1 away.", th: "ทำต่อไปตราบที่ start มากกว่า 0 พิมพ์ก่อน แล้วค่อยลบ 1" },
      { en: "while start > 0: then print(start) and start -= 1 inside. Go! comes after the loop.", th: "while start > 0: แล้วใส่ print(start) และ start -= 1 ในลูป ส่วน Go! อยู่หลังลูป" },
      {
        en: 'while start > 0:\n    print(start)\n    start -= 1\nprint("Go!")',
        th: 'while start > 0:\n    print(start)\n    start -= 1\nprint("Go!")',
      },
    ],
  },
  {
    id: "g7-while-02-piggy-bank",
    title: { en: "Coin Jar", th: "กระปุกออมสิน" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Stop on a special value (a sentinel)", th: "หยุดเมื่อเจอค่าพิเศษ (ค่าสัญญาณหยุด)" },
      points: [
        { en: "We often don't know how many inputs are coming. A special value like 0 means 'stop'.", th: "บ่อยครั้งเราไม่รู้ว่าจะมีข้อมูลเข้ามากี่ค่า จึงใช้ค่าพิเศษอย่าง 0 แทนคำว่า 'หยุด'" },
        { en: "Read once before the loop. At the END of the loop, read the next value.", th: "รับข้อมูลครั้งแรกก่อนลูป แล้วรับค่าถัดไปที่ท้ายลูป" },
        { en: "while value != 0: means 'keep going while the value is not 0'.", th: "while value != 0: แปลว่า 'ทำต่อตราบที่ค่ายังไม่ใช่ 0'" },
      ],
      example: 'steps = 0\nlap = int(input())\nwhile lap != -1:\n    steps += lap\n    lap = int(input())\nprint(steps)',
    },
    task: {
      en: "Read coins one per line and add them up. A 0 means the jar is closed: stop there and ignore anything after it. Then print the total. For the sample input 10, 5, 20, 0:\nTotal: 35 baht",
      th: "รับเหรียญทีละบรรทัดแล้วบวกรวม ถ้าเจอ 0 แปลว่าปิดกระปุก ให้หยุดตรงนั้นและไม่สนค่าหลังจากนั้น แล้วพิมพ์ยอดรวม สำหรับข้อมูลตัวอย่าง 10, 5, 20, 0:\nTotal: 35 baht",
    },
    sampleInput: "10\n5\n20\n0",
    starter: '# Read coins until 0\ncoin = int(input())\nprint(f"Total: {coin} baht")\n',
    tests: [
      { kind: "io", stdin: "10\n5\n20\n0", stdout: "Total: 35 baht" },
      { kind: "io", stdin: "1\n2\n5\n10\n0\n99", stdout: "Total: 18 baht", hidden: true },
      { kind: "io", stdin: "0", stdout: "Total: 0 baht", hidden: true },
      { kind: "io", stdin: "100\n0\n50", stdout: "Total: 100 baht", hidden: true },
    ],
    mustUse: [useWhile],
    optimalLines: 6,
    reference: 'total = 0\ncoin = int(input())\nwhile coin != 0:\n    total += coin\n    coin = int(input())\nprint(f"Total: {total} baht")\n',
    wrongs: [
      'total = 0\ncoin = int(input())\nwhile coin != 0:\n    total += coin\nprint(f"Total: {total} baht")\n',
      'total = 0\ncoin = int(input())\nwhile coin != 0:\n    total = coin\n    coin = int(input())\nprint(f"Total: {total} baht")\n',
      'total = 0\ncoin = int(input())\nwhile coin != 0:\n    total += coin\n    coin = int(input())\n    print(f"Total: {total} baht")\n',
    ],
    intro: {
      en: "Your coin jar is full! Add up every coin until you reach the 0 that closes the jar.",
      th: "กระปุกออมสินเต็มแล้ว! บวกเหรียญทุกเหรียญจนกว่าจะเจอ 0 ที่ปิดกระปุก",
    },
    win: { en: "Every coin counted. Great saving!", th: "นับเหรียญครบทุกเหรียญ ออมเงินเก่งมาก!" },
    lesson: {
      en: "A sentinel value like 0 says 'stop'. Read before the loop, and read again at the end of each turn.",
      th: "ค่าสัญญาณหยุดอย่าง 0 บอกว่า 'พอแล้ว' รับข้อมูลก่อนลูป และรับใหม่ทุกครั้งที่ท้ายลูป",
    },
    hints: [
      { en: "Read the first coin before the loop. Keep going while coin != 0.", th: "รับเหรียญแรกก่อนลูป แล้วทำต่อตราบที่ coin != 0" },
      { en: "Inside the loop: total += coin, then coin = int(input()) to get the next one. Print after the loop.", th: "ในลูป: total += coin แล้ว coin = int(input()) เพื่อรับเหรียญถัดไป พิมพ์หลังลูป" },
      {
        en: 'total = 0\ncoin = int(input())\nwhile coin != 0:\n    total += coin\n    coin = int(input())\nprint(f"Total: {total} baht")',
        th: 'total = 0\ncoin = int(input())\nwhile coin != 0:\n    total += coin\n    coin = int(input())\nprint(f"Total: {total} baht")',
      },
    ],
  },
  {
    id: "g7-while-03-digit-sum",
    title: { en: "Ticket Digit Check", th: "ตรวจตัวเลขบนตั๋ว" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Peel off digits with % and //", th: "แกะตัวเลขทีละหลักด้วย % และ //" },
      points: [
        { en: "n % 10 gives the last digit: 472 % 10 is 2.", th: "n % 10 ได้หลักสุดท้าย: 472 % 10 คือ 2" },
        { en: "n // 10 removes the last digit: 472 // 10 is 47.", th: "n // 10 ตัดหลักสุดท้ายทิ้ง: 472 // 10 คือ 47" },
        { en: "Repeat while n > 0. When n reaches 0, every digit has been used.", th: "ทำซ้ำตราบที่ n > 0 เมื่อ n เป็น 0 แปลว่าใช้ครบทุกหลักแล้ว" },
      ],
      example: 'n = 305\nwhile n > 0:\n    print("digit:", n % 10)\n    n = n // 10',
    },
    task: {
      en: "Read a ticket number. Using maths (not text), count its digits and add them up. For the sample input 4072:\nDigits: 4\nDigit sum: 13",
      th: "รับเลขตั๋ว ใช้การคำนวณ (ไม่ใช่ข้อความ) นับว่ามีกี่หลักและหาผลรวมของทุกหลัก สำหรับข้อมูลตัวอย่าง 4072:\nDigits: 4\nDigit sum: 13",
    },
    sampleInput: "4072",
    starter: '# Read the ticket number\nn = int(input())\nprint(f"Digit sum: {n % 10}")\n',
    tests: [
      { kind: "io", stdin: "4072", stdout: "Digits: 4\nDigit sum: 13" },
      { kind: "io", stdin: "9", stdout: "Digits: 1\nDigit sum: 9", hidden: true },
      { kind: "io", stdin: "123456", stdout: "Digits: 6\nDigit sum: 21", hidden: true },
      { kind: "io", stdin: "1000", stdout: "Digits: 4\nDigit sum: 1", hidden: true },
    ],
    mustUse: [useWhile],
    mustNotUse: [
      { key: "call:str", label: { en: "str() (use maths instead)", th: "str() (ให้ใช้การคำนวณแทน)" } },
      { key: "call:len", label: { en: "len() (count with the loop)", th: "len() (ให้นับด้วยลูป)" } },
      { key: "For", label: { en: "a for loop (use while)", th: "ลูป for (ให้ใช้ while)" } },
    ],
    optimalLines: 9,
    reference:
      'n = int(input())\ndigits = 0\ntotal = 0\nwhile n > 0:\n    total += n % 10\n    n //= 10\n    digits += 1\nprint(f"Digits: {digits}")\nprint(f"Digit sum: {total}")\n',
    wrongs: [
      'n = int(input())\ndigits = 0\ntotal = 0\nwhile n > 9:\n    total += n % 10\n    n //= 10\n    digits += 1\nprint(f"Digits: {digits}")\nprint(f"Digit sum: {total}")\n',
      'n = int(input())\ndigits = 0\ntotal = 0\nwhile n > 0:\n    total += n % 10\n    n = n / 10\n    digits += 1\nprint(f"Digits: {digits}")\nprint(f"Digit sum: {total}")\n',
      'n = int(input())\ndigits = 0\ntotal = 0\nwhile n > 0:\n    total += n // 10\n    n //= 10\n    digits += 1\nprint(f"Digits: {digits}")\nprint(f"Digit sum: {total}")\n',
    ],
    intro: {
      en: "The ferry checks every ticket number. Peel off the digits one by one and add them up!",
      th: "เรือข้ามฟากตรวจเลขบนตั๋วทุกใบ มาแกะตัวเลขทีละหลักแล้วบวกรวมกัน!",
    },
    win: { en: "Ticket checked! You took the number apart with maths.", th: "ตรวจตั๋วแล้ว! เราแยกตัวเลขด้วยการคำนวณได้เก่งมาก" },
    lesson: {
      en: "n % 10 gives the last digit and n // 10 removes it. Loop while n > 0 to visit every digit.",
      th: "n % 10 ได้หลักสุดท้าย และ n // 10 ตัดหลักนั้นทิ้ง วนลูปตราบที่ n > 0 เพื่อไล่ครบทุกหลัก",
    },
    hints: [
      { en: "Each turn: add n % 10 to total, then make n smaller with n //= 10.", th: "แต่ละรอบ: บวก n % 10 เข้า total แล้วทำให้ n เล็กลงด้วย n //= 10" },
      { en: "Use while n > 0, and add 1 to digits every turn. Use //, not /.", th: "ใช้ while n > 0 และบวก digits ทีละ 1 ทุกรอบ ใช้ // ไม่ใช่ /" },
      {
        en: 'n = int(input())\ndigits = 0\ntotal = 0\nwhile n > 0:\n    total += n % 10\n    n //= 10\n    digits += 1\nprint(f"Digits: {digits}")\nprint(f"Digit sum: {total}")',
        th: 'n = int(input())\ndigits = 0\ntotal = 0\nwhile n > 0:\n    total += n % 10\n    n //= 10\n    digits += 1\nprint(f"Digits: {digits}")\nprint(f"Digit sum: {total}")',
      },
    ],
  },
  {
    id: "g7-while-04-seat-check",
    title: { en: "Seat Booking Check", th: "ตรวจการจองที่นั่ง" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Keep asking until the input is valid", th: "ถามซ้ำจนกว่าข้อมูลจะถูกต้อง" },
      points: [
        { en: "Programs must check input. People type mistakes!", th: "โปรแกรมต้องตรวจข้อมูลที่รับเข้ามา เพราะคนพิมพ์ผิดได้!" },
        { en: "while the value is NOT OK: print a message, then read again.", th: "while ค่ายังไม่ถูกต้อง: พิมพ์ข้อความเตือน แล้วรับข้อมูลใหม่" },
        { en: "x < 1 or x > 40 is true when x is outside 1 to 40.", th: "x < 1 or x > 40 เป็นจริงเมื่อ x อยู่นอกช่วง 1 ถึง 40" },
      ],
      example: 'score = int(input())\nwhile score < 0 or score > 10:\n    print("Score must be 0 to 10.")\n    score = int(input())\nprint("Saved", score)',
    },
    task: {
      en: "The ferry has seats 1 to 40. Read a seat number. While it is not between 1 and 40, print:\nSeat must be 1 to 40. Try again.\nand read again. When it is OK, print Seat <number> booked!\nFor the sample input 55, 0, 12:\nSeat must be 1 to 40. Try again.\nSeat must be 1 to 40. Try again.\nSeat 12 booked!",
      th: "เรือมีที่นั่งหมายเลข 1 ถึง 40 รับหมายเลขที่นั่ง ถ้ายังไม่อยู่ระหว่าง 1 ถึง 40 ให้พิมพ์:\nSeat must be 1 to 40. Try again.\nแล้วรับใหม่ เมื่อถูกต้องแล้วให้พิมพ์ Seat <หมายเลข> booked!\nสำหรับข้อมูลตัวอย่าง 55, 0, 12:\nSeat must be 1 to 40. Try again.\nSeat must be 1 to 40. Try again.\nSeat 12 booked!",
    },
    sampleInput: "55\n0\n12",
    starter: '# Read a seat number and check it\nseat = int(input())\nprint(f"Seat {seat} booked!")\n',
    tests: [
      { kind: "io", stdin: "55\n0\n12", stdout: "Seat must be 1 to 40. Try again.\nSeat must be 1 to 40. Try again.\nSeat 12 booked!" },
      { kind: "io", stdin: "40", stdout: "Seat 40 booked!", hidden: true },
      { kind: "io", stdin: "1", stdout: "Seat 1 booked!", hidden: true },
      { kind: "io", stdin: "-3\n41\n100\n7", stdout: "Seat must be 1 to 40. Try again.\nSeat must be 1 to 40. Try again.\nSeat must be 1 to 40. Try again.\nSeat 7 booked!", hidden: true },
    ],
    mustUse: [useWhile],
    optimalLines: 5,
    reference: 'seat = int(input())\nwhile seat < 1 or seat > 40:\n    print("Seat must be 1 to 40. Try again.")\n    seat = int(input())\nprint(f"Seat {seat} booked!")\n',
    wrongs: [
      'seat = int(input())\nwhile seat < 1 and seat > 40:\n    print("Seat must be 1 to 40. Try again.")\n    seat = int(input())\nprint(f"Seat {seat} booked!")\n',
      'seat = int(input())\nwhile seat <= 1 or seat >= 40:\n    print("Seat must be 1 to 40. Try again.")\n    seat = int(input())\nprint(f"Seat {seat} booked!")\n',
      'seat = int(input())\nif seat < 1 or seat > 40:\n    print("Seat must be 1 to 40. Try again.")\n    seat = int(input())\nprint(f"Seat {seat} booked!")\n',
    ],
    intro: {
      en: "Passengers keep typing seats that don't exist! Keep asking until they choose a real seat.",
      th: "ผู้โดยสารชอบพิมพ์เลขที่นั่งที่ไม่มีจริง! ถามซ้ำไปจนกว่าจะเลือกที่นั่งที่มีอยู่จริง",
    },
    win: { en: "No more impossible seats. Your program checks every input!", th: "ไม่มีที่นั่งมั่วอีกแล้ว โปรแกรมของเราตรวจข้อมูลทุกครั้ง!" },
    lesson: {
      en: "A validation loop repeats while the input is wrong, so the program only moves on with good data.",
      th: "ลูปตรวจข้อมูลจะถามซ้ำตราบที่ข้อมูลยังผิด โปรแกรมจึงทำงานต่อด้วยข้อมูลที่ถูกต้องเท่านั้น",
    },
    hints: [
      { en: "An if only checks once. A while keeps checking until the seat is OK.", th: "if ตรวจแค่ครั้งเดียว แต่ while ตรวจซ้ำจนกว่าที่นั่งจะถูกต้อง" },
      { en: "while seat < 1 or seat > 40: print the message, then seat = int(input()).", th: "while seat < 1 or seat > 40: พิมพ์ข้อความ แล้ว seat = int(input())" },
      {
        en: 'seat = int(input())\nwhile seat < 1 or seat > 40:\n    print("Seat must be 1 to 40. Try again.")\n    seat = int(input())\nprint(f"Seat {seat} booked!")',
        th: 'seat = int(input())\nwhile seat < 1 or seat > 40:\n    print("Seat must be 1 to 40. Try again.")\n    seat = int(input())\nprint(f"Seat {seat} booked!")',
      },
    ],
  },
  {
    id: "g7-while-05-guessing-game",
    title: { en: "Guess the Pier Number", th: "ทายเลขท่าเรือ" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "A game loop", th: "ลูปของเกม" },
      points: [
        { en: "Keep the guess as text first, so you can check for \"quit\" before using int().", th: "เก็บคำทายเป็นข้อความก่อน จะได้ตรวจคำว่า \"quit\" ก่อนแปลงด้วย int()" },
        { en: "A while condition can join two checks: keep going while NOT quit AND NOT correct.", th: "เงื่อนไข while รวม 2 อย่างได้: ทำต่อตราบที่ยังไม่ quit และยังทายไม่ถูก" },
        { en: "After the loop, an if tells you WHY it stopped.", th: "หลังลูป ใช้ if เพื่อดูว่าลูปหยุดเพราะอะไร" },
        { en: "Count each guess with a counter.", th: "ใช้ตัวนับนับจำนวนครั้งที่ทาย" },
      ],
      example: 'word = input()\nwhile word != "stop" and word != "yes":\n    print("Still waiting...")\n    word = input()\nif word == "yes":\n    print("Hooray!")',
    },
    task: {
      en: "secret is made for you. Read guesses one per line. Too small: print Too low!. Too big: print Too high!. When the guess is right, print Correct! Guesses: <how many guesses, counting the right one>. If the player types quit, stop and print The number was <secret>.\nFor secret = 37 and the sample input 50, 20, 37:\nToo high!\nToo low!\nCorrect! Guesses: 3",
      th: "มีตัวแปร secret ให้แล้ว รับคำทายทีละบรรทัด ถ้าน้อยไปให้พิมพ์ Too low! ถ้ามากไปให้พิมพ์ Too high! ถ้าทายถูกให้พิมพ์ Correct! Guesses: <จำนวนครั้งที่ทาย นับครั้งที่ถูกด้วย> ถ้าผู้เล่นพิมพ์ quit ให้หยุดแล้วพิมพ์ The number was <secret>.\nเมื่อ secret = 37 และข้อมูลตัวอย่าง 50, 20, 37:\nToo high!\nToo low!\nCorrect! Guesses: 3",
    },
    setup: "secret = 37",
    sampleInput: "50\n20\n37",
    starter: '# secret is made for you\nguess = input()\nif int(guess) < secret:\n    print("Too low!")\n',
    tests: [
      { kind: "io", stdin: "50\n20\n37", stdout: "Too high!\nToo low!\nCorrect! Guesses: 3" },
      { kind: "io", pre: "secret = 8", stdin: "8", stdout: "Correct! Guesses: 1", hidden: true },
      { kind: "io", pre: "secret = 64", stdin: "10\n90\n70\n60\n64", stdout: "Too low!\nToo high!\nToo high!\nToo low!\nCorrect! Guesses: 5", hidden: true },
      { kind: "io", stdin: "40\nquit", stdout: "Too high!\nThe number was 37.", hidden: true },
      { kind: "io", pre: "secret = 15", stdin: "quit", stdout: "The number was 15.", hidden: true },
    ],
    mustUse: [useWhile],
    optimalLines: 13,
    reference:
      'guesses = 1\nguess = input()\nwhile guess != "quit" and int(guess) != secret:\n    if int(guess) < secret:\n        print("Too low!")\n    else:\n        print("Too high!")\n    guess = input()\n    guesses += 1\nif guess == "quit":\n    print(f"The number was {secret}.")\nelse:\n    print(f"Correct! Guesses: {guesses}")\n',
    wrongs: [
      'guesses = 1\nguess = input()\nwhile guess != "quit" and int(guess) != 37:\n    if int(guess) < 37:\n        print("Too low!")\n    else:\n        print("Too high!")\n    guess = input()\n    guesses += 1\nif guess == "quit":\n    print("The number was 37.")\nelse:\n    print(f"Correct! Guesses: {guesses}")\n',
      'guesses = 0\nguess = input()\nwhile guess != "quit" and int(guess) != secret:\n    if int(guess) < secret:\n        print("Too low!")\n    else:\n        print("Too high!")\n    guess = input()\n    guesses += 1\nif guess == "quit":\n    print(f"The number was {secret}.")\nelse:\n    print(f"Correct! Guesses: {guesses}")\n',
      'guesses = 1\nguess = int(input())\nwhile guess != secret:\n    if guess < secret:\n        print("Too low!")\n    else:\n        print("Too high!")\n    guess = int(input())\n    guesses += 1\nprint(f"Correct! Guesses: {guesses}")\n',
    ],
    intro: {
      en: "Boss time! Build a guessing game for the harbour fair. Players guess the secret pier number, or type quit.",
      th: "ด่านบอส! สร้างเกมทายเลขสำหรับงานวัดริมท่าเรือ ผู้เล่นทายเลขท่าเรือลับ หรือพิมพ์ quit เพื่อเลิก",
    },
    win: { en: "Your guessing game works! Every player gets a fair, friendly game.", th: "เกมทายเลขใช้ได้แล้ว! ผู้เล่นทุกคนได้เล่นอย่างสนุกและยุติธรรม" },
    lesson: {
      en: "A game loop reads, checks and responds until a stop condition. An if after the loop explains why it ended.",
      th: "ลูปของเกมรับข้อมูล ตรวจ และตอบกลับ จนกว่าจะเจอเงื่อนไขหยุด แล้วใช้ if หลังลูปบอกว่าจบเพราะอะไร",
    },
    hints: [
      { en: "Read guess as text. Loop while guess != \"quit\" and int(guess) != secret.", th: "รับ guess เป็นข้อความ แล้ววนลูป while guess != \"quit\" and int(guess) != secret" },
      { en: "Start guesses = 1. Inside the loop print the clue, read again, and add 1. After the loop, if guess == \"quit\" ... else ...", th: "เริ่ม guesses = 1 ในลูปพิมพ์คำใบ้ รับใหม่ แล้วบวก 1 หลังลูปใช้ if guess == \"quit\" ... else ..." },
      {
        en: 'guesses = 1\nguess = input()\nwhile guess != "quit" and int(guess) != secret:\n    if int(guess) < secret:\n        print("Too low!")\n    else:\n        print("Too high!")\n    guess = input()\n    guesses += 1\nif guess == "quit":\n    print(f"The number was {secret}.")\nelse:\n    print(f"Correct! Guesses: {guesses}")',
        th: 'guesses = 1\nguess = input()\nwhile guess != "quit" and int(guess) != secret:\n    if int(guess) < secret:\n        print("Too low!")\n    else:\n        print("Too high!")\n    guess = input()\n    guesses += 1\nif guess == "quit":\n    print(f"The number was {secret}.")\nelse:\n    print(f"Correct! Guesses: {guesses}")',
      },
    ],
  },
];
