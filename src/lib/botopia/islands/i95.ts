// Island 95 "Milestone Mesa" (G9, island 12 of 12: Python World 3: Structure, Search and Safety).
// Topic: G9 capstone: the software lifecycle: requirements, tests first, build, changing requirements, code review
// Strands: DES, PRG, DBG, SEC, IMP. Theme: city. Full brief: docs/botopia-islands.json ("95").
//   1. Tutorial (predict, output): 3 requirements for borrowing a bike and 4 test cases; predict which
//      requirement each test checks. (py2 prints the rule each test pokes, since an assert prints nothing.)
//   2. Practice (testlab kill): from the written rules for return_bike(), write cases that kill 4 mutants
//      (late by one day, negative day, wrong fee, missing bike).
//   3. Twist (py2): the mayor adds late fees: extend the functions so the new tests (asserts written first)
//      and the new output pass, and the old tests (asserts in the program) still pass.
//   4. Debug (predict, tap_lines): a teammate's pull request with 2 seeded issues (off-by-one due day,
//      missing validation). The Boss starts from the fixed code.
//   5. Boss (py2 mini-project): City Bikes with dicts: book(), return_bike() and report() validate with
//      raise and try/except. Hidden maps send invalid and attacker-style requests.
import type { LevelDef } from "../levels.ts";
import { trails, type TrailSpec } from "./trail.ts";

/** main map + test maps from a list of specs */
const maps = (m: TrailSpec[]) => trails(m[0], ...m.slice(1));

/** follow the one road to City Hall (given in the starters, so the lesson stays on the bike system) */
const WALK = "while not at_flag():\n    if path_ahead():\n        forward()\n    elif path_left():\n        left()\n    else:\n        right()";

// ---------------------------------------------------------------- 1. Tutorial: requirements -> tests
const RULES = `# City Bikes requirements
# R1: only members can borrow a bike.
# R2: a member can have at most 2 bikes out at once.
# R3: a ride is 1 to 7 days long.
def rule_broken(member, bikes_out, days):
    if not member:
        return "R1"
    if bikes_out >= 2:
        return "R2"
    if days < 1 or days > 7:
        return "R3"
    return "ok"

# the 4 tests, written BEFORE the app
tests = [
    {"member": True, "out": 0, "days": 9},
    {"member": False, "out": 0, "days": 2},
    {"member": True, "out": 1, "days": 7},
    {"member": True, "out": 2, "days": 3},
]
for t in tests:
    print(rule_broken(t["member"], t["out"], t["days"]))`;

// ---------------------------------------------------------------- 2. Practice: test lab
const RETURN_REF = `def return_bike(bike, days):
    if bike not in ["red", "blue", "cargo"]:
        return -1
    if days < 0:
        return -1
    if days > 3:
        return 5 * (days - 3)
    return 0`;

// ---------------------------------------------------------------- 3. Twist: changing requirements
const FLEET_PRICES = 'fleet = {"red": 10, "blue": 10, "cargo": 20}';
const RIDE = `def ride(bike, days):
    if bike not in fleet:
        return -1
    return fee(bike, days)`;
const OLD_TESTS = `# old tests: they must keep passing
assert fee("red", 3) == 30
assert fee("cargo", 2) == 40
assert ride("pink", 1) == -1`;
// the mayor's rule written as tests first: they fail until the late fee is in (red, green)
const NEW_TESTS = `# new tests for the mayor's rule
assert fee("red", 5) == 60
assert fee("cargo", 4) == 85`;
const twist = (lateFee: string, fee: string, loop: string) =>
  `${FLEET_PRICES}\n\n${lateFee}${fee}\n\n${RIDE}\n\n${OLD_TESTS}\n\n${NEW_TESTS}\n\nlate = 0\nfor t in trips:\n    print(t[0], ride(t[0], t[1]))\n${loop}print("late", late)\n\n${WALK}`;
