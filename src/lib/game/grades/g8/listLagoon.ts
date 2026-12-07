// Grade 8 · Island 2 · List Lagoon: lists, indexing (and negative indexes), append/remove,
// looping over lists, and total / average / highest written by hand (สสวท. ม.2 ข้อมูลแบบลิสต์;
// KS3 data structures: lists/arrays).
import type { CodeLevelData, CodeRequirement } from "../../codeLevels";

const DEF: CodeRequirement = { key: "FunctionDef", label: { en: "def (a function)", th: "def (ฟังก์ชัน)" } };
const FOR: CodeRequirement = { key: "For", label: { en: "a for loop", th: "ลูป for" } };
const NO_SUM: CodeRequirement = { key: "call:sum", label: { en: "no sum()", th: "ห้ามใช้ sum()" } };
const NO_MAX: CodeRequirement = { key: "call:max", label: { en: "no max()", th: "ห้ามใช้ max()" } };
const NO_MIN: CodeRequirement = { key: "call:min", label: { en: "no min()", th: "ห้ามใช้ min()" } };
const NO_SORTED: CodeRequirement = { key: "call:sorted", label: { en: "no sorted()", th: "ห้ามใช้ sorted()" } };
const NO_SORT: CodeRequirement = { key: "method:sort", label: { en: "no .sort()", th: "ห้ามใช้ .sort()" } };
const NO_INDEX: CodeRequirement = { key: "method:index", label: { en: "no .index()", th: "ห้ามใช้ .index()" } };

const ENDS = 'def ends(boats):\n    return f"First: {boats[0]}, last: {boats[-1]}"';
const BASKET =
  "def update_basket(basket, new_item, old_item):\n    basket.append(new_item)\n    if old_item in basket:\n        basket.remove(old_item)\n    return basket";
const HOT =
  "def hot_days(temps, limit):\n    days = []\n    for i in range(len(temps)):\n        if temps[i] > limit:\n            days.append(i + 1)\n    return days";
const GOALS =
  "def average_goals(goals):\n    if len(goals) == 0:\n        return 0\n    total = 0\n    for g in goals:\n        total += g\n    return round(total / len(goals), 1)";
const STATS =
  "def market_stats(profits):\n    total = 0\n    best = profits[0]\n    day = 1\n    for i in range(len(profits)):\n        total += profits[i]\n        if profits[i] > best:\n            best = profits[i]\n            day = i + 1\n    return [total, round(total / len(profits), 1), best, day]";

