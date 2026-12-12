// Island 104 "Harvest Hackathon" (G10, island 11 of 11: Code Craft 1: Tracing, Sorting, Codes and Objects).
// Topic: Team project: requirements, test plan, build, evaluate; the start of the living codebase 'Nano's Town'
// Strands: DES, DBG, PRG, IMP, AI. Theme: farm. Full brief: docs/botopia-islands.json ("104").
//   1. Tutorial (NEW_KIND:testlab, test-cases): Testlab kill mode: 'eggs cost 4 coins; 10 or more get 10% off'. Write cases for price() (normal, boundary 9 and 10, invalid -1) that kill 3 mutants.
//   2. Practice (py2, write-program): Orders arrive as strings: print 'OK' or 'INVALID: reason' for each (non-numbers, negatives, zero, unknown products).
//   3. Twist (py2, write-program): For a new customer, find the past customer with the nearest tastes (sum of differences) and recommend their favourite stall; the AI card asks why 3 customers is too few data.
//   4. Debug (py2, fix-bug): The mission shows commits v1, v2, v3 of price(); v3 broke the boundary at 10. Restore v2's logic for that line while keeping v3's new feature.
//   5. Boss (NEW_KIND:project, mini-project): Project kind: the market module of the living codebase (stall.py editable, orders.py read-only, tests.py growing). Make the day's report pass all 8 tests; Nano delivers the prize to the top stall.
//
// Adaptations (the engine has no "project" kind and no multi-file editor):
//   - Tutorial: FOUR mutants instead of 3, so each of the brief's four cases (a normal big order, 9, 10
//     and -1) is really needed: one mutant gives "one free egg" instead of 10% off, which only a
//     bigger order than 10 can catch.
//   - Debug: the commit history (v1, v2, v3) and v2's version of price() are shown as comments at the
//     top of the starter, like a git log, so the child can compare and revert one line.
//   - Boss: a project level (src/lib/botopia/project.ts) with four files: orders.py (locked, given),
//     stall.py (the child's part), tests.py (8 locked test functions, green or red one by one) and
//     main.py (locked: the day's report, then Nano delivers the prize).
import type { LevelDef } from "../levels.ts";
import { joinFiles } from "../project.ts";
import { trails } from "./trail.ts";

// ---------------------------------------------------------------- shared rules, in TypeScript, to work out the printed answers

/** eggs-style price: each item costs `each`; 10 or more get 10% off (rounded down) */
const bulk = (each: number, n: number) => (n >= 10 ? Math.floor((each * n * 9) / 10) : each * n);

// ---------------------------------------------------------------- Practice: the order desk
const isWhole = (s: string) => /^-?\d+$/.test(s);
function verdict(order: string, products: string[]): string {
  const [name, amount] = order.split(" ");
  if (!products.includes(name)) return "INVALID: unknown product";
  if (!isWhole(amount)) return "INVALID: not a number";
  if (Number(amount) < 1) return "INVALID: must be at least 1";
  return "OK";
}
const desk = (dir: string, products: string[], orders: string[]) => {
  const out = orders.map((o) => verdict(o, products));
  return { moves: `${dir}${out.filter((v) => v === "OK").length}`, vars: { products, orders }, out };
};

const CHECK =
  'def check(order):\n    name, amount = order.split()\n    if name not in products:\n        return "INVALID: unknown product"\n    try:\n        n = int(amount)\n    except ValueError:\n        return "INVALID: not a number"\n    if n < 1:\n        return "INVALID: must be at least 1"\n    return "OK"';
const DESK_LOOP = '\n\nfor order in orders:\n    result = check(order)\n    print(result)\n    if result == "OK":\n        forward()';

// ---------------------------------------------------------------- Twist: taste match
type Customer = [string, number[], string];
function taste(dir: string, me: number[], past: Customer[], stalls: string[]) {
  const dist = (t: number[]) => t.reduce((s, v, i) => s + Math.abs(me[i] - v), 0);
  let best = past[0];
  for (const c of past) if (dist(c[1]) < dist(best[1])) best = c;
  return { moves: `${dir}${stalls.indexOf(best[2]) + 1}`, vars: { me, past, stalls }, out: [`${best[0]} ${dist(best[1])}`] };
}
const DISTANCE = "def distance(a, b):\n    total = 0\n    for i in range(len(a)):\n        total += abs(a[i] - b[i])\n    return total";
const MATCH =
  "\n\nbest = past[0]\nfor c in past:\n    if distance(me, c[1]) < distance(me, best[1]):\n        best = c\nprint(best[0], distance(me, best[1]))\nfor i in range(stalls.index(best[2]) + 1):\n    forward()";

