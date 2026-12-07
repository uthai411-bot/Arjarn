// Grade 8 · Island 5 · Search Summit: linear search, counting comparisons, first/last
// occurrence, binary search, and comparing the two (สสวท. ม.2 อัลกอริทึมการค้นหา; KS3 searching).
import type { CodeLevelData, CodeRequirement } from "../../codeLevels";

const NO_INDEX: CodeRequirement = { key: "method:index", label: { en: "no .index()", th: "ห้ามใช้ .index()" } };
const NO_IN: CodeRequirement = { key: "In", label: { en: "no \"x in list\" shortcut", th: "ห้ามใช้ทางลัด \"x in list\"" } };
const NO_COUNT: CodeRequirement = { key: "method:count", label: { en: "no .count()", th: "ห้ามใช้ .count()" } };

/** A list that counts how many items the learner's code looks at (index or loop). */
const readsCheck = (call: string, expect: string, limit: number) =>
  [
    "class Shelf(list):",
    "    reads = 0",
    "    def __getitem__(self, i):",
    "        Shelf.reads += 1",
    "        return list.__getitem__(self, i)",
    "    def __iter__(self):",
    "        for i in range(len(self)):",
    "            yield self[i]",
    "books = Shelf(range(0, 2000, 2))",
    `spot = ${call}`,
    `assert spot == ${expect}, f"returned {spot}, expected ${expect}"`,
    `assert Shelf.reads <= ${limit}, f"looked at {Shelf.reads} books. Binary search needs only about 11 looks"`,
  ].join("\n");