const LATE_OK = "def late_fee(days):\n    if days > 3:\n        return 5 * (days - 3)\n    return 0\n\n";
const LATE_EARLY = "def late_fee(days):\n    if days >= 3:\n        return 5 * (days - 2)\n    return 0\n\n";
const FEE_OLD = "def fee(bike, days):\n    return fleet[bike] * days";
const FEE_NEW = "def fee(bike, days):\n    return fleet[bike] * days + late_fee(days)";
const LOOP_OK = "    if t[0] in fleet:\n        late += late_fee(t[1])\n";
const LOOP_ALL = "    late += late_fee(t[1])\n";
const TWIST_STARTER = `${FLEET_PRICES}\n\ndef fee(bike, days):\n    return fleet[bike] * days\n\n${RIDE}\n\n${OLD_TESTS}\n\n# NEW from the mayor: every day after day 3 costs 5 baht more.\n${NEW_TESTS}\n\n# Add the late fee to each price, and add up all the late money in late.\nlate = 0\nfor t in trips:\n    print(t[0], ride(t[0], t[1]))\nprint("late", late)\n\n${WALK}`;

/** what the extended program prints for a list of trips */
function twistOut(trips: Array<[string, number]>): string[] {
  const price: Record<string, number> = { red: 10, blue: 10, cargo: 20 };
  const late = (d: number) => (d > 3 ? 5 * (d - 3) : 0);
  let total = 0;
  const out = trips.map(([b, d]) => {
    if (!(b in price)) return `${b} -1`;
    total += late(d);
    return `${b} ${price[b] * d + late(d)}`;
  });
  return [...out, `late ${total}`];
}
const TWIST_TRIPS: Array<{ moves: string; trips: Array<[string, number]> }> = [
  { moves: "E3 S2 E3", trips: [["red", 2], ["cargo", 5], ["pink", 4], ["blue", 6]] },
  { moves: "S2 E4 N2 E1", trips: [["blue", 3], ["red", 4], ["pink", 9]] },
  { moves: "E2 N3 E3", trips: [["cargo", 1], ["cargo", 8], ["red", 3]] },
];

// ---------------------------------------------------------------- 4. Debug: code review
const PULL_REQUEST = `# Pull request #42 by Ploy: book() and return_bike()
# R1: only bikes in the fleet can be booked.
# R2: a bike that is out can't be booked again.
# R3: a ride is 1 to 7 days long.
# R4: booked on day d for n days, the bike is due on day d + n.
fleet = {"red": "free", "blue": "free", "cargo": "free"}
due = {}

def book(bike, day, days):
    if bike not in fleet:
        raise KeyError(bike)
    if fleet[bike] != "free":
        raise ValueError("already out")
    if days > 7:
        raise ValueError("a ride is 1 to 7 days")
    fleet[bike] = "out"
    due[bike] = day + days - 1
    return due[bike]

# a test run
for job in [["red", 10, 3], ["blue", 4, 0], ["red", 11, 2]]:
    try:
        print(job[0], "due", book(job[0], job[1], job[2]))
    except (KeyError, ValueError):
        print(job[0], "refused")`;

// ---------------------------------------------------------------- 5. Boss: the City Bikes system
const BOSS_HEAD = 'fleet = {"red": "free", "blue": "free", "cargo": "free"}\ndue = {}\nmoney = 0';
const NEED_INT = (typeCheck: boolean) =>
  `def need_int(x, low, high):\n    if ${typeCheck ? "type(x) != int or " : ""}x < low or x > high:\n        raise ValueError("bad number")`;
const BOOK = (dayCheck: boolean) =>
  `def book(bike, day, days):\n    if bike not in fleet:\n        raise KeyError(bike)\n    if fleet[bike] != "free":\n        raise ValueError("already out")\n${dayCheck ? "    need_int(day, 1, 365)\n" : ""}    need_int(days, 1, 7)\n    fleet[bike] = "out"\n    due[bike] = day + days\n    return due[bike]`;
