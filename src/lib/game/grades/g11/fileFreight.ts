// Grade 11 · File Freight: reading and writing text files, with-statements, CSV lines,
// report files, and error handling with try/except (missing files, bad numbers).
// Each test runs in a fresh folder: `setup` writes the starting files and hidden tests
// rewrite them in `pre`, so only code that really reads the file can pass.
import type { CodeLevelData } from "../../codeLevels";

// Python sources are raw strings so "\n" stays a Python escape, not a TS newline.
const py = String.raw;

/** Assert that `name` exists and its lines are exactly `lines`. */
const fileIs = (name: string, lines: string[]) =>
  py`import os
assert os.path.exists("${name}"), "${name} was not written"
with open("${name}") as _f:
    _got = _f.read().splitlines()
_want = ${JSON.stringify(lines)}
assert _got == _want, f"${name} has {_got}, expected {_want}"`;

const writeFile = (name: string, text: string) => `with open("${name}", "w") as _f:\n    _f.write(${JSON.stringify(text)})`;

// ---------- 1 · Station board ----------
const STATIONS_REF = py`with open("stations.txt") as f:
    names = f.read().splitlines()
for i, name in enumerate(names, 1):
    print(f"{i}. {name}")
print(f"Total stations: {len(names)}")
`;

// ---------- 2 · Kitchen ticket ----------
const KITCHEN_REF = py`with open("kitchen.txt", "w") as f:
    for dish, qty in orders:
        f.write(f"{qty} x {dish}\n")
    f.write(f"Dishes: {sum(qty for dish, qty in orders)}\n")
print("Sent to kitchen")
`;

// ---------- 3 · Stall sales CSV ----------
const SALES_REF = py`total = 0
best, best_amount = "", -1
with open("sales.csv") as f:
    rows = f.read().splitlines()[1:]
for row in rows:
    item, price, qty = row.split(",")
    amount = int(price) * int(qty)
    print(f"{item}: {amount} baht")
    total += amount
    if amount > best_amount:
        best, best_amount = item, amount
print(f"Total: {total} baht")
print(f"Best: {best}")
`;

// ---------- 4 · Safe score reader ----------
const SCORES_REF = py`def read_scores(filename):
    try:
        with open(filename) as f:
            lines = f.read().splitlines()
    except FileNotFoundError:
        return None
    total, bad = 0, 0
    for line in lines:
        try:
            total += int(line)
        except ValueError:
            bad += 1
    return (total, bad)
`;

// ---------- 5 · Boss: class report ----------
const REPORT_REF = py`try:
    with open("marks.csv") as f:
        rows = f.read().splitlines()[1:]
except FileNotFoundError:
    print("No data file")
else:
    good = []
    skipped = 0
    for row in rows:
        try:
            name, score = row.split(",")
            good.append((name, int(score)))
        except ValueError:
            skipped += 1
    top = max(good, key=lambda pair: pair[1])
    average = sum(score for name, score in good) / len(good)
    with open("report.txt", "w") as out:
        out.write(f"Students: {len(good)}\n")
        out.write(f"Average: {average:.1f}\n")
        out.write(f"Top: {top[0]} ({top[1]})\n")
        out.write(f"Skipped: {skipped}\n")
    print("Report saved")
`;

