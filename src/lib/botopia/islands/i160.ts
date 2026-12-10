// Island 160 "Gradient Grove" (Y3, island 9 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Machine learning maths: loss functions, gradients, gradient descent and linear regression
// Strands: AI, MTH. Theme: forest. Full brief: docs/botopia-islands.json ("160").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode (fixed-point x10000 integers, or floats with CPython cross-check): MSE of a guess line on 4 points. Predict.
//   2. Practice (py2, write-program): Fit y = w*x + b to 8 points; print w, b and loss every 10 steps (rounded to 3 places).
//   3. Twist (py2, write-program): Try learning rates 0.001, 0.01 and 0.5; print whether each converges or blows up.
//   4. Debug (py2, fix-bug): The update adds the gradient instead of subtracting it, and the bias gradient forgets the 2/n factor. Fix both.
//   5. Boss (py2, mini-project): Train on 20 grove records, test on 8 hidden ones, print test MSE; Nano walks to the predicted best tree.
//
// Adaptations:
// - Tutorial: predict levels run py2 without decimals, so it uses the brief's fixed-point option: the MSE is
//   printed times 10000 with whole numbers (12500 means 1.25), the same trick as money in satang.
// - Practice to Boss set py2Mode "uni" for decimals. Every printed decimal goes through an f-string such as
//   {w:.3f}, so the output is "rounded to 3 places" with exactly CPython's formatting. The TypeScript below
//   repeats each program's sums in the same order, so the expected lines match the Python to the last bit.
// - Twist: "converges or blows up" has a third, honest answer, "too slow": a rate that is safe but does not
//   reach the map's goal loss in the given steps. A rate blows up as soon as the loss climbs above where it
//   started. Nano takes one step for every safe rate.
// - Boss: the 8 test records are given as a variable, but the model must never train on them; a mustFail
//   that trains on all 28 records (data leakage) loses. Each map's feature is different (sunlight, distance
//   from the stream), so on one map the best tree has the SMALLEST x and only the model knows that.
import type { LevelDef } from "../levels.ts";
import { grid, trail, trails, type TrailSpec } from "./trail.ts";

// ---------------------------------------------------------------- TypeScript mirrors of the Python sums

/** f"{x:.Nf}": toFixed rounds the exact binary value like CPython; ties and -0 are refused so they never differ */
function fx(x: number, places: number): string {
  if (!Number.isFinite(x)) throw new Error(`fx: ${x} is not finite`);
  const s = x.toFixed(places);
  if (/^-0\.0*$/.test(s)) throw new Error(`fx: ${x} would print as ${s}`);
  return s;
}
/** Python's round(x) to a whole number, refusing exact halves (banker's rounding) */
function pyRound(x: number): number {
  if (Math.abs(x - Math.trunc(x)) === 0.5) throw new Error(`pyRound: ${x} is an exact half`);
  return Math.round(x);
}
/** str(x) for the learning rates: plain decimals only, never exponent notation */
function rateText(x: number): string {
  const s = String(x);
  if (/e/.test(s)) throw new Error(`rate ${x} would print in exponent form`);
  return s;
}

/** the mean squared error, summed in the same order as the programs */
function lossOf(xs: number[], ys: number[], w: number, b: number): number {
  const n = xs.length;
  let total = 0;
  for (let i = 0; i < n; i++) {
    const e = w * xs[i] + b - ys[i];
    total += e * e;
  }
  return total / n;
}
/** one gradient-descent step: dw += 2 * e * x / n, db += 2 * e / n, then both move downhill together */
function stepOf(xs: number[], ys: number[], w: number, b: number, lr: number): [number, number] {
  const n = xs.length;
  let dw = 0;
  let db = 0;
  for (let i = 0; i < n; i++) {
    const e = w * xs[i] + b - ys[i];
    dw += (2 * e * xs[i]) / n;
    db += (2 * e) / n;
  }
  return [w - lr * dw, b - lr * db];
}

// ---------------------------------------------------------------- 1. Tutorial: the loss of two guess lines

const MSE_TRACE = `points = [[1, 4], [2, 5], [3, 9], [4, 9]]
guesses = [[2, 1], [2, 2]]
for g in guesses:
    w = g[0]
    b = g[1]
    errs = [w * p[0] + b - p[1] for p in points]
    total = sum([e * e for e in errs])
    print(errs, total * 10000 // len(points))`;

