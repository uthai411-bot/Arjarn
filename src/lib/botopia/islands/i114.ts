// Island 114 "Discovery Fair" (G11, island 12 of 12: Code Craft 2: Data Structures, Objects and Data).
// Topic: Data-science project in sprints: clean, analyse, chart honestly, conclude; extend Nano's Town
// Strands: DAT, AI, DES, MTH, IMP. Theme: meadow. Full brief: docs/botopia-islands.json ("114").
//   1. Tutorial (py2, faded-copy): Remove blanks, impossible ages and duplicate visitor ids (a set of seen ids); print kept and dropped with reasons.
//   2. Practice (py2, write-program): Mean, median, mode and range of waiting times; money stays in integer satang. A float demo prints 0.1 + 0.2 (floats on, CPython-checked) to show why.
//   3. Twist (py2, write-program): Two text bar charts: one scaled from 0, one cut to start at 90. Print which is honest; print 'WARNING: biased sample' if one age group is over 70%.
//   4. Debug (NEW_KIND:predict, predict-output): Tap-lines mode: teammate v1 and v2; tap the 2 changed lines that broke the even-length median and the mean's divisor.
//   5. Boss (NEW_KIND:project, mini-project): Project kind: add a dashboard module to Nano's Town that reads the market data from G10, prints stats per stall and a chart, and passes the growing test suite.
//
// Adaptations (the engine has no "project" kind and no diff viewer):
//   - Tutorial: the faded copy is a starter where the blank-age branch is written out in full and the
//     other two checks are left as comments to fill in.
//   - Practice: py2Mode "uni" switches decimals on, so print(0.1 + 0.2) shows 0.30000000000000004 just
//     like CPython. Money arrives in whole satang and must stay whole: a mustFail adds the fees as baht
//     decimals and loses a satang.
//   - Debug: a predict level (py2 view, tap_lines). Teammate v1 is shown as comments at the top of the
//     program, v2 is the code that runs; v2 also changes two harmless things (a new variable and a new
//     function), so the child must judge which changed lines are the real bugs.
//   - Boss: a project level (src/lib/botopia/project.ts) like Harvest Hackathon's market (island 104):
//     orders.py and stall.py (locked, the G10 market code, now with a sales list), dashboard.py (the
//     child's part), two locked test files (test_market.py: 4 tests from G10; test_dashboard.py: 8 new)
//     and main.py (locked: the dashboard). It uses the same three market days as island 104.
import type { LevelDef } from "../levels.ts";
import { joinFiles } from "../project.ts";
import { trails } from "./trail.ts";

// ---------------------------------------------------------------- shared helpers (TypeScript mirrors that work out the printed answers)

const sortNum = (xs: number[]) => [...xs].sort((a, b) => a - b);
const sum = (xs: number[]) => xs.reduce((t, x) => t + x, 0);
/** median with whole numbers: the middle one, or the two middle ones added and halved (rounded down) */
function median(xs: number[]): number {
  const s = sortNum(xs);
  const m = Math.floor(s.length / 2);
  return s.length % 2 === 0 ? Math.floor((s[m - 1] + s[m]) / 2) : s[m];
}
/** the most common value; the smallest one wins a tie */
function mode(xs: number[]): number {
  const s = sortNum(xs);
  let best = s[0];
  for (const x of s) if (s.filter((y) => y === x).length > s.filter((y) => y === best).length) best = x;
  return best;
}

// ---------------------------------------------------------------- Tutorial: clean the survey

type Row = [string, number | ""];
function survey(dir: string, rows: Row[]) {
  const seen = new Set<string>();
  const out: string[] = [];
  let kept = 0;
  for (const [vid, age] of rows) {
    if (age === "") out.push(`${vid} dropped: blank age`);
    else if (age < 0 || age > 120) out.push(`${vid} dropped: impossible age ${age}`);
    else if (seen.has(vid)) out.push(`${vid} dropped: duplicate id`);
    else {
      seen.add(vid);
      kept++;
    }
  }
  out.push(`kept ${kept} dropped ${rows.length - kept}`);
  return { moves: `${dir}${kept}`, vars: { survey: rows }, out };
}

