// Island 161 "Confusion Cove" (Y3, island 10 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Evaluating models: confusion matrices, precision, recall, overfitting, cross-validation and fairness metrics
// Strands: AI, DAT, IMP. Theme: harbor. Full brief: docs/botopia-islands.json ("161").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: 10 labels and predictions. Predict the 4 cells.
//   2. Practice (py2, write-program): Print precision and recall as reduced fractions for a spam filter on 3 datasets.
//   3. Twist (py2, write-program): kNN with k = 1 vs k = 7: print train and test accuracy (integers out of 100).
//   4. Debug (py2, fix-bug): The model is tested on data it trained on, and recall divides by predicted positives. Fix both.
//   5. Boss (py2, mini-project): For a loan model on word-list data (cap raised to 200 items), print error rates per group and whether the gap exceeds 10 points; the AI card asks what should happen next.
//
// Notes on the briefs:
// - The Debug level is where the objective "run k-fold cross-validation" lives: the starter already does 5-fold
//   cross-validation, but its training set still contains the test fold (the leak), and recall divides by the
//   predicted positives. Both bugs together print a perfect 100 / 100.
// - The Boss's records are one text per applicant ("hill approve repaid"), split into words. Two of its maps have
//   more than 200 records, so the level raises the list size limit (py2Limits.size) above the default 200.
// - All levels use py2Mode "uni" so math.gcd can be imported and the float-division mistakes print "0.75" and lose.
import type { LevelDef } from "../levels.ts";
import { grid, trail } from "./trail.ts";

// ---------------------------------------------------------------- shared code
const ROAD = "while not at_flag():\n    if not path_ahead():\n        if path_left():\n            left()\n        else:\n            right()\n    forward()";
const WALK = "while not at_flag():\n    forward()";

// ---------------------------------------------------------------- level 1: the four cells
const CELLS_PROGRAM =
  'leaky = [1, 0, 1, 1, 0, 0, 1, 0, 0, 1]\nalarm = [1, 0, 0, 1, 1, 0, 1, 0, 0, 0]\ntp = fp = fn = tn = 0\nfor i in range(len(leaky)):\n    if alarm[i] == 1 and leaky[i] == 1:\n        tp += 1\n    elif alarm[i] == 1:\n        fp += 1\n    elif leaky[i] == 1:\n        fn += 1\n    else:\n        tn += 1\nprint("TP", tp, "FP", fp)\nprint("FN", fn, "TN", tn)';

// ---------------------------------------------------------------- level 2: spam filter
const COUNT_SPAM =
  'tp = fp = fn = 0\nfor i in range(len(truth)):\n    if guess[i] == "spam" and truth[i] == "spam":\n        tp += 1\n    elif guess[i] == "spam":\n        fp += 1\n    elif truth[i] == "spam":\n        fn += 1';
const FRAC_OK = "def frac(a, b):\n    g = math.gcd(a, b)\n    return str(a // g) + \"/\" + str(b // g)";
const FRAC_RAW = 'def frac(a, b):\n    g = math.gcd(a, b)\n    return str(a) + "/" + str(b)';
const FRAC_FLOAT = "def frac(a, b):\n    g = math.gcd(a, b)\n    return str(a / b)";
const PR = (p: string, r: string) => `print("precision", frac(tp, ${p}))\nprint("recall", frac(tp, ${r}))`;

// ---------------------------------------------------------------- level 3: kNN, k = 1 vs k = 7
const PREDICT = (near: string) =>
  `def predict(x, y, k):\n${near}\n    votes = [train[i][2] for d, i in near[:k]]\n    if votes.count("sail") * 2 > k:\n        return "sail"\n    return "stay"`;
const NEAR_OK = "    near = sorted([((x - p[0]) ** 2 + (y - p[1]) ** 2, i) for i, p in enumerate(train)])";
const NEAR_UNSORTED = "    near = [((x - p[0]) ** 2 + (y - p[1]) ** 2, i) for i, p in enumerate(train)]";
const SCORE = (pct: string) =>
  `def score(points, k):\n    good = 0\n    for p in points:\n        if predict(p[0], p[1], k) == p[2]:\n            good += 1\n    return ${pct}`;
