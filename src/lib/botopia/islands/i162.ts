// Island 162 "Backprop Bluffs" (Y3, island 11 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Neural networks: two layers, backpropagation, and how language models predict the next word (bigrams and embeddings)
// Strands: AI, MTH, PRG. Theme: mine. Full brief: docs/botopia-islands.json ("162").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode (floats rounded to 3): a 2-2-1 network with given weights on 4 inputs. Predict the outputs.
//   2. Practice (py2, write-program): Compute gradients for one example by the chain rule and check them against a small-step estimate.
//   3. Twist (py2, write-program): Train the 2-2-1 network on XOR with fixed starting weights; print the loss every 100 steps and the final outputs rounded.
//   4. Debug (py2, fix-bug): The hidden layer gradient forgets the activation derivative and weights update before all gradients are computed. Fix both.
//   5. Boss (py2, mini-project): Build a bigram table from a 150-word story; print the 3 most likely next words for 5 words and generate a sentence with the given LCG; Nano follows the generated route words.
//
// Notes on adapting the briefs:
// - Tutorial: predict levels run py2 without "uni" mode, so they have whole numbers only and no decimals.
//   The 2-2-1 network therefore uses ReLU and whole-number weights (the classic XOR network from the
//   Deep Learning textbook by Goodfellow, Bengio and Courville). The idea is the same: weighted sums, then
//   an activation, layer by layer. The decimal (sigmoid) version comes on levels 2-5, which use py2Mode "uni".
// - Practice: the 9 weights and biases are one flat list p = [hidden 1: w, w, b, hidden 2: w, w, b,
//   output: v, v, c], so the small-step estimate can nudge each one in a single loop.
// - Debug: the brief's two bugs live in per-example (stochastic) gradient descent on a little ore-sorting
//   dataset, so it feels different from the full-batch XOR training on the Twist.
// - Boss: the story is 148 words, in lower case without punctuation, so story.split() gives the words.
//   Each map's road is the route that map's generated sentence spells out ("ahead" = forward,
//   "left" / "right" = turn), so the map is drawn from the model's own output.
import type { LevelDef, MapSpec } from "../levels.ts";
import { grid, trail } from "./trail.ts";

// ---------------------------------------------------------------- shared pieces
const MATH = "import math";
const SIG = "def sig(z):\n    return 1 / (1 + math.exp(-z))";
const WALK = "while not at_flag():\n    forward()";
const ROAD = "while not at_flag():\n    if not path_ahead():\n        if path_left():\n            left()\n        else:\n            right()\n    forward()";

// ---------------------------------------------------------------- 1. Tutorial: a forward pass
const GATE =
  "W1 = [[1, 1], [1, 1]]\nb1 = [0, -1]\nw2 = [1, -2]\nb2 = 0\ndef relu(z):\n    return max(0, z)\nfor x in [[0, 0], [0, 1], [1, 0], [1, 1]]:\n    h = [relu(W1[j][0] * x[0] + W1[j][1] * x[1] + b1[j]) for j in range(2)]\n    y = w2[0] * h[0] + w2[1] * h[1] + b2\n    print(h[0], h[1], y)";

// ---------------------------------------------------------------- 2. Practice: gradient check
const NET_X =
  "def net(q):\n    h1 = sig(q[0] * x[0] + q[1] * x[1] + q[2])\n    h2 = sig(q[3] * x[0] + q[4] * x[1] + q[5])\n    return h1, h2, sig(q[6] * h1 + q[7] * h2 + q[8])";
const LOSS = "def loss(q):\n    return (net(q)[2] - t) ** 2 / 2";
const BACKPROP = (dy: string, d1: string, d2: string) =>
  `h1, h2, y = net(p)\ndy = ${dy}\nd1 = ${d1}\nd2 = ${d2}\ng = [d1 * x[0], d1 * x[1], d1, d2 * x[0], d2 * x[1], d2, dy * h1, dy * h2, dy]`;
const DY_OK = "(y - t) * y * (1 - y)";
const D1_OK = "dy * p[6] * h1 * (1 - h1)";
const D2_OK = "dy * p[7] * h2 * (1 - h2)";
const CHECK =
  "eps = 0.0001\nfor i in range(9):\n    up = p[:]\n    up[i] += eps\n    down = p[:]\n    down[i] -= eps\n    est = (loss(up) - loss(down)) / (2 * eps)\n    print(i, round(g[i], 5), round(est, 5))";
