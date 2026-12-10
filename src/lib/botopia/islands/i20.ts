// Island 20 "AI Summit" (World 4, Grade 12): machine-learning engineering. Nearest neighbours,
// k-NN voting, evaluating models on a test set, and a perceptron that learns a weight AND a bias,
// all used to choose Nano's turn at each junction (a wrong turn ends in a dead end).
import type { LevelDef } from "../levels.ts";
import { trails, type TrailSpec } from "./trail.ts";

/** A junction road: the road turns at each `at` cell and a dead-end branch goes the other way. */
type Lay = { moves: string; branches: Array<{ at: number; moves: string }>; at: number[] };
// turns: A = left, right, right, left   B = right, left, left, right   C = right, left, left
const A: Lay = { moves: "E3 N3 E3 S3 E2", branches: [{ at: 3, moves: "S2" }, { at: 6, moves: "W2" }, { at: 9, moves: "N2" }, { at: 12, moves: "W1" }], at: [3, 6, 9, 12] };
const B: Lay = { moves: "E2 S3 E3 N2 E2", branches: [{ at: 2, moves: "N2" }, { at: 5, moves: "W2" }, { at: 8, moves: "S2" }, { at: 10, moves: "W1" }], at: [2, 5, 8, 10] };
const C: Lay = { moves: "S2 W3 S2 E4", branches: [{ at: 2, moves: "E2" }, { at: 5, moves: "N2" }, { at: 7, moves: "W1" }], at: [2, 5, 7] };
// D = right, right, left, left, right (the boss's long mountain road)
const D: Lay = {
  moves: "N2 E3 S4 E3 N3 E2",
  branches: [{ at: 2, moves: "W2" }, { at: 5, moves: "N2" }, { at: 9, moves: "W2" }, { at: 12, moves: "S2" }, { at: 15, moves: "W1" }],
  at: [2, 5, 9, 12, 15],
};

/** junction map: number tiles `vals` on the turn cells, plus extra marks (rocks) and the map's data */
function jx(l: Lay, vals: number[], vars: TrailSpec["vars"], opts: { marks?: Record<number, string>; out?: string[] } = {}): TrailSpec {
  const marks: Record<number, string> = { ...(opts.marks ?? {}) };
  l.at.forEach((i, k) => (marks[i] = String(vals[k])));
  return { moves: l.moves, branches: l.branches, marks, vars, out: opts.out };
}

const L = "left",
  R = "right";
const DRIVE = (test: string) => `while not at_flag():\n    forward()\n    if number() > 0:\n        if ${test}:\n            right()\n        else:\n            left()`;
const NEAREST = "def nearest(x):\n    best = train[0]\n    for t in train:\n        if abs(x - t[0]) < abs(x - best[0]):\n            best = t\n    return best[1]";
const THRESHOLD = 'def threshold(x):\n    if x > 5:\n        return "right"\n    return "left"';
const PERCEPTRON = (epochs: string, wUpdate: string) =>
  `w = 0\nb = 0\nfor epoch in range(${epochs}):\n    for i in range(len(xs)):\n        guess = 0\n        if w * xs[i] + b > 0:\n            guess = 1\n        ${wUpdate}\n        b = b + ys[i] - guess`;
const W_OK = "w = w + (ys[i] - guess) * xs[i]";
const W_BUG = "w = w + ys[i] - guess";