// ---------------------------------------------------------------- 2. Practice: fit a line to 8 seedlings

function practiceMap(dir: "E" | "S" | "N", jetty: "N" | "S" | "E" | "W", xs: number[], ys: number[], lr: number, steps: number, askX: number): TrailSpec {
  let w = 0,
    b = 0;
  const out: string[] = [];
  for (let s = 1; s <= steps; s++) {
    [w, b] = stepOf(xs, ys, w, b, lr);
    if (s % 10 === 0) out.push(`step ${s}: w=${fx(w, 3)} b=${fx(b, 3)} loss=${fx(lossOf(xs, ys, w, b), 3)}`);
  }
  const guess = w * askX + b;
  out.push(`x=${askX} predicts ${fx(guess, 3)}`);
  const walk = pyRound(guess);
  if (walk < 3) throw new Error("practice map: the walk is too short");
  return {
    moves: `${dir}${walk}`,
    branches: [{ at: 2, moves: `${jetty}1`, marks: { 0: "T" } }],
    vars: { xs, ys, lr, steps, ask_x: askX },
    out,
  };
}

const P_LOSS = `n = len(xs)

def loss(w, b):
    total = 0
    for i in range(n):
        e = w * xs[i] + b - ys[i]
        total += e * e
    return total / n`;
const P_TAIL = `    if step % 10 == 0:
        print(f"step {step}: w={w:.3f} b={b:.3f} loss={loss(w, b):.3f}")
guess = w * ask_x + b
print(f"x={ask_x} predicts {guess:.3f}")
for i in range(round(guess)):
    forward()`;
/** the training loop with a given body (indented 4 spaces inside the for loop) */
const practice = (body: string) => `${P_LOSS}

w = 0
b = 0
for step in range(1, steps + 1):
${body}
${P_TAIL}`;
const P_BODY_OK = `    dw = 0
    db = 0
    for i in range(n):
        e = w * xs[i] + b - ys[i]
        dw += 2 * e * xs[i] / n
        db += 2 * e / n
    w -= lr * dw
    b -= lr * db`;

// ---------------------------------------------------------------- 3. Twist: three learning rates

function twistMap(dir: "E" | "S" | "W" | "N", xs: number[], ys: number[], rates: number[], steps: number, goal: number, want: string): TrailSpec {
  const out: string[] = [];
  let safe = 0;
  let kinds = "";
  for (const lr of rates) {
    let w = 0,
      b = 0;
    const start = lossOf(xs, ys, w, b);
    let blown = 0;
    for (let s = 1; s <= steps; s++) {
      [w, b] = stepOf(xs, ys, w, b, lr);
      if (lossOf(xs, ys, w, b) > start) {
        blown = s;
        break;
      }
    }
    const L = lossOf(xs, ys, w, b);
    if (blown > 0) {
      out.push(`lr ${rateText(lr)}: blows up at step ${blown}`);
      kinds += "B";
    } else if (L < goal) {
      out.push(`lr ${rateText(lr)}: converges, loss ${fx(L, 3)}`);
      safe++;
      kinds += "C";
    } else {
      out.push(`lr ${rateText(lr)}: too slow, loss ${fx(L, 3)}`);
      safe++;
      kinds += "S";
    }
  }
  // the verdicts each map was designed for (S = too slow, C = converges, B = blows up)
  if (kinds !== want) throw new Error(`twist map: verdicts ${kinds}, wanted ${want}`);
  out.push(`${safe} of ${rates.length} rates are safe`);
  return { moves: `${dir}${safe}`, branches: [{ at: 1, moves: dir === "E" || dir === "W" ? "N1" : "E1", marks: { 0: "T" } }], vars: { xs, ys, rates, steps, goal }, out };
}

const T_GIVEN = `n = len(xs)

def loss(w, b):
    total = 0
    for i in range(n):
        e = w * xs[i] + b - ys[i]
        total += e * e
    return total / n

def step(w, b, lr):
    dw = 0
    db = 0
    for i in range(n):
        e = w * xs[i] + b - ys[i]
        dw += 2 * e * xs[i] / n
        db += 2 * e / n
    return w - lr * dw, b - lr * db`;
