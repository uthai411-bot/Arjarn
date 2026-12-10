// Island 144 "Contract Cove" (Y2, island 7 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Specifications and abstract data types: preconditions, postconditions, representation invariants and testing against a spec
// Strands: PRG, DES, DBG. Theme: harbor. Full brief: docs/botopia-islands.json ("144").
//   1. Tutorial (py2, faded-copy): The worked spec for withdraw is shown; write the spec and checks for transfer, raising ValueError when preconditions fail.
//   2. Practice (NEW_KIND:testlab, test-cases): Testlab kill mode: from a spec for intersect(a, b) write partition cases that kill 6 mutants.
//   3. Twist (py2, write-program): A Rational ADT stores a reduced fraction with a positive denominator; write check_rep() and call it in every method.
//   4. Debug (NEW_KIND:predict, predict-output): Tap-lines mode: an English spec with 2 ambiguous sentences; tap them, then pick clearer rewrites on the AI card.
//   5. Boss (py2, mini-project): Implement IntervalSet (add, remove, contains) to its spec with a rep invariant; hidden spec tests must pass, and Nano visits the covered tiles.
//
// Notes on how the briefs were built:
// - Tutorial: the faded copy is a bank with a fully written withdraw (spec comments + checks) and a
//   transfer that is only a header. Each accepted transfer sends Nano one berth further.
// - Practice: the 6 mutants are the usual ways intersect goes wrong (duplicates kept, unsorted result,
//   a merge that assumes sorted input, the last item skipped, 0 treated as "missing", None for
//   "nothing in common"). They split into two partitions that no single test can cover together
//   (an empty result vs. a rich overlap), so the fewest tests is 2, but the hints teach the full
//   partition list.
// - Twist: the tests "tamper" with a Rational from outside (r.den = -2), then call a method. Only a
//   check_rep that tests the whole invariant AND is called in every method notices.
// - Debug: tap_lines can only mark code lines whose fix changes what runs, so the spec sentences sit
//   in comments next to the line that implements each one. Two sentences can be read two ways; the
//   coder picked the reading the harbour master did not mean (her examples are at the bottom). The
//   child taps those two code lines; the AI card then asks for the clearer rewrite of the sentence.
// - Boss: Nano walks one tile per number in the set (size()), so a wrong set ends on the wrong tile.
//   The last test edits the rep directly and calls check_rep(), so a weak invariant check is caught.
import type { LevelDef, Pal } from "../levels.ts";
import { trails, type TrailSpec } from "./trail.ts";

const PY_PALETTE: Pal[] = ["F", "L", "R", "rep", "while", "ifelse", "fn"];

// ---------------------------------------------------------------- Tutorial: withdraw (worked) and transfer

const WITHDRAW = `def withdraw(balances, name, amount):
    # PRE:  name is in balances, amount > 0, amount <= balances[name]
    # POST: balances[name] is amount smaller; nothing else changes
    if name not in balances:
        raise ValueError("no such account")
    if amount <= 0:
        raise ValueError("amount must be positive")
    if amount > balances[name]:
        raise ValueError("not enough money")
    balances[name] -= amount`;

const BANK_LOOP = `for src, dst, amount in requests:
    try:
        transfer(balances, src, dst, amount)
        print("OK", src, balances[src], dst, balances[dst])
        forward()
    except ValueError as e:
        print("REFUSED", e)
print("total", sum(balances.values()))`;

const TRANSFER_OK = `def transfer(balances, src, dst, amount):
    # PRE:  src and dst are in balances, src != dst,
    #       amount > 0, amount <= balances[src]
    # POST: balances[src] is amount smaller, balances[dst] is amount
    #       bigger, and the total money is unchanged
    if dst not in balances:
        raise ValueError("no such account")
    if src == dst:
        raise ValueError("same account")
    withdraw(balances, src, amount)
    balances[dst] += amount`;

const BANK = (transfer: string) => `${WITHDRAW}\n\n${transfer}\n\n${BANK_LOOP}`;