const CLEAN_HEAD = "seen = set()\nkept = []\nfor row in survey:\n    vid = row[0]\n    age = row[1]\n    if age == \"\":\n        print(vid, \"dropped: blank age\")\n";
const IMPOSSIBLE = (test: string) => `    elif ${test}:\n        print(vid, "dropped: impossible age", age)\n`;
const DUPLICATE = '    elif vid in seen:\n        print(vid, "dropped: duplicate id")\n';
const CLEAN_TAIL =
  '    else:\n        seen.add(vid)\n        kept.append(row)\nprint("kept", len(kept), "dropped", len(survey) - len(kept))\nfor row in kept:\n    forward()';
const CLEAN = (impossible: string, dup = true) => CLEAN_HEAD + IMPOSSIBLE(impossible) + (dup ? DUPLICATE : "") + CLEAN_TAIL;

// ---------------------------------------------------------------- Practice: statistics and satang

function queue(dir: string, waits: number[], fees: number[]) {
  const s = sortNum(waits);
  const total = sum(fees);
  const med = median(waits);
  return {
    moves: `${dir}${med}`,
    vars: { waits, fees },
    out: [
      "0.30000000000000004",
      `mean ${Math.floor(sum(s) / s.length)}`,
      `median ${med}`,
      `mode ${mode(waits)}`,
      `range ${s[s.length - 1] - s[0]}`,
      `takings ${Math.floor(total / 100)} baht ${total % 100} satang`,
    ],
  };
}

const STATS = (medianPart: string, modePart: string, money: string) =>
  `print(0.1 + 0.2)
s = sorted(waits)
n = len(s)
m = n // 2
${medianPart}
counts = {}
for w in s:
    counts[w] = counts.get(w, 0) + 1
${modePart}
print("mean", sum(s) // n)
print("median", median)
print("mode", mode)
print("range", s[-1] - s[0])
${money}
for i in range(median):
    forward()`;
const MEDIAN_OK = "median = s[m]\nif n % 2 == 0:\n    median = (s[m - 1] + s[m]) // 2";
const MODE_OK = "mode = s[0]\nfor w in s:\n    if counts[w] > counts[mode]:\n        mode = w";
const MONEY_OK = 'total = sum(fees)\nprint("takings", total // 100, "baht", total % 100, "satang")';

// ---------------------------------------------------------------- Twist: honest charts

type Liked = [string, number];
function charts(dir: string, liked: Liked[], ages: string[]) {
  let top = liked[0];
  let low = liked[0];
  for (const s of liked) {
    if (s[1] > top[1]) top = s;
    if (s[1] < low[1]) low = s;
  }
  const counts: Record<string, number> = {};
  for (const a of ages) counts[a] = (counts[a] ?? 0) + 1;
  const biased = Object.values(counts).some((c) => c * 100 > 70 * ages.length);
  return {
    moves: `${dir}${liked.indexOf(top) + 1}`,
    vars: { liked, ages },
    out: [
      "from 0:",
      ...liked.map(([n, v]) => `${n} |${"#".repeat(Math.floor(v / 10))}`),
      "from 90:",
      ...liked.map(([n, v]) => `${n} |${"#".repeat(v - 90)}`),
      `the cut chart makes ${top[0]} look ${Math.floor((top[1] - 90) / (low[1] - 90))} times as big as ${low[0]}`,
      "honest: from 0",
      biased ? "WARNING: biased sample" : "sample ok",
    ],
  };
}
const rep = (word: string, n: number) => Array<string>(n).fill(word);

