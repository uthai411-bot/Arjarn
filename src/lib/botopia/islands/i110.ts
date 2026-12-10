// Island 110 "Capsule Cove" (G11, island 8 of 12: Code Craft 2: Data Structures, Objects and Data).
// Topic: Encapsulation: objects that protect their own data and raise specific errors
// Strands: PRG, DES, SEC. Theme: harbor. Full brief: docs/botopia-islands.json ("110").
//   1. Tutorial (py2, faded-copy): Worked GearBank keeps _gears private-by-convention; withdraw(n) raises ValueError when n is too big or negative. Add deposit(n) with the same care.
//   2. Practice (py2, write-program): Run a list of bank requests; catch ValueError per request, print a friendly message and continue.
//   3. Twist (py2, write-program): class OutOfGears(Exception); raise it from withdraw and catch it separately from ValueError.
//   4. Debug (py2, fix-bug): A getter returns the internal list (so callers can change it) and a bare except hides a typo. Return a copy and narrow the except.
//   5. Boss (py2, mini-project): A Ferry class with seats: book() and cancel() raise clear errors for full, missing or invalid seats; run the day's requests and print the log.
//
// How the maps work: the object's final state decides how far Nano walks (one plank per gear, per
// served request, per crate or per passenger), and the printed log must match. So a capsule that lets
// bad data in, or an except that swallows the wrong error, leaves Nano short of the flag or prints the
// wrong log. The expected logs below are worked out by small TypeScript copies of the same rules.
// Note on the Debug level: the checker can only see behaviour, so after the typo is fixed a bare
// except: would behave like except ValueError:. The mission and hints therefore ask the child to narrow
// the except FIRST, which is what makes the hidden typo show up as an AttributeError.
import type { LevelDef } from "../levels.ts";
import { trails, type TrailSpec } from "./trail.ts";

type Dir = "N" | "E" | "S" | "W";
/** a straight dock of n planks */
const dock = (dir: Dir, n: number) => {
  if (n < 2) throw new Error(`dock of ${n} planks is too short`);
  return `${dir}${n}`;
};
/** main map + test maps */
const maps = (m: TrailSpec[]) => trails(m[0], ...m.slice(1));

// ---------------------------------------------------------------- 1. Tutorial: Gear Bank Guard
type Job = [string, number];
const BANK_JOBS: Array<{ limit: number; jobs: Job[]; dir: Dir }> = [
  { limit: 9, dir: "E", jobs: [["in", 5], ["in", -2], ["out", 2], ["in", 7], ["out", 9], ["in", 4]] },
  { limit: 6, dir: "S", jobs: [["in", 4], ["out", 5], ["in", 3], ["out", 1], ["in", -1], ["in", 2]] },
  { limit: 8, dir: "E", jobs: [["in", 3], ["out", -1], ["in", 6], ["in", 5], ["out", 4], ["in", 4]] },
];
function bankRun(limit: number, jobs: Job[]) {
  let g = 0;
  const out: string[] = [];
  for (const [job, n] of jobs) {
    if (job === "in") {
      if (n < 0 || g + n > limit) out.push(`refused: cannot add ${n}`);
      else g += n;
    } else if (n < 0 || n > g) out.push(`refused: cannot take ${n}`);
    else g -= n;
  }
  return { out, gears: g };
}

const BANK_CLASS_TOP =
  "class GearBank:\n" +
  "    def __init__(self, limit):\n" +
  "        self._gears = 0\n" +
  "        self._limit = limit\n" +
  "\n" +
  "    def withdraw(self, n):\n" +
  "        if n < 0 or n > self._gears:\n" +
  '            raise ValueError("cannot take " + str(n))\n' +
  "        self._gears -= n\n" +
  "\n";
const BANK_DEPOSIT =
  "    def deposit(self, n):\n" +
  "        if n < 0 or self._gears + n > self._limit:\n" +
  '            raise ValueError("cannot add " + str(n))\n' +
  "        self._gears += n\n" +
  "\n";