export const LIST_LAGOON: CodeLevelData[] = [
  {
    id: "g8-list-01-ends",
    title: { en: "Boat Parade", th: "ขบวนเรือ" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "A list keeps things in order", th: "ลิสต์เก็บของเรียงตามลำดับ" },
      points: [
        { en: "A list uses square brackets: boats = [\"Red\", \"Gold\", \"Blue\"].", th: "ลิสต์ใช้วงเล็บเหลี่ยม: boats = [\"Red\", \"Gold\", \"Blue\"]" },
        { en: "Positions start at 0. boats[0] is the first item.", th: "ตำแหน่งเริ่มที่ 0 boats[0] คือตัวแรก" },
        { en: "Negative positions count from the end. boats[-1] is the last item.", th: "ตำแหน่งติดลบนับจากท้าย boats[-1] คือตัวสุดท้าย" },
        { en: "len(boats) is how many items there are.", th: "len(boats) คือจำนวนของในลิสต์" },
      ],
      example: 'snacks = ["roti", "khanom krok", "satay", "luk chup"]\nprint(snacks[1])   # khanom krok\nprint(snacks[-2])  # satay\nprint(len(snacks)) # 4',
    },
    task: {
      en: 'Write ends(boats). Return "First: <first boat>, last: <last boat>".\nends(["Red", "Gold", "Blue"]) returns "First: Red, last: Blue".\nThe tests use lists of different lengths.',
      th: 'เขียน ends(boats) ให้คืนค่า "First: <เรือลำแรก>, last: <เรือลำสุดท้าย>"\nends(["Red", "Gold", "Blue"]) คืนค่า "First: Red, last: Blue"\nการทดสอบใช้ลิสต์หลายความยาว',
    },
    starter: 'def ends(boats):\n    return f"First: {boats[1]}, last: {boats[2]}"\n\nprint(ends(["Red", "Gold", "Blue"]))\n',
    tests: [
      { kind: "call", call: 'ends(["Red", "Gold", "Blue"])', expect: "'First: Red, last: Blue'" },
      { kind: "call", call: 'ends(["Naga", "Swan", "Dragon", "Tiger", "Fish"])', expect: "'First: Naga, last: Fish'" },
      { kind: "call", call: 'ends(["Lotus", "Moon"])', expect: "'First: Lotus, last: Moon'", hidden: true },
      { kind: "call", call: 'ends(["Solo"])', expect: "'First: Solo, last: Solo'", hidden: true },
    ],
    mustUse: [DEF],
    optimalLines: 3,
    reference: ENDS + '\n\nprint(ends(["Red", "Gold", "Blue"]))\n',
    wrongs: [
      'def ends(boats):\n    return f"First: {boats[1]}, last: {boats[-1]}"\n',
      'def ends(boats):\n    return f"First: {boats[0]}, last: {boats[len(boats)]}"\n',
      'def ends(boats):\n    return f"First: {boats[0]}, last: {boats[2]}"\n',
    ],
    intro: {
      en: "Welcome to List Lagoon! The boat parade is lining up. Who leads, and who comes last?",
      th: "ยินดีต้อนรับสู่ทะเลสาบลิสต์! ขบวนเรือกำลังเข้าแถว ใครนำหน้า และใครอยู่ท้ายสุด?",
    },
    win: { en: "You found the first and last boat in every parade!", th: "หาเรือลำแรกและลำสุดท้ายได้ทุกขบวน!" },
    lesson: {
      en: "List positions start at 0, and -1 always means the last item, however long the list is.",
      th: "ตำแหน่งในลิสต์เริ่มที่ 0 และ -1 หมายถึงตัวสุดท้ายเสมอ ไม่ว่าลิสต์จะยาวแค่ไหน",
    },
    hints: [
      { en: "The first item is at position 0, not 1.", th: "ตัวแรกอยู่ตำแหน่ง 0 ไม่ใช่ 1" },
      { en: "boats[2] only works for 3 boats. boats[-1] is the last one for any list.", th: "boats[2] ใช้ได้แค่ตอนมี 3 ลำ ส่วน boats[-1] คือลำสุดท้ายของทุกลิสต์" },
      { en: ENDS, th: ENDS },
    ],
  },
  {
    id: "g8-list-02-basket",
    title: { en: "Floating Market Basket", th: "ตะกร้าตลาดน้ำ" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Lists can change", th: "ลิสต์เปลี่ยนแปลงได้" },
      points: [
        { en: "basket.append(x) adds x to the end of the list.", th: "basket.append(x) เพิ่ม x ต่อท้ายลิสต์" },
        { en: "basket.remove(x) takes out the first x. It crashes if x is not there.", th: "basket.remove(x) เอา x ตัวแรกออก ถ้าไม่มี x จะเกิดข้อผิดพลาด" },
        { en: "x in basket is True or False, so check before you remove.", th: "x in basket ได้ True หรือ False ให้เช็กก่อนเอาออก" },
        { en: "These change the list itself, so the caller sees the change too.", th: "คำสั่งเหล่านี้แก้ลิสต์ตัวเดิม คนที่เรียกฟังก์ชันจะเห็นการเปลี่ยนแปลงด้วย" },
      ],
      example: 'toys = ["kite", "ball"]\ntoys.append("yo-yo")\nif "ball" in toys:\n    toys.remove("ball")\nprint(toys)  # [\'kite\', \'yo-yo\']',
    },
    task: {
      en: "Write update_basket(basket, new_item, old_item). Add new_item to the end. Then, only if old_item is in the basket, remove it. Change the list itself and return it.\nupdate_basket([\"rice\", \"egg\"], \"fish\", \"egg\") returns [\"rice\", \"fish\"].",
      th: "เขียน update_basket(basket, new_item, old_item) เพิ่ม new_item ต่อท้าย แล้วถ้ามี old_item ในตะกร้า ให้เอาออก แก้ลิสต์เดิมแล้วคืนค่าลิสต์นั้น\nupdate_basket([\"rice\", \"egg\"], \"fish\", \"egg\") คืนค่า [\"rice\", \"fish\"]",
    },
    starter: 'def update_basket(basket, new_item, old_item):\n    basket.append(new_item)\n    return basket\n\nprint(update_basket(["rice", "egg"], "fish", "egg"))\n',
    tests: [
      { kind: "call", call: 'update_basket(["rice", "egg"], "fish", "egg")', expect: "['rice', 'fish']" },
      { kind: "call", call: 'update_basket(["mango"], "lime", "durian")', expect: "['mango', 'lime']" },
      {
        kind: "assert",
        label: { en: "Changes the basket itself", th: "แก้ตะกร้าเดิมเลย" },
        code: 'b = ["chilli", "garlic", "basil"]\nupdate_basket(b, "pork", "garlic")\nassert b == ["chilli", "basil", "pork"], f"the basket became {b}"',
        hidden: true,
      },
      { kind: "call", call: 'update_basket([], "tea", "tea")', expect: "[]", hidden: true },
      { kind: "call", call: 'update_basket(["egg", "egg"], "salt", "egg")', expect: "['egg', 'salt']", hidden: true },
    ],
    mustUse: [
      DEF,
      { key: "method:append", label: { en: ".append()", th: ".append()" } },
      { key: "method:remove", label: { en: ".remove()", th: ".remove()" } },
    ],
    optimalLines: 6,
    reference: BASKET + '\n\nprint(update_basket(["rice", "egg"], "fish", "egg"))\n',
    wrongs: [
      "def update_basket(basket, new_item, old_item):\n    basket.append(new_item)\n    basket.remove(old_item)\n    return basket\n",
      "def update_basket(basket, new_item, old_item):\n    basket = basket + [new_item]\n    if old_item in basket:\n        basket.remove(old_item)\n    return basket\n",
      "def update_basket(basket, new_item, old_item):\n    if old_item in basket:\n        basket.remove(old_item)\n    basket.append(new_item)\n    return basket\n",
    ],
    intro: {
      en: "At the floating market, things go into the basket and come out again. Keep the basket list up to date!",
      th: "ที่ตลาดน้ำ ของถูกใส่ลงตะกร้าแล้วก็ถูกหยิบออก มาทำให้ลิสต์ในตะกร้าถูกต้องเสมอกัน!",
    },
    win: { en: "The basket is always right, and it never crashes!", th: "ตะกร้าถูกต้องเสมอ และไม่พังเลย!" },
    lesson: {
      en: "append adds to the end, remove takes out the first match. Check with in before removing.",
      th: "append เพิ่มต่อท้าย remove เอาตัวแรกที่ตรงออก เช็กด้วย in ก่อนเอาออก",
    },
    hints: [
      { en: "remove crashes if the item is missing. Wrap it in if old_item in basket:", th: "remove พังถ้าไม่มีของนั้น ให้ครอบด้วย if old_item in basket:" },
      { en: "Append first, then remove. Use basket.append, not basket = basket + [...].", th: "append ก่อน แล้วค่อย remove ใช้ basket.append ไม่ใช่ basket = basket + [...]" },
      { en: BASKET, th: BASKET },
    ],
  },
  {
    id: "g8-list-03-hot-days",
    title: { en: "Hot Season Diary", th: "บันทึกหน้าร้อน" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Looping over a list", th: "วนลูปผ่านลิสต์" },
      points: [
        { en: "for t in temps: visits every item, one at a time.", th: "for t in temps: ไปที่ของทุกตัวทีละตัว" },
        { en: "for i in range(len(temps)): gives positions, so temps[i] is the item.", th: "for i in range(len(temps)): ให้ตำแหน่ง แล้ว temps[i] คือของตัวนั้น" },
        { en: "Start with an empty list [] and append what you find.", th: "เริ่มจากลิสต์ว่าง [] แล้ว append สิ่งที่เจอ" },
      ],
      example: "prices = [20, 55, 30, 70]\ncheap = []\nfor i in range(len(prices)):\n    if prices[i] < 40:\n        cheap.append(i)\nprint(cheap)  # [0, 2]",
    },
    task: {
      en: "Write hot_days(temps, limit). temps holds one temperature per day. Return a list of the day numbers (day 1 is the first) that were hotter than limit.\nhot_days([33, 36, 35, 38, 31], 35) returns [2, 4].",
      th: "เขียน hot_days(temps, limit) โดย temps เก็บอุณหภูมิวันละค่า ให้คืนค่าลิสต์ของเลขวัน (วันแรกคือวันที่ 1) ที่ร้อนกว่า limit\nhot_days([33, 36, 35, 38, 31], 35) คืนค่า [2, 4]",
    },
    starter: "def hot_days(temps, limit):\n    days = []\n    # loop over the days here\n    return days\n\nprint(hot_days([33, 36, 35, 38, 31], 35))\n",
    tests: [
      { kind: "call", call: "hot_days([33, 36, 35, 38, 31], 35)", expect: "[2, 4]" },
      { kind: "call", call: "hot_days([40, 41, 39], 38)", expect: "[1, 2, 3]" },
      { kind: "call", call: "hot_days([30, 32, 34], 35)", expect: "[]", hidden: true },
      { kind: "call", call: "hot_days([36, 35, 36, 35, 37], 35)", expect: "[1, 3, 5]", hidden: true },
      { kind: "call", call: "hot_days([], 30)", expect: "[]", hidden: true },
    ],
    mustUse: [DEF, FOR],
    optimalLines: 7,
    reference: HOT + "\n\nprint(hot_days([33, 36, 35, 38, 31], 35))\n",
    wrongs: [
      "def hot_days(temps, limit):\n    days = []\n    for i in range(len(temps)):\n        if temps[i] >= limit:\n            days.append(i + 1)\n    return days\n",
      "def hot_days(temps, limit):\n    days = []\n    for i in range(len(temps)):\n        if temps[i] > limit:\n            days.append(i)\n    return days\n",
      "def hot_days(temps, limit):\n    days = []\n    for t in temps:\n        if t > limit:\n            days.append(t)\n    return days\n",
    ],
    intro: {
      en: "April in Thailand is hot! Your diary has a temperature for every day. Which days were scorchers?",
      th: "เดือนเมษายนที่ไทยร้อนมาก! บันทึกของเรามีอุณหภูมิทุกวัน วันไหนร้อนจัดบ้าง?",
    },
    win: { en: "You found every hot day in the diary!", th: "หาวันร้อนจัดในบันทึกได้ครบ!" },
    lesson: {
      en: "Loop with range(len(list)) when you need the position. Positions start at 0, so day = i + 1.",
      th: "วนด้วย range(len(list)) เมื่อต้องการตำแหน่ง ตำแหน่งเริ่มที่ 0 วันที่จึงเป็น i + 1",
    },
    hints: [
      { en: "Use for i in range(len(temps)): so you know which day it is.", th: "ใช้ for i in range(len(temps)): จะได้รู้ว่าเป็นวันที่เท่าไร" },
      { en: "\"Hotter than\" is >, and the day number is i + 1.", th: "\"ร้อนกว่า\" คือ > และเลขวันคือ i + 1" },
      { en: HOT, th: HOT },
    ],
  },
  {
    id: "g8-list-04-goals",
    title: { en: "Goal Average", th: "ค่าเฉลี่ยประตู" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Totals and averages by hand", th: "หาผลรวมและค่าเฉลี่ยเอง" },
      points: [
        { en: "Start total = 0, then add each item inside the loop: total += g.", th: "เริ่ม total = 0 แล้วบวกทีละตัวในลูป: total += g" },
        { en: "Average = total / how many items, which is len(goals).", th: "ค่าเฉลี่ย = ผลรวม / จำนวนของ ซึ่งก็คือ len(goals)" },
        { en: "round(x, 1) keeps 1 decimal place: round(2.666, 1) is 2.7.", th: "round(x, 1) เก็บทศนิยม 1 ตำแหน่ง: round(2.666, 1) ได้ 2.7" },
        { en: "An empty list has no average. Dividing by 0 crashes, so check first.", th: "ลิสต์ว่างไม่มีค่าเฉลี่ย การหารด้วย 0 จะพัง จึงต้องเช็กก่อน" },
      ],
      example: "steps = [4000, 6500, 5200]\ntotal = 0\nfor s in steps:\n    total += s\nprint(total)  # 15700",
    },
    task: {
      en: "Write average_goals(goals). goals holds the goals scored in each match. Return the average, rounded to 1 decimal place. Return 0 for an empty list.\naverage_goals([2, 0, 3, 1]) returns 1.5.\nNo sum(): add them up with a loop.",
      th: "เขียน average_goals(goals) โดย goals เก็บจำนวนประตูที่ยิงได้ในแต่ละนัด ให้คืนค่าเฉลี่ย ปัดทศนิยม 1 ตำแหน่ง ถ้าลิสต์ว่างให้คืนค่า 0\naverage_goals([2, 0, 3, 1]) คืนค่า 1.5\nห้ามใช้ sum() ให้บวกเองด้วยลูป",
    },
    starter: "def average_goals(goals):\n    total = 0\n    return total / 4\n\nprint(average_goals([2, 0, 3, 1]))\n",
    tests: [
      { kind: "call", call: "average_goals([2, 0, 3, 1])", expect: "1.5" },
      { kind: "call", call: "average_goals([3, 3, 3])", expect: "3.0" },
      { kind: "call", call: "average_goals([1, 2, 2])", expect: "1.7", hidden: true },
      { kind: "call", call: "average_goals([5])", expect: "5.0", hidden: true },
      { kind: "call", call: "average_goals([])", expect: "0", hidden: true },
      { kind: "call", call: "average_goals([0, 0, 1, 0, 0, 0])", expect: "0.2", hidden: true },
    ],
    mustUse: [DEF, FOR],
    mustNotUse: [NO_SUM],
    optimalLines: 8,
    reference: GOALS + "\n\nprint(average_goals([2, 0, 3, 1]))\n",
    wrongs: [
      "def average_goals(goals):\n    total = 0\n    for g in goals:\n        total += g\n    return round(total / 4, 1)\n",
      "def average_goals(goals):\n    if len(goals) == 0:\n        return 0\n    total = 0\n    for g in goals:\n        total += g\n    return total // len(goals)\n",
      "def average_goals(goals):\n    if len(goals) == 0:\n        return 0\n    total = 0\n    for g in goals:\n        total = g\n    return round(total / len(goals), 1)\n",
    ],
    intro: {
      en: "The school football team wants to know: how many goals do we score per match, on average?",
      th: "ทีมฟุตบอลโรงเรียนอยากรู้ว่า โดยเฉลี่ยแล้วเรายิงได้นัดละกี่ประตู?",
    },
    win: { en: "The coach has the average for every season!", th: "โค้ชได้ค่าเฉลี่ยของทุกฤดูกาลแล้ว!" },
    lesson: {
      en: "A running total starts at 0 and grows inside the loop. Divide by len() for the average, and guard against an empty list.",
      th: "ผลรวมสะสมเริ่มที่ 0 แล้วเพิ่มขึ้นในลูป หารด้วย len() ได้ค่าเฉลี่ย และกันกรณีลิสต์ว่างไว้ด้วย",
    },
    hints: [
      { en: "Dividing by 4 only works for 4 matches. Use len(goals).", th: "หารด้วย 4 ใช้ได้แค่ตอนมี 4 นัด ให้ใช้ len(goals)" },
      { en: "total += g inside the loop. First: if len(goals) == 0: return 0.", th: "ใช้ total += g ในลูป และเริ่มด้วย if len(goals) == 0: return 0" },
      { en: GOALS, th: GOALS },
    ],
  },
  {
    id: "g8-list-05-market-stats",
    title: { en: "Market Stall Stats", th: "สถิติแผงตลาด" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "One loop, many answers", th: "ลูปเดียว ได้หลายคำตอบ" },
      points: [
        { en: "Keep several variables updated in the same loop: a total and a best-so-far.", th: "อัปเดตตัวแปรหลายตัวในลูปเดียวกัน: ผลรวม และค่าที่ดีที่สุดจนถึงตอนนี้" },
        { en: "Start best at the first item, not 0. A list of losses is all below 0!", th: "ให้ best เริ่มที่ตัวแรก ไม่ใช่ 0 เพราะลิสต์ที่ขาดทุนทุกวันจะติดลบหมด!" },
        { en: "Use > (not >=) to keep the FIRST day when two days tie.", th: "ใช้ > (ไม่ใช่ >=) เพื่อเก็บวันแรกเมื่อมีสองวันเท่ากัน" },
        { en: "A function can return a list of answers: return [a, b, c].", th: "ฟังก์ชันคืนค่าหลายคำตอบเป็นลิสต์ได้: return [a, b, c]" },
      ],
      example: "heights = [150, 162, 158]\ntallest = heights[0]\nfor h in heights:\n    if h > tallest:\n        tallest = h\nprint(tallest)  # 162",
    },
    task: {
      en: "Write market_stats(profits). profits holds each day's profit in baht (a loss is negative). Return a list:\n[total, average rounded to 1 place, best profit, day of the best profit]\nDays start at 1. If two days tie for best, give the first one.\nmarket_stats([120, -30, 200, 50]) returns [340, 85.0, 200, 3].\nNo sum(), max(), min() or sorting.",
      th: "เขียน market_stats(profits) โดย profits เก็บกำไรแต่ละวันเป็นบาท (ขาดทุนเป็นค่าติดลบ) ให้คืนค่าลิสต์:\n[ผลรวม, ค่าเฉลี่ยปัดทศนิยม 1 ตำแหน่ง, กำไรสูงสุด, วันที่ได้กำไรสูงสุด]\nวันเริ่มที่ 1 ถ้ามีสองวันเท่ากัน ให้ตอบวันแรก\nmarket_stats([120, -30, 200, 50]) คืนค่า [340, 85.0, 200, 3]\nห้ามใช้ sum(), max(), min() หรือการเรียงลำดับ",
    },
    starter: "def market_stats(profits):\n    total = 0\n    best = 0\n    day = 0\n    return [total, 0, best, day]\n\nprint(market_stats([120, -30, 200, 50]))\n",
    tests: [
      { kind: "call", call: "market_stats([120, -30, 200, 50])", expect: "[340, 85.0, 200, 3]" },
      { kind: "call", call: "market_stats([80, 95, 60])", expect: "[235, 78.3, 95, 2]" },
      { kind: "call", call: "market_stats([-20, -5, -40])", expect: "[-65, -21.7, -5, 2]", hidden: true },
      { kind: "call", call: "market_stats([70, 150, 90, 150])", expect: "[460, 115.0, 150, 2]", hidden: true },
      { kind: "call", call: "market_stats([300, 10, 20])", expect: "[330, 110.0, 300, 1]", hidden: true },
      { kind: "call", call: "market_stats([45])", expect: "[45, 45.0, 45, 1]", hidden: true },
    ],
    mustUse: [DEF, FOR],
    mustNotUse: [NO_SUM, NO_MAX, NO_MIN, NO_SORTED, NO_SORT, NO_INDEX],
    optimalLines: 11,
    reference: STATS + "\n\nprint(market_stats([120, -30, 200, 50]))\n",
    wrongs: [
      "def market_stats(profits):\n    total = 0\n    best = 0\n    day = 1\n    for i in range(len(profits)):\n        total += profits[i]\n        if profits[i] > best:\n            best = profits[i]\n            day = i + 1\n    return [total, round(total / len(profits), 1), best, day]\n",
      "def market_stats(profits):\n    total = 0\n    best = profits[0]\n    day = 1\n    for i in range(len(profits)):\n        total += profits[i]\n        if profits[i] >= best:\n            best = profits[i]\n            day = i + 1\n    return [total, round(total / len(profits), 1), best, day]\n",
      "def market_stats(profits):\n    total = 0\n    best = profits[0]\n    day = 1\n    for i in range(len(profits)):\n        total += profits[i]\n        if profits[i] > best:\n            best = profits[i]\n            day = i\n    return [total, round(total / len(profits), 1), best, day]\n",
    ],
    intro: {
      en: "Boss time! Your family's market stall kept a profit diary. Find the total, the average and the best day, all by hand.",
      th: "ด่านบอส! แผงตลาดของครอบครัวเราจดกำไรไว้ทุกวัน มาหาผลรวม ค่าเฉลี่ย และวันที่ดีที่สุดด้วยตัวเองกัน",
    },
    win: { en: "One loop, four answers. The stall's stats are ready!", th: "ลูปเดียว ได้ 4 คำตอบ สถิติของแผงพร้อมแล้ว!" },
    lesson: {
      en: "One loop can keep a running total and a best-so-far together. Start the best at the first item and use > to keep the first tie.",
      th: "ลูปเดียวเก็บทั้งผลรวมสะสมและค่าดีที่สุดได้พร้อมกัน ให้ค่าดีที่สุดเริ่มที่ตัวแรก และใช้ > เพื่อเก็บวันแรกเมื่อเท่ากัน",
    },
    hints: [
      { en: "Start with total = 0, best = profits[0] and day = 1, then loop with range(len(profits)).", th: "เริ่มด้วย total = 0, best = profits[0] และ day = 1 แล้ววนด้วย range(len(profits))" },
      { en: "In the loop: total += profits[i]. If profits[i] > best, update best and set day = i + 1.", th: "ในลูป: total += profits[i] ถ้า profits[i] > best ให้อัปเดต best และ day = i + 1" },
      { en: STATS, th: STATS },
    ],
  },
];
