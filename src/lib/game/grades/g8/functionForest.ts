// Grade 8 · Island 1 · Function Forest: def, parameters, return (not print), default
// arguments, and functions that call other functions (สสวท. ม.2 การเขียนโปรแกรมแบบฟังก์ชัน;
// KS3 subroutines). Judged mostly by `call` tests with several inputs.
import type { CodeLevelData, CodeRequirement } from "../../codeLevels";

const DEF: CodeRequirement = { key: "FunctionDef", label: { en: "def (a function)", th: "def (ฟังก์ชัน)" } };
const RETURN: CodeRequirement = { key: "Return", label: { en: "return", th: "return" } };

const GREET = 'def greet(name):\n    return f"Sawasdee, {name}!"';
const MANGO =
  "def mango_cost(kg, price):\n    total = kg * price\n    if kg >= 5:\n        total = total - 20\n    return total";
const NOODLE = "def noodle_bill(bowls, price=40, tip=0):\n    return bowls * price + tip";
const POINTS =
  "def points(place):\n    if place == 1:\n        return 5\n    elif place == 2:\n        return 3\n    elif place == 3:\n        return 1\n    return 0\n\ndef team_points(a, b, c):\n    return points(a) + points(b) + points(c)";
const REPORT =
  'def grade(score):\n    if score >= 80:\n        return 4\n    elif score >= 70:\n        return 3\n    elif score >= 60:\n        return 2\n    elif score >= 50:\n        return 1\n    return 0\n\ndef report(name, score, bonus=0):\n    total = min(score + bonus, 100)\n    return f"{name}: {total} points, grade {grade(total)}"';