export const SEARCH_SUMMIT: CodeLevelData[] = [
  {
    id: "g8-search-01-linear",
    title: { en: "Night Market Map", th: "แผนที่ตลาดนัดกลางคืน" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "Linear search: check one by one", th: "การค้นหาแบบลำดับ: ตรวจทีละตัว" },
      points: [
        { en: "Linear search starts at the front and checks every item in turn.", th: "การค้นหาแบบลำดับเริ่มจากตัวแรก แล้วตรวจทีละตัวไปเรื่อยๆ" },
        { en: "for i in range(len(items)) gives each position, and items[i] is the item there.", th: "for i in range(len(items)) ให้ตำแหน่งทีละตำแหน่ง และ items[i] คือของที่ตำแหน่งนั้น" },
        { en: "return i as soon as you find it. The function stops right there.", th: "เจอเมื่อไหร่ให้ return i ทันที ฟังก์ชันจะหยุดตรงนั้นเลย" },
        { en: "If the loop ends with no match, return -1 to say \"not here\".", th: "ถ้าวนจนจบแล้วไม่เจอ ให้ return -1 เพื่อบอกว่า \"ไม่มี\"" },
      ],
      example: 'def first_big(nums):\n    for i in range(len(nums)):\n        if nums[i] > 100:\n            return i\n    return -1\n\nprint(first_big([20, 150, 300]))  # 1',
    },
    task: {
      en: "Write find_stall(stalls, dish). Return the position of dish in the stalls list, or -1 if no stall sells it.\nfind_stall(stalls, \"Pad Thai\") should be 2.\nCheck the stalls yourself: no .index() and no \"in\" shortcut.",
      th: "เขียนฟังก์ชัน find_stall(stalls, dish) ให้คืนตำแหน่งของ dish ในลิสต์ stalls หรือ -1 ถ้าไม่มีร้านไหนขาย\nfind_stall(stalls, \"Pad Thai\") ต้องได้ 2\nตรวจทีละร้านเอง ห้ามใช้ .index() และทางลัด \"in\"",
    },
    setup: 'stalls = ["Som Tam", "Khao Man Gai", "Pad Thai", "Mango Sticky Rice", "Roti"]',
    starter: "# stalls is made for you\ndef find_stall(stalls, dish):\n    # check each stall in turn\n    return -1\n",
    tests: [
      { kind: "call", call: 'find_stall(stalls, "Pad Thai")', expect: "2" },
      { kind: "call", call: 'find_stall(stalls, "Som Tam")', expect: "0" },
      { kind: "call", call: 'find_stall(stalls, "Roti")', expect: "4", hidden: true },
      { kind: "call", call: 'find_stall(stalls, "Pizza")', expect: "-1", hidden: true },
      { kind: "call", call: 'find_stall([], "Roti")', expect: "-1", hidden: true },
      { kind: "call", call: 'find_stall(["Roti", "Satay", "Roti"], "Roti")', expect: "0", hidden: true },
    ],
    mustUse: [{ key: "FunctionDef", label: { en: "def find_stall", th: "def find_stall" } }],
    mustNotUse: [NO_INDEX, NO_IN],
    optimalLines: 5,
    reference: "def find_stall(stalls, dish):\n    for i in range(len(stalls)):\n        if stalls[i] == dish:\n            return i\n    return -1\n",
    wrongs: [
      "def find_stall(stalls, dish):\n    for i in range(len(stalls)):\n        if stalls[i] == dish:\n            return i\n        else:\n            return -1\n",
      "def find_stall(stalls, dish):\n    for i in range(len(stalls)):\n        if stalls[i] == dish:\n            return i + 1\n    return -1\n",
      "def find_stall(stalls, dish):\n    for i in range(len(stalls) - 1):\n        if stalls[i] == dish:\n            return i\n    return -1\n",
    ],
    intro: {
      en: "Welcome to Search Summit! The night market has a list of stalls. Help hungry visitors find their food.",
      th: "ยินดีต้อนรับสู่ยอดเขาการค้นหา! ตลาดนัดกลางคืนมีลิสต์ร้านค้า ช่วยคนหิวหาของกินกัน",
    },
    win: { en: "Every visitor found their stall! That was a linear search.", th: "ทุกคนหาร้านเจอแล้ว! นี่แหละการค้นหาแบบลำดับ" },
    lesson: {
      en: "Linear search checks items one by one. Return the position when you find it, and -1 after the loop if you never do.",
      th: "การค้นหาแบบลำดับตรวจทีละตัว เจอแล้วคืนตำแหน่ง ถ้าวนจบแล้วไม่เจอ ค่อยคืน -1 หลังลูป",
    },
    hints: [
      { en: "Loop over the positions with for i in range(len(stalls)).", th: "วนตำแหน่งด้วย for i in range(len(stalls))" },
      { en: "Inside: if stalls[i] == dish: return i. Put return -1 after the loop, not inside it.", th: "ข้างในใช้ if stalls[i] == dish: return i ส่วน return -1 ต้องอยู่หลังลูป ไม่ใช่ในลูป" },
      {
        en: "def find_stall(stalls, dish):\n    for i in range(len(stalls)):\n        if stalls[i] == dish:\n            return i\n    return -1",
        th: "def find_stall(stalls, dish):\n    for i in range(len(stalls)):\n        if stalls[i] == dish:\n            return i\n    return -1",
      },
    ],
  },
  {
    id: "g8-search-02-steps",
    title: { en: "Lost and Found", th: "กล่องของหาย" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Counting the work a search does", th: "นับงานที่การค้นหาต้องทำ" },
      points: [
        { en: "Computer scientists measure a search by how many items it checks.", th: "นักวิทยาการคอมพิวเตอร์วัดการค้นหาจากจำนวนของที่ต้องตรวจ" },
        { en: "Add 1 to a counter every time you look at an item.", th: "บวก 1 ให้ตัวนับทุกครั้งที่ดูของหนึ่งชิ้น" },
        { en: "Stop as soon as you find it. Not found means you checked every item.", th: "เจอแล้วหยุดทันที ถ้าไม่เจอแปลว่าตรวจครบทุกชิ้น" },
        { en: "The worst case for linear search is checking the whole list.", th: "กรณีแย่ที่สุดของการค้นหาแบบลำดับคือต้องตรวจทั้งลิสต์" },
      ],
      example: 'count = 0\nfor fruit in ["mango", "durian", "lychee"]:\n    count += 1\n    print(count, fruit)',
    },
    task: {
      en: "Write checks_needed(box, item). Search the box from the front and return how many items you checked. Stop when you find it.\nchecks_needed(box, \"hat\") is 3. If the item is not there, you checked them all.",
      th: "เขียนฟังก์ชัน checks_needed(box, item) ค้นกล่องจากชิ้นแรก แล้วคืนจำนวนชิ้นที่ตรวจไป เจอแล้วหยุด\nchecks_needed(box, \"hat\") ได้ 3 ถ้าไม่มีของชิ้นนั้น แปลว่าตรวจครบทุกชิ้น",
    },
    setup: 'box = ["umbrella", "water bottle", "hat", "pencil case", "jumper"]',
    starter: "# box is made for you\ndef checks_needed(box, item):\n    checks = 0\n    return checks\n",
    tests: [
      { kind: "call", call: 'checks_needed(box, "hat")', expect: "3" },
      { kind: "call", call: 'checks_needed(box, "umbrella")', expect: "1" },
      { kind: "call", call: 'checks_needed(box, "ruler")', expect: "5" },
      { kind: "call", call: 'checks_needed(box, "jumper")', expect: "5", hidden: true },
      { kind: "call", call: 'checks_needed([], "hat")', expect: "0", hidden: true },
      { kind: "call", call: 'checks_needed(["cap", "hat", "hat", "bag"], "hat")', expect: "2", hidden: true },
    ],
    mustUse: [{ key: "FunctionDef", label: { en: "def checks_needed", th: "def checks_needed" } }],
    mustNotUse: [NO_INDEX, NO_IN],
    optimalLines: 7,
    reference: "def checks_needed(box, item):\n    checks = 0\n    for thing in box:\n        checks += 1\n        if thing == item:\n            return checks\n    return checks\n",
    wrongs: [
      "def checks_needed(box, item):\n    checks = 0\n    for thing in box:\n        checks += 1\n    return checks\n",
      "def checks_needed(box, item):\n    for i in range(len(box)):\n        if box[i] == item:\n            return i\n    return len(box)\n",
      "def checks_needed(box, item):\n    checks = 0\n    for thing in box:\n        checks += 1\n        if thing == item:\n            return checks\n    return -1\n",
    ],
    intro: {
      en: "The school lost-and-found box is full! How many things must we check before we find a lost hat?",
      th: "กล่องของหายของโรงเรียนเต็มแล้ว! ต้องตรวจกี่ชิ้นถึงจะเจอหมวกที่หาย?",
    },
    win: { en: "You can measure how hard a search works!", th: "เราวัดได้แล้วว่าการค้นหาต้องทำงานหนักแค่ไหน!" },
    lesson: {
      en: "Count each item you check. Linear search may need to check every item, so long lists mean slow searches.",
      th: "นับของทุกชิ้นที่ตรวจ การค้นหาแบบลำดับอาจต้องตรวจทุกชิ้น ลิสต์ยาวจึงค้นช้า",
    },
    hints: [
      { en: "Add 1 to checks before you compare, so the item you find is counted too.", th: "บวก 1 ให้ checks ก่อนเปรียบเทียบ ชิ้นที่เจอจะได้ถูกนับด้วย" },
      { en: "return checks inside the if when you find it, and again after the loop.", th: "return checks ใน if ตอนเจอ และ return checks อีกครั้งหลังลูป" },
      {
        en: "def checks_needed(box, item):\n    checks = 0\n    for thing in box:\n        checks += 1\n        if thing == item:\n            return checks\n    return checks",
        th: "def checks_needed(box, item):\n    checks = 0\n    for thing in box:\n        checks += 1\n        if thing == item:\n            return checks\n    return checks",
      },
    ],
  },
  {
    id: "g8-search-03-first-last",
    title: { en: "Goal Replay", th: "รีเพลย์ประตู" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "First and last match", th: "ตัวที่เจอครั้งแรกและครั้งสุดท้าย" },
      points: [
        { en: "A list can hold the same item many times.", th: "ลิสต์หนึ่งอาจมีของซ้ำกันหลายครั้ง" },
        { en: "To find the last match, keep searching to the end and remember the newest position.", th: "จะหาตัวสุดท้าย ต้องค้นจนจบ และจำตำแหน่งล่าสุดไว้" },
        { en: "To keep the first match, only set it while it is still -1.", th: "จะเก็บตัวแรก ให้ตั้งค่าเฉพาะตอนที่ยังเป็น -1 อยู่" },
        { en: "A function can return a list: return [a, b].", th: "ฟังก์ชันคืนค่าเป็นลิสต์ได้: return [a, b]" },
      ],
      example: 'rain = [0, 5, 0, 12, 3]\nlast_dry = -1\nfor i in range(len(rain)):\n    if rain[i] == 0:\n        last_dry = i\nprint(last_dry)  # 2',
    },
    task: {
      en: "goals lists who scored each goal, in order. Write first_last(goals, player). Return [first, last]: the positions of the player's first and last goal.\nfirst_last(goals, \"Chanathip\") is [0, 4]. A player with no goals gives [-1, -1].\nNo .index() or .count().",
      th: "goals คือลิสต์ชื่อคนยิงประตูตามลำดับ เขียน first_last(goals, player) ให้คืน [first, last] คือตำแหน่งประตูแรกและประตูสุดท้ายของผู้เล่นคนนั้น\nfirst_last(goals, \"Chanathip\") ได้ [0, 4] ถ้าไม่เคยยิงได้ [-1, -1]\nห้ามใช้ .index() และ .count()",
    },
    setup: 'goals = ["Chanathip", "Teerasil", "Chanathip", "Supachok", "Chanathip", "Teerasil"]',
    starter: "# goals is made for you\ndef first_last(goals, player):\n    first = -1\n    last = -1\n    return [first, last]\n",
    tests: [
      { kind: "call", call: 'first_last(goals, "Chanathip")', expect: "[0, 4]" },
      { kind: "call", call: 'first_last(goals, "Teerasil")', expect: "[1, 5]" },
      { kind: "call", call: 'first_last(goals, "Supachok")', expect: "[3, 3]", hidden: true },
      { kind: "call", call: 'first_last(goals, "Theerathon")', expect: "[-1, -1]", hidden: true },
      { kind: "call", call: 'first_last(["Ekanit", "Ekanit"], "Ekanit")', expect: "[0, 1]", hidden: true },
    ],
    mustUse: [{ key: "FunctionDef", label: { en: "def first_last", th: "def first_last" } }],
    mustNotUse: [NO_INDEX, NO_COUNT, NO_IN],
    optimalLines: 9,
    reference:
      "def first_last(goals, player):\n    first = -1\n    last = -1\n    for i in range(len(goals)):\n        if goals[i] == player:\n            if first == -1:\n                first = i\n            last = i\n    return [first, last]\n",
    wrongs: [
      "def first_last(goals, player):\n    first = -1\n    last = -1\n    for i in range(len(goals)):\n        if goals[i] == player:\n            first = i\n            last = i\n    return [first, last]\n",
      "def first_last(goals, player):\n    for i in range(len(goals)):\n        if goals[i] == player:\n            return [i, i]\n    return [-1, -1]\n",
      "def first_last(goals, player):\n    first = -1\n    last = -1\n    for i in range(len(goals) - 1):\n        if goals[i] == player:\n            if first == -1:\n                first = i\n            last = i\n    return [first, last]\n",
    ],
    intro: {
      en: "The football commentator wants a replay of each player's first and last goal. Find them in the goal list!",
      th: "ผู้บรรยายฟุตบอลอยากฉายรีเพลย์ประตูแรกและประตูสุดท้ายของแต่ละคน หาในลิสต์ประตูให้หน่อย!",
    },
    win: { en: "Replays ready! You found the first and last goal of every player.", th: "รีเพลย์พร้อมแล้ว! หาประตูแรกและประตูสุดท้ายได้ครบทุกคน" },
    lesson: {
      en: "To find the first match you can stop early. To find the last match you must search to the end.",
      th: "หาตัวแรกหยุดก่อนได้ แต่หาตัวสุดท้ายต้องค้นให้จนจบลิสต์",
    },
    hints: [
      { en: "Do not return inside the loop. Search every goal and remember positions.", th: "อย่า return ในลูป ค้นทุกประตูแล้วจำตำแหน่งไว้" },
      { en: "When goals[i] == player: set first only if first == -1, and always set last = i.", th: "เมื่อ goals[i] == player ให้ตั้ง first เฉพาะตอน first == -1 และตั้ง last = i ทุกครั้ง" },
      {
        en: "def first_last(goals, player):\n    first = -1\n    last = -1\n    for i in range(len(goals)):\n        if goals[i] == player:\n            if first == -1:\n                first = i\n            last = i\n    return [first, last]",
        th: "def first_last(goals, player):\n    first = -1\n    last = -1\n    for i in range(len(goals)):\n        if goals[i] == player:\n            if first == -1:\n                first = i\n            last = i\n    return [first, last]",
      },
    ],
  },
  {
    id: "g8-search-04-binary",
    title: { en: "Library Shelf", th: "ชั้นหนังสือห้องสมุด" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Binary search: halve the list each time", th: "การค้นหาแบบทวิภาค: ตัดครึ่งทุกครั้ง" },
      points: [
        { en: "Binary search only works on a sorted list.", th: "การค้นหาแบบทวิภาคใช้ได้กับลิสต์ที่เรียงแล้วเท่านั้น" },
        { en: "Keep low and high, the ends of the part still to search. Look at the middle: mid = (low + high) // 2.", th: "เก็บ low และ high คือขอบของช่วงที่ยังต้องค้น แล้วดูตัวกลาง: mid = (low + high) // 2" },
        { en: "Too small? The target is to the right: low = mid + 1. Too big? high = mid - 1.", th: "ตัวกลางน้อยไป? เป้าหมายอยู่ทางขวา: low = mid + 1 ถ้ามากไป: high = mid - 1" },
        { en: "Loop while low <= high. 1000 books need only about 10 looks!", th: "วนขณะที่ low <= high หนังสือ 1000 เล่มดูแค่ราว 10 ครั้ง!" },
      ],
      example: '# Guess a number from 1 to 100\nlow, high = 1, 100\nmid = (low + high) // 2\nprint("Is it", mid, "?")  # 50',
    },
    task: {
      en: "books is a sorted list of book numbers. Write binary_search(nums, target). Return the position of target, or -1.\nbinary_search(books, 23) is 5.\nA hidden test uses a shelf of 1000 books and counts how many you look at, so it must be a real binary search!",
      th: "books คือลิสต์เลขหนังสือที่เรียงแล้ว เขียน binary_search(nums, target) ให้คืนตำแหน่งของ target หรือ -1\nbinary_search(books, 23) ได้ 5\nการทดสอบลับใช้ชั้นหนังสือ 1000 เล่ม และนับว่าเราดูไปกี่เล่ม จึงต้องเป็นการค้นหาแบบทวิภาคจริงๆ!",
    },
    setup: "books = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]",
    starter: "# books is made for you (sorted!)\ndef binary_search(nums, target):\n    low = 0\n    high = len(nums) - 1\n    return -1\n",
    tests: [
      { kind: "call", call: "binary_search(books, 23)", expect: "5" },
      { kind: "call", call: "binary_search(books, 7)", expect: "-1" },
      { kind: "call", call: "binary_search(books, 2)", expect: "0", hidden: true },
      { kind: "call", call: "binary_search(books, 91)", expect: "9", hidden: true },
      { kind: "call", call: "binary_search([4], 4)", expect: "0", hidden: true },
      { kind: "call", call: "binary_search([1, 3, 5], 9)", expect: "-1", hidden: true },
      {
        kind: "assert",
        label: { en: "Finds book 1234 in 1000 books with few looks", th: "หาเล่ม 1234 จาก 1000 เล่มโดยดูไม่กี่ครั้ง" },
        code: readsCheck("binary_search(books, 1234)", "617", 40),
        hidden: true,
      },
    ],
    mustUse: [{ key: "While", label: { en: "a while loop", th: "ลูป while" } }],
    mustNotUse: [NO_INDEX, NO_IN],
    optimalLines: 12,
    reference:
      "def binary_search(nums, target):\n    low = 0\n    high = len(nums) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if nums[mid] == target:\n            return mid\n        elif nums[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1\n",
    wrongs: [
      "def binary_search(nums, target):\n    low = 0\n    high = len(nums) - 1\n    while low < high:\n        mid = (low + high) // 2\n        if nums[mid] == target:\n            return mid\n        elif nums[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1\n",
      "def binary_search(nums, target):\n    low = 0\n    high = len(nums)\n    while low <= high:\n        mid = (low + high) // 2\n        if nums[mid] == target:\n            return mid\n        elif nums[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1\n",
      "def binary_search(nums, target):\n    i = 0\n    while i < len(nums):\n        if nums[i] == target:\n            return i\n        i += 1\n    return -1\n",
    ],
    intro: {
      en: "The school library has a long sorted shelf. Checking every book is slow. Let's jump to the middle instead!",
      th: "ห้องสมุดโรงเรียนมีชั้นหนังสือยาวที่เรียงไว้แล้ว ตรวจทีละเล่มช้าเกินไป ลองกระโดดไปตรงกลางกันดีกว่า!",
    },
    win: { en: "Found in a few jumps! Binary search halves the shelf every time.", th: "เจอในไม่กี่ครั้ง! การค้นหาแบบทวิภาคตัดชั้นหนังสือครึ่งหนึ่งทุกรอบ" },
    lesson: {
      en: "Binary search looks at the middle of a sorted list and throws away half each time. It is much faster than linear search.",
      th: "การค้นหาแบบทวิภาคดูตัวกลางของลิสต์ที่เรียงแล้ว และตัดทิ้งครึ่งหนึ่งทุกรอบ เร็วกว่าการค้นหาแบบลำดับมาก",
    },
    hints: [
      { en: "Loop while low <= high. Each time, mid = (low + high) // 2.", th: "วนขณะที่ low <= high ทุกรอบ mid = (low + high) // 2" },
      { en: "If nums[mid] == target, return mid. If it is smaller, low = mid + 1. Else high = mid - 1.", th: "ถ้า nums[mid] == target ให้ return mid ถ้าน้อยกว่า low = mid + 1 ถ้าไม่ใช่ high = mid - 1" },
      {
        en: "def binary_search(nums, target):\n    low = 0\n    high = len(nums) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if nums[mid] == target:\n            return mid\n        elif nums[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1",
        th: "def binary_search(nums, target):\n    low = 0\n    high = len(nums) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if nums[mid] == target:\n            return mid\n        elif nums[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1",
      },
    ],
  },
  {
    id: "g8-search-05-race",
    title: { en: "Lucky Draw Race", th: "แข่งค้นสลากกาชาด" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Linear vs binary: which is faster?", th: "แบบลำดับกับแบบทวิภาค: แบบไหนเร็วกว่า?" },
      points: [
        { en: "Linear step = looking at one item. Stop when you find the target.", th: "การค้นหาแบบลำดับ 1 ก้าว = ดูของ 1 ชิ้น เจอแล้วหยุด" },
        { en: "Binary step = one look at nums[mid]. Stop when it matches, or when low > high.", th: "การค้นหาแบบทวิภาค 1 ก้าว = ดู nums[mid] 1 ครั้ง หยุดเมื่อตรงกัน หรือเมื่อ low > high" },
        { en: "break leaves a loop early, so you can keep going after it.", th: "break ออกจากลูปก่อนกำหนด แล้วทำงานต่อหลังลูปได้" },
        { en: "Doubling the list adds only one binary step, but doubles the linear worst case.", th: "ลิสต์ยาวขึ้น 2 เท่า แบบทวิภาคเพิ่มแค่ 1 ก้าว แต่แบบลำดับกรณีแย่สุดเพิ่มเป็น 2 เท่า" },
      ],
      example: 'n = 0\nwhile True:\n    n += 1\n    if n * n > 50:\n        break\nprint(n)  # 8',
    },
    task: {
      en: "At the temple fair, tickets is a sorted list of winning numbers. Write search_report(nums, target). Return [linear, binary]: the steps each search takes.\nUse mid = (low + high) // 2. search_report(tickets, 3) is [1, 3].\nNo .index() and no \"in\" shortcut.",
      th: "ที่งานวัด tickets คือลิสต์เลขสลากที่ถูกรางวัลเรียงไว้แล้ว เขียน search_report(nums, target) ให้คืน [linear, binary] คือจำนวนก้าวของการค้นหาแต่ละแบบ\nใช้ mid = (low + high) // 2 ซึ่ง search_report(tickets, 3) ได้ [1, 3]\nห้ามใช้ .index() และทางลัด \"in\"",
    },
    setup: "tickets = [3, 8, 15, 21, 30, 42, 57]",
    starter: "# tickets is made for you (sorted!)\ndef search_report(nums, target):\n    linear = 0\n    binary = 0\n    return [linear, binary]\n",
    tests: [
      { kind: "call", call: "search_report(tickets, 3)", expect: "[1, 3]" },
      { kind: "call", call: "search_report(tickets, 50)", expect: "[7, 3]" },
      { kind: "call", call: "search_report(list(range(1, 101)), 75)", expect: "[75, 2]" },
      { kind: "call", call: "search_report(list(range(1000, 2000)), 1999)", expect: "[1000, 10]", hidden: true },
      { kind: "call", call: "search_report([7], 7)", expect: "[1, 1]", hidden: true },
      { kind: "call", call: "search_report([], 5)", expect: "[0, 0]", hidden: true },
      { kind: "call", call: "search_report(tickets, 21)", expect: "[4, 1]", hidden: true },
    ],
    mustUse: [{ key: "While", label: { en: "a while loop", th: "ลูป while" } }],
    mustNotUse: [NO_INDEX, NO_IN],
    optimalLines: 19,
    reference:
      "def search_report(nums, target):\n    linear = 0\n    for x in nums:\n        linear += 1\n        if x == target:\n            break\n    binary = 0\n    low = 0\n    high = len(nums) - 1\n    while low <= high:\n        binary += 1\n        mid = (low + high) // 2\n        if nums[mid] == target:\n            break\n        elif nums[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return [linear, binary]\n",
    wrongs: [
      "def search_report(nums, target):\n    linear = len(nums)\n    binary = 0\n    low = 0\n    high = len(nums) - 1\n    while low <= high:\n        binary += 1\n        mid = (low + high) // 2\n        if nums[mid] == target:\n            break\n        elif nums[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return [linear, binary]\n",
      "def search_report(nums, target):\n    linear = 0\n    for x in nums:\n        linear += 1\n        if x == target:\n            break\n    binary = 0\n    low = 0\n    high = len(nums) - 1\n    while low < high:\n        binary += 1\n        mid = (low + high) // 2\n        if nums[mid] == target:\n            break\n        elif nums[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return [linear, binary]\n",
      "def search_report(nums, target):\n    linear = 0\n    for x in nums:\n        linear += 1\n        if x == target:\n            break\n    binary = 0\n    low = 0\n    high = len(nums) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if nums[mid] == target:\n            break\n        elif nums[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n        binary += 1\n    return [linear, binary]\n",
    ],
    intro: {
      en: "Boss time! Two searchers race to find the winning ticket. Count the steps of each and see who wins.",
      th: "ด่านบอส! นักค้นหาสองคนแข่งกันหาสลากที่ถูกรางวัล นับก้าวของแต่ละคนแล้วดูว่าใครชนะ",
    },
    win: {
      en: "Race over! 1000 tickets: linear took 1000 steps, binary took just 10.",
      th: "จบการแข่งขัน! สลาก 1000 ใบ แบบลำดับใช้ 1000 ก้าว แบบทวิภาคใช้แค่ 10 ก้าว",
    },
    lesson: {
      en: "Linear search works on any list but can be slow. Binary search needs a sorted list and is far faster on big lists.",
      th: "การค้นหาแบบลำดับใช้กับลิสต์ไหนก็ได้แต่อาจช้า แบบทวิภาคต้องใช้ลิสต์ที่เรียงแล้ว แต่เร็วกว่ามากเมื่อลิสต์ยาว",
    },
    hints: [
      { en: "Do the two searches one after the other. Use break, not return, so the function keeps going.", th: "ทำการค้นหาสองแบบต่อกัน ใช้ break แทน return ฟังก์ชันจะได้ทำต่อ" },
      { en: "In the while loop, add 1 to binary first, then look at nums[mid].", th: "ในลูป while ให้บวก 1 ให้ binary ก่อน แล้วค่อยดู nums[mid]" },
      {
        en: "def search_report(nums, target):\n    linear = 0\n    for x in nums:\n        linear += 1\n        if x == target:\n            break\n    binary = 0\n    low = 0\n    high = len(nums) - 1\n    while low <= high:\n        binary += 1\n        mid = (low + high) // 2\n        if nums[mid] == target:\n            break\n        elif nums[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return [linear, binary]",
        th: "def search_report(nums, target):\n    linear = 0\n    for x in nums:\n        linear += 1\n        if x == target:\n            break\n    binary = 0\n    low = 0\n    high = len(nums) - 1\n    while low <= high:\n        binary += 1\n        mid = (low + high) // 2\n        if nums[mid] == target:\n            break\n        elif nums[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return [linear, binary]",
      },
    ],
  },
];