export const FILE_FREIGHT: CodeLevelData[] = [
  {
    id: "g11-files-01-stations",
    title: { en: "Station Board", th: "ป้ายรายชื่อสถานี" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "Reading a text file", th: "การอ่านไฟล์ข้อความ" },
      points: [
        { en: "open(\"file.txt\") opens a file for reading. with closes it for you when the block ends.", th: "open(\"file.txt\") เปิดไฟล์เพื่ออ่าน และ with จะปิดไฟล์ให้เองเมื่อจบบล็อก" },
        { en: "f.read() gives the whole file as one string.", th: "f.read() ได้ทั้งไฟล์เป็นสตริงเดียว" },
        { en: "splitlines() cuts it into a list of lines, without the \\n at the end.", th: "splitlines() ตัดเป็นลิสต์ของบรรทัด โดยไม่มี \\n ท้ายบรรทัด" },
        { en: "enumerate(items, 1) counts from 1 as you loop.", th: "enumerate(items, 1) นับเลขตั้งแต่ 1 ระหว่างวนลูป" },
      ],
      example: 'with open("menu.txt") as f:\n    dishes = f.read().splitlines()\nprint(dishes[0])\nprint(len(dishes), "dishes")',
    },
    task: {
      en: "The file stations.txt has one BTS station per line. Read it and print a numbered board, then the total:\n1. Mo Chit\n2. Ari\n3. Victory Monument\n4. Siam\n5. Chit Lom\nTotal stations: 5\nUse with. Hidden tests change the file!",
      th: "ไฟล์ stations.txt มีชื่อสถานีบีทีเอสบรรทัดละสถานี อ่านไฟล์แล้วพิมพ์ป้ายแบบมีเลขลำดับ ตามด้วยจำนวนทั้งหมด:\n1. Mo Chit\n2. Ari\n3. Victory Monument\n4. Siam\n5. Chit Lom\nTotal stations: 5\nใช้ with ด้วย การทดสอบลับจะเปลี่ยนไฟล์!",
    },
    setup: writeFile("stations.txt", "Mo Chit\nAri\nVictory Monument\nSiam\nChit Lom\n"),
    starter: '# stations.txt is ready in the folder\nwith open("stations.txt") as f:\n    text = f.read()\nprint(text)\n',
    tests: [
      { kind: "io", stdout: "1. Mo Chit\n2. Ari\n3. Victory Monument\n4. Siam\n5. Chit Lom\nTotal stations: 5" },
      {
        kind: "io",
        pre: writeFile("stations.txt", "Asok\nPhrom Phong\nThong Lo\n"),
        stdout: "1. Asok\n2. Phrom Phong\n3. Thong Lo\nTotal stations: 3",
        hidden: true,
      },
      {
        kind: "io",
        pre: writeFile("stations.txt", "Wongwian Yai\nKrung Thon Buri"),
        stdout: "1. Wongwian Yai\n2. Krung Thon Buri\nTotal stations: 2",
        hidden: true,
      },
    ],
    mustUse: [{ key: "With", label: { en: "a with-statement", th: "คำสั่ง with" } }],
    optimalLines: 5,
    reference: STATIONS_REF,
    wrongs: [
      // keeps the "\n" of every line, so blank lines appear between stations
      'with open("stations.txt") as f:\n    lines = f.readlines()\nfor i, line in enumerate(lines, 1):\n    print(f"{i}. {line}")\nprint(f"Total stations: {len(lines)}")\n',
      // chops the last character, which breaks when the last line has no "\n"
      'with open("stations.txt") as f:\n    lines = f.readlines()\nfor i, line in enumerate(lines, 1):\n    print(f"{i}. {line[:-1]}")\nprint(f"Total stations: {len(lines)}")\n',
      // counts from 0
      'with open("stations.txt") as f:\n    names = f.read().splitlines()\nfor i, name in enumerate(names):\n    print(f"{i}. {name}")\nprint(f"Total stations: {len(names)}")\n',
    ],
    intro: {
      en: "Welcome to File Freight! Real programs keep data in files. Let's read the BTS station list.",
      th: "ยินดีต้อนรับสู่ขนส่งแฟ้มข้อมูล! โปรแกรมจริงเก็บข้อมูลไว้ในไฟล์ มาอ่านรายชื่อสถานีบีทีเอสกัน",
    },
    win: { en: "The station board reads any file you give it!", th: "ป้ายสถานีอ่านได้ทุกไฟล์ที่ให้ไปแล้ว!" },
    lesson: {
      en: "with open(...) as f reads a file safely. splitlines() gives clean lines with no \\n.",
      th: "with open(...) as f อ่านไฟล์อย่างปลอดภัย และ splitlines() ได้บรรทัดที่สะอาด ไม่มี \\n",
    },
    hints: [
      { en: "Read the file into a list of lines first, then loop over the list.", th: "อ่านไฟล์เป็นลิสต์ของบรรทัดก่อน แล้วค่อยวนลูปลิสต์นั้น" },
      { en: "names = f.read().splitlines() removes the \\n. Then use enumerate(names, 1).", th: "names = f.read().splitlines() จะตัด \\n ออก แล้วใช้ enumerate(names, 1)" },
      { en: STATIONS_REF.trimEnd(), th: STATIONS_REF.trimEnd() },
    ],
  },
  {
    id: "g11-files-02-kitchen",
    title: { en: "Kitchen Ticket", th: "ใบสั่งเข้าครัว" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Writing a text file", th: "การเขียนไฟล์ข้อความ" },
      points: [
        { en: "open(\"out.txt\", \"w\") opens a file for writing. \"w\" wipes the old contents first.", th: "open(\"out.txt\", \"w\") เปิดไฟล์เพื่อเขียน โหมด \"w\" จะล้างข้อมูลเดิมก่อน" },
        { en: "\"a\" means append: it keeps the old contents and adds to the end.", th: "\"a\" คือเขียนต่อท้าย เก็บข้อมูลเดิมไว้แล้วเพิ่มต่อ" },
        { en: "f.write(text) does not add a new line. Put \\n at the end yourself.", th: "f.write(text) ไม่ขึ้นบรรทัดใหม่ให้ ต้องใส่ \\n ท้ายข้อความเอง" },
      ],
      example: 'with open("log.txt", "w") as f:\n    f.write("Shop opened\\n")\n    f.write(f"Tables: {5}\\n")',
    },
    task: {
      en: "orders is a list of (dish, qty) pairs. Replace the old kitchen.txt with one line per order, then the total number of dishes:\n2 x Pad Thai\n1 x Som Tam\n3 x Mango sticky rice\nDishes: 6\nThen print: Sent to kitchen",
      th: "orders เป็นลิสต์ของคู่ (dish, qty) ให้เขียนทับ kitchen.txt เดิม บรรทัดละออร์เดอร์ แล้วตามด้วยจำนวนจานรวม:\n2 x Pad Thai\n1 x Som Tam\n3 x Mango sticky rice\nDishes: 6\nแล้วพิมพ์: Sent to kitchen",
    },
    setup: `orders = [("Pad Thai", 2), ("Som Tam", 1), ("Mango sticky rice", 3)]\n${writeFile("kitchen.txt", "OLD TICKET\n")}`,
    starter: '# orders is made for you. kitchen.txt still has an old ticket in it.\nwith open("kitchen.txt", "a") as f:\n    f.write("new ticket")\n',
    tests: [
      { kind: "io", stdout: "Sent to kitchen" },
      {
        kind: "assert",
        label: { en: "kitchen.txt has the 3 orders and Dishes: 6", th: "kitchen.txt มี 3 ออร์เดอร์ และ Dishes: 6" },
        code: fileIs("kitchen.txt", ["2 x Pad Thai", "1 x Som Tam", "3 x Mango sticky rice", "Dishes: 6"]),
      },
      {
        kind: "assert",
        label: { en: "Works for another order list", th: "ใช้ได้กับออร์เดอร์ชุดอื่น" },
        pre: 'orders = [("Khao man gai", 4), ("Thai tea", 5)]',
        code: fileIs("kitchen.txt", ["4 x Khao man gai", "5 x Thai tea", "Dishes: 9"]),
        hidden: true,
      },
      {
        kind: "assert",
        label: { en: "Works for one order", th: "ใช้ได้กับออร์เดอร์เดียว" },
        pre: 'orders = [("Boat noodles", 1)]',
        code: fileIs("kitchen.txt", ["1 x Boat noodles", "Dishes: 1"]),
        hidden: true,
      },
    ],
    mustUse: [
      { key: "With", label: { en: "a with-statement", th: "คำสั่ง with" } },
      { key: "method:write", label: { en: ".write()", th: ".write()" } },
    ],
    optimalLines: 5,
    reference: KITCHEN_REF,
    wrongs: [
      // append mode keeps OLD TICKET
      'with open("kitchen.txt", "a") as f:\n    for dish, qty in orders:\n        f.write(f"{qty} x {dish}\\n")\n    f.write(f"Dishes: {sum(qty for dish, qty in orders)}\\n")\nprint("Sent to kitchen")\n',
      // forgets \n, so everything lands on one line
      'with open("kitchen.txt", "w") as f:\n    for dish, qty in orders:\n        f.write(f"{qty} x {dish}")\n    f.write(f"Dishes: {sum(qty for dish, qty in orders)}")\nprint("Sent to kitchen")\n',
      // counts orders, not dishes
      'with open("kitchen.txt", "w") as f:\n    for dish, qty in orders:\n        f.write(f"{qty} x {dish}\\n")\n    f.write(f"Dishes: {len(orders)}\\n")\nprint("Sent to kitchen")\n',
    ],
    intro: {
      en: "The noodle shop prints tickets for the kitchen. Write them into a file, and clear the old ticket first!",
      th: "ร้านก๋วยเตี๋ยวส่งใบสั่งเข้าครัว เขียนลงไฟล์ให้หน่อย และอย่าลืมล้างใบเก่าทิ้งก่อน!",
    },
    win: { en: "Fresh tickets every time. The kitchen is happy!", th: "ใบสั่งใหม่เอี่ยมทุกครั้ง ครัวแฮปปี้!" },
    lesson: {
      en: "\"w\" replaces a file and \"a\" adds to it. write() never adds \\n for you.",
      th: "\"w\" เขียนทับไฟล์ ส่วน \"a\" เขียนต่อท้าย และ write() ไม่เติม \\n ให้เอง",
    },
    hints: [
      { en: "Open kitchen.txt with \"w\", not \"a\", so the old ticket disappears.", th: "เปิด kitchen.txt ด้วย \"w\" ไม่ใช่ \"a\" ใบเก่าจะได้หายไป" },
      { en: "Loop: f.write(f\"{qty} x {dish}\\n\"). Total dishes = sum of every qty.", th: "วนลูป: f.write(f\"{qty} x {dish}\\n\") จำนวนจานรวม = ผลรวมของ qty ทุกตัว" },
      { en: KITCHEN_REF.trimEnd(), th: KITCHEN_REF.trimEnd() },
    ],
  },
  {
    id: "g11-files-03-sales",
    title: { en: "Stall Sales CSV", th: "ยอดขายแผงจากไฟล์ CSV" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "CSV: comma-separated values", th: "CSV: ค่าที่คั่นด้วยจุลภาค" },
      points: [
        { en: "A CSV file is a table in text. Each line is a row; commas split the columns.", th: "ไฟล์ CSV คือตารางในรูปข้อความ แต่ละบรรทัดคือหนึ่งแถว และจุลภาคแบ่งคอลัมน์" },
        { en: "The first line is often a header. Skip it with lines[1:].", th: "บรรทัดแรกมักเป็นหัวตาราง ข้ามได้ด้วย lines[1:]" },
        { en: "row.split(\",\") gives a list of strings. Unpack it: a, b = row.split(\",\").", th: "row.split(\",\") ได้ลิสต์ของสตริง แยกใส่ตัวแปรได้เลย: a, b = row.split(\",\")" },
        { en: "Every value from a file is text. Use int() before doing maths.", th: "ค่าทุกอย่างจากไฟล์เป็นข้อความ ต้องใช้ int() ก่อนคำนวณ" },
      ],
      example: 'row = "Somchai,5/2,17"\nname, room, age = row.split(",")\nprint(name, int(age) + 1)',
    },
    task: {
      en: "sales.csv has a header, then item,price,qty rows. Print each item's takings (price × qty), the total, and the best-selling item by takings:\nThai tea: 140 baht\nRoti: 150 baht\nCoconut ice cream: 120 baht\nTotal: 410 baht\nBest: Roti",
      th: "sales.csv มีบรรทัดหัวตาราง ตามด้วยแถว item,price,qty ให้พิมพ์รายได้ของแต่ละรายการ (price × qty) ยอดรวม และรายการที่ทำเงินได้มากที่สุด:\nThai tea: 140 baht\nRoti: 150 baht\nCoconut ice cream: 120 baht\nTotal: 410 baht\nBest: Roti",
    },
    setup: writeFile("sales.csv", "item,price,qty\nThai tea,35,4\nRoti,25,6\nCoconut ice cream,40,3\n"),
    starter: '# sales.csv is ready in the folder\nwith open("sales.csv") as f:\n    rows = f.read().splitlines()\nfor row in rows:\n    print(row)\n',
    tests: [
      { kind: "io", stdout: "Thai tea: 140 baht\nRoti: 150 baht\nCoconut ice cream: 120 baht\nTotal: 410 baht\nBest: Roti" },
      {
        kind: "io",
        pre: writeFile("sales.csv", "item,price,qty\nDurian,120,2\nWater,10,15\nRambutan,7,10\n"),
        stdout: "Durian: 240 baht\nWater: 150 baht\nRambutan: 70 baht\nTotal: 460 baht\nBest: Durian",
        hidden: true,
      },
      {
        kind: "io",
        pre: writeFile("sales.csv", "item,price,qty\nGrilled pork,10,30\n"),
        stdout: "Grilled pork: 300 baht\nTotal: 300 baht\nBest: Grilled pork",
        hidden: true,
      },
      {
        kind: "io",
        pre: writeFile("sales.csv", "item,price,qty\nLotus tea,20,2\nPapaya salad,45,3\nSticky rice,10,12\n"),
        stdout: "Lotus tea: 40 baht\nPapaya salad: 135 baht\nSticky rice: 120 baht\nTotal: 295 baht\nBest: Papaya salad",
        hidden: true,
      },
    ],
    mustUse: [{ key: "method:split", label: { en: ".split(\",\")", th: ".split(\",\")" } }],
    optimalLines: 13,
    reference: SALES_REF,
    wrongs: [
      // does not skip the header: int("price") crashes
      'total = 0\nbest, best_amount = "", -1\nwith open("sales.csv") as f:\n    rows = f.read().splitlines()\nfor row in rows:\n    item, price, qty = row.split(",")\n    amount = int(price) * int(qty)\n    print(f"{item}: {amount} baht")\n    total += amount\n    if amount > best_amount:\n        best, best_amount = item, amount\nprint(f"Total: {total} baht")\nprint(f"Best: {best}")\n',
      // "best" by quantity, not by takings
      'total = 0\nbest, best_qty = "", -1\nwith open("sales.csv") as f:\n    rows = f.read().splitlines()[1:]\nfor row in rows:\n    item, price, qty = row.split(",")\n    amount = int(price) * int(qty)\n    print(f"{item}: {amount} baht")\n    total += amount\n    if int(qty) > best_qty:\n        best, best_qty = item, int(qty)\nprint(f"Total: {total} baht")\nprint(f"Best: {best}")\n',
      // forgets int() on qty: string repetition, then a crash
      'total = 0\nbest, best_amount = "", -1\nwith open("sales.csv") as f:\n    rows = f.read().splitlines()[1:]\nfor row in rows:\n    item, price, qty = row.split(",")\n    amount = int(price) * qty\n    print(f"{item}: {amount} baht")\n    total += amount\n    if amount > best_amount:\n        best, best_amount = item, amount\nprint(f"Total: {total} baht")\nprint(f"Best: {best}")\n',
    ],
    intro: {
      en: "The night market stall saves its sales as a CSV file. Let's turn it into takings!",
      th: "แผงตลาดนัดกลางคืนเก็บยอดขายเป็นไฟล์ CSV มาแปลงเป็นรายได้กัน!",
    },
    win: { en: "Every row counted, and the best seller found!", th: "นับครบทุกแถว และเจอรายการขายดีที่สุดแล้ว!" },
    lesson: {
      en: "Skip the header, split each row on commas, and turn text into numbers with int().",
      th: "ข้ามหัวตาราง แยกแต่ละแถวด้วยจุลภาค และแปลงข้อความเป็นตัวเลขด้วย int()",
    },
    hints: [
      { en: "rows = f.read().splitlines()[1:] skips the header line.", th: "rows = f.read().splitlines()[1:] จะข้ามบรรทัดหัวตาราง" },
      { en: "item, price, qty = row.split(\",\"), then amount = int(price) * int(qty). Keep a running total and the best so far.", th: "item, price, qty = row.split(\",\") แล้ว amount = int(price) * int(qty) เก็บยอดสะสมและค่าที่ดีที่สุดไว้ระหว่างทาง" },
      { en: SALES_REF.trimEnd(), th: SALES_REF.trimEnd() },
    ],
  },
  {
    id: "g11-files-04-errors",
    title: { en: "Safe Score Reader", th: "ตัวอ่านคะแนนแบบปลอดภัย" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "try / except catches errors", th: "try / except ดักจับข้อผิดพลาด" },
      points: [
        { en: "Code that might fail goes in try. If it fails, Python jumps to the matching except.", th: "โค้ดที่อาจพังให้ใส่ใน try ถ้าพัง ไพทอนจะกระโดดไปที่ except ที่ตรงกัน" },
        { en: "Opening a missing file raises FileNotFoundError.", th: "เปิดไฟล์ที่ไม่มีอยู่จะเกิด FileNotFoundError" },
        { en: "int(\"abc\") raises ValueError. Catch it inside the loop to skip just that line.", th: "int(\"abc\") เกิด ValueError ให้ดักไว้ในลูป จะได้ข้ามแค่บรรทัดนั้น" },
        { en: "Catch the exact error you expect, not every error.", th: "ดักเฉพาะข้อผิดพลาดที่คาดไว้ ไม่ใช่ดักทุกอย่าง" },
      ],
      example: 'try:\n    age = int("seventeen")\nexcept ValueError:\n    print("Not a number")',
    },
    task: {
      en: "Write read_scores(filename). It returns (total, bad): the sum of the whole-number lines, and how many lines were not whole numbers (empty lines count as bad). If the file does not exist, return None.\nscores.txt holds 45, 80, absent, 120, so read_scores(\"scores.txt\") is (245, 1).",
      th: "เขียนฟังก์ชัน read_scores(filename) คืนค่า (total, bad) คือผลรวมของบรรทัดที่เป็นจำนวนเต็ม และจำนวนบรรทัดที่ไม่ใช่จำนวนเต็ม (บรรทัดว่างก็นับว่าเสีย) ถ้าไม่มีไฟล์นั้น ให้คืนค่า None\nscores.txt มี 45, 80, absent, 120 ดังนั้น read_scores(\"scores.txt\") ได้ (245, 1)",
    },
    setup: writeFile("scores.txt", "45\n80\nabsent\n120\n"),
    starter: 'def read_scores(filename):\n    with open(filename) as f:\n        lines = f.read().splitlines()\n    total = 0\n    for line in lines:\n        total += int(line)\n    return (total, 0)\n',
    tests: [
      { kind: "call", call: 'read_scores("scores.txt")', expect: "(245, 1)" },
      { kind: "call", call: 'read_scores("missing.txt")', expect: "None" },
      { kind: "call", pre: writeFile("team.txt", "10\n20\n30\n"), call: 'read_scores("team.txt")', expect: "(60, 0)", hidden: true },
      { kind: "call", pre: writeFile("mixed.txt", "x\n\n5\n7.5\n"), call: 'read_scores("mixed.txt")', expect: "(5, 3)", hidden: true },
      { kind: "call", pre: writeFile("empty_day.txt", "n/a\n"), call: 'read_scores("empty_day.txt")', expect: "(0, 1)", hidden: true },
    ],
    mustUse: [
      { key: "Try", label: { en: "try / except", th: "try / except" } },
      { key: "With", label: { en: "a with-statement", th: "คำสั่ง with" } },
    ],
    optimalLines: 13,
    reference: SCORES_REF,
    wrongs: [
      // no try around open: a missing file crashes
      'def read_scores(filename):\n    with open(filename) as f:\n        lines = f.read().splitlines()\n    total, bad = 0, 0\n    for line in lines:\n        try:\n            total += int(line)\n        except ValueError:\n            bad += 1\n    return (total, bad)\n',
      // one try around the whole loop: stops at the first bad line
      'def read_scores(filename):\n    total, bad = 0, 0\n    try:\n        with open(filename) as f:\n            for line in f:\n                total += int(line)\n    except FileNotFoundError:\n        return None\n    except ValueError:\n        bad += 1\n    return (total, bad)\n',
      // skips bad lines but never counts them
      'def read_scores(filename):\n    try:\n        with open(filename) as f:\n            lines = f.read().splitlines()\n    except FileNotFoundError:\n        return None\n    total = 0\n    for line in lines:\n        try:\n            total += int(line)\n        except ValueError:\n            pass\n    return (total, 0)\n',
    ],
    intro: {
      en: "Real files are messy. Some say absent, some are missing! Build a reader that never crashes.",
      th: "ไฟล์จริงมักเละ บางบรรทัดเขียนว่า absent บางไฟล์ก็หายไปเลย! มาสร้างตัวอ่านที่ไม่พังกัน",
    },
    win: { en: "Bad lines counted, missing files handled. No crashes!", th: "นับบรรทัดเสียได้ จัดการไฟล์ที่หายได้ ไม่พังเลย!" },
    lesson: {
      en: "Wrap risky steps in try. Catch FileNotFoundError for files and ValueError for bad numbers.",
      th: "ครอบขั้นตอนเสี่ยงด้วย try ดัก FileNotFoundError สำหรับไฟล์ และ ValueError สำหรับตัวเลขที่ผิด",
    },
    hints: [
      { en: "You need two try blocks: one around open, one inside the loop around int(line).", th: "ต้องมี try สองชุด: ชุดหนึ่งครอบ open อีกชุดอยู่ในลูปครอบ int(line)" },
      { en: "except FileNotFoundError: return None. In the loop, except ValueError: bad += 1.", th: "except FileNotFoundError: return None และในลูป except ValueError: bad += 1" },
      { en: SCORES_REF.trimEnd(), th: SCORES_REF.trimEnd() },
    ],
  },
  {
    id: "g11-files-05-report",
    title: { en: "Class Report", th: "รายงานประจำห้อง" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Read, clean, summarise, save", th: "อ่าน ทำความสะอาด สรุป บันทึก" },
      points: [
        { en: "try / except / else: the else block runs only if try did not fail.", th: "try / except / else: บล็อก else ทำงานเฉพาะเมื่อ try ไม่พัง" },
        { en: "name, score = row.split(\",\") raises ValueError if a row has the wrong number of parts.", th: "name, score = row.split(\",\") จะเกิด ValueError ถ้าแถวมีจำนวนส่วนไม่ถูก" },
        { en: "max(pairs, key=lambda p: p[1]) finds the pair with the biggest second value.", th: "max(pairs, key=lambda p: p[1]) หาคู่ที่ค่าตัวที่สองมากที่สุด" },
        { en: "Write the report with \"w\", one f-string line at a time.", th: "เขียนรายงานด้วยโหมด \"w\" ทีละบรรทัดด้วย f-string" },
      ],
      example: 'try:\n    with open("prices.txt") as f:\n        data = f.read()\nexcept FileNotFoundError:\n    print("No prices yet")\nelse:\n    print(len(data), "characters")',
    },
    task: {
      en: "marks.csv has a name,score header, then rows. Some rows are broken: skip them and count them. Write report.txt:\nStudents: 3\nAverage: 72.3\nTop: Mali (91)\nSkipped: 2\nThen print: Report saved\nIf marks.csv is missing, print: No data file (and write nothing).",
      th: "marks.csv มีหัวตาราง name,score ตามด้วยแถวข้อมูล บางแถวเสีย ให้ข้ามแล้วนับไว้ เขียน report.txt:\nStudents: 3\nAverage: 72.3\nTop: Mali (91)\nSkipped: 2\nแล้วพิมพ์: Report saved\nถ้าไม่มี marks.csv ให้พิมพ์: No data file (และไม่ต้องเขียนไฟล์)",
    },
    setup: writeFile("marks.csv", "name,score\nMali,91\nTon,64\nPloy,abc\nNok,62\nBeam\n"),
    starter: '# marks.csv is ready in the folder\nwith open("marks.csv") as f:\n    rows = f.read().splitlines()[1:]\nprint(rows)\n',
    tests: [
      { kind: "io", stdout: "Report saved" },
      {
        kind: "assert",
        label: { en: "report.txt is right for marks.csv", th: "report.txt ถูกต้องสำหรับ marks.csv" },
        code: fileIs("report.txt", ["Students: 3", "Average: 72.3", "Top: Mali (91)", "Skipped: 2"]),
      },
      {
        kind: "assert",
        label: { en: "Works for another class", th: "ใช้ได้กับอีกห้องหนึ่ง" },
        pre: writeFile("marks.csv", "name,score\nFah,55\nArm,78\nBow,78x\nKai,80\nJune,\n"),
        code: fileIs("report.txt", ["Students: 3", "Average: 71.0", "Top: Kai (80)", "Skipped: 2"]),
        hidden: true,
      },
      {
        kind: "assert",
        label: { en: "Skips a row with too many parts", th: "ข้ามแถวที่มีส่วนเกิน" },
        pre: writeFile("marks.csv", "name,score\nPim,70\nJoe,90,A\nTee,85\n"),
        code: fileIs("report.txt", ["Students: 2", "Average: 77.5", "Top: Tee (85)", "Skipped: 1"]),
        hidden: true,
      },
      {
        kind: "assert",
        label: { en: "Missing file: prints No data file, writes nothing", th: "ไม่มีไฟล์: พิมพ์ No data file และไม่เขียนไฟล์" },
        pre: 'import os\nos.remove("marks.csv")',
        code: 'import os\nassert __stdout__.strip() == "No data file", f"printed {__stdout__.strip()!r}"\nassert not os.path.exists("report.txt"), "report.txt should not be written"',
        hidden: true,
      },
    ],
    mustUse: [
      { key: "Try", label: { en: "try / except", th: "try / except" } },
      { key: "With", label: { en: "a with-statement", th: "คำสั่ง with" } },
    ],
    optimalLines: 22,
    reference: REPORT_REF,
    wrongs: [
      // no FileNotFoundError handling: crashes when marks.csv is missing
      'with open("marks.csv") as f:\n    rows = f.read().splitlines()[1:]\ngood = []\nskipped = 0\nfor row in rows:\n    try:\n        name, score = row.split(",")\n        good.append((name, int(score)))\n    except ValueError:\n        skipped += 1\ntop = max(good, key=lambda pair: pair[1])\naverage = sum(score for name, score in good) / len(good)\nwith open("report.txt", "w") as out:\n    out.write(f"Students: {len(good)}\\n")\n    out.write(f"Average: {average:.1f}\\n")\n    out.write(f"Top: {top[0]} ({top[1]})\\n")\n    out.write(f"Skipped: {skipped}\\n")\nprint("Report saved")\n',
      // indexes parts[1]: a row with no comma raises IndexError, which is not caught
      'try:\n    with open("marks.csv") as f:\n        rows = f.read().splitlines()[1:]\nexcept FileNotFoundError:\n    print("No data file")\nelse:\n    good = []\n    skipped = 0\n    for row in rows:\n        parts = row.split(",")\n        try:\n            good.append((parts[0], int(parts[1])))\n        except ValueError:\n            skipped += 1\n    top = max(good, key=lambda pair: pair[1])\n    average = sum(score for name, score in good) / len(good)\n    with open("report.txt", "w") as out:\n        out.write(f"Students: {len(good)}\\n")\n        out.write(f"Average: {average:.1f}\\n")\n        out.write(f"Top: {top[0]} ({top[1]})\\n")\n        out.write(f"Skipped: {skipped}\\n")\n    print("Report saved")\n',
      // forgets to skip the header, so it counts as a skipped row
      'try:\n    with open("marks.csv") as f:\n        rows = f.read().splitlines()\nexcept FileNotFoundError:\n    print("No data file")\nelse:\n    good = []\n    skipped = 0\n    for row in rows:\n        try:\n            name, score = row.split(",")\n            good.append((name, int(score)))\n        except ValueError:\n            skipped += 1\n    top = max(good, key=lambda pair: pair[1])\n    average = sum(score for name, score in good) / len(good)\n    with open("report.txt", "w") as out:\n        out.write(f"Students: {len(good)}\\n")\n        out.write(f"Average: {average:.1f}\\n")\n        out.write(f"Top: {top[0]} ({top[1]})\\n")\n        out.write(f"Skipped: {skipped}\\n")\n    print("Report saved")\n',
    ],
    intro: {
      en: "Boss time! The class teacher's marks file is messy. Clean it, sum it up, and save a report.",
      th: "ด่านบอส! ไฟล์คะแนนของครูประจำชั้นเละมาก ทำความสะอาด สรุปผล แล้วบันทึกรายงาน",
    },
    win: { en: "A clean report from messy data. That's real data work!", th: "ได้รายงานสะอาดจากข้อมูลเละๆ นี่แหละงานข้อมูลตัวจริง!" },
    lesson: {
      en: "Read with try, clean each row with try, then write a summary. Programs must survive bad data.",
      th: "อ่านไฟล์ใน try ทำความสะอาดทีละแถวใน try แล้วเขียนสรุป โปรแกรมต้องรอดจากข้อมูลเสียได้",
    },
    hints: [
      { en: "Outer try opens the file. Inner try, inside the loop, splits and converts each row.", th: "try ชั้นนอกเปิดไฟล์ ส่วน try ชั้นในอยู่ในลูป ใช้แยกและแปลงแต่ละแถว" },
      { en: "name, score = row.split(\",\") fails with ValueError for \"Beam\" and for \"Joe,90,A\". Count those as skipped.", th: "name, score = row.split(\",\") จะเกิด ValueError กับ \"Beam\" และ \"Joe,90,A\" ให้นับเป็นแถวที่ข้าม" },
      { en: REPORT_REF.trimEnd(), th: REPORT_REF.trimEnd() },
    ],
  },
];
