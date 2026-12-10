// Island 136 "Chance Cliffs" (Y1, island 12 of 13: University Year 1: Foundations of Computer Science).
// Topic: Probability: sample spaces, conditional probability, Bayes, expected value and simulation with a given random generator
// Strands: MTH, DAT, AI. Theme: meadow. Full brief: docs/botopia-islands.json ("136").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a loop lists both dice outcomes and counts sums of 7. Predict the fraction (reduced with your gcd).
//   2. Practice (py2, write-program): From a table of 2 features, print P(A given B) as a reduced fraction for 3 questions.
//   3. Twist (py2, write-program): A test is 99% sensitive and 95% specific, disease rate 1 in 100: print P(ill given positive) as a fraction and as per-thousand.
//   4. Debug (py2, fix-bug): An expected-winnings function forgets to weight by probability and divides by the wrong total. Fix it; answers are reduced fractions.
//   5. Boss (py2, mini-project): For 3 cliff routes with risk tables, print the expected time of each (fraction), simulate 200 climbs with the given LCG, and Nano takes the best route.
// Notes: every answer is an exact reduced fraction "a/b", reduced with a hand-written Euclid gcd (a revisit of
// Modulo Moorings). The Practice table changes per map (spam/link, flu/fever, rain/clouds), so the same
// conditional-probability code must work for any two features. The Twist map's turn depends on the Bayes
// answer: right (calm path) when P(ill | positive) is under one half, left (clinic path) otherwise. The Boss
// uses the Park-Miller "minimal standard" generator (seed * 16807 % (2**31 - 1)); on map 1 its 200 climbs make
// the wrong route LOOK fastest, so a program that trusts the simulation over the exact expected value loses.
import type { LevelDef, Pal, PyData } from "../levels.ts";
import { grid, trails, type TrailSpec } from "./trail.ts";

const gcdN = (a: number, b: number): number => (b === 0 ? a : gcdN(b, a % b));
const frac = (a: number, b: number) => {
  const g = gcdN(a, b);
  return `${a / g}/${b / g}`;
};

const GCD = "def gcd(a, b):\n    while b > 0:\n        a, b = b, a % b\n    return a";
const PAL: Pal[] = ["F", "L", "R", "rep", "ifelse", "fn"];

// ---------------------------------------------------------------- 1. Tutorial: two dice

const DICE =
  `${GCD}\n\noutcomes = 0\nsevens = 0\nfor red in range(1, 7):\n    for blue in range(1, 7):\n        outcomes += 1\n        if red + blue == 7:\n            sevens += 1\n` +
  'print(outcomes)\nprint(sevens)\ng = gcd(sevens, outcomes)\nprint(f"{sevens // g}/{outcomes // g}")';

// ---------------------------------------------------------------- 2. Practice: a two-feature table

interface Table {
  dir: "E" | "S" | "N";
  /** the two feature names: a is the outcome, b the clue */
  a: string;
  b: string;
  /** how many rows have (a, b) = (T, T), (T, F), (F, T), (F, F) */
  counts: [number, number, number, number];
  /** questions [A column, A value, B column, B value]: print P(A = value given B = value) */
  questions: Array<[string, boolean, string, boolean]>;
}
const TABLES: Table[] = [
  {
    dir: "E",
    a: "spam",
    b: "link",
    counts: [4, 1, 2, 5],
    questions: [["spam", true, "link", true], ["link", true, "spam", true], ["spam", true, "link", false]],
  },
  {
    dir: "S",
    a: "flu",
    b: "fever",
    counts: [3, 1, 2, 4],
    questions: [["flu", true, "fever", true], ["fever", true, "flu", true], ["flu", true, "fever", false]],
  },
  {
    dir: "N",
    a: "rain",
    b: "clouds",
    counts: [6, 1, 3, 5],
    questions: [["rain", true, "clouds", true], ["clouds", true, "rain", true], ["rain", false, "clouds", true]],
  },
];
/** the rows of a table, dealt out round-robin from the four groups so they are mixed, not sorted */
function rowsOf(t: Table): Array<Record<string, boolean>> {
  const kinds: Array<[boolean, boolean]> = [[true, true], [true, false], [false, true], [false, false]];
  const left = [...t.counts];
  const rows: Array<Record<string, boolean>> = [];
  while (left.some((n) => n > 0))
    kinds.forEach(([av, bv], k) => {
      if (left[k] > 0) {
        left[k]--;
        rows.push({ [t.a]: av, [t.b]: bv });
      }
    });
  return rows;
}
const table = (t: Table): TrailSpec => {
  const rows = rowsOf(t);
  const out = t.questions.map(([ac, av, bc, bv]) => {
    const given = rows.filter((r) => r[bc] === bv);
    return frac(given.filter((r) => r[ac] === av).length, given.length);
  });
  return { moves: `${t.dir}${t.questions.length}`, vars: { rows: rows as PyData, questions: t.questions as PyData }, out };
};
const PRACTICE = (o: { swap?: boolean; joint?: boolean; raw?: boolean } = {}) =>
  `${GCD}\n\nfor a_col, a_val, b_col, b_val in questions:\n    given = 0\n    both = 0\n    for row in rows:\n` +
  (o.joint
    ? "        given += 1\n        if row[b_col] == b_val and row[a_col] == a_val:\n            both += 1\n"
    : o.swap
      ? "        if row[a_col] == a_val:\n            given += 1\n            if row[b_col] == b_val:\n                both += 1\n"
      : "        if row[b_col] == b_val:\n            given += 1\n            if row[a_col] == a_val:\n                both += 1\n") +
  (o.raw ? '    print(f"{both}/{given}")\n' : '    g = gcd(both, given)\n    print(f"{both // g}/{given // g}")\n') +
  "    forward()";