const KS = 'for k in [1, 7]:\n    print("k", k, "train", score(train, k), "test", score(test, k))';

// ---------------------------------------------------------------- level 4: leaky cross-validation
const CV = (train: string, recallDen: string) =>
  `tp = fp = fn = tn = 0\nfor f in range(5):\n    test = [b for i, b in enumerate(boats) if i % 5 == f]\n    train = ${train}\n    for x, real in test:\n        best = 999\n        guess = 0\n        for a, lab in train:\n            if abs(a - x) < best:\n                best = abs(a - x)\n                guess = lab\n        if guess == 1 and real == 1:\n            tp += 1\n        elif guess == 1:\n            fp += 1\n        elif real == 1:\n            fn += 1\n        else:\n            tn += 1\nprint("accuracy", 100 * (tp + tn) // len(boats))\nprint("recall", 100 * tp // (${recallDen}))`;
const TRAIN_LEAK = "boats";
const TRAIN_OK = "[b for i, b in enumerate(boats) if i % 5 != f]";

// ---------------------------------------------------------------- level 5: fairness audit
type Cells = [number, number, number, number]; // TP (approve, repaid), FP (approve, default), FN (deny, repaid), TN (deny, default)

/** One text per applicant, "group decision result", shuffled the same way every time. */
function applicants(seed: number, groups: Record<string, Cells>): string[] {
  const out: string[] = [];
  for (const [g, [tp, fp, fn, tn]] of Object.entries(groups)) {
    const add = (n: number, s: string) => {
      for (let i = 0; i < n; i++) out.push(`${g} ${s}`);
    };
    add(tp, "approve repaid");
    add(fp, "approve default");
    add(fn, "deny repaid");
    add(tn, "deny default");
  }
  let s = seed;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** What the audit must print for these groups (names in sorted order). */
function audit(groups: Record<string, Cells>): string[] {
  const lines: string[] = [];
  const rates: number[] = [];
  for (const g of Object.keys(groups).sort()) {
    const [tp, fp, fn, tn] = groups[g];
    const e = Math.floor((100 * (fp + fn)) / (tp + fp + fn + tn));
    rates.push(e);
    lines.push(`${g} TP ${tp} FP ${fp} FN ${fn} TN ${tn} error ${e}`);
  }
  const gap = Math.max(...rates) - Math.min(...rates);
  lines.push(`gap ${gap} ${gap > 10 ? "True" : "False"}`);
  return lines;
}

const LOANS_1: Record<string, Cells> = { harbor: [50, 6, 8, 16], hill: [40, 4, 4, 32], market: [30, 10, 20, 20] };
const LOANS_2: Record<string, Cells> = { harbor: [30, 5, 7, 18], hill: [40, 6, 6, 28], market: [25, 2, 3, 20] };
const LOANS_3: Record<string, Cells> = { harbor: [55, 4, 5, 36], hill: [20, 3, 5, 12], market: [35, 3, 4, 28] };

const COUNT_LOANS =
  'cells = {}\nfor r in records:\n    g, decision, result = r.split()\n    if g not in cells:\n        cells[g] = {"TP": 0, "FP": 0, "FN": 0, "TN": 0}\n    if decision == "approve":\n        key = "TP" if result == "repaid" else "FP"\n    else:\n        key = "FN" if result == "repaid" else "TN"\n    cells[g][key] += 1';
const RATES = (err: string, test = "gap > 10") =>
  `rates = []\nfor g in sorted(cells):\n    c = cells[g]\n    n = c["TP"] + c["FP"] + c["FN"] + c["TN"]\n    e = ${err}\n    rates.append(e)\n    print(g, "TP", c["TP"], "FP", c["FP"], "FN", c["FN"], "TN", c["TN"], "error", e)\ngap = max(rates) - min(rates)\nprint("gap", gap, ${test})`;
const ERR_OK = '100 * (c["FP"] + c["FN"]) // n';

export const ISLAND_161: LevelDef[] = [
  {
    kind: "predict",
    title: "Four Cells",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "Welcome to Confusion Cove! The harbor's new AI listens to hulls and raises an alarm when it thinks a boat is leaking. leaky holds the truth for 10 boats (1 = really leaking) and alarm holds the AI's guesses. Before you run the program, predict exactly what it prints: the four cells of the confusion matrix.",
    learn:
      "A confusion matrix sorts every prediction into 4 cells: TP (alarm, really leaking), FP (alarm, but fine: a false alarm), FN (no alarm, but leaking: a miss) and TN (no alarm, fine). The 4 cells always add up to the number of boats.",
    question: "Type the two lines the program prints.",
    view: "py2",
    program: CELLS_PROGRAM,
    ask: "output",
    ...grid(["S.....F"], "E"),
    hints: [
      "Walk through the boats one position at a time, reading leaky[i] and alarm[i] as a pair.",
      "Write the 10 pairs as (truth, alarm): (1,1) (0,0) (1,0) (1,1) (0,1) ... A (1,1) pair is TP; a (0,1) pair is FP.",
      "You should find 3 pairs of (1,1), so TP is 3. Now count the (0,1), (1,0) and (0,0) pairs, and check that all four counts add up to 10.",
    ],
    ai: {
      title: "Which mistake hurts?",
      body:
        "When an AI makes decisions about people, the two kinds of mistakes hurt different people. A system that flags exam cheating makes a false positive when it accuses an honest student, and a false negative when it misses a cheater. One accuracy number hides which mistake happened, so careful teams always look at all four cells.",
      question: "An exam-cheating detector flags a student who did nothing wrong. Which cell is that?",
      options: ["TP: true positive", "FP: false positive", "FN: false negative", "TN: true negative"],
      answer: 1,
      why: "The detector said yes (positive), but the truth was no, so the yes was false: a false positive. Those are the mistakes that wrongly accuse people.",
    },
  },
  {
    kind: "code",
    title: "Spam in the Mailroom",
    tag: "Practice",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["ml", "module", "param"],
    mission:
      "The harbor office has a spam filter. truth says what each email really is (\"spam\" or \"ham\") and guess says what the filter decided. Spam is the positive class. Count TP, FP and FN, then print precision and recall as REDUCED fractions, like  precision 5/8  and  recall 2/3. Then walk Nano along the pier to the flag. Your program must work for all 3 mailbags.",
    learn:
      "Precision = TP / (TP + FP): of the emails the filter called spam, how many really were? Recall = TP / (TP + FN): of the real spam, how much did it catch? Reduce a fraction a/b by dividing both by math.gcd(a, b).",
    ...trail({
      moves: "E5",
      out: ["precision 3/4", "recall 2/3"],
      vars: {
        truth: ["ham", "spam", "spam", "ham", "ham", "spam", "spam", "spam", "ham", "ham", "spam", "spam", "ham", "spam", "spam"],
        guess: ["ham", "ham", "spam", "ham", "spam", "spam", "spam", "ham", "spam", "ham", "spam", "spam", "ham", "ham", "spam"],
      },
    }),
    tests: [
      trail({
        moves: "S3",
        out: ["precision 1/2", "recall 2/3"],
        vars: {
          truth: ["spam", "spam", "ham", "ham", "ham", "ham", "spam", "ham", "spam", "ham", "ham", "spam", "spam", "ham", "ham"],
          guess: ["ham", "spam", "spam", "ham", "ham", "spam", "ham", "spam", "spam", "spam", "ham", "spam", "spam", "ham", "ham"],
        },
      }),
      trail({
        moves: "W7",
        out: ["precision 3/4", "recall 3/5"],
        vars: {
          truth: ["spam", "spam", "spam", "spam", "spam", "spam", "spam", "spam", "spam", "spam", "spam", "ham", "ham", "ham", "spam", "ham", "spam", "spam", "ham", "spam"],
          guess: ["spam", "spam", "spam", "spam", "ham", "ham", "spam", "ham", "spam", "spam", "ham", "spam", "ham", "spam", "ham", "spam", "spam", "ham", "ham", "spam"],
        },
      }),
    ],
    palette: ["F"],
    par: 16,
    starter:
      "import math\n# 1. Count tp (said spam, is spam), fp (said spam, is ham) and fn (said ham, is spam).\n# 2. def frac(a, b): divide a and b by math.gcd(a, b) and return the text \"a/b\"\n# 3. print(\"precision\", ...) and print(\"recall\", ...)\nwhile not at_flag():\n    forward()",
    solution: ["import math", COUNT_SPAM, FRAC_OK, PR("tp + fp", "tp + fn"), WALK].join("\n"),
    mustFail: [
      ["import math", COUNT_SPAM, FRAC_RAW, PR("tp + fp", "tp + fn"), WALK].join("\n"),
      ["import math", COUNT_SPAM, FRAC_OK, PR("tp + fn", "tp + fp"), WALK].join("\n"),
      ["import math", COUNT_SPAM, FRAC_FLOAT, PR("tp + fp", "tp + fn"), WALK].join("\n"),
    ],
    hints: [
      "Loop over the positions i and compare guess[i] with truth[i]. You only need three counters: tp, fp and fn (TN is not used by either formula).",
      "Precision divides by everything the filter CALLED spam: tp + fp. Recall divides by everything that REALLY was spam: tp + fn.",
      "def frac(a, b):  g = math.gcd(a, b)  then  return str(a // g) + \"/\" + str(b // g).  Print with print(\"precision\", frac(tp, tp + fp)) and print(\"recall\", frac(tp, tp + fn)).",
    ],
    ai: {
      title: "Frozen by mistake",
      body:
        "Banks use AI to spot card fraud and freeze suspicious accounts. A false positive freezes an innocent person's money, maybe while they are abroad. A false negative lets a thief keep spending. Raising the alarm threshold usually improves precision but lowers recall, so someone has to decide which mistake is worse and who pays for it.",
      question: "Which number tells you what share of the FROZEN accounts really were fraud?",
      options: ["Precision", "Recall", "The number of TN cells"],
      answer: 0,
      why: "Precision looks only at the cases the model flagged (TP + FP) and asks how many were right. Recall looks at all the real fraud and asks how much was caught.",
    },
  },
  {
    kind: "code",
    title: "Memory or Lesson?",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["ml", "comp", "param"],
    py2Limits: { ticks: 60000 },
    mission:
      "The harbor master's kNN model decides if a boat should \"sail\" or \"stay\". Each point in train and test is [wind, waves, label]. Write predict(x, y, k): sort (squared distance, index) pairs for every train point, let the k nearest vote, and return \"sail\" if more than half say sail. Then print  k 1 train A test B  and  k 7 train C test D, where each accuracy is a whole number out of 100. Finally follow the coast road to the flag.",
    learn:
      "Overfitting: with k = 1 every train point's nearest neighbour is itself, so train accuracy is a perfect 100 - the model has memorised, including the noisy labels. Test accuracy on unseen boats is what counts, and there the smoother k = 7 model wins.",
    ...trail({
      moves: "E3 S2 E3 N2 E2",
      out: ["k 1 train 100 test 70", "k 7 train 80 test 100"],
      vars: {
        train: [[6, 9, "stay"], [5, 7, "sail"], [7, 6, "stay"], [9, 8, "stay"], [5, 4, "stay"], [6, 5, "stay"], [0, 4, "sail"], [4, 5, "sail"], [4, 4, "stay"], [0, 3, "sail"], [5, 3, "sail"], [8, 8, "stay"], [4, 1, "sail"], [3, 4, "sail"], [7, 8, "stay"], [5, 5, "stay"], [5, 2, "sail"], [9, 7, "stay"], [2, 1, "sail"], [4, 8, "sail"]],
        test: [[4, 7, "stay"], [0, 5, "sail"], [6, 7, "stay"], [4, 3, "sail"], [1, 3, "sail"], [4, 0, "sail"], [0, 2, "sail"], [9, 4, "stay"], [7, 9, "stay"], [9, 5, "stay"]],
      },
    }),
    tests: [
      trail({
        moves: "S2 E4 S2 W2",
        out: ["k 1 train 100 test 50", "k 7 train 75 test 80"],
        vars: {
          train: [[4, 5, "sail"], [2, 5, "sail"], [5, 3, "sail"], [7, 4, "stay"], [6, 6, "stay"], [1, 4, "sail"], [5, 4, "stay"], [4, 2, "stay"], [5, 7, "stay"], [8, 4, "stay"], [4, 4, "sail"], [8, 9, "stay"], [8, 5, "stay"], [8, 6, "sail"], [2, 2, "stay"], [3, 3, "sail"], [4, 3, "sail"], [7, 7, "stay"], [2, 3, "sail"], [8, 7, "sail"]],
          test: [[3, 5, "sail"], [4, 9, "stay"], [4, 6, "stay"], [7, 6, "stay"], [0, 5, "sail"], [4, 7, "sail"], [2, 0, "sail"], [1, 0, "sail"], [5, 5, "stay"], [6, 9, "stay"]],
        },
      }),
      trail({
        moves: "N3 E3 S1 E3",
        out: ["k 1 train 100 test 50", "k 7 train 90 test 80"],
        vars: {
          train: [[3, 0, "sail"], [5, 0, "stay"], [4, 1, "sail"], [1, 5, "stay"], [1, 1, "sail"], [8, 7, "stay"], [0, 0, "sail"], [6, 5, "stay"], [6, 8, "stay"], [5, 1, "sail"], [0, 1, "sail"], [1, 3, "stay"], [9, 5, "stay"], [9, 6, "stay"], [6, 6, "stay"], [7, 9, "stay"], [5, 9, "stay"], [5, 8, "stay"], [4, 5, "stay"], [9, 4, "stay"]],
          test: [[6, 9, "stay"], [0, 3, "sail"], [7, 7, "stay"], [2, 0, "sail"], [8, 8, "stay"], [5, 4, "sail"], [2, 3, "sail"], [7, 5, "stay"], [0, 4, "sail"], [2, 5, "sail"]],
        },
      }),
    ],
    palette: ["F", "L", "R"],
    par: 21,
    starter:
      "# def predict(x, y, k):\n#     near = sorted list of (squared distance, index) for every point in train\n#     votes = the labels of the first k entries of near\n#     return \"sail\" if more than half of the votes are \"sail\", else \"stay\"\n# def score(points, k): how many points predict() gets right, as a whole number out of 100\n# for k in [1, 7]: print(\"k\", k, \"train\", ..., \"test\", ...)\nwhile not at_flag():\n    if not path_ahead():\n        if path_left():\n            left()\n        else:\n            right()\n    forward()",
    solution: [PREDICT(NEAR_OK), SCORE("100 * good // len(points)"), KS, ROAD].join("\n"),
    mustFail: [
      [PREDICT(NEAR_UNSORTED), SCORE("100 * good // len(points)"), KS, ROAD].join("\n"),
      [PREDICT(NEAR_OK), SCORE("100 * good / len(points)"), KS, ROAD].join("\n"),
    ],
    hints: [
      "Start with predict. A list comprehension can build the pairs: one (squared distance, index) tuple per train point, from enumerate(train). Tuples sort by distance first, then by index.",
      "votes = [train[i][2] for d, i in near[:k]]. More than half say sail when votes.count(\"sail\") * 2 > k. For score, count the right answers and use // so the result is a whole number.",
      "near = sorted([((x - p[0]) ** 2 + (y - p[1]) ** 2, i) for i, p in enumerate(train)]).  score returns 100 * good // len(points).  Then: for k in [1, 7]: print(\"k\", k, \"train\", score(train, k), \"test\", score(test, k)).",
    ],
    ai: {
      title: "Looking at the snow",
      body:
        "In a well-known 2016 study, researchers deliberately trained an image model to tell huskies from wolves on photos where every wolf stood in snow. It scored well, but an explanation tool showed it was mostly looking at the snow, not the animal. A high score can hide a bad reason. That is one argument for a 'right to an explanation' when AI decides about people.",
      question: "Your k = 1 model scores 100 on its training data. What does that prove?",
      options: ["The model is perfect", "Very little: it may have memorised the answers", "The test data must be wrong"],
      answer: 1,
      why: "A model can be perfect on data it has already seen simply by remembering it. Only new, unseen data shows whether it learned the real pattern.",
    },
  },
  {
    kind: "code",
    title: "The Perfect Score",
    tag: "Debug",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["ml", "comp", "algo"],
    py2Limits: { ticks: 40000 },
    mission:
      "A startup says its leak detector scores 100% accuracy and 100% recall! boats lists [creak score, leaking] pairs (1 = leaking). The program runs 5-fold cross-validation: fold f tests the boats at positions i with i % 5 == f, and a 1-nearest-neighbour model should learn from the OTHER boats. Two bugs make the numbers far too good. Find and fix both, then sail Nano to the flag.",
    learn:
      "k-fold cross-validation splits the data into k folds; each fold is tested once by a model trained on the other k - 1 folds, so every item is tested on unseen data. If the test items leak into training, the score is a lie. And recall = TP / (TP + FN): it divides by the REAL positives, not the predicted ones.",
    ...trail({
      moves: "E2 N2 E3 S2 E2",
      out: ["accuracy 70", "recall 66"],
      vars: { boats: [[56, 1], [70, 1], [71, 1], [46, 0], [63, 1], [39, 0], [67, 1], [10, 0], [62, 0], [94, 1]] },
    }),
    tests: [
      trail({
        moves: "S3 E3 N1 E2",
        out: ["accuracy 75", "recall 83"],
        vars: { boats: [[27, 0], [82, 1], [18, 0], [42, 0], [25, 0], [73, 1], [67, 1], [70, 1], [93, 1], [58, 0], [36, 0], [22, 1]] },
      }),
      trail({
        moves: "W3 S2 W3",
        out: ["accuracy 80", "recall 80"],
        vars: { boats: [[17, 0], [21, 0], [20, 0], [56, 1], [31, 0], [95, 1], [49, 0], [42, 0], [87, 1], [37, 0], [14, 0], [84, 1], [97, 1], [30, 0], [65, 0]] },
      }),
    ],
    palette: ["F", "L", "R"],
    par: 28,
    starter: [CV(TRAIN_LEAK, "tp + fp"), ROAD].join("\n"),
    solution: [CV(TRAIN_OK, "tp + fn"), ROAD].join("\n"),
    mustFail: [[CV(TRAIN_LEAK, "tp + fn"), ROAD].join("\n"), [CV(TRAIN_OK, "tp + fp"), ROAD].join("\n")],
    hints: [
      "A 1-nearest-neighbour model that can see the test boat will always find that very boat at distance 0. Which line decides what the model may learn from?",
      "train must hold only the boats that are NOT in fold f. And look at the recall line: which cells are the boats that were REALLY leaking?",
      "Use  train = [b for i, b in enumerate(boats) if i % 5 != f]  and  print(\"recall\", 100 * tp // (tp + fn)).",
    ],
    ai: {
      title: "Who answers for the score?",
      body:
        "The EU AI Act (in force since August 2024) lists AI used for credit scoring and hiring as high-risk. Providers must test accuracy on suitable data, keep documentation and allow human oversight, and people affected by such decisions can ask for an explanation. A score measured on training data would not survive that kind of check.",
      question: "A bank uses a loan model whose 'perfect' score came from testing on its own training data. Who is accountable?",
      options: ["Nobody: the computer made the decision", "The people who built, tested and chose to use the model", "The applicants, for giving the data"],
      answer: 1,
      why: "A model is a tool. The people and companies who build, evaluate and deploy it are responsible for checking it properly and for the decisions it makes.",
    },
  },
  {
    kind: "code",
    title: "The Fairness Audit",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["ml", "dict", "string"],
    py2Limits: { size: 300, ticks: 80000 },
    mission:
      "Final boss! The Cove Bank's AI approves or denies loans. records has one text per applicant, like \"hill approve repaid\": the neighbourhood, the model's decision and what really happened (repaid or default). Approve is the positive class. For each neighbourhood in name order print  name TP a FP b FN c TN d error e,  where e is the % of wrong decisions (whole number). Then print  gap g True/False:  the biggest error rate minus the smallest, and whether it is MORE than 10 points. Collect the gears on the way to the flag.",
    learn:
      "A fairness audit computes the same metric separately for each group. A model can look fine overall and still make far more mistakes for one group. Compare rates, not counts, because groups have different sizes.",
    ...trail({ moves: "E4 S2 E3 N3 E3", marks: { 3: "G", 9: "G" }, out: audit(LOANS_1), vars: { records: applicants(7, LOANS_1) } }),
    tests: [
      trail({ moves: "S2 E5 N2 E2", marks: { 4: "G" }, out: audit(LOANS_2), vars: { records: applicants(11, LOANS_2) } }),
      trail({ moves: "N2 W3 N2 W4", marks: { 2: "G", 7: "G" }, out: audit(LOANS_3), vars: { records: applicants(13, LOANS_3) } }),
    ],
    palette: ["F", "L", "R"],
    par: 26,
    starter:
      "# 1. For each text in records: g, decision, result = r.split()\n#    Count the four cells for each group in a dictionary of dictionaries.\n# 2. For each group in sorted order: n = its total, e = 100 * (FP + FN) // n, print the line.\n# 3. gap = max error - min error, then print(\"gap\", gap, gap > 10)\nwhile not at_flag():\n    if not path_ahead():\n        if path_left():\n            left()\n        else:\n            right()\n    forward()",
    solution: [COUNT_LOANS, RATES(ERR_OK), ROAD].join("\n"),
    mustFail: [
      [COUNT_LOANS, RATES('c["FP"] + c["FN"]'), ROAD].join("\n"),
      [COUNT_LOANS, RATES('100 * (c["FP"] + c["FN"]) // len(records)'), ROAD].join("\n"),
      [COUNT_LOANS, RATES(ERR_OK, "gap >= 10"), ROAD].join("\n"),
    ],
    hints: [
      "Build cells like {\"hill\": {\"TP\": 0, \"FP\": 0, \"FN\": 0, \"TN\": 0}, ...}. Approve + repaid is TP, approve + default is FP, deny + repaid is FN, deny + default is TN.",
      "The error rate of a group divides by THAT group's size n, not by all applicants. Keep every rate in a list so you can find the max and the min afterwards.",
      "In the sorted loop: n = c[\"TP\"] + c[\"FP\"] + c[\"FN\"] + c[\"TN\"], e = 100 * (c[\"FP\"] + c[\"FN\"]) // n, rates.append(e), print the line. Then gap = max(rates) - min(rates) and print(\"gap\", gap, gap > 10). More than 10 means > , not >=.",
    ],
    ai: {
      title: "The audit found a gap",
      body:
        "In 2016 ProPublica studied COMPAS, a tool that scores the risk of reoffending. Among people who did NOT reoffend, Black defendants were labelled high risk about twice as often as white defendants (45% vs 23%). Researchers later proved that when groups have different base rates, an imperfect model cannot make several common fairness metrics equal at once, so people must choose which fairness matters most.",
      question: "Your audit shows one neighbourhood gets far more wrong loan decisions. What should happen next?",
      options: ["Pause the model until it is fixed and re-audited", "Keep it, but a human reviews every denial in that neighbourhood", "Retrain with better data, publish the audit and explain decisions to applicants"],
      answer: -1,
      why: "There is no single right answer. Real teams often combine these: protect people now, fix the cause, and stay open about what they found.",
      whyEach: [
        "Pausing protects applicants right away, but the bank's customers may lose access to loans while the team works on a fix.",
        "Human review can catch wrong denials quickly, but people can be biased too and reviews take time, so they need clear rules.",
        "Fixing the data treats the cause and openness builds trust, but retraining takes time, so it is often paired with a short-term safeguard.",
      ],
    },
  },
];
