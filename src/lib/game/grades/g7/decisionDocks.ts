// Grade 7 · Island 3 · Decision Docks: if / elif / else, comparisons, and / or / not, nested decisions.
import type { CodeLevelData } from "../../codeLevels";

const IF_REQ = { key: "If", label: { en: "an if statement", th: "คำสั่ง if" } };

export const DECISION_DOCKS: CodeLevelData[] = [
  {
    id: "g7-if-01-hot",
    title: { en: "Too Hot to Play?", th: "ร้อนเกินไปไหม?" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "if / else chooses a path", th: "if / else เลือกทางเดิน" },
      points: [
        { en: "if checks a question that is True or False. Its block runs only when True.", th: "if ตรวจคำถามที่เป็นจริงหรือเท็จ บล็อกของมันทำงานเฉพาะเมื่อเป็นจริง" },
        { en: "else: runs when the question is False.", th: "else: ทำงานเมื่อคำถามเป็นเท็จ" },
        { en: "Comparisons: >  <  >=  <=  ==  !=   (== asks \"equal?\", = stores a value).", th: "การเปรียบเทียบ: >  <  >=  <=  ==  !=   (== ถามว่า \"เท่ากันไหม\" ส่วน = เก็บค่า)" },
        { en: "Put a colon after the question and indent the block with 4 spaces.", th: "ใส่โคลอนหลังคำถาม และย่อหน้าบล็อกด้วยช่องว่าง 4 ช่อง" },
      ],
      example: 'rain = int(input("Rain in mm? "))\nif rain > 10:\n    print("Take an umbrella!")\nelse:\n    print("No umbrella needed.")',
    },
    task: {
      en: "Read the temperature (a whole number). If it is more than 35, print:\nStay in the shade!\nOtherwise print:\nNice day for football!",
      th: "รับอุณหภูมิ (จำนวนเต็ม) ถ้ามากกว่า 35 ให้พิมพ์:\nStay in the shade!\nไม่อย่างนั้นให้พิมพ์:\nNice day for football!",
    },
    starter: '# Read the temperature, then decide\ntemp = int(input("Temperature? "))\nprint("Nice day for football!")\n',
    sampleInput: "38",
    tests: [
      { kind: "io", stdin: "38", stdout: "Stay in the shade!" },
      { kind: "io", stdin: "30", stdout: "Nice day for football!" },
      { kind: "io", stdin: "35", stdout: "Nice day for football!", hidden: true },
      { kind: "io", stdin: "36", stdout: "Stay in the shade!", hidden: true },
    ],
    mustUse: [IF_REQ],
    optimalLines: 5,
    reference:
      'temp = int(input("Temperature? "))\nif temp > 35:\n    print("Stay in the shade!")\nelse:\n    print("Nice day for football!")\n',
    wrongs: [
      'temp = int(input())\nif temp >= 35:\n    print("Stay in the shade!")\nelse:\n    print("Nice day for football!")\n',
      'temp = int(input())\nif temp < 35:\n    print("Stay in the shade!")\nelse:\n    print("Nice day for football!")\n',
      'temp = int(input())\nif temp > 35:\n    print("Stay in the shade!")\nprint("Nice day for football!")\n',
    ],
    intro: {
      en: "The dock team plays football after school, but not in the hot sun. Help them decide!",
      th: "ทีมท่าเรือเล่นฟุตบอลหลังเลิกเรียน แต่ไม่เล่นตอนแดดร้อนจัด ช่วยพวกเขาตัดสินใจหน่อย!",
    },
    win: { en: "Smart choice! Your program decides for you.", th: "ตัดสินใจได้ดี! โปรแกรมช่วยเราตัดสินใจแล้ว" },
    lesson: {
      en: "if runs a block only when the question is True. else handles every other case.",
      th: "if ทำงานเฉพาะเมื่อคำถามเป็นจริง ส่วน else จัดการกรณีที่เหลือทั้งหมด",
    },
    hints: [
      { en: "35 itself is not more than 35. Use >, not >=.", th: "35 ไม่ได้มากกว่า 35 ใช้ > ไม่ใช่ >=" },
      { en: "if temp > 35: then an indented print. Then else: and another indented print.", th: "if temp > 35: แล้ว print ที่ย่อหน้า จากนั้น else: และ print ที่ย่อหน้าอีกอัน" },
      {
        en: 'temp = int(input("Temperature? "))\nif temp > 35:\n    print("Stay in the shade!")\nelse:\n    print("Nice day for football!")',
        th: 'temp = int(input("Temperature? "))\nif temp > 35:\n    print("Stay in the shade!")\nelse:\n    print("Nice day for football!")',
      },
    ],
  },
  {
    id: "g7-if-02-grades",
    title: { en: "Report Card", th: "สมุดพก" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "elif checks one question after another", th: "elif ตรวจคำถามต่อกันทีละข้อ" },
      points: [
        { en: "Python checks if, then each elif, from top to bottom.", th: "ไพทอนตรวจ if แล้วตามด้วย elif แต่ละอัน จากบนลงล่าง" },
        { en: "Only the FIRST true branch runs. The rest are skipped.", th: "ทำงานเฉพาะทางแรกที่เป็นจริง ที่เหลือข้ามไปหมด" },
        { en: "So check the biggest number first: >= 80 before >= 70.", th: "จึงต้องตรวจเลขมากก่อน: >= 80 ก่อน >= 70" },
        { en: "else catches everything left over.", th: "else รับทุกกรณีที่เหลือ" },
      ],
      example: 'goals = int(input())\nif goals >= 3:\n    print("Hat-trick!")\nelif goals >= 1:\n    print("Scored!")\nelse:\n    print("Next time!")',
    },
    task: {
      en: "Read a test score from 0 to 100. Print the grade:\n80 or more: Grade: 4\n70 to 79: Grade: 3\n60 to 69: Grade: 2\n50 to 59: Grade: 1\nbelow 50: Grade: 0",
      th: "รับคะแนนสอบ 0 ถึง 100 แล้วพิมพ์เกรด:\n80 ขึ้นไป: Grade: 4\n70 ถึง 79: Grade: 3\n60 ถึง 69: Grade: 2\n50 ถึง 59: Grade: 1\nต่ำกว่า 50: Grade: 0",
    },
    starter: '# Read the score, then give a grade\nscore = int(input("Score? "))\nif score >= 80:\n    print("Grade: 4")\n',
    sampleInput: "85",
    tests: [
      { kind: "io", stdin: "85", stdout: "Grade: 4" },
      { kind: "io", stdin: "72", stdout: "Grade: 3" },
      { kind: "io", stdin: "60", stdout: "Grade: 2", hidden: true },
      { kind: "io", stdin: "50", stdout: "Grade: 1", hidden: true },
      { kind: "io", stdin: "49", stdout: "Grade: 0", hidden: true },
      { kind: "io", stdin: "79", stdout: "Grade: 3", hidden: true },
      { kind: "io", stdin: "80", stdout: "Grade: 4", hidden: true },
    ],
    mustUse: [IF_REQ],
    optimalLines: 11,
    reference:
      'score = int(input("Score? "))\nif score >= 80:\n    print("Grade: 4")\nelif score >= 70:\n    print("Grade: 3")\nelif score >= 60:\n    print("Grade: 2")\nelif score >= 50:\n    print("Grade: 1")\nelse:\n    print("Grade: 0")\n',
    wrongs: [
      'score = int(input())\nif score > 80:\n    print("Grade: 4")\nelif score > 70:\n    print("Grade: 3")\nelif score > 60:\n    print("Grade: 2")\nelif score > 50:\n    print("Grade: 1")\nelse:\n    print("Grade: 0")\n',
      'score = int(input())\nif score >= 50:\n    print("Grade: 1")\nelif score >= 60:\n    print("Grade: 2")\nelif score >= 70:\n    print("Grade: 3")\nelif score >= 80:\n    print("Grade: 4")\nelse:\n    print("Grade: 0")\n',
      'score = int(input())\nif score >= 80:\n    print("Grade: 4")\nif score >= 70:\n    print("Grade: 3")\nif score >= 60:\n    print("Grade: 2")\nif score >= 50:\n    print("Grade: 1")\nelse:\n    print("Grade: 0")\n',
    ],
    intro: {
      en: "Report cards are due! Turn every score into a grade, the Thai school way.",
      th: "ถึงเวลาออกสมุดพกแล้ว! เปลี่ยนคะแนนทุกคนให้เป็นเกรดแบบโรงเรียนไทย",
    },
    win: { en: "Every score gets the right grade!", th: "ทุกคะแนนได้เกรดที่ถูกต้อง!" },
    lesson: {
      en: "if / elif / else checks from the top, and only the first true branch runs. Order matters!",
      th: "if / elif / else ตรวจจากบนลงล่าง และทำงานเฉพาะทางแรกที่เป็นจริง ลำดับจึงสำคัญ!",
    },
    hints: [
      { en: "A score of 80 should get Grade 4. Is 80 > 80? Use >=.", th: "คะแนน 80 ต้องได้เกรด 4 แต่ 80 > 80 ไหม? ใช้ >=" },
      { en: "Start with if score >= 80, then elif score >= 70, then 60, then 50, then else.", th: "เริ่มด้วย if score >= 80 แล้ว elif score >= 70 ต่อด้วย 60, 50 และ else" },
      {
        en: 'score = int(input("Score? "))\nif score >= 80:\n    print("Grade: 4")\nelif score >= 70:\n    print("Grade: 3")\nelif score >= 60:\n    print("Grade: 2")\nelif score >= 50:\n    print("Grade: 1")\nelse:\n    print("Grade: 0")',
        th: 'score = int(input("Score? "))\nif score >= 80:\n    print("Grade: 4")\nelif score >= 70:\n    print("Grade: 3")\nelif score >= 60:\n    print("Grade: 2")\nelif score >= 50:\n    print("Grade: 1")\nelse:\n    print("Grade: 0")',
      },
    ],
  },
  {
    id: "g7-if-03-tickets",
    title: { en: "Aquarium Tickets", th: "ตั๋วพิพิธภัณฑ์สัตว์น้ำ" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "and, or, not join questions", th: "and, or, not เชื่อมคำถาม" },
      points: [
        { en: "a and b is True only when BOTH are True.", th: "a and b เป็นจริงเมื่อทั้งสองเป็นจริงเท่านั้น" },
        { en: "a or b is True when AT LEAST ONE is True.", th: "a or b เป็นจริงเมื่ออย่างน้อยหนึ่งอันเป็นจริง" },
        { en: "not flips True and False: not (x > 5).", th: "not สลับจริงกับเท็จ: not (x > 5)" },
        { en: "Write each side in full: age >= 6 and age <= 18 (not age >= 6 and <= 18).", th: "เขียนแต่ละข้างให้ครบ: age >= 6 and age <= 18 (ไม่ใช่ age >= 6 and <= 18)" },
      ],
      example: 'day = input("Day? ")\nif day == "Saturday" or day == "Sunday":\n    print("Weekend market!")\nelse:\n    print("School day.")',
    },
    task: {
      en: "Read an age. Print the ticket:\nunder 6 or 60 and over: Free entry\n6 to 18: Student ticket: 20 baht\nanyone else: Adult ticket: 50 baht",
      th: "รับอายุ แล้วพิมพ์ตั๋ว:\nต่ำกว่า 6 หรือ 60 ขึ้นไป: Free entry\n6 ถึง 18: Student ticket: 20 baht\nคนอื่นๆ: Adult ticket: 50 baht",
    },
    starter: '# Read the age, then choose the ticket\nage = int(input("Age? "))\nif age < 6:\n    print("Free entry")\nelse:\n    print("Adult ticket: 50 baht")\n',
    sampleInput: "12",
    tests: [
      { kind: "io", stdin: "5", stdout: "Free entry" },
      { kind: "io", stdin: "12", stdout: "Student ticket: 20 baht" },
      { kind: "io", stdin: "30", stdout: "Adult ticket: 50 baht" },
      { kind: "io", stdin: "60", stdout: "Free entry", hidden: true },
      { kind: "io", stdin: "6", stdout: "Student ticket: 20 baht", hidden: true },
      { kind: "io", stdin: "18", stdout: "Student ticket: 20 baht", hidden: true },
      { kind: "io", stdin: "19", stdout: "Adult ticket: 50 baht", hidden: true },
      { kind: "io", stdin: "72", stdout: "Free entry", hidden: true },
    ],
    mustUse: [IF_REQ, { key: "BoolOp", label: { en: "and / or", th: "and / or" } }],
    optimalLines: 7,
    reference:
      'age = int(input("Age? "))\nif age < 6 or age >= 60:\n    print("Free entry")\nelif age >= 6 and age <= 18:\n    print("Student ticket: 20 baht")\nelse:\n    print("Adult ticket: 50 baht")\n',
    wrongs: [
      'age = int(input())\nif age < 6 or age > 60:\n    print("Free entry")\nelif age >= 6 and age <= 18:\n    print("Student ticket: 20 baht")\nelse:\n    print("Adult ticket: 50 baht")\n',
      'age = int(input())\nif age < 6 and age >= 60:\n    print("Free entry")\nelif age >= 6 and age <= 18:\n    print("Student ticket: 20 baht")\nelse:\n    print("Adult ticket: 50 baht")\n',
      'age = int(input())\nif age < 6 or age >= 60:\n    print("Free entry")\nelif age >= 6 and age < 18:\n    print("Student ticket: 20 baht")\nelse:\n    print("Adult ticket: 50 baht")\n',
    ],
    intro: {
      en: "The aquarium by the docks needs a ticket machine. Little kids and grandparents go free!",
      th: "พิพิธภัณฑ์สัตว์น้ำริมท่าเรืออยากได้เครื่องขายตั๋ว เด็กเล็กและคุณตาคุณยายเข้าฟรี!",
    },
    win: { en: "The ticket machine is fair to everyone!", th: "เครื่องขายตั๋วยุติธรรมกับทุกคนแล้ว!" },
    lesson: {
      en: "or is True if either side is True. and needs both sides. Use them to check ranges and groups.",
      th: "or เป็นจริงถ้าข้างใดข้างหนึ่งจริง and ต้องจริงทั้งสองข้าง ใช้ตรวจช่วงตัวเลขและกลุ่มได้",
    },
    hints: [
      { en: "Can someone be under 6 AND 60 or over at the same time? Which word do you need?", th: "มีใครอายุต่ำกว่า 6 และ 60 ขึ้นไปพร้อมกันได้ไหม? ต้องใช้คำไหน?" },
      { en: "Free: age < 6 or age >= 60. Student: age >= 6 and age <= 18.", th: "ฟรี: age < 6 or age >= 60 นักเรียน: age >= 6 and age <= 18" },
      {
        en: 'age = int(input("Age? "))\nif age < 6 or age >= 60:\n    print("Free entry")\nelif age >= 6 and age <= 18:\n    print("Student ticket: 20 baht")\nelse:\n    print("Adult ticket: 50 baht")',
        th: 'age = int(input("Age? "))\nif age < 6 or age >= 60:\n    print("Free entry")\nelif age >= 6 and age <= 18:\n    print("Student ticket: 20 baht")\nelse:\n    print("Adult ticket: 50 baht")',
      },
    ],
  },
  {
    id: "g7-if-04-speedboat",
    title: { en: "Speedboat Check", th: "ด่านตรวจเรือเร็ว" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Nested if: a decision inside a decision", th: "if ซ้อน: การตัดสินใจภายในการตัดสินใจ" },
      points: [
        { en: "An if can go inside another if. Indent it one more level (8 spaces).", th: "if ใส่ไว้ใน if อีกอันได้ ย่อหน้าเพิ่มอีกระดับ (8 ช่อง)" },
        { en: "The inner question is only asked when the outer one is True.", th: "คำถามด้านในจะถูกถามก็ต่อเมื่อคำถามด้านนอกเป็นจริง" },
        { en: "Each else pairs with the if at the same indent.", th: "else แต่ละอันจับคู่กับ if ที่ย่อหน้าเท่ากัน" },
      ],
      example: 'hungry = input("Hungry? ")\nmoney = int(input("Baht? "))\nif hungry == "yes":\n    if money >= 40:\n        print("Pad thai!")\n    else:\n        print("A banana.")\nelse:\n    print("Keep playing!")',
    },
    task: {
      en: "Read an age, then a height in cm. Print:\nage under 8: Please ride with an adult.\nage 8+ and height 130+: Welcome aboard the speedboat!\nage 8+ but shorter: Too short for the speedboat. Try the ferry!",
      th: "รับอายุ แล้วตามด้วยส่วนสูง (ซม.) แล้วพิมพ์:\nอายุต่ำกว่า 8: Please ride with an adult.\nอายุ 8 ขึ้นไปและสูง 130 ขึ้นไป: Welcome aboard the speedboat!\nอายุ 8 ขึ้นไปแต่เตี้ยกว่านั้น: Too short for the speedboat. Try the ferry!",
    },
    starter:
      '# Read age, then height\nage = int(input("Age? "))\nheight = int(input("Height in cm? "))\nif age >= 8:\n    print("Welcome aboard the speedboat!")\n',
    sampleInput: "10\n140",
    tests: [
      { kind: "io", stdin: "10\n140", stdout: "Welcome aboard the speedboat!" },
      { kind: "io", stdin: "10\n120", stdout: "Too short for the speedboat. Try the ferry!" },
      { kind: "io", stdin: "6\n140", stdout: "Please ride with an adult." },
      { kind: "io", stdin: "8\n130", stdout: "Welcome aboard the speedboat!", hidden: true },
      { kind: "io", stdin: "7\n150", stdout: "Please ride with an adult.", hidden: true },
      { kind: "io", stdin: "12\n129", stdout: "Too short for the speedboat. Try the ferry!", hidden: true },
    ],
    mustUse: [IF_REQ],
    optimalLines: 9,
    reference:
      'age = int(input("Age? "))\nheight = int(input("Height in cm? "))\nif age >= 8:\n    if height >= 130:\n        print("Welcome aboard the speedboat!")\n    else:\n        print("Too short for the speedboat. Try the ferry!")\nelse:\n    print("Please ride with an adult.")\n',
    wrongs: [
      'age = int(input())\nheight = int(input())\nif age >= 8 and height >= 130:\n    print("Welcome aboard the speedboat!")\nelse:\n    print("Too short for the speedboat. Try the ferry!")\n',
      'age = int(input())\nheight = int(input())\nif age > 8:\n    if height > 130:\n        print("Welcome aboard the speedboat!")\n    else:\n        print("Too short for the speedboat. Try the ferry!")\nelse:\n    print("Please ride with an adult.")\n',
      'age = int(input())\nheight = int(input())\nif age >= 8:\n    if height >= 130:\n        print("Welcome aboard the speedboat!")\nelse:\n    print("Too short for the speedboat. Try the ferry!")\n',
    ],
    intro: {
      en: "The speedboat has safety rules. Build the check at the pier gate!",
      th: "เรือเร็วมีกฎความปลอดภัย มาสร้างด่านตรวจที่ประตูท่าเรือกัน!",
    },
    win: { en: "Safe and fair! Everyone gets the right boat.", th: "ปลอดภัยและยุติธรรม! ทุกคนได้ขึ้นเรือที่เหมาะสม" },
    lesson: {
      en: "A nested if asks a second question only when the first one is True. Indents show which else goes with which if.",
      th: "if ซ้อนจะถามคำถามที่สองเฉพาะเมื่อคำถามแรกเป็นจริง ย่อหน้าบอกว่า else ไหนคู่กับ if ไหน",
    },
    hints: [
      { en: "There are 3 different answers, so one if / else is not enough.", th: "มีคำตอบ 3 แบบ if / else อันเดียวจึงไม่พอ" },
      { en: "Outer: if age >= 8. Inside it: if height >= 130 with its own else. Outer else: ride with an adult.", th: "ด้านนอก: if age >= 8 ด้านใน: if height >= 130 พร้อม else ของมัน else ด้านนอก: ขึ้นกับผู้ใหญ่" },
      {
        en: 'age = int(input("Age? "))\nheight = int(input("Height in cm? "))\nif age >= 8:\n    if height >= 130:\n        print("Welcome aboard the speedboat!")\n    else:\n        print("Too short for the speedboat. Try the ferry!")\nelse:\n    print("Please ride with an adult.")',
        th: 'age = int(input("Age? "))\nheight = int(input("Height in cm? "))\nif age >= 8:\n    if height >= 130:\n        print("Welcome aboard the speedboat!")\n    else:\n        print("Too short for the speedboat. Try the ferry!")\nelse:\n    print("Please ride with an adult.")',
      },
    ],
  },
  {
    id: "g7-if-05-leap",
    title: { en: "Leap Year Festival", th: "เทศกาลปีอธิกสุรทิน" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Leap years: a famous decision", th: "ปีอธิกสุรทิน: การตัดสินใจที่โด่งดัง" },
      points: [
        { en: "A year divisible by 4 is a leap year (year % 4 == 0)...", th: "ปีที่หารด้วย 4 ลงตัวเป็นปีอธิกสุรทิน (year % 4 == 0)..." },
        { en: "...except years divisible by 100, which are not...", th: "...ยกเว้นปีที่หารด้วย 100 ลงตัว ซึ่งไม่ใช่..." },
        { en: "...except years divisible by 400, which are! (2000 was, 1900 was not.)", th: "...แต่ถ้าหารด้วย 400 ลงตัวก็ใช่! (ปี 2000 ใช่ ปี 1900 ไม่ใช่)" },
        { en: "Thai years (B.E.) are 543 more than C.E. years: C.E. = B.E. - 543.", th: "ปี พ.ศ. มากกว่า ค.ศ. อยู่ 543: ค.ศ. = พ.ศ. - 543" },
      ],
      example: 'n = int(input())\nif n % 3 == 0 and n % 5 != 0:\n    print("Fizz only")\nelse:\n    print("Something else")',
    },
    task: {
      en: "Read a Thai year (B.E.). Change it to C.E. (subtract 543). Then print, for 2567:\n2024 is a leap year\nFebruary has 29 days\nFor a normal year print \"<year> is not a leap year\" and \"February has 28 days\".",
      th: "รับปี พ.ศ. แปลงเป็น ค.ศ. (ลบ 543) แล้วพิมพ์ ถ้าป้อน 2567:\n2024 is a leap year\nFebruary has 29 days\nถ้าเป็นปีปกติให้พิมพ์ \"<year> is not a leap year\" และ \"February has 28 days\"",
    },
    starter:
      '# Read a Thai (B.E.) year\nbe = int(input("Year in B.E.? "))\nyear = be - 543\nif year % 4 == 0:\n    print(f"{year} is a leap year")\n',
    sampleInput: "2567",
    tests: [
      { kind: "io", stdin: "2567", stdout: "2024 is a leap year\nFebruary has 29 days" },
      { kind: "io", stdin: "2566", stdout: "2023 is not a leap year\nFebruary has 28 days" },
      { kind: "io", stdin: "2443", stdout: "1900 is not a leap year\nFebruary has 28 days", hidden: true },
      { kind: "io", stdin: "2543", stdout: "2000 is a leap year\nFebruary has 29 days", hidden: true },
      { kind: "io", stdin: "2643", stdout: "2100 is not a leap year\nFebruary has 28 days", hidden: true },
      { kind: "io", stdin: "2571", stdout: "2028 is a leap year\nFebruary has 29 days", hidden: true },
    ],
    mustUse: [IF_REQ],
    optimalLines: 8,
    reference:
      'be = int(input("Year in B.E.? "))\nyear = be - 543\nif year % 4 == 0 and year % 100 != 0 or year % 400 == 0:\n    print(f"{year} is a leap year")\n    print("February has 29 days")\nelse:\n    print(f"{year} is not a leap year")\n    print("February has 28 days")\n',
    wrongs: [
      'be = int(input())\nyear = be - 543\nif year % 4 == 0:\n    print(f"{year} is a leap year")\n    print("February has 29 days")\nelse:\n    print(f"{year} is not a leap year")\n    print("February has 28 days")\n',
      'be = int(input())\nyear = be - 543\nif year % 4 == 0 and year % 100 != 0:\n    print(f"{year} is a leap year")\n    print("February has 29 days")\nelse:\n    print(f"{year} is not a leap year")\n    print("February has 28 days")\n',
      'year = int(input())\nif year % 4 == 0 and year % 100 != 0 or year % 400 == 0:\n    print(f"{year} is a leap year")\n    print("February has 29 days")\nelse:\n    print(f"{year} is not a leap year")\n    print("February has 28 days")\n',
    ],
    intro: {
      en: "Boss time! The festival calendar needs to know if February has 29 days. Thai years first!",
      th: "ด่านบอส! ปฏิทินงานเทศกาลต้องรู้ว่าเดือนกุมภาพันธ์มี 29 วันไหม เริ่มจากปี พ.ศ. ก่อนเลย!",
    },
    win: { en: "The calendar is perfect, even for the tricky years!", th: "ปฏิทินถูกต้องเป๊ะ แม้แต่ปีที่หลอกยาก!" },
    lesson: {
      en: "Big rules are built from small checks joined with and / or. Test the tricky cases like 1900 and 2000!",
      th: "กฎใหญ่สร้างจากการตรวจเล็กๆ ที่เชื่อมด้วย and / or ลองทดสอบกรณีที่หลอกยาก เช่น 1900 และ 2000!",
    },
    hints: [
      { en: "1900 is divisible by 4 but is NOT a leap year. 2000 IS. Check 100 and 400 too.", th: "1900 หารด้วย 4 ลงตัวแต่ไม่ใช่ปีอธิกสุรทิน ส่วน 2000 ใช่ ต้องตรวจ 100 และ 400 ด้วย" },
      { en: "Leap if: year % 4 == 0 and year % 100 != 0, or year % 400 == 0.", th: "เป็นปีอธิกสุรทินถ้า: year % 4 == 0 and year % 100 != 0 หรือ year % 400 == 0" },
      {
        en: 'be = int(input("Year in B.E.? "))\nyear = be - 543\nif year % 4 == 0 and year % 100 != 0 or year % 400 == 0:\n    print(f"{year} is a leap year")\n    print("February has 29 days")\nelse:\n    print(f"{year} is not a leap year")\n    print("February has 28 days")',
        th: 'be = int(input("Year in B.E.? "))\nyear = be - 543\nif year % 4 == 0 and year % 100 != 0 or year % 400 == 0:\n    print(f"{year} is a leap year")\n    print("February has 29 days")\nelse:\n    print(f"{year} is not a leap year")\n    print("February has 28 days")',
      },
    ],
  },
];