const T_VERDICT = `    if blown > 0:
        print(f"lr {lr}: blows up at step {blown}")
    elif loss(w, b) < goal:
        print(f"lr {lr}: converges, loss {loss(w, b):.3f}")
        safe += 1
    else:
        print(f"lr {lr}: too slow, loss {loss(w, b):.3f}")
        safe += 1
print(f"{safe} of {len(rates)} rates are safe")
for i in range(safe):
    forward()`;
const T_OK = `${T_GIVEN}

safe = 0
for lr in rates:
    w = 0
    b = 0
    start = loss(w, b)
    blown = 0
    for s in range(1, steps + 1):
        w, b = step(w, b, lr)
        if loss(w, b) > start:
            blown = s
            break
${T_VERDICT}`;
/** forgets to start each rate from scratch: the next rate inherits the last one's (maybe exploded) line */
const T_NO_RESET = `${T_GIVEN}

safe = 0
w = 0
b = 0
for lr in rates:
    start = loss(w, b)
    blown = 0
    for s in range(1, steps + 1):
        w, b = step(w, b, lr)
        if loss(w, b) > start:
            blown = s
            break
${T_VERDICT}`;
/** only looks at the loss after training, so it cannot say when the run blew up */
const T_CHECK_AT_END = `${T_GIVEN}

safe = 0
for lr in rates:
    w = 0
    b = 0
    start = loss(w, b)
    blown = 0
    for s in range(1, steps + 1):
        w, b = step(w, b, lr)
    if loss(w, b) > start:
        blown = steps
${T_VERDICT}`;
/** calls a run "blown up" whenever the loss is above the goal, so a slow but safe rate is blamed too */
const T_GOAL_AS_LIMIT = `${T_GIVEN}

safe = 0
for lr in rates:
    w = 0
    b = 0
    start = loss(w, b)
    blown = 0
    for s in range(1, steps + 1):
        w, b = step(w, b, lr)
        if loss(w, b) > goal:
            blown = s
            break
${T_VERDICT}`;
const T_STARTER = `${T_GIVEN}

safe = 0
for lr in rates:
    # TODO: start a fresh line (w = 0, b = 0) and remember the starting loss
    # TODO: take up to steps steps; if the loss ever climbs above the start, it blew up at that step
    print(f"lr {lr}: too slow, loss {loss(0, 0):.3f}")
# the three possible lines:
#   lr 0.9: blows up at step 3
#   lr 0.01: converges, loss 0.123      (the final loss is below goal)
#   lr 0.001: too slow, loss 4.567      (safe, but the loss is still at or above goal)
print(f"{safe} of {len(rates)} rates are safe")
for i in range(safe):
    forward()`;

// ---------------------------------------------------------------- 4. Debug: uphill by mistake

function debugMap(dir: "E" | "S" | "N", jetty: "N" | "S" | "E" | "W", xs: number[], ys: number[], lr: number, steps: number, askGirth: number): TrailSpec {
  let w = 0,
    b = 0;
  const out: string[] = [];
  for (let s = 1; s <= steps; s++) {
    [w, b] = stepOf(xs, ys, w, b, lr);
    if (s % 20 === 0) out.push(`step ${s}: loss=${fx(lossOf(xs, ys, w, b), 3)}`);
  }
  out.push(`w=${fx(w, 3)} b=${fx(b, 3)}`);
  const guess = w * askGirth + b;
  out.push(`girth ${askGirth} m: ${fx(guess, 2)} m tall`);
  const walk = pyRound(guess);
  if (walk < 3) throw new Error("debug map: the walk is too short");
  return { moves: `${dir}${walk}`, branches: [{ at: 1, moves: `${jetty}1`, marks: { 0: "T" } }], vars: { xs, ys, lr, steps, ask_girth: askGirth }, out };
}
const debug = (dbLine: string, updateW: string) => `n = len(xs)

def loss(w, b):
    total = 0
    for i in range(n):
        e = w * xs[i] + b - ys[i]
        total += e * e
    return total / n

w = 0
b = 0
for step in range(1, steps + 1):
    dw = 0
    db = 0
    for i in range(n):
        e = w * xs[i] + b - ys[i]
        dw += 2 * e * xs[i] / n
        ${dbLine}
    ${updateW}
    b -= lr * db
    if step % 20 == 0:
        print(f"step {step}: loss={loss(w, b):.3f}")
print(f"w={w:.3f} b={b:.3f}")
guess = w * ask_girth + b
print(f"girth {ask_girth} m: {guess:.2f} m tall")
for i in range(round(guess)):
    forward()`;
