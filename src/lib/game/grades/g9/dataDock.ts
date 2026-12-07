// Grade 9 · Island 4 · Data Dock: parse CSV text, mean / median / mode, min / max with the
// row, cleaning messy rows, and a text bar chart (สสวท. ม.3 data processing; KS3 data handling).
import type { CodeLevelData, CodeRequirement } from "../../codeLevels";
import type { Line } from "../../robotLevels";

const code = String.raw;
const same = (s: string): Line => ({ en: s, th: s });
const FUNC: CodeRequirement = { key: "FunctionDef", label: { en: "functions", th: "ฟังก์ชัน" } };

const SPLIT_REF = code`name, subject, score = row.split(",")
print(f"{name} scored {score} in {subject}")
`;

const MENU_REF = code`rows = data.strip().split("\n")[1:]
best_name = ""
best_price = -1
total = 0
for line in rows:
    name, price = line.split(",")
    price = int(price)
    total += price
    if price > best_price:
        best_name, best_price = name, price
print(f"Items: {len(rows)}")
print(f"Average: {total / len(rows):.1f}")
print(f"Most expensive: {best_name} ({best_price})")
`;

const STATS_REF = code`def median(nums):
    s = sorted(nums)
    mid = len(s) // 2
    if len(s) % 2 == 1:
        return s[mid]
    return (s[mid - 1] + s[mid]) / 2


def mode(nums):
    counts = {}
    for x in nums:
        counts[x] = counts.get(x, 0) + 1
    top = max(counts.values())
    return min(x for x in counts if counts[x] == top)
`;

const CLEAN_REF = code`def clean(raw):
    rows = []
    for line in raw.split("\n")[1:]:
        parts = [p.strip() for p in line.split(",")]
        if len(parts) == 2 and parts[0] and parts[1].isdigit():
            rows.append((parts[0], int(parts[1])))
    return rows


def top_row(rows):
    best = rows[0]
    for row in rows:
        if row[1] > best[1]:
            best = row
    return best
`;

const CHART_REF = code`totals = {}
for line in results.strip().split("\n")[1:]:
    parts = [p.strip() for p in line.split(",")]
    if len(parts) != 3 or not parts[2].isdigit():
        continue
    totals[parts[1]] = totals.get(parts[1], 0) + int(parts[2])
ranked = sorted(totals, key=lambda h: (-totals[h], h))
for house in ranked:
    print(f"{house}: {'#' * (totals[house] // 10)} {totals[house]}")
print(f"Winner: {ranked[0]}")
`;

const MESSY = 'raw = "name,score\\n Mali , 78\\n\\nTon,abc\\nPloy,91\\n,50\\nNok, 64 \\n"';