// ---------------------------------------------------------------- Debug: three commits of price()
const price3 = (n: number, member: boolean) => (n < 1 ? -1 : bulk(4, n) - (member ? 2 : 0));
const receipts = (moves: string, orders: Array<[number, boolean]>) => ({ moves, vars: { orders }, out: orders.map(([n, m]) => String(price3(n, m))) });
const V3 = (big: string) =>
  `def price(n, member):\n    if n < 1:\n        return -1\n    cost = n * 4\n    big = ${big}\n    if big:\n        cost = cost * 9 // 10\n    if member:\n        cost = cost - 2\n    return cost`;
const ROAD =
  "\n\nfor o in orders:\n    print(price(o[0], o[1]))\nwhile not at_flag():\n    if path_ahead():\n        forward()\n    elif path_left():\n        left()\n    else:\n        right()";
const GIT_LOG = `# git log for price( ):
#   v1  "eggs cost 4 coins each"                         tests: all pass
#   v2  "10% off for 10 or more eggs"                    tests: all pass
#   v3  "farm members save 2 coins; reject orders < 1"   tests: FAIL
#
# v2, the last version that passed, kept here to compare:
# def price(n):
#     cost = n * 4
#     if n >= 10:
#         cost = cost * 9 // 10
#     return cost

# v3, the code running today:
`;

// ---------------------------------------------------------------- Boss: market day in Nano's Town
function market(moves: string, lane: string[], prices: Record<string, number>, orders: string[]) {
  const coins: Record<string, number> = Object.fromEntries(lane.map((s) => [s, 0]));
  let rejected = 0;
  for (const text of orders) {
    const p = text.split(" ");
    if (p.length !== 3 || !(p[1] in prices) || !isWhole(p[2]) || Number(p[2]) < 1) rejected++;
    else coins[p[0]] += bulk(prices[p[1]], Number(p[2]));
  }
  let top = lane[0];
  for (const s of lane) if (coins[s] > coins[top]) top = s;
  if (moves !== `${moves[0]}${lane.indexOf(top) + 1}`) throw new Error(`market map: the top stall ${top} needs moves ${moves[0]}${lane.indexOf(top) + 1}`);
  return { moves, vars: { lane, prices, orders }, out: [...lane.map((s) => `${s} ${coins[s]}`), `rejected: ${rejected}`, `prize: ${top}`] };
}

const ORDERS_PY = `# The order desk team owns this file.
def read_order(text):
    parts = text.split()
    if len(parts) != 3 or parts[1] not in prices:
        return None
    try:
        n = int(parts[2])
    except ValueError:
        return None
    if n < 1:
        return None
    return parts[0], parts[1], n
`;
const STALL_PY = (sell: string, top: string) => `class Stall:
    def __init__(self, name):
        self.name = name
        self.coins = 0

    def sell(self, item, n):
${sell}

def top_stall(stalls):
${top}
`;
const SELL = "        cost = prices[item] * n\n        if n >= 10:\n            cost = cost * 9 // 10\n        self.coins += cost\n        return cost";
const TOP = "    best = stalls[0]\n    for s in stalls:\n        if s.coins > best.coins:\n            best = s\n    return best";
const TESTS_PY = `# 8 tests: all must be green before market day.
def test_new_stall_has_no_coins():
    assert Stall("Test").coins == 0

def test_one_egg():
    assert Stall("Test").sell("eggs", 1) == 4

def test_nine_eggs_no_discount():
    assert Stall("Test").sell("eggs", 9) == 36

def test_ten_eggs_ten_percent_off():
    assert Stall("Test").sell("eggs", 10) == 36

def test_sales_add_up_in_coins():
    a = Stall("Test")
    a.sell("eggs", 1)
    a.sell("eggs", 9)
    a.sell("eggs", 10)
    assert a.coins == 76

def test_a_big_order_of_milk():
    assert Stall("Other").sell("milk", 20) == 108

def test_the_stall_with_more_coins_wins():
    a = Stall("Test")
    b = Stall("Other")
    a.sell("eggs", 1)
    b.sell("milk", 20)
    assert top_stall([a, b]) is b

def test_zero_eggs_is_not_an_order():
    assert read_order("Test eggs 0") is None
`;
const MAIN_PY = `# The day's report, then Nano delivers the prize.
stalls = [Stall(name) for name in lane]
by_name = {s.name: s for s in stalls}
rejected = 0
for text in orders:
    o = read_order(text)
    if o is None:
        rejected += 1
    else:
        by_name[o[0]].sell(o[1], o[2])
for s in stalls:
    print(s.name, s.coins)
print("rejected:", rejected)
winner = top_stall(stalls)
print("prize:", winner.name)
for i in range(lane.index(winner.name) + 1):
    forward()`;