const PRACTICE = (dy: string, d1: string, d2: string) => [MATH, SIG, NET_X, LOSS, BACKPROP(dy, d1, d2), CHECK, WALK].join("\n");

// ---------------------------------------------------------------- 3. Twist: learning XOR
const NET_P =
  "def net(x):\n    h1 = sig(p[0] * x[0] + p[1] * x[1] + p[2])\n    h2 = sig(p[3] * x[0] + p[4] * x[1] + p[5])\n    return h1, h2, sig(p[6] * h1 + p[7] * h2 + p[8])";
const TRAIN = (resetInside: boolean) =>
  `${resetInside ? "" : "g = [0] * 9\n"}for step in range(steps):\n${resetInside ? "    g = [0] * 9\n" : ""}    total = 0\n    for k in range(4):\n        x = xs[k]\n        h1, h2, y = net(x)\n        total += (y - ts[k]) ** 2 / 2\n        dy = (y - ts[k]) * y * (1 - y)\n        d1 = dy * p[6] * h1 * (1 - h1)\n        d2 = dy * p[7] * h2 * (1 - h2)\n        grads = [d1 * x[0], d1 * x[1], d1, d2 * x[0], d2 * x[1], d2, dy * h1, dy * h2, dy]\n        for i in range(9):\n            g[i] += grads[i]\n    if step % 100 == 0:\n        print(step, round(total, 4))\n    for i in range(9):\n        p[i] -= lr * g[i]`;
const FINAL = "for x in xs:\n    print(x[0], x[1], round(net(x)[2], 2))";
/** the classic dead end: one neuron, no hidden layer (a straight line can't split XOR) */
const ONE_NEURON =
  "for step in range(steps):\n    g = [0] * 3\n    total = 0\n    for k in range(4):\n        x = xs[k]\n        y = sig(p[0] * x[0] + p[1] * x[1] + p[2])\n        total += (y - ts[k]) ** 2 / 2\n        dy = (y - ts[k]) * y * (1 - y)\n        grads = [dy * x[0], dy * x[1], dy]\n        for i in range(3):\n            g[i] += grads[i]\n    if step % 100 == 0:\n        print(step, round(total, 4))\n    for i in range(3):\n        p[i] -= lr * g[i]\nfor x in xs:\n    print(x[0], x[1], round(sig(p[0] * x[0] + p[1] * x[1] + p[2]), 2))";

// ---------------------------------------------------------------- 4. Debug: two backprop bugs
const SGD_HEAD =
  "for epoch in range(epochs):\n    total = 0\n    for k in range(len(xs)):\n        a, b = xs[k]\n        t = ts[k]\n        h1 = sig(p[0] * a + p[1] * b + p[2])\n        h2 = sig(p[3] * a + p[4] * b + p[5])\n        y = sig(p[6] * h1 + p[7] * h2 + p[8])\n        total += (y - t) ** 2 / 2\n        dy = (y - t) * y * (1 - y)";
const OUT_UPDATE = "        p[6] -= lr * dy * h1\n        p[7] -= lr * dy * h2\n        p[8] -= lr * dy";
const HIDDEN = (deriv: boolean) =>
  deriv ? "        d1 = dy * p[6] * h1 * (1 - h1)\n        d2 = dy * p[7] * h2 * (1 - h2)" : "        d1 = dy * p[6]\n        d2 = dy * p[7]";
const HID_UPDATE =
  "        p[0] -= lr * d1 * a\n        p[1] -= lr * d1 * b\n        p[2] -= lr * d1\n        p[3] -= lr * d2 * a\n        p[4] -= lr * d2 * b\n        p[5] -= lr * d2";
const EPOCH_PRINT = "    if epoch % 10 == 9:\n        print(epoch + 1, round(total, 4))";
const SGD = (deriv: boolean, gradsFirst: boolean) =>
  [MATH, SIG, SGD_HEAD, ...(gradsFirst ? [HIDDEN(deriv), OUT_UPDATE] : [OUT_UPDATE, HIDDEN(deriv)]), HID_UPDATE, EPOCH_PRINT, ROAD].join("\n");

