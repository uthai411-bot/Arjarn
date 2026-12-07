// Grade 7 · Island 6 · Bug Buoy: the starter is a broken program. Fix syntax errors
// (missing brackets, quotes, colons, indentation), then logic errors (off-by-one,
// wrong comparison, wrong variable, wrong operator). The boss mixes every kind.
import type { CodeLevelData } from "../../codeLevels";

const timesTable = (n: number) =>
  Array.from({ length: 12 }, (_, i) => `${n} x ${i + 1} = ${n * (i + 1)}`).join("\n");

export const BUG_BUOY: CodeLevelData[] = [
  {
    id: "g7-debug-01-brackets",
    title: { en: "Never Closed", th: "ลืมปิด" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "Read the red error message", th: "อ่านข้อความแจ้งข้อผิดพลาดสีแดง" },
      points: [
        { en: "A bug is a mistake in code. Every coder makes them, every day!", th: "บั๊กคือข้อผิดพลาดในโค้ด นักโค้ดทุกคนก็ทำพลาดได้ทุกวัน!" },
        { en: "A SyntaxError means Python cannot read your code. It tells you the line number.", th: "SyntaxError แปลว่าไพทอนอ่านโค้ดไม่ออก และจะบอกเลขบรรทัดให้" },
        { en: "\"was never closed\" means a ( or a \" has no partner. Count them in pairs.", th: "\"was never closed\" แปลว่า ( หรือ \" ไม่มีคู่ปิด ลองนับเป็นคู่ๆ" },
        { en: "Fix one bug, press Check again, then read the next message.", th: "แก้ทีละบั๊ก กด Check ใหม่ แล้วอ่านข้อความถัดไป" },
      ],
      example: '# Broken:  print("Hi there"\n# Fixed:\nprint("Hi there")',
    },
    task: {
      en: "This boat sign program has 2 bugs. Fix them so it prints:\nBoat: Sea Bird\nCrew: 4\nSeats left: 6\nThe boat has 10 seats. Hidden tests use other boats!",
      th: "โปรแกรมป้ายเรือนี้มีบั๊ก 2 จุด แก้ให้พิมพ์:\nBoat: Sea Bird\nCrew: 4\nSeats left: 6\nเรือมี 10 ที่นั่ง การทดสอบลับใช้เรือลำอื่นด้วย!",
    },
    setup: 'boat = "Sea Bird"\ncrew = 4',
    starter: '# This program has 2 bugs. Read the red error message!\nprint("Boat:", boat\nprint("Crew:, crew)\nprint("Seats left:", 10 - crew)\n',
    tests: [
      { kind: "io", stdout: "Boat: Sea Bird\nCrew: 4\nSeats left: 6" },
      { kind: "io", pre: 'boat = "Pla Thong"\ncrew = 7', stdout: "Boat: Pla Thong\nCrew: 7\nSeats left: 3", hidden: true },
      { kind: "io", pre: 'boat = "Mango Express"\ncrew = 10', stdout: "Boat: Mango Express\nCrew: 10\nSeats left: 0", hidden: true },
    ],
    optimalLines: 3,
    reference: 'print("Boat:", boat)\nprint("Crew:", crew)\nprint("Seats left:", 10 - crew)\n',
    wrongs: [
      'print("Boat:", boat)\nprint("Crew:, crew)\nprint("Seats left:", 10 - crew)\n',
      'print("Boat:", boat\nprint("Crew:", crew)\nprint("Seats left:", 10 - crew)\n',
      'print("Boat: Sea Bird")\nprint("Crew:", crew)\nprint("Seats left:", 10 - crew)\n',
    ],
    intro: {
      en: "Welcome to Bug Buoy! These programs are broken. Read the error messages and fix them.",
      th: "ยินดีต้อนรับสู่ทุ่นจับบั๊ก! โปรแกรมพวกนี้พัง อ่านข้อความแจ้งข้อผิดพลาดแล้วแก้ให้หายกัน",
    },
    win: { en: "Both bugs squashed! The boat sign works.", th: "จับบั๊กได้ทั้ง 2 ตัว! ป้ายเรือใช้ได้แล้ว" },
    lesson: {
      en: "Error messages are clues. They tell you the line and what is missing, like a bracket or a quote.",
      th: "ข้อความแจ้งข้อผิดพลาดคือเบาะแส มันบอกบรรทัดและสิ่งที่ขาด เช่น วงเล็บหรือเครื่องหมายคำพูด",
    },
    hints: [
      { en: "Line 1 opens a bracket ( but never closes it.", th: "บรรทัด 1 เปิดวงเล็บ ( แต่ไม่ได้ปิด" },
      { en: "Line 2 opens a quote \" after Crew: but closes it in the wrong place.", th: "บรรทัด 2 เปิดเครื่องหมายคำพูด \" หลัง Crew: แต่ไปปิดผิดที่" },
      {
        en: 'print("Boat:", boat)\nprint("Crew:", crew)\nprint("Seats left:", 10 - crew)',
        th: 'print("Boat:", boat)\nprint("Crew:", crew)\nprint("Seats left:", 10 - crew)',
      },
    ],
  },
  {
    id: "g7-debug-02-colons",
    title: { en: "Colon and Indent", th: "โคลอนกับย่อหน้า" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Colons and indentation", th: "โคลอนและการย่อหน้า" },
      points: [
        { en: "if, elif, else, for and while lines must end with a colon :", th: "บรรทัด if, elif, else, for และ while ต้องจบด้วยโคลอน :" },
        { en: "The lines inside must be indented by 4 spaces.", th: "บรรทัดข้างในต้องย่อหน้าเข้าไป 4 ช่องว่าง" },
        { en: "\"expected ':'\" means a colon is missing. \"expected an indented block\" means a missing indent.", th: "\"expected ':'\" แปลว่าขาดโคลอน \"expected an indented block\" แปลว่าลืมย่อหน้า" },
      ],
      example: 'rain = True\nif rain:\n    print("Take an umbrella")\nelse:\n    print("Wear a hat")',
    },
    task: {
      en: "temp is made for you. The program should print the temperature, then\n\"Hot day! Drink water.\" if temp is over 30, otherwise \"Nice day!\".\nIt has 2 bugs. Fix them!",
      th: "มีตัวแปร temp ให้แล้ว โปรแกรมควรพิมพ์อุณหภูมิ แล้วพิมพ์\n\"Hot day! Drink water.\" ถ้า temp มากกว่า 30 ไม่เช่นนั้นพิมพ์ \"Nice day!\"\nโปรแกรมมีบั๊ก 2 จุด แก้ให้หายเลย!",
    },
    setup: "temp = 36",
    starter: '# 2 bugs. Read the error message, fix one, check again.\nprint("Today:", temp, "degrees")\nif temp > 30\nprint("Hot day! Drink water.")\nelse:\n    print("Nice day!")\n',
    tests: [
      { kind: "io", stdout: "Today: 36 degrees\nHot day! Drink water." },
      { kind: "io", pre: "temp = 25", stdout: "Today: 25 degrees\nNice day!", hidden: true },
      { kind: "io", pre: "temp = 30", stdout: "Today: 30 degrees\nNice day!", hidden: true },
      { kind: "io", pre: "temp = 31", stdout: "Today: 31 degrees\nHot day! Drink water.", hidden: true },
    ],
    mustUse: [{ key: "If", label: { en: "an if statement", th: "คำสั่ง if" } }],
    optimalLines: 5,
    reference: 'print("Today:", temp, "degrees")\nif temp > 30:\n    print("Hot day! Drink water.")\nelse:\n    print("Nice day!")\n',
    wrongs: [
      'print("Today:", temp, "degrees")\nif temp > 30:\nprint("Hot day! Drink water.")\nelse:\n    print("Nice day!")\n',
      'print("Today:", temp, "degrees")\nif temp > 30\n    print("Hot day! Drink water.")\nelse:\n    print("Nice day!")\n',
      'print("Today:", temp, "degrees")\nif temp > 30:\n    print("Hot day! Drink water.")\nprint("Nice day!")\n',
    ],
    intro: {
      en: "The harbor weather board is broken. Python is upset about a colon and an indent.",
      th: "กระดานพยากรณ์อากาศที่ท่าเรือพัง ไพทอนบ่นเรื่องโคลอนกับการย่อหน้า",
    },
    win: { en: "The weather board works on hot days and nice days!", th: "กระดานพยากรณ์อากาศใช้ได้ทั้งวันร้อนและวันสบาย!" },
    lesson: {
      en: "A line that starts a block ends with a colon, and the lines inside are indented.",
      th: "บรรทัดที่เริ่มบล็อกต้องจบด้วยโคลอน และบรรทัดข้างในต้องย่อหน้า",
    },
    hints: [
      { en: "Look at the if line. What should every if line end with?", th: "ดูบรรทัด if สิ บรรทัด if ทุกบรรทัดต้องจบด้วยอะไร?" },
      { en: "Add : after if temp > 30, then indent the print under it by 4 spaces.", th: "ใส่ : หลัง if temp > 30 แล้วย่อหน้า print ข้างใต้เข้าไป 4 ช่อง" },
      {
        en: 'print("Today:", temp, "degrees")\nif temp > 30:\n    print("Hot day! Drink water.")\nelse:\n    print("Nice day!")',
        th: 'print("Today:", temp, "degrees")\nif temp > 30:\n    print("Hot day! Drink water.")\nelse:\n    print("Nice day!")',
      },
    ],
  },
  {
    id: "g7-debug-03-times-table",
    title: { en: "The Missing Row", th: "แถวที่หายไป" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Logic errors: it runs, but it's wrong", th: "ข้อผิดพลาดเชิงตรรกะ: รันได้ แต่ผลผิด" },
      points: [
        { en: "A logic error gives no red message. The program runs but prints the wrong thing.", th: "ข้อผิดพลาดเชิงตรรกะไม่มีข้อความสีแดง โปรแกรมรันได้แต่พิมพ์ผิด" },
        { en: "Compare what you got with what you expected, line by line.", th: "เทียบผลที่ได้กับผลที่ควรได้ทีละบรรทัด" },
        { en: "range(1, 5) gives 1, 2, 3, 4. The stop number is NOT included. Missing the last one is an off-by-one bug.", th: "range(1, 5) ให้ 1, 2, 3, 4 ตัวเลขหยุดจะไม่ถูกนับ การขาดตัวสุดท้ายไปหนึ่งตัวเรียกว่าบั๊กคลาดไปหนึ่ง (off-by-one)" },
      ],
      example: 'for day in range(1, 8):\n    print("Day", day)   # Day 1 to Day 7',
    },
    task: {
      en: "n is made for you. The program should print the n times table from 1 to 12:\n7 x 1 = 7\n...\n7 x 12 = 84\nIt runs, but it has 2 logic bugs. Find them!",
      th: "มีตัวแปร n ให้แล้ว โปรแกรมควรพิมพ์สูตรคูณแม่ n ตั้งแต่ 1 ถึง 12:\n7 x 1 = 7\n...\n7 x 12 = 84\nโปรแกรมรันได้ แต่มีบั๊กเชิงตรรกะ 2 จุด หาให้เจอ!",
    },
    setup: "n = 7",
    starter: '# It runs... but compare the output with the task!\nfor i in range(1, 12):\n    print(f"{n} x {i} = {n + i}")\n',
    tests: [
      { kind: "io", stdout: timesTable(7) },
      { kind: "io", pre: "n = 3", stdout: timesTable(3), hidden: true },
      { kind: "io", pre: "n = 12", stdout: timesTable(12), hidden: true },
    ],
    mustUse: [{ key: "For", label: { en: "a for loop", th: "ลูป for" } }],
    optimalLines: 2,
    reference: 'for i in range(1, 13):\n    print(f"{n} x {i} = {n * i}")\n',
    wrongs: [
      'for i in range(1, 13):\n    print(f"{n} x {i} = {n + i}")\n',
      'for i in range(1, 12):\n    print(f"{n} x {i} = {n * i}")\n',
      'for i in range(13):\n    print(f"{n} x {i} = {n * i}")\n',
    ],
    intro: {
      en: "The ferry's times-table poster has a missing row, and the sums look strange.",
      th: "โปสเตอร์สูตรคูณบนเรือข้ามฟากมีแถวหายไป แล้วผลคูณก็ดูแปลกๆ",
    },
    win: { en: "All 12 rows, all correct!", th: "ครบ 12 แถว ถูกทุกแถว!" },
    lesson: {
      en: "Logic bugs hide in plain sight. Check the last row (off-by-one) and every operator.",
      th: "บั๊กเชิงตรรกะซ่อนอยู่ตรงหน้า ตรวจแถวสุดท้าย (คลาดไปหนึ่ง) และตรวจเครื่องหมายทุกตัว",
    },
    hints: [
      { en: "Run it. Is there a 7 x 12 row? Is 7 x 1 really 8?", th: "ลองรันดู มีแถว 7 x 12 ไหม? 7 x 1 ได้ 8 จริงหรือ?" },
      { en: "range(1, 12) stops at 11, so use range(1, 13). Times means *, not +.", th: "range(1, 12) หยุดที่ 11 จึงต้องใช้ range(1, 13) และคูณใช้ * ไม่ใช่ +" },
      {
        en: 'for i in range(1, 13):\n    print(f"{n} x {i} = {n * i}")',
        th: 'for i in range(1, 13):\n    print(f"{n} x {i} = {n * i}")',
      },
    ],
  },
  {
    id: "g7-debug-04-exam-scores",
    title: { en: "Exam Score Mix-up", th: "คะแนนสอบสับสน" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Trace the variables", th: "ไล่ดูค่าตัวแปร" },
      points: [
        { en: "Tracing means following the code step by step and writing down each variable.", th: "การไล่โค้ดคือทำตามโค้ดทีละขั้น แล้วจดค่าตัวแปรแต่ละตัว" },
        { en: "Test the edges: a score of exactly 50 must count as a pass if the rule is \"50 or more\".", th: "ทดสอบค่าขอบ: ถ้ากฎคือ \"50 ขึ้นไป\" คะแนน 50 พอดีต้องนับว่าผ่าน" },
        { en: "> means more than. >= means more than or equal to.", th: "> แปลว่ามากกว่า ส่วน >= แปลว่ามากกว่าหรือเท่ากับ" },
        { en: "Make sure you print the variable that holds the answer.", th: "ต้องพิมพ์ตัวแปรที่เก็บคำตอบจริงๆ" },
      ],
      example: 'smallest = 100\nfor t in range(3):\n    x = int(input())\n    if x < smallest:\n        smallest = x\nprint(smallest)',
    },
    task: {
      en: "The first input is how many students. Then one score per line.\nPrint the best score and how many passed (50 or more):\nBest: 88\nPassed: 3\nThere are 3 logic bugs.",
      th: "ข้อมูลแรกคือจำนวนนักเรียน แล้วตามด้วยคะแนนบรรทัดละคน\nพิมพ์คะแนนสูงสุด และจำนวนคนที่สอบผ่าน (50 ขึ้นไป):\nBest: 88\nPassed: 3\nมีบั๊กเชิงตรรกะ 3 จุด",
    },
    sampleInput: "4\n70\n88\n50\n45",
    starter:
      "# 3 logic bugs. Trace it with the sample input!\nn = int(input())\nbest = 0\npassed = 0\nfor i in range(n):\n    score = int(input())\n    if score < best:\n        best = score\n    if score > 50:\n        passed = passed + 1\nprint(\"Best:\", score)\nprint(\"Passed:\", passed)\n",
    tests: [
      { kind: "io", stdin: "4\n70\n88\n50\n45", stdout: "Best: 88\nPassed: 3" },
      { kind: "io", stdin: "3\n50\n20\n35", stdout: "Best: 50\nPassed: 1", hidden: true },
      { kind: "io", stdin: "5\n12\n99\n60\n49\n51", stdout: "Best: 99\nPassed: 3", hidden: true },
    ],
    mustUse: [{ key: "For", label: { en: "a for loop", th: "ลูป for" } }],
    optimalLines: 11,
    reference:
      "n = int(input())\nbest = 0\npassed = 0\nfor i in range(n):\n    score = int(input())\n    if score > best:\n        best = score\n    if score >= 50:\n        passed = passed + 1\nprint(\"Best:\", best)\nprint(\"Passed:\", passed)\n",
    wrongs: [
      "n = int(input())\nbest = 0\npassed = 0\nfor i in range(n):\n    score = int(input())\n    if score > best:\n        best = score\n    if score > 50:\n        passed = passed + 1\nprint(\"Best:\", score)\nprint(\"Passed:\", passed)\n",
      "n = int(input())\nbest = 0\npassed = 0\nfor i in range(n):\n    score = int(input())\n    if score > best:\n        best = score\n    if score >= 50:\n        passed = passed + 1\nprint(\"Best:\", score)\nprint(\"Passed:\", passed)\n",
      "n = int(input())\nbest = 0\npassed = 0\nfor i in range(n):\n    score = int(input())\n    if score > best:\n        best = score\n    if score > 50:\n        passed = passed + 1\nprint(\"Best:\", best)\nprint(\"Passed:\", passed)\n",
    ],
    intro: {
      en: "Kru Somchai's score checker gives strange answers. Trace it and catch 3 sneaky bugs!",
      th: "โปรแกรมเช็กคะแนนของครูสมชายให้คำตอบแปลกๆ ไล่โค้ดแล้วจับบั๊กแอบซ่อน 3 ตัวกัน!",
    },
    win: { en: "Best score and pass count are right for every class!", th: "คะแนนสูงสุดและจำนวนคนผ่านถูกต้องทุกห้องแล้ว!" },
    lesson: {
      en: "Trace with real data and test the edges. A wrong sign or a wrong variable is easy to miss.",
      th: "ไล่โค้ดด้วยข้อมูลจริงและทดสอบค่าขอบ เครื่องหมายผิดหรือตัวแปรผิดมองข้ามได้ง่ายมาก",
    },
    hints: [
      { en: "Trace it: with best = 0 and score = 70, is 70 < 0? So best never changes.", th: "ลองไล่ดู: ถ้า best = 0 และ score = 70 แล้ว 70 < 0 ไหม? best เลยไม่เคยเปลี่ยน" },
      { en: "Use score > best, use score >= 50 so 50 passes, and print best, not score.", th: "ใช้ score > best ใช้ score >= 50 เพื่อให้ 50 ผ่าน และพิมพ์ best ไม่ใช่ score" },
      {
        en: "n = int(input())\nbest = 0\npassed = 0\nfor i in range(n):\n    score = int(input())\n    if score > best:\n        best = score\n    if score >= 50:\n        passed = passed + 1\nprint(\"Best:\", best)\nprint(\"Passed:\", passed)",
        th: "n = int(input())\nbest = 0\npassed = 0\nfor i in range(n):\n    score = int(input())\n    if score > best:\n        best = score\n    if score >= 50:\n        passed = passed + 1\nprint(\"Best:\", best)\nprint(\"Passed:\", passed)",
      },
    ],
  },
  {
    id: "g7-debug-05-fun-run",
    title: { en: "Fun-Run Fund Fixer", th: "ซ่อมโปรแกรมระดมทุนเดินวิ่ง" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "A debugging plan", th: "แผนการแก้บั๊ก" },
      points: [
        { en: "Fix syntax errors first. Python can't run anything until they are gone.", th: "แก้ SyntaxError ก่อน ไพทอนจะรันอะไรไม่ได้เลยจนกว่าจะหมด" },
        { en: "Then run it. A TypeError like \"int + str\" means you forgot int() around input().", th: "แล้วลองรัน ถ้าเจอ TypeError แบบ \"int + str\" แปลว่าลืมใส่ int() ครอบ input()" },
        { en: "Then trace for logic bugs: counters add 1, and check \"or equal\" edges.", th: "จากนั้นไล่หาบั๊กเชิงตรรกะ: ตัวนับต้องบวกทีละ 1 และเช็กค่าขอบ \"หรือเท่ากับ\"" },
        { en: "Try odd inputs too, like stopping straight away with 0.", th: "ลองข้อมูลแปลกๆ ด้วย เช่น ป้อน 0 ทันทีตั้งแต่แรก" },
      ],
      example: 'x = input()      # "5" is text!\ny = int(x) + 1   # 6',
    },
    task: {
      en: "goal is made for you (500 baht). Read donations, one per line, until 0. Then print:\nDonations: <how many>\nTotal: <total> baht\nthen \"Goal reached!\" if total is at least goal, otherwise \"Need <amount> more baht\".\nThis program has 5 bugs!",
      th: "มีตัวแปร goal ให้แล้ว (500 บาท) รับยอดบริจาคบรรทัดละยอดจนกว่าจะเจอ 0 แล้วพิมพ์:\nDonations: <จำนวนครั้ง>\nTotal: <ยอดรวม> baht\nแล้วพิมพ์ \"Goal reached!\" ถ้ายอดรวมถึงเป้า ไม่เช่นนั้นพิมพ์ \"Need <จำนวน> more baht\"\nโปรแกรมนี้มีบั๊ก 5 จุด!",
    },
    setup: "goal = 500",
    sampleInput: "100\n250\n150\n0",
    starter:
      "# 5 bugs: syntax first, then run it, then trace!\ntotal = 0\ncount = 0\namount = int(input())\nwhile amount != 0\n    total = total + amount\n    count = count + amount\n    amount = input()\nprint(\"Donations:\", count)\nprint(\"Total:\", total, \"baht\")\nif total > goal:\n    print(\"Goal reached!\")\nelse:\n    print(\"Need\", total - goal, \"more baht\")\n",
    tests: [
      { kind: "io", stdin: "100\n250\n150\n0", stdout: "Donations: 3\nTotal: 500 baht\nGoal reached!" },
      { kind: "io", stdin: "50\n120\n0", stdout: "Donations: 2\nTotal: 170 baht\nNeed 330 more baht", hidden: true },
      { kind: "io", pre: "goal = 300", stdin: "200\n200\n0", stdout: "Donations: 2\nTotal: 400 baht\nGoal reached!", hidden: true },
      { kind: "io", stdin: "0", stdout: "Donations: 0\nTotal: 0 baht\nNeed 500 more baht", hidden: true },
    ],
    mustUse: [
      { key: "While", label: { en: "a while loop", th: "ลูป while" } },
      { key: "If", label: { en: "an if statement", th: "คำสั่ง if" } },
    ],
    optimalLines: 13,
    reference:
      "total = 0\ncount = 0\namount = int(input())\nwhile amount != 0:\n    total = total + amount\n    count = count + 1\n    amount = int(input())\nprint(\"Donations:\", count)\nprint(\"Total:\", total, \"baht\")\nif total >= goal:\n    print(\"Goal reached!\")\nelse:\n    print(\"Need\", goal - total, \"more baht\")\n",
    wrongs: [
      "total = 0\ncount = 0\namount = int(input())\nwhile amount != 0:\n    total = total + amount\n    count = count + amount\n    amount = int(input())\nprint(\"Donations:\", count)\nprint(\"Total:\", total, \"baht\")\nif total > goal:\n    print(\"Goal reached!\")\nelse:\n    print(\"Need\", total - goal, \"more baht\")\n",
      "total = 0\ncount = 0\namount = int(input())\nwhile amount != 0:\n    total = total + amount\n    count = count + 1\n    amount = int(input())\nprint(\"Donations:\", count)\nprint(\"Total:\", total, \"baht\")\nif total > goal:\n    print(\"Goal reached!\")\nelse:\n    print(\"Need\", goal - total, \"more baht\")\n",
      "total = 0\ncount = 0\namount = int(input())\nwhile amount != 0:\n    total = total + amount\n    count = count + 1\n    amount = int(input())\nprint(\"Donations:\", count)\nprint(\"Total:\", total, \"baht\")\nif total >= goal:\n    print(\"Goal reached!\")\nelse:\n    print(\"Need\", total - goal, \"more baht\")\n",
    ],
    intro: {
      en: "Boss time! The school fun-run donation counter is full of bugs. Fix all 5 before race day!",
      th: "ด่านบอส! โปรแกรมนับเงินบริจาคงานเดินวิ่งของโรงเรียนเต็มไปด้วยบั๊ก แก้ให้ครบ 5 จุดก่อนวันแข่ง!",
    },
    win: { en: "Every donation counted! The fun run can start.", th: "นับเงินบริจาคครบทุกยอด! งานเดินวิ่งเริ่มได้แล้ว" },
    lesson: {
      en: "Debug in order: syntax errors, then crashes, then logic. Test normal data and the edges.",
      th: "แก้บั๊กตามลำดับ: SyntaxError ก่อน แล้วโปรแกรมพัง แล้วตรรกะ ทดสอบทั้งข้อมูลปกติและค่าขอบ",
    },
    hints: [
      { en: "Start with the while line. Then run it and read the TypeError.", th: "เริ่มที่บรรทัด while ก่อน แล้วรันและอ่าน TypeError" },
      {
        en: "Add the colon, use int(input()) inside the loop, count + 1, total >= goal, and goal - total.",
        th: "เติมโคลอน ใช้ int(input()) ในลูป ใช้ count + 1 ใช้ total >= goal และ goal - total",
      },
      {
        en: "total = 0\ncount = 0\namount = int(input())\nwhile amount != 0:\n    total = total + amount\n    count = count + 1\n    amount = int(input())\nprint(\"Donations:\", count)\nprint(\"Total:\", total, \"baht\")\nif total >= goal:\n    print(\"Goal reached!\")\nelse:\n    print(\"Need\", goal - total, \"more baht\")",
        th: "total = 0\ncount = 0\namount = int(input())\nwhile amount != 0:\n    total = total + amount\n    count = count + 1\n    amount = int(input())\nprint(\"Donations:\", count)\nprint(\"Total:\", total, \"baht\")\nif total >= goal:\n    print(\"Goal reached!\")\nelse:\n    print(\"Need\", goal - total, \"more baht\")",
      },
    ],
  },
];
