// Island 130 "Counting Coves" (Y1, island 6 of 13: University Year 1: Foundations of Computer Science).
// Topic: Counting: product and sum rules, permutations, combinations, pigeonhole and inclusion-exclusion
// Strands: MTH, ALG. Theme: harbor. Full brief: docs/botopia-islands.json ("130").
//   1. Tutorial (NEW_KIND:predict, predict-output): Count mode: 3 boats, 4 routes, 2 times of day. Predict the number of trips, then a loop lists them all.
//   2. Practice (py2, write-program): Write choose(n, k) with Pascal's rule and memo; print rows 0-10 of Pascal's triangle and check against a brute-force subset count for small n.
//   3. Twist (py2, write-program): Given 13 birthdays-by-month lists, print the first repeated month and explain on the AI card why 13 people always share one.
//   4. Debug (py2, fix-bug): An 'all pairs' counter counts (a, b) and (b, a) and pairs a with itself. Fix it to n*(n-1)//2 and check by brute force.
//   5. Boss (py2, mini-project): For 4 password rules, compute the number of possible passwords (inclusion-exclusion for 'at least one digit') and how many guesses per second would need how many years (integers).
//
// Notes:
// - Tutorial: "count mode" is a predict level with ask "count" (metric "moves"): Nano sails one tile per
//   trip while the triple loop lists every trip, so the number of tiles IS the product 3 * 4 * 2.
// - Practice: every map has its own top row and its own small n for the brute-force check, so a
//   typed-in triangle can't pass. Nano climbs one tile per printed row. Plain recursion without the
//   memo runs out of time on Nano's work budget (that is the lesson of the memo).
// - Twist: Nano walks one tile per person and the flag stands where the first repeat happens, so the
//   loop has to stop (break) at exactly the right person. Map 3 is the pigeonhole worst case: 12
//   different months, and the 13th person must repeat one.
// - Debug: Nano sails one tile per pair, so the buggy counter (n * n pairs) sails past the flag into the sea.
// - Boss: each rule is [name, alphabet size, shortest length, longest length, needs a digit]. Lengths
//   add up (sum rule), each length is size ** length (product rule), and "at least one digit" is all
//   passwords minus the ones with no digit (inclusion-exclusion with one set: the complement). Nano
//   moves one tile for every rule that is strong enough (at least `need` years to try every password at
//   `speed` guesses per second). The boss uses py2Mode "uni" because the counts are huge numbers.
import type { LevelDef } from "../levels.ts";
import { grid, trail, trails } from "./trail.ts";

// ---------------------------------------------------------------- programs

// Tutorial
const TRIPS =
  'boats = ["Gull", "Puffin", "Tern"]\nroutes = ["reef", "lighthouse", "island", "bay"]\ntimes = ["dawn", "dusk"]\nfor boat in boats:\n    for route in routes:\n        for time in times:\n            print(boat, route, time)\n            forward()';

// Practice
const PASCAL_ROWS =
  'for n in range(top + 1):\n    row = [str(choose(n, k)) for k in range(n + 1)]\n    print(" ".join(row))\n    forward()';
const BRUTE =
  'brute = [0] * (small + 1)\nfor mask in range(2 ** small):\n    ones = 0\n    m = mask\n    while m > 0:\n        ones += m % 2\n        m //= 2\n    brute[ones] += 1\nprint("check", small, brute == [choose(small, k) for k in range(small + 1)])';
const CHOOSE_MEMO =
  "memo = {}\ndef choose(n, k):\n    if k == 0 or k == n:\n        return 1\n    if (n, k) not in memo:\n        memo[(n, k)] = choose(n - 1, k - 1) + choose(n - 1, k)\n    return memo[(n, k)]";
const CHOOSE_PLAIN = "def choose(n, k):\n    if k == 0 or k == n:\n        return 1\n    return choose(n - 1, k - 1) + choose(n - 1, k)";
const CHOOSE_ORDERED = "def choose(n, k):\n    result = 1\n    for i in range(k):\n        result *= n - i\n    return result";
const PRACTICE = (choose: string) => `${choose}\n\n${PASCAL_ROWS}\n\n${BRUTE}`;

