// Grade 10 · Island 3 · Robust Range: validation checks (type, range, presence, length,
// format), try/except for defensive input, classifying test data as normal / boundary /
// erroneous, and a boss login with limited attempts (สสวท. ม.4 การออกแบบและทดสอบโปรแกรม;
// GCSE AQA 8525 / OCR J277 robust and secure programming, testing).
import type { CodeLevelData, CodeRequirement } from "../../codeLevels";

const USE_TRY: CodeRequirement = { key: "Try", label: { en: "uses try / except", th: "ใช้ try / except" } };
const USE_WHILE: CodeRequirement = { key: "While", label: { en: "uses a while loop", th: "ใช้ลูป while" } };

const MARK =
  "def is_valid_mark(mark):\n    if not isinstance(mark, int):\n        return False\n    return 0 <= mark <= 100";

const CODE_CHECK =
  'def check_code(code):\n    if code.strip() == "":\n        return "presence"\n    if len(code) != 5:\n        return "length"\n    if not (code[:2].isalpha() and code[:2].isupper() and code[2:].isdigit()):\n        return "format"\n    return "valid"';

const TICKETS =
  'while True:\n    text = input("Tickets (1-10): ")\n    try:\n        n = int(text)\n    except ValueError:\n        print("Please enter a whole number.")\n        continue\n    if 1 <= n <= 10:\n        break\n    print("Please enter 1 to 10.")\nprint(f"Booked {n} tickets.")';

const CLASSIFY =
  'def classify(value, low, high):\n    if type(value) != int:\n        return "erroneous"\n    if low < value < high:\n        return "normal"\n    if low - 1 <= value <= high + 1:\n        return "boundary"\n    return "erroneous"';

const LOGIN =
  'attempts = 0\nwhile attempts < 3:\n    user = input("Username: ").strip()\n    password = input("Password: ")\n    if user == "" or password == "":\n        print("Both fields are required.")\n    elif USERS.get(user) == password:\n        print(f"Welcome, {user}!")\n        break\n    else:\n        attempts += 1\n        print(f"Access denied. {3 - attempts} tries left.")\nif attempts == 3:\n    print("Account locked.")';