type Req = [string, string, number];
function bank(balances: Record<string, number>, requests: Req[], moves: string): TrailSpec {
  const b = { ...balances };
  const out: string[] = [];
  for (const [src, dst, amount] of requests) {
    let err = "";
    if (!(dst in b)) err = "no such account";
    else if (src === dst) err = "same account";
    else if (!(src in b)) err = "no such account";
    else if (amount <= 0) err = "amount must be positive";
    else if (amount > b[src]) err = "not enough money";
    if (err) out.push(`REFUSED ${err}`);
    else {
      b[src] -= amount;
      b[dst] += amount;
      out.push(`OK ${src} ${b[src]} ${dst} ${b[dst]}`);
    }
  }
  out.push(`total ${Object.values(b).reduce((t, x) => t + x, 0)}`);
  return { moves, vars: { balances, requests }, out };
}

// ---------------------------------------------------------------- Twist: the Rational ADT

const GCD = `def gcd(a, b):
    while b != 0:
        a, b = b, a % b
    return a`;

const RAT_HEAD = `class Rational:
    # Abstraction function: a Rational stands for the fraction num / den.
    # Rep invariant: den > 0 and the fraction is reduced: gcd(abs(num), den) == 1.
    #   So every fraction is stored in exactly ONE way: 2/-4 is kept as -1/2.

    def __init__(self, num, den):
        if den == 0:
            raise ValueError("zero denominator")
        if den < 0:
            num, den = -num, -den
        g = gcd(abs(num), den)
        self.num = num // g
        self.den = den // g`;

const CHECK_OK = `    def check_rep(self):
        assert self.den > 0
        assert gcd(abs(self.num), self.den) == 1`;

const RAT_DRIVER = `for a, b, op, c, d in sums:
    p = Rational(a, b)
    q = Rational(c, d)
    if op == "+":
        r = p.plus(q)
    else:
        r = p.times(q)
    print(p.text(), op, q.text(), "=", r.text())

for num, den, method in tampers:
    r = Rational(1, 3)
    r.num = num
    r.den = den
    try:
        if method == "plus":
            r.plus(Rational(1, 3))
        elif method == "times":
            r.times(Rational(1, 3))
        else:
            r.text()
        print(method, num, den, "missed")
    except AssertionError:
        print(method, num, den, "caught")
        forward()`;

/** the Rational program; `calls` says which methods start with self.check_rep() */
function rational(check: string, calls: { init?: boolean; plus?: boolean; times?: boolean; text?: boolean }): string {
  const c = (on?: boolean) => (on ? "        self.check_rep()\n" : "");
  return `${GCD}

${RAT_HEAD}
${c(calls.init)}
${check}

    def plus(self, other):
${c(calls.plus)}        return Rational(self.num * other.den + other.num * self.den, self.den * other.den)

    def times(self, other):
${c(calls.times)}        return Rational(self.num * other.num, self.den * other.den)

    def text(self):
${c(calls.text)}        return str(self.num) + "/" + str(self.den)

${RAT_DRIVER}`;
}
const ALL_CALLS = { init: true, plus: true, times: true, text: true };

function gcdN(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}
function ratText(n: number, d: number): string {
  if (d < 0) [n, d] = [-n, -d];
  const g = gcdN(n, d);
  return `${n / g}/${d / g}`;
}
type Sum = [number, number, "+" | "*", number, number];
type Tamper = [number, number, "plus" | "times" | "text"];
function rats(sums: Sum[], tampers: Tamper[], moves: string): TrailSpec {
  const out = sums.map(([a, b, op, c, d]) => {
    const r = op === "+" ? ratText(a * d + c * b, b * d) : ratText(a * c, b * d);
    return `${ratText(a, b)} ${op} ${ratText(c, d)} = ${r}`;
  });
  for (const [n, d, m] of tampers) out.push(`${m} ${n} ${d} caught`);
  return { moves, vars: { sums, tampers }, out };
}

// ---------------------------------------------------------------- Debug: the dock-fee spec

const DOCK = `# SPEC: dock_fee(length, nights, member) gives the fee in coins.
# S1. A night at the dock costs 10 coins.
# S2. Boats over 12 m pay double.
# S3. Members and boats under 6 m pay half.
# S4. Stays of a week get one night free.
# S5. The fee is never less than 10 coins.

def dock_fee(length, nights, member):
    paid = nights - 1 if nights >= 7 else nights   # S4
    fee = paid * 10                                # S1
    if length > 12:                                # S2
        fee = fee * 2
    if member and length < 6:                      # S3
        fee = fee // 2
    return max(fee, 10)                            # S5

# The harbour master's examples show what she MEANT:
print(dock_fee(8, 2, True))      # she expects 10
print(dock_fee(5, 3, False))     # she expects 15
print(dock_fee(10, 7, False))    # she expects 60
print(dock_fee(14, 14, False))   # she expects 240
print(dock_fee(4, 1, True))      # she expects 10
while not at_flag():
    forward()`;