export const DATA_DOCK: CodeLevelData[] = [
  {
    id: "g9-data-01-split",
    title: { en: "One Row of Data", th: "ข้อมูลหนึ่งแถว" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "CSV: values split by commas", th: "CSV: ค่าที่คั่นด้วยจุลภาค" },
      points: [
        { en: "CSV is text where each row is one line, and commas split the values.", th: "CSV คือข้อความที่แต่ละแถวอยู่คนละบรรทัด และใช้จุลภาคคั่นค่า" },
        { en: "row.split(\",\") cuts the text at every comma into a list.", th: "row.split(\",\") ตัดข้อความตรงทุกจุลภาคเป็นลิสต์" },
        { en: "a, b, c = [1, 2, 3] unpacks a list into three variables.", th: "a, b, c = [1, 2, 3] แยกลิสต์ใส่ตัวแปรสามตัว" },
      ],
      example: 'line = "mango,30,kg"\nfruit, price, unit = line.split(",")\nprint(fruit, "costs", price, "per", unit)',
    },
    task: {
      en: "row is made for you, like \"Mali,math,78\" (name, subject, score). Print:\nMali scored 78 in math\nHidden tests use other rows.",
      th: "มี row ให้แล้ว เช่น \"Mali,math,78\" (ชื่อ, วิชา, คะแนน) ให้พิมพ์:\nMali scored 78 in math\nการทดสอบลับใช้แถวอื่นด้วย",
    },
    setup: 'row = "Mali,math,78"',
    starter: "# row is made for you\nprint(row)\n",
    tests: [
      { kind: "io", stdout: "Mali scored 78 in math" },
      { kind: "io", pre: 'row = "Ton,science,92"', stdout: "Ton scored 92 in science", hidden: true },
      { kind: "io", pre: 'row = "Ploy,thai,100"', stdout: "Ploy scored 100 in thai", hidden: true },
    ],
    mustUse: [{ key: "method:split", label: { en: ".split()", th: ".split()" } }],
    optimalLines: 2,
    reference: SPLIT_REF,
    wrongs: [
      'name, subject, score = row.split(" ")\nprint(f"{name} scored {score} in {subject}")\n',
      'name, score, subject = row.split(",")\nprint(f"{name} scored {score} in {subject}")\n',
      'parts = row.split(",")\nprint("Mali scored 78 in math")\n',
    ],
    intro: {
      en: "Welcome to Data Dock! Ships bring data as CSV text. Let's unpack one row.",
      th: "ยินดีต้อนรับสู่ท่าข้อมูล! เรือขนข้อมูลมาเป็นข้อความ CSV มาแกะดูทีละแถวกัน",
    },
    win: { en: "Row unpacked! Every value is in its own box.", th: "แกะแถวเรียบร้อย! ทุกค่าอยู่ในกล่องของตัวเองแล้ว" },
    lesson: {
      en: "split(\",\") turns a CSV row into a list. Unpack it into named variables.",
      th: "split(\",\") เปลี่ยนแถว CSV เป็นลิสต์ แล้วแยกใส่ตัวแปรที่มีชื่อ",
    },
    hints: [
      { en: "The values are split by commas, not spaces.", th: "ค่าถูกคั่นด้วยจุลภาค ไม่ใช่ช่องว่าง" },
      { en: "name, subject, score = row.split(\",\"), then an f-string.", th: "name, subject, score = row.split(\",\") แล้วใช้ f-string" },
      same(SPLIT_REF),
    ],
  },
  {
    id: "g9-data-02-menu",
    title: { en: "Food Stall Stats", th: "สถิติร้านอาหาร" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Many rows: skip the header, then loop", th: "หลายแถว: ข้ามหัวตาราง แล้ววนลูป" },
      points: [
        { en: "data.strip().split(\"\\n\") gives a list of lines.", th: "data.strip().split(\"\\n\") ให้ลิสต์ของบรรทัด" },
        { en: "The first line is the header (column names). [1:] skips it.", th: "บรรทัดแรกคือหัวตาราง (ชื่อคอลัมน์) ใช้ [1:] เพื่อข้าม" },
        { en: "Text from CSV is a string. int(\"40\") turns it into a number.", th: "ข้อความจาก CSV เป็นสตริง int(\"40\") เปลี่ยนเป็นตัวเลข" },
        { en: "To find the max with its row, keep both the name and the price.", th: "หาค่ามากสุดพร้อมแถวของมัน ต้องเก็บทั้งชื่อและราคา" },
      ],
      example: 'text = "team,goals\\nred,3\\nblue,5"\nfor line in text.split("\\n")[1:]:\n    team, goals = line.split(",")\n    print(team, int(goals) * 2)',
    },
    task: {
      en: "data is CSV text: a header line, then dish,price rows. Print:\nItems: 3\nAverage: 50.0\nMost expensive: mango sticky rice (60)\nShow the average with 1 decimal place.",
      th: "data เป็นข้อความ CSV: บรรทัดหัวตาราง แล้วตามด้วยแถว dish,price ให้พิมพ์:\nItems: 3\nAverage: 50.0\nMost expensive: mango sticky rice (60)\nแสดงค่าเฉลี่ยทศนิยม 1 ตำแหน่ง",
    },
    setup: 'data = "dish,price\\nsom tam,40\\npad thai,50\\nmango sticky rice,60"',
    starter: '# data is made for you\nlines = data.split("\\n")\nprint(lines)\n',
    tests: [
      { kind: "io", stdout: "Items: 3\nAverage: 50.0\nMost expensive: mango sticky rice (60)" },
      {
        kind: "io",
        pre: 'data = "dish,price\\nkhao man gai,45\\nboat noodles,35\\ntom yum,120\\nroti,26"',
        stdout: "Items: 4\nAverage: 56.5\nMost expensive: tom yum (120)",
        hidden: true,
      },
      { kind: "io", pre: 'data = "dish,price\\nwater,10\\n"', stdout: "Items: 1\nAverage: 10.0\nMost expensive: water (10)", hidden: true },
    ],
    mustUse: [{ key: "For", label: { en: "a for loop", th: "ลูป for" } }],
    optimalLines: 13,
    reference: MENU_REF,
    wrongs: [
      'rows = data.strip().split("\\n")\nbest_name = ""\nbest_price = -1\ntotal = 0\nfor line in rows:\n    name, price = line.split(",")\n    price = int(price)\n    total += price\n    if price > best_price:\n        best_name, best_price = name, price\nprint(f"Items: {len(rows)}")\nprint(f"Average: {total / len(rows):.1f}")\nprint(f"Most expensive: {best_name} ({best_price})")\n',
      'rows = data.strip().split("\\n")[1:]\nbest_name = ""\nbest_price = -1\ntotal = 0\nfor line in rows:\n    name, price = line.split(",")\n    price = int(price)\n    total += price\n    if price > best_price:\n        best_name, best_price = name, price\nprint(f"Items: {len(rows)}")\nprint(f"Average: {total / 3:.1f}")\nprint(f"Most expensive: {best_name} ({best_price})")\n',
      'rows = data.strip().split("\\n")[1:]\ntotal = 0\nfor line in rows:\n    name, price = line.split(",")\n    price = int(price)\n    total += price\n    best_name, best_price = name, price\nprint(f"Items: {len(rows)}")\nprint(f"Average: {total / len(rows):.1f}")\nprint(f"Most expensive: {best_name} ({best_price})")\n',
    ],
    intro: {
      en: "The night market sent its price list. Count the dishes, find the average, and the priciest one!",
      th: "ตลาดนัดกลางคืนส่งรายการราคามา นับจำนวนเมนู หาค่าเฉลี่ย และเมนูที่แพงที่สุด!",
    },
    win: { en: "Stats ready for every stall!", th: "ได้สถิติของทุกร้านแล้ว!" },
    lesson: {
      en: "Skip the header, convert text to numbers, and keep the row together with the max.",
      th: "ข้ามหัวตาราง แปลงข้อความเป็นตัวเลข และเก็บแถวไว้คู่กับค่ามากสุด",
    },
    hints: [
      { en: "rows = data.strip().split(\"\\n\")[1:] gives only the dish rows.", th: "rows = data.strip().split(\"\\n\")[1:] ได้เฉพาะแถวของเมนู" },
      { en: "In the loop: split, int() the price, add to total, and remember the name when the price beats the best.", th: "ในลูป: split แล้ว int() ราคา บวกเข้า total และจำชื่อไว้เมื่อราคามากกว่าค่าที่ดีที่สุด" },
      same(MENU_REF),
    ],
  },
  {
    id: "g9-data-03-stats",
    title: { en: "Middle and Most", th: "ตรงกลางและบ่อยที่สุด" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Median and mode", th: "มัธยฐานและฐานนิยม" },
      points: [
        { en: "Median: sort the numbers and take the middle one.", th: "มัธยฐาน: เรียงตัวเลขแล้วเอาตัวตรงกลาง" },
        { en: "With an even count, the median is the average of the two middle numbers.", th: "ถ้ามีจำนวนคู่ มัธยฐานคือค่าเฉลี่ยของสองตัวตรงกลาง" },
        { en: "sorted(nums) makes a sorted copy. nums.sort() changes the original list!", th: "sorted(nums) สร้างสำเนาที่เรียงแล้ว ส่วน nums.sort() เปลี่ยนลิสต์ต้นฉบับ!" },
        { en: "Mode: the value that appears most often. Count with a dict.", th: "ฐานนิยม: ค่าที่ปรากฏบ่อยที่สุด นับด้วยดิกชันนารี" },
      ],
      example: "nums = [5, 1, 4]\ns = sorted(nums)\nprint(s, nums)     # [1, 4, 5] [5, 1, 4]\nprint(s[len(s) // 2])  # 4",
    },
    task: {
      en: "Write median(nums) and mode(nums). Do not change the list you are given. If two values tie for the mode, return the smaller one.",
      th: "เขียน median(nums) และ mode(nums) ห้ามแก้ลิสต์ที่ได้รับมา ถ้ามีสองค่าเสมอกันในฐานนิยม ให้คืนค่าตัวที่น้อยกว่า",
    },
    starter: "def median(nums):\n    return nums[len(nums) // 2]\n\n\ndef mode(nums):\n    return nums[0]\n",
    tests: [
      { kind: "call", call: "median([3, 1, 2])", expect: "2" },
      { kind: "call", call: "median([4, 1, 3, 2])", expect: "2.5" },
      { kind: "call", call: "mode([2, 3, 3, 5])", expect: "3" },
      { kind: "call", call: "median([10, 2, 8, 4, 6, 12])", expect: "7.0", hidden: true },
      { kind: "call", call: "mode([5, 1, 5, 1, 9])", expect: "1", hidden: true },
      {
        kind: "assert",
        label: { en: "median() does not change the list", th: "median() ไม่เปลี่ยนลิสต์ต้นฉบับ" },
        code: 'nums = [3, 1, 2]\nmedian(nums)\nassert nums == [3, 1, 2], f"the list changed to {nums}"',
        hidden: true,
      },
    ],
    mustUse: [FUNC],
    mustNotUse: [{ key: "import:statistics", label: { en: "statistics (build them yourself)", th: "statistics (สร้างเองนะ)" } }],
    optimalLines: 12,
    reference: STATS_REF,
    wrongs: [
      "def median(nums):\n    s = nums\n    mid = len(s) // 2\n    if len(s) % 2 == 1:\n        return s[mid]\n    return (s[mid - 1] + s[mid]) / 2\n\n\ndef mode(nums):\n    counts = {}\n    for x in nums:\n        counts[x] = counts.get(x, 0) + 1\n    top = max(counts.values())\n    return min(x for x in counts if counts[x] == top)\n",
      "def median(nums):\n    nums.sort()\n    mid = len(nums) // 2\n    if len(nums) % 2 == 1:\n        return nums[mid]\n    return (nums[mid - 1] + nums[mid]) / 2\n\n\ndef mode(nums):\n    counts = {}\n    for x in nums:\n        counts[x] = counts.get(x, 0) + 1\n    top = max(counts.values())\n    return min(x for x in counts if counts[x] == top)\n",
      "def median(nums):\n    s = sorted(nums)\n    mid = len(s) // 2\n    if len(s) % 2 == 1:\n        return s[mid]\n    return (s[mid - 1] + s[mid]) / 2\n\n\ndef mode(nums):\n    counts = {}\n    for x in nums:\n        counts[x] = counts.get(x, 0) + 1\n    return max(counts, key=counts.get)\n",
    ],
    intro: {
      en: "The class measured their reading minutes. Find the middle value and the most common one!",
      th: "ห้องเรียนจดเวลาอ่านหนังสือของทุกคน หาค่าตรงกลางและค่าที่พบบ่อยที่สุดกัน!",
    },
    win: { en: "Median and mode, built by you!", th: "สร้างมัธยฐานและฐานนิยมได้เองแล้ว!" },
    lesson: {
      en: "Median needs sorted data (use a copy). Mode needs counting. Each tells a different story.",
      th: "มัธยฐานต้องใช้ข้อมูลที่เรียงแล้ว (ใช้สำเนา) ฐานนิยมต้องนับ แต่ละค่าบอกเรื่องราวต่างกัน",
    },
    hints: [
      { en: "s = sorted(nums) keeps nums safe. mid = len(s) // 2.", th: "s = sorted(nums) ทำให้ nums ไม่เปลี่ยน และ mid = len(s) // 2" },
      { en: "Mode: count into a dict, find top = max(counts.values()), then the smallest key with that count.", th: "ฐานนิยม: นับใส่ดิกชันนารี หา top = max(counts.values()) แล้วหาคีย์ที่น้อยที่สุดที่มีจำนวนนั้น" },
      same(STATS_REF),
    ],
  },
  {
    id: "g9-data-04-clean",
    title: { en: "Messy Scoresheet", th: "ใบคะแนนเลอะเทอะ" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Cleaning data", th: "การทำความสะอาดข้อมูล" },
      points: [
        { en: "Real data is messy: extra spaces, blank lines, typos.", th: "ข้อมูลจริงเลอะเทอะ: มีช่องว่างเกิน บรรทัดว่าง พิมพ์ผิด" },
        { en: "\" Mali \".strip() removes spaces at both ends: \"Mali\".", th: "\" Mali \".strip() ลบช่องว่างหัวท้าย: \"Mali\"" },
        { en: "\"78\".isdigit() is True. \"abc\".isdigit() is False. Check before int()!", th: "\"78\".isdigit() เป็น True ส่วน \"abc\".isdigit() เป็น False ตรวจก่อนใช้ int()!" },
        { en: "Skip bad rows instead of crashing. Keep only the good ones.", th: "ข้ามแถวที่เสียแทนที่จะพัง เก็บเฉพาะแถวที่ดี" },
      ],
      example: 'cells = [" 5 ", "x", "12"]\ngood = []\nfor c in cells:\n    c = c.strip()\n    if c.isdigit():\n        good.append(int(c))\nprint(good)  # [5, 12]',
    },
    task: {
      en: "raw is a messy CSV (header name,score). Write clean(raw): return a list of (name, score) tuples. Strip spaces. Skip blank rows, rows without a name, rows with the wrong number of values, and scores that are not whole numbers. Then write top_row(rows): return the row with the highest score (the first one if tied).",
      th: "raw เป็น CSV ที่เลอะเทอะ (หัวตาราง name,score) เขียน clean(raw): คืนลิสต์ของทูเพิล (name, score) ตัดช่องว่างออก ข้ามแถวว่าง แถวที่ไม่มีชื่อ แถวที่มีจำนวนค่าผิด และคะแนนที่ไม่ใช่จำนวนเต็ม แล้วเขียน top_row(rows): คืนแถวที่คะแนนสูงสุด (ถ้าเสมอ เอาแถวแรก)",
    },
    setup: MESSY,
    starter: 'def clean(raw):\n    rows = []\n    # strip, check, keep the good rows\n    return rows\n\n\ndef top_row(rows):\n    return rows[0]\n',
    tests: [
      { kind: "call", call: "clean(raw)", expect: '[("Mali", 78), ("Ploy", 91), ("Nok", 64)]' },
      { kind: "call", call: "top_row(clean(raw))", expect: '("Ploy", 91)' },
      {
        kind: "call",
        pre: 'raw = "name,score\\nBeam,55\\n  \\nFah,  88\\nKorn,7x\\nMint,88,extra\\n"',
        call: "clean(raw)",
        expect: '[("Beam", 55), ("Fah", 88)]',
        hidden: true,
      },
      { kind: "call", call: 'top_row([("A", 5), ("B", 9), ("C", 9)])', expect: '("B", 9)', hidden: true },
      { kind: "call", call: 'clean("name,score\\n")', expect: "[]", hidden: true },
    ],
    mustUse: [FUNC, { key: "method:strip", label: { en: ".strip()", th: ".strip()" } }],
    optimalLines: 13,
    reference: CLEAN_REF,
    wrongs: [
      'def clean(raw):\n    rows = []\n    for line in raw.split("\\n")[1:]:\n        parts = line.split(",")\n        if len(parts) == 2 and parts[0].strip() and parts[1].strip().isdigit():\n            rows.append((parts[0], int(parts[1])))\n    return rows\n\n\ndef top_row(rows):\n    best = rows[0]\n    for row in rows:\n        if row[1] > best[1]:\n            best = row\n    return best\n',
      'def clean(raw):\n    rows = []\n    for line in raw.split("\\n")[1:]:\n        parts = [p.strip() for p in line.split(",")]\n        if len(parts) == 2 and parts[0]:\n            rows.append((parts[0], int(parts[1])))\n    return rows\n\n\ndef top_row(rows):\n    best = rows[0]\n    for row in rows:\n        if row[1] > best[1]:\n            best = row\n    return best\n',
      'def clean(raw):\n    rows = []\n    for line in raw.split("\\n")[1:]:\n        parts = [p.strip() for p in line.split(",")]\n        if len(parts) == 2 and parts[0] and parts[1].isdigit():\n            rows.append((parts[0], int(parts[1])))\n    return rows\n\n\ndef top_row(rows):\n    best = rows[0]\n    for row in rows:\n        if row[1] >= best[1]:\n            best = row\n    return best\n',
    ],
    intro: {
      en: "The football scoresheet got rained on! Clean it up before you find the top scorer.",
      th: "ใบคะแนนฟุตบอลโดนฝนเปียก! ทำความสะอาดข้อมูลก่อนหาคนที่คะแนนสูงสุด",
    },
    win: { en: "Clean data, and the right top scorer!", th: "ข้อมูลสะอาด และได้คนคะแนนสูงสุดที่ถูกต้อง!" },
    lesson: {
      en: "Clean before you count: strip, check, skip bad rows. Garbage in means garbage out.",
      th: "ทำความสะอาดก่อนนับ: ตัดช่องว่าง ตรวจ ข้ามแถวเสีย ข้อมูลขยะเข้า ผลลัพธ์ก็เป็นขยะ",
    },
    hints: [
      { en: "parts = [p.strip() for p in line.split(\",\")] strips every value.", th: "parts = [p.strip() for p in line.split(\",\")] ตัดช่องว่างทุกค่า" },
      { en: "Keep a row only if len(parts) == 2 and parts[0] and parts[1].isdigit(). In top_row, change best only with >.", th: "เก็บแถวเมื่อ len(parts) == 2 and parts[0] and parts[1].isdigit() เท่านั้น ใน top_row เปลี่ยน best เฉพาะเมื่อ >" },
      same(CLEAN_REF),
    ],
  },
  {
    id: "g9-data-05-chart",
    title: { en: "Sports Day Chart", th: "กราฟกีฬาสี" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "From raw data to a chart", th: "จากข้อมูลดิบสู่กราฟ" },
      points: [
        { en: "Pipeline: split rows → clean → total with a dict → sort → draw.", th: "ขั้นตอน: แยกแถว → ทำความสะอาด → รวมด้วยดิกชันนารี → เรียง → วาด" },
        { en: "\"#\" * 6 draws a bar: ######", th: "\"#\" * 6 วาดแท่ง: ######" },
        { en: "sorted(d, key=lambda k: (-d[k], k)) sorts big to small, ties A to Z.", th: "sorted(d, key=lambda k: (-d[k], k)) เรียงจากมากไปน้อย ถ้าเสมอเรียง A ถึง Z" },
        { en: "continue skips the rest of the loop for a bad row.", th: "continue ข้ามส่วนที่เหลือของลูปสำหรับแถวที่เสีย" },
      ],
      example: 'sales = {"tea": 25, "coffee": 40}\nfor k in sorted(sales, key=lambda k: -sales[k]):\n    print(k, "*" * (sales[k] // 5))',
    },
    task: {
      en: "results is CSV text (event,house,points). Some rows are messy: skip blank rows, rows without 3 values, and points that are not whole numbers. Strip spaces. Add up each house's points. Print houses from most to fewest points (ties A to Z), one # per 10 points:\nblue: ###### 60\nThen: Winner: blue",
      th: "results เป็นข้อความ CSV (event,house,points) บางแถวเลอะเทอะ: ข้ามแถวว่าง แถวที่ไม่ครบ 3 ค่า และคะแนนที่ไม่ใช่จำนวนเต็ม ตัดช่องว่างออก รวมคะแนนของแต่ละสี พิมพ์สีจากคะแนนมากไปน้อย (ถ้าเสมอเรียง A ถึง Z) # หนึ่งตัวต่อ 10 คะแนน:\nblue: ###### 60\nแล้วพิมพ์: Winner: blue",
    },
    setup:
      'results = "event,house,points\\nrun, red, 30\\nrun, blue, 20\\nswim,green,25\\n\\nswim, red ,x\\nrelay,blue,40\\nrelay,green,15\\njump,red,20\\n"',
    starter: '# results is made for you\ntotals = {}\nfor line in results.split("\\n"):\n    print(line)\n',
    tests: [
      { kind: "io", stdout: "blue: ###### 60\nred: ##### 50\ngreen: #### 40\nWinner: blue" },
      {
        kind: "io",
        pre: 'results = "event,house,points\\nfootball,yellow,35\\nfootball, purple ,35\\n\\nchess,yellow,abc\\nart,purple,10\\nart,yellow,10\\n"',
        stdout: "purple: #### 45\nyellow: #### 45\nWinner: purple",
        hidden: true,
      },
      { kind: "io", pre: 'results = "event,house,points\\nrun,red,8\\nrun,blue,12"', stdout: "blue: # 12\nred:  8\nWinner: blue", hidden: true },
    ],
    mustUse: [
      { key: "For", label: { en: "a for loop", th: "ลูป for" } },
      { key: "method:strip", label: { en: ".strip()", th: ".strip()" } },
    ],
    optimalLines: 10,
    reference: CHART_REF,
    wrongs: [
      'totals = {}\nfor line in results.strip().split("\\n")[1:]:\n    parts = line.split(",")\n    if len(parts) != 3 or not parts[2].strip().isdigit():\n        continue\n    totals[parts[1]] = totals.get(parts[1], 0) + int(parts[2])\nranked = sorted(totals, key=lambda h: (-totals[h], h))\nfor house in ranked:\n    print(f"{house}: {\'#\' * (totals[house] // 10)} {totals[house]}")\nprint(f"Winner: {ranked[0]}")\n',
      'totals = {}\nfor line in results.strip().split("\\n")[1:]:\n    parts = [p.strip() for p in line.split(",")]\n    if len(parts) != 3 or not parts[2].isdigit():\n        continue\n    totals[parts[1]] = totals.get(parts[1], 0) + int(parts[2])\nranked = sorted(totals, key=lambda h: (totals[h], h))\nfor house in ranked:\n    print(f"{house}: {\'#\' * (totals[house] // 10)} {totals[house]}")\nprint(f"Winner: {ranked[0]}")\n',
      'totals = {}\nfor line in results.strip().split("\\n")[1:]:\n    parts = [p.strip() for p in line.split(",")]\n    if len(parts) != 3 or not parts[2].isdigit():\n        continue\n    totals[parts[1]] = totals.get(parts[1], 0) + int(parts[2])\nranked = sorted(totals, key=lambda h: -totals[h])\nfor house in ranked:\n    print(f"{house}: {\'#\' * (totals[house] // 10)} {totals[house]}")\nprint(f"Winner: {ranked[0]}")\n',
    ],
    intro: {
      en: "Boss time! Sports day results came in, messy and mixed up. Turn them into a clear chart!",
      th: "ด่านบอส! ผลกีฬาสีส่งมาแล้ว ทั้งเลอะทั้งปนกัน เปลี่ยนให้เป็นกราฟที่อ่านง่าย!",
    },
    win: { en: "A clean chart and a fair winner. Data scientist!", th: "กราฟสวยและได้ผู้ชนะที่ยุติธรรม นักวิทยาศาสตร์ข้อมูลตัวจริง!" },
    lesson: {
      en: "Real data work is a pipeline: parse, clean, total, sort, then show it clearly.",
      th: "งานข้อมูลจริงคือขั้นตอนต่อเนื่อง: แยก ทำความสะอาด รวม เรียง แล้วแสดงให้ชัดเจน",
    },
    hints: [
      { en: "Skip the header with [1:]. Strip every part. If len(parts) != 3 or the points are not digits, continue.", th: "ข้ามหัวตารางด้วย [1:] ตัดช่องว่างทุกส่วน ถ้า len(parts) != 3 หรือคะแนนไม่ใช่ตัวเลข ให้ continue" },
      { en: "ranked = sorted(totals, key=lambda h: (-totals[h], h)). Bars: \"#\" * (points // 10).", th: "ranked = sorted(totals, key=lambda h: (-totals[h], h)) แท่งกราฟ: \"#\" * (points // 10)" },
      same(CHART_REF),
    ],
  },
];