// Twist
const FIRST_REPEAT = (test: string, remember: boolean) =>
  `seen = set()\nfor i, month in enumerate(months):\n    forward()\n    if ${test}:\n        print("person", i + 1, "repeats", month)\n        break${remember ? "\n    seen.add(month)" : ""}`;

// Debug
const PAIRS = (inner: string, formula: string, extra = "") =>
  `n = len(boats)\npairs = 0\nfor i in range(n):\n    for j in ${inner}:\n${extra}        print(boats[i], boats[j])\n        pairs += 1\n        forward()\nprint("brute", pairs, "formula", ${formula})`;

// Boss
const PASSWORDS = (term: string, lengths: string, div: string) =>
  `YEAR = 365 * 24 * 60 * 60\nfor name, size, lo, hi, digit in rules:\n    count = 0\n    for length in ${lengths}:\n        count += size ** length\n        if digit:\n            count -= ${term}\n    years = count ${div} (speed * YEAR)\n    print(name, count, years)\n    if years >= need:\n        forward()`;
const PW_OK = PASSWORDS("(size - 10) ** length", "range(lo, hi + 1)", "//");

// ---------------------------------------------------------------- data

const M = (s: string) => s.split(" ");

/** Practice: Pascal's rows 0..top, then the brute-force check line for row `small` */
function pascalOut(top: number, small: number): string[] {
  const rows: number[][] = [];
  for (let n = 0; n <= Math.max(top, small); n++) rows.push(Array.from({ length: n + 1 }, (_, k) => (k === 0 || k === n ? 1 : rows[n - 1][k - 1] + rows[n - 1][k])));
  return [...rows.slice(0, top + 1).map((r) => r.join(" ")), `check ${small} True`];
}

/** Debug: every unordered pair once, then the brute-force count and the formula */
function pairsOut(boats: string[]): string[] {
  const out: string[] = [];
  boats.forEach((a, i) => boats.slice(i + 1).forEach((b) => out.push(`${a} ${b}`)));
  const n = boats.length;
  return [...out, `brute ${out.length} formula ${(n * (n - 1)) / 2}`];
}

type Rule = [string, number, number, number, boolean];
const YEAR = BigInt(365 * 24 * 60 * 60); // no bigint literals: tsconfig targets ES2017
const ZERO = BigInt(0);
/** Boss: one line per rule (name, count, whole years) and how many rules last at least `need` years */
function vault(speed: number, need: number, rules: Rule[]) {
  let strong = 0;
  const out = rules.map(([name, size, lo, hi, digit]) => {
    let count = ZERO;
    for (let len = lo; len <= hi; len++) count += BigInt(size) ** BigInt(len) - (digit ? BigInt(size - 10) ** BigInt(len) : ZERO);
    const years = count / (BigInt(speed) * YEAR);
    if (years >= BigInt(need)) strong++;
    return `${name} ${count} ${years}`;
  });
  return { strong, out, vars: { speed, need, rules } };
}
const VAULTS = [
  vault(10000000000, 1, [["pin", 10, 4, 6, false], ["word10", 26, 10, 10, false], ["mixed10", 62, 10, 10, true], ["mixed12", 62, 12, 12, true]]),
  vault(10, 5, [["pin", 10, 4, 4, false], ["code6", 36, 6, 6, true], ["word8", 26, 8, 8, false], ["mixed6to8", 62, 6, 8, true]]),
  vault(10000, 10, [["pin", 10, 6, 6, false], ["word6", 26, 6, 6, false], ["code8", 36, 8, 8, true], ["mixed8", 62, 8, 8, true]]),
];
const vaultMap = (dir: "E" | "S" | "W", v: (typeof VAULTS)[number]) => ({ moves: `${dir}${v.strong}`, vars: v.vars, out: v.out });

