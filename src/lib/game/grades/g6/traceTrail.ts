// Grade 6 · Island 4 · Trace Trail (puzzle): read short Python-style code and predict what
// it prints — print with variables, a + b, a variable changing over lines, if/else, for-range
// loops, and a loop with an if inside (boss). Bridges Grade 4–5 blocks to typed code
// (สสวท. ป.6 การเขียนโปรแกรมและตรวจหาข้อผิดพลาด; CSTA 1B-AP-15 / 2-AP-17 tracing programs).
//
// Every round puts the program in `code`. Rounds that ask "what does it print?" run that same
// program as `py`; rounds that ask "how many lines / how many times?" run it through `traced`,
// which captures what the program prints and then counts.
import type { PuzzleLevelData } from "../../puzzleLevels";

/** The round shows `code` and the verifier runs exactly the same program. */
function same(code: string): { code: string; py: string } {
  return { code, py: code };
}

/** Python: run `code`, capture its printed lines in `out`, then run `after` on them. */
function traced(code: string, after: string): { code: string; py: string } {
  return {
    code,
    py: `import io, contextlib\n_buf = io.StringIO()\nwith contextlib.redirect_stdout(_buf):\n    exec(${JSON.stringify(code)}, {})\nout = _buf.getvalue().splitlines()\n${after}`,
  };
}

