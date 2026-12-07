// Grade 9 · Island 8 · Project Peninsula (capstone): small multi-function programs that combine
// dicts, functions, loops and strings — quiz scorer, shop inventory, text adventure, gradebook,
// and a tiny school library system as the boss (สสวท. ม.3 project work; KS3→GCSE programming project).
import type { CodeLevelData, CodeRequirement } from "../../codeLevels";
import type { Line } from "../../robotLevels";

const code = String.raw;
const same = (s: string): Line => ({ en: s, th: s });
const FUNC: CodeRequirement = { key: "FunctionDef", label: { en: "functions", th: "ฟังก์ชัน" } };

const QUIZ_REF = code`def score_quiz(answers, key):
    score = 0
    for given, right in zip(answers, key):
        if given.strip().lower() == right:
            score += 1
    return score


def quiz_report(answers, key):
    score = score_quiz(answers, key)
    total = len(key)
    if score == total:
        message = "Perfect!"
    elif score * 2 >= total:
        message = "Well done!"
    else:
        message = "Keep practising!"
    return f"{score}/{total} - {message}"
`;

const SHOP_REF = code`def restock(stock, item, qty):
    stock[item] = stock.get(item, 0) + qty


def sell(stock, item, qty):
    if item in stock and stock[item] >= qty:
        stock[item] -= qty
        return True
    return False


def low_stock(stock, limit):
    low = []
    for item, count in stock.items():
        if count < limit:
            low.append(item)
    return sorted(low)
`;

const ADV_REF = code`def move(room, direction):
    return rooms[room].get(direction, room)


def play(start, commands):
    path = [start]
    for command in commands:
        if path[-1] == "temple":
            break
        if command.startswith("go "):
            room = move(path[-1], command[3:])
            if room != path[-1]:
                path.append(room)
    return path
`;

const BOOK_REF = code`def average(scores):
    return round(sum(scores) / len(scores), 1)


def letter(avg):
    for cutoff, grade in [(80, "A"), (70, "B"), (60, "C"), (50, "D")]:
        if avg >= cutoff:
            return grade
    return "F"


def report(book):
    names = sorted(book, key=lambda name: (-average(book[name]), name))
    lines = []
    for name in names:
        avg = average(book[name])
        lines.append(f"{name}: {avg} ({letter(avg)})")
    return lines
`;

const LIB_REF = code`def add_book(library, title, copies):
    if title not in library:
        library[title] = {"copies": 0, "out": []}
    library[title]["copies"] += copies


def borrow(library, title, student):
    book = library.get(title)
    if book is None or student in book["out"] or len(book["out"]) >= book["copies"]:
        return False
    book["out"].append(student)
    return True


def give_back(library, title, student):
    if title in library and student in library[title]["out"]:
        library[title]["out"].remove(student)
        return True
    return False


def report(library):
    lines = []
    for title in sorted(library):
        book = library[title]
        line = f"{title}: {book['copies'] - len(book['out'])} of {book['copies']} on the shelf"
        if book["out"]:
            line += " | borrowed by " + ", ".join(book["out"])
        lines.append(line)
    return lines
`;

const ROOMS =
  'rooms = {\n    "gate": {"north": "garden", "east": "market"},\n    "garden": {"south": "gate", "east": "temple"},\n    "market": {"west": "gate", "north": "temple"},\n    "temple": {"west": "garden"},\n}';

