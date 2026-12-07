// Grade 9 · Island 3 · Simulation Shoals: random numbers with a fixed seed, dice and coin
// experiments, a queue model and a Monte Carlo estimate (สสวท. ม.3 modelling / simulation).
// Every test reseeds (random.seed(7)) or swaps random.randint for a fixed rule, so results
// are deterministic in the browser and the verifier.
import type { CodeLevelData, CodeRequirement } from "../../codeLevels";
import type { Line } from "../../robotLevels";

const code = String.raw;
const same = (s: string): Line => ({ en: s, th: s });

const SETUP = "import random\nrandom.seed(7)";
const FUNC: CodeRequirement = { key: "FunctionDef", label: { en: "a function", th: "ฟังก์ชัน" } };
const FOR: CodeRequirement = { key: "For", label: { en: "a for loop", th: "ลูป for" } };

const ROLL_REF = code`import random

def roll(n):
    rolls = []
    for i in range(n):
        rolls.append(random.randint(1, 6))
    return rolls
`;

const COIN_REF = code`import random

def heads_share(n):
    heads = 0
    for i in range(n):
        if random.choice(["H", "T"]) == "H":
            heads += 1
    return round(heads / n, 2)
`;

const DICE_REF = code`import random

def dice_totals(n):
    counts = {}
    for total in range(2, 13):
        counts[total] = 0
    for i in range(n):
        total = random.randint(1, 6) + random.randint(1, 6)
        counts[total] += 1
    return counts
`;

const QUEUE_REF = code`import random

def canteen(minutes):
    queue = 0
    longest = 0
    for m in range(minutes):
        queue = queue + random.randint(0, 3)
        queue = max(0, queue - 2)
        longest = max(longest, queue)
    return (queue, longest)
`;

const PI_REF = code`import random

def in_pond(x, y):
    return x * x + y * y <= 1

def estimate_pi(n):
    inside = 0
    for i in range(n):
        if in_pond(random.random(), random.random()):
            inside += 1
    return 4 * inside / n
`;

/** Runs `call` with random.randint replaced by `rule` (a Python lambda), then restores it. */
const withRandint = (rule: string, call: string, expect: string) =>
  code`import random
old = random.randint
random.randint = ${rule}
try:
    got = ${call}
finally:
    random.randint = old
assert got == ${expect}, f"got {got}, expected ${expect}"`;