export const ISLAND_20: LevelDef[] = [
  {
    kind: "code",
    title: "Nearest Neighbour",
    tag: "Tutorial",
    python: true,
    py2: true,
    py2Tags: ["ml", "list", "param"],
    mission:
      "Every junction shows a reading from 1 to 9. The data train lists past readings with the turn that was right, like [5, \"right\"]. The pattern is NOT a simple 'big means right', so a threshold fails. Finish nearest(x): find the training example whose reading is closest to x and return its label. Nano turns with it.",
    learn: "Nearest-neighbour classification: to label something new, find the most similar example you have already seen and copy its label. No formula needed, so it can learn odd-shaped patterns.",
    ...trails(
      jx(A, [2, 5, 6, 9], { train: [[1, L], [3, L], [5, R], [7, R], [9, L]] }),
      jx(B, [4, 8, 1, 5], { train: [[2, L], [4, R], [6, R], [8, L], [9, L]] }),
      jx(C, [7, 3, 9], { train: [[1, L], [3, L], [6, R], [7, R], [8, L]] }),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 13,
    starter: 'def nearest(x):\n    best = train[0]\n    # look at every example t in train and keep the closest one in best\n    return "right"\n\n' + DRIVE('nearest(number()) == "right"'),
    solution: `${NEAREST}\n\n${DRIVE('nearest(number()) == "right"')}`,
    mustFail: [DRIVE("number() > 4"), DRIVE("number() > 5")],
    hints: [
      "The distance between two readings is abs(x - t[0]). t[1] is that example's label.",
      "Start with best = train[0]. Loop  for t in train:  and if t is closer to x than best is, set best = t.",
      "if abs(x - t[0]) < abs(x - best[0]): best = t   and after the loop  return best[1]",
    ],
    ai: {
      title: "Lazy learning",
      body:
        "k-nearest neighbours does no training at all: it just stores the data and compares at prediction time. It's used in recommendation systems ('people similar to you liked...') and as a strong baseline that fancier models must beat.",
      question: "Why does 'turn right if the reading is above 4' fail on map 1?",
      options: ["Readings are text, not numbers", "Nano can't compare numbers", "The right turns are in the MIDDLE of the range, so one cut-off can't separate them"],
      answer: 2,
      why: "On map 1 small and big readings both mean left and middle ones mean right. A single threshold can't draw that pattern; nearest neighbour copies it from the data.",
    },
  },
  {
    kind: "code",
    title: "Vote of Three",
    tag: "Practice",
    python: true,
    py2: true,
    py2Tags: ["ml", "dict", "algo"],
    mission:
      "Bad news: some training labels are WRONG (noise), and 1-nearest-neighbour copies the mistakes. Use k = 3: sort the examples by distance, take the 3 closest, count their labels in a dictionary, and return the label with the most votes.",
    learn: "Voting among k neighbours smooths out noisy labels: one wrong example is outvoted by its two correct neighbours. Bigger k = smoother but blurrier decisions.",
    ...trails(
      jx(A, [3, 6, 7, 2], { train: [[1, L], [2, L], [3, R], [4, L], [5, R], [6, R], [7, L], [8, R], [9, R]] }),
      jx(B, [5, 2, 8, 5], { train: [[1, L], [2, R], [3, L], [4, R], [5, L], [6, R], [7, L], [8, L], [9, L]] }),
      jx(C, [7, 3, 1], { train: [[1, L], [2, L], [3, R], [4, L], [5, L], [6, R], [7, L], [8, R], [9, R]] }),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 20,
    solution: `def classify(x):\n    ranked = []\n    for t in train:\n        ranked.append([abs(x - t[0]), t[1]])\n    ranked = sorted(ranked)\n    votes = {}\n    for v in ranked[:3]:\n        votes[v[1]] = votes.get(v[1], 0) + 1\n    best = ranked[0][1]\n    for label in votes:\n        if votes[label] > votes[best]:\n            best = label\n    return best\n\n${DRIVE('classify(number()) == "right"')}`,
    mustFail: [`${NEAREST}\n\n${DRIVE('nearest(number()) == "right"')}`],
    hints: [
      "Build ranked = a list of [distance, label] pairs. sorted(ranked) puts the smallest distance first, and ranked[:3] is the 3 nearest.",
      "Count with a dictionary: votes[label] = votes.get(label, 0) + 1. Then loop over votes and keep the label with the biggest count.",
      "for v in ranked[:3]: votes[v[1]] = votes.get(v[1], 0) + 1   then  best = ranked[0][1]  and  for label in votes: if votes[label] > votes[best]: best = label",
    ],
    ai: {
      title: "Noise in the data",
      body:
        "Real datasets are full of mistakes: mislabelled photos, typos, broken sensors. Studies of famous image datasets found thousands of wrong labels. Good ML methods are robust to some noise, and good engineers clean data before training.",
      question: "What happens if you choose k = 9 on a training set with 9 examples?",
      options: [
        "Every prediction becomes the majority label of the whole dataset",
        "It becomes perfectly accurate",
        "It crashes",
      ],
      answer: 0,
      why: "With k equal to the dataset size, every point gets the same 9 voters, so the model always predicts the most common label. Too much smoothing: that's underfitting.",
    },
  },
  {
    kind: "code",
    title: "Model Selection",
    tag: "Twist",
    python: true,
    py2: true,
    py2Tags: ["ml", "param", "algo"],
    mission:
      "Two models are ready: nearest(x) and threshold(x). Which is better depends on the map! Write accuracy(model): the percentage of the test examples it gets right (a whole number, using //). Print the accuracy of nearest, then threshold, and drive with the better one (nearest wins a tie).",
    learn: "Never judge a model on the data it learned from. Keep a separate TEST set, measure accuracy there, and pick the model that generalises best: that's model selection.",
    ...trails(
      jx(A, [2, 5, 6, 9], {
        train: [[1, L], [2, L], [3, L], [4, R], [5, R], [6, R], [7, R], [8, L], [9, L]],
        test: [[2, L], [5, R], [8, L], [9, L], [4, R], [6, R]],
      }, { out: ["100 33"] }),
      jx(B, [7, 3, 2, 9], {
        train: [[1, L], [2, L], [3, R], [4, L], [5, L], [6, R], [7, L], [8, R], [9, R]],
        test: [[3, L], [7, R], [1, L], [8, R], [4, L], [6, R], [2, L], [9, R]],
      }, { out: ["75 100"] }),
      jx(C, [8, 6, 4], {
        train: [[1, L], [2, L], [3, L], [4, L], [5, L], [6, L], [7, R], [8, R], [9, R]],
        test: [[6, L], [8, R], [3, L], [7, R], [6, L]],
      }, { out: ["100 60"] }),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 33,
    starter: `${NEAREST}\n\n${THRESHOLD}\n\ndef predict(model, x):\n    if model == "nearest":\n        return nearest(x)\n    return threshold(x)\n\n# write accuracy(model), print both accuracies, and choose the better model\nbest = "nearest"\n\n${DRIVE('predict(best, number()) == "right"')}`,
    solution: `${NEAREST}\n\n${THRESHOLD}\n\ndef predict(model, x):\n    if model == "nearest":\n        return nearest(x)\n    return threshold(x)\n\ndef accuracy(model):\n    correct = 0\n    for t in test:\n        if predict(model, t[0]) == t[1]:\n            correct = correct + 1\n    return correct * 100 // len(test)\n\na = accuracy("nearest")\nb = accuracy("threshold")\nprint(a, b)\nbest = "nearest"\nif b > a:\n    best = "threshold"\n\n${DRIVE('predict(best, number()) == "right"')}`,
    mustFail: [
      `${NEAREST}\n\n${THRESHOLD}\n\ndef predict(model, x):\n    if model == "nearest":\n        return nearest(x)\n    return threshold(x)\n\ndef accuracy(model):\n    correct = 0\n    for t in train:\n        if predict(model, t[0]) == t[1]:\n            correct = correct + 1\n    return correct * 100 // len(train)\n\na = accuracy("nearest")\nb = accuracy("threshold")\nprint(a, b)\nbest = "nearest"\nif b > a:\n    best = "threshold"\n\n${DRIVE('predict(best, number()) == "right"')}`,
    ],
    hints: [
      "accuracy(model) loops over test: each t is [reading, label]. Count how often predict(model, t[0]) == t[1].",
      "Percent with whole numbers: correct * 100 // len(test). Store a = accuracy(\"nearest\") and b = accuracy(\"threshold\"), then print(a, b).",
      "best = \"nearest\"  then  if b > a: best = \"threshold\". The driving loop already uses predict(best, number()).",
    ],
    ai: {
      title: "The test set is sacred",
      body:
        "1-nearest-neighbour scores 100% on its own training data every time: it just looks the answer up. That says nothing about new data. ML competitions keep the test labels secret so nobody can tune their model to them.",
      question: "Why is measuring on the training set misleading here?",
      options: [
        "Training data is always smaller",
        "nearest() has memorised the training set, so it looks perfect even where it will fail on new readings",
        "The test set has no labels",
      ],
      answer: 1,
      why: "A model that memorises (overfits) looks perfect on what it has seen. Only unseen test data shows how it will behave on the road.",
    },
  },
  {
    kind: "code",
    title: "Weight Watchers",
    tag: "Debug",
    python: true,
    py2: true,
    py2Tags: ["ml", "list", "algo"],
    mission:
      "This perceptron learns a weight w AND a bias b, so it can learn 'big means right' and also 'SMALL means right'. But Nano still crashes. There are two bugs: one in the weight update (the perceptron rule changes w by the error TIMES the input), and one in how long it trains.",
    learn: "Perceptron rule: error = y - guess; w = w + error * x; b = b + error. The input x scales the weight change, so a negative w can be learned for 'small means right'.",
    ...trails(
      jx(A, [3, 8, 5, 4], { xs: [1, 8, 3, 6, 4, 9, 2, 5], ys: [0, 1, 0, 1, 0, 1, 0, 1] }),
      jx(B, [2, 7, 6, 1], { xs: [2, 7, 1, 8, 3, 6, 9, 4], ys: [1, 0, 1, 0, 1, 0, 0, 0] }),
      jx(C, [9, 6, 2], { xs: [3, 9, 5, 7, 1, 8, 6, 2], ys: [0, 1, 0, 1, 0, 1, 0, 0] }),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse"],
    par: 16,
    starter: `${PERCEPTRON("2", W_BUG)}\n\n${DRIVE("w * number() + b > 0")}`,
    solution: `${PERCEPTRON("20", W_OK)}\n\n${DRIVE("w * number() + b > 0")}`,
    mustFail: [`${PERCEPTRON("2", W_OK)}\n\n${DRIVE("w * number() + b > 0")}`, `${PERCEPTRON("20", W_BUG)}\n\n${DRIVE("w * number() + b > 0")}`],
    hints: [
      "Add print(w, b) after training and look at map 2, where SMALL readings mean right. w would need to be negative. Can the weight update ever make it negative there?",
      "The weight must change by (ys[i] - guess) * xs[i], not just by (ys[i] - guess). And 2 epochs isn't enough practice for the perceptron to settle.",
      "Line 8 should be  w = w + (ys[i] - guess) * xs[i]  and use range(20) for the epochs.",
    ],
    ai: {
      title: "Gradient-style updates",
      body:
        "The perceptron rule is an ancestor of gradient descent, which trains every modern neural network: each weight moves in proportion to how much its input contributed to the error. Get the sign or the scaling wrong and the model learns nonsense or nothing.",
      question: "In w = w + (y - guess) * x, what happens when the guess is right?",
      options: ["w doubles", "w resets to 0", "w doesn't change, because y - guess is 0"],
      answer: 2,
      why: "No error, no update. The perceptron only learns from its mistakes.",
    },
  },
  {
    kind: "code",
    title: "AI Summit",
    tag: "Boss",
    python: true,
    py2: true,
    py2Tags: ["ml", "algo", "param"],
    mission:
      "Final boss! Each mountain has its own training data (xs, ys) and test data. Train a perceptron (weight w and bias b) UNTIL an epoch makes no mistakes, then print how many epochs that took and the test accuracy as a whole-number percent. Finally drive the summit with your model, mining any rocks. Wrong turns end in dead ends.",
    learn: "A full ML pipeline: train until convergence, evaluate on held-out data, then deploy the model to make real decisions. The test accuracy tells you how much to trust it.",
    ...trails(
      jx(D, [7, 9, 3, 5, 6], { xs: [2, 7, 4, 9, 1, 6, 5, 8], ys: [0, 1, 0, 1, 0, 1, 0, 1], test: [[3, 0], [6, 1], [7, 1], [5, 0], [4, 1]] }, { marks: { 1: "R", 7: "R", 14: "R" }, out: ["15 80"] }),
      jx(A, [7, 2, 4, 9], { xs: [1, 6, 3, 8, 4, 9, 2, 7], ys: [1, 0, 1, 0, 1, 0, 1, 0], test: [[1, 1], [5, 0], [8, 0], [3, 1], [6, 1], [2, 1]] }, { marks: { 2: "R", 8: "R" }, out: ["4 66"] }),
      jx(C, [8, 2, 3], { xs: [5, 1, 7, 3, 9, 2, 4, 6], ys: [1, 0, 1, 0, 1, 0, 1, 1], test: [[4, 1], [3, 0], [9, 1], [1, 0]] }, { marks: { 1: "R", 9: "R" }, out: ["13 100"] }),
    ),
    palette: ["F", "L", "R", "M", "rep", "while", "ifelse", "fn"],
    conds: ["rockAhead", "atFlag"],
    par: 31,
    solution:
      "def predict(x):\n    if w * x + b > 0:\n        return 1\n    return 0\n\nw = 0\nb = 0\nepochs = 0\nmistakes = 1\nwhile mistakes > 0:\n    mistakes = 0\n    epochs = epochs + 1\n    for i in range(len(xs)):\n        error = ys[i] - predict(xs[i])\n        if error != 0:\n            mistakes = mistakes + 1\n            w = w + error * xs[i]\n            b = b + error\ncorrect = 0\nfor t in test:\n    if predict(t[0]) == t[1]:\n        correct = correct + 1\nprint(epochs, correct * 100 // len(test))\n\nwhile not at_flag():\n    if rock_ahead():\n        mine()\n    forward()\n    if number() > 0:\n        if predict(number()) == 1:\n            right()\n        else:\n            left()",
    mustFail: [
      "def predict(x):\n    if w * x + b > 0:\n        return 1\n    return 0\n\nw = 0\nb = 0\nfor i in range(len(xs)):\n    error = ys[i] - predict(xs[i])\n    w = w + error * xs[i]\n    b = b + error\ncorrect = 0\nfor t in test:\n    if predict(t[0]) == t[1]:\n        correct = correct + 1\nprint(1, correct * 100 // len(test))\n\nwhile not at_flag():\n    if rock_ahead():\n        mine()\n    forward()\n    if number() > 0:\n        if predict(number()) == 1:\n            right()\n        else:\n            left()",
      "b = 0\nfor epoch in range(10):\n    for i in range(len(xs)):\n        guess = 0\n        if xs[i] + b > 0:\n            guess = 1\n        b = b + ys[i] - guess\n\nwhile not at_flag():\n    if rock_ahead():\n        mine()\n    forward()\n    if number() > 0:\n        if number() + b > 0:\n            right()\n        else:\n            left()",
    ],
    hints: [
      "Write predict(x) that returns 1 if w * x + b > 0, else 0. It can read w and b from outside the function.",
      "Training loop: mistakes = 1, then  while mistakes > 0:  reset mistakes to 0, add 1 to epochs, and for each example compute error = ys[i] - predict(xs[i]); if it isn't 0, count a mistake and update w and b.",
      "Test: count predict(t[0]) == t[1] over test, print(epochs, correct * 100 // len(test)). Then drive: mine rocks, forward(), and at numbers turn right if predict(number()) == 1, else left.",
    ],
    ai: {
      title: "Deploying AI responsibly",
      body:
        "Your model learned from data, was measured on a test set, and then made real decisions. Production AI follows the same pipeline, plus monitoring: data drifts, so a model that was 95% accurate last year can quietly get worse. Engineers keep testing after launch.",
      question: "Map 2's test accuracy is below 100%. What is the most sensible reaction?",
      options: [
        "Delete the test examples it got wrong",
        "Check those test examples: they may be noisy labels, or a sign the model needs more data or features",
        "Report 100% anyway",
      ],
      answer: 1,
      why: "Errors on the test set are information. Look at them: a wrong label is a data problem, a real pattern the model can't express is a model problem. Hiding them is how unsafe AI gets shipped.",
    },
  },
];
