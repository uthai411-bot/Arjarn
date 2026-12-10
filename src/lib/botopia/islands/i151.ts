// Island 151 "Guildhall Isle" (Y2, island 14 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Team software practice: version control (diffs, merges, bisect), code review and continuous integration in Nano's Town
// Strands: DES, DBG, PRG, IMP. Theme: hall. Full brief: docs/botopia-islands.json ("151").
// Levels:
//   1. Tutorial (py2, faded-copy): The worked line-diff (LCS from Lattice Loft) is given; print +/- lines for 3 file pairs.
//   2. Practice (py2, write-program): Given base, ours and theirs, merge line lists; print the result or CONFLICT markers.
//   3. Twist (py2, write-program): test_ok(commit) is an expensive oracle; find the first bad commit among 150 by halving (linear scan is a mustFail).
//   4. Debug (NEW_KIND:predict, predict-output): Tap-lines mode: a feature pull request with 2 seeded issues (missing test, broken invariant). Tap both, then fix them in the Boss.
//   5. Boss (NEW_KIND:project, mini-project): Project kind: merge a 'night market' feature into Nano's Town, fix the reviewed issues, and keep the CI test suite green.
//
// Adaptations (the engine has no "project" kind, no diff viewer and no real git):
//   - Tutorial: the LCS table and the "same line" step of the walk are written out; the child fills in the
//     "-" / "+" cases and the two leftover loops. Each map gives three file pairs as [name, old, new].
//   - Practice: the three versions have the same number of lines (each side only edited lines in place), so
//     the merge works line by line with the classic rule: if only one side changed a line, take that side;
//     if both changed it differently, print git-style conflict markers.
//   - Twist: test_ok(i) is an oracle that costs ticks per call (one "CI run"), so a linear scan from either
//     end honestly runs out of time, while halving needs about 8 runs.
//   - Debug: a predict level (py2 view, tap_lines). A "missing test" has to be a line the child can tap, so
//     the pull request prints a TODO where the pay_rent test should be; the fix is the real test.
//   - Boss: a larger py2 level laid out as files with "# =====" banners. The merge conflict is shown as
//     comments (conflict markers would not parse) above a stub that the child replaces with the resolved
//     function. The CI line must read "4 of 4", so the missing test from the review must be added.
import type { LevelDef, PyData } from "../levels.ts";
import { grid, trails } from "./trail.ts";

// ---------------------------------------------------------------- 1. Tutorial: reading a diff

type FilePair = [string, string[], string[]];

/** the same LCS walk the Python solution does: "-" wins a tie, so deletions print before additions */
function diffLines(a: string[], b: string[]): string[] {
  const n = a.length,
    m = b.length;
  const L = Array.from({ length: n + 1 }, () => Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out: string[] = [];
  let i = 0,
    j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      i++;
      j++;
    } else if (L[i + 1][j] >= L[i][j + 1]) out.push(`- ${a[i++]}`);
    else out.push(`+ ${b[j++]}`);
  }
  while (i < n) out.push(`- ${a[i++]}`);
  while (j < m) out.push(`+ ${b[j++]}`);
  return out;
}
const diffMap = (moves: string, files: FilePair[]) => ({
  moves,
  vars: { files: files as unknown as PyData },
  out: files.flatMap(([name, a, b]) => [`diff ${name}`, ...diffLines(a, b)]),
});

const DIFF_TABLE = `def diff(a, b):
    n = len(a)
    m = len(b)
    # L[i][j] = length of the longest common subsequence of a[i:] and b[j:]  (Lattice Loft)
    L = [[0] * (m + 1) for k in range(n + 1)]
    for i in range(n - 1, -1, -1):
        for j in range(m - 1, -1, -1):
            if a[i] == b[j]:
                L[i][j] = L[i + 1][j + 1] + 1
            else:
                L[i][j] = max(L[i + 1][j], L[i][j + 1])
    # walk the table from the top-left corner
    i = 0
    j = 0
    while i < n and j < m:
        if a[i] == b[j]:
            i += 1
            j += 1
`;
const DIFF_WALK = (cmp: string, tails = true) =>
  `        elif L[i + 1][j] ${cmp} L[i][j + 1]:
            print("-", a[i])
            i += 1
        else:
            print("+", b[j])
            j += 1
` +
  (tails
    ? `    while i < n:
        print("-", a[i])
        i += 1
    while j < m:
        print("+", b[j])
        j += 1
`
    : "");