export const ROBUST_RANGE: CodeLevelData[] = [
  {
    id: "g10-robust-01-range",
    title: { en: "Mark Checker", th: "ตัวตรวจคะแนน" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "Validation: type and range checks", th: "การตรวจสอบความถูกต้อง: ตรวจชนิดและตรวจช่วง" },
      points: [
        { en: "Validation checks that data is sensible BEFORE the program uses it.", th: "การตรวจสอบความถูกต้อง (validation) เช็กว่าข้อมูลสมเหตุสมผลก่อนที่โปรแกรมจะนำไปใช้" },
        { en: "A type check: isinstance(x, int) is True only for whole numbers.", th: "การตรวจชนิดข้อมูล (type check): isinstance(x, int) เป็น True เฉพาะจำนวนเต็ม" },
        { en: "A range check: 0 <= x <= 100 includes both ends.", th: "การตรวจช่วง (range check): 0 <= x <= 100 รวมค่าปลายทั้งสองด้าน" },
        { en: "Check the type first. Comparing text with a number crashes.", th: "ตรวจชนิดก่อน เพราะการเทียบข้อความกับตัวเลขจะทำให้โปรแกรมพัง" },
      ],
      example: 'def is_valid_floor(f):\n    if not isinstance(f, int):\n        return False\n    return 1 <= f <= 12',
    },
    task: {
      en: "A test mark must be a whole number from 0 to 100. Write is_valid_mark(mark) that returns True or False.\nis_valid_mark(100) is True. is_valid_mark(101) is False. is_valid_mark(\"50\") is False.",
      th: "คะแนนสอบต้องเป็นจำนวนเต็มตั้งแต่ 0 ถึง 100 เขียน is_valid_mark(mark) ที่คืน True หรือ False\nis_valid_mark(100) ได้ True, is_valid_mark(101) ได้ False, is_valid_mark(\"50\") ได้ False",
    },
    starter: "def is_valid_mark(mark):\n    # type check, then range check\n    return True\n",
    tests: [
      { kind: "call", call: "is_valid_mark(75)", expect: "True" },
      { kind: "call", call: "is_valid_mark(101)", expect: "False" },
      { kind: "call", call: 'is_valid_mark("50")', expect: "False" },
      { kind: "call", call: "is_valid_mark(0)", expect: "True", hidden: true },
      { kind: "call", call: "is_valid_mark(100)", expect: "True", hidden: true },
      { kind: "call", call: "is_valid_mark(-1)", expect: "False", hidden: true },
      { kind: "call", call: "is_valid_mark(7.5)", expect: "False", hidden: true },
      { kind: "call", call: "is_valid_mark(None)", expect: "False", hidden: true },
    ],
    optimalLines: 4,
    reference: MARK + "\n",
    wrongs: [
      "def is_valid_mark(mark):\n    if not isinstance(mark, int):\n        return False\n    return 0 < mark < 100\n",
      "def is_valid_mark(mark):\n    return 0 <= mark <= 100\n",
      "def is_valid_mark(mark):\n    if isinstance(mark, str):\n        return False\n    return 0 <= mark <= 100\n",
    ],
    intro: {
      en: "Welcome to Robust Range! Robust programs never trust their input. First job: check test marks.",
      th: "ยินดีต้อนรับสู่เทือกเขาโปรแกรมทนทาน! โปรแกรมที่ทนทานไม่เชื่อข้อมูลเข้าง่ายๆ งานแรก: ตรวจคะแนนสอบ",
    },
    win: { en: "Only real marks get through!", th: "เฉพาะคะแนนที่ถูกต้องเท่านั้นที่ผ่านได้!" },
    lesson: {
      en: "A type check comes first, then a range check. Remember that 0 and 100 are both valid.",
      th: "ตรวจชนิดก่อน แล้วตรวจช่วง และจำไว้ว่า 0 กับ 100 ใช้ได้ทั้งคู่",
    },
    hints: [
      { en: "If not isinstance(mark, int), return False straight away.", th: "ถ้า not isinstance(mark, int) ให้คืน False ทันที" },
      { en: "Then return 0 <= mark <= 100. Use <=, not <, so the ends count.", th: "จากนั้นคืน 0 <= mark <= 100 ใช้ <= ไม่ใช่ < เพื่อให้ค่าปลายนับด้วย" },
      { en: MARK, th: MARK },
    ],
  },
  {
    id: "g10-robust-02-code-checks",
    title: { en: "Team Code Gate", th: "ประตูรหัสทีม" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Presence, length and format checks", th: "ตรวจการมีอยู่ ความยาว และรูปแบบ" },
      points: [
        { en: "Presence check: something was typed. \"   \" (only spaces) counts as nothing, so use .strip().", th: "ตรวจการมีอยู่ (presence check): ต้องมีการพิมพ์ข้อมูล ถ้ามีแต่ช่องว่างถือว่าไม่มี จึงใช้ .strip()" },
        { en: "Length check: len(code) is exactly the size you need.", th: "ตรวจความยาว (length check): len(code) ต้องเท่ากับขนาดที่ต้องการพอดี" },
        { en: "Format check: each part has the right kind of character. .isalpha(), .isupper(), .isdigit() help.", th: "ตรวจรูปแบบ (format check): แต่ละส่วนต้องเป็นอักขระชนิดที่ถูกต้อง ใช้ .isalpha(), .isupper(), .isdigit() ช่วย" },
        { en: "Order matters: presence, then length, then format. Report the first problem.", th: "ลำดับสำคัญ: ตรวจการมีอยู่ แล้วความยาว แล้วรูปแบบ และรายงานปัญหาแรกที่เจอ" },
      ],
      example: 'room = "B12"\nprint(room[:1].isalpha(), room[1:].isdigit())  # True True',
    },
    task: {
      en: "Sports Day team codes look like TH042: 2 capital letters, then 3 digits. Write check_code(code). Return the FIRST check that fails: \"presence\", \"length\" or \"format\". If all pass, return \"valid\".\ncheck_code(\"TH042\") is \"valid\". check_code(\"TH42\") is \"length\".",
      th: "รหัสทีมกีฬาสีมีหน้าตาแบบ TH042: ตัวพิมพ์ใหญ่ 2 ตัว ตามด้วยตัวเลข 3 ตัว เขียน check_code(code) คืนชื่อการตรวจข้อแรกที่ไม่ผ่าน: \"presence\", \"length\" หรือ \"format\" ถ้าผ่านทั้งหมดให้คืน \"valid\"\ncheck_code(\"TH042\") ได้ \"valid\" และ check_code(\"TH42\") ได้ \"length\"",
    },
    starter: 'def check_code(code):\n    # presence, then length, then format\n    return "valid"\n',
    tests: [
      { kind: "call", call: 'check_code("TH042")', expect: '"valid"' },
      { kind: "call", call: 'check_code("TH42")', expect: '"length"' },
      { kind: "call", call: 'check_code("")', expect: '"presence"' },
      { kind: "call", call: 'check_code("T4042")', expect: '"format"' },
      { kind: "call", call: 'check_code("   ")', expect: '"presence"', hidden: true },
      { kind: "call", call: 'check_code("th042")', expect: '"format"', hidden: true },
      { kind: "call", call: 'check_code("TH04X")', expect: '"format"', hidden: true },
      { kind: "call", call: 'check_code("TH0420")', expect: '"length"', hidden: true },
      { kind: "call", call: 'check_code("CM999")', expect: '"valid"', hidden: true },
    ],
    optimalLines: 8,
    reference: CODE_CHECK + "\n",
    wrongs: [
      'def check_code(code):\n    if code == "":\n        return "presence"\n    if len(code) != 5:\n        return "length"\n    if not (code[:2].isalpha() and code[:2].isupper() and code[2:].isdigit()):\n        return "format"\n    return "valid"\n',
      'def check_code(code):\n    if code.strip() == "":\n        return "presence"\n    if len(code) != 5:\n        return "length"\n    if not (code[:2].isalpha() and code[2:].isdigit()):\n        return "format"\n    return "valid"\n',
      'def check_code(code):\n    if len(code) != 5:\n        return "length"\n    if code.strip() == "":\n        return "presence"\n    if not (code[:2].isalpha() and code[:2].isupper() and code[2:].isdigit()):\n        return "format"\n    return "valid"\n',
    ],
    intro: {
      en: "Sports Day sign-up is open! Teams type their code, and typos must be caught before they reach the scoreboard.",
      th: "เปิดรับสมัครกีฬาสีแล้ว! ทีมต่างๆ พิมพ์รหัสทีม ต้องจับคำพิมพ์ผิดให้ได้ก่อนเข้าสู่กระดานคะแนน",
    },
    win: { en: "Bad codes are stopped at the gate!", th: "รหัสที่ผิดถูกหยุดไว้ที่ประตูแล้ว!" },
    lesson: {
      en: "Presence, length and format checks each catch a different mistake. Run them in order and report the first one.",
      th: "การตรวจการมีอยู่ ความยาว และรูปแบบ แต่ละอย่างจับข้อผิดพลาดต่างกัน ตรวจตามลำดับแล้วรายงานข้อแรกที่เจอ",
    },
    hints: [
      { en: "Presence first: if code.strip() == \"\", return \"presence\".", th: "ตรวจการมีอยู่ก่อน: ถ้า code.strip() == \"\" ให้คืน \"presence\"" },
      { en: "Format: code[:2] must be alphabetic AND upper case, and code[2:] must be all digits.", th: "รูปแบบ: code[:2] ต้องเป็นตัวอักษรและเป็นตัวพิมพ์ใหญ่ และ code[2:] ต้องเป็นตัวเลขทั้งหมด" },
      { en: CODE_CHECK, th: CODE_CHECK },
    ],
  },
  {
    id: "g10-robust-03-try-except",
    title: { en: "Ticket Booth", th: "ซุ้มขายตั๋ว" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Defensive input with try / except", th: "รับข้อมูลแบบป้องกันด้วย try / except" },
      points: [
        { en: "int(\"two\") raises a ValueError. Without care, the program crashes.", th: "int(\"two\") ทำให้เกิด ValueError ถ้าไม่ระวังโปรแกรมจะพัง" },
        { en: "Put the risky line in try:. If it fails, the except ValueError: block runs instead.", th: "ใส่บรรทัดที่เสี่ยงไว้ใน try: ถ้าล้มเหลว บล็อก except ValueError: จะทำงานแทน" },
        { en: "Loop until the input is good: while True, then break when it passes every check.", th: "วนถามจนกว่าข้อมูลจะถูกต้อง: while True แล้ว break เมื่อผ่านการตรวจทุกข้อ" },
        { en: "continue jumps straight back to the top of the loop.", th: "continue กระโดดกลับไปต้นลูปทันที" },
      ],
      example: 'try:\n    age = int("ten")\nexcept ValueError:\n    print("Not a number")',
    },
    task: {
      en: "Each visitor may book 1 to 10 tickets for the school fair. Keep asking with input() until the answer is a whole number from 1 to 10.\nNot a whole number: print \"Please enter a whole number.\"\nOutside 1 to 10: print \"Please enter 1 to 10.\"\nThen print \"Booked 3 tickets.\" (with the real number).",
      th: "ผู้มาเที่ยวงานโรงเรียนจองตั๋วได้คนละ 1 ถึง 10 ใบ ให้ถามด้วย input() ซ้ำจนกว่าคำตอบจะเป็นจำนวนเต็มตั้งแต่ 1 ถึง 10\nถ้าไม่ใช่จำนวนเต็ม: พิมพ์ \"Please enter a whole number.\"\nถ้าอยู่นอก 1 ถึง 10: พิมพ์ \"Please enter 1 to 10.\"\nจากนั้นพิมพ์ \"Booked 3 tickets.\" (ใช้จำนวนจริง)",
    },
    starter: 'text = input("Tickets (1-10): ")\nn = int(text)\nprint(f"Booked {n} tickets.")\n',
    sampleInput: "two\n12\n3",
    tests: [
      { kind: "io", stdin: "3", stdout: "Booked 3 tickets." },
      { kind: "io", stdin: "two\n12\n3", stdout: "Please enter a whole number.\nPlease enter 1 to 10.\nBooked 3 tickets." },
      { kind: "io", stdin: "10", stdout: "Booked 10 tickets.", hidden: true },
      { kind: "io", stdin: "0\n1", stdout: "Please enter 1 to 10.\nBooked 1 tickets.", hidden: true },
      { kind: "io", stdin: "11\n\n2.5\n-4\n7", stdout: "Please enter 1 to 10.\nPlease enter a whole number.\nPlease enter a whole number.\nPlease enter 1 to 10.\nBooked 7 tickets.", hidden: true },
    ],
    mustUse: [USE_TRY, USE_WHILE],
    optimalLines: 11,
    reference: TICKETS + "\n",
    wrongs: [
      'while True:\n    n = int(input("Tickets (1-10): "))\n    if 1 <= n <= 10:\n        break\n    print("Please enter 1 to 10.")\nprint(f"Booked {n} tickets.")\n',
      'while True:\n    text = input("Tickets (1-10): ")\n    try:\n        n = int(text)\n    except ValueError:\n        print("Please enter a whole number.")\n        continue\n    if 1 < n < 10:\n        break\n    print("Please enter 1 to 10.")\nprint(f"Booked {n} tickets.")\n',
      'text = input("Tickets (1-10): ")\ntry:\n    n = int(text)\n    while n < 1 or n > 10:\n        print("Please enter 1 to 10.")\n        n = int(input("Tickets (1-10): "))\nexcept ValueError:\n    print("Please enter a whole number.")\n    n = int(input("Tickets (1-10): "))\nprint(f"Booked {n} tickets.")\n',
    ],
    intro: {
      en: "The school fair ticket booth is open! Visitors type all sorts of things. Your program must never crash.",
      th: "ซุ้มขายตั๋วงานโรงเรียนเปิดแล้ว! ผู้มาเที่ยวพิมพ์อะไรมาก็ได้ โปรแกรมของเราต้องไม่พังเด็ดขาด",
    },
    win: { en: "No crash, whatever they type!", th: "ไม่พังเลย ไม่ว่าจะพิมพ์อะไรมา!" },
    lesson: {
      en: "Defensive programming expects bad input. try / except catches the crash, and a loop asks again.",
      th: "การเขียนโปรแกรมเชิงป้องกันคาดไว้ก่อนว่าข้อมูลอาจผิด try / except จับข้อผิดพลาด และลูปถามใหม่",
    },
    hints: [
      { en: "Use while True. Inside, put n = int(text) in a try block.", th: "ใช้ while True ข้างในใส่ n = int(text) ไว้ในบล็อก try" },
      { en: "In except ValueError: print the message and continue. After it, break if 1 <= n <= 10, else print the range message.", th: "ใน except ValueError: พิมพ์ข้อความแล้ว continue ต่อจากนั้น break ถ้า 1 <= n <= 10 ไม่งั้นพิมพ์ข้อความเรื่องช่วง" },
      { en: TICKETS, th: TICKETS },
    ],
  },
  {
    id: "g10-robust-04-test-data",
    title: { en: "Test Data Sorter", th: "คัดแยกข้อมูลทดสอบ" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Normal, boundary and erroneous test data", th: "ข้อมูลทดสอบแบบปกติ ขอบเขต และผิดพลาด" },
      points: [
        { en: "Normal data: sensible values well inside the range. They should be accepted.", th: "ข้อมูลปกติ (normal): ค่าที่สมเหตุสมผลอยู่ภายในช่วง ควรได้รับการยอมรับ" },
        { en: "Boundary data: values at the edge. Test the edge itself and one step outside it.", th: "ข้อมูลขอบเขต (boundary): ค่าที่อยู่ตรงขอบ ทดสอบทั้งค่าที่ขอบพอดีและค่าที่เลยขอบไปหนึ่งขั้น" },
        { en: "Erroneous data: the wrong type, or far outside the range. It should be rejected.", th: "ข้อมูลผิดพลาด (erroneous): ชนิดผิด หรืออยู่นอกช่วงไปมาก ควรถูกปฏิเสธ" },
        { en: "Good testers pick some of each, then check what the program does.", th: "ผู้ทดสอบที่ดีเลือกข้อมูลทุกแบบ แล้วตรวจว่าโปรแกรมทำอะไร" },
      ],
      example: "Range 1 to 12 (a month):\n  normal    6\n  boundary  0, 1, 12, 13\n  erroneous 40, \"May\"",
    },
    task: {
      en: "Write classify(value, low, high) for a valid range of whole numbers from low to high.\nReturn \"normal\" if value is strictly inside, \"boundary\" if it is low or high or one step outside (low - 1 or high + 1), else \"erroneous\". Anything that is not an int is \"erroneous\".\nclassify(50, 0, 100) is \"normal\". classify(101, 0, 100) is \"boundary\".",
      th: "เขียน classify(value, low, high) สำหรับช่วงจำนวนเต็มที่ถูกต้องตั้งแต่ low ถึง high\nคืน \"normal\" ถ้าค่าอยู่ภายในช่วงจริงๆ (ไม่ใช่ขอบ) คืน \"boundary\" ถ้าเท่ากับ low หรือ high หรือเลยออกไปหนึ่งขั้น (low - 1 หรือ high + 1) นอกนั้นคืน \"erroneous\" และอะไรที่ไม่ใช่ int ให้เป็น \"erroneous\"\nclassify(50, 0, 100) ได้ \"normal\" และ classify(101, 0, 100) ได้ \"boundary\"",
    },
    starter: 'def classify(value, low, high):\n    # type first, then normal, boundary, erroneous\n    return "normal"\n',
    tests: [
      { kind: "call", call: "classify(50, 0, 100)", expect: '"normal"' },
      { kind: "call", call: "classify(101, 0, 100)", expect: '"boundary"' },
      { kind: "call", call: "classify(250, 0, 100)", expect: '"erroneous"' },
      { kind: "call", call: 'classify("ten", 0, 100)', expect: '"erroneous"' },
      { kind: "call", call: "classify(0, 0, 100)", expect: '"boundary"', hidden: true },
      { kind: "call", call: "classify(-1, 0, 100)", expect: '"boundary"', hidden: true },
      { kind: "call", call: "classify(-2, 0, 100)", expect: '"erroneous"', hidden: true },
      { kind: "call", call: "classify(12, 1, 12)", expect: '"boundary"', hidden: true },
      { kind: "call", call: "classify(2, 1, 12)", expect: '"normal"', hidden: true },
      { kind: "call", call: "classify(6.5, 1, 12)", expect: '"erroneous"', hidden: true },
      {
        kind: "assert",
        label: { en: "Builds a full test plan for 1 to 12", th: "สร้างแผนทดสอบครบสำหรับช่วง 1 ถึง 12" },
        code: 'plan = {v: classify(v, 1, 12) for v in [6, 0, 1, 12, 13, 40, -9, "May", None]}\nwant = {6: "normal", 0: "boundary", 1: "boundary", 12: "boundary", 13: "boundary", 40: "erroneous", -9: "erroneous", "May": "erroneous", None: "erroneous"}\nassert plan == want, f"got {plan}"',
        hidden: true,
      },
    ],
    optimalLines: 8,
    reference: CLASSIFY + "\n",
    wrongs: [
      'def classify(value, low, high):\n    if type(value) != int:\n        return "erroneous"\n    if low <= value <= high:\n        return "normal"\n    if low - 1 <= value <= high + 1:\n        return "boundary"\n    return "erroneous"\n',
      'def classify(value, low, high):\n    if type(value) != int:\n        return "erroneous"\n    if low < value < high:\n        return "normal"\n    if value == low or value == high:\n        return "boundary"\n    return "erroneous"\n',
      'def classify(value, low, high):\n    if low < value < high:\n        return "normal"\n    if low - 1 <= value <= high + 1:\n        return "boundary"\n    return "erroneous"\n',
    ],
    intro: {
      en: "Before a program ships, testers plan their test data. Help them sort values into normal, boundary and erroneous.",
      th: "ก่อนปล่อยโปรแกรม ผู้ทดสอบต้องวางแผนข้อมูลทดสอบ ช่วยพวกเขาแยกค่าเป็นแบบปกติ ขอบเขต และผิดพลาด",
    },
    win: { en: "A complete test plan! Every edge is covered.", th: "แผนทดสอบครบถ้วน! ครอบคลุมทุกขอบเลย" },
    lesson: {
      en: "Bugs hide at the edges, so boundary tests check the edge and one step past it. Erroneous data checks that bad input is rejected.",
      th: "บั๊กมักซ่อนอยู่ที่ขอบ การทดสอบขอบเขตจึงเช็กทั้งค่าที่ขอบและค่าที่เลยขอบไปหนึ่งขั้น ส่วนข้อมูลผิดพลาดเช็กว่าข้อมูลไม่ดีถูกปฏิเสธ",
    },
    hints: [
      { en: "Check the type first: if type(value) != int, it is erroneous.", th: "ตรวจชนิดก่อน: ถ้า type(value) != int ถือว่าผิดพลาด" },
      { en: "Normal uses low < value < high (no equals). Boundary is low - 1 <= value <= high + 1 for what is left.", th: "แบบปกติใช้ low < value < high (ไม่มีเท่ากับ) ส่วนที่เหลือถ้า low - 1 <= value <= high + 1 เป็นขอบเขต" },
      { en: CLASSIFY, th: CLASSIFY },
    ],
  },
  {
    id: "g10-robust-05-login",
    title: { en: "Robot Club Login", th: "ระบบเข้าชมรมหุ่นยนต์" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Authentication with limited attempts", th: "การยืนยันตัวตนแบบจำกัดจำนวนครั้ง" },
      points: [
        { en: "Authentication checks that a user is who they say they are, e.g. username + password.", th: "การยืนยันตัวตน (authentication) ตรวจว่าผู้ใช้เป็นคนที่อ้างจริง เช่น ชื่อผู้ใช้ + รหัสผ่าน" },
        { en: "Limit the attempts, then lock the account. This stops brute-force guessing.", th: "จำกัดจำนวนครั้งที่ลอง แล้วล็อกบัญชี เพื่อกันการสุ่มเดารหัสแบบ brute force" },
        { en: "Never say WHICH part was wrong. That would help an attacker.", th: "อย่าบอกว่าส่วนไหนผิด เพราะจะช่วยผู้โจมตี" },
        { en: "dict.get(key) gives None for a missing key instead of crashing.", th: "dict.get(key) ให้ค่า None เมื่อไม่มีคีย์นั้น แทนที่จะทำให้โปรแกรมพัง" },
      ],
      example: 'codes = {"A1": "pear"}\nprint(codes.get("Z9"))  # None\nprint(codes.get("A1") == "pear")  # True',
    },
    task: {
      en: "USERS holds the club's TEST accounts, e.g. USERS[\"robo01\"] is \"Gear#42\". Read a username (strip the spaces) then a password with input().\nIf either is empty: print \"Both fields are required.\" (this does NOT use up a try).\nIf they match: print \"Welcome, robo01!\" and stop.\nElse: print \"Access denied. 2 tries left.\" (count down).\nAfter 3 wrong tries, print \"Account locked.\"",
      th: "USERS เก็บบัญชีทดสอบของชมรม เช่น USERS[\"robo01\"] คือ \"Gear#42\" รับชื่อผู้ใช้ (ตัดช่องว่างออก) แล้วรับรหัสผ่านด้วย input()\nถ้าช่องใดว่าง: พิมพ์ \"Both fields are required.\" (ไม่นับเป็นครั้งที่ลอง)\nถ้าตรงกัน: พิมพ์ \"Welcome, robo01!\" แล้วหยุด\nไม่งั้น: พิมพ์ \"Access denied. 2 tries left.\" (นับถอยหลัง)\nผิดครบ 3 ครั้ง ให้พิมพ์ \"Account locked.\"",
    },
    setup: 'USERS = {"robo01": "Gear#42", "robo02": "Bolt99", "coach": "Servo-7"}\n',
    starter: 'user = input("Username: ")\npassword = input("Password: ")\nif USERS[user] == password:\n    print(f"Welcome, {user}!")\n',
    sampleInput: "robo01\ngear#42\nrobo01\nGear#42",
    tests: [
      { kind: "io", stdin: "robo01\nGear#42", stdout: "Welcome, robo01!" },
      { kind: "io", stdin: "robo01\ngear#42\n robo01 \nGear#42", stdout: "Access denied. 2 tries left.\nWelcome, robo01!" },
      { kind: "io", stdin: "a\nb\nc\nd\ne\nf", stdout: "Access denied. 2 tries left.\nAccess denied. 1 tries left.\nAccess denied. 0 tries left.\nAccount locked." },
      { kind: "io", stdin: "\nBolt99\nrobo02\n\nrobo02\nBolt99", stdout: "Both fields are required.\nBoth fields are required.\nWelcome, robo02!", hidden: true },
      { kind: "io", stdin: "ghost\nGear#42\nrobo02\nGear#42\ncoach\nServo-7", stdout: "Access denied. 2 tries left.\nAccess denied. 1 tries left.\nWelcome, coach!", hidden: true },
      { kind: "io", stdin: "coach\nx\n   \nx\ncoach\ny\ncoach\nz\ncoach\nServo-7", stdout: "Access denied. 2 tries left.\nBoth fields are required.\nAccess denied. 1 tries left.\nAccess denied. 0 tries left.\nAccount locked.", hidden: true },
    ],
    mustUse: [USE_WHILE],
    optimalLines: 14,
    reference: LOGIN + "\n",
    wrongs: [
      'attempts = 0\nwhile attempts < 3:\n    user = input("Username: ").strip()\n    password = input("Password: ")\n    if user == "" or password == "":\n        print("Both fields are required.")\n    elif user not in USERS:\n        attempts += 1\n        print("Unknown username.")\n    elif USERS[user] == password:\n        print(f"Welcome, {user}!")\n        break\n    else:\n        attempts += 1\n        print(f"Access denied. {3 - attempts} tries left.")\nif attempts == 3:\n    print("Account locked.")\n',
      'attempts = 0\nwhile attempts < 3:\n    user = input("Username: ").strip()\n    password = input("Password: ")\n    if USERS.get(user) == password:\n        print(f"Welcome, {user}!")\n        break\n    attempts += 1\n    print(f"Access denied. {3 - attempts} tries left.")\nif attempts == 3:\n    print("Account locked.")\n',
      'attempts = 0\nwhile attempts < 3:\n    user = input("Username: ").strip()\n    password = input("Password: ")\n    if user == "" or password == "":\n        print("Both fields are required.")\n    elif USERS[user] == password:\n        print(f"Welcome, {user}!")\n        break\n    else:\n        attempts += 1\n        print(f"Access denied. {3 - attempts} tries left.")\nif attempts == 3:\n    print("Account locked.")\n',
      'attempts = 0\nwhile attempts <= 3:\n    user = input("Username: ").strip()\n    password = input("Password: ")\n    if user == "" or password == "":\n        print("Both fields are required.")\n    elif USERS.get(user) == password:\n        print(f"Welcome, {user}!")\n        break\n    else:\n        attempts += 1\n        print(f"Access denied. {3 - attempts} tries left.")\nif attempts == 3:\n    print("Account locked.")\n',
    ],
    intro: {
      en: "Boss time! The robot club's laptop needs a safe login. Use only the club's test accounts, and keep guessers out.",
      th: "ด่านบอส! โน้ตบุ๊กของชมรมหุ่นยนต์ต้องมีระบบล็อกอินที่ปลอดภัย ใช้เฉพาะบัญชีทดสอบของชมรม และกันคนสุ่มเดาออกไป",
    },
    win: { en: "Secure and friendly! Guessers get locked out, members get in.", th: "ปลอดภัยและใช้ง่าย! คนสุ่มเดาถูกล็อก สมาชิกเข้าได้" },
    lesson: {
      en: "A robust login checks presence, never crashes on unknown users, hides which part was wrong, and locks after a few tries.",
      th: "ระบบล็อกอินที่ทนทานตรวจการมีอยู่ของข้อมูล ไม่พังเมื่อเจอผู้ใช้ที่ไม่รู้จัก ไม่บอกว่าส่วนไหนผิด และล็อกหลังลองผิดไม่กี่ครั้ง",
    },
    hints: [
      { en: "Use attempts = 0 and while attempts < 3. Only add 1 when a filled-in login is wrong.", th: "ใช้ attempts = 0 และ while attempts < 3 บวก 1 เฉพาะเมื่อกรอกครบแต่ล็อกอินผิด" },
      { en: "USERS.get(user) == password is safe for unknown users. After the loop, if attempts == 3, print the lock message.", th: "USERS.get(user) == password ปลอดภัยกับผู้ใช้ที่ไม่รู้จัก หลังจบลูป ถ้า attempts == 3 ให้พิมพ์ข้อความล็อก" },
      { en: LOGIN, th: LOGIN },
    ],
  },
];
