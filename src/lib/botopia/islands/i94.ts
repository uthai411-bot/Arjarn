// Island 94 "Data Detective Dock" (G9, island 11 of 12: Python World 3: Structure, Search and Safety).
// Topic: Honest numbers: mean vs median, outliers, chance vs exact probability, and text bar charts
// Strands: DAT, MTH, IMP, AI. Theme: harbor. Full brief: docs/botopia-islands.json ("94").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 94.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: ages = [12, 13, 13, 14, 90]; print sum(ages) // len(ages) and the middle of sorted(ages). Predict both.
//   2. Practice (py2, write-program): Print the median of 3 lists (odd and even lengths; for even, print the two middle values), integers only.
//   3. Twist (py2, write-program): A provided LCG x = (a*x + c) % m rolls a die 120 times. Count each face, print a '*' bar chart, and the exact expected count (20).
//   4. Debug (py2, fix-bug): The average also counts rows marked invalid and uses the wrong length. Fix both (integer //).
//   5. Boss (py2, mini-project): A month-to-temperature dict: print mean, median, the hottest month and a bar chart, then a rule-based conclusion line (ALERT or OK).
//
// Notes for reviewers:
// - Grade 9 py2 has whole numbers only, so every average is a floor average with // (as the briefs say).
// - Debug: the honest average is also the berth number, so Nano walks that many steps along the quay.
// - Boss: the conclusion drives Nano too: ALERT turns left to the warning buoy, OK turns right to the
//   calm buoy (the other way is a dead-end jetty). Every log has an odd number of months, so the median
//   is one middle value. The mean-based rule must lose: one map has a hot outlier, one a cold outlier.
import type { LevelDef } from "../levels.ts";
import { trail, trails } from "./trail.ts";

// ---------------------------------------------------------------- Practice: Late Ferry Log
const FERRY = [
  [[3, 1, 60, 2, 4], [5, 9, 7, 6], [12, 8, 10]],
  [[15, 2, 4, 3, 5, 6, 1], [40, 1, 2, 3], [9, 11]],
  [[0, 0, 45], [8, 2, 6, 4, 10, 12], [5, 7, 30, 6, 8]],
];
/** the true median line: one middle value, or the two middle values for an even length */
function medianLine(xs: number[]): string {
  const s = [...xs].sort((p, q) => p - q);
  const n = s.length;
  return n % 2 === 1 ? String(s[(n - 1) / 2]) : `${s[n / 2 - 1]} ${s[n / 2]}`;
}
const MEDIAN_HEAD = "for xs in lists:\n    s = sorted(xs)\n    n = len(s)";
const WALK = "while not at_flag():\n    forward()";

// ---------------------------------------------------------------- Twist: Dice in the Fog
const LCG = { a: 16807, c: 12345, m: 2147483647 };
function diceLines(seed: number): string[] {
  const counts = [0, 0, 0, 0, 0, 0];
  let x = seed;
  for (let i = 0; i < 120; i++) {
    x = (LCG.a * x + LCG.c) % LCG.m; // a * x stays below 2^53, so plain numbers are exact
    counts[x % 6]++;
  }
  return [...counts.map((k, f) => `${f + 1} ${"*".repeat(k)}`), "expected 20"];
}
const DICE_HEAD = "x = seed\ncounts = [0, 0, 0, 0, 0, 0]\nfor i in range(120):\n    x = (a * x + c) % m\n    counts[x % 6] += 1";