const DIFF_MAIN = `
for f in files:
    print("diff", f[0])
    diff(f[1], f[2])
while not at_flag():
    forward()`;
const DIFF_PROG = (cmp: string, tails = true) => DIFF_TABLE + DIFF_WALK(cmp, tails) + DIFF_MAIN;

// ---------------------------------------------------------------- 2. Practice: three-way merge

/** the classic line rule: one side changed it -> take that side; both changed it differently -> conflict */
function merge3(base: string[], ours: string[], theirs: string[]): string[] {
  const out: string[] = [];
  let k = 0;
  base.forEach((b, i) => {
    const o = ours[i],
      t = theirs[i];
    if (o === t || t === b) out.push(o);
    else if (o === b) out.push(t);
    else {
      out.push("<<<<<<< ours", o, "=======", t, ">>>>>>> theirs");
      k++;
    }
  });
  out.push(k ? `CONFLICTS: ${k}` : "merged cleanly");
  return out;
}
const mergeMap = (moves: string, base: string[], ours: string[], theirs: string[]) => ({
  moves,
  vars: { base, ours, theirs },
  out: merge3(base, ours, theirs),
});

const MERGE = (rule: string) => `conflicts = 0
for b, o, t in zip(base, ours, theirs):
${rule}
if conflicts == 0:
    print("merged cleanly")
else:
    print("CONFLICTS:", conflicts)
while not at_flag():
    forward()`;
const CONFLICT = `        print("<<<<<<< ours")
        print(o)
        print("=======")
        print(t)
        print(">>>>>>> theirs")
        conflicts += 1`;
const RULE_OK = `    if o == t or t == b:
        print(o)
    elif o == b:
        print(t)
    else:
${CONFLICT}`;

// ---------------------------------------------------------------- 3. Twist: bisect

const N_COMMITS = 150;
const VERB = ["add", "fix", "tidy", "speed up", "rename", "test", "move", "document"];
const THING = ["tram timetable", "bakery queue", "lantern prices", "park map", "bus stops", "library loans", "school bell", "fish market", "town clock", "bridge lights", "post office"];
/** 150 commit messages; `seed` makes each map's history different */
const history = (seed: number) => Array.from({ length: N_COMMITS }, (_, k) => `${VERB[(k * 3 + seed) % VERB.length]} ${THING[(k * 7 + seed * 5) % THING.length]}`);
const TEST_COST = 400;
const BISECT = [
  { seed: 1, bad: 137, moves: "E4" },
  { seed: 4, bad: 61, moves: "S3" },
  { seed: 6, bad: 98, moves: "N5" },
];
function bisectMaps() {
  const [main, ...tests] = BISECT.map((b) => {
    const h = history(b.seed);
    const m = trails({ moves: b.moves, vars: { history: h }, out: [`first bad commit: ${b.bad} ${h[b.bad]}`] });
    return { ...m, tests: undefined, oracle: { name: "test_ok", data: h.map((_, i) => i < b.bad) as PyData[], cost: TEST_COST } };
  });
  return { ...main, tests };
}
const BISECT_END = 'print("first bad commit:", hi, history[hi])\nwhile not at_flag():\n    forward()';
const HALVING = (keep: string) =>
  `lo = 0\nhi = len(history) - 1\nwhile hi - lo > 1:\n    mid = (lo + hi) // 2\n    if test_ok(mid):\n        lo = ${keep}\n    else:\n        hi = mid\n${BISECT_END}`;
const LINEAR = 'hi = 0\nwhile test_ok(hi):\n    hi += 1\n' + BISECT_END;

// ---------------------------------------------------------------- 4 + 5. The night-market pull request

