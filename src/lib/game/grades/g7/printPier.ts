// Grade 7 · Island 1 · Print Pier: print, text, variables, string building, f-strings.
import type { CodeLevelData } from "../../codeLevels";

const linesCheck = (n: number) =>
  `lines = __stdout__.rstrip("\\n").split("\\n") if __stdout__.strip() else []\nassert len(lines) == ${n}, f"printed {len(lines)} lines, expected ${n}"`;

export const PRINT_PIER: CodeLevelData[] = [
  {
    id: "g7-print-01-hello",
    title: { en: "Hello, Python!", th: "สวัสดี ไพทอน!" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "print() shows text on the screen", th: "print() แสดงข้อความบนหน้าจอ" },
      points: [
        { en: "Python runs your code from top to bottom, one line at a time.", th: "ไพทอนทำงานจากบนลงล่าง ทีละบรรทัด" },
        { en: "print(\"...\") shows the text inside the quotes. Each print starts a new line.", th: "print(\"...\") แสดงข้อความในเครื่องหมายคำพูด และ print แต่ละครั้งขึ้นบรรทัดใหม่" },
        { en: "Text must match exactly: capital letters, commas and full stops all count.", th: "ข้อความต้องตรงเป๊ะ ทั้งตัวพิมพ์ใหญ่ จุลภาค และจุด" },
      ],
      example: 'print("Good morning!")\nprint("Let\'s code.")',
    },
    task: {
      en: "Print exactly these two lines:\nHello, Python!\nI am learning to code.",
      th: "พิมพ์ 2 บรรทัดนี้ให้ตรงเป๊ะ:\nHello, Python!\nI am learning to code.",
    },
    starter: '# Make Python say hello!\nprint("Hello")\n',
    tests: [
      { kind: "assert", label: { en: "Prints 2 lines", th: "พิมพ์ 2 บรรทัด" }, code: linesCheck(2) },
      {
        kind: "assert",
        label: { en: 'Line 1 is "Hello, Python!"', th: 'บรรทัด 1 คือ "Hello, Python!"' },
        code: 'lines = __stdout__.split("\\n")\nassert lines[0] == "Hello, Python!", f"line 1 is {lines[0]!r}"',
      },
      {
        kind: "assert",
        label: { en: 'Line 2 is "I am learning to code."', th: 'บรรทัด 2 คือ "I am learning to code."' },
        code: 'lines = __stdout__.split("\\n")\nassert len(lines) > 1 and lines[1] == "I am learning to code.", "line 2 is not right yet"',
      },
    ],
    optimalLines: 2,
    reference: 'print("Hello, Python!")\nprint("I am learning to code.")\n',
    wrongs: [
      'print("Hello, Python!")\nprint("I am learning to code")\n',
      'print("Hello, Python! I am learning to code.")\n',
      'print("hello, python!")\nprint("I am learning to code.")\n',
    ],
    intro: {
      en: "Welcome to Python Harbor! Real coders type their code. Let's make Python say hello.",
      th: "ยินดีต้อนรับสู่ท่าเรือไพทอน! นักโค้ดตัวจริงพิมพ์โค้ดเอง มาให้ไพทอนทักทายกัน",
    },
    win: { en: "Python said hello! You just wrote your first program.", th: "ไพทอนทักทายแล้ว! นี่คือโปรแกรมแรกของเรา" },
    lesson: {
      en: "print() shows text. Each print makes a new line, and the text must match exactly.",
      th: "print() แสดงข้อความ print แต่ละครั้งขึ้นบรรทัดใหม่ และข้อความต้องตรงเป๊ะ",
    },
    hints: [
      { en: "You need two print lines, one for each line of text.", th: "ต้องมี print 2 บรรทัด บรรทัดละข้อความ" },
      { en: "Check the comma after Hello and the full stop at the end of line 2.", th: "เช็กจุลภาคหลัง Hello และจุดท้ายบรรทัด 2" },
      { en: 'print("Hello, Python!")\nprint("I am learning to code.")', th: 'print("Hello, Python!")\nprint("I am learning to code.")' },
    ],
  },
  {
    id: "g7-print-02-variables",
    title: { en: "Name Tag", th: "ป้ายชื่อ" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Variables are named boxes", th: "ตัวแปรคือกล่องที่มีชื่อ" },
      points: [
        { en: "name = \"Mali\" puts the text \"Mali\" into a box called name.", th: "name = \"Mali\" ใส่ข้อความ \"Mali\" ลงในกล่องชื่อ name" },
        { en: "print(name) shows what is inside the box (no quotes around name!).", th: "print(name) แสดงของในกล่อง (ไม่ต้องใส่เครื่องหมายคำพูดรอบ name!)" },
        { en: "print(\"Age:\", age) prints several things with a space between them.", th: "print(\"Age:\", age) พิมพ์หลายอย่างโดยเว้นวรรคให้เอง" },
        { en: "age + 1 does maths with what is in the box.", th: "age + 1 คำนวณด้วยค่าในกล่อง" },
      ],
      example: 'pet = "Bobo"\nlegs = 4\nprint("My pet:", pet)\nprint("Legs times 2:", legs * 2)',
    },
    task: {
      en: "name and age are already made for you. Print:\nName: <name>\nAge: <age>\nNext year I will be <age + 1>\nThe hidden tests use other names and ages!",
      th: "มีตัวแปร name และ age ให้แล้ว ให้พิมพ์:\nName: <name>\nAge: <age>\nNext year I will be <age + 1>\nการทดสอบลับจะเปลี่ยนชื่อและอายุด้วยนะ!",
    },
    setup: 'name = "Mali"\nage = 13',
    starter: '# name and age are already made for you. Try: print(name)\nprint("Name:", name)\n',
    tests: [
      { kind: "io", stdout: "Name: Mali\nAge: 13\nNext year I will be 14" },
      { kind: "io", pre: 'name = "Ton"\nage = 12', stdout: "Name: Ton\nAge: 12\nNext year I will be 13", hidden: true },
      { kind: "io", pre: 'name = "Ploy"\nage = 15', stdout: "Name: Ploy\nAge: 15\nNext year I will be 16", hidden: true },
    ],
    optimalLines: 3,
    reference: 'print("Name:", name)\nprint("Age:", age)\nprint("Next year I will be", age + 1)\n',
    wrongs: [
      'print("Name: Mali")\nprint("Age: 13")\nprint("Next year I will be 14")\n',
      'print("Name:", name)\nprint("Age:", age)\nprint("Next year I will be", age)\n',
      'print("Name:", "name")\nprint("Age:", age)\nprint("Next year I will be", age + 1)\n',
    ],
    intro: {
      en: "Let's print a name tag. Use the variables, not the words themselves, so it works for anyone!",
      th: "มาพิมพ์ป้ายชื่อกัน ใช้ตัวแปรแทนการพิมพ์คำเอง จะได้ใช้ได้กับทุกคน!",
    },
    win: { en: "Your name tag works for every name and age!", th: "ป้ายชื่อใช้ได้กับทุกชื่อทุกอายุแล้ว!" },
    lesson: {
      en: "A variable is a named box. Print the variable, not the word, and your program works for any value.",
      th: "ตัวแปรคือกล่องที่มีชื่อ พิมพ์ตัวแปรแทนการพิมพ์คำเอง โปรแกรมจะใช้ได้กับทุกค่า",
    },
    hints: [
      { en: "Typing \"Mali\" only works for Mali. The hidden tests use other names.", th: "พิมพ์ \"Mali\" ตรงๆ ใช้ได้แค่กับมะลิ การทดสอบลับใช้ชื่ออื่น" },
      { en: "Use print(\"Age:\", age) and print(\"Next year I will be\", age + 1).", th: "ใช้ print(\"Age:\", age) และ print(\"Next year I will be\", age + 1)" },
      {
        en: 'print("Name:", name)\nprint("Age:", age)\nprint("Next year I will be", age + 1)',
        th: 'print("Name:", name)\nprint("Age:", age)\nprint("Next year I will be", age + 1)',
      },
    ],
  },
  {
    id: "g7-print-03-banner",
    title: { en: "Banner Maker", th: "เครื่องทำป้าย" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Gluing and repeating text", th: "ต่อและทำซ้ำข้อความ" },
      points: [
        { en: "\"ab\" + \"cd\" glues text together: \"abcd\". Add spaces yourself!", th: "\"ab\" + \"cd\" ต่อข้อความเป็น \"abcd\" ช่องว่างต้องใส่เอง!" },
        { en: "\"=\" * 5 repeats text: \"=====\".", th: "\"=\" * 5 ทำซ้ำข้อความ: \"=====\"" },
        { en: "len(title) counts the letters in title.", th: "len(title) นับจำนวนตัวอักษรใน title" },
        { en: "Save a result in a variable to use it twice: line = \"-\" * 8", th: "เก็บผลไว้ในตัวแปรเพื่อใช้ซ้ำ: line = \"-\" * 8" },
      ],
      example: 'word = "HI"\nprint("[" + word + "]")\nprint("~" * len(word))',
    },
    task: {
      en: "title is made for you. Print a banner like this one for title = \"MENU\":\n==========\n== MENU ==\n==========\nThe top and bottom lines are len(title) + 6 signs long, so they fit any title.",
      th: "มี title ให้แล้ว พิมพ์ป้ายแบบนี้เมื่อ title = \"MENU\":\n==========\n== MENU ==\n==========\nเส้นบนและล่างยาว len(title) + 6 ตัว เพื่อให้พอดีกับทุกชื่อ",
    },
    setup: 'title = "MENU"',
    starter: '# title is made for you\nprint("=" * 10)\n',
    tests: [
      { kind: "io", stdout: "==========\n== MENU ==\n==========" },
      { kind: "io", pre: 'title = "SNACKS"', stdout: "============\n== SNACKS ==\n============", hidden: true },
      { kind: "io", pre: 'title = "HI"', stdout: "========\n== HI ==\n========", hidden: true },
    ],
    mustUse: [{ key: "call:len", label: { en: "len()", th: "len()" } }],
    optimalLines: 4,
    reference: 'line = "=" * (len(title) + 6)\nprint(line)\nprint("== " + title + " ==")\nprint(line)\n',
    wrongs: [
      'print("=" * 10)\nprint("== " + title + " ==")\nprint("=" * 10 + "" * len(title))\n',
      'line = "=" * (len(title) + 6)\nprint(line)\nprint("==" + title + "==")\nprint(line)\n',
      'line = "=" * len(title) + "======"\nprint(line)\nprint("== " + title + " ==")\n',
    ],
    intro: {
      en: "The harbor shop needs banners for every sign. Build one that stretches to fit any title!",
      th: "ร้านที่ท่าเรืออยากได้ป้ายสำหรับทุกชื่อ สร้างป้ายที่ยืดให้พอดีกับทุกคำเลย!",
    },
    win: { en: "Your banner fits every title!", th: "ป้ายพอดีกับทุกชื่อแล้ว!" },
    lesson: {
      en: "+ glues text, * repeats it, and len() measures it. Together they make output that fits any data.",
      th: "+ ต่อข้อความ * ทำซ้ำ และ len() วัดความยาว ใช้ด้วยกันทำให้ผลลัพธ์พอดีกับข้อมูลทุกแบบ",
    },
    hints: [
      { en: "\"MENU\" has 4 letters and the line has 10 signs. 10 = 4 + 6.", th: "\"MENU\" มี 4 ตัว และเส้นยาว 10 ตัว 10 = 4 + 6" },
      { en: "line = \"=\" * (len(title) + 6). The middle is \"== \" + title + \" ==\".", th: "line = \"=\" * (len(title) + 6) ตรงกลางคือ \"== \" + title + \" ==\"" },
      {
        en: 'line = "=" * (len(title) + 6)\nprint(line)\nprint("== " + title + " ==")\nprint(line)',
        th: 'line = "=" * (len(title) + 6)\nprint(line)\nprint("== " + title + " ==")\nprint(line)',
      },
    ],
  },
  {
    id: "g7-print-04-fstrings",
    title: { en: "Price Tags", th: "ป้ายราคา" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "f-strings fill in the blanks", th: "f-string เติมค่าลงในช่องว่าง" },
      points: [
        { en: "Put f before the quotes, and {braces} around a variable or a sum.", th: "ใส่ f หน้าเครื่องหมายคำพูด และใส่ {ปีกกา} ครอบตัวแปรหรือการคำนวณ" },
        { en: "f\"{qty} x {item}\" becomes \"3 x Mango\".", th: "f\"{qty} x {item}\" กลายเป็น \"3 x Mango\"" },
        { en: "{total:.2f} shows a number with exactly 2 decimal places: 40.50", th: "{total:.2f} แสดงตัวเลขทศนิยม 2 ตำแหน่งพอดี: 40.50" },
        { en: "10% off means you pay 90%: total * 0.9", th: "ลด 10% แปลว่าจ่าย 90%: total * 0.9" },
      ],
      example: 'fruit = "Durian"\nkg = 2\nprint(f"{kg} kg of {fruit}")\nprint(f"Half: {kg / 2:.2f}")',
    },
    task: {
      en: "item, price and qty are made for you. With item = \"Mango\", price = 15 and qty = 3, print:\n3 x Mango = 45 baht\nWith 10% off: 40.50 baht\nUse f-strings.",
      th: "มี item, price และ qty ให้แล้ว เมื่อ item = \"Mango\", price = 15, qty = 3 ให้พิมพ์:\n3 x Mango = 45 baht\nWith 10% off: 40.50 baht\nใช้ f-string",
    },
    setup: 'item = "Mango"\nprice = 15\nqty = 3',
    starter: '# item, price and qty are made for you\nprint(f"{qty} x {item}")\n',
    tests: [
      { kind: "io", stdout: "3 x Mango = 45 baht\nWith 10% off: 40.50 baht" },
      { kind: "io", pre: 'item = "Durian"\nprice = 120\nqty = 2', stdout: "2 x Durian = 240 baht\nWith 10% off: 216.00 baht", hidden: true },
      { kind: "io", pre: 'item = "Rambutan"\nprice = 7\nqty = 5', stdout: "5 x Rambutan = 35 baht\nWith 10% off: 31.50 baht", hidden: true },
    ],
    mustUse: [{ key: "JoinedStr", label: { en: "an f-string", th: "f-string" } }],
    optimalLines: 3,
    reference: 'total = price * qty\nprint(f"{qty} x {item} = {total} baht")\nprint(f"With 10% off: {total * 0.9:.2f} baht")\n',
    wrongs: [
      'total = price * qty\nprint(f"{qty} x {item} = {total} baht")\nprint(f"With 10% off: {total * 0.9} baht")\n',
      'total = price * qty\nprint(f"{qty} x {item} = {total} baht")\nprint(f"With 10% off: {total - 10:.2f} baht")\n',
      'print(f"{qty} x {item} = {price + qty} baht")\nprint(f"With 10% off: {(price + qty) * 0.9:.2f} baht")\n',
    ],
    intro: {
      en: "The fruit stall needs price tags that do the maths. f-strings make it easy!",
      th: "แผงผลไม้อยากได้ป้ายราคาที่คำนวณเอง f-string ช่วยได้!",
    },
    win: { en: "The price tags add up perfectly!", th: "ป้ายราคาคำนวณถูกเป๊ะ!" },
    lesson: {
      en: "f\"...{x}...\" drops values (even sums) into text, and :.2f rounds to 2 decimal places.",
      th: "f\"...{x}...\" ใส่ค่า (หรือผลคำนวณ) ลงในข้อความ และ :.2f ปัดเป็นทศนิยม 2 ตำแหน่ง",
    },
    hints: [
      { en: "First work out total = price * qty.", th: "หา total = price * qty ก่อน" },
      { en: "Line 2 needs {total * 0.9:.2f} to get 40.50, not 40.5.", th: "บรรทัด 2 ใช้ {total * 0.9:.2f} จะได้ 40.50 ไม่ใช่ 40.5" },
      {
        en: 'total = price * qty\nprint(f"{qty} x {item} = {total} baht")\nprint(f"With 10% off: {total * 0.9:.2f} baht")',
        th: 'total = price * qty\nprint(f"{qty} x {item} = {total} baht")\nprint(f"With 10% off: {total * 0.9:.2f} baht")',
      },
    ],
  },
  {
    id: "g7-print-05-receipt",
    title: { en: "Café Receipt", th: "ใบเสร็จร้านกาแฟ" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Putting it all together", th: "รวมทุกอย่างเข้าด้วยกัน" },
      points: [
        { en: "Work out the numbers first (total, change), then print.", th: "คำนวณตัวเลขก่อน (ยอดรวม เงินทอน) แล้วค่อยพิมพ์" },
        { en: "Use f-strings for every line that mixes words and values.", th: "ใช้ f-string ทุกบรรทัดที่มีทั้งคำและค่า" },
        { en: "Change = paid - total.", th: "เงินทอน = เงินที่จ่าย - ยอดรวม" },
      ],
      example: 'a = 10\nb = 5\ns = a + b\nprint(f"Sum: {s}")',
    },
    task: {
      en: "The order is made for you. For the starting order, print:\n*** AJARN Cafe ***\nThai tea: 35 baht\nToast: 20 baht\nTotal: 55 baht\nPaid: 100 baht\nChange: 45 baht",
      th: "มีรายการสั่งให้แล้ว สำหรับรายการเริ่มต้น ให้พิมพ์:\n*** AJARN Cafe ***\nThai tea: 35 baht\nToast: 20 baht\nTotal: 55 baht\nPaid: 100 baht\nChange: 45 baht",
    },
    setup: 'shop = "AJARN Cafe"\ndrink = "Thai tea"\ndrink_price = 35\nsnack = "Toast"\nsnack_price = 20\npaid = 100',
    starter: '# shop, drink, drink_price, snack, snack_price and paid are made for you\nprint(f"*** {shop} ***")\n',
    tests: [
      { kind: "io", stdout: "*** AJARN Cafe ***\nThai tea: 35 baht\nToast: 20 baht\nTotal: 55 baht\nPaid: 100 baht\nChange: 45 baht" },
      {
        kind: "io",
        pre: 'shop = "Harbor Snacks"\ndrink = "Cocoa"\ndrink_price = 40\nsnack = "Roti"\nsnack_price = 25\npaid = 70',
        stdout: "*** Harbor Snacks ***\nCocoa: 40 baht\nRoti: 25 baht\nTotal: 65 baht\nPaid: 70 baht\nChange: 5 baht",
        hidden: true,
      },
      {
        kind: "io",
        pre: 'shop = "Pier 7"\ndrink = "Water"\ndrink_price = 10\nsnack = "Mango sticky rice"\nsnack_price = 60\npaid = 500',
        stdout: "*** Pier 7 ***\nWater: 10 baht\nMango sticky rice: 60 baht\nTotal: 70 baht\nPaid: 500 baht\nChange: 430 baht",
        hidden: true,
      },
    ],
    mustUse: [{ key: "JoinedStr", label: { en: "f-strings", th: "f-string" } }],
    optimalLines: 7,
    reference:
      'total = drink_price + snack_price\nprint(f"*** {shop} ***")\nprint(f"{drink}: {drink_price} baht")\nprint(f"{snack}: {snack_price} baht")\nprint(f"Total: {total} baht")\nprint(f"Paid: {paid} baht")\nprint(f"Change: {paid - total} baht")\n',
    wrongs: [
      'total = drink_price + snack_price\nprint(f"*** {shop} ***")\nprint(f"{drink}: {drink_price} baht")\nprint(f"{snack}: {snack_price} baht")\nprint(f"Total: {total} baht")\nprint(f"Paid: {paid} baht")\nprint(f"Change: {paid - drink_price} baht")\n',
      'print(f"*** {shop} ***")\nprint(f"{drink}: {drink_price} baht")\nprint(f"{snack}: {snack_price} baht")\nprint("Total: 55 baht")\nprint(f"Paid: {paid} baht")\nprint("Change: 45 baht")\n',
    ],
    intro: {
      en: "Boss time! The harbor café needs a receipt printer that works for every order.",
      th: "ด่านบอส! ร้านกาแฟริมท่าเรืออยากได้เครื่องพิมพ์ใบเสร็จที่ใช้ได้กับทุกออร์เดอร์",
    },
    win: { en: "Receipts for every order! The café is open for business.", th: "พิมพ์ใบเสร็จได้ทุกออร์เดอร์! ร้านพร้อมเปิดแล้ว" },
    lesson: {
      en: "Calculate first, then print with f-strings. Programs built on variables work for any data.",
      th: "คำนวณก่อน แล้วพิมพ์ด้วย f-string โปรแกรมที่สร้างจากตัวแปรใช้ได้กับข้อมูลทุกแบบ",
    },
    hints: [
      { en: "Make total = drink_price + snack_price first.", th: "สร้าง total = drink_price + snack_price ก่อน" },
      { en: "Six print lines. The last one is f\"Change: {paid - total} baht\".", th: "print 6 บรรทัด บรรทัดสุดท้ายคือ f\"Change: {paid - total} baht\"" },
      {
        en: 'total = drink_price + snack_price\nprint(f"*** {shop} ***")\nprint(f"{drink}: {drink_price} baht")\nprint(f"{snack}: {snack_price} baht")\nprint(f"Total: {total} baht")\nprint(f"Paid: {paid} baht")\nprint(f"Change: {paid - total} baht")',
        th: 'total = drink_price + snack_price\nprint(f"*** {shop} ***")\nprint(f"{drink}: {drink_price} baht")\nprint(f"{snack}: {snack_price} baht")\nprint(f"Total: {total} baht")\nprint(f"Paid: {paid} baht")\nprint(f"Change: {paid - total} baht")',
      },
    ],
  },
];