// ---------------------------------------------------------------- Debug: Broken Scales
type Row = [string, number, string];
const CATCH: Row[][] = [
  [["Sea Star", 6, "ok"], ["Gull", 99, "bad"], ["Marlin", 4, "ok"], ["Tern", 5, "ok"], ["Puffin", 40, "bad"]],
  [["Pearl", 7, "ok"], ["Kelp", 8, "ok"], ["Storm", 120, "bad"], ["Coral", 6, "ok"], ["Breeze", 9, "ok"]],
  [["Otter", 3, "ok"], ["Mist", 50, "bad"], ["Wave", 4, "ok"], ["Pike", 2, "ok"], ["Drift", 77, "bad"], ["Shell", 3, "ok"]],
];
const honestAvg = (rows: Row[]) => {
  const ok = rows.filter((r) => r[2] === "ok");
  return Math.floor(ok.reduce((t, r) => t + r[1], 0) / ok.length);
};
/** the quay: Nano walks the honest average (the berth number) to the flag */
const BERTHS = CATCH.map((rows) => ({ moves: `E${honestAvg(rows)}`, vars: { rows }, out: [`average ${honestAvg(rows)}`] }));
const avgProg = (totalLine: string, divide: string) =>
  `total = 0\ncount = 0\nfor r in rows:\n    if r[2] == "ok":\n        count += 1\n${totalLine}\navg = total // ${divide}\nprint("average", avg)\nfor i in range(avg):\n    forward()`;
const INSIDE = "        total += r[1]";
const OUTSIDE = "    total += r[1]";

// ---------------------------------------------------------------- Boss: Reef Watch
// rule: ALERT when the MEDIAN sea temperature is 29 or more (a long warm spell), else OK
const REEF: Array<{ sea: Record<string, number>; moves: string; branch: { at: number; moves: string } }> = [
  // ALERT: a warm season, mean and median agree
  { sea: { Jan: 29, Feb: 30, Mar: 31, Apr: 32, May: 31, Jun: 30, Jul: 28 }, moves: "E3 N3", branch: { at: 3, moves: "S2" } },
  // OK: one hot outlier pulls the mean up to 29, the median stays 28
  { sea: { Mar: 27, Apr: 28, May: 35, Jun: 27, Jul: 28 }, moves: "E2 S3", branch: { at: 2, moves: "N2" } },
  // ALERT: one cold outlier pulls the mean down to 28, the median is 29
  { sea: { Jan: 29, Feb: 30, Mar: 29, Apr: 31, May: 30, Jun: 29, Jul: 20, Aug: 30, Sep: 29 }, moves: "E4 N2", branch: { at: 4, moves: "S3" } },
];
function reefLines(sea: Record<string, number>): string[] {
  const temps = Object.values(sea);
  const n = temps.length;
  const s = [...temps].sort((p, q) => p - q);
  const mean = Math.floor(temps.reduce((t, v) => t + v, 0) / n);
  const med = s[(n - 1) / 2];
  let hot = "";
  for (const k of Object.keys(sea)) if (hot === "" || sea[k] > sea[hot]) hot = k;
  return [
    `mean ${mean}`,
    `median ${med}`,
    `hottest ${hot}`,
    ...Object.entries(sea).map(([k, v]) => `${k} ${"*".repeat(v)}`),
    med >= 29 ? "ALERT" : "OK",
  ];
}
const reefMap = (r: (typeof REEF)[number]) => trail({ moves: r.moves, branches: [r.branch], vars: { sea: r.sea }, out: reefLines(r.sea) });
const REEF_STATS = (middle: string) =>
  `temps = list(sea.values())\nn = len(temps)\nmean = sum(temps) // n\nmed = ${middle}\nprint("mean", mean)\nprint("median", med)\nhot = ""\nfor m in sea:\n    if hot == "" or sea[m] > sea[hot]:\n        hot = m\nprint("hottest", hot)\nfor m in sea:\n    print(m, "*" * sea[m])`;
const REEF_RULE = (stat: string) =>
  `if ${stat} >= 29:\n    print("ALERT")\n    left()\nelse:\n    print("OK")\n    right()`;
const REEF_DRIVE = "while path_ahead():\n    forward()";