export const ISLAND_130: LevelDef[] = [
  {
    kind: "predict",
    title: "Trips Around the Cove",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "The harbor has 3 boats, 4 routes and 2 sailing times. The loop below lists every trip, and Nano sails one tile for each trip it prints. Before you run it, predict: how many tiles will Nano sail?",
    learn: "Product rule: if one choice has a ways and the next has b ways, together there are a * b ways. Nested loops count the same thing.",
    view: "py2",
    program: TRIPS,
    ask: "count",
    metric: "moves",
    question: "Nano sails one tile per trip. How many tiles in total?",
    ...trail({ moves: "E24" }),
    hints: [
      "Each trip is one boat AND one route AND one time. Fix the boat first: how many trips can the Gull make?",
      "The Gull has 4 routes, and each route has 2 times, so the Gull makes 4 * 2 = 8 trips. Now do the same for every boat.",
      "Multiply the sizes of the three lists: 3 * 4 * 2. Adding them (3 + 4 + 2) would only count picking ONE of the choices.",
    ],
    ai: {
      title: "Counting is security",
      body:
        "A 4-digit PIN has 10 choices for each digit, so there are 10 * 10 * 10 * 10 = 10,000 PINs. Each extra digit multiplies the count by 10. Security experts use exactly this product rule to measure how hard a secret is to guess.",
      question: "A bike lock has 3 dials, each with the digits 0 to 9. How many codes are there?",
      options: ["30", "1,000", "999"],
      answer: 1,
      why: "Product rule: 10 * 10 * 10 = 1,000 codes (000 to 999). Adding the dials (10 + 10 + 10) would be the sum rule, which counts picking just one dial.",
    },
  },
  {
    kind: "code",
    title: "Pascal's Lighthouse",
    tag: "Practice",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["recursion", "dict", "algo"],
    mission:
      "Climb the lighthouse one row of Pascal's triangle at a time. Write choose(n, k), the number of ways to pick k items from n, with Pascal's rule and a memo dictionary. Print rows 0 to top (one step per row), then check row small against a brute-force count of every subset.",
    learn: "Combinations: choose(n, k) = choose(n - 1, k - 1) + choose(n - 1, k) (the last item is either picked or not). A memo stores each answer so it is worked out only once. Ordered picks (permutations) are n * (n - 1) * ... (k factors); combinations ignore order, so there are k! times fewer.",
    ...trails(
      { moves: "E11", vars: { top: 10, small: 5 }, out: pascalOut(10, 5) },
      { moves: "S9", vars: { top: 8, small: 6 }, out: pascalOut(8, 6) },
      { moves: "N13", vars: { top: 12, small: 4 }, out: pascalOut(12, 4) },
    ),
    palette: ["F", "rep", "while", "if", "fn"],
    par: 20,
    starter:
      'memo = {}\ndef choose(n, k):\n    # base cases: choose(n, 0) and choose(n, n) are 1\n    # Pascal\'s rule, saved in memo[(n, k)]\n    return 1\n\n' + `${PASCAL_ROWS}\n\n${BRUTE}`,
    solution: PRACTICE(CHOOSE_MEMO),
    mustFail: [PRACTICE(CHOOSE_PLAIN), PRACTICE(CHOOSE_ORDERED)],
    hints: [
      "Picking k from n: think about the last item. Either it is in your pick (choose k - 1 from the other n - 1) or it is not (choose k from the other n - 1).",
      "Base cases: if k == 0 or k == n, return 1. Otherwise look in memo first: only work out memo[(n, k)] when (n, k) is not in memo yet.",
      "if (n, k) not in memo:  memo[(n, k)] = choose(n - 1, k - 1) + choose(n - 1, k)   and then  return memo[(n, k)]",
    ],
    ai: {
      title: "Too many combinations to try",
      body:
        "Picking 6 lottery numbers from 49 gives choose(49, 6) = 13,983,816 tickets. In machine learning, choosing 3 input features out of 20 gives choose(20, 3) = 1,140 models to test, and the number explodes as the numbers grow. Counting tells engineers when 'just try them all' is impossible.",
      question: "Why does the plain recursive choose (no memo) run out of time on the higher rows?",
      options: [
        "It works out the same smaller answers again and again, so the calls grow about as fast as 2 to the power n",
        "Pascal's rule is wrong for big n",
        "Dictionaries are slow",
      ],
      answer: 0,
      why: "choose(10, 5) calls choose(9, 4) and choose(9, 5), which both call choose(8, 4), and so on. Without a memo the same values are recomputed hundreds of times; with it, each (n, k) is computed once.",
    },
  },
  {
    kind: "code",
    title: "Birthday Pier",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["set", "list", "algo"],
    mission:
      "13 sailors walk onto the pier one by one, and the list months holds their birth months in order. Nano walks one tile per sailor. Stop at the FIRST sailor whose month was already taken by someone before them, and print who it is.",
    learn: "Pigeonhole principle: put 13 people into 12 months and at least one month must hold two people. A set remembers what you have seen so far, so you notice the first repeat at once.",
    ...grid(["S.....F", "......."], "E", {
      vars: { months: M("Jan Apr Jul Mar Oct Apr Jan Dec Feb May Jun Aug Sep") },
      out: ["person 6 repeats Apr"],
    }),
    tests: [
      grid(["S.", "..", "..", "..", "..", "F."], "S", { vars: { months: M("Nov Feb Sep Jun Feb Nov Mar Jul Jan Oct Dec Aug May") }, out: ["person 5 repeats Feb"] }),
      trail({ moves: "N13", vars: { months: M("Mar Aug Jan Nov May Oct Jul Feb Dec Apr Sep Jun Aug") }, out: ["person 13 repeats Aug"] }),
    ],
    palette: ["F", "rep", "while", "if", "fn"],
    par: 7,
    solution: FIRST_REPEAT("month in seen", true),
    mustFail: [FIRST_REPEAT("months.count(month) > 1", false), FIRST_REPEAT("i > 0 and months[i - 1] == month", false)],
    hints: [
      "Walk the list in order with  for i, month in enumerate(months):  and step forward() for each sailor. Keep the months you have met in a set.",
      "A repeat means: this month is ALREADY in the set. Check that before you add the month, then print and break so Nano stops on that sailor.",
      'if month in seen:  print("person", i + 1, "repeats", month)  then  break.  Otherwise  seen.add(month).',
    ],
    ai: {
      title: "Pigeons, birthdays and hashes",
      body:
        "With 12 months and 13 people, a shared month is certain: if every month had at most one person, there would be at most 12 people. The same pigeonhole idea proves that a hash function, which squeezes any file into a fixed-size fingerprint, must have collisions. Good hashes just make them very hard to find.",
      question: "Why does map 3 still find a repeat even though the first 12 sailors all have different months?",
      options: [
        "Luck: the data was picked that way",
        "12 different months use up every month, so the 13th sailor must repeat one",
        "Sets can only hold 12 items",
      ],
      answer: 1,
      why: "That is the pigeonhole principle: 13 pigeons, 12 holes. Every possible list of 13 months has a repeat, so the loop always stops by person 13.",
    },
  },
  {
    kind: "code",
    title: "Radio Check Mix-up",
    tag: "Debug",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["list", "algo", "var"],
    mission:
      "Every pair of boats must do one radio check, and Nano sails one tile per check. The counter is wrong: it lists a boat talking to itself and every pair twice. Fix the loops so each pair appears once, and fix the formula so it agrees.",
    learn: "Unordered pairs from n things: n * (n - 1) // 2. Count ordered pairs (n * (n - 1)), then divide by 2 because (a, b) and (b, a) are the same pair.",
    ...trails(
      { moves: "E10", vars: { boats: M("Gull Puffin Tern Heron Swan") }, out: pairsOut(M("Gull Puffin Tern Heron Swan")) },
      { moves: "S6", vars: { boats: M("Kite Wren Crane Ibis") }, out: pairsOut(M("Kite Wren Crane Ibis")) },
      { moves: "W15", vars: { boats: M("Auk Shag Skua Gannet Eider Smew") }, out: pairsOut(M("Auk Shag Skua Gannet Eider Smew")) },
    ),
    palette: ["F", "rep", "while", "if", "fn"],
    par: 8,
    starter: PAIRS("range(n)", "n * n"),
    solution: PAIRS("range(i + 1, n)", "n * (n - 1) // 2"),
    mustFail: [
      PAIRS("range(i, n)", "n * (n - 1) // 2"),
      PAIRS("range(n)", "n * (n - 1)", "        if i == j:\n            continue\n"),
      PAIRS("range(i + 1, n)", "n * n // 2"),
    ],
    hints: [
      "Run it and read the printed lines. Look for a boat paired with itself, and for a pair that shows up again later in the other order.",
      "The inner loop starts at 0 every time. If j only ever comes AFTER i, you skip both the self-pairs and the repeats.",
      "Change the inner loop to  for j in range(i + 1, n):  and the formula to  n * (n - 1) // 2.",
    ],
    ai: {
      title: "When order matters",
      body:
        "Sometimes ordered pairs are right. In a transformer encoder (like BERT), each token scores how much it should attend to every token, itself included, and the score for (a, b) can differ from (b, a). For n tokens that is n * n scores, which is why very long texts are expensive.",
      question: "A transformer encoder reads 10 tokens. How many attention scores does one attention head compute?",
      options: ["45", "90", "100"],
      answer: 2,
      why: "Every token scores every token, including itself, and order matters: 10 * 10 = 100. Unordered pairs without self would be 45, the radio-check count.",
    },
  },
  {
    kind: "code",
    title: "Password Vault",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["tuple", "algo", "var"],
    mission:
      "The harbor vault tests 4 password rules. Each rule is [name, size, lo, hi, digit]: an alphabet of size symbols, a length from lo to hi, and digit = True if the password needs at least one digit (every rule with digit = True has the 10 digits 0-9 in its alphabet). For each rule print name, how many passwords there are, and how many whole years it takes to try them all at speed guesses per second (a year is 365 * 24 * 60 * 60 seconds; round down). Nano steps forward for every rule that lasts at least need years.",
    learn: "Count by rules: product rule for one length (size ** length), sum rule across lengths, and 'at least one digit' = all passwords minus those with no digit at all.",
    ...trails(vaultMap("E", VAULTS[0]), vaultMap("S", VAULTS[1]), vaultMap("W", VAULTS[2])),
    palette: ["F", "rep", "while", "if", "fn"],
    par: 11,
    solution: PW_OK,
    mustFail: [
      PASSWORDS("0", "range(lo, hi + 1)", "//"),
      PASSWORDS("10 ** length", "range(lo, hi + 1)", "//"),
      PASSWORDS("(size - 10) ** length", "[hi]", "//"),
      PASSWORDS("(size - 10) ** length", "range(lo, hi + 1)", "/"),
    ],
    hints: [
      "One length L: size ** L passwords (product rule). Several lengths: add the counts for each L from lo to hi (sum rule).",
      "'At least one digit' is hard to count directly. Count the opposite instead: passwords with NO digit use only size - 10 symbols, so there are (size - 10) ** L of them. Subtract.",
      "years = count // (speed * YEAR) with YEAR = 365 * 24 * 60 * 60. Print name, count, years, and call forward() when years >= need.",
    ],
    ai: {
      title: "Big numbers, predictable people",
      body:
        "The count assumes every password is picked at random. People are not random: guessers try leaked passwords and patterns like Summer2024! first, and some use neural networks trained on leaks (PassGAN is one) to rank guesses. That is why NIST's guidance favours long passphrases and checking against leaked lists over complexity rules.",
      question: "P@ssw0rd1 meets 'at least one digit, symbol and capital'. Why can it still fall in seconds?",
      options: [
        "It is a common word with predictable swaps, so guessers try it long before random strings",
        "Symbols make passwords weaker",
        "The count of 9-character passwords is small",
      ],
      answer: 0,
      why: "The rule's huge count only protects a randomly chosen password. Guessing tools start with real leaked passwords and their usual tweaks (a to @, o to 0, a 1 at the end).",
    },
  },
];
