// Grade 7 · Island 4 · For-Loop Ferry: for + range(start, stop, step), times tables,
// accumulators (totals and counts) and printed patterns.
import type { CodeLevelData } from "../../codeLevels";

const useFor = { key: "For", label: { en: "a for loop", th: "ลูป for" } };

export const FOR_LOOP_FERRY: CodeLevelData[] = [
  {
    id: "g7-for-01-tickets",
    title: { en: "Ferry Tickets", th: "ตั๋วเรือข้ามฟาก" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "for repeats code for each number", th: "for ทำโค้ดซ้ำทีละตัวเลข" },
      points: [
        { en: "for i in range(1, 4): runs the indented lines with i = 1, then 2, then 3.", th: "for i in range(1, 4): ทำบรรทัดที่ย่อหน้าไว้ โดย i = 1, 2 แล้วก็ 3" },
        { en: "range(start, stop) stops BEFORE stop. To reach n, write range(1, n + 1).", th: "range(start, stop) หยุดก่อนถึง stop ถ้าอยากได้ถึง n ให้เขียน range(1, n + 1)" },
        { en: "Indent the lines inside the loop with 4 spaces. Lines without indent run once, after the loop.", th: "ย่อหน้าบรรทัดในลูป 4 ช่อง บรรทัดที่ไม่ย่อหน้าจะทำครั้งเดียวหลังลูปจบ" },
      ],
      example: 'for day in range(1, 4):\n    print("Day", day)\nprint("Weekend!")',
    },
    task: {
      en: "n is made for you (the number of passengers). With n = 5, print:\nTicket 1\nTicket 2\nTicket 3\nTicket 4\nTicket 5\nAll aboard!\nThe hidden tests use other values of n.",
      th: "มีตัวแปร n ให้แล้ว (จำนวนผู้โดยสาร) เมื่อ n = 5 ให้พิมพ์:\nTicket 1\nTicket 2\nTicket 3\nTicket 4\nTicket 5\nAll aboard!\nการทดสอบลับจะเปลี่ยนค่า n ด้วยนะ",
    },
    setup: "n = 5",
    starter: '# n is made for you\nfor i in range(3):\n    print("Ticket", i)\n',
    tests: [
      { kind: "io", stdout: "Ticket 1\nTicket 2\nTicket 3\nTicket 4\nTicket 5\nAll aboard!" },
      { kind: "io", pre: "n = 3", stdout: "Ticket 1\nTicket 2\nTicket 3\nAll aboard!", hidden: true },
      { kind: "io", pre: "n = 8", stdout: "Ticket 1\nTicket 2\nTicket 3\nTicket 4\nTicket 5\nTicket 6\nTicket 7\nTicket 8\nAll aboard!", hidden: true },
    ],
    mustUse: [useFor],
    optimalLines: 3,
    reference: 'for i in range(1, n + 1):\n    print(f"Ticket {i}")\nprint("All aboard!")\n',
    wrongs: [
      'for i in range(n):\n    print(f"Ticket {i}")\nprint("All aboard!")\n',
      'for i in range(1, n):\n    print(f"Ticket {i}")\nprint("All aboard!")\n',
      'for i in range(1, 6):\n    print(f"Ticket {i}")\nprint("All aboard!")\n',
    ],
    intro: {
      en: "All aboard the For-Loop Ferry! Every passenger needs a ticket. Let a loop print them for you.",
      th: "ขึ้นเรือข้ามฟากวนซ้ำกันเลย! ผู้โดยสารทุกคนต้องมีตั๋ว ให้ลูปพิมพ์ให้แทนเรา",
    },
    win: { en: "Every passenger has a ticket. One loop did all the work!", th: "ผู้โดยสารได้ตั๋วครบทุกคน ลูปเดียวทำงานทั้งหมดเลย!" },
    lesson: {
      en: "for i in range(1, n + 1) counts from 1 up to n. The loop repeats its indented lines for each number.",
      th: "for i in range(1, n + 1) นับจาก 1 ถึง n ลูปจะทำบรรทัดที่ย่อหน้าซ้ำทุกตัวเลข",
    },
    hints: [
      { en: "range(3) gives 0, 1, 2. Tickets start at 1 and end at n.", th: "range(3) ให้ 0, 1, 2 แต่ตั๋วเริ่มที่ 1 และจบที่ n" },
      { en: "Use range(1, n + 1). Put print(\"All aboard!\") after the loop, with no indent.", th: "ใช้ range(1, n + 1) แล้วใส่ print(\"All aboard!\") หลังลูปโดยไม่ย่อหน้า" },
      {
        en: 'for i in range(1, n + 1):\n    print(f"Ticket {i}")\nprint("All aboard!")',
        th: 'for i in range(1, n + 1):\n    print(f"Ticket {i}")\nprint("All aboard!")',
      },
    ],
  },
  {
    id: "g7-for-02-times-table",
    title: { en: "Times Table Deck", th: "ดาดฟ้าสูตรคูณ" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Use the loop number in your sums", th: "ใช้ตัวเลขของลูปในการคำนวณ" },
      points: [
        { en: "Inside the loop, i is a normal number. You can add, multiply or print it.", th: "ในลูป i เป็นตัวเลขธรรมดา บวก คูณ หรือพิมพ์ก็ได้" },
        { en: "f\"{a} x {b} = {a * b}\" prints a whole sum on one line.", th: "f\"{a} x {b} = {a * b}\" พิมพ์โจทย์คูณทั้งบรรทัดได้ในครั้งเดียว" },
        { en: "range(1, 13) gives 1 to 12: the stop number is never included.", th: "range(1, 13) ให้ 1 ถึง 12 เพราะไม่รวมตัวเลข stop" },
      ],
      example: 'for k in range(1, 4):\n    print(f"{k} squared is {k * k}")',
    },
    task: {
      en: "n is made for you. Print the n times table from 1 to 12. With n = 7:\n7 x 1 = 7\n7 x 2 = 14\n...\n7 x 12 = 84",
      th: "มีตัวแปร n ให้แล้ว พิมพ์สูตรคูณแม่ n ตั้งแต่ 1 ถึง 12 เมื่อ n = 7:\n7 x 1 = 7\n7 x 2 = 14\n...\n7 x 12 = 84",
    },
    setup: "n = 7",
    starter: '# n is made for you\nfor i in range(1, 4):\n    print(n, "x", i)\n',
    tests: [
      {
        kind: "io",
        stdout: "7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35\n7 x 6 = 42\n7 x 7 = 49\n7 x 8 = 56\n7 x 9 = 63\n7 x 10 = 70\n7 x 11 = 77\n7 x 12 = 84",
      },
      {
        kind: "io",
        pre: "n = 3",
        stdout: "3 x 1 = 3\n3 x 2 = 6\n3 x 3 = 9\n3 x 4 = 12\n3 x 5 = 15\n3 x 6 = 18\n3 x 7 = 21\n3 x 8 = 24\n3 x 9 = 27\n3 x 10 = 30\n3 x 11 = 33\n3 x 12 = 36",
        hidden: true,
      },
      {
        kind: "io",
        pre: "n = 12",
        stdout: "12 x 1 = 12\n12 x 2 = 24\n12 x 3 = 36\n12 x 4 = 48\n12 x 5 = 60\n12 x 6 = 72\n12 x 7 = 84\n12 x 8 = 96\n12 x 9 = 108\n12 x 10 = 120\n12 x 11 = 132\n12 x 12 = 144",
        hidden: true,
      },
    ],
    mustUse: [useFor],
    optimalLines: 2,
    reference: 'for i in range(1, 13):\n    print(f"{n} x {i} = {n * i}")\n',
    wrongs: [
      'for i in range(1, 12):\n    print(f"{n} x {i} = {n * i}")\n',
      'for i in range(12):\n    print(f"{n} x {i} = {n * i}")\n',
      'for i in range(1, 13):\n    print(f"{n} x {i} = {n + i}")\n',
    ],
    intro: {
      en: "The ferry crew is practising times tables on deck. Print a whole table with just two lines of code!",
      th: "ลูกเรือกำลังท่องสูตรคูณบนดาดฟ้า มาพิมพ์สูตรคูณทั้งแม่ด้วยโค้ดแค่ 2 บรรทัดกัน!",
    },
    win: { en: "Twelve lines from two lines of code. That's the power of a loop!", th: "โค้ด 2 บรรทัดได้ผลลัพธ์ 12 บรรทัด นี่แหละพลังของลูป!" },
    lesson: {
      en: "The loop variable changes each time round, so one line can print a different sum every time.",
      th: "ตัวแปรของลูปเปลี่ยนทุกรอบ บรรทัดเดียวจึงพิมพ์โจทย์ที่ต่างกันได้ทุกครั้ง",
    },
    hints: [
      { en: "You need i to go 1, 2, ... 12. Which range gives that?", th: "ต้องให้ i เป็น 1, 2, ... 12 ใช้ range แบบไหนดี?" },
      { en: "range(1, 13), and inside the loop print f\"{n} x {i} = {n * i}\".", th: "ใช้ range(1, 13) แล้วในลูปพิมพ์ f\"{n} x {i} = {n * i}\"" },
      {
        en: 'for i in range(1, 13):\n    print(f"{n} x {i} = {n * i}")',
        th: 'for i in range(1, 13):\n    print(f"{n} x {i} = {n * i}")',
      },
    ],
  },
  {
    id: "g7-for-03-timetable",
    title: { en: "Boat Timetable", th: "ตารางเวลาเรือ" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "range with a step, and counting", th: "range แบบกระโดด และการนับ" },
      points: [
        { en: "range(start, stop, step) jumps by step: range(0, 20, 5) gives 0, 5, 10, 15.", th: "range(start, stop, step) กระโดดทีละ step: range(0, 20, 5) ให้ 0, 5, 10, 15" },
        { en: "A negative step counts down: range(10, 0, -2) gives 10, 8, 6, 4, 2.", th: "step ติดลบคือนับถอยหลัง: range(10, 0, -2) ให้ 10, 8, 6, 4, 2" },
        { en: "To count, start a counter at 0 before the loop, and add 1 inside it: count += 1", th: "จะนับ ให้ตั้งตัวนับเป็น 0 ก่อนลูป แล้วบวก 1 ในลูป: count += 1" },
      ],
      example: 'laps = 0\nfor km in range(10, 0, -2):\n    print(km, "km to go")\n    laps += 1\nprint("Laps:", laps)',
    },
    task: {
      en: "gap and last are made for you. A boat leaves every gap minutes, from minute 0 up to minute last (include last if a boat leaves then). With gap = 15 and last = 60, print:\nBoat at minute 0\nBoat at minute 15\nBoat at minute 30\nBoat at minute 45\nBoat at minute 60\nBoats today: 5",
      th: "มีตัวแปร gap และ last ให้แล้ว เรือออกทุก gap นาที ตั้งแต่นาทีที่ 0 จนถึงนาทีที่ last (ถ้ามีเรือออกตอน last ก็นับด้วย) เมื่อ gap = 15 และ last = 60 ให้พิมพ์:\nBoat at minute 0\nBoat at minute 15\nBoat at minute 30\nBoat at minute 45\nBoat at minute 60\nBoats today: 5",
    },
    setup: "gap = 15\nlast = 60",
    starter: '# gap and last are made for you\nfor m in range(0, last):\n    print(f"Boat at minute {m}")\n',
    tests: [
      { kind: "io", stdout: "Boat at minute 0\nBoat at minute 15\nBoat at minute 30\nBoat at minute 45\nBoat at minute 60\nBoats today: 5" },
      { kind: "io", pre: "gap = 20\nlast = 60", stdout: "Boat at minute 0\nBoat at minute 20\nBoat at minute 40\nBoat at minute 60\nBoats today: 4", hidden: true },
      { kind: "io", pre: "gap = 25\nlast = 90", stdout: "Boat at minute 0\nBoat at minute 25\nBoat at minute 50\nBoat at minute 75\nBoats today: 4", hidden: true },
    ],
    mustUse: [useFor],
    optimalLines: 5,
    reference: 'boats = 0\nfor m in range(0, last + 1, gap):\n    print(f"Boat at minute {m}")\n    boats += 1\nprint(f"Boats today: {boats}")\n',
    wrongs: [
      'boats = 0\nfor m in range(0, last, gap):\n    print(f"Boat at minute {m}")\n    boats += 1\nprint(f"Boats today: {boats}")\n',
      'boats = 0\nfor m in range(gap, last + 1, gap):\n    print(f"Boat at minute {m}")\n    boats += 1\nprint(f"Boats today: {boats}")\n',
      'for m in range(0, last + 1, gap):\n    print(f"Boat at minute {m}")\nprint(f"Boats today: {last // gap}")\n',
    ],
    intro: {
      en: "The pier needs a timetable board. Use range with a step to jump from one boat to the next.",
      th: "ท่าเรืออยากได้ป้ายตารางเวลา ใช้ range แบบกระโดดเพื่อข้ามจากเรือลำหนึ่งไปอีกลำ",
    },
    win: { en: "The timetable is up, and every boat is counted!", th: "ติดตารางเวลาแล้ว และนับเรือครบทุกลำ!" },
    lesson: {
      en: "range(start, stop, step) jumps by step. A counter starts at 0 and grows by 1 inside the loop.",
      th: "range(start, stop, step) กระโดดทีละ step ตัวนับเริ่มที่ 0 และเพิ่มทีละ 1 ในลูป",
    },
    hints: [
      { en: "The first boat is at minute 0, and minute last must be included. Remember range stops before stop.", th: "เรือลำแรกออกนาทีที่ 0 และต้องรวมนาทีที่ last ด้วย อย่าลืมว่า range หยุดก่อนถึง stop" },
      { en: "Use range(0, last + 1, gap). Set boats = 0 before the loop and boats += 1 inside it.", th: "ใช้ range(0, last + 1, gap) ตั้ง boats = 0 ก่อนลูป และ boats += 1 ในลูป" },
      {
        en: 'boats = 0\nfor m in range(0, last + 1, gap):\n    print(f"Boat at minute {m}")\n    boats += 1\nprint(f"Boats today: {boats}")',
        th: 'boats = 0\nfor m in range(0, last + 1, gap):\n    print(f"Boat at minute {m}")\n    boats += 1\nprint(f"Boats today: {boats}")',
      },
    ],
  },
  {
    id: "g7-for-04-market-basket",
    title: { en: "Floating Market Basket", th: "ตะกร้าตลาดน้ำ" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Totals: keep adding inside the loop", th: "ยอดรวม: บวกสะสมในลูป" },
      points: [
        { en: "Start total = 0 before the loop. Inside it, total += value adds each new value.", th: "ตั้ง total = 0 ก่อนลูป ในลูปใช้ total += value เพื่อบวกค่าใหม่ทุกครั้ง" },
        { en: "for i in range(count): repeats exactly count times, so you can read count inputs.", th: "for i in range(count): ทำซ้ำ count ครั้งพอดี จึงรับข้อมูลได้ count ค่า" },
        { en: "An if inside the loop lets you count only some values.", th: "ใส่ if ในลูป เพื่อนับเฉพาะบางค่าได้" },
      ],
      example: 'goals = 0\nbig_wins = 0\nfor game in range(3):\n    g = int(input())\n    goals += g\n    if g >= 3:\n        big_wins += 1\nprint(goals, big_wins)',
    },
    task: {
      en: "The first input is how many items are in the basket. Then each price comes on its own line. Print the total, and how many items cost MORE than 50 baht. For the sample input 3, 35, 60, 20:\nTotal: 115 baht\nItems over 50 baht: 1",
      th: "ข้อมูลแรกคือจำนวนของในตะกร้า แล้วตามด้วยราคาของแต่ละชิ้นบรรทัดละราคา ให้พิมพ์ยอดรวม และจำนวนของที่ราคามากกว่า 50 บาท สำหรับข้อมูลตัวอย่าง 3, 35, 60, 20:\nTotal: 115 baht\nItems over 50 baht: 1",
    },
    sampleInput: "3\n35\n60\n20",
    starter: '# Read how many items, then each price\ncount = int(input())\ntotal = 0\nfor i in range(count):\n    price = int(input())\nprint(f"Total: {total} baht")\n',
    tests: [
      { kind: "io", stdin: "3\n35\n60\n20", stdout: "Total: 115 baht\nItems over 50 baht: 1" },
      { kind: "io", stdin: "5\n50\n120\n15\n80\n10", stdout: "Total: 275 baht\nItems over 50 baht: 2", hidden: true },
      { kind: "io", stdin: "1\n45", stdout: "Total: 45 baht\nItems over 50 baht: 0", hidden: true },
    ],
    mustUse: [useFor],
    optimalLines: 10,
    reference:
      'count = int(input())\ntotal = 0\nbig = 0\nfor i in range(count):\n    price = int(input())\n    total += price\n    if price > 50:\n        big += 1\nprint(f"Total: {total} baht")\nprint(f"Items over 50 baht: {big}")\n',
    wrongs: [
      'count = int(input())\ntotal = 0\nbig = 0\nfor i in range(count):\n    price = int(input())\n    total += price\n    if price >= 50:\n        big += 1\nprint(f"Total: {total} baht")\nprint(f"Items over 50 baht: {big}")\n',
      'count = int(input())\ntotal = 0\nbig = 0\nfor i in range(count):\n    price = int(input())\n    total = price\n    if price > 50:\n        big += 1\nprint(f"Total: {total} baht")\nprint(f"Items over 50 baht: {big}")\n',
      'count = int(input())\ntotal = 0\nbig = 0\nfor i in range(count - 1):\n    price = int(input())\n    total += price\n    if price > 50:\n        big += 1\nprint(f"Total: {total} baht")\nprint(f"Items over 50 baht: {big}")\n',
    ],
    intro: {
      en: "At the floating market, every basket is different. Add up the prices, and spot the pricey items!",
      th: "ที่ตลาดน้ำ ตะกร้าแต่ละใบไม่เหมือนกัน มารวมราคาและหาของราคาแพงกัน!",
    },
    win: { en: "Every basket adds up! The boat vendor is very happy.", th: "รวมราคาได้ทุกตะกร้า! แม่ค้าบนเรือดีใจมาก" },
    lesson: {
      en: "An accumulator starts at 0 before the loop and grows inside it. An if inside the loop counts only what you want.",
      th: "ตัวสะสมเริ่มที่ 0 ก่อนลูปและเพิ่มขึ้นในลูป ใส่ if ในลูปเพื่อนับเฉพาะสิ่งที่ต้องการ",
    },
    hints: [
      { en: "Inside the loop, add each price to total with total += price.", th: "ในลูป บวกราคาแต่ละชิ้นเข้า total ด้วย total += price" },
      { en: "Make big = 0 before the loop. Inside it: if price > 50: big += 1. More than 50 means 50 does not count.", th: "ตั้ง big = 0 ก่อนลูป ในลูปเขียน if price > 50: big += 1 คำว่ามากกว่า 50 แปลว่า 50 ไม่นับ" },
      {
        en: 'count = int(input())\ntotal = 0\nbig = 0\nfor i in range(count):\n    price = int(input())\n    total += price\n    if price > 50:\n        big += 1\nprint(f"Total: {total} baht")\nprint(f"Items over 50 baht: {big}")',
        th: 'count = int(input())\ntotal = 0\nbig = 0\nfor i in range(count):\n    price = int(input())\n    total += price\n    if price > 50:\n        big += 1\nprint(f"Total: {total} baht")\nprint(f"Items over 50 baht: {big}")',
      },
    ],
  },
  {
    id: "g7-for-05-lantern-tower",
    title: { en: "Loy Krathong Lantern Tower", th: "หอโคมลอยกระทง" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Drawing patterns with loops", th: "วาดรูปแบบด้วยลูป" },
      points: [
        { en: "\"*\" * 3 makes \"***\". Use the loop number to change how many stars each row has.", th: "\"*\" * 3 ได้ \"***\" ใช้ตัวเลขของลูปกำหนดจำนวนดาวในแต่ละแถว" },
        { en: "Spaces in front push a row to the right: \" \" * 2 + \"*\" gives \"  *\".", th: "ช่องว่างข้างหน้าดันแถวไปทางขวา: \" \" * 2 + \"*\" ได้ \"  *\"" },
        { en: "Rows 1, 2, 3 with 1, 3, 5 stars: that is 2 * row - 1.", th: "แถว 1, 2, 3 มีดาว 1, 3, 5 ดวง คือ 2 * แถว - 1" },
        { en: "Keep a running total in the same loop that draws the rows.", th: "เก็บยอดรวมไปพร้อมกันในลูปเดียวกับที่วาดแถว" },
      ],
      example: 'for row in range(1, 4):\n    print("#" * (row * 2))',
    },
    task: {
      en: "Read a number n. Draw a centred tower of lanterns with n rows: row 1 has 1 star, row 2 has 3, row 3 has 5, and so on. Each row starts with n - row spaces. Then print how many lanterns there are. For n = 3 (· means a space):\n··*\n·***\n*****\nLanterns: 9",
      th: "รับตัวเลข n วาดหอโคมแบบอยู่ตรงกลาง n แถว: แถว 1 มี 1 ดวง แถว 2 มี 3 ดวง แถว 3 มี 5 ดวง ไปเรื่อยๆ แต่ละแถวเริ่มด้วยช่องว่าง n - แถว ช่อง แล้วพิมพ์ว่ามีโคมทั้งหมดกี่ดวง เมื่อ n = 3 (· คือช่องว่าง):\n··*\n·***\n*****\nLanterns: 9",
    },
    sampleInput: "3",
    starter: '# Read n, then draw the tower\nn = int(input())\nfor i in range(1, n + 1):\n    print("*" * i)\n',
    tests: [
      { kind: "io", stdin: "3", stdout: "  *\n ***\n*****\nLanterns: 9" },
      { kind: "io", stdin: "5", stdout: "    *\n   ***\n  *****\n *******\n*********\nLanterns: 25", hidden: true },
      { kind: "io", stdin: "1", stdout: "*\nLanterns: 1", hidden: true },
    ],
    mustUse: [useFor],
    optimalLines: 7,
    reference:
      'n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    stars = 2 * i - 1\n    print(" " * (n - i) + "*" * stars)\n    total += stars\nprint(f"Lanterns: {total}")\n',
    wrongs: [
      'n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    stars = 2 * i - 1\n    print("*" * stars)\n    total += stars\nprint(f"Lanterns: {total}")\n',
      'n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    print(" " * (n - i) + "*" * i)\n    total += i\nprint(f"Lanterns: {total}")\n',
      'n = int(input())\ntotal = 0\nfor i in range(n):\n    stars = 2 * i - 1\n    print(" " * (n - i) + "*" * stars)\n    total += stars\nprint(f"Lanterns: {total}")\n',
    ],
    intro: {
      en: "Boss time! For Loy Krathong, the pier builds a glowing lantern tower. Draw it any size, and count every lantern.",
      th: "ด่านบอส! วันลอยกระทง ท่าเรือจะสร้างหอโคมส่องแสง วาดให้ได้ทุกขนาด และนับโคมให้ครบทุกดวง",
    },
    win: { en: "What a beautiful tower! Your loop drew it and counted every lantern.", th: "หอโคมสวยมาก! ลูปของเราวาดและนับโคมได้ครบทุกดวง" },
    lesson: {
      en: "One loop can draw a pattern and keep a total at the same time. Work out each row from the loop number.",
      th: "ลูปเดียววาดรูปแบบและเก็บยอดรวมไปพร้อมกันได้ คิดแต่ละแถวจากตัวเลขของลูป",
    },
    hints: [
      { en: "Loop i from 1 to n. Row i has 2 * i - 1 stars and n - i spaces in front.", th: "วนให้ i จาก 1 ถึง n แถว i มีดาว 2 * i - 1 ดวง และช่องว่างข้างหน้า n - i ช่อง" },
      { en: "print(\" \" * (n - i) + \"*\" * stars), and add stars to total in the same loop.", th: "print(\" \" * (n - i) + \"*\" * stars) แล้วบวก stars เข้า total ในลูปเดียวกัน" },
      {
        en: 'n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    stars = 2 * i - 1\n    print(" " * (n - i) + "*" * stars)\n    total += stars\nprint(f"Lanterns: {total}")',
        th: 'n = int(input())\ntotal = 0\nfor i in range(1, n + 1):\n    stars = 2 * i - 1\n    print(" " * (n - i) + "*" * stars)\n    total += stars\nprint(f"Lanterns: {total}")',
      },
    ],
  },
];