export const ISLAND_94: LevelDef[] = [
  {
    kind: "predict",
    title: "The Average Age Trick",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "A poster at the dock says: \"Our sailing club's average age is 28!\" Detective Nano checks the real ages. Read the program and type exactly what it prints.",
    learn:
      "The mean (sum // count) can be dragged far away by one outlier. The median, the middle value of the SORTED list, shows what is typical.",
    view: "py2",
    program: "ages = [12, 13, 13, 14, 90]\nprint(sum(ages) // len(ages))\ns = sorted(ages)\nprint(s[len(s) // 2])",
    ask: "output",
    heights: ["11111"],
    objects: ["E...F"],
    hints: [
      "There are two print lines, so the answer has two lines. Work out the first one, then the second.",
      "Line 2: add all five ages, then divide by 5 with // (it drops any remainder). Line 4: len(s) // 2 is the position of the middle item.",
      "The sum is 142 and 142 // 5 = 28. The sorted list is [12, 13, 13, 14, 90] and position 2 holds 13. So: 28, then 13.",
    ],
    ai: {
      title: "One number can hide the truth",
      body:
        "Four members are 12 to 14 years old and one is the 90-year-old founder, yet the mean says 28. Adverts, headlines and even AI chatbots can quote an average that is true but misleading. A good detective asks: which average, and are there outliers?",
      question: "Which number better describes a typical member of this club?",
      options: ["The mean, 28", "The median, 13", "The biggest age, 90"],
      answer: 1,
      why: "Most members are 12 to 14. The median ignores how extreme the 90 is, so it stays close to the typical age. The mean was pulled up by one outlier.",
    },
  },
  {
    kind: "code",
    title: "Late Ferry Log",
    tag: "Practice",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["list", "algo"],
    mission:
      "The ferry company says its boats are \"only a little late\". Each map gives `lists`: three lists of minutes late. For each list print its median: the middle value if the length is odd, or the TWO middle values (smaller first) if it is even. Then walk Nano to the flag.",
    learn:
      "To find a median, sort first. With n items, odd n: the middle is s[n // 2]. Even n: the two middle items are s[n // 2 - 1] and s[n // 2].",
    ...trails(
      { moves: "E4", vars: { lists: FERRY[0] }, out: FERRY[0].map(medianLine) },
      { moves: "E6", vars: { lists: FERRY[1] }, out: FERRY[1].map(medianLine) },
      { moves: "E3", vars: { lists: FERRY[2] }, out: FERRY[2].map(medianLine) },
    ),
    palette: ["F", "until"],
    par: 9,
    starter: `for xs in lists:\n    # print the median of xs\n    print(xs)\n${WALK}`,
    solution: `${MEDIAN_HEAD}\n    if n % 2 == 1:\n        print(s[n // 2])\n    else:\n        print(s[n // 2 - 1], s[n // 2])\n${WALK}`,
    mustFail: [
      // the mean instead of the median
      `for xs in lists:\n    print(sum(xs) // len(xs))\n${WALK}`,
      // forgot to sort: the middle of the list as written
      `for xs in lists:\n    s = xs\n    n = len(s)\n    if n % 2 == 1:\n        print(s[n // 2])\n    else:\n        print(s[n // 2 - 1], s[n // 2])\n${WALK}`,
      // one middle value even for even lengths
      `${MEDIAN_HEAD}\n    print(s[n // 2])\n${WALK}`,
    ],
    hints: [
      "Try [3, 1, 60, 2, 4] by hand: sorted it is [1, 2, 3, 4, 60], so the median is 3, not the mean of 14.",
      "Inside the loop: s = sorted(xs) and n = len(s). Then use n % 2 == 1 to tell odd lengths from even ones.",
      "Odd: print(s[n // 2]). Even: print(s[n // 2 - 1], s[n // 2]). After the loop: while not at_flag(): forward().",
    ],
    ai: {
      title: "Why the news uses the median",
      body:
        "Government statistics usually report MEDIAN household income, not the mean. A few very rich people can pull the mean far above what most families earn. When someone quotes a mean, ask whether a few outliers are bending it.",
      question: "Why do statisticians often prefer the median for incomes?",
      options: [
        "It is easier to type",
        "A few huge incomes pull the mean up, but barely move the median",
        "The median is always bigger",
      ],
      answer: 1,
      why: "The median only cares about the middle position, so a handful of billionaires can't drag it upwards. It tells you what a typical family earns.",
    },
  },
  {
    kind: "code",
    title: "Dice in the Fog",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["list", "algo", "string"],
    mission:
      "Sailors bet on dice while the fog rolls in. Nano rolls a fair die 120 times with a pseudo-random generator: x = (a * x + c) % m, starting from x = seed, and the face is x % 6 + 1. Count each face, print a bar chart (face, then one * per roll), then print \"expected\" and the exact expected count. Then walk to the flag.",
    learn:
      "Chance is not exact. Each face has an exact probability of 1/6, so in 120 rolls we EXPECT 120 // 6 = 20 of each, but real rolls wobble around 20. The more rolls you make, the closer each face's share gets to 1/6.",
    ...trails(
      { moves: "E3", vars: { seed: 7, ...LCG }, out: diceLines(7) },
      { moves: "E5", vars: { seed: 2024, ...LCG }, out: diceLines(2024) },
      { moves: "E2", vars: { seed: 1234, ...LCG }, out: diceLines(1234) },
    ),
    palette: ["F", "until"],
    par: 10,
    starter:
      "x = seed\ncounts = [0, 0, 0, 0, 0, 0]\nfor i in range(120):\n    x = (a * x + c) % m\n    face = x % 6 + 1\n    # count this face\n# print one bar per face, then the expected count\nwhile not at_flag():\n    forward()",
    solution: `${DICE_HEAD}\nfor f in range(6):\n    print(f + 1, "*" * counts[f])\nprint("expected", 120 // 6)\n${WALK}`,
    mustFail: [
      // assumes chance is exact: every bar drawn at the expected 20
      `for f in range(6):\n    print(f + 1, "*" * 20)\nprint("expected", 120 // 6)\n${WALK}`,
      // takes one face's lucky count as the "expected" value
      `${DICE_HEAD}\nfor f in range(6):\n    print(f + 1, "*" * counts[f])\nprint("expected", counts[0])\n${WALK}`,
    ],
    hints: [
      "Keep a list of 6 counters. A face from 1 to 6 lives at index face - 1, which is just x % 6.",
      "In the loop: counts[x % 6] += 1. Then for f in range(6): print the face f + 1 and \"*\" * counts[f].",
      "After the chart: print(\"expected\", 120 // 6). The bars won't all be 20, and that's normal for chance.",
    ],
    ai: {
      title: "Small samples, big claims",
      body:
        "Headlines like \"7 out of 10 people prefer...\" can come from asking just 10 people. With small samples, results jump around by chance, just like your dice bars. Fake statistics often hide how small or biased the sample was.",
      question: "A coin lands heads 7 times in 10 flips. What can you say?",
      options: [
        "The coin is definitely unfair",
        "Not much yet: 10 flips is a small sample, and chance wobbles a lot",
        "The next flip must be tails",
      ],
      answer: 1,
      why: "A fair coin gives 7 or more heads in 10 flips about 17% of the time. You need many more flips before you can call it unfair. And coins have no memory, so tails is not \"due\".",
    },
  },
  {
    kind: "code",
    title: "Broken Scales",
    tag: "Debug",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["list", "logic"],
    mission:
      "Each boat reports [name, crates of fish, status]. Some scales are broken and their rows say \"bad\". The dock master parks the crane at the berth number equal to the honest average catch of the \"ok\" boats, and Nano walks there. The program has TWO bugs. Fix both!",
    learn:
      "Clean the data before you average it: only add the valid rows, and divide by how many valid rows you counted, not by the length of the whole list.",
    ...trails(BERTHS[0], ...BERTHS.slice(1)),
    palette: ["F", "rep", "if"],
    par: 10,
    starter: avgProg(OUTSIDE, "len(rows)"),
    solution: avgProg(INSIDE, "count"),
    mustFail: [
      // only the indentation fixed: still divides by every row
      avgProg(INSIDE, "len(rows)"),
      // only the divisor fixed: still adds the broken readings
      avgProg(OUTSIDE, "count"),
    ],
    hints: [
      "Add print(total, count) before the average and compare with the map's data. Which rows were added to total?",
      "Look at line 6: is it inside the if, or does it run for every row? Then look at line 7: does len(rows) count only the ok boats?",
      "Indent line 6 under the if (8 spaces) so only ok rows add to total, and change line 7 to avg = total // count.",
    ],
    ai: {
      title: "Garbage in, garbage out",
      body:
        "Two broken readings (99 and 40) turned an honest average of 5 into 30. Chatbots can do something similar: they sometimes invent a statistic, with a source that does not exist. A number is only as good as the data and the method behind it.",
      question: "A chatbot tells you \"73% of teens sleep less than 6 hours\" with no source. What is the best move?",
      options: [
        "Share it, it sounds scientific",
        "Look for the original study before you trust or share it",
        "Ask the chatbot to repeat it, then it must be true",
      ],
      answer: 1,
      why: "AI models can produce confident numbers that are made up. Checking the original source (who measured, how many, when) is how you spot fake statistics.",
    },
  },
  {
    kind: "code",
    title: "Reef Watch",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["dict", "list", "algo", "logic"],
    mission:
      "Boss case! The dict `sea` maps months to sea temperatures (whole degrees C; every log has an odd number of months). Print \"mean\" with the whole-number mean (use //), \"median\" with the median, then \"hottest\" with the hottest month, then a bar chart: each month and one * per degree. Rangers' rule: ALERT if the MEDIAN is 29 or more, else OK. Print it, then ALERT turns left to the warning buoy, OK turns right to the calm buoy. Walk to the end.",
    learn:
      "A data detective reports several numbers, draws an honest chart and then decides with a clear rule. Base the rule on the median, so one freak month can't trigger or hide an alert.",
    ...reefMap(REEF[0]),
    tests: [reefMap(REEF[1]), reefMap(REEF[2])],
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 23,
    solution: `${REEF_STATS("sorted(temps)[n // 2]")}\n${REEF_DRIVE}\n${REEF_RULE("med")}\n${REEF_DRIVE}`,
    mustFail: [
      // the rule uses the mean, so outliers flip the decision
      `${REEF_STATS("sorted(temps)[n // 2]")}\n${REEF_DRIVE}\n${REEF_RULE("mean")}\n${REEF_DRIVE}`,
      // the "median" of the unsorted list
      `${REEF_STATS("temps[n // 2]")}\n${REEF_DRIVE}\n${REEF_RULE("med")}\n${REEF_DRIVE}`,
    ],
    hints: [
      "Start with temps = list(sea.values()) and n = len(temps). Mean and median work just like in the earlier levels.",
      "For the hottest month, keep hot = \"\" and loop: for m in sea, if hot == \"\" or sea[m] > sea[hot], then hot = m. The chart is print(m, \"*\" * sea[m]).",
      "Walk with while path_ahead(): forward(). Then if med >= 29: print(\"ALERT\") and left(), else print(\"OK\") and right(). Walk again to the end.",
    ],
    ai: {
      title: "Charts that lie",
      body:
        "Your bars start at zero, so 28 and 30 look almost the same, which is honest. A misleading chart might start its axis at 27, making 30 look three times bigger than 28. Others cherry-pick only the hottest months. Always check the axis and what was left out.",
      question: "A news chart of sea temperatures starts its axis at 27 degrees, not 0. What does that do?",
      options: [
        "Makes small differences look huge",
        "Makes the numbers more accurate",
        "Nothing, the axis never matters",
      ],
      answer: 0,
      why: "Cutting off the bottom of the axis stretches tiny gaps into giant ones. Sometimes zooming in is fair, but the chart must say so clearly, or it misleads.",
    },
  },
];
