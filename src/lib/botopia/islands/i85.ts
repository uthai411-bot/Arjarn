// Island 85 "Makers' Market" (G8, island 11 of 11: Python World 2: Functions, Lists, Text and Data).
// Topic: G8 capstone: split a project into functions, test a teammate's helper, and integrate
// Strands: DES, PRG, DBG, IMP. Theme: city. Full brief: docs/botopia-islands.json ("85").
//   1. Tutorial (py2, write-program): tasks = list of [name, state]; move 3 tasks between 'todo', 'doing' and 'done', then print the three columns.
//   2. Practice (NEW_KIND:testlab, test-cases): Testlab kill mode: spec for discount(price, qty). Write at most 5 cases (input + expected) that catch 3 broken versions (boundary at 10, negative, rounding).
//   3. Twist (py2, write-program): A teammate's compute_total(orders) is locked with a description. Write receipt(orders) that uses it and prints neat lines.
//   4. Debug (py2, fix-bug): One part returns prices in satang and the other expects baht, so totals are 100 times too big. Fix it at the boundary; each part's own checks still pass.
//   5. Boss (py2, mini-project): Orders like 'mango 3': parse(), a price lookup from (item, price) tuples, total and best-seller functions, a day report. One hidden map has an unknown item.
import type { LevelDef } from "../levels.ts";
import { trails } from "./trail.ts";

// Level 1: the task board. move() and the print loop are given; the child applies the updates and
// writes column().
const BOARD_MOVE = "def move(name, state):\n    for t in tasks:\n        if t[0] == name:\n            t[1] = state\n";
const BOARD_PRINT = 'for state in ["todo", "doing", "done"]:\n    print(column(state))\nwhile not at_flag():\n    forward()';
const BOARD_COLUMN =
  'def column(state):\n    names = []\n    for t in tasks:\n        if t[1] == state:\n            names.append(t[0])\n    return state + ": " + ", ".join(names)\n';

// Level 3: the engine cannot lock part of a program, so Mali's helper sits at the top of the starter
// with a one-line description (a docstring) and a "do not change" note. The lesson is checked by the
// mustFail programs: adding the prices up yourself (ignoring the description) or handing the helper
// one order instead of the list it asks for both lose.
const MALI =
  'def compute_total(orders):\n    """Mali: orders is a list of [item, qty, price]. Returns the baht to pay. Every 3rd item of a kind is free."""\n    total = 0\n    for item, qty, price in orders:\n        total += (qty - qty // 3) * price\n    return total\n';
const CARRY = "\nreceipt(orders)\nfor o in orders:\n    forward()\nright()\nwhile not at_flag():\n    forward()";

// Level 4: two teammates' parts that each pass their own check, but disagree about units.
const PLOY =
  "# Part A (Ploy): prices are stored in SATANG (100 satang = 1 baht)\ndef price_of(item):\n    for name, satang in prices:\n        if name == item:\n            return satang\n    return 0\n\nassert price_of(prices[0][0]) == prices[0][1]  # Ploy's check\n";
const TON_LINE = "# Part B (Ton): works in BAHT\ndef line_cost(qty, baht):\n    return qty * baht\n\nassert line_cost(3, 20) == 60  # Ton's check\n";
const BILL = (call: string) =>
  `\n# Joining the parts\ndef bill(orders):\n    total = 0\n    for item, qty in orders:\n        total += ${call}\n    return total\n\nprint(bill(orders))\nwhile not at_flag():\n    if path_ahead():\n        forward()\n    else:\n        right()`;