const DB_BUG = "db += e",
  DB_OK = "db += 2 * e / n",
  W_BUG = "w += lr * dw",
  W_OK = "w -= lr * dw";

// ---------------------------------------------------------------- 5. Boss: the harvest forecast

type Rec = [number, number];
function bossMap(trees: number[], train: Rec[], test: Rec[], lr: number, steps: number, vertical: boolean) {
  if (train.length !== 20 || test.length !== 8) throw new Error("boss map: 20 training and 8 test records");
  const xs = train.map((r) => r[0]),
    ys = train.map((r) => r[1]);
  let w = 0,
    b = 0;
  for (let s = 0; s < steps; s++) [w, b] = stepOf(xs, ys, w, b, lr);
  const mse = (data: Rec[]) =>
    lossOf(
      data.map((r) => r[0]),
      data.map((r) => r[1]),
      w,
      b,
    );
  let best = 0;
  for (let i = 0; i < trees.length; i++) if (w * trees[i] + b > w * trees[best] + b) best = i;
  const second = Math.max(...trees.filter((_, i) => i !== best).map((t) => w * t + b));
  if (w * trees[best] + b - second < 0.5) throw new Error("boss map: the best tree must win clearly");
  // trees stand beside the orchard road; Nano walks along it and stops at the best one
  const k = trees.length;
  const road = Array.from({ length: k + 1 }, (_, i) => (i === 0 ? "S" : i === best + 1 ? "F" : "."));
  const rows = vertical ? road.map((c, i) => (i === 0 ? "#" : "T") + c) : ["#" + "T".repeat(k), road.join("")];
  return grid(rows, vertical ? "S" : "E", {
    vars: { train, test, trees, lr, steps },
    out: [`w=${fx(w, 3)} b=${fx(b, 3)}`, `train mse ${fx(mse(train), 3)}`, `test mse ${fx(mse(test), 3)}`, `best tree ${best + 1} predicts ${fx(w * trees[best] + b, 1)} kg`],
  });
}

const B_MSE = `def mse(data, w, b):
    total = 0
    for r in data:
        e = w * r[0] + b - r[1]
        total += e * e
    return total / len(data)`;
const B_FIT = `def fit(data):
    n = len(data)
    w = 0
    b = 0
    for step in range(steps):
        dw = 0
        db = 0
        for r in data:
            e = w * r[0] + b - r[1]
            dw += 2 * e * r[0] / n
            db += 2 * e / n
        w -= lr * dw
        b -= lr * db
    return w, b`;
const B_BEST = `best = 0
for i in range(len(trees)):
    if w * trees[i] + b > w * trees[best] + b:
        best = i`;
const boss = (o: { fitOn?: string; testOn?: string; best?: string } = {}) => `${B_MSE}

${B_FIT}

w, b = fit(${o.fitOn ?? "train"})
print(f"w={w:.3f} b={b:.3f}")
print(f"train mse {mse(train, w, b):.3f}")
print(f"test mse {mse(${o.testOn ?? "test"}, w, b):.3f}")
${o.best ?? B_BEST}
print(f"best tree {best + 1} predicts {w * trees[best] + b:.1f} kg")
for i in range(best + 1):
    forward()`;
const B_STARTER = `def mse(data, w, b):
    # TODO: the mean of (w * x + b - y) squared over the records [x, y] in data
    return 0

def fit(data):
    # TODO: gradient descent from w = 0, b = 0: steps steps with learning rate lr
    return 0, 0

w, b = fit(train)
print(f"w={w:.3f} b={b:.3f}")
print(f"train mse {mse(train, w, b):.3f}")
print(f"test mse {mse(test, w, b):.3f}")
# TODO: predict each tree's harvest from its x in trees; best is the index of the biggest prediction
best = 0
print(f"best tree {best + 1} predicts {w * trees[best] + b:.1f} kg")
for i in range(best + 1):
    forward()`;