// ---------------------------------------------------------------- Boss: IntervalSet

const IS_HEAD = `class IntervalSet:
    # Abstract value: a set of whole numbers, like {1, 3, 4, 5, 6, 9, 10}.
    # Rep: self.parts, a list of [lo, hi] pieces, like [[1, 1], [3, 6], [9, 10]].
    # Rep invariant: every piece has lo <= hi, the pieces are sorted, and each
    #   piece starts at least 2 after the one before ends (no overlap, no touching).

    def __init__(self):
        self.parts = []`;

const IS_TAIL = `    def size(self):
        return sum([hi - lo + 1 for lo, hi in self.parts])

    def show(self):
        if len(self.parts) == 0:
            return "empty"
        words = []
        for lo, hi in self.parts:
            if lo == hi:
                words.append(str(lo))
            else:
                words.append(str(lo) + "-" + str(hi))
        return " ".join(words)`;

const IS_DRIVER = `s = IntervalSet()
for op, lo, hi in ops:
    try:
        if op == "add":
            s.add(lo, hi)
        else:
            s.remove(lo, hi)
        print(op, lo, hi, "->", s.show())
    except ValueError as e:
        print(op, lo, hi, "-> ValueError", e)
for x in asks:
    print(x, s.contains(x))
for i in range(s.size()):
    forward()

s.parts.append(tamper)
try:
    s.check_rep()
    print("tamper", tamper, "missed")
except AssertionError:
    print("tamper", tamper, "caught")`;

const IS_CHECK_OK = `    def check_rep(self):
        for lo, hi in self.parts:
            assert lo <= hi
        for i in range(1, len(self.parts)):
            assert self.parts[i][0] > self.parts[i - 1][1] + 1`;
const IS_CONTAINS_OK = `    def contains(self, x):
        for lo, hi in self.parts:
            if lo <= x <= hi:
                return True
        return False`;
const IS_PRE = `        if lo > hi:
            raise ValueError("empty interval")
`;
const IS_ADD = (pre: string, apart: string) => `    def add(self, lo, hi):
${pre}        keep = []
        for a, b in self.parts:
            if ${apart}:
                keep.append([a, b])
            else:
                lo = min(lo, a)
                hi = max(hi, b)
        keep.append([lo, hi])
        self.parts = sorted(keep, key=lambda p: p[0])
        self.check_rep()`;
const IS_ADD_OK = IS_ADD(IS_PRE, "b < lo - 1 or a > hi + 1");
const IS_REMOVE_OK = `    def remove(self, lo, hi):
${IS_PRE}        keep = []
        for a, b in self.parts:
            if a < lo:
                keep.append([a, min(b, lo - 1)])
            if b > hi:
                keep.append([max(a, hi + 1), b])
        self.parts = keep
        self.check_rep()`;

const INTERVALS = (o: { check?: string; contains?: string; add?: string; remove?: string } = {}) =>
  `${IS_HEAD}\n\n${o.check ?? IS_CHECK_OK}\n\n${o.contains ?? IS_CONTAINS_OK}\n\n${o.add ?? IS_ADD_OK}\n\n${o.remove ?? IS_REMOVE_OK}\n\n${IS_TAIL}\n\n${IS_DRIVER}`;