const RETURN_OK = `def return_bike(bike, day):\n    global money\n    if bike not in due:\n        raise KeyError(bike)\n    need_int(day, 1, 365)\n    fee = 5 * max(0, day - due[bike])\n    fleet[bike] = "free"\n    due.pop(bike)\n    money += fee\n    return fee`;
// the realistic slip: change the data first, check the input after
const RETURN_LATE_CHECK = `def return_bike(bike, day):\n    global money\n    if bike not in due:\n        raise KeyError(bike)\n    fleet[bike] = "free"\n    end = due.pop(bike)\n    need_int(day, 1, 365)\n    fee = 5 * max(0, day - end)\n    money += fee\n    return fee`;
const REPORT = 'def report():\n    for bike in fleet:\n        print(bike, fleet[bike])\n    print("money", money)';
const MAIN = (elseBranch: boolean) =>
  `for r in requests:\n    try:\n        if r["do"] == "book":\n            print(r["bike"], "due", book(r["bike"], r["day"], r["days"]))\n        elif r["do"] == "return":\n            print(r["bike"], "fee", return_bike(r["bike"], r["day"]))\n${elseBranch ? '        else:\n            raise ValueError("unknown job")\n' : ""}    except (KeyError, ValueError):\n        print("refused")\nreport()`;
const boss = (o: { types?: boolean; day?: boolean; ret?: string; els?: boolean } = {}) =>
  [BOSS_HEAD, NEED_INT(o.types ?? true), BOOK(o.day ?? true), o.ret ?? RETURN_OK, REPORT, MAIN(o.els ?? true), WALK].join("\n\n");
const BOSS_STARTER = `${BOSS_HEAD}

# book() from pull request #42, after the review fixes
def book(bike, day, days):
    if bike not in fleet:
        raise KeyError(bike)
    if fleet[bike] != "free":
        raise ValueError("already out")
    if days < 1 or days > 7:
        raise ValueError("a ride is 1 to 7 days")
    fleet[bike] = "out"
    due[bike] = day + days
    return due[bike]

# TODO return_bike(bike, day): 5 baht for each day after the due day, added to money
# TODO report(): print each bike and its state, then money
# TODO for each r in requests: run the job and print it, or print refused

${WALK}`;

type Req = { do: string; bike: string; day?: number | string; days?: number | string };
const bk = (bike: string, day: number | string, days?: number | string): Req => (days === undefined ? { do: "book", bike, day } : { do: "book", bike, day, days });
const rt = (bike: string, day: number | string): Req => ({ do: "return", bike, day });

/** what the finished system prints for a list of requests (a TypeScript twin of the solution) */
function bossOut(reqs: Req[]): string[] {
  const fleet: Record<string, string> = { red: "free", blue: "free", cargo: "free" };
  const due: Record<string, number> = {};
  let money = 0;
  const out: string[] = [];
  const ok = (x: unknown, lo: number, hi: number): x is number => typeof x === "number" && Number.isInteger(x) && x >= lo && x <= hi;
  for (const r of reqs) {
    if (r.do === "book" && r.bike in fleet && fleet[r.bike] === "free" && ok(r.day, 1, 365) && ok(r.days, 1, 7)) {
      fleet[r.bike] = "out";
      due[r.bike] = r.day + r.days;
      out.push(`${r.bike} due ${due[r.bike]}`);
    } else if (r.do === "return" && r.bike in due && ok(r.day, 1, 365)) {
      const fee = 5 * Math.max(0, r.day - due[r.bike]);
      fleet[r.bike] = "free";
      delete due[r.bike];
      money += fee;
      out.push(`${r.bike} fee ${fee}`);
    } else out.push("refused");
  }
  return [...out, ...Object.entries(fleet).map(([b, s]) => `${b} ${s}`), `money ${money}`];
}
const BOSS_MAPS: Array<{ moves: string; reqs: Req[] }> = [
  // a normal day at the bike stand, with a few honest mistakes
  { moves: "E2 S3 E2 N1 E2", reqs: [bk("red", 3, 2), bk("red", 4, 1), bk("pink", 4, 1), rt("red", 8), bk("blue", 9, 0), bk("cargo", 9, 7)] },
  // attacker-style input: text where a number belongs, huge and negative numbers, a made-up job
  {
    moves: "S3 E3 N2 E2",
    reqs: [bk("blue", 1, "7; drop all"), bk("blue", 1, 99999), rt("blue", 2), { do: "free_all", bike: "red", day: 1 }, bk("red", -5, 3), bk("red", 2, 3), rt("red", "5"), rt("red", 9)],
  },
  // missing fields and edges: no days, on-time return, double return, empty name, day 366
  { moves: "E4 S2 W1 S2 E3", reqs: [bk("cargo", 10), bk("cargo", 10, 7), rt("cargo", 17), rt("cargo", 18), bk("", 1, 1), bk("blue", 366, 1), bk("blue", 365, 1)] },
];