// sunny hillside: x = hours of sun a day, y = kg of mangoes
const HILL_TRAIN: Rec[] = [
  [3, 14.2], [4, 17.9], [5, 19.6], [6, 24.1], [7, 25.8], [8, 30.3], [9, 31.9], [4, 16.8], [5, 21.4], [6, 22.7],
  [7, 27.1], [8, 28.6], [3, 12.9], [9, 34.0], [6, 23.5], [5, 20.2], [7, 26.4], [4, 18.3], [8, 29.4], [6, 24.8],
];
const HILL_TEST: Rec[] = [[3, 13.6], [5, 19.1], [6, 25.2], [7, 24.9], [8, 31.0], [9, 32.6], [4, 17.2], [5, 21.0]];
// stream valley: x = metres from the stream, y = kg of fruit (further from the water, less fruit)
const VALLEY_TRAIN: Rec[] = [
  [1, 31.8], [2, 29.1], [3, 27.6], [4, 24.2], [5, 22.9], [6, 19.7], [7, 18.4], [8, 15.1], [2, 30.2], [3, 26.4],
  [4, 25.3], [5, 21.6], [6, 20.8], [7, 17.2], [8, 16.3], [1, 33.0], [3, 28.1], [5, 23.4], [6, 18.9], [7, 17.7],
];
const VALLEY_TEST: Rec[] = [[1, 32.1], [2, 28.4], [3, 27.9], [4, 23.6], [5, 22.1], [6, 20.3], [7, 16.6], [8, 15.8]];
// windy ridge: x = metres above the valley floor (in tens), y = kg of fruit
const RIDGE_TRAIN: Rec[] = [
  [1, 9.8], [2, 12.1], [3, 13.9], [4, 16.4], [5, 17.8], [6, 20.6], [2, 11.4], [3, 14.6], [4, 15.7], [5, 18.9],
  [6, 19.8], [1, 10.5], [2, 12.6], [3, 13.2], [4, 16.9], [5, 18.1], [6, 21.2], [1, 9.1], [4, 15.9], [5, 19.4],
];
const RIDGE_TEST: Rec[] = [[1, 10.2], [2, 11.9], [3, 14.1], [4, 16.2], [5, 18.6], [6, 20.1], [3, 13.5], [2, 12.4]];

// ---------------------------------------------------------------- the island