export const FUNCTION_FOREST: CodeLevelData[] = [
  {
    id: "g8-func-01-greet",
    title: { en: "Greeting Tree", th: "ต้นไม้ทักทาย" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "def makes your own command", th: "def สร้างคำสั่งของเราเอง" },
      points: [
        { en: "def name(param): starts a function. The indented lines are its body.", th: "def ชื่อ(พารามิเตอร์): เริ่มสร้างฟังก์ชัน บรรทัดที่ย่อหน้าเข้าไปคือตัวฟังก์ชัน" },
        { en: "A parameter is a box that gets a value when the function is called.", th: "พารามิเตอร์คือกล่องที่ได้รับค่าตอนเรียกใช้ฟังก์ชัน" },
        { en: "return sends an answer back. print only shows it on the screen.", th: "return ส่งคำตอบกลับไป ส่วน print แค่แสดงบนหน้าจอ" },
        { en: "Call it with brackets: double(4) runs the body with n = 4.", th: "เรียกใช้ด้วยวงเล็บ: double(4) จะทำงานโดย n = 4" },
      ],
      example: 'def double(n):\n    return n * 2\n\nprint(double(4))  # 8',
    },
    task: {
      en: 'Write greet(name). It must RETURN the text "Sawasdee, <name>!"\ngreet("Mali") returns "Sawasdee, Mali!"\nThe tests call your function with other names too.',
      th: 'เขียน greet(name) ให้ "คืนค่า" (return) ข้อความ "Sawasdee, <name>!"\ngreet("Mali") คืนค่า "Sawasdee, Mali!"\nการทดสอบจะเรียกฟังก์ชันด้วยชื่ออื่นด้วย',
    },
    starter: 'def greet(name):\n    print("Sawasdee, " + name + "!")\n\nprint(greet("Mali"))\n',
    tests: [
      { kind: "call", call: 'greet("Mali")', expect: "'Sawasdee, Mali!'" },
      { kind: "call", call: 'greet("Ton")', expect: "'Sawasdee, Ton!'" },
      { kind: "call", call: 'greet("Khun Kru Nok")', expect: "'Sawasdee, Khun Kru Nok!'", hidden: true },
      { kind: "call", call: 'greet("")', expect: "'Sawasdee, !'", hidden: true },
    ],
    mustUse: [DEF, RETURN],
    optimalLines: 3,
    reference: GREET + '\n\nprint(greet("Mali"))\n',
    wrongs: [
      'def greet(name):\n    print(f"Sawasdee, {name}!")\n',
      'def greet(name):\n    return "Sawasdee, Mali!"\n',
      'def greet(name):\n    return f"Sawasdee {name}!"\n',
    ],
    intro: {
      en: "Welcome to Function Forest! Each tree here is a function: give it something, and it gives an answer back.",
      th: "ยินดีต้อนรับสู่ป่าฟังก์ชัน! ต้นไม้แต่ละต้นคือฟังก์ชัน ให้ของมันไป แล้วมันจะส่งคำตอบกลับมา",
    },
    win: { en: "Your greeting tree answers everyone by name!", th: "ต้นไม้ทักทายตอบทุกคนด้วยชื่อแล้ว!" },
    lesson: {
      en: "def makes a function. The parameter takes the value you pass in, and return hands the answer back.",
      th: "def สร้างฟังก์ชัน พารามิเตอร์รับค่าที่ส่งเข้าไป และ return ส่งคำตอบกลับออกมา",
    },
    hints: [
      { en: "The starter prints, so the call gets back None. Change print to return.", th: "โค้ดเริ่มต้นใช้ print ทำให้ได้ None กลับมา ให้เปลี่ยน print เป็น return" },
      { en: 'Use an f-string: return f"Sawasdee, {name}!"', th: 'ใช้ f-string: return f"Sawasdee, {name}!"' },
      { en: GREET, th: GREET },
    ],
  },
  {
    id: "g8-func-02-mango",
    title: { en: "Mango Orchard", th: "สวนมะม่วง" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Many parameters, one answer", th: "หลายพารามิเตอร์ คำตอบเดียว" },
      points: [
        { en: "Split parameters with commas: def area(w, h):", th: "คั่นพารามิเตอร์ด้วยจุลภาค: def area(w, h):" },
        { en: "Values go in by position: area(3, 5) means w = 3 and h = 5.", th: "ค่าเข้าไปตามตำแหน่ง: area(3, 5) แปลว่า w = 3 และ h = 5" },
        { en: "You can use if inside a function, then return the result at the end.", th: "ใช้ if ในฟังก์ชันได้ แล้วค่อย return ผลลัพธ์ตอนท้าย" },
      ],
      example: "def area(w, h):\n    a = w * h\n    if a > 100:\n        a = 100\n    return a",
    },
    task: {
      en: "Write mango_cost(kg, price). The cost is kg * price, but if you buy 5 kg or more you get 20 baht off.\nmango_cost(2, 40) returns 80. mango_cost(5, 40) returns 180.",
      th: "เขียน mango_cost(kg, price) ราคาคือ kg * price แต่ถ้าซื้อตั้งแต่ 5 กิโลขึ้นไป ลด 20 บาท\nmango_cost(2, 40) คืนค่า 80 และ mango_cost(5, 40) คืนค่า 180",
    },
    starter: "def mango_cost(kg, price):\n    total = kg * price\n    return total\n\nprint(mango_cost(5, 40))\n",
    tests: [
      { kind: "call", call: "mango_cost(2, 40)", expect: "80" },
      { kind: "call", call: "mango_cost(5, 40)", expect: "180" },
      { kind: "call", call: "mango_cost(4, 30)", expect: "120", hidden: true },
      { kind: "call", call: "mango_cost(10, 25)", expect: "230", hidden: true },
      { kind: "call", call: "mango_cost(6, 35)", expect: "190", hidden: true },
    ],
    mustUse: [DEF, RETURN],
    optimalLines: 6,
    reference: MANGO + "\n\nprint(mango_cost(5, 40))\n",
    wrongs: [
      "def mango_cost(kg, price):\n    total = kg * price\n    if kg > 5:\n        total = total - 20\n    return total\n",
      "def mango_cost(kg, price):\n    total = kg + price\n    if kg >= 5:\n        total = total - 20\n    return total\n",
      "def mango_cost(kg, price):\n    total = kg * price\n    if kg >= 5:\n        return 180\n    return total\n",
    ],
    intro: {
      en: "Grandpa's mango orchard sells by the kilo. Big buyers get a discount. Build his price checker!",
      th: "สวนมะม่วงของคุณตาขายเป็นกิโล คนซื้อเยอะได้ส่วนลด มาสร้างเครื่องคิดราคาให้คุณตากัน!",
    },
    win: { en: "Every customer gets the right price!", th: "ลูกค้าทุกคนได้ราคาที่ถูกต้อง!" },
    lesson: {
      en: "A function can take several parameters, make a decision with if, and return one answer.",
      th: "ฟังก์ชันรับพารามิเตอร์ได้หลายตัว ตัดสินใจด้วย if แล้วคืนคำตอบเดียว",
    },
    hints: [
      { en: '"5 kg or more" means kg >= 5, not kg > 5.', th: '"ตั้งแต่ 5 กิโลขึ้นไป" คือ kg >= 5 ไม่ใช่ kg > 5' },
      { en: "Work out total = kg * price, take off 20 if kg >= 5, then return total.", th: "หา total = kg * price แล้วลบ 20 ถ้า kg >= 5 จากนั้น return total" },
      { en: MANGO, th: MANGO },
    ],
  },
  {
    id: "g8-func-03-noodles",
    title: { en: "Noodle Stall Defaults", th: "ค่าเริ่มต้นร้านก๋วยเตี๋ยว" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Default arguments", th: "อาร์กิวเมนต์ค่าเริ่มต้น" },
      points: [
        { en: "def f(a, b=10): gives b a default. If you leave b out, it is 10.", th: "def f(a, b=10): ให้ b มีค่าเริ่มต้น ถ้าไม่ส่ง b มา b จะเป็น 10" },
        { en: "Parameters with defaults go after the ones without.", th: "พารามิเตอร์ที่มีค่าเริ่มต้นต้องอยู่หลังตัวที่ไม่มี" },
        { en: "Pick one by name when you call: f(3, b=2).", th: "ระบุชื่อตอนเรียกได้: f(3, b=2)" },
      ],
      example: 'def tea(cups, sugar="normal"):\n    return f"{cups} tea, {sugar} sugar"\n\nprint(tea(2))\nprint(tea(1, sugar="less"))',
    },
    task: {
      en: "Write noodle_bill(bowls, price=40, tip=0). It returns bowls * price + tip.\nnoodle_bill(2) returns 80.\nnoodle_bill(2, 50) returns 100.\nnoodle_bill(3, tip=10) returns 130.",
      th: "เขียน noodle_bill(bowls, price=40, tip=0) ให้คืนค่า bowls * price + tip\nnoodle_bill(2) คืนค่า 80\nnoodle_bill(2, 50) คืนค่า 100\nnoodle_bill(3, tip=10) คืนค่า 130",
    },
    starter: "def noodle_bill(bowls, price, tip):\n    return bowls * price + tip\n\nprint(noodle_bill(2))\n",
    tests: [
      { kind: "call", call: "noodle_bill(2)", expect: "80" },
      { kind: "call", call: "noodle_bill(2, 50)", expect: "100" },
      { kind: "call", call: "noodle_bill(3, tip=10)", expect: "130" },
      { kind: "call", call: "noodle_bill(1, 45, 5)", expect: "50", hidden: true },
      { kind: "call", call: "noodle_bill(4, tip=0, price=35)", expect: "140", hidden: true },
      { kind: "call", call: "noodle_bill(0)", expect: "0", hidden: true },
    ],
    mustUse: [DEF, RETURN],
    optimalLines: 3,
    reference: NOODLE + "\n\nprint(noodle_bill(2))\n",
    wrongs: [
      "def noodle_bill(bowls, price=50, tip=0):\n    return bowls * price + tip\n",
      "def noodle_bill(bowls, price=40, tip=0):\n    return bowls * price\n",
      "def noodle_bill(bowls, tip=0, price=40):\n    return bowls * price + tip\n",
    ],
    intro: {
      en: "Auntie's noodles are usually 40 baht, but some bowls cost more, and some people leave a tip. Defaults make it easy!",
      th: "ก๋วยเตี๋ยวป้าปกติชามละ 40 บาท แต่บางชามแพงกว่า และบางคนให้ทิป ค่าเริ่มต้นช่วยได้!",
    },
    win: { en: "One function handles every kind of order!", th: "ฟังก์ชันเดียวรับได้ทุกแบบออร์เดอร์!" },
    lesson: {
      en: "Default arguments fill in the usual value, so callers only pass what is different.",
      th: "อาร์กิวเมนต์ค่าเริ่มต้นใส่ค่าปกติให้เอง คนเรียกจึงส่งแค่ค่าที่ต่างไป",
    },
    hints: [
      { en: "noodle_bill(2) crashes because price and tip have no values. Give them defaults.", th: "noodle_bill(2) พังเพราะ price กับ tip ไม่มีค่า ให้ใส่ค่าเริ่มต้น" },
      { en: "Write the header as def noodle_bill(bowls, price=40, tip=0): and keep the order.", th: "เขียนหัวฟังก์ชันเป็น def noodle_bill(bowls, price=40, tip=0): และเรียงลำดับตามนี้" },
      { en: NOODLE, th: NOODLE },
    ],
  },
  {
    id: "g8-func-04-sports-day",
    title: { en: "Sports Day Points", th: "คะแนนกีฬาสี" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Functions can call functions", th: "ฟังก์ชันเรียกฟังก์ชันได้" },
      points: [
        { en: "Write a small function once, then use it inside a bigger one.", th: "เขียนฟังก์ชันเล็กครั้งเดียว แล้วใช้ในฟังก์ชันที่ใหญ่กว่า" },
        { en: "return ends the function at once, so elif chains with return are tidy.", th: "return จบฟังก์ชันทันที ทำให้ใช้ elif กับ return ได้เรียบร้อย" },
        { en: "If you fix the small function, every function that uses it is fixed too.", th: "แก้ฟังก์ชันเล็กที่เดียว ทุกฟังก์ชันที่เรียกใช้ก็ถูกแก้ไปด้วย" },
      ],
      example: "def square(n):\n    return n * n\n\ndef sum_of_squares(a, b):\n    return square(a) + square(b)",
    },
    task: {
      en: "Write points(place): 1st place gets 5, 2nd gets 3, 3rd gets 1, anything else gets 0.\nThen write team_points(a, b, c) that adds up the points for three races. It must call points().\nteam_points(1, 3, 2) returns 9.",
      th: "เขียน points(place): ที่ 1 ได้ 5 ที่ 2 ได้ 3 ที่ 3 ได้ 1 อันดับอื่นได้ 0\nแล้วเขียน team_points(a, b, c) รวมคะแนนจาก 3 การแข่งขัน โดยต้องเรียก points()\nteam_points(1, 3, 2) คืนค่า 9",
    },
    starter: "def points(place):\n    if place == 1:\n        return 5\n    return 0\n\ndef team_points(a, b, c):\n    return 0\n",
    tests: [
      { kind: "call", call: "points(1)", expect: "5" },
      { kind: "call", call: "points(3)", expect: "1" },
      { kind: "call", call: "team_points(1, 3, 2)", expect: "9" },
      { kind: "call", call: "points(7)", expect: "0", hidden: true },
      { kind: "call", call: "team_points(4, 2, 2)", expect: "6", hidden: true },
      { kind: "call", call: "team_points(5, 6, 1)", expect: "5", hidden: true },
      {
        kind: "assert",
        label: { en: "team_points calls points()", th: "team_points เรียกใช้ points()" },
        code: 'points = lambda place: 100\nassert team_points(9, 9, 9) == 300, "team_points should add up points(a), points(b) and points(c)"',
        hidden: true,
      },
    ],
    mustUse: [DEF, RETURN],
    optimalLines: 11,
    reference: POINTS + "\n\nprint(team_points(1, 3, 2))\n",
    wrongs: [
      "def points(place):\n    if place == 1:\n        return 5\n    elif place == 2:\n        return 3\n    return 0\n\ndef team_points(a, b, c):\n    return points(a) + points(b) + points(c)\n",
      "def points(place):\n    if place == 1:\n        return 5\n    elif place == 2:\n        return 3\n    elif place == 3:\n        return 1\n    return 0\n\ndef team_points(a, b, c):\n    return points(a + b + c)\n",
      "def points(place):\n    if place == 1:\n        return 5\n    elif place == 2:\n        return 3\n    elif place == 3:\n        return 1\n    return 0\n\ndef team_points(a, b, c):\n    return 9\n",
    ],
    intro: {
      en: "It's Sports Day! Each team runs three races. Build a scoreboard from two functions that work together.",
      th: "วันกีฬาสีมาแล้ว! แต่ละสีวิ่งแข่ง 3 รายการ มาสร้างกระดานคะแนนจากสองฟังก์ชันที่ทำงานร่วมกัน",
    },
    win: { en: "The scoreboard adds up every race!", th: "กระดานคะแนนรวมทุกการแข่งขันแล้ว!" },
    lesson: {
      en: "Break a job into small functions. A bigger function can call the small one many times.",
      th: "แบ่งงานเป็นฟังก์ชันเล็กๆ ฟังก์ชันที่ใหญ่กว่าเรียกใช้ฟังก์ชันเล็กได้หลายครั้ง",
    },
    hints: [
      { en: "points needs a branch for 1, 2 and 3, then return 0 for anything else.", th: "points ต้องมีทางเลือกสำหรับ 1, 2 และ 3 แล้ว return 0 สำหรับอันดับอื่น" },
      { en: "team_points returns points(a) + points(b) + points(c).", th: "team_points คืนค่า points(a) + points(b) + points(c)" },
      { en: POINTS, th: POINTS },
    ],
  },
  {
    id: "g8-func-05-report-card",
    title: { en: "Report Card Machine", th: "เครื่องออกใบรายงานผล" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Small functions, big job", th: "ฟังก์ชันเล็ก งานใหญ่" },
      points: [
        { en: "Check the biggest band first: if score >= 80, then elif score >= 70, and so on.", th: "เช็กช่วงสูงสุดก่อน: if score >= 80 แล้วค่อย elif score >= 70 ไปเรื่อยๆ" },
        { en: "min(a, b) gives the smaller value, so min(total, 100) caps a score at 100.", th: "min(a, b) ให้ค่าที่น้อยกว่า min(total, 100) จึงจำกัดคะแนนไม่ให้เกิน 100" },
        { en: "A default argument (bonus=0) keeps the usual call short.", th: "อาร์กิวเมนต์ค่าเริ่มต้น (bonus=0) ทำให้การเรียกปกติสั้นลง" },
        { en: "Call the helper inside an f-string: f\"... {grade(total)}\"", th: "เรียกฟังก์ชันช่วยใน f-string ได้: f\"... {grade(total)}\"" },
      ],
      example: 'def size(cm):\n    if cm >= 170:\n        return "L"\n    elif cm >= 150:\n        return "M"\n    return "S"\n\ndef label(name, cm, extra=0):\n    return f"{name}: {size(cm + extra)}"',
    },
    task: {
      en: 'Write grade(score): 80 or more → 4, 70 or more → 3, 60 or more → 2, 50 or more → 1, below 50 → 0.\nThen write report(name, score, bonus=0). Add the bonus, cap the total at 100, and return\n"<name>: <total> points, grade <grade>"\nreport("Ploy", 72) returns "Ploy: 72 points, grade 3".\nreport("Ton", 78, 5) returns "Ton: 83 points, grade 4".',
      th: 'เขียน grade(score): ตั้งแต่ 80 → 4, ตั้งแต่ 70 → 3, ตั้งแต่ 60 → 2, ตั้งแต่ 50 → 1, ต่ำกว่า 50 → 0\nแล้วเขียน report(name, score, bonus=0) บวกคะแนนพิเศษ จำกัดไม่เกิน 100 แล้วคืนค่า\n"<name>: <total> points, grade <grade>"\nreport("Ploy", 72) คืนค่า "Ploy: 72 points, grade 3"\nreport("Ton", 78, 5) คืนค่า "Ton: 83 points, grade 4"',
    },
    starter: 'def grade(score):\n    if score >= 80:\n        return 4\n    return 0\n\ndef report(name, score):\n    return f"{name}: {score} points"\n',
    tests: [
      { kind: "call", call: "grade(85)", expect: "4" },
      { kind: "call", call: "grade(64)", expect: "2" },
      { kind: "call", call: 'report("Ploy", 72)', expect: "'Ploy: 72 points, grade 3'" },
      { kind: "call", call: 'report("Ton", 78, 5)', expect: "'Ton: 83 points, grade 4'" },
      { kind: "call", call: "[grade(80), grade(70), grade(60), grade(50), grade(49)]", expect: "[4, 3, 2, 1, 0]", hidden: true },
      { kind: "call", call: 'report("Nok", 98, 5)', expect: "'Nok: 100 points, grade 4'", hidden: true },
      { kind: "call", call: 'report("Beam", 45, bonus=5)', expect: "'Beam: 50 points, grade 1'", hidden: true },
      {
        kind: "assert",
        label: { en: "report calls grade()", th: "report เรียกใช้ grade()" },
        code: 'grade = lambda s: "A"\nassert report("Fah", 90) == "Fah: 90 points, grade A", "report should use grade(total) for the grade"',
        hidden: true,
      },
    ],
    mustUse: [DEF, RETURN],
    optimalLines: 14,
    reference: REPORT + '\n\nprint(report("Ploy", 72))\n',
    wrongs: [
      'def grade(score):\n    if score > 80:\n        return 4\n    elif score > 70:\n        return 3\n    elif score > 60:\n        return 2\n    elif score > 50:\n        return 1\n    return 0\n\ndef report(name, score, bonus=0):\n    total = min(score + bonus, 100)\n    return f"{name}: {total} points, grade {grade(total)}"\n',
      'def grade(score):\n    if score >= 80:\n        return 4\n    elif score >= 70:\n        return 3\n    elif score >= 60:\n        return 2\n    elif score >= 50:\n        return 1\n    return 0\n\ndef report(name, score, bonus=0):\n    total = score + bonus\n    return f"{name}: {total} points, grade {grade(total)}"\n',
      'def grade(score):\n    if score >= 80:\n        return 4\n    elif score >= 70:\n        return 3\n    elif score >= 60:\n        return 2\n    elif score >= 50:\n        return 1\n    return 0\n\ndef report(name, score, bonus=0):\n    total = min(score + bonus, 100)\n    return f"{name}: {total} points, grade {grade(score)}"\n',
    ],
    intro: {
      en: "Boss time! The school needs a machine that turns scores into grades and prints a line for every student.",
      th: "ด่านบอส! โรงเรียนอยากได้เครื่องที่แปลงคะแนนเป็นเกรด แล้วออกรายงานให้นักเรียนทุกคน",
    },
    win: { en: "Report cards for the whole school, done by two small functions!", th: "ใบรายงานผลของทั้งโรงเรียน เสร็จด้วยสองฟังก์ชันเล็กๆ!" },
    lesson: {
      en: "Split the job: one function decides the grade, another builds the line and calls it. Defaults keep calls simple.",
      th: "แบ่งงาน: ฟังก์ชันหนึ่งตัดสินเกรด อีกฟังก์ชันสร้างข้อความและเรียกใช้ตัวแรก ค่าเริ่มต้นทำให้เรียกใช้ง่าย",
    },
    hints: [
      { en: "In grade, use >= in every band: 80 is a 4, not a 3.", th: "ใน grade ใช้ >= ทุกช่วง: 80 ได้ 4 ไม่ใช่ 3" },
      { en: "In report: total = min(score + bonus, 100), then call grade(total), not grade(score).", th: "ใน report: total = min(score + bonus, 100) แล้วเรียก grade(total) ไม่ใช่ grade(score)" },
      { en: REPORT, th: REPORT },
    ],
  },
];