/** TypeScript mirror of the IntervalSet spec: works out every printed line and Nano's walk length */
type Op = ["add" | "remove", number, number];
function intervals(ops: Op[], asks: number[], tamper: [number, number], dir: "N" | "E" | "S" | "W"): TrailSpec {
  let set = new Set<number>();
  const show = () => {
    const xs = [...set].sort((a, b) => a - b);
    if (!xs.length) return "empty";
    const words: string[] = [];
    let i = 0;
    while (i < xs.length) {
      let j = i;
      while (j + 1 < xs.length && xs[j + 1] === xs[j] + 1) j++;
      words.push(i === j ? `${xs[i]}` : `${xs[i]}-${xs[j]}`);
      i = j + 1;
    }
    return words.join(" ");
  };
  const out: string[] = [];
  for (const [op, lo, hi] of ops) {
    if (lo > hi) {
      out.push(`${op} ${lo} ${hi} -> ValueError empty interval`);
      continue;
    }
    if (op === "add") for (let x = lo; x <= hi; x++) set.add(x);
    else set = new Set([...set].filter((x) => x < lo || x > hi));
    out.push(`${op} ${lo} ${hi} -> ${show()}`);
  }
  for (const x of asks) out.push(`${x} ${set.has(x) ? "True" : "False"}`);
  out.push(`tamper [${tamper[0]}, ${tamper[1]}] caught`);
  return { moves: `${dir}${set.size}`, vars: { ops, asks, tamper }, out };
}