// ---------------------------------------------------------------- 5. Boss: a bigram language model
const STORY =
  "nano digs deep in the old mine and the lamp shows a tunnel ahead the tunnel bends left so nano turns left " +
  "and rolls ahead then ahead again the rocks are dark and the air is cold nano sees a crystal on the right so nano turns right " +
  "and rolls ahead to the crystal the crystal glows blue and nano smiles a cart rolls past on the left nano waits and the cart " +
  "rolls away nano rolls ahead and finds a map the map says turn right at the big rock then roll ahead and turn left at the water " +
  "nano reads the map and rolls ahead the big rock is on the right so nano turns right and rolls ahead the water is cold so nano " +
  "turns left and rolls ahead to the gate the gate is open and the flag waits ahead so nano rolls ahead";
const TABLE =
  "words = story.split()\nfollow = {}\nfor i in range(len(words) - 1):\n    a = words[i]\n    b = words[i + 1]\n    if a not in follow:\n        follow[a] = {}\n    follow[a][b] = follow[a].get(b, 0) + 1";
const RANKED = (key: string) => `def ranked(w):\n    return sorted(follow[w].items(), key=lambda kv: ${key})`;
const TOP3 = 'for w in ask:\n    top = ranked(w)[:3]\n    print(w, "->", " ".join([f"{k} {c}" for k, c in top]))';
const PICK_LCG =
  "    total = sum([c for k, c in options])\n    seed = (75 * seed + 74) % 65537\n    r = seed % total\n    for k, c in options:\n        if r < c:\n            w = k\n            break\n        r -= c";
const GEN = (pick: string) => `w = first\nsentence = [w]\nfor step in range(n - 1):\n    options = ranked(w)\n${pick}\n    sentence.append(w)\nprint(" ".join(sentence))`;
const DRIVE_WORDS = 'for w in sentence:\n    if w == "ahead":\n        forward()\n    elif w == "left":\n        left()\n    elif w == "right":\n        right()';
const BOSS = (key: string, pick: string) => [TABLE, RANKED(key), TOP3, GEN(pick), DRIVE_WORDS].join("\n");
const BY_COUNT_THEN_ABC = "(-kv[1], kv[0])";

/** A mine tunnel drawn as rows ('#' rock wall, '.' tunnel, S Nano, F flag). */
const mine = (rows: string[], dir: "N" | "E" | "S" | "W", out: string[], vars: MapSpec["vars"]): MapSpec => grid(rows, dir, { out, vars });