export const TRACE_TRAIL: PuzzleLevelData[] = [
  {
    id: "g6-trace-01-print",
    title: { en: "Print Path", th: "ทางเดินคำสั่ง print" },
    difficulty: 1,
    learn: {
      title: { en: "Typed code is like blocks in words", th: "โค้ดแบบพิมพ์คือบล็อกที่เขียนเป็นคำ" },
      points: [
        { en: "print( ) shows something on the screen, like a 'say' block.", th: "print( ) แสดงสิ่งต่าง ๆ บนจอ เหมือนบล็อก 'พูด'" },
        { en: "name = \"Mali\" puts \"Mali\" into a box called name. That box is a variable.", th: "name = \"Mali\" ใส่ \"Mali\" ลงในกล่องชื่อ name กล่องนี้คือตัวแปร" },
        { en: "Words in quotes are printed exactly. A name without quotes prints what is inside the box.", th: "คำในเครื่องหมายคำพูดพิมพ์ออกมาตรง ๆ ส่วนชื่อที่ไม่มีเครื่องหมายคำพูดจะพิมพ์สิ่งที่อยู่ในกล่อง" },
        { en: "A comma in print( ) puts a space between the parts.", th: "จุลภาคใน print( ) จะเว้นวรรคหนึ่งช่องระหว่างแต่ละส่วน" },
      ],
      example: 'food = "som tam"\nprint("I like", food)\n# prints: I like som tam',
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "What does this code print?", th: "โค้ดนี้พิมพ์อะไรออกมา?" },
        ...same('name = "Mali"\nprint("Hello", name)'),
        options: ["Hello Mali", "Hello name", "Hello, Mali", "name Mali"],
        answer: 0,
        explain: {
          en: "name has no quotes, so Python prints what is inside the box: Mali. The comma adds one space.",
          th: "name ไม่มีเครื่องหมายคำพูด Python จึงพิมพ์สิ่งที่อยู่ในกล่อง คือ Mali และจุลภาคเพิ่มช่องว่างหนึ่งช่อง",
        },
      },
      {
        kind: "choice",
        prompt: { en: "Look at the quotes carefully. What is printed?", th: "ดูเครื่องหมายคำพูดให้ดี พิมพ์อะไรออกมา?" },
        ...same('fruit = "mango"\nprint("fruit")'),
        options: ["fruit", "mango", "fruit mango", '"mango"'],
        answer: 0,
        explain: {
          en: "\"fruit\" is in quotes, so it is just the word fruit. The box is not opened.",
          th: "\"fruit\" อยู่ในเครื่องหมายคำพูด จึงเป็นแค่คำว่า fruit ไม่ได้เปิดกล่องตัวแปร",
        },
        hint: { en: "Quotes mean 'print these exact letters'.", th: "เครื่องหมายคำพูดแปลว่า 'พิมพ์ตัวอักษรเหล่านี้ตรง ๆ'" },
      },
      {
        kind: "input",
        prompt: { en: "Type exactly what is printed.", th: "พิมพ์สิ่งที่แสดงออกมาให้ตรงทุกตัว" },
        ...same('age = 12\nprint("I am", age, "years old")'),
        answer: "I am 12 years old",
        placeholder: { en: "the printed line", th: "บรรทัดที่พิมพ์ออกมา" },
        explain: {
          en: "Three parts joined with spaces: I am, then 12 from the box, then years old.",
          th: "สามส่วนต่อกันด้วยช่องว่าง: I am แล้วตามด้วย 12 จากกล่อง และ years old",
        },
      },
      {
        kind: "input",
        prompt: { en: "What number is printed?", th: "พิมพ์ตัวเลขอะไรออกมา?" },
        ...same("a = 4\nb = 9\nprint(a + b)"),
        answer: "13",
        explain: { en: "a is 4 and b is 9. Python adds them first, then prints 13.", th: "a คือ 4 และ b คือ 9 Python บวกกันก่อน แล้วพิมพ์ 13" },
      },
      {
        kind: "choice",
        prompt: { en: "Now the numbers are in quotes. What is printed?", th: "คราวนี้ตัวเลขอยู่ในเครื่องหมายคำพูด พิมพ์อะไรออกมา?" },
        ...same('a = "4"\nb = "9"\nprint(a + b)'),
        options: ["49", "13", "4 + 9", "4 9"],
        answer: 0,
        explain: {
          en: "\"4\" and \"9\" are text, not numbers. + on text glues them together: 49.",
          th: "\"4\" กับ \"9\" เป็นข้อความ ไม่ใช่ตัวเลข เครื่องหมาย + กับข้อความคือการนำมาต่อกัน: 49",
        },
        hint: { en: "Quotes turn a number into text.", th: "เครื่องหมายคำพูดเปลี่ยนตัวเลขให้เป็นข้อความ" },
      },
      {
        kind: "input",
        prompt: { en: "Moo ping costs 15 baht a stick. How much for 3 sticks?", th: "หมูปิ้งไม้ละ 15 บาท ซื้อ 3 ไม้ต้องจ่ายเท่าไร?" },
        ...same("price = 15\nsticks = 3\nprint(price * sticks)"),
        answer: "45",
        explain: { en: "* means times. 15 × 3 = 45.", th: "* แปลว่าคูณ 15 × 3 = 45" },
      },
    ],
    intro: {
      en: "Welcome to Trace Trail! Blocks become words here. Read each line and guess what the computer will print.",
      th: "ยินดีต้อนรับสู่เส้นทางไล่โค้ด! ที่นี่บล็อกกลายเป็นคำ อ่านทีละบรรทัดแล้วทายว่าคอมพิวเตอร์จะพิมพ์อะไร",
    },
    win: { en: "You read typed code like a pro!", th: "อ่านโค้ดแบบพิมพ์ได้เก่งมาก!" },
    lesson: {
      en: "Quotes print exact text. A variable name prints what is in its box. + adds numbers but glues text.",
      th: "ในเครื่องหมายคำพูดพิมพ์ตรงตัว ชื่อตัวแปรพิมพ์สิ่งที่อยู่ในกล่อง + บวกตัวเลขแต่ต่อข้อความ",
    },
  },
  {
    id: "g6-trace-02-change",
    title: { en: "Changing Boxes", th: "กล่องที่เปลี่ยนค่า" },
    difficulty: 2,
    learn: {
      title: { en: "A variable can change", th: "ตัวแปรเปลี่ยนค่าได้" },
      points: [
        { en: "Code runs from the top line to the bottom line, one line at a time.", th: "โค้ดทำงานจากบรรทัดบนลงล่าง ทีละบรรทัด" },
        { en: "x = x + 1 means: take the old x, add 1, and put the answer back in x.", th: "x = x + 1 แปลว่า เอาค่า x เดิมมาบวก 1 แล้วใส่คำตอบกลับลงใน x" },
        { en: "A new value replaces the old one. The box keeps only the newest value.", th: "ค่าใหม่แทนที่ค่าเก่า กล่องเก็บแค่ค่าล่าสุด" },
        { en: "Trace it: write each variable's value after every line.", th: "ไล่โค้ด: จดค่าของตัวแปรทุกตัวหลังแต่ละบรรทัด" },
      ],
      example: "steps = 10\nsteps = steps + 5   # steps is 15\nsteps = steps - 2   # steps is 13",
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "What is printed?", th: "พิมพ์อะไรออกมา?" },
        ...same("coins = 5\ncoins = coins + 3\nprint(coins)"),
        answer: "8",
        explain: { en: "coins starts at 5. Then 5 + 3 = 8 goes back into coins.", th: "coins เริ่มที่ 5 จากนั้น 5 + 3 = 8 ถูกใส่กลับลงใน coins" },
      },
      {
        kind: "input",
        prompt: { en: "Trace each line. What is printed?", th: "ไล่ทีละบรรทัด พิมพ์อะไรออกมา?" },
        ...same("x = 2\nx = x * 3\nx = x + 1\nprint(x)"),
        answer: "7",
        explain: { en: "x is 2, then 2 × 3 = 6, then 6 + 1 = 7.", th: "x เป็น 2 แล้ว 2 × 3 = 6 แล้ว 6 + 1 = 7" },
      },
      {
        kind: "choice",
        prompt: { en: "b copies a, then a changes. What is printed?", th: "b ลอกค่าจาก a แล้ว a เปลี่ยน พิมพ์อะไรออกมา?" },
        ...same("a = 1\nb = a\na = 10\nprint(b)"),
        options: ["1", "10", "11", "a"],
        answer: 0,
        explain: {
          en: "b = a copies the value 1 into b. Changing a later does not change b.",
          th: "b = a ลอกค่า 1 ไปใส่ b การเปลี่ยน a ทีหลังไม่ทำให้ b เปลี่ยน",
        },
      },
      {
        kind: "order",
        prompt: { en: "Put the printed lines in order, first to last.", th: "เรียงบรรทัดที่พิมพ์ออกมา จากแรกไปสุดท้าย" },
        ...same("n = 3\nprint(n)\nn = n + 4\nprint(n)\nn = n * 2\nprint(n)"),
        items: ["3", "7", "14"],
        explain: { en: "n is 3, then 3 + 4 = 7, then 7 × 2 = 14. Each print shows n at that moment.", th: "n เป็น 3 แล้ว 3 + 4 = 7 แล้ว 7 × 2 = 14 print แต่ละครั้งแสดงค่า n ณ ตอนนั้น" },
      },
      {
        kind: "choice",
        prompt: { en: "This code swaps two values. What is printed?", th: "โค้ดนี้สลับค่าสองตัว พิมพ์อะไรออกมา?" },
        ...same("a = 5\nb = 8\nt = a\na = b\nb = t\nprint(a, b)"),
        options: ["8 5", "5 8", "8 8", "5 5"],
        answer: 0,
        explain: {
          en: "t keeps a's 5 safe. a becomes 8, then b gets the 5 from t. They swapped!",
          th: "t เก็บเลข 5 ของ a ไว้ a กลายเป็น 8 แล้ว b รับ 5 จาก t ค่าสลับกันแล้ว!",
        },
        hint: { en: "Write a, b and t after every line.", th: "จดค่า a, b และ t หลังทุกบรรทัด" },
      },
      {
        kind: "input",
        prompt: { en: "A game score goes up and down. What is printed?", th: "คะแนนเกมขึ้น ๆ ลง ๆ พิมพ์อะไรออกมา?" },
        ...same("score = 0\nscore = score + 10\nscore = score - 3\nscore = score + 10\nprint(score)"),
        answer: "17",
        explain: { en: "0 → 10 → 7 → 17.", th: "0 → 10 → 7 → 17" },
      },
    ],
    intro: {
      en: "On this part of the trail, the boxes keep changing. Follow each line from top to bottom.",
      th: "ทางช่วงนี้ กล่องตัวแปรเปลี่ยนค่าไปเรื่อย ๆ ไล่ตามทีละบรรทัดจากบนลงล่าง",
    },
    win: { en: "You kept track of every change!", th: "ตามการเปลี่ยนค่าได้ครบทุกครั้ง!" },
    lesson: {
      en: "Code runs top to bottom. A variable holds only its newest value, so trace it line by line.",
      th: "โค้ดทำงานจากบนลงล่าง ตัวแปรเก็บแค่ค่าล่าสุด จึงต้องไล่ทีละบรรทัด",
    },
  },
  {
    id: "g6-trace-03-if",
    title: { en: "Fork in the Trail", th: "ทางแยกบนเส้นทาง" },
    difficulty: 3,
    learn: {
      title: { en: "if / else picks one path", th: "if / else เลือกทางเดียว" },
      points: [
        { en: "if checks a condition. If it is True, the indented lines under it run.", th: "if ตรวจเงื่อนไข ถ้าเป็นจริง บรรทัดที่ย่อหน้าอยู่ข้างใต้จะทำงาน" },
        { en: "If it is False, the lines under else run instead. Only one path runs.", th: "ถ้าเป็นเท็จ บรรทัดใต้ else จะทำงานแทน ทำแค่ทางเดียว" },
        { en: "> bigger, < smaller, >= bigger or equal, == equal (two = signs).", th: "> มากกว่า, < น้อยกว่า, >= มากกว่าหรือเท่ากับ, == เท่ากับ (เครื่องหมาย = สองตัว)" },
        { en: "Lines that are not indented run after the if / else, every time.", th: "บรรทัดที่ไม่ได้ย่อหน้าจะทำงานต่อหลัง if / else ทุกครั้ง" },
      ],
      example: 'rain = 20\nif rain > 50:\n    print("Take an umbrella")\nelse:\n    print("No umbrella")\n# prints: No umbrella',
    },
    rounds: [
      {
        kind: "choice",
        prompt: { en: "What is printed?", th: "พิมพ์อะไรออกมา?" },
        ...same('temp = 35\nif temp > 30:\n    print("Hot")\nelse:\n    print("Cool")'),
        options: ["Hot", "Cool", "Hot Cool", "Nothing is printed"],
        answer: 0,
        explain: { en: "35 > 30 is True, so the if path runs and prints Hot. else is skipped.", th: "35 > 30 เป็นจริง จึงทำทาง if และพิมพ์ Hot ข้าม else ไป" },
      },
      {
        kind: "input",
        prompt: { en: "Exactly 80. What is printed?", th: "ได้ 80 พอดี พิมพ์อะไรออกมา?" },
        ...same('score = 80\nif score >= 80:\n    print("A")\nelse:\n    print("B")'),
        answer: "A",
        explain: { en: ">= means bigger OR equal. 80 >= 80 is True, so A.", th: ">= แปลว่ามากกว่าหรือเท่ากับ 80 >= 80 เป็นจริง จึงได้ A" },
        hint: { en: "Is 80 equal to 80?", th: "80 เท่ากับ 80 ไหม?" },
      },
      {
        kind: "choice",
        prompt: { en: "A 12-year-old buys a ticket. What is printed?", th: "เด็กอายุ 12 ปีซื้อตั๋ว พิมพ์อะไรออกมา?" },
        ...same('age = 12\nif age > 12:\n    print("Teen ticket")\nelse:\n    print("Kid ticket")'),
        options: ["Kid ticket", "Teen ticket", "Teen ticket Kid ticket", "12"],
        answer: 0,
        explain: { en: "12 > 12 is False (12 is not bigger than itself), so the else path runs.", th: "12 > 12 เป็นเท็จ (12 ไม่ได้มากกว่าตัวเอง) จึงทำทาง else" },
      },
      {
        kind: "order",
        prompt: { en: "Put the printed lines in order.", th: "เรียงบรรทัดที่พิมพ์ออกมาตามลำดับ" },
        ...same('money = 20\nprint("Start")\nif money >= 25:\n    print("Buy mango")\nelse:\n    print("Buy banana")\nprint("Go home")'),
        items: ["Start", "Buy banana", "Go home"],
        explain: {
          en: "Start prints first. 20 >= 25 is False, so Buy banana. Go home is not indented, so it always runs last.",
          th: "Start พิมพ์ก่อน 20 >= 25 เป็นเท็จ จึงได้ Buy banana ส่วน Go home ไม่ได้ย่อหน้า จึงทำงานตอนท้ายเสมอ",
        },
      },
      {
        kind: "input",
        prompt: { en: "What number is printed?", th: "พิมพ์ตัวเลขอะไรออกมา?" },
        ...same("x = 5\ny = 9\nif x > y:\n    print(x)\nelse:\n    print(y)"),
        answer: "9",
        explain: { en: "5 > 9 is False, so it prints y, which is 9. This code always prints the bigger number.", th: "5 > 9 เป็นเท็จ จึงพิมพ์ y คือ 9 โค้ดนี้พิมพ์ตัวที่มากกว่าเสมอ" },
      },
      {
        kind: "choice",
        prompt: { en: "== checks if two things are the same. What is printed?", th: "== ตรวจว่าสองอย่างเหมือนกันไหม พิมพ์อะไรออกมา?" },
        ...same('day = "Sunday"\nif day == "Saturday":\n    print("Market")\nelse:\n    print("Home")'),
        options: ["Home", "Market", "Sunday", "Saturday"],
        answer: 0,
        explain: { en: "\"Sunday\" is not the same as \"Saturday\", so the condition is False. Home.", th: "\"Sunday\" ไม่เหมือนกับ \"Saturday\" เงื่อนไขจึงเป็นเท็จ ได้ Home" },
      },
    ],
    intro: {
      en: "The trail splits in two! An if decides which way the code goes.",
      th: "เส้นทางแยกเป็นสองทาง! if เป็นตัวตัดสินว่าโค้ดจะไปทางไหน",
    },
    win: { en: "You always picked the right path!", th: "เลือกทางถูกทุกครั้ง!" },
    lesson: {
      en: "Check the condition: True runs the if lines, False runs the else lines. Never both.",
      th: "ตรวจเงื่อนไข: จริงทำบรรทัดใต้ if เท็จทำบรรทัดใต้ else ไม่มีทางทำทั้งสองทาง",
    },
  },
  {
    id: "g6-trace-04-for",
    title: { en: "Loop Lane", th: "ซอยวนซ้ำ" },
    difficulty: 4,
    learn: {
      title: { en: "for i in range( ) repeats", th: "for i in range( ) ทำซ้ำ" },
      points: [
        { en: "for i in range(4): runs the indented lines 4 times, like a 'repeat 4' block.", th: "for i in range(4): ทำบรรทัดที่ย่อหน้า 4 ครั้ง เหมือนบล็อก 'ทำซ้ำ 4 ครั้ง'" },
        { en: "i counts the turns: 0, 1, 2, 3. It starts at 0 and stops before 4.", th: "i นับรอบ: 0, 1, 2, 3 เริ่มที่ 0 และหยุดก่อนถึง 4" },
        { en: "range(1, 4) gives 1, 2, 3. The second number is never reached.", th: "range(1, 4) ได้ 1, 2, 3 ตัวเลขตัวที่สองไม่เคยถูกนับ" },
        { en: "Lines that are not indented run once, after the loop is finished.", th: "บรรทัดที่ไม่ย่อหน้าทำครั้งเดียว หลังลูปจบแล้ว" },
      ],
      example: 'for i in range(3):\n    print("Wai")\n# prints Wai three times',
    },
    rounds: [
      {
        kind: "input",
        prompt: { en: "How many lines are printed in total?", th: "พิมพ์ออกมาทั้งหมดกี่บรรทัด?" },
        ...traced('for i in range(3):\n    print("Go")\nprint("Stop")', "print(len(out))"),
        answer: "4",
        explain: { en: "Go prints 3 times inside the loop. Stop is not indented, so it prints once after. 3 + 1 = 4.", th: "Go พิมพ์ 3 ครั้งในลูป Stop ไม่ย่อหน้า จึงพิมพ์ครั้งเดียวหลังลูป 3 + 1 = 4" },
      },
      {
        kind: "choice",
        prompt: { en: "What is printed at the end?", th: "ตอนจบพิมพ์อะไรออกมา?" },
        ...same("total = 0\nfor i in range(1, 5):\n    total = total + i\nprint(total)"),
        options: ["10", "15", "6", "4"],
        answer: 0,
        explain: {
          en: "range(1, 5) gives 1, 2, 3, 4 (not 5). 1 + 2 + 3 + 4 = 10.",
          th: "range(1, 5) ได้ 1, 2, 3, 4 (ไม่มี 5) 1 + 2 + 3 + 4 = 10",
        },
        hint: { en: "Write the values of i first. Does it reach 5?", th: "เขียนค่าของ i ออกมาก่อน ถึง 5 ไหม?" },
      },
      {
        kind: "order",
        prompt: { en: "Put the printed lines in order.", th: "เรียงบรรทัดที่พิมพ์ออกมาตามลำดับ" },
        ...same('for i in range(1, 3):\n    print("Row", i)\n    print(i * 100)'),
        items: ["Row 1", "100", "Row 2", "200"],
        explain: {
          en: "Each turn runs both lines in order. Turn i = 1 prints Row 1 and 100, then turn i = 2 prints Row 2 and 200.",
          th: "แต่ละรอบทำทั้งสองบรรทัดตามลำดับ รอบ i = 1 พิมพ์ Row 1 และ 100 แล้วรอบ i = 2 พิมพ์ Row 2 และ 200",
        },
      },
      {
        kind: "choice",
        prompt: { en: "What is printed?", th: "พิมพ์อะไรออกมา?" },
        ...same('stars = ""\nfor i in range(4):\n    stars = stars + "*"\nprint(stars)'),
        options: ["****", "***", "*", "*****"],
        answer: 0,
        explain: { en: "Each of the 4 turns glues one more * onto stars. 4 stars.", th: "ทั้ง 4 รอบต่อ * เพิ่มทีละดวง ได้ 4 ดวง" },
      },
      {
        kind: "input",
        prompt: { en: "n doubles every turn. What is printed?", th: "n เพิ่มเป็นสองเท่าทุกรอบ พิมพ์อะไรออกมา?" },
        ...same("n = 1\nfor i in range(5):\n    n = n * 2\nprint(n)"),
        answer: "32",
        explain: { en: "1 → 2 → 4 → 8 → 16 → 32. Five doublings.", th: "1 → 2 → 4 → 8 → 16 → 32 เพิ่มสองเท่า 5 ครั้ง" },
      },
      {
        kind: "input",
        prompt: { en: "What is the LAST line printed?", th: "บรรทัดสุดท้ายที่พิมพ์ออกมาคืออะไร?" },
        ...traced("for i in range(6):\n    print(i)", "print(out[-1])"),
        answer: "5",
        explain: { en: "range(6) gives 0, 1, 2, 3, 4, 5. It stops before 6, so the last is 5.", th: "range(6) ได้ 0, 1, 2, 3, 4, 5 หยุดก่อน 6 ตัวสุดท้ายจึงเป็น 5" },
        hint: { en: "range starts at 0.", th: "range เริ่มที่ 0" },
      },
    ],
    intro: {
      en: "Loop Lane goes round and round. Count the turns and watch the variables grow.",
      th: "ซอยวนซ้ำวนไปเรื่อย ๆ นับจำนวนรอบ แล้วดูตัวแปรค่อย ๆ เพิ่มขึ้น",
    },
    win: { en: "You traced every turn of the loop!", th: "ไล่ลูปได้ครบทุกรอบ!" },
    lesson: {
      en: "range(n) gives 0 to n − 1. Indented lines repeat; lines after the loop run once.",
      th: "range(n) ได้ 0 ถึง n − 1 บรรทัดที่ย่อหน้าทำซ้ำ บรรทัดหลังลูปทำครั้งเดียว",
    },
  },
  {
    id: "g6-trace-05-boss",
    title: { en: "Trail Boss: Loop + If", th: "บอสเส้นทาง: ลูป + if" },
    difficulty: 5,
    boss: true,
    learn: {
      title: { en: "An if inside a loop decides every turn", th: "if ในลูปตัดสินใจทุกรอบ" },
      points: [
        { en: "The loop repeats. On every turn, the if checks again with the new value of i.", th: "ลูปทำซ้ำ ทุกรอบ if จะตรวจใหม่ด้วยค่า i ใหม่" },
        { en: "Make a trace table: one row per turn, with i, the condition, and what is printed.", th: "ทำตารางไล่โค้ด: หนึ่งแถวต่อหนึ่งรอบ มี i, เงื่อนไข และสิ่งที่พิมพ์" },
        { en: "Watch the indents: is a line inside the if, inside the loop, or after the loop?", th: "ดูการย่อหน้า: บรรทัดนั้นอยู่ใน if, อยู่ในลูป หรืออยู่หลังลูป?" },
      ],
      example: 'for i in range(3):\n    if i == 1:\n        print("middle")\n# i=0 no, i=1 yes, i=2 no → prints middle once',
    },
    rounds: [
      {
        kind: "order",
        prompt: { en: "Put the printed lines in order.", th: "เรียงบรรทัดที่พิมพ์ออกมาตามลำดับ" },
        ...same('for i in range(1, 5):\n    if i == 3:\n        print("Three!")\n    else:\n        print(i)'),
        items: ["1", "2", "Three!", "4"],
        explain: { en: "i is 1, 2, 3, 4. Only when i is 3 does the if path run.", th: "i เป็น 1, 2, 3, 4 มีแค่ตอน i เป็น 3 ที่ทำทาง if" },
      },
      {
        kind: "choice",
        prompt: { en: "How many times is \"big\" printed?", th: "พิมพ์ \"big\" ออกมากี่ครั้ง?" },
        ...traced('for i in range(5):\n    if i > 2:\n        print("big")\n    else:\n        print("small")', 'print(out.count("big"))'),
        options: ["2", "3", "5", "1"],
        answer: 0,
        explain: { en: "i is 0, 1, 2, 3, 4. Only 3 and 4 are bigger than 2. So big prints 2 times.", th: "i เป็น 0, 1, 2, 3, 4 มีแค่ 3 กับ 4 ที่มากกว่า 2 จึงพิมพ์ big 2 ครั้ง" },
      },
      {
        kind: "input",
        prompt: { en: "What is printed?", th: "พิมพ์อะไรออกมา?" },
        ...same("count = 0\nfor n in range(1, 11):\n    if n > 6:\n        count = count + 1\nprint(count)"),
        answer: "4",
        explain: { en: "n goes 1 to 10. The numbers bigger than 6 are 7, 8, 9, 10: four of them.", th: "n ไปตั้งแต่ 1 ถึง 10 ตัวที่มากกว่า 6 คือ 7, 8, 9, 10 มีสี่ตัว" },
      },
      {
        kind: "choice",
        prompt: { en: "Only some numbers are added. What is printed?", th: "บวกแค่บางตัว พิมพ์อะไรออกมา?" },
        ...same("total = 0\nfor i in range(1, 6):\n    if i >= 3:\n        total = total + i\nprint(total)"),
        options: ["12", "15", "7", "9"],
        answer: 0,
        explain: { en: "i is 1 to 5. Only 3, 4 and 5 pass i >= 3. 3 + 4 + 5 = 12.", th: "i เป็น 1 ถึง 5 มีแค่ 3, 4, 5 ที่ผ่าน i >= 3 3 + 4 + 5 = 12" },
      },
      {
        kind: "choice",
        prompt: { en: "The light flips each turn. What is printed?", th: "ไฟสลับสีทุกรอบ พิมพ์อะไรออกมา?" },
        ...same('light = "red"\nfor i in range(3):\n    if light == "red":\n        light = "green"\n    else:\n        light = "red"\nprint(light)'),
        options: ["green", "red", "red green red", "yellow"],
        answer: 0,
        explain: {
          en: "Turn 1: red → green. Turn 2: green → red. Turn 3: red → green. print is after the loop, so it prints once: green.",
          th: "รอบ 1: แดง → เขียว รอบ 2: เขียว → แดง รอบ 3: แดง → เขียว print อยู่หลังลูป จึงพิมพ์ครั้งเดียว: green",
        },
        hint: { en: "Make a table: turn, light before, light after.", th: "ทำตาราง: รอบ, สีก่อน, สีหลัง" },
      },
      {
        kind: "input",
        prompt: { en: "Watch the indents! How many lines are printed in total?", th: "ดูการย่อหน้าให้ดี! พิมพ์ออกมาทั้งหมดกี่บรรทัด?" },
        ...traced('for i in range(6):\n    if i < 2:\n        print("warm-up")\n    print("run")', "print(len(out))"),
        answer: "8",
        explain: {
          en: "warm-up is inside the if: only i = 0 and 1, so 2 lines. run is inside the loop but not the if: all 6 turns. 2 + 6 = 8.",
          th: "warm-up อยู่ใน if: เฉพาะ i = 0 และ 1 จึงได้ 2 บรรทัด ส่วน run อยู่ในลูปแต่ไม่อยู่ใน if: ทั้ง 6 รอบ 2 + 6 = 8",
        },
      },
    ],
    intro: {
      en: "The Trail Boss mixes loops and ifs. Make a trace table and you cannot get lost!",
      th: "บอสเส้นทางผสมลูปกับ if เข้าด้วยกัน ทำตารางไล่โค้ดไว้แล้วจะไม่หลงทาง!",
    },
    win: { en: "Boss beaten! You can trace real code, line by line.", th: "ชนะบอสแล้ว! ไล่โค้ดจริงทีละบรรทัดได้แล้ว" },
    lesson: {
      en: "In a loop, the if is checked again on every turn. The indents tell you what repeats and what is chosen.",
      th: "ในลูป if ถูกตรวจใหม่ทุกรอบ การย่อหน้าบอกว่าอะไรทำซ้ำ และอะไรถูกเลือก",
    },
  },
];