const BANK_COUNT = "    def count(self):\n        return self._gears\n";
const BANK_CLASS = BANK_CLASS_TOP + BANK_DEPOSIT + BANK_COUNT;
const depositWith = (guard: string) =>
  BANK_CLASS_TOP +
  "    def deposit(self, n):\n" +
  `        if ${guard}:\n` +
  '            raise ValueError("cannot add " + str(n))\n' +
  "        self._gears += n\n\n" +
  BANK_COUNT;
const BANK_MAIN =
  "\nbank = GearBank(limit)\n" +
  "for job, n in jobs:\n" +
  "    try:\n" +
  '        if job == "in":\n' +
  "            bank.deposit(n)\n" +
  "        else:\n" +
  "            bank.withdraw(n)\n" +
  "    except ValueError as e:\n" +
  '        print("refused:", e)\n' +
  "for i in range(bank.count()):\n" +
  "    forward()";

// ---------------------------------------------------------------- 2. Practice: Queue at the Quay
type Req = [string, string, number];
const QUAY: Array<{ limit: number; requests: Req[]; dir: Dir }> = [
  {
    limit: 10,
    dir: "N",
    requests: [["Ana", "in", 6], ["Bo", "out", 8], ["Cy", "out", 2], ["Di", "in", 9], ["Ed", "in", -3], ["Fay", "out", 4], ["Gus", "in", 5]],
  },
  {
    limit: 7,
    dir: "E",
    requests: [["Hana", "out", 1], ["Ivo", "in", 7], ["Jun", "out", 3], ["Kit", "in", 4], ["Lee", "out", -2], ["Mo", "in", 2], ["Nell", "out", 5]],
  },
  {
    limit: 12,
    dir: "N",
    requests: [["Ola", "in", 8], ["Pip", "in", 5], ["Quin", "out", 3], ["Rae", "out", 9], ["Sol", "in", 6], ["Tom", "out", 11], ["Uri", "in", 1], ["Vic", "out", 2]],
  },
];
function quayRun(limit: number, requests: Req[]) {
  let g = 0;
  let served = 0;
  const out: string[] = [];
  for (const [name, job, n] of requests) {
    if (job === "in") {
      if (n < 0 || g + n > limit) out.push(`Sorry ${name}, cannot add ${n}`);
      else (g += n), served++;
    } else if (n < 0 || n > g) out.push(`Sorry ${name}, cannot take ${n}`);
    else (g -= n), served++;
  }
  return { out, served };
}
const QUAY_DO =
  '        if job == "in":\n' + //
  "            bank.deposit(n)\n" +
  "        else:\n" +
  "            bank.withdraw(n)\n";
const QUAY_TOP = BANK_CLASS + "\nbank = GearBank(limit)\n";

// ---------------------------------------------------------------- 3. Twist: Out of Gears!
const REFILL: Array<{ limit: number; orders: number[]; dir: Dir }> = [
  { limit: 6, dir: "E", orders: [2, 3, 4, 0, 5, 9, 1] },
  { limit: 5, dir: "S", orders: [4, 2, -1, 3, 6, 5] },
  { limit: 7, dir: "E", orders: [7, 1, 8, 3, 3, 2, 4] },
];
function refillRun(limit: number, orders: number[]) {
  let g = limit;
  let served = 0;
  const out: string[] = [];
  for (const n of orders) {
    if (n < 1 || n > limit) {
      out.push(`skip: order ${n} is impossible`);
      continue;
    }
    if (n > g) {
      out.push(`refill: only ${g} left`);
      g = limit;
    }
    g -= n;
    served++;
  }
  return { out, served };
}
const twistBank = (low: string) =>
  "class GearBank:\n" +
  "    def __init__(self, limit):\n" +
  "        self._limit = limit\n" +
  "        self._gears = limit\n" +
  "\n" +
  "    def refill(self):\n" +
  "        self._gears = self._limit\n" +
  "\n" +
  "    def withdraw(self, n):\n" +
  "        if n < 1 or n > self._limit:\n" +
  '            raise ValueError(f"order {n} is impossible")\n' +
  "        if n > self._gears:\n" +
  `            raise ${low}(f"only {self._gears} left")\n` +
  "        self._gears -= n\n" +
  "\n" +
  "bank = GearBank(limit)\n";