const CHART = (warn: string) => `print("from 0:")
for s in liked:
    print(s[0], "|" + "#" * (s[1] // 10))
print("from 90:")
for s in liked:
    print(s[0], "|" + "#" * (s[1] - 90))
top = max(liked, key=lambda s: s[1])
low = min(liked, key=lambda s: s[1])
print("the cut chart makes", top[0], "look", (top[1] - 90) // (low[1] - 90), "times as big as", low[0])
print("honest: from 0")
counts = {}
for a in ages:
    counts[a] = counts.get(a, 0) + 1
${warn}
for i in range(liked.index(top) + 1):
    forward()`;
const WARN = (test: string) => `if any(${test} for c in counts.values()):\n    print("WARNING: biased sample")\nelse:\n    print("sample ok")`;

// ---------------------------------------------------------------- Debug: Mali's v1 and Ton's v2

const DIFF = `# ----- v1 by Mali: all tests passed -----
# def mean(xs):
#     return sum(xs) // len(xs)
# def median(xs):
#     s = sorted(xs)
#     m = len(s) // 2
#     if len(s) % 2 == 0:
#         return (s[m - 1] + s[m]) // 2
#     return s[m]
#
# ----- v2 by Ton: "tidy up mean, add spread()": tests FAIL -----
def mean(xs):
    total = sum(xs)
    return total // (len(xs) - 1)
def median(xs):
    s = sorted(xs)
    m = len(s) // 2
    if len(s) % 2 == 0:
        return s[m] // 2
    return s[m]
def spread(xs):
    return max(xs) - min(xs)

print("mean", mean(waits))
print("median", median(waits))
print("spread", spread(waits))
while not at_flag():
    forward()`;
const DEBUG_WAITS = [12, 5, 20, 9, 14, 8];

// ---------------------------------------------------------------- Boss: the fair dashboard in Nano's Town

