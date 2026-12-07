// Grade 7 · Island 2 · Input Inlet: input(), int()/float(), + - * / // % **, round().
import type { CodeLevelData } from "../../codeLevels";

export const INPUT_INLET: CodeLevelData[] = [
  {
    id: "g7-input-01-hello",
    title: { en: "Say My Name", th: "เรียกชื่อฉันที" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "input() lets the user type", th: "input() ให้ผู้ใช้พิมพ์ข้อมูลเข้ามา" },
      points: [
        { en: "x = input() waits for the user to type, then keeps the text in x.", th: "x = input() รอให้ผู้ใช้พิมพ์ แล้วเก็บข้อความไว้ใน x" },
        {
          en: "You may add a question: input(\"Your name? \"). The tests type for you, so the question is not checked.",
          th: "ใส่คำถามได้ เช่น input(\"Your name? \") การทดสอบจะพิมพ์ให้เอง จึงไม่ตรวจคำถามนี้",
        },
        { en: "Use what they typed in an f-string: f\"Hi, {x}!\"", th: "นำสิ่งที่พิมพ์มาใช้ใน f-string: f\"Hi, {x}!\"" },
      ],
      example: 'food = input("Favourite food? ")\nprint(f"{food} is yummy!")',
    },
    task: {
      en: "Read a name with input(). Print:\nHello, <name>!\nWelcome to Input Inlet!\nThe tests type different names.",
      th: "รับชื่อด้วย input() แล้วพิมพ์:\nHello, <name>!\nWelcome to Input Inlet!\nการทดสอบจะพิมพ์ชื่อต่างๆ กันไป",
    },
    starter: '# input() reads what the user types\nname = input("What is your name? ")\nprint("Hello!")\n',
    sampleInput: "Mali",
    tests: [
      { kind: "io", stdin: "Mali", stdout: "Hello, Mali!\nWelcome to Input Inlet!" },
      { kind: "io", stdin: "Ton", stdout: "Hello, Ton!\nWelcome to Input Inlet!", hidden: true },
      { kind: "io", stdin: "Ploy Nam", stdout: "Hello, Ploy Nam!\nWelcome to Input Inlet!", hidden: true },
    ],
    mustUse: [{ key: "call:input", label: { en: "input()", th: "input()" } }],
    optimalLines: 3,
    reference: 'name = input("What is your name? ")\nprint(f"Hello, {name}!")\nprint("Welcome to Input Inlet!")\n',
    wrongs: [
      'name = input()\nprint("Hello, Mali!")\nprint("Welcome to Input Inlet!")\n',
      'name = input()\nprint("Hello,", name, "!")\nprint("Welcome to Input Inlet!")\n',
      'name = input()\nprint(f"Hello, {name}!")\n',
    ],
    intro: {
      en: "Boats bring new visitors every day. Let's greet each one by name!",
      th: "มีเรือพาผู้มาเยือนใหม่มาทุกวัน มาทักทายทุกคนด้วยชื่อของเขากัน!",
    },
    win: { en: "Every visitor gets a friendly hello!", th: "ผู้มาเยือนทุกคนได้รับคำทักทายแล้ว!" },
    lesson: {
      en: "input() reads what the user types. Store it in a variable and use it anywhere.",
      th: "input() อ่านสิ่งที่ผู้ใช้พิมพ์ เก็บไว้ในตัวแปรแล้วนำไปใช้ที่ไหนก็ได้",
    },
    hints: [
      { en: "Typing \"Mali\" only works for Mali. Use the variable name.", th: "พิมพ์ \"Mali\" ตรงๆ ใช้ได้แค่กับมะลิ ให้ใช้ตัวแปร name" },
      { en: "Line 2 is print(f\"Hello, {name}!\"). Then print the welcome line.", th: "บรรทัด 2 คือ print(f\"Hello, {name}!\") แล้วพิมพ์บรรทัดต้อนรับ" },
      {
        en: 'name = input("What is your name? ")\nprint(f"Hello, {name}!")\nprint("Welcome to Input Inlet!")',
        th: 'name = input("What is your name? ")\nprint(f"Hello, {name}!")\nprint("Welcome to Input Inlet!")',
      },
    ],
  },
  {
    id: "g7-input-02-int",
    title: { en: "Mango Maths", th: "คณิตมะม่วง" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "int() turns text into a number", th: "int() เปลี่ยนข้อความเป็นตัวเลข" },
      points: [
        { en: "input() always gives text. \"3\" is text, 3 is a number.", th: "input() ให้ข้อความเสมอ \"3\" คือข้อความ ส่วน 3 คือตัวเลข" },
        { en: "\"3\" * 2 is \"33\"! Text repeats instead of doing maths.", th: "\"3\" * 2 ได้ \"33\"! ข้อความจะทำซ้ำแทนการคำนวณ" },
        { en: "int(input()) reads a whole number you can do maths with.", th: "int(input()) อ่านจำนวนเต็มที่นำไปคำนวณได้" },
        { en: "Each input() reads the next line the user types.", th: "input() แต่ละครั้งอ่านบรรทัดถัดไปที่ผู้ใช้พิมพ์" },
      ],
      example: 'boxes = int(input("Boxes? "))\nprint(f"Double: {boxes * 2}")',
    },
    task: {
      en: "Read two whole numbers: how many mangoes, then the price of one mango. Print the total, like this for 3 mangoes at 15 baht:\nTotal: 45 baht",
      th: "รับจำนวนเต็ม 2 ค่า: จำนวนมะม่วง แล้วตามด้วยราคามะม่วง 1 ผล พิมพ์ยอดรวม เช่น 3 ผล ผลละ 15 บาท:\nTotal: 45 baht",
    },
    starter: '# Read the number of mangoes, then the price of one\nqty = input("How many mangoes? ")\nprint(f"Total: {qty} baht")\n',
    sampleInput: "3\n15",
    tests: [
      { kind: "io", stdin: "3\n15", stdout: "Total: 45 baht" },
      { kind: "io", stdin: "7\n12", stdout: "Total: 84 baht", hidden: true },
      { kind: "io", stdin: "10\n9", stdout: "Total: 90 baht", hidden: true },
    ],
    mustUse: [{ key: "call:int", label: { en: "int()", th: "int()" } }],
    optimalLines: 3,
    reference: 'qty = int(input("How many mangoes? "))\nprice = int(input("Price of one? "))\nprint(f"Total: {qty * price} baht")\n',
    wrongs: [
      'qty = input()\nprice = int(input())\nprint(f"Total: {qty * price} baht")\n',
      'qty = int(input())\nprice = int(input())\nprint(f"Total: {qty + price} baht")\n',
      'qty = int(input())\nprice = int(input())\nprint("Total: 45 baht")\n',
    ],
    intro: {
      en: "The mango seller is busy. Build a calculator that multiplies for her!",
      th: "แม่ค้ามะม่วงยุ่งมาก มาสร้างเครื่องคิดเลขที่คูณให้แม่ค้ากัน!",
    },
    win: { en: "The mango totals are always right!", th: "ยอดรวมมะม่วงถูกต้องทุกครั้ง!" },
    lesson: {
      en: "input() gives text. Wrap it in int() before you do maths with it.",
      th: "input() ให้ข้อความ ต้องครอบด้วย int() ก่อนนำไปคำนวณ",
    },
    hints: [
      { en: "You need two input() lines: one for qty, one for price.", th: "ต้องมี input() 2 บรรทัด: หนึ่งสำหรับ qty หนึ่งสำหรับ price" },
      { en: "Wrap each one: int(input()). The total is qty * price.", th: "ครอบทั้งสองด้วย int(input()) ยอดรวมคือ qty * price" },
      {
        en: 'qty = int(input("How many mangoes? "))\nprice = int(input("Price of one? "))\nprint(f"Total: {qty * price} baht")',
        th: 'qty = int(input("How many mangoes? "))\nprice = int(input("Price of one? "))\nprint(f"Total: {qty * price} baht")',
      },
    ],
  },
  {
    id: "g7-input-03-share",
    title: { en: "Sharing Khanom", th: "แบ่งขนมให้เพื่อน" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "// and % split things fairly", th: "// และ % ช่วยแบ่งของให้เท่ากัน" },
      points: [
        { en: "/ divides and gives a decimal: 7 / 2 is 3.5", th: "/ หารแล้วได้ทศนิยม: 7 / 2 ได้ 3.5" },
        { en: "// divides and drops the decimal: 7 // 2 is 3", th: "// หารแล้วตัดเศษทิ้ง: 7 // 2 ได้ 3" },
        { en: "% gives the remainder, what is left over: 7 % 2 is 1", th: "% ให้เศษที่เหลือ: 7 % 2 ได้ 1" },
        { en: "** is power: 2 ** 3 is 8", th: "** คือยกกำลัง: 2 ** 3 ได้ 8" },
      ],
      example: 'eggs = 17\nprint("Boxes of 6:", eggs // 6)\nprint("Loose eggs:", eggs % 6)',
    },
    task: {
      en: "Read the number of khanom, then the number of friends. Share them fairly. For 14 khanom and 3 friends, print:\nEach friend gets 4\nLeft over: 2",
      th: "รับจำนวนขนม แล้วตามด้วยจำนวนเพื่อน แบ่งให้เท่าๆ กัน ถ้าขนม 14 ชิ้น เพื่อน 3 คน ให้พิมพ์:\nEach friend gets 4\nLeft over: 2",
    },
    starter: '# Read the khanom, then the friends\nkhanom = int(input("How many khanom? "))\nfriends = int(input("How many friends? "))\nprint("Each friend gets", khanom / friends)\n',
    sampleInput: "14\n3",
    tests: [
      { kind: "io", stdin: "14\n3", stdout: "Each friend gets 4\nLeft over: 2" },
      { kind: "io", stdin: "20\n6", stdout: "Each friend gets 3\nLeft over: 2", hidden: true },
      { kind: "io", stdin: "25\n5", stdout: "Each friend gets 5\nLeft over: 0", hidden: true },
      { kind: "io", stdin: "9\n4", stdout: "Each friend gets 2\nLeft over: 1", hidden: true },
    ],
    optimalLines: 4,
    reference:
      'khanom = int(input("How many khanom? "))\nfriends = int(input("How many friends? "))\nprint("Each friend gets", khanom // friends)\nprint("Left over:", khanom % friends)\n',
    wrongs: [
      'khanom = int(input())\nfriends = int(input())\nprint("Each friend gets", khanom / friends)\nprint("Left over:", khanom % friends)\n',
      'khanom = int(input())\nfriends = int(input())\nprint("Each friend gets", khanom % friends)\nprint("Left over:", khanom // friends)\n',
      'khanom = int(input())\nfriends = int(input())\nprint("Each friend gets", round(khanom / friends))\nprint("Left over:", khanom % friends)\n',
    ],
    intro: {
      en: "Grandma made khanom for your friends. Share them fairly, with no crumbs cut in half!",
      th: "คุณยายทำขนมให้เพื่อนๆ แบ่งให้เท่ากัน ไม่ต้องหั่นครึ่งชิ้นนะ!",
    },
    win: { en: "Fair shares for everyone!", th: "ทุกคนได้ส่วนแบ่งเท่ากันแล้ว!" },
    lesson: {
      en: "// gives the whole share and % gives what is left over. / gives a decimal.",
      th: "// ให้ส่วนแบ่งเต็มชิ้น และ % ให้เศษที่เหลือ ส่วน / ให้ทศนิยม",
    },
    hints: [
      { en: "14 / 3 is 4.67. You can't give 0.67 of a khanom! Try //.", th: "14 / 3 ได้ 4.67 แบ่งขนม 0.67 ชิ้นไม่ได้! ลองใช้ //" },
      { en: "Each share is khanom // friends. What is left is khanom % friends.", th: "ส่วนแบ่งคือ khanom // friends ส่วนที่เหลือคือ khanom % friends" },
      {
        en: 'khanom = int(input("How many khanom? "))\nfriends = int(input("How many friends? "))\nprint("Each friend gets", khanom // friends)\nprint("Left over:", khanom % friends)',
        th: 'khanom = int(input("How many khanom? "))\nfriends = int(input("How many friends? "))\nprint("Each friend gets", khanom // friends)\nprint("Left over:", khanom % friends)',
      },
    ],
  },
  {
    id: "g7-input-04-kite",
    title: { en: "Kite Festival", th: "เทศกาลว่าว" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "float() and round() for decimals", th: "float() และ round() สำหรับทศนิยม" },
      points: [
        { en: "float(input()) reads a decimal number like 0.75. int() would crash on it!", th: "float(input()) อ่านเลขทศนิยม เช่น 0.75 ถ้าใช้ int() จะเกิดข้อผิดพลาด!" },
        { en: "side ** 2 means side × side.", th: "side ** 2 แปลว่า side × side" },
        { en: "round(x, 2) keeps 2 decimal places: round(3.14159, 2) is 3.14", th: "round(x, 2) เก็บทศนิยม 2 ตำแหน่ง: round(3.14159, 2) ได้ 3.14" },
      ],
      example: 'r = float(input("Radius? "))\nprint("Cube of r:", round(r ** 3, 1))',
    },
    task: {
      en: "A kite is a square. Read its side in metres (a decimal). Print the area (side ** 2) and the frame length (side * 4), both rounded to 2 places. For 0.75:\nArea: 0.56 sq m\nFrame: 3.0 m",
      th: "ว่าวเป็นรูปสี่เหลี่ยมจัตุรัส รับความยาวด้าน (เมตร ทศนิยม) พิมพ์พื้นที่ (side ** 2) และความยาวโครง (side * 4) ปัดเป็นทศนิยม 2 ตำแหน่งทั้งคู่ ถ้าป้อน 0.75:\nArea: 0.56 sq m\nFrame: 3.0 m",
    },
    starter: '# Read the side of the kite (a decimal)\nside = int(input("Side in metres? "))\nprint("Area:", side * 2, "sq m")\n',
    sampleInput: "0.75",
    tests: [
      { kind: "io", stdin: "0.75", stdout: "Area: 0.56 sq m\nFrame: 3.0 m" },
      { kind: "io", stdin: "1.2", stdout: "Area: 1.44 sq m\nFrame: 4.8 m", hidden: true },
      { kind: "io", stdin: "2.5", stdout: "Area: 6.25 sq m\nFrame: 10.0 m", hidden: true },
      { kind: "io", stdin: "0.333", stdout: "Area: 0.11 sq m\nFrame: 1.33 m", hidden: true },
    ],
    mustUse: [
      { key: "call:float", label: { en: "float()", th: "float()" } },
      { key: "call:round", label: { en: "round()", th: "round()" } },
    ],
    optimalLines: 3,
    reference:
      'side = float(input("Side in metres? "))\nprint("Area:", round(side ** 2, 2), "sq m")\nprint("Frame:", round(side * 4, 2), "m")\n',
    wrongs: [
      'side = int(input())\nprint("Area:", round(side ** 2, 2), "sq m")\nprint("Frame:", round(side * 4, 2), "m")\n',
      'side = float(input())\nprint("Area:", round(side * 2, 2), "sq m")\nprint("Frame:", round(side * 4, 2), "m")\n',
      'side = float(input())\nprint("Area:", side ** 2, "sq m")\nprint("Frame:", side * 4, "m")\n',
    ],
    intro: {
      en: "It's kite season! The kite makers need to know how much paper and bamboo each kite needs.",
      th: "ถึงฤดูว่าวแล้ว! ช่างทำว่าวอยากรู้ว่าว่าวแต่ละตัวต้องใช้กระดาษและไม้ไผ่เท่าไร",
    },
    win: { en: "Every kite is measured. Up, up and away!", th: "วัดว่าวครบทุกตัวแล้ว ลอยขึ้นฟ้าไปเลย!" },
    lesson: {
      en: "float() reads decimals, ** is power, and round(x, 2) keeps answers tidy.",
      th: "float() อ่านทศนิยม ** คือยกกำลัง และ round(x, 2) ทำให้คำตอบเรียบร้อย",
    },
    hints: [
      { en: "int() crashes on \"0.75\". Use float() for decimals.", th: "int() ใช้กับ \"0.75\" ไม่ได้ ใช้ float() สำหรับทศนิยม" },
      { en: "Area is round(side ** 2, 2). Frame is round(side * 4, 2).", th: "พื้นที่คือ round(side ** 2, 2) โครงคือ round(side * 4, 2)" },
      {
        en: 'side = float(input("Side in metres? "))\nprint("Area:", round(side ** 2, 2), "sq m")\nprint("Frame:", round(side * 4, 2), "m")',
        th: 'side = float(input("Side in metres? "))\nprint("Area:", round(side ** 2, 2), "sq m")\nprint("Frame:", round(side * 4, 2), "m")',
      },
    ],
  },
  {
    id: "g7-input-05-trip",
    title: { en: "Class Trip Planner", th: "วางแผนทัศนศึกษา" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Read, convert, calculate, print", th: "รับค่า แปลง คำนวณ แล้วพิมพ์" },
      points: [
        { en: "Read each value with the right type: int() for counts, float() for prices.", th: "รับค่าแต่ละตัวให้ถูกชนิด: int() สำหรับการนับ float() สำหรับราคา" },
        { en: "// counts full groups and % counts who is left.", th: "// นับกลุ่มที่เต็ม และ % นับคนที่เหลือ" },
        { en: "round(x, 2) tidies money so it never shows 359.82000000000005.", th: "round(x, 2) ทำให้จำนวนเงินเรียบร้อย ไม่แสดงเป็น 359.82000000000005" },
      ],
      example: 'cups = int(input())\ncost = float(input())\nprint(f"Packs of 4: {cups // 4}")\nprint(f"Spent: {round(cups * cost, 2)}")',
    },
    task: {
      en: "Read 3 values: students (whole number), seats in one van (whole number), ticket price (decimal). For 31, 9 and 27.5, print:\nFull vans: 3\nStudents left over: 4\nTickets: 852.5 baht\nRound the ticket total to 2 places.",
      th: "รับค่า 3 ตัว: จำนวนนักเรียน (จำนวนเต็ม) จำนวนที่นั่งในรถตู้ 1 คัน (จำนวนเต็ม) ราคาตั๋ว (ทศนิยม) ถ้าป้อน 31, 9 และ 27.5 ให้พิมพ์:\nFull vans: 3\nStudents left over: 4\nTickets: 852.5 baht\nปัดยอดค่าตั๋วเป็นทศนิยม 2 ตำแหน่ง",
    },
    starter: '# Read students, seats in one van, then the ticket price\nstudents = int(input("Students? "))\nprint(f"Full vans: {students}")\n',
    sampleInput: "31\n9\n27.5",
    tests: [
      { kind: "io", stdin: "31\n9\n27.5", stdout: "Full vans: 3\nStudents left over: 4\nTickets: 852.5 baht" },
      { kind: "io", stdin: "40\n12\n35.25", stdout: "Full vans: 3\nStudents left over: 4\nTickets: 1410.0 baht", hidden: true },
      { kind: "io", stdin: "18\n6\n19.99", stdout: "Full vans: 3\nStudents left over: 0\nTickets: 359.82 baht", hidden: true },
      { kind: "io", stdin: "25\n10\n0.1", stdout: "Full vans: 2\nStudents left over: 5\nTickets: 2.5 baht", hidden: true },
    ],
    mustUse: [
      { key: "call:float", label: { en: "float()", th: "float()" } },
      { key: "call:round", label: { en: "round()", th: "round()" } },
    ],
    optimalLines: 6,
    reference:
      'students = int(input("Students? "))\nseats = int(input("Seats in one van? "))\nprice = float(input("Ticket price? "))\nprint(f"Full vans: {students // seats}")\nprint(f"Students left over: {students % seats}")\nprint(f"Tickets: {round(students * price, 2)} baht")\n',
    wrongs: [
      'students = int(input())\nseats = int(input())\nprice = int(input())\nprint(f"Full vans: {students // seats}")\nprint(f"Students left over: {students % seats}")\nprint(f"Tickets: {round(students * price, 2)} baht")\n',
      'students = int(input())\nseats = int(input())\nprice = float(input())\nprint(f"Full vans: {students % seats}")\nprint(f"Students left over: {students // seats}")\nprint(f"Tickets: {round(students * price, 2)} baht")\n',
      'students = int(input())\nseats = int(input())\nprice = float(input())\nprint(f"Full vans: {students // seats}")\nprint(f"Students left over: {students % seats}")\nprint(f"Tickets: {students * price} baht")\n',
    ],
    intro: {
      en: "Boss time! Your class is going to the aquarium. Plan the vans and the tickets for any class size.",
      th: "ด่านบอส! ห้องเรียนของเราจะไปพิพิธภัณฑ์สัตว์น้ำ วางแผนรถตู้และค่าตั๋วให้ได้ทุกขนาดห้อง",
    },
    win: { en: "The trip is planned. Every student has a seat and a ticket!", th: "วางแผนทริปเสร็จแล้ว นักเรียนทุกคนมีที่นั่งและตั๋ว!" },
    lesson: {
      en: "Read each value with the right type, then use //, % and round() to turn inputs into answers.",
      th: "รับค่าให้ถูกชนิด แล้วใช้ //, % และ round() เปลี่ยนข้อมูลเข้าให้เป็นคำตอบ",
    },
    hints: [
      { en: "Three input() lines. The price is a decimal, so it needs float().", th: "ต้องมี input() 3 บรรทัด ราคาเป็นทศนิยมจึงต้องใช้ float()" },
      { en: "Full vans: students // seats. Left over: students % seats. Tickets: round(students * price, 2).", th: "รถตู้เต็ม: students // seats เหลือ: students % seats ค่าตั๋ว: round(students * price, 2)" },
      {
        en: 'students = int(input("Students? "))\nseats = int(input("Seats in one van? "))\nprice = float(input("Ticket price? "))\nprint(f"Full vans: {students // seats}")\nprint(f"Students left over: {students % seats}")\nprint(f"Tickets: {round(students * price, 2)} baht")',
        th: 'students = int(input("Students? "))\nseats = int(input("Seats in one van? "))\nprice = float(input("Ticket price? "))\nprint(f"Full vans: {students // seats}")\nprint(f"Students left over: {students % seats}")\nprint(f"Tickets: {round(students * price, 2)} baht")',
      },
    ],
  },
];