const OOG_CLASS = "class OutOfGears(Exception):\n    pass\n\n";
const TWIST_LOOP_HEAD = "for n in orders:\n    try:\n        bank.withdraw(n)\n";
const TWIST_REFILL = '        print("refill:", e)\n        bank.refill()\n        bank.withdraw(n)\n';
const TWIST_SKIP = '        print("skip:", e)\n        continue\n';

// ---------------------------------------------------------------- 4. Debug: The Leaky Crate Shed
const SHED: Array<{ max_weight: number; loads: number[]; dir: Dir }> = [
  { max_weight: 8, dir: "W", loads: [3, 9, 6, 0, 5, 2, 7] },
  { max_weight: 6, dir: "N", loads: [4, 6, 7, 1, -2, 5, 3, 2] },
  { max_weight: 9, dir: "W", loads: [5, 10, 8, 2, 9] },
];
function shedRun(max: number, loads: number[]) {
  const kept: number[] = [];
  const out: string[] = [];
  let heavy = 0;
  for (const w of loads) {
    if (w < 1 || w > max) out.push(`rejected ${w}`);
    else {
      if (w >= 5) heavy++;
      kept.push(w);
    }
  }
  out.push(`heavy crates: ${heavy}`, `heaviest: ${Math.max(...kept)}`);
  return { out, crates: kept.length };
}
const shed = (o: { heavy: string; getter: string; except: string }) =>
  "class CrateShed:\n" +
  "    def __init__(self, max_weight):\n" +
  "        self._max = max_weight\n" +
  "        self._crates = []\n" +
  "        self._heavy = 0\n" +
  "\n" +
  "    def add(self, w):\n" +
  "        if w < 1 or w > self._max:\n" +
  '            raise ValueError(f"crate of {w} is not allowed")\n' +
  "        if w >= 5:\n" +
  `            ${o.heavy} += 1\n` +
  "        self._crates.append(w)\n" +
  "\n" +
  "    def heavy(self):\n" +
  "        return self._heavy\n" +
  "\n" +
  "    def crates(self):\n" +
  `        return ${o.getter}\n` +
  "\n" +
  "shed = CrateShed(max_weight)\n" +
  "for w in loads:\n" +
  "    try:\n" +
  "        shed.add(w)\n" +
  `    ${o.except}:\n` +
  '        print("rejected", w)\n' +
  'print("heavy crates:", shed.heavy())\n' +
  "crates = shed.crates()\n" +
  "crates.sort()\n" +
  'print("heaviest:", crates.pop())\n' +
  "for c in shed.crates():\n" +
  "    forward()";
const SHED_OK = { heavy: "self._heavy", getter: "list(self._crates)", except: "except ValueError" };