/** what each map must print (map 1, 2, 3 of levels 2-5), worked out by running the solutions in Python 3 */
const OUT: Record<string, string[]> = {
  "2a": ["0 -0.00744 -0.00744", "1 0.01487 0.01487", "2 -0.01487 -0.01487", "3 0.005 0.005", "4 -0.01 -0.01", "5 0.01 0.01", "6 -0.05717 -0.05717", "7 -0.0372 -0.0372", "8 -0.08042 -0.08042"],
  "2b": ["0 0.04005 0.04005", "1 0.02003 0.02003", "2 0.04005 0.04005", "3 0.024 0.024", "4 0.012 0.012", "5 0.024 0.024", "6 0.0942 0.0942", "7 0.09081 0.09081", "8 0.14589 0.14589"],
  "2c": ["0 -0.005 -0.005", "1 0.02 0.02", "2 0.01 0.01", "3 0.00467 0.00467", "4 -0.01869 -0.01869", "5 -0.00935 -0.00935", "6 -0.03784 -0.03784", "7 -0.05058 -0.05058", "8 -0.06079 -0.06079"],
  "3a": ["0 0.5004", "100 0.4987", "200 0.4638", "300 0.2752", "400 0.021", "500 0.009", "600 0.0055", "700 0.004", "800 0.0031", "900 0.0025", "0 0 0.03", "0 1 0.97", "1 0 0.96", "1 1 0.03"],
  "3b": ["0 0.4938", "100 0.1587", "200 0.0292", "300 0.0134", "400 0.0083", "500 0.006", "600 0.0046", "700 0.0037", "0 0 0.04", "0 1 0.96", "1 0 0.96", "1 1 0.04"],
  "3c": ["0 0.5052", "100 0.1945", "200 0.0138", "300 0.006", "400 0.0037", "500 0.0027", "0 0 0.03", "0 1 0.97", "1 0 0.97", "1 1 0.03"],
  "4a": ["10 0.6746", "20 0.5971", "30 0.496", "40 0.3918"],
  "4b": ["10 0.6836", "20 0.6366", "30 0.573"],
  "4c": ["10 0.9091", "20 0.8728", "30 0.8056", "40 0.6985", "50 0.5618"],
  "5a": ["the -> big 2 crystal 2 gate 2", "nano -> turns 4 rolls 2 digs 1", "ahead -> the 3 and 2 to 2", "rolls -> ahead 7 away 1 past 1", "turns -> left 2 right 2", "nano rolls ahead and the right and rolls ahead so nano turns left and rolls ahead the tunnel ahead and rolls ahead the right so nano rolls ahead"],
  "5b": ["and -> rolls 5 the 4 finds 1", "left -> and 2 at 1 nano 1", "right -> and 2 so 2 at 1", "so -> nano 5", "map -> and 1 says 1 the 1", "so nano turns right and the map and turn right and rolls ahead to the left and rolls ahead then ahead and rolls ahead then roll ahead then"],
  "5c": ["ahead -> the 3 and 2 to 2", "crystal -> glows 1 on 1 the 1", "is -> cold 2 on 1 open 1", "the -> big 2 crystal 2 gate 2", "cart -> rolls 2", "rolls ahead then ahead to the cart rolls ahead to the left nano turns left so nano turns right and rolls ahead and the cart rolls ahead then"],
};
const o = (k: string) => OUT[k];

const XS = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
];
const XOR = [0, 1, 1, 0];