export const ISLAND_95: LevelDef[] = [
  {
    kind: "predict",
    title: "Rules Before Code",
    tag: "Tutorial",
    theme: "city",
    mission:
      "The City Bikes team wrote 3 requirements and 4 tests before building the app. rule_broken() says which requirement a test breaks (or ok if it breaks none). What will the program print?",
    learn: "Every requirement needs tests, and every test should point back to a requirement. Writing them first tells you what 'done' means.",
    view: "py2",
    program: RULES,
    ask: "output",
    heights: ["11111", "11111"],
    objects: ["E...F", "....."],
    hints: [
      "The checks run from the top: the first rule a test breaks is the one that gets printed.",
      "Test 1 is a member with 0 bikes out who wants 9 days. Which rule is about the number of days?",
      "Test 3 asks for exactly 7 days. Is 7 inside '1 to 7'? A test that sits right on the edge is a boundary test.",
    ],
    ai: {
      title: "Waterfall: one step at a time",
      body:
        "In the waterfall model a team finishes each stage before the next: requirements, design, build, test, release. It suits projects where the rules are fixed early, like some safety systems. Its risk: users may only see the product at the very end.",
      question: "What is the biggest risk of a strict waterfall project?",
      options: [
        "Mistakes in the requirements are found late, when they are costly to fix",
        "It does not allow any testing at all",
        "It only works for games",
      ],
      answer: 0,
      why: "Waterfall does test, but late. If a requirement was wrong, the team may find out after months of building on it.",
    },
  },
  {
    kind: "testlab",
    title: "Tests Before Code",
    tag: "Practice",
    theme: "city",
    mission:
      "Four teammates built return_bike() from the rules, and each made a different mistake. Write test cases from the rules alone and catch every broken version.",
    learn: "Write tests from the requirements, before (or without) reading the code: each rule, each edge and each bad input deserves a test.",
    heights: ["1111", "1111"],
    objects: ["N...", "..P."],
    mode: "kill",
    spec: 'return_bike(bike, days) gives the fee in baht. The bikes are "red", "blue" and "cargo". Up to 3 days is free; each day after day 3 costs 5 baht. An unknown bike or a negative number of days gives -1.',
    signature: "return_bike(bike, days) -> int",
    domain: {
      text: "a bike name (a few small letters) and a number of days from -5 to 12",
      args: [
        { type: "str", minLen: 0, maxLen: 6 },
        { type: "int", min: -5, max: 12, edges: [-1, 0, 3, 4] },
      ],
    },
    reference: RETURN_REF,
    mutants: [
      {
        code: 'def return_bike(bike, days):\n    if bike not in ["red", "blue", "cargo"]:\n        return -1\n    if days < 0:\n        return -1\n    if days >= 3:\n        return 5 * (days - 2)\n    return 0',
        hint: "One version starts charging a day too early. Test a ride that is late, or exactly 3 days long.",
      },
      {
        code: 'def return_bike(bike, days):\n    if bike not in ["red", "blue", "cargo"]:\n        return -1\n    if days > 3:\n        return 5 * (days - 3)\n    return 0',
        hint: "One version forgot that days can't be negative. Try days = -1 on a real bike.",
      },
      {
        code: 'def return_bike(bike, days):\n    if bike not in ["red", "blue", "cargo"]:\n        return -1\n    if days < 0:\n        return -1\n    if days > 3:\n        return 10 * (days - 3)\n    return 0',
        hint: "One version uses the wrong price per late day. Test a late ride and work out the fee by hand.",
      },
      {
        code: "def return_bike(bike, days):\n    if days < 0:\n        return -1\n    if days > 3:\n        return 5 * (days - 3)\n    return 0",
        hint: 'One version never checks the bike. Test a bike that is not in the fleet, like "pink".',
      },
    ],
    maxCases: 6,
    parCases: 3,
    solution: [
      { args: ['"red"', "5"], want: "10" },
      { args: ['"blue"', "-1"], want: "-1" },
      { args: ['"pink"', "2"], want: "-1" },
    ],
    starter: [{ args: ['"red"', "2"], want: "0" }],
    hints: [
      "The starter test is a happy path: every version gets it right. Each rule in the spec needs its own test.",
      "Think of one test per idea: a late ride, a negative number of days, and a bike that does not exist.",
      'A 5-day ride on "red" costs 5 * (5 - 3) = 10. Then try "blue" with -1 days, and "pink" with 2 days.',
    ],
    ai: {
      title: "Agile and tests first",
      body:
        "In 2001, 17 developers met in Utah and wrote the Agile Manifesto: work in short steps, show working software often, and welcome change. Many agile teams write tests first (test-driven development), so every small step can be checked at once.",
      question: "Why do tests written from the requirements catch bugs that the coder missed?",
      options: [
        "They come from what the app SHOULD do, not from what the code happens to do",
        "Tests make the code run faster",
        "Tests are written by computers, so they can't be wrong",
      ],
      answer: 0,
      why: "If you write tests by reading the code, you copy its mistakes. Tests from the rules check the code against the goal.",
    },
  },
  {
    kind: "code",
    title: "The Mayor's New Rule",
    tag: "Twist",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["dict", "param", "logic"],
    mission:
      "City Bikes works, and its old tests pass. Then the mayor adds a rule: every day after day 3 costs 5 baht more. The team already wrote two new tests for it, and they fail. Add the late fee to each price so the new tests pass, add up all the late money in late, and keep every old test passing. Then ride to City Hall.",
    learn: "Requirements change. Extend the code in small steps, and run the old tests every time: they are a safety net that shows if the new code broke an old promise.",
    ...maps(TWIST_TRIPS.map((m) => ({ moves: m.moves, vars: { trips: m.trips }, out: twistOut(m.trips) }))),
    palette: ["F", "L", "R", "while", "ifelse", "fn"],
    par: 29,
    starter: TWIST_STARTER,
    solution: twist(LATE_OK, FEE_NEW, LOOP_OK),
    mustFail: [
      TWIST_STARTER,
      // starts charging on day 3: the old test fee("red", 3) == 30 catches it
      twist(LATE_EARLY, FEE_NEW, LOOP_OK),
      // counts late money for bikes that don't exist
      twist(LATE_OK, FEE_NEW, LOOP_ALL),
      // adds up the late money but forgets to put it in the prices
      twist(LATE_OK, FEE_OLD, LOOP_OK),
    ],
    hints: [
      "Write a small new function late_fee(days) for the new rule, so the old fee() only needs one small change.",
      "late_fee(days) gives 5 * (days - 3) when days > 3, and 0 otherwise. fee() then returns fleet[bike] * days + late_fee(days).",
      "In the loop, add the late money only for real bikes:  if t[0] in fleet:  then  late += late_fee(t[1]). Run it: the asserts must stay quiet.",
    ],
    ai: {
      title: "Welcome change",
      body:
        "Agile teams work in short sprints, often 1 to 4 weeks. After each sprint they show the app to real users, and the plan can change. Automatic tests let them change code quickly without breaking what already works.",
      question: "The mayor changes a rule halfway through the project. What is the healthiest reaction?",
      options: [
        "Update the requirements and tests, then change the code in a small step",
        "Ignore it until the app is finished",
        "Delete the old tests so they stop failing",
      ],
      answer: 0,
      why: "Changing the requirement and its tests first keeps everyone clear on what 'done' means. Deleting tests just hides problems.",
    },
  },
  {
    kind: "predict",
    title: "Review Pull Request #42",
    tag: "Debug",
    theme: "city",
    mission:
      "Your teammate Ploy sent a pull request. Before it joins the app, you review it against the rules at the top. Two lines break a rule. Tap both!",
    learn: "Code review: read a change line by line against the requirements. Look hard at edges (off-by-one) and at checks that are missing a case.",
    view: "py2",
    program: PULL_REQUEST,
    ask: "tap_lines",
    bugLines: [14, 17],
    fixes: ["if days < 1 or days > 7:", "due[bike] = day + days"],
    heights: ["1111111", "1111111"],
    objects: ["E.....F", "......."],
    // the reviewed and fixed pull request: the fixes must make the program print what this prints
    reference: PULL_REQUEST.replace("    if days > 7:", "    if days < 1 or days > 7:").replace("day + days - 1", "day + days"),
    hints: [
      "Check each rule R1 to R4 one by one. Find the lines in book() that are meant to do that rule.",
      "R3 says 1 to 7 days. What happens with blue, booked for 0 days? And R4: red is booked on day 10 for 3 days. When is it due?",
      "The days check only stops numbers above 7 (line 14). The due day subtracts 1 that R4 never asked for (line 17).",
    ],
    ai: {
      title: "Reviews protect people too",
      body:
        "Thailand's Personal Data Protection Act (PDPA) has been fully in force since 1 June 2022. Apps must protect personal data such as names, phone numbers and ID numbers. Good code reviews also check this: is personal data stored, printed or sent anywhere it should not be?",
      question: "A pull request prints every rider's phone number into the app log. What should the reviewer do?",
      options: [
        "Ask for a change: logs should not hold personal data the team does not need",
        "Approve it, because logs are private",
        "Approve it, but delete the log once a year",
      ],
      answer: 0,
      why: "Logs are read by many people and kept for a long time. Only keep personal data you really need, and protect it.",
    },
  },
  {
    kind: "code",
    title: "City Bikes Launch",
    tag: "Boss",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["dict", "error", "param"],
    mission:
      'Launch day! Each request is a dict like {"do": "book", "bike": "red", "day": 3, "days": 2}. Finish City Bikes: book() and return_bike() raise an error for any bad input (days 1 to 7, day 1 to 365, whole numbers only), the loop prints the result or refused, and report() prints each bike and the late money. Hidden maps send attacker-style requests!',
    learn: "A real system never trusts its input: check type and range, raise an error BEFORE changing any data, and catch errors in one place so one bad request can't crash the app.",
    ...maps(BOSS_MAPS.map((m) => ({ moves: m.moves, vars: { requests: m.reqs }, out: bossOut(m.reqs) }))),
    palette: ["F", "L", "R", "while", "ifelse", "fn"],
    par: 48,
    starter: BOSS_STARTER,
    solution: boss(),
    mustFail: [
      // trusts that numbers are numbers: "7; drop all" < 1 crashes with a TypeError nobody catches
      boss({ types: false }),
      // changes the data first and checks the day after: a bad return frees the bike anyway
      boss({ ret: RETURN_LATE_CHECK }),
      // forgets jobs it does not know: "free_all" prints nothing
      boss({ els: false }),
      // only checks days, not the day: day -5 gets booked
      boss({ day: false }),
    ],
    hints: [
      "Write one helper, need_int(x, low, high), that raises ValueError when x is not a whole number from low to high. Use it for day and days.",
      "In return_bike(): check the bike is out (bike in due) and the day is good FIRST, then change fleet, due and money. Use global money to change it.",
      'The loop: try: if r["do"] == "book": ... elif r["do"] == "return": ... else: raise ValueError("unknown job")   and   except (KeyError, ValueError): print("refused"). A missing key raises KeyError too.',
    ],
    ai: {
      title: "Privacy by design",
      body:
        "PDPA asks apps to collect only the personal data they need, to say why they collect it, and to let people ask to see or delete their data. Designing this in from the start is much easier than adding it after launch.",
      question: "City Bikes could also store each rider's home address and birthday. Should it?",
      options: [
        "No: a bike booking does not need them, so collect only what you need",
        "Yes: more data might be useful one day",
        "Only if the data is stored on a fast computer",
      ],
      answer: 0,
      why: "Data you never collect can never leak. Collecting only what the service needs is called data minimisation, a key idea in PDPA.",
    },
  },
];