export const ISLAND_144: LevelDef[] = [
  {
    kind: "code",
    title: "Signed and Sealed",
    tag: "Tutorial",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["error", "dict", "param"],
    mission:
      "The Cove Bank's withdraw comes with a full contract: PRE says what must be true before the call, POST what is true after it, and every broken precondition raises ValueError. Copy the idea for transfer(balances, src, dst, amount). Refuse a missing account and a transfer to the same account, and let withdraw do the rest. Each accepted transfer sends Nano one berth along the quay.",
    learn:
      "A contract: the precondition is the caller's promise, the postcondition is the function's promise. Check every precondition BEFORE changing anything, and raise an error instead of guessing.",
    ...trails(
      bank(
        { ana: 50, ben: 20, cat: 0 },
        [
          ["ana", "ben", 30],
          ["ben", "cat", 60],
          ["ben", "ben", 5],
          ["ben", "dan", 10],
          ["ben", "cat", 50],
          ["ana", "cat", 0],
        ],
        "E2",
      ),
      bank(
        { mo: 100, lin: 5 },
        [
          ["lin", "mo", 5],
          ["mo", "lin", -20],
          ["mo", "ola", 40],
          ["mo", "lin", 100],
          ["kai", "mo", 1],
        ],
        "S2",
      ),
      bank(
        { pim: 30, tom: 30 },
        [
          ["pim", "pim", 30],
          ["pim", "tom", 31],
          ["pim", "tom", 30],
          ["tom", "pim", 60],
        ],
        "W2",
      ),
    ),
    palette: PY_PALETTE,
    par: 23,
    starter: BANK(
      `def transfer(balances, src, dst, amount):
    # PRE:  ...write it: which accounts must exist, may src be dst, what about amount?
    # POST: ...write it: what happens to both balances and to the total?
    # Check EVERY precondition before you change any balance.
    # Errors: ValueError("no such account"), ValueError("same account"),
    #         and withdraw already raises the amount errors for you.
    pass`,
    ),
    solution: BANK(TRANSFER_OK),
    mustFail: [
      // takes the money first, then notices the missing account: the money vanishes
      BANK(
        'def transfer(balances, src, dst, amount):\n    if src == dst:\n        raise ValueError("same account")\n    withdraw(balances, src, amount)\n    if dst not in balances:\n        raise ValueError("no such account")\n    balances[dst] += amount',
      ),
      // forgets src != dst: a transfer to yourself is "OK"
      BANK('def transfer(balances, src, dst, amount):\n    if dst not in balances:\n        raise ValueError("no such account")\n    withdraw(balances, src, amount)\n    balances[dst] += amount'),
      // its own checks, but no "enough money" check: balances go below zero
      BANK(
        'def transfer(balances, src, dst, amount):\n    if src not in balances or dst not in balances:\n        raise ValueError("no such account")\n    if src == dst:\n        raise ValueError("same account")\n    if amount <= 0:\n        raise ValueError("amount must be positive")\n    balances[src] -= amount\n    balances[dst] += amount',
      ),
      // assert for a caller's mistake: AssertionError is not the promised ValueError
      BANK('def transfer(balances, src, dst, amount):\n    assert dst in balances\n    assert src != dst\n    withdraw(balances, src, amount)\n    balances[dst] += amount'),
    ],
    hints: [
      "Read withdraw first: comments for PRE and POST, then one if ... raise ValueError(...) per precondition, and only then the change.",
      "transfer has two new preconditions: dst must be in balances, and src must not be dst. The other three (src exists, amount > 0, enough money) are exactly withdraw's.",
      "Raise ValueError(\"no such account\") if dst is not in balances and ValueError(\"same account\") if src == dst. Only then call withdraw(balances, src, amount) and add amount to balances[dst].",
    ],
    ai: {
      title: "The rocket that trusted old code",
      body:
        "In 1996 the first Ariane 5 rocket broke up about 40 seconds after launch. Guidance code reused from Ariane 4 turned a 64-bit number based on the rocket's sideways speed into a 16-bit whole number. Ariane 5 flew faster, the value no longer fitted, and the unchecked conversion failed. The old code's hidden precondition was simply no longer true.",
      question: "What would most likely have caught the Ariane 5 problem before launch?",
      options: [
        "Writing the precondition down and testing the reused code against Ariane 5's own flight data",
        "A faster flight computer",
        "Removing all error checks so nothing can fail",
      ],
      answer: 0,
      why: "The code was fine for Ariane 4. Written contracts make assumptions visible, so reusing code means checking that every precondition still holds in the new setting.",
    },
  },
  {
    kind: "testlab",
    title: "Common Cargo",
    tag: "Practice",
    theme: "harbor",
    mission:
      "Two ships compare cargo numbers, and six robots wrote intersect(a, b). Each robot has a different bug. Read the spec, split the inputs into partitions, and write tests with the right answers until every robot is caught.",
    learn:
      "Testing against a spec: list the partitions the spec talks about (nothing in common, repeats, unsorted input, 0, the first and last item) and make sure every partition is covered by at least one test. Tests from the spec find bugs the code's author never imagined.",
    heights: ["11111", "11111", "11111"],
    objects: ["E....", ".....", "..P.F"],
    mode: "kill",
    spec:
      "intersect(a, b) returns a new list of the numbers that are in both a and b. Each number appears once, the list is sorted from small to big, and it is [] (an empty list) when a and b have nothing in common. a and b may be in any order and may contain repeats.",
    signature: "intersect(a, b) -> list",
    domain: {
      text: "a and b: lists of up to 6 whole numbers from 0 to 9",
      args: [
        { type: "list", min: 0, max: 9, maxLen: 6 },
        { type: "list", min: 0, max: 9, maxLen: 6 },
      ],
    },
    reference: "def intersect(a, b):\n    out = []\n    for x in a:\n        if x in b and x not in out:\n            out.append(x)\n    return sorted(out)",
    mutants: [
      {
        code: "def intersect(a, b):\n    out = []\n    for x in a:\n        if x in b:\n            out.append(x)\n    return sorted(out)",
        hint: "One robot keeps repeats. Give a a number twice that b also has.",
      },
      {
        code: "def intersect(a, b):\n    out = []\n    for x in a:\n        if x in b and x not in out:\n            out.append(x)\n    return out",
        hint: "One robot forgets to sort. Use an a whose shared numbers come big first, like [5, 2].",
      },
      {
        code: "def intersect(a, b):\n    out = []\n    i = 0\n    j = 0\n    while i < len(a) and j < len(b):\n        if a[i] == b[j]:\n            if len(out) == 0 or out[-1] != a[i]:\n                out.append(a[i])\n            i += 1\n            j += 1\n        elif a[i] < b[j]:\n            i += 1\n        else:\n            j += 1\n    return out",
        hint: "One robot assumes both lists are already sorted. Give it unsorted lists.",
      },
      {
        code: "def intersect(a, b):\n    out = []\n    for i in range(len(a) - 1):\n        if a[i] in b and a[i] not in out:\n            out.append(a[i])\n    return sorted(out)",
        hint: "One robot never looks at the last number of a. Make the last number of a a shared one.",
      },
      {
        code: "def intersect(a, b):\n    seen = {}\n    for y in b:\n        seen[y] = y\n    out = []\n    for x in a:\n        if seen.get(x) and x not in out:\n            out.append(x)\n    return sorted(out)",
        hint: "One robot treats the number 0 as 'not there'. Share a 0.",
      },
      {
        code: "def intersect(a, b):\n    out = []\n    for x in a:\n        if x in b and x not in out:\n            out.append(x)\n    if len(out) == 0:\n        return None\n    return sorted(out)",
        hint: "One robot answers None instead of []. Test two lists with nothing in common.",
      },
    ],
    maxCases: 8,
    parCases: 2,
    starter: [{ args: ["[1, 2, 3]", "[2, 3, 4]"], want: "[2, 3]" }],
    solution: [
      { args: ["[3, 3, 0]", "[0, 3]"], want: "[0, 3]" },
      { args: ["[1]", "[2]"], want: "[]" },
    ],
    hints: [
      "Don't test random lists: read the spec sentence by sentence and ask 'which input makes this sentence matter?'",
      "Partitions from the spec: nothing in common (or an empty list), repeats in a, unsorted input, the number 0, and a shared number at the very end of a. Some tests can cover several at once.",
      "Two tests can do it all: a = [3, 3, 0] with b = [0, 3] gives [0, 3] (repeats, unsorted, 0 at the end), and a = [1] with b = [2] gives [].",
    ],
    ai: {
      title: "Tests from the requirements",
      body:
        "Plane software is approved under the standard DO-178C. Every requirement must be traced to tests, and the tests are written from the requirements, not from the code. For the most critical software (Level A, like flight controls) the tests must also cover every condition in every decision (MC/DC).",
      question: "Why are avionics tests written from the requirements and not from the code?",
      options: [
        "Tests made from the code only check that the code does what it does, not what it should do",
        "Requirements are shorter to read",
        "Code changes, so it cannot be tested",
      ],
      answer: 0,
      why: "If the code misunderstood the requirement, tests copied from the code share the same mistake. Tests from the spec are an independent second opinion.",
    },
  },
  {
    kind: "code",
    title: "One Fraction, One Form",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["class", "error", "logic"],
    mission:
      "The Cove's tide tables use a Rational class. Its rep invariant: den > 0 and the fraction is reduced. Write check_rep() with assert statements. Call self.check_rep() at the end of __init__ and at the start of EVERY other method. The tests then break a fraction from outside (like r.den = -2) and call a method: every break must be caught, and each catch moves Nano one step.",
    learn:
      "A representation invariant is what must be true of the fields for the object to make sense. check_rep() asserts it, and calling it in every method catches a broken object the moment it is used, not ten steps later.",
    ...trails(
      rats(
        [
          [1, 2, "+", 1, 3],
          [2, -4, "*", 3, 1],
          [1, 2, "+", 1, 2],
        ],
        [
          [2, 4, "plus"],
          [1, -2, "times"],
          [6, 3, "text"],
        ],
        "E3",
      ),
      rats(
        [
          [3, 4, "*", 2, 3],
          [1, -3, "+", 1, 3],
          [5, 10, "+", 0, 7],
        ],
        [
          [-3, -6, "text"],
          [4, 2, "plus"],
          [5, -1, "text"],
          [3, 9, "times"],
        ],
        "S4",
      ),
      rats(
        [
          [-2, -6, "*", 9, 3],
          [7, 1, "+", -1, 2],
        ],
        [
          [0, 5, "times"],
          [2, -2, "plus"],
          [8, 12, "text"],
        ],
        "W3",
      ),
    ),
    palette: PY_PALETTE,
    par: 49,
    starter: rational("    def check_rep(self):\n        # assert both parts of the rep invariant\n        pass", {}),
    solution: rational(CHECK_OK, ALL_CALLS),
    mustFail: [
      // "the constructor checks it, that's enough": a broken object slips through every method
      rational(CHECK_OK, { init: true }),
      // checks the sign but not that the fraction is reduced: 2/4 slips through
      rational("    def check_rep(self):\n        assert self.den > 0", ALL_CALLS),
      // only fears division by zero: -2 and 2/4 slip through
      rational("    def check_rep(self):\n        assert self.den != 0", ALL_CALLS),
      // forgets the observer: text() shows a broken fraction without a word
      rational(CHECK_OK, { init: true, plus: true, times: true }),
    ],
    hints: [
      "The invariant has two parts, so check_rep needs two assert lines. Then add the same call to every method.",
      "assert self.den > 0 checks the sign. The fraction is reduced when gcd(abs(self.num), self.den) == 1 (gcd is already written above the class).",
      "Write those two asserts in check_rep, then put self.check_rep() as the first line of plus, times and text, and as the last line of __init__.",
    ],
    ai: {
      title: "When the safety lock was removed",
      body:
        "The Therac-25 radiation machine (1985 to 1987) gave massive overdoses to at least six patients, and some died. Older models had hardware locks that refused unsafe states. The Therac-25 trusted its software alone, and a race in that software let the machine reach a state that should have been impossible.",
      question: "Which lesson from the Therac-25 matches check_rep()?",
      options: [
        "Check the safety invariant again while the system runs, even if you believe the code is right",
        "Remove checks to make the machine faster",
        "Test once in the factory and never again",
      ],
      answer: 0,
      why: "Invariants that protect people should be checked independently and often. A check that fails loudly is far better than a broken state that nobody notices.",
    },
  },
  {
    kind: "predict",
    title: "Two Ways to Read It",
    tag: "Debug",
    theme: "harbor",
    mission:
      "Bolt coded the harbour master's dock-fee spec, but three of her five examples come out wrong. Two spec sentences can be read in two ways, and Bolt picked the meaning she did NOT mean. Find the sentences, then tap the 2 code lines that follow the wrong reading.",
    learn:
      "An English spec can be ambiguous: 'members and boats under 6 m' and 'stays of a week' each have two meanings. Examples pin the meaning down, and the spec should then be rewritten so it can only be read one way.",
    view: "py2",
    program: DOCK,
    ask: "tap_lines",
    bugLines: [9, 13],
    fixes: ["paid = nights - nights // 7                    # S4", "if member or length < 6:                       # S3"],
    ...trails({ moves: "E4", out: ["10", "15", "60", "240", "10"] }),
    hints: [
      "Work out each example by hand with the code and compare it with what she expects. Which examples come out wrong?",
      "dock_fee(8, 2, True) and dock_fee(5, 3, False) should be half price: is half price for members AND small boats, or only for members' small boats? And 14 nights: one free night, or one per week?",
      "Line 13 needs  member or length < 6  (members pay half, and small boats pay half). Line 9 needs one free night for every full week: nights - nights // 7.",
    ],
    ai: {
      title: "Say exactly what you mean",
      body:
        "NASA lost the Mars Climate Orbiter in 1999. The interface spec said thruster data must be in newton-seconds, but one team's software gave pound-force seconds, nobody checked the numbers against the spec, and the probe flew too close to Mars. That is why safety-critical teams write specs with units, ranges and examples, so a sentence can only be read one way.",
      question: "Which rewrite of S3 'Members and boats under 6 m pay half' says what she meant, and can only be read one way?",
      options: [
        "Members and small boats pay half.",
        "A boat pays half if its owner is a member, or if it is shorter than 6 m, or both (half only once).",
        "Member boats under 6 m pay half.",
      ],
      answer: 1,
      why: "It names both cases, joins them with 'or', and says what happens when both are true. 'Member boats under 6 m' is clear too, but it is the reading she did NOT mean, and 'small boats' is vague. S4 gets the same treatment: 'one free night for every full 7 nights of a stay'.",
    },
  },
  {
    kind: "code",
    title: "The Berth Ledger",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["class", "error", "list"],
    mission:
      "Final boss! The harbour books berths as a set of numbers, stored as [lo, hi] pieces. Build IntervalSet to its spec: check_rep() asserts the rep invariant, contains(x), add(lo, hi) merges pieces that overlap or touch, and remove(lo, hi) can split a piece. add and remove raise ValueError(\"empty interval\") when lo > hi. Hidden spec tests check every answer, Nano walks one tile for each booked berth, and a last test breaks the rep on purpose: check_rep() must notice.",
    learn:
      "An abstract data type hides its rep behind a spec. Each method keeps the rep invariant true (here: sorted pieces with gaps, never touching), check_rep proves it after every change, and the tests only use the public methods and the spec.",
    ...trails(
      intervals(
        [
          ["add", 1, 3],
          ["add", 5, 6],
          ["add", 4, 4],
          ["add", 9, 10],
          ["remove", 2, 2],
          ["add", 7, 3],
        ],
        [1, 2, 4, 8, 10],
        [12, 11],
        "E",
      ),
      intervals(
        [
          ["add", 2, 8],
          ["remove", 4, 5],
          ["add", 5, 5],
          ["remove", 0, 2],
          ["add", 10, 12],
          ["remove", 11, 11],
          ["remove", 6, 1],
        ],
        [3, 4, 5, 11, 12],
        [13, 14],
        "S",
      ),
      intervals(
        [
          ["remove", 1, 5],
          ["add", 3, 3],
          ["add", 1, 1],
          ["add", 2, 2],
          ["add", 0, 9],
          ["remove", 0, 9],
          ["add", 4, 6],
        ],
        [0, 4, 6, 7],
        [5, 5],
        "W",
      ),
    ),
    palette: PY_PALETTE,
    par: 69,
    starter: `${IS_HEAD}

    def check_rep(self):
        # assert every part of the rep invariant
        pass

    def contains(self, x):
        # POST: True when x is in the set, else False
        return False

    def add(self, lo, hi):
        # PRE:  lo <= hi, or raise ValueError("empty interval")
        # POST: the set also holds every number from lo to hi.
        #       Merge pieces that overlap OR touch, keep them sorted, then check_rep().
        pass

    def remove(self, lo, hi):
        # PRE:  lo <= hi, or raise ValueError("empty interval")
        # POST: no number from lo to hi is in the set; other numbers stay.
        #       A piece may split in two. Then check_rep().
        pass

${IS_TAIL}

${IS_DRIVER}`,
    solution: INTERVALS(),
    mustFail: [
      // merges overlapping pieces but not touching ones: [1, 3] and [4, 4] stay apart
      INTERVALS({ add: IS_ADD(IS_PRE, "b < lo or a > hi") }),
      // remove throws away every piece it touches instead of trimming or splitting it
      INTERVALS({
        remove: `    def remove(self, lo, hi):\n${IS_PRE}        self.parts = [[a, b] for a, b in self.parts if b < lo or a > hi]\n        self.check_rep()`,
      }),
      // open ends: the first and last number of a piece are "not in the set"
      INTERVALS({ contains: IS_CONTAINS_OK.replace("lo <= x <= hi", "lo < x < hi") }),
      // no precondition check: add(7, 3) is quietly turned into a real piece
      INTERVALS({ add: IS_ADD("", "b < lo - 1 or a > hi + 1") }),
      // check_rep forgets lo <= hi
      INTERVALS({
        check: "    def check_rep(self):\n        for i in range(1, len(self.parts)):\n            assert self.parts[i][0] > self.parts[i - 1][1] + 1",
      }),
      // check_rep allows touching pieces
      INTERVALS({ check: IS_CHECK_OK.replace("[1] + 1", "[1]") }),
    ],
    hints: [
      "Start with check_rep and contains, then add, then remove, and run after each one. show() prints the pieces, so you can watch the rep change.",
      "check_rep: every piece has lo <= hi, and each piece starts more than 1 after the one before ends. add: every piece that overlaps or touches [lo, hi] is swallowed into one bigger piece. remove: a piece may keep a part on its left and a part on its right.",
      "add: keep the pieces with b < lo - 1 or a > hi + 1, stretch lo = min(lo, a) and hi = max(hi, b) over all the others, append [lo, hi] and sort by p[0]. remove: keep [a, min(b, lo - 1)] when a < lo and [max(a, hi + 1), b] when b > hi. Both raise ValueError(\"empty interval\") first when lo > hi.",
    ],
    ai: {
      title: "Proof before passengers",
      body:
        "Paris Metro Line 14 has run without drivers since 1998. Its safety software was written with the B method: the spec and invariants were stated in maths, and every step of the code was proved to keep them. Today AI assistants also write code, and some teams now ask AI to produce proofs that tools can check.",
      question: "Should AI-written code be allowed in software that controls trains, planes or medical devices?",
      options: [
        "Yes, if it passes the same spec, tests and proofs as human code",
        "Only for small parts, always reviewed by a qualified engineer",
        "No, never in safety-critical systems",
      ],
      answer: -1,
      why: "There is no single right answer. What matters most is that the software is held to an exact spec and checked against it, whoever or whatever wrote it.",
      whyEach: [
        "The checks judge the code, not the author, but the spec and tests must be good enough to catch subtle mistakes.",
        "Human review adds a second mind, though reviewers can also miss things in code they did not write.",
        "This avoids a new risk, but also gives up tools that might find bugs humans miss.",
      ],
    },
  },
];