// ---------------------------------------------------------------- 3. Twist: Bayes and the screening test

interface Test {
  /** the way Nano faces at the start (the turn is still right = calm, left = clinic) */
  dir: "E" | "S";
  sens: number;
  spec: number;
  ill: number;
  people: number;
}
const TESTS: Test[] = [
  { dir: "E", sens: 99, spec: 95, ill: 1, people: 100 },
  { dir: "E", sens: 90, spec: 80, ill: 1, people: 2 },
  { dir: "S", sens: 80, spec: 90, ill: 1, people: 20 },
];
const screening = (t: Test): TrailSpec => {
  const truePos = t.sens * t.ill;
  const total = truePos + (100 - t.spec) * (t.people - t.ill);
  const perK = Math.floor((truePos * 1000) / total);
  const right = { E: "S", S: "W" }[t.dir],
    left = { E: "N", S: "E" }[t.dir];
  const { dir: _dir, ...vars } = t;
  return { moves: `${t.dir}2 ${perK < 500 ? right : left}2`, vars, out: [frac(truePos, total), String(perK)] };
};
const TWIST = (o: { truePos?: string; falsePos?: string } = {}) =>
  `${GCD}\n\ntrue_pos = ${o.truePos ?? "sens * ill"}\nfalse_pos = ${o.falsePos ?? "(100 - spec) * (people - ill)"}\ntotal = true_pos + false_pos\n` +
  'g = gcd(true_pos, total)\nprint(f"{true_pos // g}/{total // g}")\nper_thousand = true_pos * 1000 // total\nprint(per_thousand)\nforward()\nforward()\nif per_thousand < 500:\n    right()\nelse:\n    left()\nforward()\nforward()';

// ---------------------------------------------------------------- 4. Debug: the prize wheels

interface Fair {
  dir: "E" | "S" | "W";
  price: number;
  /** each wheel is a list of [coins, sectors] */
  games: Array<Array<[number, number]>>;
}
const FAIRS: Fair[] = [
  {
    dir: "E",
    price: 3,
    games: [[[0, 5], [5, 2], [20, 1]], [[1, 6], [10, 1], [2, 3]], [[4, 3], [2, 1]]],
  },
  {
    dir: "S",
    price: 2,
    games: [[[0, 3], [6, 1]], [[3, 2], [1, 2], [0, 1]], [[10, 1], [1, 4]], [[2, 3], [5, 1]]],
  },
  {
    dir: "W",
    price: 5,
    games: [[[50, 1], [0, 9]], [[8, 2], [4, 2]], [[0, 4], [30, 1]], [[6, 1], [5, 1]]],
  },
];
const fair = (f: Fair): TrailSpec => {
  let good = 0;
  const out = f.games.map((w) => {
    const num = w.reduce((t, [c, s]) => t + c * s, 0);
    const den = w.reduce((t, [, s]) => t + s, 0);
    if (num > f.price * den) good++;
    return frac(num, den);
  });
  return { moves: `${f.dir}${good}`, vars: { price: f.price, games: f.games as PyData }, out };
};
const DEBUG = (weight: string, divide: string) =>
  `${GCD}\n\ndef expected(wheel):\n    total = 0\n    ways = 0\n    for coins, sectors in wheel:\n        total += ${weight}\n        ways += sectors\n    return total, ${divide}\n\n` +
  'for wheel in games:\n    num, den = expected(wheel)\n    g = gcd(num, den)\n    print(f"{num // g}/{den // g}")\n    if num > price * den:\n        forward()';