const PROJECT = (sell: string, top: string) => joinFiles({ "stall.py": STALL_PY(sell, top) });

export const ISLAND_104: LevelDef[] = [
  {
    kind: "testlab",
    title: "Egg Price Lab",
    tag: "Tutorial",
    theme: "farm",
    mission:
      "Welcome to the Harvest Hackathon! Before the team builds the market app, you write the test plan. Four robot coders each wrote price(n) and each one has a bug. Write tests from the requirement so every broken robot gets caught.",
    learn: "Write tests from the requirement before you code: a normal case, both sides of every boundary (9 and 10), and an invalid input (-1).",
    heights: ["1111111", "1111111", "1111111"],
    objects: ["C.N..C.", ".......", "C..P..C"],
    mode: "kill",
    spec: "price(n) gives the cost of n eggs. Each egg costs 4 coins. An order of 10 or more eggs gets 10% off: the cost becomes cost * 9 // 10. An order below 1 egg is invalid and gives -1.",
    signature: "price(n) -> int",
    domain: { text: "a whole number of eggs from -5 to 40", args: [{ type: "int", min: -5, max: 40, edges: [-1, 0, 1, 9, 10] }] },
    reference: "def price(n):\n    if n < 1:\n        return -1\n    cost = 4 * n\n    if n >= 10:\n        cost = cost * 9 // 10\n    return cost",
    mutants: [
      {
        code: "def price(n):\n    if n < 1:\n        return -1\n    cost = 4 * n\n    if n > 10:\n        cost = cost * 9 // 10\n    return cost",
        hint: "One robot starts the discount one egg too late. Test exactly 10 eggs.",
      },
      {
        code: "def price(n):\n    if n < 1:\n        return -1\n    cost = 4 * n\n    if n >= 9:\n        cost = cost * 9 // 10\n    return cost",
        hint: "One robot starts the discount one egg too early. Test exactly 9 eggs.",
      },
      {
        code: "def price(n):\n    cost = 4 * n\n    if n >= 10:\n        cost = cost * 9 // 10\n    return cost",
        hint: "One robot never says -1. Test an invalid order, like -1 eggs.",
      },
      {
        code: "def price(n):\n    if n < 1:\n        return -1\n    cost = 4 * n\n    if n >= 10:\n        cost = cost - 4\n    return cost",
        hint: "One robot gives one free egg instead of 10% off. That is the same at 10 eggs, so test a bigger order, like 20.",
      },
    ],
    maxCases: 6,
    parCases: 4,
    starter: [{ args: ["3"], want: "12" }],
    solution: [
      { args: ["20"], want: "72" },
      { args: ["9"], want: "36" },
      { args: ["10"], want: "36" },
      { args: ["-1"], want: "-1" },
    ],
    hints: [
      "The test for 3 eggs passes on every robot, so it catches nobody. Bugs hide at the edges of a rule.",
      "The rule changes between 9 and 10 eggs, so test both sides. Then test an order that makes no sense, and one big order.",
      "Four tests: price(9) is 36, price(10) is 36, price(-1) is -1, and price(20) is 72 (80 * 9 // 10).",
    ],
    ai: {
      title: "Tests in the open",
      body:
        "Big open-source projects, like Python itself, run thousands of automated tests on every change anyone suggests. Because the code and the tests are public, anyone in the world can check that a change did not break something.",
      question: "Why do open-source projects ask volunteers to add tests with their code?",
      options: [
        "Tests make the program run faster",
        "Strangers send changes, and tests show quickly whether a change breaks what already worked",
        "Tests hide the code from other people",
      ],
      answer: 1,
      why: "When many people you have never met change the same code, tests are the shared promise of what the code must do. A failing test catches a bad change before it reaches users.",
    },
  },
  {
    kind: "code",
    title: "The Order Desk",
    tag: "Practice",
    theme: "farm",
    python: true,
    py2: true,
    py2Tags: ["string", "error", "logic"],
    mission:
      'Orders arrive as text, like "eggs 3". Customers make mistakes, so check each one before it reaches a stall. Finish check(order): return "INVALID: unknown product", "INVALID: not a number" or "INVALID: must be at least 1", else "OK". Nano carries every OK order one stall down the lane.',
    learn: "Never trust input. Validate it in order: is the product known, is the amount a number (try int( ) and catch ValueError), and is it at least 1?",
    ...trails(
      desk("E", ["eggs", "milk", "corn"], ["eggs 3", "milk two", "corn -2", "jam 4", "eggs 0", "milk 12", "corn 5"]),
      desk("S", ["eggs", "honey", "wool"], ["honey 1", "wool 3x", "eggs 6", "bread 2", "wool -10", "honey 4", "honey 0", "eggs 20"]),
      desk("N", ["corn", "milk", "pumpkin"], ["pumpkin 2", "corn 0", "melon 3", "milk -1", "corn ten", "milk 7"]),
    ),
    palette: ["F", "rep", "if", "ifelse", "fn"],
    par: 16,
    starter:
      'def check(order):\n    name, amount = order.split()\n    # 1. is name in products?\n    # 2. is amount a whole number? (try int(amount), except ValueError)\n    # 3. is it at least 1?\n    return "OK"' +
      DESK_LOOP,
    solution: CHECK + DESK_LOOP,
    mustFail: [
      // isdigit( ) says "-2" is not a number, but it is a number: it is just too small
      'def check(order):\n    name, amount = order.split()\n    if name not in products:\n        return "INVALID: unknown product"\n    if not amount.isdigit():\n        return "INVALID: not a number"\n    if int(amount) < 1:\n        return "INVALID: must be at least 1"\n    return "OK"' +
        DESK_LOOP,
      // forgets that 0 eggs is not an order
      CHECK.replace("if n < 1:", "if n < 0:") + DESK_LOOP,
      // forgets to check the product
      'def check(order):\n    name, amount = order.split()\n    try:\n        n = int(amount)\n    except ValueError:\n        return "INVALID: not a number"\n    if n < 1:\n        return "INVALID: must be at least 1"\n    return "OK"' +
        DESK_LOOP,
    ],
    hints: [
      'Check one thing at a time and return as soon as something is wrong. The first check: if name not in products, return "INVALID: unknown product".',
      'int("two") raises a ValueError. Put n = int(amount) inside try:, and in except ValueError: return "INVALID: not a number". Careful: "-2" IS a number, so isdigit( ) is the wrong test.',
      'After the try: if n < 1: return "INVALID: must be at least 1". If nothing was wrong, the last line returns "OK".',
    ],
    ai: {
      title: "Who can use your form?",
      body:
        "A form that only accepts one exact way of typing can lock people out: names with accents, addresses from other countries, or a phone keyboard that adds a space. Good validation rejects real mistakes and explains them, but welcomes every real customer.",
      question: 'A farmer types "Eggs 3" with a capital E, and the app says "unknown product". What is the kindest fix?',
      options: [
        "Tell the farmer to learn to type",
        'Turn the name into lower case first, so "Eggs" and "eggs" both work',
        "Remove all checks so anything is accepted",
      ],
      answer: 1,
      why: "Clean the input in a safe way, then check it. Blaming users shuts people out, and removing checks lets real mistakes through.",
    },
  },
  {
    kind: "code",
    title: "Taste Twins",
    tag: "Twist",
    theme: "farm",
    python: true,
    py2: true,
    py2Tags: ["ml", "list", "param"],
    mission:
      "A new customer wants a tip! Tastes are scores for [sweet, sour, crunchy]. Each past customer is [name, tastes, favourite stall]. The new customer's tastes are in me. Find the past customer whose tastes are nearest to me (add up the differences of all three scores), print their name and distance, then walk Nano along the lane to their favourite stall.",
    learn: "Nearest neighbour recommends by similarity: add up the absolute differences of every feature, keep the smallest, and suggest what that person liked.",
    ...trails(
      taste("E", [6, 2, 7], [["Ana", [8, 1, 3], "Honey Hut"], ["Bo", [3, 3, 8], "Pickle Patch"], ["Cy", [6, 7, 6], "Corn Corner"]], ["Corn Corner", "Pickle Patch", "Honey Hut", "Jam Jar"]),
      taste("S", [2, 8, 4], [["Dee", [2, 3, 9], "Apple Arch"], ["Eli", [5, 7, 5], "Lemon Lodge"], ["Fay", [1, 9, 0], "Berry Barn"]], ["Apple Arch", "Berry Barn", "Nut Nook", "Lemon Lodge"]),
      taste("N", [5, 5, 1], [["Gus", [5, 0, 0], "Bread Bay"], ["Hana", [9, 6, 1], "Plum Place"], ["Ivo", [3, 3, 6], "Crisp Corner"]], ["Bread Bay", "Crisp Corner", "Plum Place"]),
    ),
    palette: ["F", "rep", "if", "fn"],
    par: 12,
    starter: "def distance(a, b):\n    total = 0\n    # add abs(a[i] - b[i]) for every taste i\n    return total" + MATCH,
    solution: DISTANCE + MATCH,
    mustFail: [
      // only compares the first taste (sweet)
      "def distance(a, b):\n    return abs(a[0] - b[0])" + MATCH,
      // forgets abs( ): a big plus and a big minus cancel out
      DISTANCE.replace("abs(a[i] - b[i])", "a[i] - b[i]") + MATCH,
    ],
    hints: [
      "distance(a, b) must look at ALL three tastes, not only sweet. The loop below it already keeps the past customer with the smallest distance.",
      "Loop i over range(len(a)) and add the difference of a[i] and b[i]. Use abs( ), or a +3 and a -3 would cancel out to 0.",
      "Inside the loop:  total += abs(a[i] - b[i])  and after the loop  return total",
    ],
    ai: {
      title: "Three customers is too few",
      body:
        "This recommender only knows 3 past customers, so every new person is matched to one of just 3 favourite stalls, even if nobody like them has ever visited. Real recommenders learn from thousands of people. Data also only comes from people who use the app: farmers without a phone are invisible to it.",
      question: "Why is 3 past customers too little data for good tips?",
      options: [
        "Three customers take too long to compare",
        "A new customer's real twin is probably not among the 3, so the nearest one may still be very different",
        "Distances only work with exactly 10 customers",
      ],
      answer: 1,
      why: "Nearest neighbour is only as good as its data. With 3 examples the nearest one can still be far away, and one unusual customer changes many tips. More, and more varied, data gives better matches.",
    },
  },
  {
    kind: "code",
    title: "Roll Back the Boundary",
    tag: "Debug",
    theme: "farm",
    python: true,
    py2: true,
    py2Tags: ["param", "logic"],
    mission:
      "A teammate pushed v3 of price( ): farm members now save 2 coins and orders below 1 give -1. Great features, but the 10% discount at exactly 10 eggs broke. Compare v3 with v2 (in the comments), revert only the broken line, and keep v3's new features. Then Nano carries the receipts down the farm track.",
    learn: "Reverting a bad change does not mean throwing away the whole commit: compare it with the last working version and undo only the line that broke.",
    ...trails(
      receipts("E2 S2 E3 N2 E2", [[3, false], [10, false], [12, true], [0, false], [9, true]]),
      receipts("S3 E2 S2 W3", [[10, true], [5, false], [9, false], [20, false], [-2, true]]),
      receipts("N2 E4 S4 E2", [[1, true], [10, false], [15, true], [9, false]]),
    ),
    palette: ["F", "L", "R", "while", "if", "ifelse", "fn"],
    par: 19,
    starter: GIT_LOG + V3("n > 10") + ROAD,
    solution: V3("n >= 10") + ROAD,
    mustFail: [
      // reverts the WHOLE commit: the boundary works again, but members and invalid orders are lost
      "def price(n, member):\n    cost = n * 4\n    if n >= 10:\n        cost = cost * 9 // 10\n    return cost" + ROAD,
      // over-corrects: now 9 eggs get the discount too
      V3("n >= 9") + ROAD,
    ],
    hints: [
      "Read the git log: the tests passed after v2 and failed after v3. Put v2 and v3 side by side and find the line in v3 that does the same job as v2's discount check.",
      "v2 said  if n >= 10:  but v3 says  big = n > 10. Is 10 bigger than 10?",
      "Change only that line to  big = n >= 10  and keep the member and the n < 1 lines from v3.",
    ],
    ai: {
      title: "History you can share",
      body:
        "Git, the version-control tool used by most teams, was written by Linus Torvalds in 2005 to manage the open-source Linux kernel. Every commit is saved, so a team can see who changed what, compare versions, and undo one bad line without losing everyone else's work.",
      question: "Why revert one line instead of going back to v2 completely?",
      options: [
        "Going back to v2 would also delete v3's good features: the member saving and the invalid-order check",
        "Git cannot go back to an old version",
        "One line is always faster to type",
      ],
      answer: 0,
      why: "A commit can mix good and bad changes. Undo only the part that broke, so the team keeps the work that was right.",
    },
  },
  {
    kind: "code",
    title: "Market Day in Nano's Town",
    tag: "Boss",
    theme: "farm",
    python: true,
    py2: true,
    py2Tags: ["class", "module", "dict"],
    mission:
      "Nano's Town opens its first market, and this code base will keep growing on later islands! orders.py is locked (another team owns it), tests.py holds 8 tests, and main.py prints the day's report. Build stall.py: sell(item, n) adds the price (10% off for 10 or more) to the stall's coins, and top_stall( ) finds the richest stall. Press Run tests until all 8 are green; then Run, and Nano delivers the prize.",
    learn: "Real projects are split into files with owners. You change only your module, the tests tell you when it fits the rest, and main.py puts every part together.",
    ...trails(
      market("E2", ["Hilltop", "Riverside", "Sunny"], { eggs: 4, milk: 6, jam: 9 }, [
        "Sunny eggs 12",
        "Hilltop jam 3",
        "Riverside milk 10",
        "Sunny jam two",
        "Hilltop eggs 0",
        "Riverside eggs 5",
        "Hilltop melon 2",
        "Sunny milk 4",
      ]),
      market("S4", ["Oak", "Mill", "Pond", "Barn"], { eggs: 4, milk: 6, honey: 8, wool: 5 }, [
        "Barn wool 10",
        "Oak honey 2",
        "Mill eggs -3",
        "Pond milk 3",
        "Barn eggs 12",
        "Oak honey 4",
        "Pond cheese 1",
        "Mill milk 11",
      ]),
      market("N3", ["Elm", "Brook", "Meadow"], { eggs: 4, milk: 6, corn: 3 }, [
        "Elm corn 20",
        "Brook eggs 10",
        "Meadow milk 9",
        "Brook corn x",
        "Elm eggs 1",
        "Meadow corn 10",
        "Brook milk 2",
      ]),
    ),
    palette: ["F", "rep", "if", "ifelse", "fn"],
    par: 16,
    project: {
      entry: "main.py",
      files: [
        { name: "orders.py", code: ORDERS_PY },
        {
          name: "stall.py",
          editable: true,
          code: STALL_PY(
            "        # the price of n items: prices[item] each, and 10% off (* 9 // 10) for 10 or more\n        # add it to this stall's coins, then return it\n        return 0",
            "    # return the stall with the most coins (the first one wins a tie)\n    return stalls[0]",
          ),
        },
        { name: "tests.py", code: TESTS_PY },
        { name: "main.py", code: MAIN_PY },
      ],
    },
    solution: PROJECT(SELL, TOP),
    mustFail: [
      // the boundary bug from the Debug level: 10 eggs get no discount
      PROJECT(SELL.replace("n >= 10", "n > 10"), TOP),
      // returns the price but forgets to add it to the stall's coins
      PROJECT(SELL.replace("        self.coins += cost\n", ""), TOP),
      // no discount at all
      PROJECT("        cost = prices[item] * n\n        self.coins += cost\n        return cost", TOP),
    ],
    hints: [
      "Press Run tests first and read the name of each red test: it says what it wants. Open tests.py to see the exact check.",
      "sell works out the cost like price( ) in the Debug level, but each item costs prices[item]. Do not forget to add it to self.coins. top_stall: start with the first stall and keep any stall that has more coins.",
      "sell needs  self.coins += cost  before  return cost.  top_stall loops  for s in stalls: if s.coins > best.coins: best = s  and returns best.",
    ],
    ai: {
      title: "Open or closed?",
      body:
        "Open-source code can be read, changed and shared by anyone, often for free; proprietary code is owned by a company that keeps it private and may charge for it. Open code lets a small town or school adapt an app for its own people, but someone still has to maintain it.",
      question: "Nano's Town wants every farmer, even those with old phones, to use the market app. Should the town make it open source?",
      options: [
        "Yes: anyone can improve it, for example make a light version for old phones",
        "No: a company that sells it will look after it better",
        "Both can work: what matters most is who can afford and reach it",
      ],
      answer: -1,
      whyEach: [
        "Open source lets volunteers and local coders adapt it, but the town must still plan who fixes bugs and keeps it safe.",
        "A paid company may give steady support, but licence costs and closed code can leave poorer farmers or old phones behind.",
        "A thoughtful view: the digital divide is about access, cost and skills, so the licence is only one part of making the app fair.",
      ],
      why: "Whether code is open or closed changes who can use it, fix it and pay for it. Thinking about who is left out is part of good design.",
    },
  },
];