export const PROJECT_PENINSULA: CodeLevelData[] = [
  {
    id: "g9-proj-01-quiz",
    title: { en: "Quiz Scorer", th: "เครื่องตรวจข้อสอบ" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Small functions that work together", th: "ฟังก์ชันเล็กๆ ที่ทำงานร่วมกัน" },
      points: [
        { en: "Big programs are built from small functions. Each one does one job.", th: "โปรแกรมใหญ่สร้างจากฟังก์ชันเล็กๆ แต่ละตัวทำงานเดียว" },
        { en: "One function can call another: quiz_report uses score_quiz.", th: "ฟังก์ชันหนึ่งเรียกอีกฟังก์ชันได้: quiz_report ใช้ score_quiz" },
        { en: "zip(a, b) walks two lists side by side.", th: "zip(a, b) เดินไปตามสองลิสต์คู่กัน" },
        { en: "Clean input before comparing: \" B \".strip().lower() is \"b\".", th: "ทำความสะอาดข้อมูลก่อนเทียบ: \" B \".strip().lower() คือ \"b\"" },
      ],
      example: 'for fruit, price in zip(["mango", "lime"], [30, 5]):\n    print(fruit, price)',
    },
    task: {
      en: "key is the answer key, like [\"b\", \"a\", \"d\", \"c\", \"a\"].\nscore_quiz(answers, key): count the answers that match. Ignore capitals and spaces.\nquiz_report(answers, key): return \"5/5 - Perfect!\" if all are right, \"3/5 - Well done!\" if at least half are right, else \"2/5 - Keep practising!\".",
      th: "key คือเฉลย เช่น [\"b\", \"a\", \"d\", \"c\", \"a\"]\nscore_quiz(answers, key): นับคำตอบที่ตรงกับเฉลย ไม่สนตัวพิมพ์ใหญ่และช่องว่าง\nquiz_report(answers, key): คืนค่า \"5/5 - Perfect!\" ถ้าถูกทั้งหมด \"3/5 - Well done!\" ถ้าถูกอย่างน้อยครึ่งหนึ่ง นอกนั้น \"2/5 - Keep practising!\"",
    },
    setup: 'key = ["b", "a", "d", "c", "a"]',
    starter: 'def score_quiz(answers, key):\n    score = 0\n    # compare each answer with the key\n    return score\n\n\ndef quiz_report(answers, key):\n    return ""\n',
    tests: [
      { kind: "call", call: 'score_quiz(["B", " a", "c", "c", "b"], key)', expect: "3" },
      { kind: "call", call: 'quiz_report(["b", "a", "d", "c", "a"], key)', expect: '"5/5 - Perfect!"' },
      { kind: "call", call: 'quiz_report(["a", "a", "a", "a", "a"], key)', expect: '"2/5 - Keep practising!"' },
      { kind: "call", call: 'quiz_report(["b", "a", "d", "x", "x"], key)', expect: '"3/5 - Well done!"', hidden: true },
      { kind: "call", call: 'quiz_report(["b", "x"], ["b", "a"])', expect: '"1/2 - Well done!"', hidden: true },
      { kind: "call", call: 'quiz_report([" A ", "B"], ["a", "b"])', expect: '"2/2 - Perfect!"', hidden: true },
    ],
    mustUse: [FUNC],
    optimalLines: 16,
    reference: QUIZ_REF,
    wrongs: [
      QUIZ_REF.replace("given.strip().lower() == right", "given == right"),
      QUIZ_REF.replace("score * 2 >= total", "score * 2 > total"),
      'def score_quiz(answers, key):\n    score = 0\n    for given, right in zip(answers, key):\n        if given.strip().lower() == right:\n            score += 1\n    return score\n\n\ndef quiz_report(answers, key):\n    score = score_quiz(answers, key)\n    total = len(key)\n    if score * 2 >= total:\n        message = "Well done!"\n    elif score == total:\n        message = "Perfect!"\n    else:\n        message = "Keep practising!"\n    return f"{score}/{total} - {message}"\n',
    ],
    intro: {
      en: "Welcome to Project Peninsula! Here you build real little programs. First: a quiz scorer for your class.",
      th: "ยินดีต้อนรับสู่แหลมโปรเจกต์! ที่นี่เราสร้างโปรแกรมจริงขนาดเล็ก เริ่มจากเครื่องตรวจข้อสอบของห้องเรียน",
    },
    win: { en: "Quizzes marked in a blink, fairly for everyone!", th: "ตรวจข้อสอบเสร็จในพริบตา ยุติธรรมกับทุกคน!" },
    lesson: {
      en: "Split a job into functions. Clean the input, then let one function build on another.",
      th: "แบ่งงานเป็นฟังก์ชัน ทำความสะอาดข้อมูลก่อน แล้วให้ฟังก์ชันหนึ่งต่อยอดจากอีกฟังก์ชัน",
    },
    hints: [
      { en: "In score_quiz, loop with zip(answers, key) and compare given.strip().lower() with right.", th: "ใน score_quiz วนลูปด้วย zip(answers, key) แล้วเทียบ given.strip().lower() กับ right" },
      { en: "In quiz_report, check Perfect first, then score * 2 >= total for Well done.", th: "ใน quiz_report เช็ก Perfect ก่อน แล้วค่อยเช็ก score * 2 >= total สำหรับ Well done" },
      same(QUIZ_REF),
    ],
  },
  {
    id: "g9-proj-02-shop",
    title: { en: "Corner Shop Stock", th: "สต็อกร้านหัวมุม" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Functions that change a dict", th: "ฟังก์ชันที่แก้ไขดิกชันนารี" },
      points: [
        { en: "A dict passed into a function is the same dict. Changes inside stay after the call.", th: "ดิกชันนารีที่ส่งเข้าฟังก์ชันคือตัวเดียวกัน แก้ข้างในแล้วจะคงอยู่หลังเรียก" },
        { en: "Return True or False to say if an action worked.", th: "คืนค่า True หรือ False เพื่อบอกว่าทำสำเร็จหรือไม่" },
        { en: "Check before you change: never sell what you don't have.", th: "ตรวจก่อนแก้ไข: อย่าขายของที่ไม่มี" },
      ],
      example: 'def add_point(scores, team):\n    scores[team] = scores.get(team, 0) + 1\n\nscores = {}\nadd_point(scores, "red")\nprint(scores)  # {\'red\': 1}',
    },
    task: {
      en: "Write three functions for a shop's stock dict.\nrestock(stock, item, qty): add qty (new items start at 0).\nsell(stock, item, qty): if there is enough, take it away and return True. Otherwise change nothing and return False.\nlow_stock(stock, limit): return the items with less than limit left, in A to Z order.",
      th: "เขียนฟังก์ชันสามตัวสำหรับดิกชันนารีสต็อกของร้าน\nrestock(stock, item, qty): เพิ่มจำนวน qty (ของใหม่เริ่มที่ 0)\nsell(stock, item, qty): ถ้ามีพอ ให้หักออกแล้วคืนค่า True ถ้าไม่พอ ไม่ต้องเปลี่ยนอะไรและคืนค่า False\nlow_stock(stock, limit): คืนรายการของที่เหลือน้อยกว่า limit เรียงตาม A ถึง Z",
    },
    starter: "def restock(stock, item, qty):\n    pass\n\n\ndef sell(stock, item, qty):\n    return False\n\n\ndef low_stock(stock, limit):\n    return []\n",
    tests: [
      {
        kind: "assert",
        label: { en: "restock adds to old and new items", th: "restock เพิ่มของเดิมและของใหม่ได้" },
        code: 's = {"egg": 5}\nrestock(s, "egg", 10)\nrestock(s, "milk", 3)\nassert s == {"egg": 15, "milk": 3}, f"stock is {s}"',
      },
      {
        kind: "assert",
        label: { en: "sell only when there is enough", th: "sell ขายเฉพาะเมื่อมีของพอ" },
        code: 's = {"egg": 5}\nassert sell(s, "egg", 2) is True, "selling 2 of 5 eggs should work"\nassert s == {"egg": 3}, f"stock is {s}"\nassert sell(s, "egg", 4) is False, "selling 4 of 3 eggs should fail"\nassert s == {"egg": 3}, f"a failed sale changed stock to {s}"\nassert sell(s, "tofu", 1) is False, "we have no tofu"',
      },
      {
        kind: "assert",
        label: { en: "low_stock lists items below the limit, A to Z", th: "low_stock แสดงของที่ต่ำกว่าเกณฑ์ เรียง A ถึง Z" },
        code: 's = {"rice": 2, "egg": 12, "chili": 0, "basil": 5}\ngot = low_stock(s, 5)\nassert got == ["chili", "rice"], f"got {got}"',
      },
      {
        kind: "assert",
        label: { en: "Selling the very last one works", th: "ขายชิ้นสุดท้ายได้" },
        code: 's = {"mango": 3}\nassert sell(s, "mango", 3) is True, "selling all 3 mangoes should work"\nassert s["mango"] == 0, f"stock is {s}"',
        hidden: true,
      },
      {
        kind: "assert",
        label: { en: "An empty shop has nothing low", th: "ร้านว่างไม่มีของใกล้หมด" },
        code: 'assert low_stock({}, 3) == [], "expected []"',
        hidden: true,
      },
    ],
    mustUse: [FUNC],
    optimalLines: 13,
    reference: SHOP_REF,
    wrongs: [
      SHOP_REF.replace("stock[item] >= qty", "stock[item] > qty"),
      SHOP_REF.replace("return sorted(low)", "return low"),
      SHOP_REF.replace("stock[item] = stock.get(item, 0) + qty", "stock[item] = qty"),
    ],
    intro: {
      en: "Auntie's corner shop needs a stock system. No more selling eggs that aren't there!",
      th: "ร้านหัวมุมของป้าต้องการระบบสต็อก จะได้ไม่ขายไข่ที่ไม่มีอยู่จริงอีก!",
    },
    win: { en: "The shop's stock is always right now!", th: "สต็อกของร้านถูกต้องตลอดแล้ว!" },
    lesson: {
      en: "Functions can safely update a shared dict. Check first, change second, and report back with True or False.",
      th: "ฟังก์ชันแก้ไขดิกชันนารีที่ใช้ร่วมกันได้อย่างปลอดภัย ตรวจก่อน แก้ทีหลัง แล้วรายงานด้วย True หรือ False",
    },
    hints: [
      { en: "restock is one line with stock.get(item, 0).", th: "restock เขียนบรรทัดเดียวด้วย stock.get(item, 0)" },
      { en: "sell: if item in stock and stock[item] >= qty. low_stock: collect items, then return sorted(...).", th: "sell: if item in stock and stock[item] >= qty ส่วน low_stock: เก็บรายการ แล้ว return sorted(...)" },
      same(SHOP_REF),
    ],
  },
  {
    id: "g9-proj-03-adventure",
    title: { en: "Temple Quest", th: "ภารกิจตามหาวัด" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "A text adventure with a dict map", th: "เกมผจญภัยแบบข้อความด้วยแผนที่ดิกชันนารี" },
      points: [
        { en: "rooms[\"gate\"][\"north\"] is the room north of the gate.", th: "rooms[\"gate\"][\"north\"] คือห้องที่อยู่ทางเหนือของประตู" },
        { en: ".get(direction, room) stays put if there is no exit that way.", th: ".get(direction, room) อยู่ที่เดิมถ้าไม่มีทางออกทางนั้น" },
        { en: "command.startswith(\"go \") checks a command. command[3:] is the direction.", th: "command.startswith(\"go \") ตรวจคำสั่ง และ command[3:] คือทิศทาง" },
        { en: "path[-1] is where the player is now.", th: "path[-1] คือตำแหน่งปัจจุบันของผู้เล่น" },
      ],
      example: 'cmd = "go east"\nif cmd.startswith("go "):\n    print("walk", cmd[3:])  # walk east',
    },
    task: {
      en: "rooms is the map. Write move(room, direction): the next room, or the same room if there is no exit.\nWrite play(start, commands): start a path at start. For each \"go <direction>\" command, move; add the room to the path only if you really moved. Ignore other commands. Once you reach \"temple\", stop. Return the path.",
      th: "rooms คือแผนที่ เขียน move(room, direction): คืนห้องถัดไป หรือห้องเดิมถ้าไม่มีทางออก\nเขียน play(start, commands): เริ่มเส้นทางที่ start ทุกคำสั่ง \"go <ทิศ>\" ให้เดิน เพิ่มห้องลงในเส้นทางเฉพาะเมื่อเดินได้จริง ไม่สนคำสั่งอื่น เมื่อถึง \"temple\" ให้หยุด คืนค่าเส้นทาง",
    },
    setup: ROOMS,
    starter: "def move(room, direction):\n    return room\n\n\ndef play(start, commands):\n    path = [start]\n    return path\n",
    tests: [
      { kind: "call", call: 'move("gate", "north")', expect: '"garden"' },
      { kind: "call", call: 'move("gate", "west")', expect: '"gate"' },
      { kind: "call", call: 'play("gate", ["go east", "go north"])', expect: '["gate", "market", "temple"]' },
      {
        kind: "call",
        call: 'play("gate", ["go up", "look", "go north", "go north", "go east", "go west"])',
        expect: '["gate", "garden", "temple"]',
        hidden: true,
      },
      { kind: "call", call: 'play("garden", [])', expect: '["garden"]', hidden: true },
      {
        kind: "call",
        pre: 'rooms = {"pier": {"west": "boat"}, "boat": {"east": "pier"}, "temple": {}}',
        call: 'play("pier", ["go west", "go east", "go west"])',
        expect: '["pier", "boat", "pier", "boat"]',
        hidden: true,
      },
    ],
    mustUse: [FUNC, { key: "For", label: { en: "a for loop", th: "ลูป for" } }],
    optimalLines: 12,
    reference: ADV_REF,
    wrongs: [
      ADV_REF.replace("            if room != path[-1]:\n                path.append(room)", "            path.append(room)"),
      ADV_REF.replace('        if path[-1] == "temple":\n            break\n', ""),
      ADV_REF.replace("rooms[room].get(direction, room)", "rooms[room][direction]"),
    ],
    intro: {
      en: "Build the engine of a text adventure: find your way from the gate to the old temple!",
      th: "สร้างเครื่องยนต์ของเกมผจญภัยแบบข้อความ: หาทางจากประตูไปยังวัดเก่า!",
    },
    win: { en: "Your adventure engine works on any map!", th: "เครื่องยนต์เกมผจญภัยใช้ได้กับทุกแผนที่!" },
    lesson: {
      en: "A dict of dicts can be a whole game map. Small functions turn commands into moves.",
      th: "ดิกชันนารีซ้อนดิกชันนารีเป็นแผนที่เกมทั้งเกมได้ และฟังก์ชันเล็กๆ เปลี่ยนคำสั่งเป็นการเดิน",
    },
    hints: [
      { en: "move is one line: return rooms[room].get(direction, room).", th: "move เขียนบรรทัดเดียว: return rooms[room].get(direction, room)" },
      { en: "In play: stop if path[-1] is \"temple\". For \"go ...\", room = move(path[-1], command[3:]); append only if it changed.", th: "ใน play: หยุดถ้า path[-1] เป็น \"temple\" สำหรับ \"go ...\" ให้ room = move(path[-1], command[3:]) แล้ว append เฉพาะเมื่อเปลี่ยนห้อง" },
      same(ADV_REF),
    ],
  },
  {
    id: "g9-proj-04-gradebook",
    title: { en: "Gradebook Report", th: "รายงานสมุดคะแนน" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Building a report from functions", th: "สร้างรายงานจากฟังก์ชัน" },
      points: [
        { en: "round(x, 1) keeps one decimal place.", th: "round(x, 1) เก็บทศนิยมหนึ่งตำแหน่ง" },
        { en: "Check grade cut-offs from the top down: 80, 70, 60, 50.", th: "ตรวจเกณฑ์เกรดจากบนลงล่าง: 80, 70, 60, 50" },
        { en: "sorted(d, key=lambda k: (-score(k), k)) sorts high to low, ties A to Z.", th: "sorted(d, key=lambda k: (-score(k), k)) เรียงจากมากไปน้อย ถ้าเสมอเรียง A ถึง Z" },
        { en: "Reuse your functions: report calls average and letter.", th: "ใช้ฟังก์ชันซ้ำ: report เรียก average และ letter" },
      ],
      example: 'times = {"Nok": 12.4, "Ton": 11.9, "Ploy": 11.9}\nfor name in sorted(times, key=lambda n: (times[n], n)):\n    print(name, times[n])',
    },
    task: {
      en: "book maps each name to a list of scores.\naverage(scores): the mean, rounded to 1 decimal place.\nletter(avg): \"A\" for 80+, \"B\" for 70+, \"C\" for 60+, \"D\" for 50+, else \"F\".\nreport(book): a list of lines like \"Mali: 84.3 (A)\", highest average first, ties in A to Z order.",
      th: "book จับคู่ชื่อกับลิสต์คะแนน\naverage(scores): ค่าเฉลี่ย ปัดทศนิยม 1 ตำแหน่ง\nletter(avg): \"A\" เมื่อ 80 ขึ้นไป \"B\" เมื่อ 70 ขึ้นไป \"C\" เมื่อ 60 ขึ้นไป \"D\" เมื่อ 50 ขึ้นไป นอกนั้น \"F\"\nreport(book): ลิสต์ของบรรทัดแบบ \"Mali: 84.3 (A)\" เรียงค่าเฉลี่ยสูงสุดก่อน ถ้าเสมอเรียง A ถึง Z",
    },
    setup: 'book = {"Mali": [78, 85, 90], "Ton": [92, 70, 64], "Ploy": [55, 61, 80], "Nok": [40, 52, 49]}',
    starter: 'def average(scores):\n    return 0\n\n\ndef letter(avg):\n    return "F"\n\n\ndef report(book):\n    return []\n',
    tests: [
      { kind: "call", call: "average([78, 85, 90])", expect: "84.3" },
      { kind: "call", call: "letter(84.3)", expect: '"A"' },
      { kind: "call", call: "report(book)", expect: '["Mali: 84.3 (A)", "Ton: 75.3 (B)", "Ploy: 65.3 (C)", "Nok: 47.0 (F)"]' },
      { kind: "call", call: "[letter(70), letter(50), letter(49.9), letter(80)]", expect: '["B", "D", "F", "A"]', hidden: true },
      {
        kind: "call",
        call: 'report({"Fah": [80, 70], "Beam": [70, 80], "Korn": [100]})',
        expect: '["Korn: 100.0 (A)", "Beam: 75.0 (B)", "Fah: 75.0 (B)"]',
        hidden: true,
      },
      { kind: "call", call: "report({})", expect: "[]", hidden: true },
    ],
    mustUse: [FUNC],
    optimalLines: 14,
    reference: BOOK_REF,
    wrongs: [
      BOOK_REF.replace("avg >= cutoff", "avg > cutoff"),
      BOOK_REF.replace("(-average(book[name]), name)", "(average(book[name]), name)"),
      BOOK_REF.replace("(-average(book[name]), name)", "-average(book[name])"),
    ],
    intro: {
      en: "End of term! Turn the teacher's gradebook into a neat, ranked report.",
      th: "ปลายภาคแล้ว! เปลี่ยนสมุดคะแนนของครูให้เป็นรายงานที่เรียบร้อยและจัดอันดับแล้ว",
    },
    win: { en: "A clear, fair report for the whole class!", th: "รายงานที่ชัดเจนและยุติธรรมสำหรับทั้งห้อง!" },
    lesson: {
      en: "Build small tested pieces (average, letter), then combine them into the report.",
      th: "สร้างชิ้นเล็กที่ทดสอบได้ (average, letter) แล้วรวมเป็นรายงาน",
    },
    hints: [
      { en: "average: round(sum(scores) / len(scores), 1). letter: check 80, 70, 60, 50 with >=.", th: "average: round(sum(scores) / len(scores), 1) ส่วน letter: ตรวจ 80, 70, 60, 50 ด้วย >=" },
      { en: "report: names = sorted(book, key=lambda name: (-average(book[name]), name)), then build each line with an f-string.", th: "report: names = sorted(book, key=lambda name: (-average(book[name]), name)) แล้วสร้างแต่ละบรรทัดด้วย f-string" },
      same(BOOK_REF),
    ],
  },
  {
    id: "g9-proj-05-library",
    title: { en: "School Library System", th: "ระบบห้องสมุดโรงเรียน" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "A complete little system", th: "ระบบเล็กๆ ที่สมบูรณ์" },
      points: [
        { en: "Design the data first: library[title] = {\"copies\": 3, \"out\": [\"Mali\"]}.", th: "ออกแบบข้อมูลก่อน: library[title] = {\"copies\": 3, \"out\": [\"Mali\"]}" },
        { en: "Each action is a function: add, borrow, give back, report.", th: "แต่ละการกระทำคือฟังก์ชัน: เพิ่ม ยืม คืน รายงาน" },
        { en: "Check every rule before changing data, and return True or False.", th: "ตรวจทุกกฎก่อนแก้ข้อมูล แล้วคืนค่า True หรือ False" },
        { en: "\", \".join([\"Nok\", \"Beam\"]) makes \"Nok, Beam\".", th: "\", \".join([\"Nok\", \"Beam\"]) ได้ \"Nok, Beam\"" },
      ],
      example: 'clubs = {"chess": {"seats": 2, "members": ["Ton"]}}\nclub = clubs["chess"]\nprint(club["seats"] - len(club["members"]), "seats left")',
    },
    task: {
      en: "Each book is library[title] = {\"copies\": n, \"out\": [names]}.\nadd_book(library, title, copies): new title, or more copies of an old one.\nborrow(library, title, student): True and record it, if the book exists, a copy is free, and the student does not already have it. Else False.\ngive_back(library, title, student): True and remove the student, if they had it. Else False.\nreport(library): one line per title, A to Z: \"Space Atlas: 0 of 1 on the shelf | borrowed by Mali\". Leave out the \"| borrowed by\" part if nobody has it.",
      th: "หนังสือแต่ละเล่มคือ library[title] = {\"copies\": n, \"out\": [ชื่อ]}\nadd_book(library, title, copies): เพิ่มหนังสือใหม่ หรือเพิ่มจำนวนเล่มของเล่มเดิม\nborrow(library, title, student): คืนค่า True และบันทึก ถ้ามีหนังสือนี้ มีเล่มว่าง และนักเรียนยังไม่ได้ยืมเล่มนี้ นอกนั้น False\ngive_back(library, title, student): คืนค่า True และลบชื่อนักเรียน ถ้าเขายืมอยู่ นอกนั้น False\nreport(library): หนึ่งบรรทัดต่อหนึ่งชื่อเรื่อง เรียง A ถึง Z: \"Space Atlas: 0 of 1 on the shelf | borrowed by Mali\" ถ้าไม่มีใครยืม ไม่ต้องมีส่วน \"| borrowed by\"",
    },
    starter:
      "def add_book(library, title, copies):\n    pass\n\n\ndef borrow(library, title, student):\n    return False\n\n\ndef give_back(library, title, student):\n    return False\n\n\ndef report(library):\n    return []\n",
    tests: [
      {
        kind: "assert",
        label: { en: "add_book adds new books and extra copies", th: "add_book เพิ่มหนังสือใหม่และเล่มเพิ่ม" },
        code: 'lib = {}\nadd_book(lib, "Thai Folk Tales", 2)\nadd_book(lib, "Space Atlas", 1)\nadd_book(lib, "Thai Folk Tales", 1)\nassert lib == {"Thai Folk Tales": {"copies": 3, "out": []}, "Space Atlas": {"copies": 1, "out": []}}, f"library is {lib}"',
      },
      {
        kind: "assert",
        label: { en: "borrow follows the rules", th: "borrow ทำตามกฎ" },
        code: 'lib = {}\nadd_book(lib, "Space Atlas", 1)\nassert borrow(lib, "Space Atlas", "Mali") is True, "Mali should get the book"\nassert borrow(lib, "Space Atlas", "Ton") is False, "no copies are left for Ton"\nassert borrow(lib, "Comics", "Ton") is False, "the library has no Comics"\nassert lib["Space Atlas"]["out"] == ["Mali"], f"out is {lib[\'Space Atlas\'][\'out\']}"',
      },
      {
        kind: "assert",
        label: { en: "give_back puts a copy back on the shelf", th: "give_back คืนหนังสือขึ้นชั้น" },
        code: 'lib = {}\nadd_book(lib, "Space Atlas", 1)\nborrow(lib, "Space Atlas", "Mali")\nassert give_back(lib, "Space Atlas", "Ton") is False, "Ton never borrowed it"\nassert give_back(lib, "Space Atlas", "Mali") is True, "Mali should be able to return it"\nassert borrow(lib, "Space Atlas", "Ton") is True, "now Ton can borrow it"',
      },
      {
        kind: "assert",
        label: { en: "report lists every title A to Z", th: "report แสดงทุกชื่อเรื่อง เรียง A ถึง Z" },
        code: 'lib = {}\nadd_book(lib, "Thai Folk Tales", 3)\nadd_book(lib, "Space Atlas", 1)\nadd_book(lib, "Comics", 2)\nborrow(lib, "Space Atlas", "Mali")\nborrow(lib, "Thai Folk Tales", "Ton")\ngot = report(lib)\nexp = ["Comics: 2 of 2 on the shelf", "Space Atlas: 0 of 1 on the shelf | borrowed by Mali", "Thai Folk Tales: 2 of 3 on the shelf | borrowed by Ton"]\nassert got == exp, f"got {got}"',
      },
      {
        kind: "assert",
        label: { en: "Nobody borrows the same book twice", th: "ห้ามยืมเล่มเดิมซ้ำ" },
        code: 'lib = {}\nadd_book(lib, "Cookbook", 3)\nassert borrow(lib, "Cookbook", "Mali") is True\nassert borrow(lib, "Cookbook", "Mali") is False, "Mali already has it"',
        hidden: true,
      },
      {
        kind: "assert",
        label: { en: "Borrowers are listed in the order they borrowed", th: "รายชื่อผู้ยืมเรียงตามลำดับการยืม" },
        code: 'lib = {}\nadd_book(lib, "Poems", 2)\nborrow(lib, "Poems", "Nok")\nborrow(lib, "Poems", "Beam")\ngot = report(lib)\nassert got == ["Poems: 0 of 2 on the shelf | borrowed by Nok, Beam"], f"got {got}"\nassert report({}) == [], "an empty library has an empty report"',
        hidden: true,
      },
    ],
    mustUse: [FUNC, { key: "For", label: { en: "a for loop", th: "ลูป for" } }],
    optimalLines: 24,
    reference: LIB_REF,
    wrongs: [
      LIB_REF.replace('    if title not in library:\n        library[title] = {"copies": 0, "out": []}\n    library[title]["copies"] += copies', '    library[title] = {"copies": copies, "out": []}'),
      LIB_REF.replace(' or student in book["out"]', ""),
      LIB_REF.replace("for title in sorted(library):", "for title in library:"),
    ],
    intro: {
      en: "Final boss! The school library needs a real system: add books, borrow, return, and a report for the librarian.",
      th: "บอสใหญ่! ห้องสมุดโรงเรียนต้องการระบบจริง: เพิ่มหนังสือ ยืม คืน และรายงานสำหรับบรรณารักษ์",
    },
    win: { en: "A working library system! You are ready for Grade 10.", th: "ระบบห้องสมุดใช้งานได้จริง! พร้อมแล้วสำหรับ ม.4" },
    lesson: {
      en: "Design the data, give each action its own function, check the rules, and report clearly. That is how real systems are built.",
      th: "ออกแบบข้อมูล ให้แต่ละการกระทำมีฟังก์ชันของตัวเอง ตรวจกฎ และรายงานให้ชัดเจน นี่คือวิธีสร้างระบบจริง",
    },
    hints: [
      { en: "add_book: create {\"copies\": 0, \"out\": []} if the title is new, then add the copies.", th: "add_book: ถ้าเป็นชื่อใหม่ ให้สร้าง {\"copies\": 0, \"out\": []} แล้วบวกจำนวนเล่ม" },
      { en: "borrow fails if the book is missing, the student is already in out, or len(out) >= copies. report loops over sorted(library).", th: "borrow ล้มเหลวถ้าไม่มีหนังสือ นักเรียนอยู่ใน out แล้ว หรือ len(out) >= copies ส่วน report วนลูป sorted(library)" },
      same(LIB_REF),
    ],
  },
];