// ---------------------------------------------------------------- 5. Boss: Cove Ferry
type FReq = [string, string | number];
const FERRY: Array<{ size: number; requests: FReq[]; pier: string }> = [
  {
    size: 8,
    pier: "E3 S2 E2",
    requests: [
      ["book", "Ana"], ["book", "Ben"], ["book", "Cleo"], ["book", "Dev"], ["cancel", 2], ["cancel", 2], ["book", "Eli"],
      ["cancel", 9], ["book", "Fin"], ["book", "Gia"], ["book", "Hal"], ["book", "Ivy"], ["book", "Jo"], ["cancel", 4],
    ],
  },
  {
    size: 5,
    pier: "S2 E3",
    requests: [
      ["book", "Kai"], ["book", "Lou"], ["cancel", 0], ["cancel", 3], ["book", "Max"], ["book", "Nia"], ["book", "Oz"],
      ["book", "Pam"], ["cancel", 1], ["book", "Pam"],
    ],
  },
  {
    size: 9,
    pier: "E2 N3 E3",
    requests: [
      ["book", "Ray"], ["book", "Sam"], ["book", "Tia"], ["cancel", 3], ["cancel", 3], ["book", "Uma"], ["book", "Val"],
      ["book", "Wes"], ["cancel", 12], ["book", "Xia"], ["book", "Yan"], ["book", "Zed"], ["book", "Ada"], ["book", "Bo"],
      ["cancel", 2],
    ],
  },
];
function ferryRun(size: number, requests: FReq[]) {
  const seats = new Map<number, string>();
  const out: string[] = [];
  for (const [job, x] of requests) {
    if (job === "book") {
      let seat = 0;
      for (let s = 1; s <= size && !seat; s++) if (!seats.has(s)) seat = s;
      if (seat) {
        seats.set(seat, x as string);
        out.push(`${x} gets seat ${seat}`);
      } else out.push("sorry: the ferry is full");
    } else {
      const s = x as number;
      if (s < 1 || s > size) out.push(`bad request: there is no seat ${s}`);
      else if (!seats.has(s)) out.push(`sorry: seat ${s} is already empty`);
      else {
        out.push(`${seats.get(s)} leaves seat ${s}`);
        seats.delete(s);
      }
    }
  }
  return { out, aboard: seats.size };
}
const pierLength = (pier: string) => pier.split(" ").reduce((t, m) => t + Number(m.slice(1)), 0);
const FERRY_ERRORS = "class FerryError(Exception):\n    pass\n\nclass FerryFull(FerryError):\n    pass\n\nclass NoTicket(FerryError):\n    pass\n\n";
const ferryClass = (o: { book?: string; cancel?: string } = {}) =>
  "class Ferry:\n" +
  "    def __init__(self, size):\n" +
  "        self._size = size\n" +
  "        self._seats = {}\n" +
  "\n" +
  "    def book(self, name):\n" +
  (o.book ??
    "        for seat in range(1, self._size + 1):\n" +
      "            if seat not in self._seats:\n" +
      "                self._seats[seat] = name\n" +
      "                return seat\n" +
      '        raise FerryFull("the ferry is full")\n') +
  "\n" +
  "    def cancel(self, seat):\n" +
  (o.cancel ??
    "        if seat < 1 or seat > self._size:\n" +
      '            raise ValueError(f"there is no seat {seat}")\n' +
      "        if seat not in self._seats:\n" +
      '            raise NoTicket(f"seat {seat} is already empty")\n' +
      "        return self._seats.pop(seat)\n") +
  "\n" +
  "    def count(self):\n" +
  "        return len(self._seats)\n" +
  "\n";
const FERRY_RUN_HEAD =
  "ferry = Ferry(size)\n" +
  "for job, x in requests:\n" +
  "    try:\n" +
  '        if job == "book":\n' +
  '            print(x, "gets seat", ferry.book(x))\n' +
  "        else:\n" +
  '            print(ferry.cancel(x), "leaves seat", x)\n';
const FERRY_CATCH = '    except FerryError as e:\n        print("sorry:", e)\n    except ValueError as e:\n        print("bad request:", e)\n';
const PIER_WALK =
  "for i in range(ferry.count()):\n" + //
  "    if path_left():\n" +
  "        left()\n" +
  "    elif path_right():\n" +
  "        right()\n" +
  "    forward()";
const ferryProgram = (o: { errors?: string; cls?: string; catch?: string } = {}) =>
  (o.errors ?? FERRY_ERRORS) + (o.cls ?? ferryClass()) + FERRY_RUN_HEAD + (o.catch ?? FERRY_CATCH) + PIER_WALK;