// ---------------------------------------------------------------- 5. Boss: the three cliff routes

interface Cliff {
  /** routes 0 (west), 1 (north), 2 (east); each a risk table of [minutes, ways] */
  routes: Array<Array<[number, number]>>;
  seed: number;
  /** ledges on routes 0, 1, 2 (the best route always has 3; the others are dead ends) */
  len: [number, number, number];
}
const CLIFFS: Cliff[] = [
  // the exact answer picks route 2 (30 minutes), but with seed 7 the 200 climbs make route 1 look faster (153/5 vs 31)
  { routes: [[[20, 6], [35, 3], [80, 1]], [[15, 7], [60, 2], [120, 1]], [[25, 8], [50, 2]]], seed: 7, len: [3, 3, 3] },
  { routes: [[[30, 9], [90, 1]], [[20, 5], [40, 4], [45, 1]], [[10, 6], [70, 3], [100, 1]]], seed: 42, len: [2, 3, 1] },
  // an unweighted average of the minutes would pick route 0 here; the weighted one picks route 2
  { routes: [[[40, 4], [45, 1]], [[25, 3], [50, 1], [90, 1]], [[20, 8], [30, 1], [200, 1]]], seed: 2, len: [3, 2, 3] },
];
const cliff = (c: Cliff) => {
  let seed = c.seed;
  const exact: number[] = [];
  const out = c.routes.map((r, i) => {
    const num = r.reduce((t, [m, w]) => t + m * w, 0);
    const den = r.reduce((t, [, w]) => t + w, 0);
    let sim = 0;
    for (let k = 0; k < 200; k++) {
      seed = (seed * 16807) % 2147483647; // stays below 2**53, so JS numbers are exact
      let x = seed % den;
      for (const [m, w] of r) {
        if (x < w) {
          sim += m;
          break;
        }
        x -= w;
      }
    }
    exact.push(num / den);
    return `${i} ${frac(num, den)} ${frac(sim, 200)}`;
  });
  const best = exact.indexOf(Math.min(...exact));
  if (c.len[best] !== 3) throw new Error("i136: the best route must have 3 ledges");
  // a T of cliff ledges: Nano at the foot (row 3, column 3) facing north
  const rows = ["#######", "#######", "#######", "###S###"].map((r) => [...r]);
  for (let k = 1; k <= c.len[0]; k++) rows[3][3 - k] = ".";
  for (let k = 1; k <= c.len[1]; k++) rows[3 - k][3] = ".";
  for (let k = 1; k <= c.len[2]; k++) rows[3][3 + k] = ".";
  const [fz, fx] = [
    [3, 0],
    [0, 3],
    [3, 6],
  ][best];
  rows[fz][fx] = "F";
  return grid(rows.map((r) => r.join("")), "N", { out, vars: { routes: c.routes as PyData, seed: c.seed } });
};
const RAND = "def rand(n):              # the cliff's generator (Park-Miller): keep it as it is\n    global seed\n    seed = seed * 16807 % 2147483647\n    return seed % n";
const FRAC = 'def frac(a, b):\n    g = gcd(a, b)\n    return f"{a // g}/{b // g}"';
const BOSS = (o: { unweighted?: boolean; bySim?: boolean; evenPick?: boolean } = {}) =>
  `${RAND}\n\n${GCD}\n\n${FRAC}\n\nscores = []\nfor i in range(len(routes)):\n    route = routes[i]\n    num = 0\n    den = 0\n    for minutes, ways in route:\n` +
  (o.unweighted ? "        num += minutes\n        den += 1\n" : "        num += minutes * ways\n        den += ways\n") +
  `    sim = 0\n    for climb in range(200):\n        r = rand(${o.evenPick ? "len(route)" : "den"})\n` +
  (o.evenPick
    ? "        sim += route[r][0]\n"
    : "        for minutes, ways in route:\n            if r < ways:\n                sim += minutes\n                break\n            r -= ways\n") +
  `    print(i, frac(num, den), frac(sim, 200))\n    scores.append(${o.bySim ? "sim / 200" : "num / den"})\nbest = scores.index(min(scores))\nif best == 0:\n    left()\nelif best == 2:\n    right()\nfor step in range(3):\n    forward()`;