const isWhole = (t: string) => /^-?\d+$/.test(t);
const bulk = (each: number, n: number) => (n >= 10 ? Math.floor((each * n * 9) / 10) : each * n);
function dashboard(dir: string, lane: string[], prices: Record<string, number>, orders: string[]) {
  const sales: Record<string, number[]> = Object.fromEntries(lane.map((s) => [s, []]));
  for (const text of orders) {
    const p = text.split(" ");
    if (p.length === 3 && p[1] in prices && isWhole(p[2]) && Number(p[2]) >= 1) sales[p[0]].push(bulk(prices[p[1]], Number(p[2])));
  }
  const stat = (xs: number[]) => (xs.length ? [xs.length, sum(xs), Math.floor(sum(xs) / xs.length), median(xs)] : [0, 0, 0, 0]);
  let best = lane[0];
  for (const s of lane) if (stat(sales[s])[3] > stat(sales[best])[3]) best = s;
  return {
    moves: `${dir}${lane.indexOf(best) + 1}`,
    vars: { lane, prices, orders },
    out: [
      "stall sales total mean median chart",
      ...lane.map((s) => {
        const [n, t, mean, med] = stat(sales[s]);
        return `${s} ${n} ${t} ${mean} ${med} |${"#".repeat(Math.floor(t / 10))}`;
      }),
      `biggest typical sale: ${best}`,
    ],
  };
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
const STALL_PY = `# The market team owns this file. New this year: a list of every sale.
class Stall:
    def __init__(self, name):
        self.name = name
        self.coins = 0
        self.sales = []

    def sell(self, item, n):
        cost = prices[item] * n
        if n >= 10:
            cost = cost * 9 // 10
        self.coins += cost
        self.sales.append(cost)
        return cost
`;
const DASH_PY = (stats: string, bar: string) => `def stats(sales):
${stats}

def bar(value, step):
${bar}
`;
const MARKET_TESTS = `# From Harvest Hackathon: the market must keep working.
def test_nine_eggs_no_discount():
    assert Stall("Test").sell("eggs", 9) == 36

def test_ten_eggs_ten_percent_off():
    assert Stall("Test").sell("eggs", 10) == 36

def test_zero_eggs_is_not_an_order():
    assert read_order("Test eggs 0") is None

def test_the_stall_keeps_every_sale():
    a = Stall("Test")
    a.sell("eggs", 9)
    a.sell("eggs", 10)
    assert a.sales == [36, 36]
`;
const DASH_TESTS = `# New for the fair dashboard.
def test_stats_no_sales():
    assert stats([]) == (0, 0, 0, 0)

def test_stats_one_sale():
    assert stats([7]) == (1, 7, 7, 7)

def test_median_odd_count_is_the_middle_after_sorting():
    assert stats([30, 10, 20]) == (3, 60, 20, 20)

def test_median_even_count_is_halfway_between_the_middle_two():
    assert stats([40, 10, 30, 20]) == (4, 100, 25, 25)

def test_a_huge_sale_pulls_the_mean_not_the_median():
    assert stats([1, 2, 2, 100]) == (4, 105, 26, 2)

def test_bar_one_hash_per_step_rounded_down():
    assert bar(45, 10) == "####"

def test_bar_less_than_one_step():
    assert bar(9, 10) == ""

def test_bar_another_step():
    assert bar(120, 20) == "######"
`;
const MAIN_PY = `# The fair dashboard, then Nano walks to the stall with the biggest typical sale.
stalls = [Stall(name) for name in lane]
by_name = {s.name: s for s in stalls}
for text in orders:
    o = read_order(text)
    if o is not None:
        by_name[o[0]].sell(o[1], o[2])
print("stall sales total mean median chart")
best = stalls[0]
for s in stalls:
    n, total, mean, middle = stats(s.sales)
    print(s.name, n, total, mean, middle, "|" + bar(total, 10))
    if middle > stats(best.sales)[3]:
        best = s
print("biggest typical sale:", best.name)
for i in range(lane.index(best.name) + 1):
    forward()`;
const PROJECT = (stats: string, bar: string) => joinFiles({ "dashboard.py": DASH_PY(stats, bar) });
const STATS_OK = (guard = true, sort = true, even = true) =>
  (guard ? "    if len(sales) == 0:\n        return 0, 0, 0, 0\n" : "") +
  `    s = ${sort ? "sorted(sales)" : "sales"}\n    m = len(s) // 2\n    middle = s[m]\n` +
  (even ? "    if len(s) % 2 == 0:\n        middle = (s[m - 1] + s[m]) // 2\n" : "") +
  "    return len(s), sum(s), sum(s) // len(s), middle";
const BAR_OK = '    return "#" * (value // step)';

// ---------------------------------------------------------------- the levels

export const ISLAND_114: LevelDef[] = [
  {
    kind: "code",
    title: "Sprint 1: Clean the Survey",
    tag: "Tutorial",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["set", "logic", "list"],
    mission:
      "Welcome to the Discovery Fair! The data team works in sprints, and sprint 1 is cleaning the visitor survey. Each row is [id, age]. Drop a row with a blank age, an impossible age (below 0 or above 120), or an id you have already kept, and print why. The blank-age check is done for you: finish the other two. Nano walks one step for every row you keep.",
    learn: "Clean data before you analyse it. Check each row in order, print the reason for every row you drop, and use a set of seen ids to catch duplicates quickly.",
    ...trails(
      survey("E", [["V01", 14], ["V02", 35], ["V03", ""], ["V02", 35], ["V04", 230], ["V05", 9], ["V06", -4], ["V07", 61], ["V08", 27]]),
      survey("S", [["A10", 41], ["A11", ""], ["A12", 17], ["A13", 150], ["A12", 18], ["A14", 8], ["A15", 33], ["A16", 70], ["A17", -1], ["A18", 22]]),
      survey("E", [["K1", 12], ["K2", 12], ["K1", 12], ["K3", 0], ["K4", ""], ["K5", 121], ["K6", 120], ["K7", 44], ["K8", ""], ["K9", 66], ["K7", 45], ["K10", 5]]),
    ),
    palette: ["F", "rep", "if", "ifelse"],
    par: 17,
    starter:
      CLEAN_HEAD +
      '    # elif: an age below 0 or above 120 is impossible\n    #     print(vid, "dropped: impossible age", age)\n    # elif: an id that is already in seen is a duplicate\n    #     print(vid, "dropped: duplicate id")\n' +
      CLEAN_TAIL,
    solution: CLEAN("age < 0 or age > 120"),
    mustFail: [
      // forgets duplicates: the same visitor is counted twice
      CLEAN("age < 0 or age > 120", false),
      // only checks the top end, so an age of -4 slips through
      CLEAN("age > 120"),
      // off by one at the edge: a baby of age 0 is a real visitor
      CLEAN("age <= 0 or age > 120"),
    ],
    hints: [
      "Copy the shape of the blank-age check: an elif with a test, then a print with the reason. The order of the checks matters.",
      "The impossible test joins two comparisons with or. The duplicate test asks whether vid is in seen. Ages 0 and 120 are still possible.",
      'elif age < 0 or age > 120:  print(vid, "dropped: impossible age", age)   then   elif vid in seen:  print(vid, "dropped: duplicate id")',
    ],
    ai: {
      title: "Ids, not names",
      body:
        "The survey stores a visitor id like V07 instead of a name. That is pseudonymisation: the analysis still works, but a leaked file says less about real people. Thailand's Personal Data Protection Act (PDPA), fully in force since 2022, asks organisations to collect only the personal data they need.",
      question: "The fair wants to know which age groups enjoyed it. Which data should the survey collect?",
      options: [
        "Full name, phone number and home address, just in case",
        "An id and an age, which is all this question needs",
        "A photo of every visitor's face",
      ],
      answer: 1,
      why: "Collect only what the question needs (data minimisation). Less personal data means less harm if it leaks, and visitors can trust the fair.",
    },
  },
  {
    kind: "code",
    title: "Sprint 2: Numbers That Matter",
    tag: "Practice",
    theme: "meadow",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["float", "dict", "algo"],
    mission:
      "Sprint 2 is statistics. First print 0.1 + 0.2 to see why money never uses decimals. Then print the mean (rounded down with //), median, mode (the smallest wins a tie) and range of the waiting times in minutes. The ticket fees are whole satang: print the takings as baht and satang. Nano walks the median number of steps.",
    learn: "Mean = total // count; median = the middle of the SORTED list (even length: halfway between the middle two); mode = the most common; range = max - min. Keep money in whole satang, because decimals like 0.1 cannot be stored exactly.",
    ...trails(
      queue("E", [9, 4, 15, 9, 22, 7, 12, 30, 9], [2575, 1990, 3550, 1229, 4010]),
      queue("S", [5, 18, 10, 5, 26, 14, 12, 8, 20, 3], [1999, 2999, 4950, 1505, 2010, 3335]),
      queue("E", [16, 6, 16, 25, 6, 11, 40], [4500, 2995, 1010, 2490]),
    ),
    palette: ["F", "rep", "if", "ifelse"],
    par: 22,
    starter:
      "print(0.1 + 0.2)\ns = sorted(waits)\nn = len(s)\n# median: the middle of s (for an even n, halfway between the middle two)\n# mode: count each time in a dictionary, the smallest wins a tie\n# print mean, median, mode and range, then the takings in baht and satang\nmedian = 0\nfor i in range(median):\n    forward()",
    solution: STATS(MEDIAN_OK, MODE_OK, MONEY_OK),
    mustFail: [
      // money as decimals: 12.29 baht and friends add up to 133.53999... and a satang is lost
      STATS(
        MEDIAN_OK,
        MODE_OK,
        'total = 0\nfor f in fees:\n    total = total + f / 100\nbaht = int(total)\nprint("takings", baht, "baht", int((total - baht) * 100), "satang")',
      ),
      // forgets the even-length case
      STATS("median = s[m]", MODE_OK, MONEY_OK),
      // mode in the order the times arrived, so a tie goes to whichever came first
      STATS(MEDIAN_OK, "mode = waits[0]\nfor w in waits:\n    if counts[w] > counts[mode]:\n        mode = w", MONEY_OK),
    ],
    hints: [
      "Work on the sorted list s: the middle is at m = n // 2, and the smallest and largest times are s[0] and s[-1].",
      "For an even n the median is (s[m - 1] + s[m]) // 2. For the mode, count with counts[w] = counts.get(w, 0) + 1, then walk the SORTED list keeping the time with the biggest count.",
      'Money: total = sum(fees)  then  print("takings", total // 100, "baht", total % 100, "satang"). Walk with  for i in range(median): forward()',
    ],
    ai: {
      title: "Which average?",
      body:
        "A fair poster said the average wait was 13 minutes, yet most people waited about 9. One 30-minute queue pulled the mean up. The median ignores a few extreme values, so it often describes a typical person better. Reports on pay and house prices use the median for this reason.",
      question: "Most people waited 9 minutes, but a few waited 30. Which number best tells a visitor how long THEY will probably wait?",
      options: ["The mean", "The median", "The longest wait"],
      answer: 1,
      why: "The median is the middle visitor's wait, so a few very long waits cannot drag it away from what most people experience. Choosing the honest statistic is part of telling the truth with data.",
    },
  },
  {
    kind: "code",
    title: "Sprint 3: Honest Charts",
    tag: "Twist",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["string", "lambda", "dict"],
    mission:
      "Sprint 3: the fair asked visitors what percent liked each stall. Draw two text charts: 'from 0:' with one # for every 10 percent, and 'from 90:' with one # for every percent above 90. Print how many times bigger the cut chart makes the top stall look than the lowest, then 'honest: from 0'. Last, if one age group is over 70% of the sample, print 'WARNING: biased sample', else 'sample ok'. Nano visits the top stall.",
    learn: "A bar chart must start at 0, or small differences look huge. And check who answered: if one group is most of the sample, the result may not speak for everyone.",
    ...trails(
      charts("E", [["Mango", 92], ["Lychee", 97], ["Durian", 95]], [...rep("teen", 8), ...rep("adult", 2)]),
      charts("S", [["Kites", 91], ["Robots", 99], ["Batik", 94], ["Tea", 96]], [...rep("teen", 4), "adult", ...rep("teen", 3), "kid", "senior"]),
      charts("N", [["Pots", 93], ["Silk", 92], ["Rice", 98]], [...rep("adult", 5), "kid", ...rep("adult", 4), "senior", "teen"]),
    ),
    palette: ["F", "rep", "if", "ifelse"],
    par: 19,
    starter:
      'print("from 0:")\n# one line per stall: the name, then "|" and one # for every 10 percent\nprint("from 90:")\n# one line per stall: the name, then "|" and one # for every percent above 90\n# find the top and the lowest stall, print how many times bigger the cut chart makes the top look\nprint("honest: from 0")\n# count each age group; is any group more than 70% of len(ages)?',
    solution: CHART(WARN("c * 100 > 70 * len(ages)")),
    mustFail: [
      // percent with whole numbers in the wrong order: c // len(ages) is 0, so the warning never shows
      CHART(WARN("c // len(ages) * 100 > 70")),
      // "70% or more" is not "over 70%": exactly 7 teens out of 10 is still fine
      CHART(WARN("c * 100 >= 70 * len(ages)")),
    ],
    hints: [
      'A bar is text times a number: "#" * 3 is "###". From 0 the length is percent // 10; from 90 it is percent - 90.',
      "max(liked, key=lambda s: s[1]) finds the top stall, min( ) the lowest. Their cut bars are top[1] - 90 and low[1] - 90: divide them with //.",
      "Count groups with counts[a] = counts.get(a, 0) + 1. A group is over 70% when c * 100 > 70 * len(ages): multiply first, so whole numbers stay exact. Walk liked.index(top) + 1 steps.",
    ],
    ai: {
      title: "Who answered?",
      body:
        "In 1936 the Literary Digest magazine got about 2.4 million poll answers and predicted that Alf Landon would beat Franklin Roosevelt. Roosevelt won by a landslide. Many names came from car and telephone lists, and the people who mailed answers back were not typical either. A huge sample cannot fix a biased one.",
      question: "8 of the 10 people who answered the fair survey were teens. What is the most honest conclusion?",
      options: [
        "Everyone in town loves the fair",
        "Teens liked the fair; we need answers from other ages before speaking for everyone",
        "Adults did not like the fair",
      ],
      answer: 1,
      why: "The data speaks for the people in it. A biased sample can describe its own group but cannot speak for everyone. The same is true for AI trained on data from only some people.",
    },
  },
  {
    kind: "predict",
    title: "Spot the Diff",
    tag: "Debug",
    theme: "meadow",
    mission:
      "Mali's v1 of the stats code passed every test. Ton tidied it into v2 and added spread(), and now the dashboard is wrong. Compare the two versions line by line. Some changes are fine; tap the 2 changed lines that really broke the mean and the median.",
    learn: "Reading a diff: compare the new version with the last good one, list what changed, and ask of each change whether it is a refactor, a new feature or a bug.",
    view: "py2",
    program: DIFF,
    ask: "tap_lines",
    bugLines: [14, 19],
    fixes: ["return total // len(xs)", "return (s[m - 1] + s[m]) // 2"],
    ...trails({ moves: "E4", vars: { waits: DEBUG_WAITS }, out: ["mean 11", "median 10", "spread 15"] }),
    hints: [
      "Put v1 and v2 side by side, function by function. The new line total = sum(xs) and the new spread() did not exist before, but are they wrong?",
      "The mean must divide by how many values there are. With an even number of waits the median needs BOTH middle values.",
      "Line 14 divides by len(xs) - 1, and line 19 halves only s[m]. Those two are the bugs.",
    ],
    ai: {
      title: "Review every change",
      body:
        "Teams review a diff before it joins the main code. AI coding assistants now write many changes too, and their code can look neat while being subtly wrong, like an off-by-one divisor. A human reviewer who checks each changed line, and tests that cover the edge cases, catch these bugs before users do.",
      question: "An AI assistant suggests a tidy new version of mean(). What should the team do?",
      options: [
        "Merge it at once, because AI code is always right",
        "Read the diff and run the tests before merging, the same as for a human's change",
        "Never use AI suggestions",
      ],
      answer: 1,
      why: "A suggestion is a draft. The same review and tests apply whoever wrote it, which keeps the code correct and the team in charge of it.",
    },
  },
  {
    kind: "code",
    title: "The Fair Dashboard",
    tag: "Boss",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["class", "module", "tuple"],
    mission:
      "Nano's Town is back, and the Harvest Hackathon market data is waiting! orders.py and stall.py are locked. Build dashboard.py: stats(sales) returns (count, total, mean, median) of a stall's sales, or (0, 0, 0, 0) for no sales, and bar(value, step) returns one # for every step. All 12 tests (4 old market tests and 8 new ones) must be green; then main.py prints the dashboard and Nano walks to the stall with the biggest typical sale.",
    learn: "A project grows in sprints: clean, analyse, chart, conclude. Your module plugs into code other teams own, and the growing test suite proves the old parts still work while the new part is right.",
    ...trails(
      // the market days from Harvest Hackathon, with the fair weekend's extra orders
      dashboard("E", ["Hilltop", "Riverside", "Sunny"], { eggs: 4, milk: 6, jam: 9 }, [
        "Sunny eggs 12",
        "Hilltop jam 3",
        "Riverside milk 10",
        "Sunny jam two",
        "Hilltop eggs 0",
        "Riverside eggs 5",
        "Hilltop melon 2",
        "Sunny milk 4",
        "Hilltop eggs 2",
        "Riverside jam 4",
        "Hilltop milk 20",
        "Sunny jam 5",
        "Riverside milk 6",
      ]),
      dashboard("S", ["Oak", "Mill", "Pond", "Barn"], { eggs: 4, milk: 6, honey: 8, wool: 5 }, [
        "Barn wool 10",
        "Oak honey 2",
        "Mill eggs -3",
        "Pond milk 3",
        "Barn eggs 12",
        "Oak honey 4",
        "Pond cheese 1",
        "Mill milk 11",
        "Mill eggs 6",
        "Oak eggs 3",
        "Pond wool 4",
        "Mill wool 2",
        "Barn milk 2",
        "Pond honey 3",
        "Mill honey 1",
      ]),
      dashboard("N", ["Elm", "Brook", "Meadow", "Hive"], { eggs: 4, milk: 6, corn: 3 }, [
        "Elm corn 20",
        "Brook eggs 10",
        "Meadow milk 9",
        "Brook corn x",
        "Elm eggs 1",
        "Meadow corn 10",
        "Brook milk 2",
        "Hive honey 3",
        "Elm corn 2",
        "Brook corn 5",
        "Meadow milk 3",
        "Hive corn none",
        "Brook eggs 4",
      ]),
    ),
    palette: ["F", "rep", "if", "ifelse", "fn"],
    par: 11,
    project: {
      entry: "main.py",
      files: [
        { name: "orders.py", code: ORDERS_PY },
        { name: "stall.py", code: STALL_PY },
        {
          name: "dashboard.py",
          editable: true,
          code: DASH_PY("    # (count, total, mean, median) of the sales; (0, 0, 0, 0) when there are none\n    return 0, 0, 0, 0", "    # one # for every step in value, rounded down\n    return \"\""),
        },
        { name: "test_market.py", code: MARKET_TESTS },
        { name: "test_dashboard.py", code: DASH_TESTS },
        { name: "main.py", code: MAIN_PY },
      ],
    },
    solution: PROJECT(STATS_OK(), BAR_OK),
    mustFail: [
      // no guard: a stall with no sales crashes (there is no s[0] in an empty list)
      PROJECT(STATS_OK(false), BAR_OK),
      // the middle of the list as it arrived, not sorted
      PROJECT(STATS_OK(true, false), BAR_OK),
      // forgets the even-length median (the bug Ton made in Spot the Diff)
      PROJECT(STATS_OK(true, true, false), BAR_OK),
    ],
    hints: [
      "Press Run tests first: the 4 old market tests are already green. Read the name of each red test in test_dashboard.py: it says what it wants.",
      "stats: return 0, 0, 0, 0 when sales is empty. Otherwise sort, take the middle at len(s) // 2 (halfway between the two middles for an even count) and return len(s), sum(s), sum(s) // len(s), middle. bar: text times a number.",
      "s = sorted(sales); m = len(s) // 2; middle = s[m]; if len(s) % 2 == 0: middle = (s[m - 1] + s[m]) // 2.   bar returns \"#\" * (value // step).",
    ],
    ai: {
      title: "Who is missing?",
      body:
        "In 2018 the Gender Shades study tested commercial face-analysis AI. It misjudged gender for under 1% of lighter-skinned men but for up to about 35% of darker-skinned women, because the training and test data held too few of them. A dashboard is only as fair as the data behind it.",
      question: "The town wants to use the fair dashboard to decide which stalls get a free spot next year. Is that fair?",
      options: [
        "Yes: the numbers are exact, so the decision is fair",
        "Only partly: stalls with a slow start or rejected orders look worse, so the data needs a human check",
        "No: numbers should never guide decisions",
      ],
      answer: -1,
      whyEach: [
        "The maths is exact, but data can still leave things out, like orders that were typed wrongly or a stall that only opened late.",
        "A thoughtful view: use the data, but ask what it misses and let people explain before a decision affects them.",
        "Ignoring data throws away useful evidence. The aim is to use it carefully, not to stop using it.",
      ],
      why: "Data can guide fair decisions, but only when we ask who or what the data leaves out and keep a human check on choices that affect people.",
    },
  },
];