type Event = [string, string, ...(string | number)[]];
/** one night: sell events carry an item in the Boss, not in the Debug pull request */
function night(stalls: string[], events: Event[], price: (item: string) => number) {
  const coins: Record<string, number> = Object.fromEntries(stalls.map((s) => [s, 0]));
  const sold: Record<string, number> = Object.fromEntries(stalls.map((s) => [s, 0]));
  const out: string[] = [];
  for (const e of events) {
    if (e[0] === "sell") {
      const n = Number(e[e.length - 1]);
      coins[e[1]] += price(String(e[2])) * n;
      sold[e[1]] += n;
    } else if (coins[e[1]] >= Number(e[2])) coins[e[1]] -= Number(e[2]);
    else out.push(`${e[1]} cannot pay rent`);
  }
  return { coins, sold, out };
}

const PR = `# Pull request #108 "Night market" by Arun. Please review before it merges!
# Town rule (invariant): a stall never has fewer than 0 coins.
# CI rule: every new function needs a real test.
coins = {}
sold = {}
def open_stall(name):
    coins[name] = 0
    sold[name] = 0
def sell(name, n):
    coins[name] += 3 * n
    sold[name] += n
def pay_rent(name, rent):
    if coins[name] >= 0:
        coins[name] -= rent
        return True
    return False

# ----- tests in this pull request -----
def check(name, ok):
    print(name, "PASS" if ok else "FAIL")
open_stall("Test")
check("open_stall", coins["Test"] == 0)
sell("Test", 2)
check("sell", coins["Test"] == 6 and sold["Test"] == 2)
print("pay_rent TODO: no test yet")

# ----- one night at the market -----
for name in stalls:
    open_stall(name)
for e in night:
    if e[0] == "sell":
        sell(e[1], e[2])
    elif not pay_rent(e[1], e[2]):
        print(e[1], "cannot pay rent")
print("invariant:", "ok" if min(coins.values()) >= 0 else "BROKEN")
while not at_flag():
    forward()`;
const PR_STALLS = ["Mali", "Ton", "Lek"];
const PR_NIGHT: Event[] = [
  ["sell", "Mali", 4],
  ["rent", "Ton", 5],
  ["sell", "Ton", 3],
  ["sell", "Lek", 2],
  ["rent", "Mali", 10],
  ["rent", "Lek", 8],
];
const prNight = night(PR_STALLS, PR_NIGHT, () => 3);
const prMinOk = Object.values(prNight.coins).every((c) => c >= 0);

// the Boss: Ton changed sell() on main (prices from the price list) while Arun's branch counted sales
const BOSS_HEAD = `# ===== town.py  (main branch) =====
coins = {}
sold = {}
def open_stall(name):
    coins[name] = 0
    sold[name] = 0

# ===== the merge of pull request #108 "Night market" =====
# git stopped here, because both branches changed sell():
# <<<<<<< main  (Ton: prices now come from the price list)
# def sell(name, item, n):
#     coins[name] += prices[item] * n
# =======
# def sell(name, n):
#     coins[name] += 3 * n
#     sold[name] += n
# >>>>>>> night-market  (Arun: count what each stall sold)
`;
const SELL_OK = "def sell(name, item, n):\n    coins[name] += prices[item] * n\n    sold[name] += n\n";
const PAY_RENT = (cond: string) => `
# review note 1: pay_rent breaks the town rule (a stall must never go below 0 coins)
def pay_rent(name, rent):
    if ${cond}:
        coins[name] -= rent
        return True
    return False
`;
const TESTS_HEAD = `
# ===== tests.py  (CI: every test must pass) =====
results = []
def check(name, ok):
    results.append(ok)
    if not ok:
        print("FAIL", name)
open_stall("Test")
check("open_stall", coins["Test"] == 0 and sold["Test"] == 0)
sell("Test", "lantern", 2)
check("sell uses the price list", coins["Test"] == 2 * prices["lantern"])
check("sell counts what was sold", sold["Test"] == 2)
`;
const RENT_TEST = 'check("pay_rent never goes below 0", not pay_rent("Test", 99) and pay_rent("Test", coins["Test"]))\n';
const BOSS_MAIN = `print("CI:", results.count(True), "of", len(results), "tests passed")

# ===== main.py  (one night at the market) =====
for name in stalls:
    open_stall(name)
for e in night:
    if e[0] == "sell":
        sell(e[1], e[2], e[3])
    elif not pay_rent(e[1], e[2]):
        print(e[1], "cannot pay rent")
for name in stalls:
    print(name, coins[name], "coins", sold[name], "sold")
print("invariant:", "ok" if min(coins.values()) >= 0 else "BROKEN")
best = max(stalls, key=lambda s: sold[s])
for i in range(stalls.index(best) + 1):
    forward()
left()
forward()`;
const BOSS_PROG = (sell: string, cond: string, test = true) =>
  BOSS_HEAD + sell + PAY_RENT(cond) + TESTS_HEAD + (test ? RENT_TEST : "# review note 2: pay_rent has no test yet\n") + BOSS_MAIN;