export const SIMULATION_SHOALS: CodeLevelData[] = [
  {
    id: "g9-sim-01-dice",
    title: { en: "Dice Roller", th: "เครื่องทอยลูกเต๋า" },
    difficulty: 1,
    mode: "python",
    learn: {
      title: { en: "Random numbers", th: "ตัวเลขสุ่ม" },
      points: [
        { en: "import random gives you the random module.", th: "import random นำโมดูลสุ่มเข้ามาใช้" },
        { en: "random.randint(1, 6) gives a whole number from 1 to 6. Both ends count.", th: "random.randint(1, 6) ให้จำนวนเต็มตั้งแต่ 1 ถึง 6 รวมทั้งสองข้าง" },
        { en: "random.seed(7) makes the \"random\" numbers repeat the same way every run. Scientists use seeds to repeat experiments.", th: "random.seed(7) ทำให้ตัวเลข \"สุ่ม\" ออกมาเหมือนเดิมทุกครั้ง นักวิทยาศาสตร์ใช้ seed เพื่อทำการทดลองซ้ำได้" },
      ],
      example: "import random\ncoin = random.randint(0, 1)\nprint(\"heads\" if coin == 1 else \"tails\")",
    },
    task: {
      en: "Write roll(n): roll a dice n times with random.randint(1, 6) and return the list of rolls. The tests set the seed for you.",
      th: "เขียน roll(n): ทอยลูกเต๋า n ครั้งด้วย random.randint(1, 6) แล้วคืนค่าลิสต์ผลการทอย การทดสอบตั้ง seed ไว้ให้แล้ว",
    },
    setup: SETUP,
    starter: "import random\n\ndef roll(n):\n    rolls = []\n    # roll n times\n    return rolls\n",
    tests: [
      {
        kind: "assert",
        label: { en: "roll(5) gives 5 numbers from 1 to 6", th: "roll(5) ได้ตัวเลข 5 ตัว ตั้งแต่ 1 ถึง 6" },
        code: 'r = roll(5)\nassert isinstance(r, list) and len(r) == 5, f"roll(5) gave {r!r}"\nassert all(1 <= x <= 6 for x in r), f"a roll is outside 1 to 6: {r}"',
      },
      {
        kind: "assert",
        label: { en: "Same seed, same rolls as random.randint(1, 6)", th: "seed เดียวกัน ได้ผลเหมือน random.randint(1, 6)" },
        code: 'random.seed(7)\ngot = roll(10)\nrandom.seed(7)\nexp = [random.randint(1, 6) for _ in range(10)]\nassert got == exp, f"got {got}, expected {exp}"',
      },
      { kind: "assert", label: { en: "roll(0) is an empty list", th: "roll(0) ได้ลิสต์ว่าง" }, code: 'assert roll(0) == [], "roll(0) should be []"', hidden: true },
      {
        kind: "assert",
        label: { en: "1000 rolls use every face 1 to 6", th: "ทอย 1000 ครั้ง ได้ครบทุกหน้า 1 ถึง 6" },
        code: 'r = roll(1000)\nassert set(r) == {1, 2, 3, 4, 5, 6}, f"faces seen: {sorted(set(r))}"',
        hidden: true,
      },
    ],
    mustUse: [FUNC, { key: "method:randint", label: { en: "random.randint()", th: "random.randint()" } }],
    optimalLines: 6,
    reference: ROLL_REF,
    wrongs: [
      "import random\n\ndef roll(n):\n    rolls = []\n    for i in range(n):\n        rolls.append(random.randint(0, 6))\n    return rolls\n",
      "import random\n\ndef roll(n):\n    return [random.randint(1, 6)] * n\n",
      "import random\n\ndef roll(n):\n    rolls = []\n    for i in range(1, n):\n        rolls.append(random.randint(1, 6))\n    return rolls\n",
    ],
    intro: {
      en: "Welcome to Simulation Shoals! Computers can run experiments thousands of times. First, a dice!",
      th: "ยินดีต้อนรับสู่สันดอนจำลอง! คอมพิวเตอร์ทำการทดลองได้เป็นพันๆ ครั้ง เริ่มจากลูกเต๋ากันก่อน!",
    },
    win: { en: "Your dice rolls, and the seed makes it repeatable!", th: "ลูกเต๋าทอยได้แล้ว และ seed ทำให้ทดลองซ้ำได้!" },
    lesson: {
      en: "random.randint(a, b) includes both ends. A seed makes a random experiment repeatable.",
      th: "random.randint(a, b) รวมทั้งสองข้าง และ seed ทำให้การทดลองสุ่มทำซ้ำได้",
    },
    hints: [
      { en: "Make an empty list, loop n times, and append one roll each time.", th: "สร้างลิสต์ว่าง วนลูป n รอบ แล้ว append ผลทอยทีละครั้ง" },
      { en: "One roll is random.randint(1, 6). Call it inside the loop, so each roll is new.", th: "ทอยหนึ่งครั้งคือ random.randint(1, 6) เรียกในลูป แต่ละครั้งจะได้ค่าใหม่" },
      same(ROLL_REF),
    ],
  },
  {
    id: "g9-sim-02-coin",
    title: { en: "Coin Toss Lab", th: "ห้องทดลองโยนเหรียญ" },
    difficulty: 2,
    mode: "python",
    learn: {
      title: { en: "Experiments and fractions", th: "การทดลองและสัดส่วน" },
      points: [
        { en: "random.choice([\"H\", \"T\"]) picks one item from the list.", th: "random.choice([\"H\", \"T\"]) เลือกของหนึ่งชิ้นจากลิสต์" },
        { en: "Fraction of heads = heads / flips. It is between 0 and 1.", th: "สัดส่วนหัว = จำนวนหัว / จำนวนครั้ง อยู่ระหว่าง 0 ถึง 1" },
        { en: "round(x, 2) keeps 2 decimal places.", th: "round(x, 2) เก็บทศนิยม 2 ตำแหน่ง" },
        { en: "More flips → the fraction gets closer to 0.5.", th: "ยิ่งโยนมาก → สัดส่วนยิ่งเข้าใกล้ 0.5" },
      ],
      example: 'import random\nsixes = 0\nfor i in range(60):\n    if random.randint(1, 6) == 6:\n        sixes += 1\nprint(round(sixes / 60, 2))',
    },
    task: {
      en: "Write heads_share(n): flip a coin n times with random.choice([\"H\", \"T\"]). Return the fraction of heads, rounded to 2 decimal places.",
      th: "เขียน heads_share(n): โยนเหรียญ n ครั้งด้วย random.choice([\"H\", \"T\"]) คืนค่าสัดส่วนที่ออกหัว ปัดเป็นทศนิยม 2 ตำแหน่ง",
    },
    setup: SETUP,
    starter: "import random\n\ndef heads_share(n):\n    heads = 0\n    # flip n coins\n    return heads\n",
    tests: [
      {
        kind: "assert",
        label: { en: "Same seed, same flips: 20 coins", th: "seed เดียวกัน ได้ผลเหมือนกัน: 20 เหรียญ" },
        code: 'random.seed(7)\ngot = heads_share(20)\nrandom.seed(7)\nflips = [random.choice(["H", "T"]) for _ in range(20)]\nexp = round(flips.count("H") / 20, 2)\nassert got == exp, f"got {got}, expected {exp}"',
      },
      {
        kind: "assert",
        label: { en: "The answer is a fraction from 0 to 1", th: "คำตอบเป็นสัดส่วนตั้งแต่ 0 ถึง 1" },
        code: 's = heads_share(50)\nassert isinstance(s, float) and 0 <= s <= 1, f"got {s!r}"',
      },
      {
        kind: "assert",
        label: { en: "Same seed, same flips: 7 coins (rounding)", th: "seed เดียวกัน: 7 เหรียญ (การปัดเศษ)" },
        code: 'random.seed(7)\ngot = heads_share(7)\nrandom.seed(7)\nflips = [random.choice(["H", "T"]) for _ in range(7)]\nexp = round(flips.count("H") / 7, 2)\nassert got == exp, f"got {got}, expected {exp}"',
        hidden: true,
      },
      {
        kind: "assert",
        label: { en: "1000 flips land near 0.5", th: "โยน 1000 ครั้ง ได้ใกล้ 0.5" },
        code: 's = heads_share(1000)\nassert abs(s - 0.5) < 0.08, f"got {s}"',
        hidden: true,
      },
    ],
    mustUse: [FUNC, FOR, { key: "method:choice", label: { en: "random.choice()", th: "random.choice()" } }],
    optimalLines: 7,
    reference: COIN_REF,
    wrongs: [
      'import random\n\ndef heads_share(n):\n    heads = 0\n    for i in range(n):\n        if random.choice(["H", "T"]) == "H":\n            heads += 1\n    return heads\n',
      'import random\n\ndef heads_share(n):\n    heads = 0\n    for i in range(n):\n        if random.choice(["H", "T"]) == "H":\n            heads += 1\n    return heads / n\n',
      'import random\n\ndef heads_share(n):\n    heads = 0\n    for i in range(n):\n        if random.choice(["H", "T"]) == "H":\n            heads += 1\n    return round(heads // n, 2)\n',
    ],
    intro: {
      en: "Is a coin really fair? Run the experiment and measure the share of heads.",
      th: "เหรียญยุติธรรมจริงไหม? ทำการทดลองแล้ววัดสัดส่วนที่ออกหัวกัน",
    },
    win: { en: "Experiment done! Heads come up about half the time.", th: "ทดลองเสร็จแล้ว! ออกหัวประมาณครึ่งหนึ่งของจำนวนครั้ง" },
    lesson: {
      en: "Count the outcome, divide by the number of trials, and the share settles near the true chance.",
      th: "นับผลที่ต้องการ หารด้วยจำนวนครั้งที่ทดลอง สัดส่วนจะเข้าใกล้โอกาสจริง",
    },
    hints: [
      { en: "Count heads in a loop. Then divide by n with /, not //.", th: "นับจำนวนหัวในลูป แล้วหารด้วย n โดยใช้ / ไม่ใช่ //" },
      { en: "return round(heads / n, 2)", th: "return round(heads / n, 2)" },
      same(COIN_REF),
    ],
  },
  {
    id: "g9-sim-03-two-dice",
    title: { en: "Two-Dice Totals", th: "ผลรวมลูกเต๋าสองลูก" },
    difficulty: 3,
    mode: "python",
    learn: {
      title: { en: "Counting outcomes in a dict", th: "นับผลลัพธ์ด้วยดิกชันนารี" },
      points: [
        { en: "Two dice give totals from 2 to 12.", th: "ลูกเต๋าสองลูกได้ผลรวมตั้งแต่ 2 ถึง 12" },
        { en: "Make every total a key first, starting at 0: range(2, 13).", th: "สร้างทุกผลรวมเป็นคีย์ก่อน เริ่มที่ 0: range(2, 13)" },
        { en: "Roll two separate dice. randint(2, 12) is NOT the same: 7 should be the most common!", th: "ทอยลูกเต๋าสองลูกแยกกัน randint(2, 12) ไม่เหมือนกันนะ: 7 ควรออกบ่อยที่สุด!" },
      ],
      example: 'import random\ncounts = {"H": 0, "T": 0}\nfor i in range(10):\n    counts[random.choice(["H", "T"])] += 1\nprint(counts)',
    },
    task: {
      en: "Write dice_totals(n): roll two dice n times. Each time, total = random.randint(1, 6) + random.randint(1, 6). Return a dict with every total 2 to 12 as a key, and how many times it came up.",
      th: "เขียน dice_totals(n): ทอยลูกเต๋าสองลูก n ครั้ง แต่ละครั้ง total = random.randint(1, 6) + random.randint(1, 6) คืนค่าดิกชันนารีที่มีทุกผลรวม 2 ถึง 12 เป็นคีย์ และจำนวนครั้งที่ออก",
    },
    setup: SETUP,
    starter: "import random\n\ndef dice_totals(n):\n    counts = {}\n    # make keys 2 to 12, then roll\n    return counts\n",
    tests: [
      {
        kind: "assert",
        label: { en: "Keys 2 to 12, counts add up to n", th: "คีย์ 2 ถึง 12 และจำนวนรวมเท่ากับ n" },
        code: 'd = dice_totals(30)\nassert sorted(d) == list(range(2, 13)), f"keys are {sorted(d)}"\nassert sum(d.values()) == 30, f"counts add up to {sum(d.values())}"',
      },
      {
        kind: "assert",
        label: { en: "Same seed, same totals: 100 rolls", th: "seed เดียวกัน ได้ผลเหมือนกัน: 100 ครั้ง" },
        code: 'random.seed(7)\ngot = dice_totals(100)\nrandom.seed(7)\nexp = {t: 0 for t in range(2, 13)}\nfor _ in range(100):\n    a = random.randint(1, 6)\n    b = random.randint(1, 6)\n    exp[a + b] += 1\nassert got == exp, f"got {got}"',
      },
      {
        kind: "assert",
        label: { en: "No rolls: every total is 0", th: "ไม่ทอยเลย: ทุกผลรวมเป็น 0" },
        code: 'assert dice_totals(0) == {t: 0 for t in range(2, 13)}, f"got {dice_totals(0)}"',
        hidden: true,
      },
      {
        kind: "assert",
        label: { en: "7 is the most common total in 6000 rolls", th: "ทอย 6000 ครั้ง 7 ออกบ่อยที่สุด" },
        code: 'd = dice_totals(6000)\nassert max(d, key=d.get) == 7, f"most common is {max(d, key=d.get)}"',
        hidden: true,
      },
    ],
    mustUse: [FUNC, FOR],
    optimalLines: 9,
    reference: DICE_REF,
    wrongs: [
      "import random\n\ndef dice_totals(n):\n    counts = {}\n    for total in range(2, 13):\n        counts[total] = 0\n    for i in range(n):\n        total = random.randint(2, 12)\n        counts[total] += 1\n    return counts\n",
      "import random\n\ndef dice_totals(n):\n    counts = {}\n    for total in range(2, 12):\n        counts[total] = 0\n    for i in range(n):\n        total = random.randint(1, 6) + random.randint(1, 6)\n        counts[total] = counts.get(total, 0) + 1\n    return counts\n",
      "import random\n\ndef dice_totals(n):\n    counts = {}\n    for i in range(n):\n        total = random.randint(1, 6) + random.randint(1, 6)\n        counts[total] = counts.get(total, 0) + 1\n    return counts\n",
    ],
    intro: {
      en: "At the temple fair board game, which two-dice total comes up most? Simulate it!",
      th: "เกมกระดานในงานวัด ผลรวมลูกเต๋าสองลูกเลขไหนออกบ่อยที่สุด? จำลองดูกัน!",
    },
    win: { en: "7 wins! There are more ways to make 7 than any other total.", th: "7 ชนะ! มีวิธีทำให้ได้ 7 มากกว่าผลรวมอื่น" },
    lesson: {
      en: "A simulation can show a pattern: 7 has 6 ways to happen, but 2 and 12 have only 1.",
      th: "การจำลองแสดงรูปแบบให้เห็นได้: 7 เกิดได้ 6 แบบ แต่ 2 และ 12 เกิดได้แบบเดียว",
    },
    hints: [
      { en: "First loop: counts[total] = 0 for total in range(2, 13). Second loop: roll and add 1.", th: "ลูปแรก: counts[total] = 0 สำหรับ total ใน range(2, 13) ลูปที่สอง: ทอยแล้วบวก 1" },
      { en: "total = random.randint(1, 6) + random.randint(1, 6), then counts[total] += 1.", th: "total = random.randint(1, 6) + random.randint(1, 6) แล้ว counts[total] += 1" },
      same(DICE_REF),
    ],
  },
  {
    id: "g9-sim-04-queue",
    title: { en: "Canteen Queue", th: "คิวโรงอาหาร" },
    difficulty: 4,
    mode: "python",
    learn: {
      title: { en: "Modelling a queue, minute by minute", th: "จำลองคิว ทีละนาที" },
      points: [
        { en: "A model follows simple rules step by step, like a clock ticking.", th: "แบบจำลองทำตามกฎง่ายๆ ทีละขั้น เหมือนนาฬิกาเดิน" },
        { en: "Each minute: some students arrive (random), then the cook serves some.", th: "ทุกนาที: มีนักเรียนมาต่อคิว (สุ่ม) แล้วแม่ครัวตักให้จำนวนหนึ่ง" },
        { en: "A queue can't be less than 0. max(0, x) keeps it at 0 or more.", th: "คิวติดลบไม่ได้ max(0, x) ทำให้ค่าเป็น 0 ขึ้นไป" },
        { en: "Track the longest queue to see how busy it gets.", th: "จดคิวที่ยาวที่สุดไว้ จะได้รู้ว่ายุ่งแค่ไหน" },
      ],
      example: "import random\nfish = 10\nfor day in range(5):\n    fish = fish + random.randint(0, 4)\n    fish = max(0, fish - 3)\nprint(fish)",
    },
    task: {
      en: "Write canteen(minutes). Start with queue = 0. Each minute: add random.randint(0, 3) arrivals, then serve 2 (never below 0), then update the longest queue. Return (queue, longest).",
      th: "เขียน canteen(minutes) เริ่มที่ queue = 0 ทุกนาที: บวกคนมาใหม่ random.randint(0, 3) แล้วตักให้ 2 คน (ไม่ต่ำกว่า 0) แล้วอัปเดตคิวที่ยาวที่สุด คืนค่า (queue, longest)",
    },
    setup: SETUP,
    starter: "import random\n\ndef canteen(minutes):\n    queue = 0\n    longest = 0\n    # one loop turn = one minute\n    return (queue, longest)\n",
    tests: [
      {
        kind: "assert",
        label: { en: "3 arrive every minute: the queue grows by 1", th: "มา 3 คนทุกนาที: คิวยาวขึ้นนาทีละ 1" },
        code: withRandint("lambda a, b: 3", "canteen(5)", "(5, 5)"),
      },
      {
        kind: "assert",
        label: { en: "Nobody comes: the queue stays at 0", th: "ไม่มีใครมา: คิวอยู่ที่ 0" },
        code: withRandint("lambda a, b: 0", "canteen(4)", "(0, 0)"),
      },
      {
        kind: "assert",
        label: { en: "A rush, then calm: arrivals 3, 3, 3, 0, 0, 0", th: "ช่วงคนแน่นแล้วซา: มา 3, 3, 3, 0, 0, 0" },
        code: 'seq = iter([3, 3, 3, 0, 0, 0])\n' + withRandint("lambda a, b: next(seq)", "canteen(6)", "(0, 3)"),
        hidden: true,
      },
      {
        kind: "assert",
        label: { en: "Same seed, same lunch: 30 minutes", th: "seed เดียวกัน ได้ผลเหมือนกัน: 30 นาที" },
        code: 'random.seed(7)\ngot = canteen(30)\nrandom.seed(7)\nq = 0\nlong = 0\nfor _ in range(30):\n    q = max(0, q + random.randint(0, 3) - 2)\n    long = max(long, q)\nassert got == (q, long), f"got {got}, expected {(q, long)}"',
        hidden: true,
      },
    ],
    mustUse: [FUNC, FOR, { key: "method:randint", label: { en: "random.randint()", th: "random.randint()" } }],
    optimalLines: 9,
    reference: QUEUE_REF,
    wrongs: [
      "import random\n\ndef canteen(minutes):\n    queue = 0\n    longest = 0\n    for m in range(minutes):\n        queue = max(0, queue - 2)\n        queue = queue + random.randint(0, 3)\n        longest = max(longest, queue)\n    return (queue, longest)\n",
      "import random\n\ndef canteen(minutes):\n    queue = 0\n    longest = 0\n    for m in range(minutes):\n        queue = queue + random.randint(0, 3)\n        queue = queue - 2\n        longest = max(longest, queue)\n    return (queue, longest)\n",
      "import random\n\ndef canteen(minutes):\n    queue = 0\n    longest = 0\n    for m in range(minutes):\n        queue = queue + random.randint(0, 3)\n        longest = max(longest, queue)\n        queue = max(0, queue - 2)\n    return (queue, longest)\n",
    ],
    intro: {
      en: "Lunch time! Will the canteen queue get too long? Model it minute by minute.",
      th: "พักเที่ยงแล้ว! คิวโรงอาหารจะยาวเกินไปไหม? จำลองทีละนาทีกัน",
    },
    win: { en: "Your model shows how the queue grows and shrinks!", th: "แบบจำลองแสดงให้เห็นว่าคิวยาวขึ้นและสั้นลงอย่างไร!" },
    lesson: {
      en: "A simulation is a loop of simple rules. The order of the rules matters!",
      th: "การจำลองคือการวนลูปกฎง่ายๆ และลำดับของกฎมีความสำคัญ!",
    },
    hints: [
      { en: "Inside the loop: arrivals first, then serve 2, then check the longest.", th: "ในลูป: คนมาก่อน แล้วตักให้ 2 คน แล้วเช็กคิวที่ยาวที่สุด" },
      { en: "queue = max(0, queue - 2) stops the queue going below 0. longest = max(longest, queue).", th: "queue = max(0, queue - 2) ทำให้คิวไม่ติดลบ และ longest = max(longest, queue)" },
      same(QUEUE_REF),
    ],
  },
  {
    id: "g9-sim-05-monte-carlo",
    title: { en: "Raindrops on the Pond", th: "หยดฝนบนสระน้ำ" },
    difficulty: 5,
    boss: true,
    mode: "python",
    learn: {
      title: { en: "Monte Carlo: estimate with random tries", th: "มอนติคาร์โล: ประมาณค่าด้วยการสุ่มหลายครั้ง" },
      points: [
        { en: "random.random() gives a number from 0 up to 1.", th: "random.random() ให้ตัวเลขตั้งแต่ 0 ถึงเกือบ 1" },
        { en: "A square field is 1 by 1. A quarter-circle pond of radius 1 sits in its corner.", th: "ทุ่งนาสี่เหลี่ยมกว้าง 1 ยาว 1 มีสระน้ำรูปเสี้ยววงกลมรัศมี 1 อยู่ที่มุม" },
        { en: "A drop at (x, y) is in the pond when x*x + y*y <= 1.", th: "หยดฝนที่ (x, y) ตกในสระเมื่อ x*x + y*y <= 1" },
        { en: "The pond is π/4 of the field. So π ≈ 4 × drops in the pond ÷ all drops.", th: "สระมีพื้นที่ π/4 ของทุ่ง ดังนั้น π ≈ 4 × หยดในสระ ÷ หยดทั้งหมด" },
      ],
      example: "import random\nhits = 0\nfor i in range(100):\n    if random.random() < 0.3:\n        hits += 1\nprint(hits / 100)  # about 0.3",
    },
    task: {
      en: "Write in_pond(x, y): True if x*x + y*y <= 1. Then write estimate_pi(n): drop n raindrops, each at x = random.random(), then y = random.random(). Return 4 * inside / n.",
      th: "เขียน in_pond(x, y): เป็น True ถ้า x*x + y*y <= 1 แล้วเขียน estimate_pi(n): ปล่อยหยดฝน n หยด แต่ละหยดที่ x = random.random() แล้ว y = random.random() คืนค่า 4 * inside / n",
    },
    setup: SETUP,
    starter: "import random\n\ndef in_pond(x, y):\n    return False\n\ndef estimate_pi(n):\n    inside = 0\n    # drop n raindrops\n    return 4 * inside / n\n",
    tests: [
      { kind: "call", call: "in_pond(0.5, 0.5)", expect: "True" },
      { kind: "call", call: "in_pond(0.9, 0.8)", expect: "False" },
      { kind: "call", call: "in_pond(1, 0)", expect: "True", hidden: true },
      {
        kind: "assert",
        label: { en: "Same seed, same raindrops: 1000 drops", th: "seed เดียวกัน ได้ผลเหมือนกัน: 1000 หยด" },
        code: 'random.seed(7)\ngot = estimate_pi(1000)\nrandom.seed(7)\ninside = 0\nfor _ in range(1000):\n    x = random.random()\n    y = random.random()\n    if x * x + y * y <= 1:\n        inside += 1\nassert got == 4 * inside / 1000, f"got {got}, expected {4 * inside / 1000}"',
      },
      {
        kind: "assert",
        label: { en: "20000 drops land close to π", th: "20000 หยด ได้ค่าใกล้ π" },
        code: 'p = estimate_pi(20000)\nassert abs(p - 3.14159) < 0.05, f"got {p}"',
        hidden: true,
      },
    ],
    mustUse: [FUNC, FOR, { key: "method:random", label: { en: "random.random()", th: "random.random()" } }],
    optimalLines: 9,
    reference: PI_REF,
    wrongs: [
      "import random\n\ndef in_pond(x, y):\n    return x + y <= 1\n\ndef estimate_pi(n):\n    inside = 0\n    for i in range(n):\n        if in_pond(random.random(), random.random()):\n            inside += 1\n    return 4 * inside / n\n",
      "import random\n\ndef in_pond(x, y):\n    return x * x + y * y <= 1\n\ndef estimate_pi(n):\n    inside = 0\n    for i in range(n):\n        if in_pond(random.random(), random.random()):\n            inside += 1\n    return inside / n\n",
      "import random\n\ndef in_pond(x, y):\n    return x * x + y * y < 1\n\ndef estimate_pi(n):\n    inside = 0\n    for i in range(n):\n        if in_pond(random.random(), random.random()):\n            inside += 1\n    return 4 * inside / n\n",
    ],
    intro: {
      en: "Boss time! Rain falls on a rice field with a round pond. Count the drops and discover π!",
      th: "ด่านบอส! ฝนตกบนนาข้าวที่มีสระกลม นับหยดฝนแล้วค้นพบค่า π!",
    },
    win: { en: "Raindrops found π! That is the Monte Carlo method.", th: "หยดฝนช่วยหาค่า π! นี่คือวิธีมอนติคาร์โล" },
    lesson: {
      en: "Monte Carlo: many random tries + counting = a good estimate. More tries, better answer.",
      th: "มอนติคาร์โล: สุ่มหลายครั้ง + นับ = ค่าประมาณที่ดี ยิ่งลองมาก คำตอบยิ่งแม่น",
    },
    hints: [
      { en: "in_pond is one line: return x * x + y * y <= 1.", th: "in_pond เขียนบรรทัดเดียว: return x * x + y * y <= 1" },
      { en: "In estimate_pi, loop n times. If in_pond(random.random(), random.random()), add 1 to inside.", th: "ใน estimate_pi วนลูป n รอบ ถ้า in_pond(random.random(), random.random()) ให้บวก inside 1" },
      same(PI_REF),
    ],
  },
];
