// Grade 9 · Island 1 · Dictionary Delta: dicts, keys/values/items, counting with dicts,
// lookup tables, nested dicts (สสวท. ม.3 data structures; KS3→GCSE records / key-value data).
import type { CodeLevelData } from "../../codeLevels";
import type { Line } from "../../robotLevels";

const code = String.raw;
const same = (s: string): Line => ({ en: s, th: s });

const LOOKUP_REF = code`if dish in menu:
    print(f"{dish} costs {menu[dish]} baht")
else:
    print(f"Sorry, no {dish} today")
`;

const STOCK_REF = code`for item, qty in deliveries:
    stock[item] = stock.get(item, 0) + qty
for item, count in stock.items():
    print(f"{item}: {count}")
`;

const COUNT_REF = code`def count_words(text):
    counts = {}
    for word in text.lower().split():
        counts[word] = counts.get(word, 0) + 1
    return counts
`;

const WINNER_REF = code`def winner(votes):
    counts = {}
    for v in votes:
        counts[v] = counts.get(v, 0) + 1
    best = None
    for name in sorted(counts):
        if best is None or counts[name] > counts[best]:
            best = name
    return (best, counts[best])
`;

const REPORT_REF = code`top = None
for name, marks in grades.items():
    avg = sum(marks.values()) / len(marks)
    best = max(marks, key=marks.get)
    print(f"{name}: average {avg:.1f}, best {best}")
    if top is None or avg > top[1]:
        top = (name, avg)
print(f"Top student: {top[0]}")
`;