/** stalls stand east of Nano in order; the flag is north of the stall that sold the most */
function bossMap(stalls: string[], prices: Record<string, number>, events: Event[]) {
  const r = night(stalls, events, (item) => prices[item]);
  const best = stalls.reduce((b, s) => (r.sold[s] > r.sold[b] ? s : b), stalls[0]);
  if (stalls.some((s) => s !== best && r.sold[s] === r.sold[best])) throw new Error("boss map: two stalls tie for most sold");
  if (Object.values(r.coins).some((c) => c < 0)) throw new Error("boss map: the fixed code broke the invariant");
  const w = stalls.indexOf(best) + 1;
  return grid(["#".repeat(w) + "F", "S" + ".".repeat(stalls.length)], "E", {
    vars: { stalls, prices, night: events as unknown as PyData },
    out: [
      "CI: 4 of 4 tests passed",
      ...r.out,
      ...stalls.map((s) => `${s} ${r.coins[s]} coins ${r.sold[s]} sold`),
      "invariant: ok",
    ],
  });
}

// ---------------------------------------------------------------- the levels

export const ISLAND_151: LevelDef[] = [
  // ---------------------------------------------------------------- 1. Tutorial
  {
    kind: "code",
    title: "Read the Diff",
    tag: "Tutorial",
    theme: "hall",
    python: true,
    py2: true,
    py2Tags: ["list", "algo", "string"],
    mission:
      "Welcome to Guildhall Isle, where the coders of Nano's Town work as one team! Before anyone accepts a change, they read its diff: the lines that were removed (-) and added (+). The longest-common-subsequence table from Lattice Loft is already built for you, and so is the step for a line that stayed the same. Finish the walk so diff(old, new) prints a '-' line for every removed line and a '+' line for every added one, for each of the three files.",
    learn:
      "A diff keeps the longest common subsequence of the two files and reports everything else: lines only in the old file are '-', lines only in the new file are '+'. On a tie, print the '-' first, like git.",
    ...trails(
      diffMap("E5", [
        ["tram.py", ["stops = 4", "speed = 2", "print(stops)"], ["stops = 5", "speed = 2", "print(stops)"]],
        ["bakery.py", ["bread = 10", "cakes = 3", "open = True"], ["bread = 10", "buns = 6", "cakes = 3", "open = True"]],
        ["park.py", ["trees = 8", "swings = 2", "pond = 1", "benches = 5"], ["trees = 9", "pond = 1", "benches = 5", "lamps = 4"]],
      ]),
      diffMap("S4", [
        ["library.py", ["books = 300", "loans = 12", "late = 2"], ["books = 300", "loans = 12"]],
        ["clock.py", ["hour = 9", "chime = 1"], ["alarm = 7", "hour = 9", "chime = 2", "snooze = 5"]],
        ["bus.py", ["route = 3", "stops = 6", "fare = 2", "night = False"], ["route = 3", "fare = 2", "stops = 6", "night = True"]],
      ]),
      diffMap("N6", [
        ["market.py", ["fish = 5", "rice = 9"], ["fish = 5", "rice = 9", "tea = 4"]],
        ["school.py", ["bell = 8", "lunch = 12", "home = 15", "clubs = 2"], ["bell = 8", "home = 15", "clubs = 3"]],
        ["bridge.py", ["lights = 20", "open = True"], ["lights = 24", "open = False"]],
      ]),
    ),
    palette: ["F", "while", "ifelse", "fn"],
    par: 33,
    starter:
      DIFF_TABLE +
      `        # elif removing a[i] keeps just as much in common (L[i + 1][j] >= L[i][j + 1]):
        #     print "-" and a[i], then move i on
        # else:
        #     print "+" and b[j], then move j on
        else:
            break
    # when one file runs out, print what is left: "-" for the rest of a, "+" for the rest of b
` +
      DIFF_MAIN,
    solution: DIFF_PROG(">="),
    mustFail: [
      // compare line 1 with line 1, line 2 with line 2...: one inserted line makes every later line look changed
      'def diff(a, b):\n    for i in range(max(len(a), len(b))):\n        if i >= len(b):\n            print("-", a[i])\n        elif i >= len(a):\n            print("+", b[i])\n        elif a[i] != b[i]:\n            print("-", a[i])\n            print("+", b[i])\n' +
        DIFF_MAIN,
      // forgets the leftover lines when one file runs out
      DIFF_PROG(">=", false),
      // a tie goes to "+": a changed line prints its new version before its old one
      DIFF_PROG(">"),
    ],
    hints: [
      "The table tells you what to keep. When a[i] and b[j] differ, ask: if I drop a[i], do I keep as much in common as if I drop b[j]?",
      'If L[i + 1][j] >= L[i][j + 1], a[i] was removed: print("-", a[i]) and i += 1. Otherwise b[j] was added: print("+", b[j]) and j += 1.',
      'After the loop, while i < n: print("-", a[i]) and i += 1. Then while j < m: print("+", b[j]) and j += 1. Delete the else: break.',
    ],
    ai: {
      title: "Built in the open",
      body:
        "Git was written by Linus Torvalds in 2005 to manage the Linux kernel, which thousands of volunteers and companies build together. Many AI tools, such as the PyTorch and scikit-learn libraries, are open source too: anyone may read the code, and changes arrive as diffs that the community reviews.",
      question: "What does it mean that a project is open source?",
      options: [
        "Its licence lets anyone use, study, change and share the code",
        "Anyone can push changes straight into it without review",
        "It is free, so nobody is allowed to sell products built with it",
      ],
      answer: 0,
      why: "Open source is about the licence's freedoms. Projects still decide which changes they accept, and companies may build and sell products with open-source code if they follow the licence.",
    },
  },

  // ---------------------------------------------------------------- 2. Practice
  {
    kind: "code",
    title: "Three-Way Merge",
    tag: "Practice",
    theme: "hall",
    python: true,
    py2: true,
    py2Tags: ["list", "logic", "string"],
    mission:
      "Two teams changed the same config file at once. You have base (the version they both started from), ours and theirs, each with the same number of lines. Merge them line by line: if only one side changed a line, keep that change; if both made the same change, keep it once; if both changed it differently, print a conflict block: <<<<<<< ours, our line, =======, their line, >>>>>>> theirs. Finish with merged cleanly, or CONFLICTS: and how many.",
    learn:
      "A three-way merge applies both sides' diffs to their common base. A line that only one side changed is safe to take; only a line that both sides changed in different ways is a real conflict for a human to decide.",
    ...trails(
      mergeMap(
        "E4",
        ["name = Tram", "stops = 4", "speed = 2", "colour = red", "night = False", "fare = 2"],
        ["name = Tram", "stops = 5", "speed = 2", "colour = blue", "night = False", "fare = 2"],
        ["name = Tram", "stops = 4", "speed = 3", "colour = green", "night = False", "fare = 2"],
      ),
      mergeMap(
        "S5",
        ["shop = Bakery", "opens = 7", "closes = 18", "bread = 10", "buns = 4"],
        ["shop = Bakery", "opens = 6", "closes = 18", "bread = 12", "buns = 4"],
        ["shop = Bakery", "opens = 6", "closes = 19", "bread = 10", "buns = 4"],
      ),
      mergeMap(
        "W3",
        ["park = North", "gates = 2", "lamps = 10", "rule = no bikes", "bins = 6", "pond = yes", "dogs = on lead"],
        ["park = North", "gates = 3", "lamps = 12", "rule = bikes on paths", "bins = 6", "pond = yes", "dogs = on lead"],
        ["park = North", "gates = 3", "lamps = 14", "rule = no bikes at night", "bins = 8", "pond = yes", "dogs = welcome"],
      ),
    ),
    palette: ["F", "while", "ifelse"],
    par: 19,
    starter:
      "conflicts = 0\nfor b, o, t in zip(base, ours, theirs):\n    # b is the base line, o is ours, t is theirs\n    print(o)\n# print merged cleanly, or CONFLICTS: and the count\nwhile not at_flag():\n    forward()",
    solution: MERGE(RULE_OK),
    mustFail: [
      // no base: any difference between the two sides looks like a conflict
      MERGE(`    if o == t:\n        print(o)\n    else:\n${CONFLICT}`),
      // "ours wins": a line both sides changed is silently overwritten, and their work is lost
      MERGE("    if o != b:\n        print(o)\n    else:\n        print(t)"),
      // keeps the side that did NOT change: both teams' edits are thrown away
      MERGE(`    if o == t or o == b:\n        print(o)\n    elif t == b:\n        print(t)\n    else:\n${CONFLICT}`),
    ],
    hints: [
      "For each line, compare ours and theirs with the BASE, not just with each other. Which side actually changed the line?",
      "If o == t, or theirs is still the base, print o. If ours is still the base, print t. Only when both differ from b and from each other is it a conflict.",
      'In the conflict case print "<<<<<<< ours", o, "=======", t and ">>>>>>> theirs" on five lines and add 1 to conflicts. After the loop, check conflicts == 0.',
    ],
    ai: {
      title: "A code of conduct",
      body:
        "Big open-source projects have many people who disagree about code, just like a merge conflict. Many projects adopt a code of conduct, such as the Contributor Covenant (first written in 2014), which says how members should treat each other and how to report problems to the maintainers.",
      question: "Why do open-source projects publish a code of conduct?",
      options: [
        "So that newcomers know what behaviour is expected and how problems will be handled",
        "So that nobody is allowed to disagree about code",
        "Because the law requires every website to have one",
      ],
      answer: 0,
      why: "Disagreeing about code is normal and useful. A code of conduct keeps the disagreement respectful and makes it safe for new people, from any background, to join in.",
    },
  },

  // ---------------------------------------------------------------- 3. Twist
  {
    kind: "code",
    title: "Bisect the Bug",
    tag: "Twist",
    theme: "hall",
    python: true,
    py2: true,
    py2Tags: ["algo", "logic"],
    mission:
      "The town's tests passed at commit 0 but fail at the newest commit, 149. Somewhere in history is the first bad commit. test_ok(i) checks out commit i and runs the whole test suite, which takes a long time. The starter checks every commit from the beginning and runs out of time. Halve the range instead, like the guessing game in Guess Grotto, and print the first bad commit and its message from history.",
    learn:
      "Bisect: keep a known-good commit lo and a known-bad commit hi and test the middle. Each test halves the range, so 150 commits need only about 8 test runs instead of up to 150. The answer is hi when the two meet.",
    ...bisectMaps(),
    palette: ["F", "while", "ifelse"],
    par: 11,
    starter: LINEAR,
    solution: HALVING("mid"),
    mustFail: [
      // walk forwards one commit at a time: too many slow test runs
      LINEAR,
      // walk backwards from the newest commit: quick when the bug is new, too slow when it is old
      "hi = len(history) - 1\nwhile not test_ok(hi - 1):\n    hi -= 1\n" + BISECT_END,
      // moves lo past mid: the range can skip over the first bad commit
      HALVING("mid + 1"),
    ],
    hints: [
      "You know commit 0 is good and commit 149 is bad. Which commit would you test first so that, either way, half of the history is ruled out?",
      "Keep lo = 0 (good) and hi = len(history) - 1 (bad). While hi - lo > 1, test mid = (lo + hi) // 2: if it passes, the bug came later, so lo = mid; if not, hi = mid.",
      'When the loop stops, lo is the last good commit and hi is the first bad one: print("first bad commit:", hi, history[hi]).',
    ],
    ai: {
      title: "Open weights or open source?",
      body:
        "Some AI labs let anyone download a model's weights. In 2024 the Open Source Initiative published a definition of open-source AI: besides the weights, it asks for the code used to train and run the model and enough detail about the training data for someone else to study and rebuild it.",
      question: "A lab shares its model's weights but not its training code or any detail about its data. What does that make hard?",
      options: [
        "Running the model on your own computer",
        "Studying how the model was built and finding where a problem came from",
        "Reading the lab's website",
      ],
      answer: 1,
      why: "With only the weights you can run and fine-tune the model, but, like a bug without its commit history, you cannot trace a problem back to the data or code that caused it.",
    },
  },

  // ---------------------------------------------------------------- 4. Debug
  {
    kind: "predict",
    title: "Review the Night Market",
    tag: "Debug",
    theme: "hall",
    mission:
      "Arun sent pull request #108: a night market for Nano's Town. You are the reviewer. Read it against the two rules at the top. One line breaks the town's invariant, and one line shows a missing test. Tap both lines, then you will fix them for real in the Boss.",
    learn:
      "Review a pull request against the project's rules: check each condition at its edge (can a stall pay rent it cannot afford?) and check that every new function comes with a test that would catch its bugs.",
    question: "Tap the 2 lines a reviewer must ask Arun to change.",
    view: "py2",
    program: PR,
    ask: "tap_lines",
    bugLines: [13, 25],
    fixes: ["if coins[name] >= rent:", 'check("pay_rent", not pay_rent("Test", 10) and coins["Test"] == 6)'],
    ...trails({
      moves: "W5",
      vars: { stalls: PR_STALLS, night: PR_NIGHT as unknown as PyData },
      out: ["open_stall PASS", "sell PASS", "pay_rent PASS", ...prNight.out, `invariant: ${prMinOk ? "ok" : "BROKEN"}`],
    }),
    hints: [
      "Read pay_rent with a stall that has 0 coins and a rent of 5. Does the town rule still hold afterwards?",
      "The condition should ask whether the stall has enough coins for the rent, not whether it has any coins at all. And look at the test section: which new function is never tested?",
      "Line 13 should be  if coins[name] >= rent:  and line 25, the TODO, should be a real check of pay_rent.",
    ],
    ai: {
      title: "Review the code, not the person",
      body:
        "Codes of conduct also cover code review. Good reviewers are specific and kind: they point to the exact line, explain the problem and suggest a fix. Harsh comments drive volunteers away: studies of open-source projects find that newcomers who get a rude first review are less likely to come back.",
      question: "Which review comment fits a project's code of conduct?",
      options: [
        "This is wrong. Who taught you to code?",
        "Line 13: a stall with 0 coins can still pay rent and go below 0. Could we check coins >= rent and add a test for it?",
        "Looks good to me! (without reading it)",
      ],
      answer: 1,
      why: "It names the line, explains the bug with an example and suggests a fix, without attacking anyone. Approving without reading is not kind either: it lets the bug reach the town.",
    },
  },

  // ---------------------------------------------------------------- 5. Boss
  {
    kind: "code",
    title: "Merge the Night Market",
    tag: "Boss",
    theme: "hall",
    python: true,
    py2: true,
    py2Tags: ["dict", "module", "lambda"],
    mission:
      "Time to merge pull request #108! While Arun worked, Ton changed sell() on main to use the price list, so git stopped with a conflict. Resolve it so sell() keeps BOTH changes. Then fix the two review notes: pay_rent must never take a stall below 0 coins, and it needs a real test. The CI line must say 4 of 4 tests passed; then the night runs and Nano walks to the stall that sold the most, turns left and steps onto the flag.",
    learn:
      "Integrating a feature: resolve the conflict by keeping what both sides meant, fix what review found, and add the test, so CI stays green and the town's invariant holds after the merge.",
    ...bossMap(["Mali", "Ton", "Lek", "Ploy"], { lantern: 4, tea: 2, kite: 5 }, [
      ["sell", "Mali", "lantern", 3],
      ["rent", "Ton", 6],
      ["sell", "Ton", "tea", 5],
      ["sell", "Lek", "kite", 2],
      ["rent", "Lek", 10],
      ["sell", "Ploy", "tea", 4],
      ["rent", "Mali", 15],
      ["sell", "Ton", "lantern", 1],
    ]),
    tests: [
      bossMap(["Nok", "Arun", "Fah"], { lantern: 6, rice: 3 }, [
        ["sell", "Nok", "rice", 2],
        ["rent", "Arun", 3],
        ["sell", "Arun", "lantern", 3],
        ["rent", "Nok", 6],
        ["sell", "Fah", "rice", 1],
        ["rent", "Fah", 4],
      ]),
      bossMap(["Dao", "Kit", "Bee", "Jo", "Pim"], { lantern: 2, kite: 7, tea: 3 }, [
        ["sell", "Kit", "kite", 1],
        ["sell", "Jo", "tea", 2],
        ["rent", "Dao", 1],
        ["sell", "Bee", "lantern", 3],
        ["rent", "Kit", 7],
        ["sell", "Jo", "lantern", 2],
        ["rent", "Bee", 9],
      ]),
    ],
    palette: ["F", "L", "while", "ifelse", "fn"],
    par: 40,
    starter: BOSS_PROG(
      "def sell(name, item, n):\n    pass  # resolve the conflict here: keep what BOTH branches wanted\n",
      "coins[name] >= 0",
      false,
    ),
    solution: BOSS_PROG(SELL_OK, "coins[name] >= rent"),
    mustFail: [
      // merged without the reviewed test: CI only runs 3 tests
      BOSS_PROG(SELL_OK, "coins[name] >= rent", false),
      // added the test but never fixed the invariant: the test fails and a stall goes below 0
      BOSS_PROG(SELL_OK, "coins[name] >= 0"),
      // took main's side of the conflict: nothing counts what was sold
      BOSS_PROG("def sell(name, item, n):\n    coins[name] += prices[item] * n\n", "coins[name] >= rent"),
      // took Arun's side of the conflict: every item costs 3 coins again
      BOSS_PROG("def sell(name, item, n):\n    coins[name] += 3 * n\n    sold[name] += n\n", "coins[name] >= rent"),
      // over-fixed the edge: a stall with exactly the rent can no longer pay it
      BOSS_PROG(SELL_OK, "coins[name] > rent"),
    ],
    hints: [
      "Run it first and read the CI line and any FAIL lines. Then read the conflict: what did Ton want, and what did Arun want?",
      "The resolved sell(name, item, n) uses prices[item] * n for the coins (Ton) AND adds n to sold[name] (Arun). In pay_rent, a stall may pay only if coins[name] >= rent.",
      'Replace the review note 2 line with a test such as  check("pay_rent never goes below 0", not pay_rent("Test", 99) and pay_rent("Test", coins["Test"]))  so CI runs 4 tests.',
    ],
    ai: {
      title: "AI-written contributions",
      body:
        "Open-source maintainers are often unpaid volunteers. In 2024 and 2025 the lead of curl, a tool used on billions of devices, said the project was flooded with AI-written bug reports that looked convincing but were wrong, and each one took a volunteer's time to check. Projects now debate rules for AI-assisted contributions.",
      question: "What rule should an open-source project have for code or reports written with AI help?",
      options: [
        "Ban all AI-assisted contributions",
        "Allow them, but the contributor must say so and must have tested and understood the change",
        "Allow anything: more contributions are always better",
      ],
      answer: -1,
      why: "There is no single right rule. Each community decides, in its code of conduct and contribution guide, how to protect its volunteers' time while welcoming useful help.",
      whyEach: [
        "Simple to state, but hard to check, and it turns away people who use AI tools carefully.",
        "A common middle way: the human stays responsible, like a reviewer who must read the diff before approving it.",
        "Volume is not value: every contribution costs a maintainer time to review, and wrong ones can hide real problems.",
      ],
    },
  },
];