export const ISLAND_110: LevelDef[] = [
  {
    kind: "code",
    title: "Gear Bank Guard",
    tag: "Tutorial",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["class", "error"],
    mission:
      "Welcome to Capsule Cove! The harbour keeps its gears in a GearBank object. Its data, _gears, starts with an underscore: in Python that is a promise between coders that means \"private: only my own methods touch this\". withdraw(n) already guards the data and raises a ValueError for a bad request. deposit(n) has no guard yet, so bad deposits sneak in. Give deposit the same care. At the end Nano walks one plank per gear in the bank.",
    learn:
      "Encapsulation: an object keeps its data behind its own methods, and each method checks a request BEFORE changing the data. A bad request raises an error instead of quietly breaking the object.",
    ...maps(
      BANK_JOBS.map((b) => {
        const r = bankRun(b.limit, b.jobs);
        return { moves: dock(b.dir, r.gears), vars: { limit: b.limit, jobs: b.jobs }, out: r.out };
      }),
    ),
    palette: ["F", "rep", "ifelse"],
    par: 25,
    starter:
      BANK_CLASS_TOP +
      "    def deposit(self, n):\n" +
      "        # Guard this like withdraw does: refuse a negative n, and refuse\n" +
      "        # any deposit that would take the bank above self._limit.\n" +
      "        self._gears += n\n\n" +
      BANK_COUNT +
      BANK_MAIN,
    solution: BANK_CLASS + BANK_MAIN,
    mustFail: [
      // only the negative check: the bank overflows its limit
      depositWith("n < 0"),
      // compares n alone with the limit, not the new total
      depositWith("n < 0 or n > self._limit"),
      // only the limit check: a negative deposit quietly takes gears out
      depositWith("self._gears + n > self._limit"),
    ].map((c) => c + BANK_MAIN),
    hints: [
      "Read withdraw first: it checks the request, raises ValueError if it is bad, and only then changes self._gears. deposit needs the same three steps.",
      "Two things make a deposit bad: n is negative, or self._gears + n would be more than self._limit. Check the NEW total, not just n.",
      'Add before the last line:  if n < 0 or self._gears + n > self._limit:  and inside it  raise ValueError("cannot add " + str(n))',
    ],
    ai: {
      title: "Refuse, don't guess",
      body:
        "A safe app refuses a request it cannot do safely, and says why. If a banking app got \"send -50 dollars\", guessing what you meant could move money the wrong way. Good AI assistants follow the same rule: when a request is unclear or unsafe, they ask or decline instead of inventing an answer.",
      question: "The GearBank gets deposit(-2). What is the safest thing for it to do?",
      options: ["Add 2 instead, that is probably what was meant", "Refuse with a clear error and leave the gears unchanged", "Set the gears to 0 to be safe"],
      answer: 1,
      why: "Guessing or resetting changes the data in a way nobody asked for. Refusing with a clear error keeps the data correct and tells the caller what went wrong.",
    },
  },
  {
    kind: "code",
    title: "Queue at the Quay",
    tag: "Practice",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["error", "list"],
    mission:
      "Boats are queuing at the quay! requests is a list like [\"Ana\", \"in\", 6]: a captain's name, \"in\" or \"out\", and a number of gears. Run every request on the bank. When the bank refuses one, print a friendly message like  Sorry Bo, cannot take 8  and carry on with the next boat. Nano carries each request that works one plank along the quay.",
    learn:
      "Put try / except INSIDE the loop, around one request. Then one bad request is caught, reported, and the loop moves on to the next. try / except / else: the else part runs only when no error happened.",
    ...maps(
      QUAY.map((q) => {
        const r = quayRun(q.limit, q.requests);
        return { moves: dock(q.dir, r.served), vars: { limit: q.limit, requests: q.requests }, out: r.out };
      }),
    ),
    palette: ["F", "rep", "ifelse"],
    par: 25,
    starter: QUAY_TOP + "# Run every request: for name, job, n in requests:\n",
    solution:
      QUAY_TOP +
      "for name, job, n in requests:\n" +
      "    try:\n" +
      QUAY_DO +
      "    except ValueError as e:\n" +
      '        print(f"Sorry {name}, {e}")\n' +
      "    else:\n" +
      "        forward()",
    mustFail: [
      // one try around the whole loop: the first refusal ends the day
      QUAY_TOP +
        "try:\n" +
        "    for name, job, n in requests:\n" +
        QUAY_DO +
        "        forward()\n" +
        "except ValueError as e:\n" +
        '    print(f"Sorry {name}, {e}")',
      // walks even when the request was refused
      QUAY_TOP +
        "for name, job, n in requests:\n" +
        "    try:\n" +
        QUAY_DO +
        "    except ValueError as e:\n" +
        '        print(f"Sorry {name}, {e}")\n' +
        "    forward()",
    ],
    hints: [
      "Each request is a list of three things, so  for name, job, n in requests:  unpacks them. Where does the try go: around the whole loop, or inside it?",
      "Inside the loop: try the deposit or withdraw. except ValueError as e: print the friendly message. Nano only walks when there was no error.",
      'except ValueError as e:  print(f"Sorry {name}, {e}")  then  else:  forward()  so only working requests move Nano.',
    ],
    ai: {
      title: "One bad request, not a bad day",
      body:
        "Well-built systems handle errors one request at a time. A web shop that crashed for everyone whenever one customer typed a wrong card number would be useless. In the same way, an AI chatbot that declines one unsafe request still helps with the next, safe one.",
      question: "Why does the try go INSIDE the for loop here?",
      options: ["So one refused request is reported and the rest still run", "Because Python does not allow try outside a loop", "So that errors are hidden from the captains"],
      answer: 0,
      why: "A try around the whole loop stops at the first error. Inside the loop, each request gets its own try, so the queue keeps moving and every captain gets an answer.",
    },
  },
  {
    kind: "code",
    title: "Out of Gears!",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["class", "error"],
    mission:
      "Two kinds of trouble at the crane. An impossible order (below 1 or above the bank's limit) is a ValueError: print  skip:  and the message, and move on. But a bank that is just running low is normal: make your own error class OutOfGears(Exception), raise it from withdraw, and catch it separately: print  refill:  and the message, refill the bank and serve the same order again. Nano walks one plank per order served.",
    learn:
      "class OutOfGears(Exception): makes your own error type. Different errors can get different except blocks: Python runs the FIRST except that matches, so specific errors get specific answers.",
    ...maps(
      REFILL.map((f) => {
        const r = refillRun(f.limit, f.orders);
        return { moves: dock(f.dir, r.served), vars: { limit: f.limit, orders: f.orders }, out: r.out };
      }),
    ),
    palette: ["F", "rep", "ifelse"],
    par: 26,
    starter:
      twistBank("ValueError") +
      "# 1. Make your own error: class OutOfGears(Exception)\n" +
      "# 2. Raise it in withdraw when the bank is too low\n" +
      "# 3. Run the orders: skip impossible ones, refill and retry when out of gears\n",
    solution:
      OOG_CLASS +
      twistBank("OutOfGears") +
      TWIST_LOOP_HEAD +
      "    except OutOfGears as e:\n" +
      TWIST_REFILL +
      "    except ValueError as e:\n" +
      TWIST_SKIP +
      "    forward()",
    mustFail: [
      // no own error class: running low looks just like an impossible order
      twistBank("ValueError") + TWIST_LOOP_HEAD + "    except ValueError as e:\n" + TWIST_SKIP + "    forward()",
      // raises OutOfGears but never catches it: the program crashes
      OOG_CLASS + twistBank("OutOfGears") + TWIST_LOOP_HEAD + "    except ValueError as e:\n" + TWIST_SKIP + "    forward()",
      // one catch-all: every problem is treated the same way
      OOG_CLASS + twistBank("OutOfGears") + TWIST_LOOP_HEAD + "    except Exception as e:\n" + TWIST_SKIP + "    forward()",
    ],
    hints: [
      "A new error type is a tiny class:  class OutOfGears(Exception):  with  pass  inside. Put it above GearBank, then raise it where the bank is too low.",
      "Give the try TWO except blocks. except OutOfGears as e: print, refill, withdraw the same n again. except ValueError as e: print and continue.",
      'except OutOfGears as e:  print("refill:", e)  bank.refill()  bank.withdraw(n)  then  except ValueError as e:  print("skip:", e)  continue  and forward() last.',
    ],
    ai: {
      title: "Specific errors, honest answers",
      body:
        "\"Something went wrong\" helps nobody. A specific error says what happened, so the program (or the person) can choose the right fix: refill and retry, or skip. AI systems need this honesty too: saying \"I don't know\" is safer than making up a confident answer.",
      question: "Why is OutOfGears better than raising ValueError for a low bank?",
      options: ["It runs faster", "The caller can tell \"try again after a refill\" apart from \"this order is impossible\"", "Python does not allow ValueError inside a class"],
      answer: 1,
      why: "With two error types the caller can react differently: retry the order after a refill, or skip a truly bad order. One shared error type would force the same answer for both.",
    },
  },
  {
    kind: "code",
    title: "The Leaky Crate Shed",
    tag: "Debug",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["class", "error", "list"],
    mission:
      "The crate shed is leaking! Heavy crates are reported as rejected, and the shed loses a crate every time someone asks for the heaviest. Two leaks: crates() hands out the shed's OWN list, so the caller's sort and pop change the shed; and a bare  except:  catches every error, even a typo. Narrow the except to ValueError first, see what it was hiding, and fix that too. Nano walks one plank per crate in the shed.",
    learn:
      "A getter should return a copy (list(self._crates)) so callers can't change the object's data by accident. Catch only the errors you expect: a bare except: also swallows typos and real bugs.",
    ...maps(
      SHED.map((s) => {
        const r = shedRun(s.max_weight, s.loads);
        return { moves: dock(s.dir, r.crates), vars: { max_weight: s.max_weight, loads: s.loads }, out: r.out };
      }),
    ),
    palette: ["F", "rep", "ifelse"],
    par: 27,
    starter: shed({ heavy: "self._haevy", getter: "self._crates", except: "except" }),
    solution: shed(SHED_OK),
    mustFail: [
      // copy fixed, but the bare except still hides the typo
      shed({ ...SHED_OK, heavy: "self._haevy", except: "except" }),
      // except narrowed, typo still there: AttributeError crashes the run
      shed({ ...SHED_OK, heavy: "self._haevy" }),
      // except and typo fixed, but the getter still leaks the real list
      shed({ ...SHED_OK, getter: "self._crates" }),
    ],
    hints: [
      "Change  except:  to  except ValueError:  and run again. The error that appears now was hiding all along. Read its line number.",
      "self._haevy is a typo for self._heavy. Then look at crates(): the caller sorts and pops the list it gets back. Whose list is that?",
      "Fix three lines:  self._heavy += 1,  return list(self._crates)  and  except ValueError:",
    ],
    ai: {
      title: "Silent failures are dangerous",
      body:
        "A bare except: turns a bug into silence: the program keeps going, but gives wrong answers. Engineers prefer systems that fail loudly and safely. Careful AI teams do the same: they log the errors their systems hit, because a hidden mistake can repeat thousands of times before anyone notices.",
      question: "Why is  except:  with nothing after it risky?",
      options: ["It is slower than except ValueError:", "It also catches typos and other bugs, so they stay hidden", "It only works inside classes"],
      answer: 1,
      why: "A bare except catches every error, including ones you never planned for, like AttributeError from a typo. Naming the error you expect lets the unexpected ones show up so you can fix them.",
    },
  },
  {
    kind: "code",
    title: "Cove Ferry",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["class", "error", "dict"],
    mission:
      "Boss! Build the Cove Ferry ticket office. The seats live in a private dictionary, seat number -> name. book(name) gives the lowest free seat and returns it, or raises FerryFull. cancel(seat) raises ValueError for a seat that doesn't exist, NoTicket for an empty seat, and otherwise frees the seat and returns the name. FerryFull and NoTicket both build on FerryError. Each request is [\"book\", name] or [\"cancel\", seat]. Print one log line per request (the starter shows them all), and Nano walks the pier: one plank per passenger aboard.",
    learn:
      "Error classes can form a family: except FerryError catches FerryFull AND NoTicket, because both are built on it. The object guards its own data, and the caller decides what each kind of error means.",
    ...maps(
      FERRY.map((f) => {
        const r = ferryRun(f.size, f.requests);
        if (pierLength(f.pier) !== r.aboard) throw new Error(`pier ${f.pier} needs ${r.aboard} planks`);
        return { moves: f.pier, vars: { size: f.size, requests: f.requests }, out: r.out };
      }),
    ),
    palette: ["F", "L", "R", "rep", "ifelse"],
    par: 41,
    starter:
      "# Your error family goes here: FerryError, then FerryFull and NoTicket built on it.\n" +
      "# Error messages:  the ferry is full  /  seat 2 is already empty  /  there is no seat 9\n\n" +
      ferryClass({ book: "        pass\n", cancel: "        pass\n" }) +
      "ferry = Ferry(size)\n" +
      "# Run the requests here: for job, x in requests:\n" +
      "# The log, one line per request:\n" +
      "#   Ana gets seat 1          (a booking that worked)\n" +
      "#   Ben leaves seat 2        (a cancel that worked)\n" +
      "#   sorry: the ferry is full (any FerryError: sorry: and its message)\n" +
      "#   bad request: there is no seat 9   (a ValueError)\n\n" +
      "# Pier walker, already done: one plank per passenger aboard.\n" +
      PIER_WALK,
    solution: ferryProgram(),
    mustFail: [
      // next seat = number of passengers + 1: after a cancel it hands out a seat that is still taken
      ferryProgram({
        cls: ferryClass({
          book:
            "        if len(self._seats) == self._size:\n" +
            '            raise FerryFull("the ferry is full")\n' +
            "        seat = len(self._seats) + 1\n" +
            "        self._seats[seat] = name\n" +
            "        return seat\n",
        }),
      }),
      // cancel never checks the seat number, so a seat that doesn't exist looks merely empty
      ferryProgram({
        cls: ferryClass({
          cancel:
            "        if seat not in self._seats:\n" +
            '            raise NoTicket(f"seat {seat} is already empty")\n' +
            "        return self._seats.pop(seat)\n",
        }),
      }),
      // one catch-all: a bad seat number gets the same answer as a full ferry
      ferryProgram({ catch: '    except Exception as e:\n        print("sorry:", e)\n' }),
      // only the family is caught: an invalid seat crashes the whole day
      ferryProgram({ catch: '    except FerryError as e:\n        print("sorry:", e)\n' }),
    ],
    hints: [
      "Start with the error family. FerryError is built on Exception, and FerryFull and NoTicket are both built on FerryError (the class in brackets is the one it builds on). Then fill in book and cancel one at a time.",
      "book: for seat in range(1, self._size + 1), take the first seat not in self._seats; after the loop raise FerryFull. cancel: check the range first (ValueError), then empty (NoTicket), then return self._seats.pop(seat).",
      'In the loop: try: if job == "book": print(x, "gets seat", ferry.book(x)) else: print(ferry.cancel(x), "leaves seat", x). Then except FerryError as e: print("sorry:", e) and except ValueError as e: print("bad request:", e).',
    ],
    ai: {
      title: "Fail safe",
      body:
        "Safe defaults mean: when something is wrong or unclear, do the harmless thing. A ticket system that is unsure refuses to sell a seat rather than risk selling it twice. Lifts stop when a sensor fails, and self-driving cars slow down when they cannot see well. Well-designed AI tools aim for the same: when a request might cause harm, they refuse and explain why.",
      question: "The ferry is full and someone tries to book. What should a safe system do?",
      options: ["Refuse with \"the ferry is full\" and change nothing", "Give them seat 1 anyway, the passenger might not come", "Add a seat 9 that does not exist"],
      answer: 0,
      why: "Overbooking or inventing seats breaks the promise the data makes. Refusing clearly keeps every ticket honest, and the person can try another ferry.",
    },
  },
];