export const DICTIONARY_DELTA: CodeLevelData[] = [
  {
    id: "g9-dicts-01-lookup",
    title: { en: "Menu Lookup", th: "ค้นเมนู" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "A dictionary maps keys to values", th: "ดิกชันนารีจับคู่คีย์กับค่า" },
      points: [
        { en: "A dict stores pairs: {\"key\": value}. Look a value up with d[key].", th: "ดิกชันนารีเก็บเป็นคู่ {\"คีย์\": ค่า} ดูค่าได้ด้วย d[คีย์]" },
        { en: "Looking up a key that is not there crashes with KeyError.", th: "ถ้าค้นคีย์ที่ไม่มีอยู่ จะพังด้วย KeyError" },
        { en: "Check first with: if key in d:", th: "ตรวจก่อนด้วย if คีย์ in d:" },
      ],
      example: 'capitals = {"Thailand": "Bangkok", "Japan": "Tokyo"}\ncountry = "Japan"\nif country in capitals:\n    print(capitals[country])',
    },
    task: {
      en: "menu and dish are made for you. If dish is on the menu, print:\nsom tam costs 40 baht\nIf not, print:\nSorry, no <dish> today\nHidden tests use other dishes and menus.",
      th: "มี menu และ dish ให้แล้ว ถ้า dish อยู่ในเมนู ให้พิมพ์:\nsom tam costs 40 baht\nถ้าไม่มี ให้พิมพ์:\nSorry, no <dish> today\nการทดสอบลับใช้เมนูและอาหารอื่นด้วย",
    },
    setup: 'menu = {"pad thai": 50, "som tam": 40, "mango sticky rice": 60}\ndish = "som tam"',
    starter: "# menu and dish are made for you\nprint(menu)\n",
    tests: [
      { kind: "io", stdout: "som tam costs 40 baht" },
      { kind: "io", pre: 'dish = "mango sticky rice"', stdout: "mango sticky rice costs 60 baht", hidden: true },
      { kind: "io", pre: 'dish = "pizza"', stdout: "Sorry, no pizza today", hidden: true },
      { kind: "io", pre: 'menu = {"khao man gai": 45}\ndish = "khao man gai"', stdout: "khao man gai costs 45 baht", hidden: true },
    ],
    optimalLines: 4,
    reference: LOOKUP_REF,
    wrongs: [
      'print(f"{dish} costs {menu[dish]} baht")\n',
      'if dish in menu:\n    print(f"{dish} costs 40 baht")\nelse:\n    print(f"Sorry, no {dish} today")\n',
      'print(f"{dish} costs {menu.get(dish)} baht")\n',
    ],
    intro: {
      en: "Welcome to Dictionary Delta! The noodle boat needs a price checker for its menu.",
      th: "ยินดีต้อนรับสู่สามเหลี่ยมปากแม่น้ำดิกชันนารี! เรือก๋วยเตี๋ยวอยากได้ตัวเช็กราคาเมนู",
    },
    win: { en: "Prices found, and no crash for missing dishes!", th: "หาราคาเจอ และไม่พังเมื่อไม่มีเมนูนั้น!" },
    lesson: {
      en: "d[key] looks up a value. Check key in d first, so a missing key does not crash.",
      th: "d[คีย์] ใช้ดูค่า ตรวจ คีย์ in d ก่อน คีย์ที่ไม่มีจะได้ไม่ทำให้พัง",
    },
    hints: [
      { en: "What happens with menu[\"pizza\"]? Check with if dish in menu: first.", th: "menu[\"pizza\"] จะเกิดอะไรขึ้น? ตรวจด้วย if dish in menu: ก่อน" },
      { en: "Inside the if, print menu[dish]. In the else, print the sorry line.", th: "ใน if พิมพ์ menu[dish] ส่วนใน else พิมพ์ประโยคขอโทษ" },
      same(LOOKUP_REF),
    ],
  },
  {
    id: "g9-dicts-02-stock",
    title: { en: "Delivery Day", th: "วันส่งของ" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Adding and updating keys", th: "เพิ่มและแก้ไขคีย์" },
      points: [
        { en: "d[key] = value adds a new key, or replaces the old value.", th: "d[คีย์] = ค่า เพิ่มคีย์ใหม่ หรือแทนค่าเดิม" },
        { en: "d.get(key, 0) gives the value, or 0 if the key is missing.", th: "d.get(คีย์, 0) ให้ค่า หรือให้ 0 ถ้าไม่มีคีย์นั้น" },
        { en: "for key, value in d.items(): visits every pair in the order they were added.", th: "for คีย์, ค่า in d.items(): วนทุกคู่ตามลำดับที่เพิ่มเข้าไป" },
      ],
      example: 'scores = {"red": 10}\nscores["red"] = scores.get("red", 0) + 5\nscores["blue"] = scores.get("blue", 0) + 3\nfor team, pts in scores.items():\n    print(team, pts)',
    },
    task: {
      en: "stock and deliveries are made for you. Add every delivery to stock. New items start at 0. Then print each item like:\negg: 40",
      th: "มี stock และ deliveries ให้แล้ว เพิ่มของที่ส่งมาทุกรายการลงใน stock ของใหม่เริ่มที่ 0 แล้วพิมพ์ทุกรายการแบบนี้:\negg: 40",
    },
    setup: 'stock = {"egg": 30, "rice": 12}\ndeliveries = [("egg", 10), ("milk", 6), ("rice", 3)]',
    starter: "# stock and deliveries are made for you\nfor item, qty in deliveries:\n    print(item)\n",
    tests: [
      { kind: "io", stdout: "egg: 40\nrice: 15\nmilk: 6" },
      { kind: "io", pre: 'stock = {"tofu": 5}\ndeliveries = [("tofu", 5), ("tofu", 2), ("chili", 20)]', stdout: "tofu: 12\nchili: 20", hidden: true },
      { kind: "io", pre: 'stock = {"noodles": 8, "basil": 0}\ndeliveries = []', stdout: "noodles: 8\nbasil: 0", hidden: true },
    ],
    mustUse: [{ key: "For", label: { en: "a for loop", th: "ลูป for" } }],
    optimalLines: 4,
    reference: STOCK_REF,
    wrongs: [
      'for item, qty in deliveries:\n    stock[item] = qty\nfor item, count in stock.items():\n    print(f"{item}: {count}")\n',
      'for item, qty in deliveries:\n    stock[item] += qty\nfor item, count in stock.items():\n    print(f"{item}: {count}")\n',
      'for item, qty in deliveries:\n    stock[item] = stock.get(item, 0) + qty\n    print(f"{item}: {stock[item]}")\n',
    ],
    intro: {
      en: "The delta market shop gets deliveries today. Keep the stock list right!",
      th: "ร้านในตลาดริมน้ำได้ของมาส่งวันนี้ ช่วยทำบัญชีของในร้านให้ถูกต้องนะ!",
    },
    win: { en: "Every box is counted!", th: "นับของครบทุกกล่องแล้ว!" },
    lesson: {
      en: "d.get(key, 0) + n adds to a value safely, even for a brand-new key.",
      th: "d.get(คีย์, 0) + n บวกค่าเพิ่มได้อย่างปลอดภัย แม้เป็นคีย์ใหม่",
    },
    hints: [
      { en: "stock[\"milk\"] does not exist yet. stock[\"milk\"] += 6 would crash.", th: "stock[\"milk\"] ยังไม่มี ถ้าเขียน stock[\"milk\"] += 6 จะพัง" },
      { en: "Use stock[item] = stock.get(item, 0) + qty, then loop over stock.items().", th: "ใช้ stock[item] = stock.get(item, 0) + qty แล้ววนลูป stock.items()" },
      same(STOCK_REF),
    ],
  },
  {
    id: "g9-dicts-03-count",
    title: { en: "Word Counter", th: "ตัวนับคำ" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Counting with a dictionary", th: "นับด้วยดิกชันนารี" },
      points: [
        { en: "Start with an empty dict: counts = {}", th: "เริ่มจากดิกชันนารีว่าง: counts = {}" },
        { en: "For each thing, add 1: counts[x] = counts.get(x, 0) + 1", th: "เจอของแต่ละชิ้น บวก 1: counts[x] = counts.get(x, 0) + 1" },
        { en: "text.lower() makes capitals small. text.split() cuts text into words.", th: "text.lower() ทำให้เป็นตัวพิมพ์เล็ก text.split() ตัดข้อความเป็นคำ" },
      ],
      example: 'letters = {}\nfor ch in "banana":\n    letters[ch] = letters.get(ch, 0) + 1\nprint(letters)  # {\'b\': 1, \'a\': 3, \'n\': 2}',
    },
    task: {
      en: "Write count_words(text). Return a dict of how many times each word appears. Ignore capitals: \"Go\" and \"go\" are the same word.",
      th: "เขียน count_words(text) คืนค่าดิกชันนารีที่บอกว่าแต่ละคำปรากฏกี่ครั้ง ไม่สนตัวพิมพ์ใหญ่: \"Go\" กับ \"go\" คือคำเดียวกัน",
    },
    starter: "def count_words(text):\n    counts = {}\n    # count each word here\n    return counts\n",
    tests: [
      { kind: "call", call: 'count_words("go go thailand go")', expect: '{"go": 3, "thailand": 1}' },
      { kind: "call", call: 'count_words("Som Tam som tam")', expect: '{"som": 2, "tam": 2}', hidden: true },
      { kind: "call", call: 'count_words("")', expect: "{}", hidden: true },
      { kind: "call", call: 'count_words("one  two   one")', expect: '{"one": 2, "two": 1}', hidden: true },
    ],
    mustUse: [
      { key: "FunctionDef", label: { en: "a function", th: "ฟังก์ชัน" } },
      { key: "For", label: { en: "a for loop", th: "ลูป for" } },
    ],
    mustNotUse: [
      { key: "import:collections", label: { en: "collections (count it yourself)", th: "collections (นับเองนะ)" } },
      { key: "method:count", label: { en: ".count() (use the dict)", th: ".count() (ใช้ดิกชันนารี)" } },
    ],
    optimalLines: 5,
    reference: COUNT_REF,
    wrongs: [
      "def count_words(text):\n    counts = {}\n    for word in text.split():\n        counts[word] = counts.get(word, 0) + 1\n    return counts\n",
      "def count_words(text):\n    counts = {}\n    for word in text.lower().split():\n        counts[word] = 1\n    return counts\n",
      'def count_words(text):\n    counts = {}\n    for word in text.lower().split(" "):\n        counts[word] = counts.get(word, 0) + 1\n    return counts\n',
    ],
    intro: {
      en: "The school radio wants to know which words fans shout most at the football match!",
      th: "เสียงตามสายของโรงเรียนอยากรู้ว่าแฟนบอลตะโกนคำไหนบ่อยที่สุด!",
    },
    win: { en: "Every word is counted!", th: "นับครบทุกคำแล้ว!" },
    lesson: {
      en: "Counting pattern: counts[x] = counts.get(x, 0) + 1 inside a loop.",
      th: "รูปแบบการนับ: counts[x] = counts.get(x, 0) + 1 ภายในลูป",
    },
    hints: [
      { en: "Loop over text.lower().split(). Each word adds 1 to its count.", th: "วนลูป text.lower().split() แต่ละคำบวก 1 ให้จำนวนของมัน" },
      { en: "split() with no argument also handles many spaces and empty text.", th: "split() แบบไม่ใส่อะไร จัดการช่องว่างหลายตัวและข้อความว่างได้ด้วย" },
      same(COUNT_REF),
    ],
  },
  {
    id: "g9-dicts-04-vote",
    title: { en: "Sports Day Vote", th: "โหวตกีฬาสี" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Finding the biggest count", th: "หาจำนวนที่มากที่สุด" },
      points: [
        { en: "Count first with a dict, then look for the biggest value.", th: "นับด้วยดิกชันนารีก่อน แล้วค่อยหาค่าที่มากที่สุด" },
        { en: "sorted(d) gives the keys in A to Z order.", th: "sorted(d) ให้คีย์เรียงตาม A ถึง Z" },
        { en: "Use > (not >=) so the first one found keeps a tie.", th: "ใช้ > (ไม่ใช่ >=) ตัวแรกที่เจอจะได้ชนะเมื่อเสมอ" },
        { en: "A function can return two things as a tuple: return (a, b)", th: "ฟังก์ชันคืนค่าสองอย่างเป็นทูเพิลได้: return (a, b)" },
      ],
      example: 'ages = {"Ton": 14, "Mali": 15, "Ploy": 15}\noldest = None\nfor name in sorted(ages):\n    if oldest is None or ages[name] > ages[oldest]:\n        oldest = name\nprint(oldest)  # Mali',
    },
    task: {
      en: "Write winner(votes). votes is a list of colours. Return (colour, number_of_votes) for the colour with the most votes. In a tie, the colour first in A to Z order wins.",
      th: "เขียน winner(votes) โดย votes เป็นลิสต์ของสี คืนค่า (สี, จำนวนโหวต) ของสีที่ได้โหวตมากที่สุด ถ้าเสมอ สีที่มาก่อนตามลำดับ A ถึง Z ชนะ",
    },
    starter: "def winner(votes):\n    counts = {}\n    # count, then find the winner\n    return (votes[0], 1)\n",
    tests: [
      { kind: "call", call: 'winner(["red", "blue", "red", "green"])', expect: '("red", 2)' },
      { kind: "call", call: 'winner(["blue", "red"])', expect: '("blue", 1)' },
      { kind: "call", call: 'winner(["yellow", "yellow", "green", "green", "green"])', expect: '("green", 3)', hidden: true },
      { kind: "call", call: 'winner(["red", "blue", "blue", "red", "green"])', expect: '("blue", 2)', hidden: true },
    ],
    mustUse: [{ key: "FunctionDef", label: { en: "a function", th: "ฟังก์ชัน" } }],
    mustNotUse: [
      { key: "import:collections", label: { en: "collections (count it yourself)", th: "collections (นับเองนะ)" } },
      { key: "method:count", label: { en: ".count() (use the dict)", th: ".count() (ใช้ดิกชันนารี)" } },
    ],
    optimalLines: 9,
    reference: WINNER_REF,
    wrongs: [
      "def winner(votes):\n    counts = {}\n    for v in votes:\n        counts[v] = counts.get(v, 0) + 1\n    best = votes[0]\n    for name in counts:\n        if counts[name] > counts[best]:\n            best = name\n    return (best, counts[best])\n",
      "def winner(votes):\n    counts = {}\n    for v in votes:\n        counts[v] = counts.get(v, 0) + 1\n    best = max(counts)\n    return (best, counts[best])\n",
      "def winner(votes):\n    counts = {}\n    for v in votes:\n        counts[v] = counts.get(v, 0) + 1\n    best = None\n    for name in sorted(counts):\n        if best is None or counts[name] >= counts[best]:\n            best = name\n    return (best, counts[best])\n",
    ],
    intro: {
      en: "Students vote for the sports day colour. Count the votes fairly, even when there is a tie!",
      th: "นักเรียนโหวตเลือกสีประจำกีฬาสี นับคะแนนให้ยุติธรรม แม้คะแนนจะเสมอกัน!",
    },
    win: { en: "A fair winner every time!", th: "ได้ผู้ชนะที่ยุติธรรมทุกครั้ง!" },
    lesson: {
      en: "Count with a dict, then scan the keys in a fixed order with > to pick one fair winner.",
      th: "นับด้วยดิกชันนารี แล้วไล่ดูคีย์ตามลำดับที่แน่นอนด้วย > เพื่อเลือกผู้ชนะที่ยุติธรรม",
    },
    hints: [
      { en: "Step 1: count the votes. Step 2: loop over sorted(counts) to find the best.", th: "ขั้นที่ 1: นับโหวต ขั้นที่ 2: วนลูป sorted(counts) เพื่อหาสีที่ดีที่สุด" },
      { en: "Only change best when counts[name] > counts[best]. Then ties stay with the A to Z first.", th: "เปลี่ยน best เฉพาะเมื่อ counts[name] > counts[best] ถ้าเสมอ ตัวที่มาก่อนตาม A ถึง Z จะยังชนะ" },
      same(WINNER_REF),
    ],
  },
  {
    id: "g9-dicts-05-report",
    title: { en: "Class Report Card", th: "สมุดพกห้องเรียน" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Dictionaries inside dictionaries", th: "ดิกชันนารีซ้อนดิกชันนารี" },
      points: [
        { en: "A value can be another dict: grades[\"Mali\"][\"math\"] is Mali's maths mark.", th: "ค่าเป็นดิกชันนารีอีกอันได้: grades[\"Mali\"][\"math\"] คือคะแนนคณิตของมะลิ" },
        { en: "sum(d.values()) adds all the values. len(d) counts the keys.", th: "sum(d.values()) รวมค่าทั้งหมด len(d) นับจำนวนคีย์" },
        { en: "max(d, key=d.get) gives the key with the biggest value.", th: "max(d, key=d.get) ให้คีย์ที่มีค่ามากที่สุด" },
        { en: "Keep the best so far in a variable as you loop.", th: "เก็บตัวที่ดีที่สุดจนถึงตอนนี้ไว้ในตัวแปรระหว่างวนลูป" },
      ],
      example: 'team = {"Ton": {"goals": 3, "passes": 20}, "Nok": {"goals": 5, "passes": 12}}\nfor name, stats in team.items():\n    print(name, sum(stats.values()), max(stats, key=stats.get))',
    },
    task: {
      en: "grades is made for you: each student has a dict of subject marks. For each student print:\nMali: average 84.3, best thai\nThen print the top average:\nTop student: Mali\nStudents may have any number of subjects.",
      th: "มี grades ให้แล้ว นักเรียนแต่ละคนมีดิกชันนารีคะแนนแต่ละวิชา ให้พิมพ์ของแต่ละคน:\nMali: average 84.3, best thai\nแล้วพิมพ์คนที่ค่าเฉลี่ยสูงสุด:\nTop student: Mali\nนักเรียนอาจมีกี่วิชาก็ได้",
    },
    setup:
      'grades = {\n    "Mali": {"math": 78, "science": 85, "thai": 90},\n    "Ton": {"math": 92, "science": 70, "thai": 64},\n    "Ploy": {"math": 55, "science": 61, "thai": 80},\n}',
    starter: "# grades is made for you\nfor name in grades:\n    print(name)\n",
    tests: [
      {
        kind: "io",
        stdout: "Mali: average 84.3, best thai\nTon: average 75.3, best math\nPloy: average 65.3, best thai\nTop student: Mali",
      },
      {
        kind: "io",
        pre: 'grades = {\n    "Nok": {"math": 60, "science": 95, "thai": 70, "english": 75},\n    "Beam": {"math": 88, "science": 82, "thai": 91, "english": 87},\n}',
        stdout: "Nok: average 75.0, best science\nBeam: average 87.0, best thai\nTop student: Beam",
        hidden: true,
      },
      { kind: "io", pre: 'grades = {"Fah": {"art": 99, "pe": 80}}', stdout: "Fah: average 89.5, best art\nTop student: Fah", hidden: true },
    ],
    mustUse: [{ key: "For", label: { en: "a for loop", th: "ลูป for" } }],
    optimalLines: 8,
    reference: REPORT_REF,
    wrongs: [
      'top = None\nfor name, marks in grades.items():\n    avg = sum(marks.values()) / 3\n    best = max(marks, key=marks.get)\n    print(f"{name}: average {avg:.1f}, best {best}")\n    if top is None or avg > top[1]:\n        top = (name, avg)\nprint(f"Top student: {top[0]}")\n',
      'top = None\nfor name, marks in grades.items():\n    avg = sum(marks.values()) / len(marks)\n    best = max(marks)\n    print(f"{name}: average {avg:.1f}, best {best}")\n    if top is None or avg > top[1]:\n        top = (name, avg)\nprint(f"Top student: {top[0]}")\n',
      'for name, marks in grades.items():\n    avg = sum(marks.values()) / len(marks)\n    best = max(marks, key=marks.get)\n    print(f"{name}: average {avg:.1f}, best {best}")\n    top = name\nprint(f"Top student: {top}")\n',
    ],
    intro: {
      en: "Boss time! The teacher needs report cards for the whole class, built from nested dicts.",
      th: "ด่านบอส! คุณครูต้องการสมุดพกของทั้งห้อง ที่สร้างจากดิกชันนารีซ้อนกัน",
    },
    win: { en: "Report cards for every student! The teacher is impressed.", th: "ได้สมุดพกครบทุกคน! คุณครูประทับใจมาก" },
    lesson: {
      en: "Nested dicts hold records. Loop with .items(), and use .values(), len() and max(key=) on each record.",
      th: "ดิกชันนารีซ้อนใช้เก็บระเบียนข้อมูล วนลูปด้วย .items() แล้วใช้ .values(), len() และ max(key=) กับแต่ละระเบียน",
    },
    hints: [
      { en: "Loop: for name, marks in grades.items(). marks is that student's own dict.", th: "วนลูป: for name, marks in grades.items() โดย marks คือดิกชันนารีของนักเรียนคนนั้น" },
      { en: "avg = sum(marks.values()) / len(marks). best = max(marks, key=marks.get). Keep (name, avg) of the top student.", th: "avg = sum(marks.values()) / len(marks) และ best = max(marks, key=marks.get) เก็บ (ชื่อ, ค่าเฉลี่ย) ของคนที่ดีที่สุดไว้" },
      same(REPORT_REF),
    ],
  },
];