export const ISLAND_162: LevelDef[] = [
  {
    kind: "predict",
    title: "The Gate Network",
    tag: "Tutorial",
    theme: "mine",
    mission:
      "The mine gate is run by a tiny neural network: 2 inputs, 2 hidden neurons, 1 output. Each hidden neuron takes a weighted sum of the inputs plus a bias, then applies ReLU (negatives become 0). The output is a weighted sum of the hidden values. Run it in your head for all 4 inputs before you press Run.",
    learn:
      "A forward pass goes layer by layer: hidden h = activation(W1 x + b1), then output y = w2 · h + b2. The activation (here ReLU) is what lets two layers do something one layer can't: this network computes XOR.",
    question: "What does the program print? One line per input, in order: h[0] h[1] y.",
    view: "py2",
    program: GATE,
    ask: "output",
    heights: ["11111"],
    objects: ["E...F"],
    hints: [
      "Work one input at a time. For x = [0, 1]: hidden neuron 0 is relu(1*0 + 1*1 + 0), and hidden neuron 1 is relu(1*0 + 1*1 - 1).",
      "relu(z) is max(0, z), so relu(-1) is 0. For x = [0, 0] both hidden values are 0, so the first line is 0 0 0.",
      "For x = [1, 1] the hidden values are relu(2) = 2 and relu(1) = 1, so y = 1 * 2 - 2 * 1 = 0. The y column should read 0, 1, 1, 0: that is XOR!",
    ],
    ai: {
      title: "Billions of tiny sums",
      body: "A large language model is built from the same pieces as this gate: weighted sums and activations, stacked in many layers. GPT-3 (2020) had 175 billion parameters, the learned weights and biases. Nobody types them in: they are learned from text. That is why even the builders can't simply read off what the model 'knows'.",
      question: "In a neural network, what is a 'parameter'?",
      options: ["A rule a programmer types in by hand", "A learned number, such as a weight or a bias", "One word of the training text"],
      answer: 1,
      why: "Parameters are the weights and biases. Training sets them; the code that runs the network stays the same size whatever it learns.",
    },
  },
  {
    kind: "code",
    title: "Chain Rule Check",
    tag: "Practice",
    theme: "mine",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["float", "module", "list", "ml"],
    mission:
      "Now a real 2-2-1 network with sigmoid neurons. p holds its 9 numbers: p[0], p[1], p[2] are hidden neuron 1's weights and bias, p[3], p[4], p[5] hidden neuron 2's, and p[6], p[7], p[8] the output's. x is one example and t its target; the loss is (y - t) ** 2 / 2. Compute all 9 gradients by backpropagation (the chain rule), then check each one against a small-step estimate: (loss(p with p[i] + eps) - loss(p with p[i] - eps)) / (2 * eps), with eps = 0.0001. For each i print  i, round(gradient, 5), round(estimate, 5). Then Nano rolls to the flag.",
    learn:
      "Backprop is the chain rule, done backwards: dy = (y - t) · y(1 - y) at the output, then each hidden neuron gets d = dy · (its output weight) · h(1 - h). Every gradient is a delta times the input that fed the weight. A small-step estimate is slow, but it is the best test that your backprop is right.",
    ...trail({ moves: "E4", out: o("2a"), vars: { x: [0.5, -1.0], t: 1, p: [0.4, -0.6, 0.1, 0.7, 0.3, -0.2, 0.9, -0.5, 0.2] } }),
    tests: [
      trail({ moves: "E6", out: o("2b"), vars: { x: [1.0, 0.5], t: 0, p: [-0.3, 0.8, 0.5, 0.6, -0.4, 0.1, 1.2, 0.7, -0.3] } }),
      trail({ moves: "E5", out: o("2c"), vars: { x: [-0.5, 2.0], t: 1, p: [0.2, 0.5, -0.4, -0.8, 0.3, 0.6, -0.7, 1.1, 0.4] } }),
    ],
    palette: ["F"],
    par: 24,
    starter:
      "import math\ndef sig(z):\n    return 1 / (1 + math.exp(-z))\ndef net(q):\n    h1 = sig(q[0] * x[0] + q[1] * x[1] + q[2])\n    h2 = sig(q[3] * x[0] + q[4] * x[1] + q[5])\n    return h1, h2, sig(q[6] * h1 + q[7] * h2 + q[8])\ndef loss(q):\n    return (net(q)[2] - t) ** 2 / 2\n# 1. h1, h2, y = net(p). Output delta: dy = (y - t) * y * (1 - y)\n# 2. Hidden deltas: d1 for neuron 1 (through p[6]) and d2 for neuron 2 (through p[7])\n# 3. g = the 9 gradients, in the same order as p\n# 4. For each i: copy p, nudge p[i] up and down by eps, estimate, and print\nwhile not at_flag():\n    forward()",
    solution: PRACTICE(DY_OK, D1_OK, D2_OK),
    mustFail: [
      PRACTICE(DY_OK, "dy * p[6]", "dy * p[7]"),
      PRACTICE("y - t", "dy * p[6] * h1 * (1 - h1)", "dy * p[7] * h2 * (1 - h2)"),
    ],
    hints: [
      "Work backwards from the loss. dL/dy is y - t, and the sigmoid's slope is y * (1 - y), so dy = (y - t) * y * (1 - y) is the gradient for the output bias p[8].",
      "Hidden neuron 1 reaches the loss through weight p[6], and its own sigmoid has slope h1 * (1 - h1): d1 = dy * p[6] * h1 * (1 - h1). Then g = [d1 * x[0], d1 * x[1], d1, d2 * x[0], d2 * x[1], d2, dy * h1, dy * h2, dy].",
      "Estimate: for i in range(9): up = p[:], up[i] += eps, down = p[:], down[i] -= eps, est = (loss(up) - loss(down)) / (2 * eps), then print(i, round(g[i], 5), round(est, 5)). The two columns should match.",
    ],
    ai: {
      title: "The engine inside every LLM",
      body: "Backpropagation was made famous in 1986 by Rumelhart, Hinton and Williams. Every large language model is still trained with it: billions of gradients per step, computed by the chain rule exactly as you did, but by libraries such as PyTorch. Their authors test them with the same small-step checks.",
      question: "Why not train big models with the small-step estimate instead of backprop?",
      options: ["It is never accurate", "It needs two extra forward passes per parameter, which is far too slow for billions of parameters", "It only works for sigmoid neurons"],
      answer: 1,
      why: "Backprop gets every gradient for about the cost of one extra pass. The estimate costs two passes per parameter, so it is a test, not a training method.",
    },
  },
  {
    kind: "code",
    title: "XOR Drill",
    tag: "Twist",
    theme: "mine",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["ml", "float", "algo"],
    py2Limits: { ticks: 1000000 },
    mission:
      "Teach the 2-2-1 sigmoid network XOR! xs holds the 4 inputs and ts their targets [0, 1, 1, 0]. p holds the starting weights (same order as on Chain Rule Check), lr is the learning rate and steps the number of training steps. In each step, add up the gradients of all 4 examples (start each step from zero), then move every weight: p[i] -= lr * g[i]. When step % 100 == 0, print the step and that step's total loss (before the update), rounded to 4. After training print each input and its output: x[0], x[1], round(y, 2). Then Nano follows the tunnel to the flag.",
    learn:
      "Training is a loop: forward pass, loss, backprop, small step downhill, repeat. On map 1 the loss sits near 0.5 for about 200 steps, then falls fast: the hidden neurons have found the two lines that split XOR. A single neuron can never do this.",
    ...trail({ moves: "E3 S2 E3", out: o("3a"), vars: { xs: XS, ts: XOR, p: [0.5, -0.4, 0.1, -0.3, 0.6, 0.2, 0.4, -0.5, 0.1], lr: 2, steps: 1000 } }),
    tests: [
      trail({ moves: "S2 E4 N2", out: o("3b"), vars: { xs: XS, ts: XOR, p: [1, 1, -0.5, 1, 1, -1.5, 1, -1, 0], lr: 1.5, steps: 800 } }),
      trail({ moves: "E2 N3 E3 S1", out: o("3c"), vars: { xs: XS, ts: XOR, p: [0.3, 0.8, -0.2, 0.9, 0.2, -0.6, 0.7, -0.4, 0.0], lr: 3, steps: 600 } }),
    ],
    palette: ["F", "L", "R"],
    par: 33,
    starter:
      "import math\ndef sig(z):\n    return 1 / (1 + math.exp(-z))\ndef net(x):\n    h1 = sig(p[0] * x[0] + p[1] * x[1] + p[2])\n    h2 = sig(p[3] * x[0] + p[4] * x[1] + p[5])\n    return h1, h2, sig(p[6] * h1 + p[7] * h2 + p[8])\n# for step in range(steps):\n#     g = 9 zeros, total = 0\n#     for each example k: forward pass, add its loss to total, backprop, add its 9 gradients to g\n#     every 100 steps: print(step, round(total, 4))\n#     move every weight: p[i] -= lr * g[i]\n# finally: for x in xs: print(x[0], x[1], round(output, 2))\nwhile not at_flag():\n    if not path_ahead():\n        if path_left():\n            left()\n        else:\n            right()\n    forward()",
    solution: [MATH, SIG, NET_P, TRAIN(true), FINAL, ROAD].join("\n"),
    mustFail: [[MATH, SIG, ONE_NEURON, ROAD].join("\n"), [MATH, SIG, NET_P, TRAIN(false), FINAL, ROAD].join("\n")],
    hints: [
      "Reuse your Chain Rule Check backprop inside a loop over the 4 examples. Only the target changes: use ts[k] where you had t.",
      "Inside for step in range(steps): set g = [0] * 9 and total = 0 FIRST. For each k, add (y - ts[k]) ** 2 / 2 to total and grads[i] to g[i]. Print before you update.",
      "After the example loop: if step % 100 == 0: print(step, round(total, 4)), then for i in range(9): p[i] -= lr * g[i]. After training: for x in xs: print(x[0], x[1], round(net(x)[2], 2)).",
    ],
    ai: {
      title: "The XOR winter",
      body: "In 1969 Minsky and Papert's book Perceptrons proved that a single-layer network cannot learn XOR. Interest in neural networks faded for years. Hidden layers trained by backprop fixed it, and today's language models stack dozens of layers. But a low loss only means 'good at the training task'. For an LLM that task is predicting the next word, not telling the truth.",
      question: "What is a large language model mainly trained to do?",
      options: ["Check facts against a database", "Predict the next word (token) of text", "Copy whole web pages word for word"],
      answer: 1,
      why: "Pre-training lowers one loss: how badly the model predicts the next token. Sounding right is rewarded; being right is only rewarded when the training text happens to be right.",
    },
  },
  {
    kind: "code",
    title: "Fool's Gold Sorter",
    tag: "Debug",
    theme: "mine",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["ml", "float", "list"],
    py2Limits: { ticks: 200000 },
    mission:
      "The ore sorter learns which rocks are gold from two sensor readings, xs[k] = [glitter, weight], with ts[k] = 1 for gold. It trains a 2-2-1 sigmoid network with one update after EVERY example, and prints the total loss every 10 epochs. On map 1 the loss falls at first, then climbs: the backprop has TWO classic bugs. One gradient forgets part of the chain rule, and some weights change before every gradient has been worked out. Fix both, then Nano follows the tunnel out.",
    learn:
      "Two rules of backprop: every layer's delta needs its activation's slope (h(1 - h) for a sigmoid), and all gradients must be computed from the SAME weights before any weight moves. A buggy gradient can look fine for a while (the loss may even fall at first), so bugs hide: check against a small-step estimate.",
    ...trail({
      moves: "E2 S3 E3",
      out: o("4a"),
      vars: { xs: [[0.9, 0.8], [0.2, 0.9], [0.8, 0.3], [0.1, 0.2], [0.7, 0.9], [0.3, 0.4]], ts: [1, 0, 0, 0, 1, 0], p: [0.5, 0.4, -0.3, -0.6, 0.2, 0.1, 0.8, -0.7, 0.0], lr: 1.5, epochs: 40 },
    }),
    tests: [
      trail({
        moves: "N2 E4 S1 E2",
        out: o("4b"),
        vars: { xs: [[0.6, 0.7], [0.9, 0.1], [0.2, 0.2], [0.8, 0.9], [0.4, 0.8]], ts: [1, 0, 0, 1, 0], p: [-0.4, 0.6, 0.2, 0.3, 0.5, -0.5, -0.6, 0.9, 0.1], lr: 2, epochs: 30 },
      }),
      trail({
        moves: "S1 E3 N3 E2",
        out: o("4c"),
        vars: { xs: [[0.3, 0.9], [0.9, 0.9], [0.5, 0.2], [0.8, 0.6], [0.1, 0.5], [0.7, 0.8], [0.6, 0.1]], ts: [0, 1, 0, 1, 0, 1, 0], p: [0.7, -0.2, 0.1, 0.4, 0.4, -0.4, 0.5, 0.6, -0.2], lr: 1, epochs: 50 },
      }),
    ],
    palette: ["F", "L", "R"],
    par: 33,
    starter: SGD(false, false),
    solution: SGD(true, true),
    mustFail: [SGD(true, false), SGD(false, true)],
    hints: [
      "Look at d1 and d2, the hidden deltas. Compare them with Chain Rule Check: what multiplies dy * p[6] there?",
      "The sigmoid's slope is missing: d1 = dy * p[6] * h1 * (1 - h1), and the same with p[7] and h2 for d2. Now look at WHEN p[6] and p[7] change compared with when d1 and d2 read them.",
      "d1 and d2 must use the OLD p[6] and p[7]. Move the two delta lines up so they come straight after dy = ..., before the three lines that update p[6], p[7] and p[8].",
    ],
    ai: {
      title: "Confident and wrong",
      body: "A buggy network can look like it is learning for a while. A language model can look like it knows things: it writes fluent, confident text even when the facts are invented. These are called hallucinations. In 2023 a lawyer in New York gave a court a brief citing several cases that ChatGPT had made up, and the judge fined the lawyers.",
      question: "A chatbot gives you a quote and a source for your report. What should you do?",
      options: ["Use it: it sounded sure", "Find the source yourself and check the quote is really there", "Ask the chatbot if it is sure, and trust its yes"],
      answer: 1,
      why: "Confidence is not evidence. The model can invent a source and then 'confirm' it. Only the real source can show the quote is true.",
    },
  },
  {
    kind: "code",
    title: "Next-Word Mine",
    tag: "Boss",
    theme: "mine",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["dict", "lambda", "string", "ml"],
    mission:
      "Build a tiny language model! story is 148 words. 1) Count every bigram: follow[a][b] = how many times word b comes right after word a. 2) Rank a word's next words by count, biggest first, ties in ABC order. For each word in ask print  word -> next count next count next count  (its top 3, or fewer if it has fewer). 3) Generate a sentence of n words from first: each time, get the ranked list, set seed = (75 * seed + 74) % 65537 and r = seed % (the total count), then walk down the list subtracting counts until r < count: that word comes next. Print the sentence joined with spaces. 4) Nano drives it: 'ahead' = forward, 'left' and 'right' = turn.",
    learn:
      "A language model predicts the next word from the words before it. A bigram model sees only ONE word back, so its sentences are locally fine but make no sense overall. Real LLMs turn each token into an embedding, a vector of numbers learned so that words used in the same places sit close together (here 'left' and 'right' both follow 'turns' and 'the', so they would get nearby vectors). They also look back over thousands of tokens, but they still pick likely words, not checked facts.",
    ...mine(["#######", "#S.####", "##....#", "#####F#", "#######"], "E", o("5a"), {
      story: STORY,
      ask: ["the", "nano", "ahead", "rolls", "turns"],
      first: "nano",
      seed: 1278,
      n: 28,
    }),
    tests: [
      mine(["####", "#.S#", "#.##", "#.##", "#.##", "#F##", "####"], "E", o("5b"), {
        story: STORY,
        ask: ["and", "left", "right", "so", "map"],
        first: "so",
        seed: 1790,
        n: 28,
      }),
      mine(["######", "####F#", "####.#", "#S...#", "######"], "E", o("5c"), {
        story: STORY,
        ask: ["ahead", "crystal", "is", "the", "cart"],
        first: "rolls",
        seed: 1049,
        n: 28,
      }),
    ],
    palette: ["F", "L", "R"],
    par: 34,
    starter:
      "words = story.split()\nfollow = {}\n# 1. count bigrams: follow[a][b] += 1 for every pair of neighbouring words\ndef ranked(w):\n    # the (next word, count) pairs after w: biggest count first, ties in ABC order\n    return []\n# 2. for w in ask: print(w, \"->\", the top 3 as \"word count word count word count\")\n# 3. w = first, sentence = [w]; repeat n - 1 times: seed = (75 * seed + 74) % 65537,\n#    r = seed % total, walk the ranked list, append the word. print(\" \".join(sentence))\n# 4. for w in sentence: ahead -> forward(), left -> left(), right -> right()",
    solution: BOSS(BY_COUNT_THEN_ABC, PICK_LCG),
    mustFail: [BOSS(BY_COUNT_THEN_ABC, "    w = options[0][0]"), BOSS("-kv[1]", PICK_LCG)],
    hints: [
      "Counting: for i in range(len(words) - 1), a = words[i] and b = words[i + 1]. Give follow[a] an empty dictionary the first time, then follow[a][b] = follow[a].get(b, 0) + 1.",
      "Ranking: sorted(follow[w].items(), key=lambda kv: (-kv[1], kv[0])) puts big counts first and breaks ties by the word. The top 3 line is \" \".join([f\"{k} {c}\" for k, c in ranked(w)[:3]]).",
      "Sampling: total = sum of the counts; seed = (75 * seed + 74) % 65537; r = seed % total; for k, c in options: if r < c: w = k and break, else r -= c. Do this n - 1 times, appending w each time.",
    ],
    ai: {
      title: "Why models make things up",
      body: "Your model only knows which word tends to come next, so it writes 'the right so nano rolls ahead': it sounds like the story but never happened. Big LLMs are far better, yet they work the same way at heart: they generate likely text. When the likely answer and the true answer differ, or the fact was rare in training, they can produce a fluent invention.",
      question: "Which use of an LLM is safest?",
      options: ["Asking for exact facts, like a quote, and pasting the answer in unchecked", "Asking for a first draft or ideas, then checking and editing them yourself", "Asking for medical doses and following the answer without asking anyone"],
      answer: 1,
      why: "LLMs are strong at drafting, explaining and brainstorming. Facts, numbers and quotes need checking against a real source, because a likely-sounding answer is not always a true one.",
    },
  },
];