export const ISLAND_136: LevelDef[] = [
  {
    kind: "predict",
    title: "Thirty-Six Ways",
    tag: "Tutorial",
    theme: "meadow",
    mission:
      "Welcome to Chance Cliffs, where every path is a gamble. Before you climb, learn to count chances exactly. The program rolls a red die and a blue die in every possible way, counts the outcomes whose sum is 7, and prints the chance as a fraction reduced with gcd. Type exactly what it prints.",
    learn:
      "A sample space lists every possible outcome. When all outcomes are equally likely, P(event) = outcomes in the event / all outcomes, reduced by dividing both by their gcd.",
    view: "py2",
    program: DICE,
    ask: "output",
    heights: ["1111111", "1111111", "1111111"],
    objects: ["....H..", "E.....F", "..H...."],
    hints: [
      "The outer loop runs 6 times and the inner loop runs 6 times for each of those, so outcomes counts every (red, blue) pair once.",
      "Which pairs sum to 7? (1, 6), (2, 5), (3, 4) ... keep going until red is 6. Red 3 with blue 4 and red 4 with blue 3 are different outcomes.",
      "There are 6 sevens out of 36 outcomes. gcd(6, 36) is 6, so the last line is the fraction with both numbers divided by 6. Three lines are printed in all.",
    ],
    ai: {
      title: "The filter that counts words",
      body:
        "In 2002 Paul Graham's essay \"A Plan for Spam\" made Bayesian spam filters popular. The filter counts how often each word appears in spam and in normal mail you have already sorted, and turns those counts into probabilities. Your own mail is its sample space.",
      question: "Why does a word-counting spam filter get better the more mail you mark as spam or not spam?",
      options: [
        "Each marked message adds to the counts, so the probabilities get closer to the truth",
        "Marking mail makes the spammers stop sending",
        "The filter only works after exactly 36 messages",
      ],
      answer: 0,
      why: "The filter's probabilities are fractions of counts. More labelled examples make those fractions more reliable, just as counting all 36 dice outcomes gives the exact chance of a 7.",
    },
  },
  {
    kind: "code",
    title: "Given the Clue",
    tag: "Practice",
    theme: "meadow",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["dict", "list", "logic"],
    mission:
      "The cliff post office keeps a table: rows is a list of dictionaries with two True / False features (on map 1, \"spam\" and \"link\"). Each question [a_col, a_val, b_col, b_val] asks for P(a_col is a_val GIVEN b_col is b_val). Print each answer as a reduced fraction like 2/3, and climb one ledge per question. The features change on the other maps, so read them from the question.",
    learn:
      "P(A given B) = rows where A and B are both true / rows where B is true. The clue B shrinks the sample space to its own rows. P(A given B) and P(B given A) are usually different numbers.",
    ...trails(table(TABLES[0]), table(TABLES[1]), table(TABLES[2])),
    palette: PAL,
    par: 15,
    starter: `${GCD}\n\nfor a_col, a_val, b_col, b_val in questions:\n    # count the rows where row[b_col] == b_val (the clue)\n    # and, among those, the rows where row[a_col] == a_val too\n    # print the reduced fraction, then climb\n    forward()`,
    solution: PRACTICE(),
    mustFail: [PRACTICE({ swap: true }), PRACTICE({ joint: true }), PRACTICE({ raw: true })],
    hints: [
      "Only the rows that match the clue (b_col is b_val) count. Throw the other rows away first, then look at the event inside what is left.",
      "Keep two counters per question: given (rows where row[b_col] == b_val) and both (those rows where row[a_col] == a_val as well). The answer is both / given.",
      'Inside the row loop:  if row[b_col] == b_val:  given += 1  and then  if row[a_col] == a_val: both += 1.  After it: g = gcd(both, given), print(f"{both // g}/{given // g}"), forward().',
    ],
    ai: {
      title: "Most spam has links, but...",
      body:
        "Mixing up P(A given B) with P(B given A) is so common it has a name: the confusion of the inverse. On map 1, 4 of the 5 spam emails have a link, but only 4 of the 6 emails with a link are spam. In courts the same mistake is called the prosecutor's fallacy.",
      question: "Almost all spam contains a link. What does that tell you about an email with a link?",
      options: [
        "It is almost certainly spam",
        "Not much on its own: you also need how many normal emails have links",
        "It is certainly not spam",
      ],
      answer: 1,
      why: "P(link given spam) is high, but P(spam given link) also depends on how many normal emails carry links. Good filters combine many clues instead of trusting one.",
    },
  },
  {
    kind: "code",
    title: "The 99% Test",
    tag: "Twist",
    theme: "meadow",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["var", "print", "logic"],
    mission:
      "The cliff clinic has a test that is sens% sensitive (it is positive for sens of every 100 ill climbers) and spec% specific (it is negative for spec of every 100 healthy ones). Out of every people climbers, ill are really ill. Nano tested positive! Print P(ill given positive) as a reduced fraction, then as a whole number per thousand (rounded down). Climb 2 ledges, turn right to the calm path if the answer is under 500 per thousand, else left to the clinic, and climb 2 more.",
    learn:
      "Bayes' rule: P(ill given positive) = true positives / all positives. With a rare illness, the few false positives from the huge healthy group can outnumber the true positives, so most positive results of a 99% sensitive test can still be false alarms.",
    ...trails(screening(TESTS[0]), screening(TESTS[1]), screening(TESTS[2])),
    palette: PAL,
    par: 19,
    starter: `${GCD}\n\n# out of every 100 tests per group:\n# true positives come from the ill group, false positives from the healthy group\ntrue_pos = 0\nfalse_pos = 0\n# print P(ill given positive) as a reduced fraction, then per thousand (rounded down)\n# climb 2, turn (right if under 500 per thousand, else left), climb 2`,
    solution: TWIST(),
    mustFail: [
      TWIST({ truePos: "sens", falsePos: "100 - sens" }),
      TWIST({ falsePos: "spec * (people - ill)" }),
      TWIST({ truePos: "sens", falsePos: "100 - spec" }),
    ],
    hints: [
      "Imagine people climbers all take the test. Some are ill and test positive; some are healthy and still test positive. Nano is one of ALL the positives.",
      "Ill and positive: sens * ill. Healthy and positive: (100 - spec) * (people - ill), because the test wrongly says positive for 100 - spec of every 100 healthy climbers.",
      'total = true_pos + false_pos. Print the reduced true_pos / total, then true_pos * 1000 // total. On map 1 that is 99 out of 594, which reduces to 1/6, or 166 per thousand.',
    ],
    ai: {
      title: "Why screening needs a second test",
      body:
        "The base rate is how common an illness is, and ignoring it is called the base rate fallacy. When an illness is rare, most positive results from a mass screening are false alarms, even with a good test. That is why a positive screening result is usually followed by a second, different test before anyone is diagnosed.",
      question: "A 99% sensitive, 95% specific test comes back positive for a disease 1 in 100 people have. Roughly how likely is the person ill?",
      options: ["About 99%", "About 95%", "About 17%"],
      answer: 2,
      why: "In 10,000 people, 100 are ill and 99 test positive, but 5% of the 9,900 healthy people (495) also test positive. 99 out of 594 is 1/6, about 17%.",
    },
  },
  {
    kind: "code",
    title: "Wonky Prize Wheels",
    tag: "Debug",
    theme: "meadow",
    night: true,
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["tuple", "param", "algo"],
    mission:
      "At the cliff-top fair, each prize wheel in games is a list of [coins, sectors]: that many equal sectors pay that many coins. A ticket costs price coins. The program should print each wheel's expected winnings as a reduced fraction, and Nano climbs one ledge for each wheel that pays MORE than the ticket on average. But expected() gets every wheel wrong. Two bugs: find and fix both.",
    learn:
      "Expected value = sum of (value x its probability). With equal sectors that is sum(coins x sectors) / total sectors. A plain average of the prizes forgets that some prizes are much likelier than others.",
    ...trails(fair(FAIRS[0]), fair(FAIRS[1]), fair(FAIRS[2])),
    palette: PAL,
    par: 17,
    starter: DEBUG("coins", "len(wheel)"),
    solution: DEBUG("coins * sectors", "ways"),
    mustFail: [DEBUG("coins * sectors", "len(wheel)"), DEBUG("coins", "ways")],
    hints: [
      "Work out wheel 1 on map 1 by hand: 8 sectors, five pay 0, two pay 5, one pays 20. What should the average win per spin be? Compare it with what the program prints.",
      "Each prize must count once for every sector that pays it, so it needs weighting by sectors. And ways is added up but never used: what is the total number of equally likely outcomes?",
      "Fix  total += coins  to  total += coins * sectors,  and  return total, len(wheel)  to  return total, ways.  Map 1, wheel 1 should then print 15/4.",
    ],
    ai: {
      title: "Which mistake costs more?",
      body:
        "A spam filter can make two kinds of mistake: a false positive sends a real email to the junk folder, and a false negative lets spam into your inbox. Weighting each mistake by how often it happens and how much it hurts is an expected-cost calculation, just like these wheels.",
      question: "For your own email, which mistake should the filter avoid most?",
      options: ["Hiding a real email in junk", "Letting some spam through", "Both are equally bad"],
      answer: -1,
      whyEach: [
        "Many people choose this: a missed job offer or school message can cost far more than deleting a few spam emails, so filters are usually tuned to be careful about junking.",
        "Fair if your inbox is flooded: spam wastes time and some of it is phishing. Stricter filters catch more, but they also hide more real mail.",
        "A reasonable start, but in practice the costs differ, and the expected cost depends on both the chance and the price of each mistake.",
      ],
      why: "No filter is perfect, so designers choose which errors to accept. Expected value turns 'how likely' and 'how bad' into one number to compare.",
    },
  },
  {
    kind: "code",
    title: "Three Ways Up",
    tag: "Boss",
    theme: "meadow",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["list", "tuple", "float", "algo"],
    py2Limits: { ticks: 200000 },
    mission:
      "Boss! Three routes lead up the cliff: route 0 goes west (left), route 1 straight north, route 2 east (right). routes[i] is a risk table of [minutes, ways]: out of all the ways, that many end in that climbing time. For each route print i, its exact expected time as a reduced fraction, and the average of 200 simulated climbs as a reduced fraction of 200. Simulate route 0 first, then 1, then 2, with ONE call r = rand(total ways) per climb, walking down the table until r < ways. Then Nano takes the route with the smallest EXACT expected time and climbs 3 ledges.",
    learn:
      "A simulation estimates an expected value by averaging many random trials, and it gets closer as the trials grow. It is still only an estimate: when you can compute the exact expected value, decide with that.",
    ...cliff(CLIFFS[0]),
    tests: [cliff(CLIFFS[1]), cliff(CLIFFS[2])],
    palette: PAL,
    par: 36,
    starter: `${RAND}\n\n${GCD}\n\n${FRAC}\n\nscores = []\nfor i in range(len(routes)):\n    route = routes[i]\n    # 1. exact: sum of minutes * ways, over the total ways\n    # 2. simulate 200 climbs: r = rand(total ways), walk the table until r < ways\n    # 3. print(i, frac(exact), frac(simulated total, 200)) and remember the exact time\n# turn to the best route (0 left, 1 straight, 2 right) and climb 3 ledges`,
    solution: BOSS(),
    mustFail: [BOSS({ bySim: true }), BOSS({ unweighted: true }), BOSS({ evenPick: true })],
    hints: [
      "Do one route at a time: num = sum of minutes * ways, den = sum of ways. The exact expected time is num / den, printed with frac(num, den).",
      "For one climb: r = rand(den). Then for minutes, ways in route: if r < ways, this climb took minutes (add them and break); otherwise r -= ways and try the next row.",
      "Keep scores.append(num / den) for every route, then best = scores.index(min(scores)). On map 1 the simulation makes route 1 look fastest, but the exact numbers say route 2: left() for 0, right() for 2, then forward() 3 times.",
    ],
    ai: {
      title: "Monte Carlo",
      body:
        "In 1946 the mathematician Stanislaw Ulam, recovering from an illness and playing solitaire, wondered if he could estimate his chance of winning by just playing many games. With John von Neumann he turned the idea into the Monte Carlo method, named after the casino. Today it is used for weather, finance and training AI.",
      question: "A simulation's typical error shrinks like 1 / square root of the number of trials. How many trials halve the error of 200 climbs?",
      options: ["400", "800", "40,000"],
      answer: 1,
      why: "To halve 1 / sqrt(n), n must grow 4 times: 200 x 4 = 800. That slow improvement is why an exact answer, when you can get one, beats more simulation.",
    },
  },
];