// Level 5: the market stall's price list (tuples) and the day report.
const STALL = 'PRICES = [("mango", 20), ("rice", 15), ("tea", 12), ("roti", 25), ("corn", 10)]\n';
const PARSE = "\ndef parse(text):\n    name, qty = text.split()\n    return (name, int(qty))\n";
const PRICE = "\ndef price(item):\n    for name, p in PRICES:\n        if name == item:\n            return p\n    return -1\n";
const TOTAL = "\ndef total(sales):\n    t = 0\n    for item, qty in sales:\n        t += qty * price(item)\n    return t\n";
const BEST =
  '\ndef best_seller(sales):\n    counts = {}\n    for item, qty in sales:\n        counts[item] = counts.get(item, 0) + qty\n    best = ""\n    for item in counts:\n        if best == "" or counts[item] > counts[best]:\n            best = item\n    return best\n';
const REPORT =
  '\nprint("orders:", len(sales))\nprint("total:", total(sales))\nprint("best:", best_seller(sales))\nfor s in sales:\n    forward()\nright()\nwhile not at_flag():\n    forward()';

export const ISLAND_85: LevelDef[] = [
  {
    kind: "code",
    title: "The Task Board",
    tag: "Tutorial",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["list", "param", "string"],
    mission:
      "Welcome to Makers' Market! Your team is building a stall, and every job is on a task board: tasks is a list of [name, state], and the state is 'todo', 'doing' or 'done'. updates lists the moves the team made today. Apply every update with move( ), finish column( ), and print the board. Then Nano walks to the stall.",
    learn:
      "Split a project into small functions that each do one job: move( ) changes one task, column( ) collects the names in one state. \", \".join(names) turns a list of names into one neat line.",
    ...trails(
      {
        moves: "E4",
        vars: {
          tasks: [["logo", "todo"], ["poster", "todo"], ["prices", "doing"], ["stall", "todo"], ["lights", "done"]],
          updates: [["logo", "doing"], ["prices", "done"], ["stall", "doing"]],
        },
        out: ["todo: poster", "doing: logo, stall", "done: prices, lights"],
      },
      {
        moves: "E6",
        vars: {
          tasks: [["menu", "todo"], ["sign", "doing"], ["table", "todo"], ["cups", "todo"], ["music", "doing"]],
          updates: [["sign", "done"], ["menu", "doing"], ["cups", "done"]],
        },
        out: ["todo: table", "doing: menu, music", "done: sign, cups"],
      },
      {
        moves: "E5",
        vars: {
          tasks: [["flyer", "doing"], ["tent", "todo"], ["cash box", "todo"], ["fruit", "doing"], ["chairs", "done"], ["banner", "todo"]],
          updates: [["tent", "doing"], ["flyer", "done"], ["tent", "done"]],
        },
        out: ["todo: cash box, banner", "doing: fruit", "done: flyer, tent, chairs"],
      },
    ),
    palette: ["F", "rep", "while", "if", "fn"],
    par: 16,
    starter: `${BOARD_MOVE}\ndef column(state):\n    names = []\n    # add t[0] for every task t whose state matches\n    return state + ": " + ", ".join(names)\n\n# apply every update here with move( )\n${BOARD_PRINT}`,
    solution: `${BOARD_MOVE}\n${BOARD_COLUMN}\nfor u in updates:\n    move(u[0], u[1])\n${BOARD_PRINT}`,
    mustFail: [
      `${BOARD_MOVE}\n${BOARD_COLUMN}\n${BOARD_PRINT}`,
      `${BOARD_MOVE}\n${BOARD_COLUMN}\nfor u in updates:\n    move(u[1], u[0])\n${BOARD_PRINT}`,
    ],
    hints: [
      "Two gaps: the updates are never applied, and column( ) never fills its names list. Start with the updates.",
      "Each update u is [name, new state], so move(u[0], u[1]) applies it. In column( ), loop over tasks and keep the names whose t[1] equals state.",
      "Add  for u in updates: move(u[0], u[1])  and inside column( ):  for t in tasks: if t[1] == state: names.append(t[0])",
    ],
    ai: {
      title: "Task boards",
      body:
        "A task board with To do, Doing and Done columns is called a kanban board. Kanban means 'signboard' in Japanese: the idea came from Toyota's car factories and is now used by software teams, game studios and AI research teams to see who is doing what.",
      question: "Why does a team keep a shared task board?",
      options: [
        "So everyone can see what is waiting, what is being worked on and what is finished",
        "So the boss can do all the work alone",
        "Because computers need it to run code",
      ],
      answer: 0,
      why: "A board shows the whole project at a glance, so nobody does the same job twice and nothing is forgotten.",
    },
  },
  {
    kind: "testlab",
    title: "Discount Detective",
    tag: "Practice",
    theme: "city",
    mission:
      "Your teammate Beam wrote three versions of discount(price, qty) for the stall, and each one has a hidden bug. Read the spec, then write tests: an input and the answer the spec says is right. Catch all three broken versions with at most 5 tests.",
    learn:
      "Good tests aim at the places where code breaks: the exact edge of a rule (10 items), strange input (a negative qty), and answers that need rounding.",
    heights: ["11111", "11111"],
    objects: ["E....", "...P."],
    mode: "kill",
    spec:
      "discount(price, qty) gives the whole baht to pay for qty items that cost price baht each. For 10 or more items the customer pays 90% of the full price, and the amount to pay is rounded DOWN to whole baht. A qty below 1 is a mistake, so the answer is 0.",
    signature: "discount(price, qty) -> int",
    domain: {
      text: "price from 1 to 50 baht, qty from -5 to 30",
      args: [
        { type: "int", min: 1, max: 50 },
        { type: "int", min: -5, max: 30, edges: [-1, 0, 9, 10, 11] },
      ],
    },
    reference:
      "def discount(price, qty):\n    if qty < 1:\n        return 0\n    total = price * qty\n    if qty >= 10:\n        return total * 9 // 10\n    return total",
    mutants: [
      {
        code: "def discount(price, qty):\n    if qty < 1:\n        return 0\n    total = price * qty\n    if qty > 10:\n        return total * 9 // 10\n    return total",
        hint: "One copy is wrong at the edge of the rule. What should happen at exactly 10 items?",
      },
      {
        code: "def discount(price, qty):\n    total = price * qty\n    if qty >= 10:\n        return total * 9 // 10\n    return total",
        hint: "One copy trusts every qty. Try a qty below 0, like -2.",
      },
      {
        code: "def discount(price, qty):\n    if qty < 1:\n        return 0\n    total = price * qty\n    if qty >= 10:\n        return total - total // 10\n    return total",
        hint: "One copy rounds the wrong way. Try 10 or more items whose total doesn't end in 0, like price 7 and qty 11.",
      },
    ],
    maxCases: 5,
    parCases: 3,
    starter: [{ args: ["5", "2"], want: "10" }],
    solution: [
      { args: ["5", "10"], want: "45" },
      { args: ["4", "-2"], want: "0" },
      { args: ["7", "11"], want: "69" },
    ],
    hints: [
      "The test that's already there only checks a small, easy order. Which parts of the spec does it never touch?",
      "Aim one test at each rule: exactly 10 items, a qty below 1, and a discount that needs rounding.",
      "For example: (5, 10) should give 45, (4, -2) should give 0, and (7, 11) should give 69, because 77 minus 10% is 69.3.",
    ],
    ai: {
      title: "Team roles",
      body:
        "Software teams share out roles: some people build features, some design, and testers try hard to break things before customers do. In many teams every change is also read by a teammate (a code review) before it joins the project. Finding a bug is a gift to the team, not an attack.",
      question: "Your test catches a bug in Beam's code. What is the best next step?",
      options: [
        "Keep it secret so Beam doesn't feel bad",
        "Share the failing test with Beam so the bug can be fixed",
        "Delete Beam's code and write your own",
      ],
      answer: 1,
      why: "A failing test is clear, friendly evidence: it shows exactly which input goes wrong, so the author can fix it quickly.",
    },
  },
  {
    kind: "code",
    title: "Mali's Helper",
    tag: "Twist",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["param", "string", "print"],
    mission:
      "Mali already wrote compute_total(orders), and the team agreed nobody changes it: read its description, then USE it. Write receipt(orders): print one line per order like 'mango: 3 x 20 = 60', then a 'saved: ' line (how much Mali's deal saves) and a 'total: ' line (what to pay). Then Nano carries the bags: one step per order, a right turn, and on to the flag.",
    learn:
      "You can use a teammate's function from its description alone: what goes in (a list of [item, qty, price]) and what comes out (the baht to pay). saved is the full price of every line minus what compute_total( ) says to pay.",
    ...trails(
      {
        moves: "E3 S3",
        branches: [{ at: 3, moves: "E2" }],
        vars: { orders: [["mango", 3, 20], ["rice", 2, 15], ["tea", 1, 12]] },
        out: ["mango: 3 x 20 = 60", "rice: 2 x 15 = 30", "tea: 1 x 12 = 12", "saved: 20", "total: 82"],
      },
      {
        moves: "E4 S2",
        branches: [{ at: 4, moves: "E2" }],
        vars: { orders: [["roti", 6, 25], ["tea", 4, 12], ["mango", 2, 20], ["soap", 1, 30]] },
        out: ["roti: 6 x 25 = 150", "tea: 4 x 12 = 48", "mango: 2 x 20 = 40", "soap: 1 x 30 = 30", "saved: 62", "total: 206"],
      },
      {
        moves: "E2 S4",
        branches: [{ at: 2, moves: "E2" }],
        vars: { orders: [["noodles", 5, 40], ["juice", 3, 15]] },
        out: ["noodles: 5 x 40 = 200", "juice: 3 x 15 = 45", "saved: 55", "total: 190"],
      },
    ),
    palette: ["F", "R", "rep", "while", "fn"],
    par: 20,
    starter: `# Mali's helper: do not change it, just use it!\n${MALI}\ndef receipt(orders):\n    full = 0\n    # print a line for each order, then saved and total\n${CARRY}`,
    solution: `# Mali's helper: do not change it, just use it!\n${MALI}\ndef receipt(orders):\n    full = 0\n    for item, qty, price in orders:\n        print(f"{item}: {qty} x {price} = {qty * price}")\n        full += qty * price\n    pay = compute_total(orders)\n    print(f"saved: {full - pay}")\n    print(f"total: {pay}")\n${CARRY}`,
    mustFail: [
      `${MALI}\ndef receipt(orders):\n    full = 0\n    for item, qty, price in orders:\n        print(f"{item}: {qty} x {price} = {qty * price}")\n        full += qty * price\n    print(f"saved: 0")\n    print(f"total: {full}")\n${CARRY}`,
      `${MALI}\ndef receipt(orders):\n    full = 0\n    pay = 0\n    for order in orders:\n        item, qty, price = order\n        print(f"{item}: {qty} x {price} = {qty * price}")\n        full += qty * price\n        pay += compute_total(order)\n    print(f"saved: {full - pay}")\n    print(f"total: {pay}")\n${CARRY}`,
    ],
    hints: [
      "Read Mali's description, not her loop: give compute_total( ) the WHOLE orders list and it gives back the baht to pay.",
      "In receipt( ): loop  for item, qty, price in orders:  print each line with an f-string and add qty * price to full. After the loop, pay = compute_total(orders).",
      "After the loop:  pay = compute_total(orders)  then  print(f\"saved: {full - pay}\")  and  print(f\"total: {pay}\")",
    ],
    ai: {
      title: "Where old devices go",
      body:
        "The world threw away about 62 million tonnes of electronic waste (e-waste) in 2022, and less than a quarter of it was properly collected and recycled. Old phones and laptops hold gold, copper and rare metals, but also toxic materials like lead and mercury.",
      question: "What is the best thing to do with an old phone that still works?",
      options: [
        "Throw it in the normal rubbish bin",
        "Pass it on, or sell it so someone else can use it",
        "Break it so nobody else can use it",
      ],
      answer: 1,
      why: "Reusing a device is even better than recycling it, because no new phone has to be made. When it really is broken, an e-waste collection point can recover its metals safely.",
    },
  },
  {
    kind: "code",
    title: "Satang Mix-up",
    tag: "Debug",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["param", "list", "logic"],
    mission:
      "Ploy wrote price_of( ) and Ton wrote line_cost( ). Each part passes its own check, but when they are joined every bill is 100 times too big! Find where the two parts meet and fix it there, so both checks still pass.",
    learn:
      "An integration bug lives between two parts that each work alone. Here Part A speaks satang and Part B expects baht. Convert at the boundary (satang // 100 is baht) instead of changing a part that other code trusts.",
    ...trails(
      {
        moves: "E4 S2",
        vars: {
          prices: [["tea", 1500], ["mango", 2000], ["rice", 3500], ["roti", 2500]],
          orders: [["mango", 2], ["tea", 3], ["roti", 1]],
        },
        out: ["110"],
      },
      {
        moves: "N2 E3 S3",
        vars: {
          prices: [["corn", 1000], ["soup", 4500], ["tea", 1500]],
          orders: [["soup", 2], ["corn", 4]],
        },
        out: ["130"],
      },
      {
        moves: "E2 S2 W2",
        vars: {
          prices: [["juice", 2000], ["cake", 3000], ["tea", 1200], ["bun", 800]],
          orders: [["cake", 1], ["bun", 5], ["juice", 2], ["tea", 1]],
        },
        out: ["122"],
      },
    ),
    palette: ["F", "R", "while", "ifelse", "fn"],
    conds: ["pathAhead", "atFlag"],
    par: 20,
    starter: `${PLOY}\n${TON_LINE}${BILL("line_cost(qty, price_of(item))")}`,
    solution: `${PLOY}\n${TON_LINE}${BILL("line_cost(qty, price_of(item) // 100)")}`,
    mustFail: [
      `${PLOY}\n${TON_LINE.replace("return qty * baht", "return qty * baht // 100")}${BILL("line_cost(qty, price_of(item))")}`,
      `${PLOY.replace("return satang\n", "return satang // 100\n")}\n${TON_LINE}${BILL("line_cost(qty, price_of(item))")}`,
    ],
    hints: [
      "Each part's assert line is its owner's check: if you change a part and its check fails, you fixed the wrong place. Look at where bill( ) joins them.",
      "price_of( ) hands back satang, but line_cost( ) wants baht. The fix belongs in the line inside bill( ) that passes one into the other.",
      "Change the line in bill( ) to  total += line_cost(qty, price_of(item) // 100)",
    ],
    ai: {
      title: "A spacecraft lost to units",
      body:
        "In 1999 NASA lost the Mars Climate Orbiter. One team's software reported the push of each thruster firing in US units (pound-force seconds), and another team's software read those numbers as metric units (newton-seconds). Each part worked alone; the bug was where they met.",
      question: "What would have caught the Mars mix-up early?",
      options: [
        "Testing the two parts together, with the units written down in each part's description",
        "Faster computers",
        "Testing each part only on its own",
      ],
      answer: 0,
      why: "Integration tests run the joined system, and clear descriptions say what units go in and out. Each part's own tests had passed, so they could never spot it.",
    },
  },
  {
    kind: "code",
    title: "Market Day Report",
    tag: "Boss",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["tuple", "string", "dict", "param"],
    mission:
      "Boss! The stall's day is over. orders is a list of texts like 'mango 3'. Build it in parts: parse( ) gives a tuple (item, qty), price( ) looks an item up in the PRICES tuples, total( ) and best_seller( ) work on the sales. Print three lines, like 'orders: 6', 'total: 203' and 'best: mango' (count only real sales), then Nano walks one step per sale, turns right and goes to the flag. Careful: one map has an item the stall doesn't sell. Skip it!",
    learn:
      "A real project is small functions joined together: parse, look up, add up, find the best. Each function has one job, so you can test it alone. Check data you can't trust (an unknown item) before you use it.",
    ...trails(
      {
        moves: "E6 S2",
        branches: [{ at: 6, moves: "E2" }],
        vars: { orders: ["tea 2", "mango 3", "tea 1", "rice 1", "mango 4", "tea 1"] },
        out: ["orders: 6", "total: 203", "best: mango"],
      },
      {
        moves: "E5 S3",
        branches: [{ at: 5, moves: "E2" }],
        vars: { orders: ["corn 6", "roti 1", "tea 3", "corn 2", "rice 4"] },
        out: ["orders: 5", "total: 201", "best: corn"],
      },
      {
        moves: "E4 S3",
        branches: [{ at: 4, moves: "E2" }],
        vars: { orders: ["rice 2", "durian 9", "rice 3", "tea 4", "mango 1"] },
        out: ["orders: 4", "total: 143", "best: rice"],
      },
    ),
    palette: ["F", "R", "rep", "while", "if", "fn"],
    par: 36,
    starter: `${STALL}\ndef parse(text):\n    # 'mango 3' -> ("mango", 3)\n    return ("", 0)\n\n# write price, total and best_seller here\n\nsales = []\nfor text in orders:\n    item, qty = parse(text)\n    sales.append((item, qty))\n`,
    solution: `${STALL}${PARSE}${PRICE}${TOTAL}${BEST}\nsales = []\nfor text in orders:\n    item, qty = parse(text)\n    if price(item) >= 0:\n        sales.append((item, qty))\n${REPORT}`,
    mustFail: [
      // trusts every order: the unknown durian is counted and wins best seller
      `${STALL}${PARSE}${PRICE.replace("return -1", "return 0")}${TOTAL}${BEST}\nsales = []\nfor text in orders:\n    sales.append(parse(text))\n${REPORT}`,
      // best seller by number of order lines instead of how many were sold
      `${STALL}${PARSE}${PRICE}${TOTAL}${BEST.replace("counts.get(item, 0) + qty", "counts.get(item, 0) + 1")}\nsales = []\nfor text in orders:\n    item, qty = parse(text)\n    if price(item) >= 0:\n        sales.append((item, qty))\n${REPORT}`,
    ],
    hints: [
      "One function at a time. parse('mango 3'): text.split( ) gives ['mango', '3'], and int( ) turns '3' into 3. Return them as a tuple.",
      "price(item) loops over PRICES with  for name, p in PRICES  and returns -1 if the item isn't there. Only append sales whose price is 0 or more. best_seller adds up qty per item in a dictionary.",
      "Print  orders: len(sales),  total: total(sales),  best: best_seller(sales). Then  for s in sales: forward()  then right() and drive to the flag.",
    ],
    ai: {
      title: "The real cost of a device",
      body:
        "Most of the carbon pollution a phone ever causes comes from making it: mining metals, building chips and shipping it. Using a device for longer, repairing it and buying refurbished all cut e-waste. Some places now have 'right to repair' laws so parts and manuals are easier to get.",
      question: "Your class wants new tablets every year. What do you think is fair?",
      options: [
        "Buy new ones every year: newer is always better",
        "Keep and repair the tablets while they still do the job",
        "Buy refurbished tablets and recycle the old ones properly",
      ],
      answer: -1,
      whyEach: [
        "New tablets can be faster, but making them costs metals, energy and money, and the old ones become e-waste.",
        "Repairing keeps devices working for years and makes the least waste, as long as they still run the apps you need.",
        "Refurbished devices give old hardware a second life, and proper recycling recovers metals safely.",
      ],
      why: "There's no single right answer. Good choices weigh what the class needs against money, waste and the planet.",
    },
  },
];