export const ISLAND_160: LevelDef[] = [
  // ------------------------------------------------------------ 1. Tutorial: measure the miss
  {
    kind: "predict",
    title: "Measure the Miss",
    tag: "Tutorial",
    theme: "forest",
    mission:
      "Welcome to Gradient Grove! Before a model can learn, it needs a score for how wrong it is: the loss. Here two guess lines y = w*x + b try to fit 4 trees. The grove's old chip has no decimals, so it stores the mean squared error times 10000 (12500 would mean 1.25). Read the program and type exactly what it prints.",
    learn:
      "Mean squared error (MSE): for every point, error = guess - truth; square it so misses in both directions count; add them up and divide by the number of points. A lower loss means a better line.",
    view: "py2",
    program: MSE_TRACE,
    ask: "output",
    ...trail({ moves: "E2 S2 E2", branches: [{ at: 1, moves: "N1", marks: { 0: "T" } }, { at: 5, moves: "S1", marks: { 0: "T" } }] }),
    hints: [
      "Work out each guess w * x + b first, then subtract the true y. A guess that is too low gives a negative error.",
      "Square every error, add the squares, then multiply by 10000 BEFORE the whole-number division by 4, so no digits are lost.",
      "For w=2, b=1 the guesses are 3, 5, 7, 9, so errs is [-1, 0, -2, 0] and the squares add up to 5: the line is [-1, 0, -2, 0] 12500. Now do b=2 the same way.",
    ],
    ai: {
      title: "Least squares is 200 years old",
      body:
        "Adrien-Marie Legendre published the method of least squares in 1805, and Carl Friedrich Gauss published it in 1809, saying he had used it since 1795. Gauss's orbit maths helped astronomers find the dwarf planet Ceres again in 1801. Today the same squared-error loss trains many AI models.",
      question: "Why does MSE square each error instead of just adding the errors up?",
      options: [
        "Squares are faster for a computer",
        "So a miss of -2 and a miss of +2 both count, instead of cancelling out, and big misses count extra",
        "Because the points are on a grid",
      ],
      answer: 1,
      why: "Plain errors can cancel: -2 and +2 add up to 0 even though both guesses are wrong. Squaring makes every miss positive and punishes big misses more, which also gives a smooth bowl that is easy to walk down.",
    },
  },

  // ------------------------------------------------------------ 2. Practice: walk downhill
  {
    kind: "code",
    title: "Downhill in the Nursery",
    tag: "Practice",
    theme: "forest",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["ml", "float", "list"],
    mission:
      "The grove nursery wrote down 8 measurements as xs and ys (for example a seedling's age in weeks and its height in cm). Fit y = w*x + b by gradient descent. Each step, add up the gradient of the loss over all points, then move w and b a little downhill with learning rate lr. The loss and the printing are done for you; write the step. Nano walks the predicted y for x = ask_x.",
    learn:
      "For MSE with error e = w*x + b - y, the gradient is dL/dw = (2/n) * sum(e * x) and dL/db = (2/n) * sum(e). Gradient descent repeats w -= lr * dw and b -= lr * db, using the gradient from the OLD w and b for both.",
    ...trails(
      practiceMap("E", "N", [1, 2, 3, 4, 5, 6, 7, 8], [3.2, 4.8, 7.1, 9.0, 10.8, 13.2, 15.1, 16.9], 0.02, 50, 4),
      practiceMap("S", "E", [0, 1, 2, 3, 4, 5, 6, 7], [12.3, 10.6, 9.9, 8.4, 7.7, 6.2, 5.6, 4.1], 0.04, 80, 3),
      practiceMap("E", "S", [2, 4, 6, 8, 10, 12, 14, 16], [3.1, 3.8, 5.2, 5.9, 7.1, 8.0, 8.8, 10.1], 0.005, 60, 11),
    ),
    palette: ["F", "rep", "if", "ifelse"],
    par: 24,
    starter: practice(`    dw = 0
    db = 0
    # TODO: for every point, find the error e = w * x + b - y
    #       and add its share of the gradient to dw and db
    # TODO: move w and b downhill by lr times their gradients`),
    solution: practice(P_BODY_OK),
    mustFail: [
      // sums the gradient instead of averaging it: the steps are n times too big and the line explodes
      practice(P_BODY_OK.replace("dw += 2 * e * xs[i] / n", "dw += 2 * e * xs[i]").replace("db += 2 * e / n", "db += 2 * e")),
      // forgets the 2 from the derivative of e * e: every step is half as long
      practice(P_BODY_OK.replace("dw += 2 * e * xs[i] / n", "dw += e * xs[i] / n").replace("db += 2 * e / n", "db += e / n")),
      // moves w first, then works out b's gradient with the NEW w: not one step on the same hillside
      practice(`    dw = 0
    db = 0
    for i in range(n):
        e = w * xs[i] + b - ys[i]
        dw += 2 * e * xs[i] / n
    w -= lr * dw
    for i in range(n):
        e = w * xs[i] + b - ys[i]
        db += 2 * e / n
    b -= lr * db`),
    ],
    hints: [
      "Inside the step: loop over every point, find its error e, and add to dw and db. Only after the loop do w and b change.",
      "The derivative of e * e is 2 * e, and the mean divides by n. So each point adds 2 * e * xs[i] / n to dw and 2 * e / n to db.",
      "for i in range(n):  e = w * xs[i] + b - ys[i]  dw += 2 * e * xs[i] / n  db += 2 * e / n   then after the loop  w -= lr * dw  and  b -= lr * db",
    ],
    ai: {
      title: "Walking downhill in the fog",
      body:
        "Augustin-Louis Cauchy described steepest descent in 1847, to solve equations from astronomy. Training an AI model uses the same idea: the loss is a landscape, the gradient points uphill, and the model takes many small steps the other way. Large language models repeat this for hundreds of thousands of steps, nudging billions of numbers each time.",
      question: "At w = 1 the gradient dL/dw is -8. Which way should w move to lower the loss?",
      options: ["Down, to a smaller w", "Up, to a bigger w", "It should stay at 1"],
      answer: 1,
      why: "A negative gradient means the loss goes DOWN as w grows. Gradient descent moves against the gradient: w -= lr * (-8) makes w bigger.",
    },
  },

  // ------------------------------------------------------------ 3. Twist: the learning rate
  {
    kind: "code",
    title: "Too Small, Too Big, Just Right",
    tag: "Twist",
    theme: "forest",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["ml", "float", "tuple"],
    py2Limits: { ticks: 60000 },
    mission:
      "Which step size should the grove's model use? For each rate in rates, train a fresh line from w = 0, b = 0 for up to steps steps (loss and step are given). If the loss ever climbs above the starting loss, it blows up at that step. Otherwise it converges if the final loss is below goal, or is too slow if not. Print one verdict per rate, then how many rates are safe. Nano takes one step per safe rate.",
    learn:
      "The learning rate is the size of each downhill step. Too small and training crawls; too big and every step overshoots the valley, so the loss grows and explodes. Always watch the loss curve.",
    ...trails(
      twistMap("E", [1, 2, 3, 4, 5, 6, 7, 8], [6.9, 9.2, 10.8, 13.1, 15.0, 16.8, 19.2, 21.1], [0.001, 0.01, 0.5], 100, 2.0, "SCB"),
      twistMap("S", [0, 1, 2, 3, 4, 5], [9.8, 8.1, 6.2, 3.9, 2.1, 0.2], [0.3, 0.05, 0.002, 0.02], 60, 1.0, "BCSS"),
      twistMap("N", [2, 3, 5, 6, 8, 9], [3.1, 3.4, 4.6, 4.9, 6.1, 6.4], [0.04, 0.001, 0.005, 0.02, 0.1], 50, 0.5, "BSSCB"),
    ),
    palette: ["F", "rep", "if", "ifelse"],
    par: 37,
    starter: T_STARTER,
    solution: T_OK,
    mustFail: [T_NO_RESET, T_CHECK_AT_END, T_GOAL_AS_LIMIT],
    hints: [
      "Each rate is a separate experiment, so w, b, the starting loss and a blown-up marker (blown = 0) are set INSIDE the for lr loop.",
      "Take steps one at a time with w, b = step(w, b, lr), and check the loss after EVERY step. As soon as it is above start, save the step number and break.",
      "for s in range(1, steps + 1):  w, b = step(w, b, lr)  if loss(w, b) > start:  blown = s  break.   Then: if blown > 0 it blew up; elif loss(w, b) < goal it converges; else it is too slow. Add 1 to safe for the last two.",
    ],
    ai: {
      title: "Tuning the step size",
      body:
        "Picking the learning rate is one of the first things engineers tune. Big models often start with tiny steps that grow for a while (a warm-up), then slowly shrink the rate as training goes on. Optimisers such as Adam (Kingma and Ba, 2014) also adapt the step size for every number in the model, and teams watch the loss curve for sudden spikes.",
      question: "During training the loss suddenly jumps up and keeps growing. What is the most likely first fix?",
      options: ["Train for more steps", "Lower the learning rate", "Use fewer test records"],
      answer: 1,
      why: "A loss that grows means the steps overshoot the valley. A smaller learning rate takes shorter steps, so the model walks down instead of bouncing out.",
    },
  },

  // ------------------------------------------------------------ 4. Debug: uphill by mistake
  {
    kind: "code",
    title: "Uphill by Mistake",
    tag: "Debug",
    theme: "forest",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["ml", "float", "algo"],
    mission:
      "The orchard's height model was supposed to learn a tree's height (m) from its trunk girth (m), but its loss explodes. Run it and watch the loss every 20 steps. There are two bugs in the training step, and you must fix both. Then Nano walks the predicted height of a tree whose girth is ask_girth.",
    learn:
      "The gradient points uphill, so every update must move AGAINST it. And both partial derivatives of MSE carry the same 2/n factor: drop it and the steps are n/2 times too big, so the loss can still explode.",
    ...trails(
      debugMap("E", "N", [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2], [3.9, 5.1, 5.8, 7.2, 7.9, 9.1, 10.2, 10.8, 12.1, 13.0], 0.3, 60, 0.6),
      debugMap("S", "W", [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1], [4.4, 5.6, 6.1, 6.9, 7.8, 8.7, 9.2, 10.3, 10.9, 11.6], 0.25, 80, 0.9),
      debugMap("N", "E", [0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6], [5.1, 5.4, 6.3, 6.7, 7.6, 7.9, 8.7, 9.4, 9.8, 10.6, 11.1, 11.8], 0.2, 60, 1.3),
    ),
    palette: ["F", "rep", "if", "ifelse"],
    par: 25,
    starter: debug(DB_BUG, W_BUG),
    solution: debug(DB_OK, W_OK),
    mustFail: [
      // only the sign is fixed: b still takes steps n/2 times too big
      debug(DB_BUG, W_OK),
      // only the 2/n is fixed: w still climbs uphill
      debug(DB_OK, W_BUG),
      // half a fix: the 2 is back but the mean's / n is still missing
      debug("db += 2 * e", W_OK),
    ],
    hints: [
      "Watch the printed loss: it should shrink every 20 steps, but it grows. Check the two update lines first: which way should w and b move?",
      "The gradient points uphill, so both updates must subtract it. Then compare the db line with the dw line just above it: what is db missing?",
      "Change w += lr * dw to w -= lr * dw, and change db += e to db += 2 * e / n.",
    ],
    ai: {
      title: "One flipped sign",
      body:
        "In 2019 OpenAI researchers trained GPT-2 with feedback from human raters. A code change flipped the sign of the reward, so overnight the model learned to write exactly the kind of text the raters were told to score as worst. The training worked perfectly, in the wrong direction. They noticed only when they read the output.",
      question: "What could have caught the flipped sign sooner?",
      options: [
        "A bigger model",
        "Small checks while training, such as making sure a step lowers the loss, and reading sample outputs",
        "Training for longer",
      ],
      answer: 1,
      why: "An optimiser does exactly what the maths says, even when the maths is wrong. Checking that each update moves the right way, and looking at real outputs, catches sign bugs early.",
    },
  },

  // ------------------------------------------------------------ 5. Boss: the harvest forecast
  {
    kind: "code",
    title: "The Harvest Forecast",
    tag: "Boss",
    theme: "forest",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["ml", "float", "param", "tuple"],
    py2Limits: { ticks: 90000 },
    mission:
      "Harvest time! train holds 20 grove records [x, kg] and test holds 8 records the model must NEVER train on. Write mse(data, w, b) and fit(data): gradient descent from w = 0, b = 0 for steps steps with rate lr. Print the train and test MSE, then predict every tree in trees from its x. Nano walks to the tree with the biggest forecast (trees are numbered from 1).",
    learn:
      "Fit on training data, then judge on test data the model has never seen: the test MSE tells you how well it will do on new trees. A model is useful when it predicts, not when it remembers.",
    ...(() => {
      const a = bossMap([4, 9, 5, 7, 6, 3], HILL_TRAIN, HILL_TEST, 0.01, 200, false);
      const b = bossMap([6, 3, 8, 1, 5], VALLEY_TRAIN, VALLEY_TEST, 0.035, 200, true);
      const c = bossMap([2, 5, 3, 4, 1, 6, 3], RIDGE_TRAIN, RIDGE_TEST, 0.03, 150, false);
      return { ...a, tests: [b, c] };
    })(),
    palette: ["F", "rep", "if", "ifelse"],
    par: 31,
    starter: B_STARTER,
    solution: boss(),
    mustFail: [
      // data leakage: training on the test records too, so the "test" score is no longer honest
      boss({ fitOn: "train + test" }),
      // judges the model on the records it learned from
      boss({ testOn: "train" }),
      // skips the model and picks the tree with the biggest x: wrong where the slope is negative
      boss({ best: "best = 0\nfor i in range(len(trees)):\n    if trees[i] > trees[best]:\n        best = i" }),
    ],
    hints: [
      "Build it in three parts: mse adds (w * x + b - y) squared over the records and divides by len(data); fit is the gradient-descent loop from the nursery; then a loop over trees keeps the index of the biggest prediction.",
      "fit only ever sees train. Inside it, for every step: dw = db = 0, then for r in data: e = w * r[0] + b - r[1], dw += 2 * e * r[0] / n, db += 2 * e / n, then w -= lr * dw and b -= lr * db. Return w, b.",
      "best = 0, then for i in range(len(trees)): if w * trees[i] + b > w * trees[best] + b: best = i. Do not just pick the biggest x: on some hills more x means LESS fruit.",
    ],
    ai: {
      title: "Hands off the test set",
      body:
        "In 2015 the ImageNet challenge banned a Baidu team for a year: it had checked its models against the hidden test server far more often than the rules allowed, which can tune a model to the test set itself. A score is only honest when the test data stays unseen until the end.",
      question: "Your model's test MSE is poor. A teammate says: add the test records to training, then the test MSE will look great. What do you say?",
      options: [
        "Good idea, a lower number is better",
        "No: then the test no longer measures new data, so the score would mislead everyone",
        "Only add half of them",
      ],
      answer: 1,
      why: "A test set is a promise that the model has not seen these records. Training on it (data leakage) makes the score look better while the model is no better at real, new trees.",
    },
  },
];
