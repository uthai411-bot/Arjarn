// Island 174 "Wanderer's Wilds" (Y4, island 10 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Learning without labels and learning by doing: k-means clustering, Q-learning in code, and attention intuition
// Strands: AI, DAT, MTH. Theme: forest. Full brief: docs/botopia-islands.json ("174").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: one assignment and update step on 8 points. Predict the new centres (integers x10).
//   2. Practice (py2, write-program): Run to convergence on 30 points with 3 fixed starting centres; print clusters and sizes.
//   3. Twist (py2, write-program): Tabular Q-learning on a 4x4 grid with the given LCG for exploration; print the learned policy as arrows.
//   4. Debug (py2, fix-bug): The update uses the current state's max instead of the next state's, and epsilon never decays. Fix both.
//   5. Boss (py2, mini-project): Score 6 words against a query with dot products, normalise to percentages, and print the weighted summary vector; Nano walks the policy learned earlier.
//
// Notes:
// - Centres are kept in tenths (x10) and rounded down, so k-means stays in whole numbers and the
//   printed answers are exact in the game and in real Python.
// - The Q-learning levels use a small LCG (seed * 75 + 74) % 65537 that the program is given, so every
//   run explores the same way. The gridworld IS the map: '#' cells are bog (water) and Nano walks the
//   greedy policy it learned, so a wrong policy really makes Nano fall in or miss the flag.
// - The expected output of every map is worked out below by TypeScript copies of the algorithms.
// - Boss: "normalise to percentages" uses softmax over scaled dot products (real attention). The
//   "policy learned earlier" is given as data: it is what this island's Q-learner learns on that map.
import type { LevelDef, MapSpec } from "../levels.ts";
import { grid, trail } from "./trail.ts";

// ---------------------------------------------------------------- 1. Tutorial: one k-means step

const STEP_PROGRAM = `points = [(1, 1), (2, 1), (1, 3), (5, 2), (4, 4), (8, 8), (9, 7), (7, 9)]
centres = [(1, 2), (6, 6)]
groups = [[], []]

# assignment step: every point joins its nearest centre
for p in points:
    d = [(p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 for c in centres]
    groups[d.index(min(d))].append(p)

# update step: each centre moves to the mean of its group (x10, rounded down)
for i in range(2):
    g = groups[i]
    x10 = sum([p[0] for p in g]) * 10 // len(g)
    y10 = sum([p[1] for p in g]) * 10 // len(g)
    print("centre", i, "has", len(g), "points, new centre", x10, y10)`;

// ---------------------------------------------------------------- 2. Practice: k-means to convergence

type P = [number, number];

/** a fixed pseudo-random forest: 30 trees around three clearings, the same on every run */
function forestPoints(seed: number, clearings: P[]): P[] {
  const rnd = (n: number) => {
    seed = (seed * 75 + 74) % 65537;
    return seed % n;
  };
  const pts: P[] = [];
  for (let i = 0; i < 30; i++) {
    const [cx, cy] = clearings[i % 3];
    pts.push([cx + rnd(7) - 3, cy + rnd(7) - 3]);
  }
  return pts;
}

/** the same k-means as the Python solution, with centres in tenths */
function kMeans(points: P[], centres: P[]) {
  const cs = centres.map(([x, y]) => [x * 10, y * 10]);
  const owner = points.map(() => -1);
  let rounds = 0;
  for (;;) {
    let changed = false;
    points.forEach(([px, py], i) => {
      const x = px * 10,
        y = py * 10;
      const d = cs.map(([cx, cy]) => (x - cx) ** 2 + (y - cy) ** 2);
      const k = d.indexOf(Math.min(...d));
      if (k !== owner[i]) {
        owner[i] = k;
        changed = true;
      }
    });
    if (!changed) break;
    rounds++;
    for (let k = 0; k < cs.length; k++) {
      const own = points.filter((_, i) => owner[i] === k);
      if (own.length) cs[k] = [Math.floor((own.reduce((s, p) => s + p[0], 0) * 10) / own.length), Math.floor((own.reduce((s, p) => s + p[1], 0) * 10) / own.length)];
    }
  }
  const out = [`converged after ${rounds} rounds`];
  for (let k = 0; k < cs.length; k++) out.push(`cluster ${k}: ${owner.filter((w) => w === k).length} points, centre (${cs[k][0]}, ${cs[k][1]})`);
  return { rounds, out };
}

function kMap(seed: number, clearings: P[], centres: P[], dir: "N" | "E" | "S" | "W", side: "N" | "E" | "S" | "W"): MapSpec {
  const points = forestPoints(seed, clearings);
  const k = kMeans(points, centres);
  if (k.out.some((l) => l.includes(": 0 points"))) throw new Error("k-means map: a cluster ends empty");
  if (k.rounds < 2) throw new Error("k-means map: converges too fast to be interesting");
  return trail({
    moves: `${dir}${k.rounds}`,
    branches: [{ at: 1, moves: `${side}1` }],
    vars: { points, centres },
    out: k.out,
  });
}
const K_MAPS = [
  kMap(174, [[4, 4], [15, 5], [9, 15]], [[1, 1], [2, 2], [3, 1]], "E", "N"),
  kMap(1741, [[5, 14], [14, 14], [10, 4]], [[3, 9], [8, 10], [18, 1]], "S", "E"),
  kMap(9, [[4, 10], [16, 9], [10, 16]], [[2, 2], [10, 4], [12, 6]], "W", "S"),
];

const K_HEAD = `cs = [[c[0] * 10, c[1] * 10] for c in centres]
owner = [-1] * len(points)
rounds = 0`;
const K_TAIL = `print("converged after", rounds, "rounds")
for k in range(3):
    print(f"cluster {k}: {owner.count(k)} points, centre ({cs[k][0]}, {cs[k][1]})")`;
/** the k-means loop; `dist` is the distance expression, `loop` whether it repeats until stable and
 *  `mean` the update for one coordinate (A = the sum of that coordinate) */
const kSolution = (dist = "(x - c[0]) ** 2 + (y - c[1]) ** 2", loop = true, mean = "A * 10 // len(members)") => {
  const body = `changed = False
for i in range(len(points)):
    x = points[i][0] * 10
    y = points[i][1] * 10
    d = [${dist} for c in cs]
    k = d.index(min(d))
    if k != owner[i]:
        owner[i] = k
        changed = True
if not changed:
    break
rounds += 1
for k in range(3):
    members = [points[i] for i in range(len(points)) if owner[i] == k]
    if members:
        cs[k] = [${mean.replace("A", "sum([p[0] for p in members])")}, ${mean.replace("A", "sum([p[1] for p in members])")}]
forward()`;
  const head = K_HEAD;
  if (loop) return `${head}\nwhile True:\n${body.replace(/^/gm, "    ")}\n${K_TAIL}`;
  // one round only: no while, so the break / stop test is dropped
  const once = body.replace("if not changed:\n    break\n", "");
  return `${head}\n${once}\n${K_TAIL}`;
};
const K_STARTER = `# points: 30 trees as [x, y]. centres: the 3 starting centres as [x, y].
# Centres are kept in tenths (x10) so every sum stays a whole number.
${K_HEAD}

# TODO: repeat until no point changes cluster:
#   1. assign: each point joins its nearest centre (squared distance; on a tie, the lower number)
#   2. if no point changed, stop (break)
#   3. count the round, move each centre to the mean of its points (x10, rounded down with //)
#      and let Nano walk one block with forward()

${K_TAIL}`;

// ---------------------------------------------------------------- 3 and 4. Q-learning on a 4x4 grid

const MOVES: P[] = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // N E S W as (row, col) steps
const ARROWS = "^>v<";

/** the same tabular Q-learning as the Python below, step for step (JS numbers are Python floats) */
function qLearn(rows: string[], seed: number) {
  const rnd = (n: number) => {
    seed = (seed * 75 + 74) % 65537;
    return seed % n;
  };
  const Q = rows.map((row) => [...row].map(() => [0, 0, 0, 0]));
  const best = (r: number, c: number) => Q[r][c].indexOf(Math.max(...Q[r][c]));
  const step = (r: number, c: number, a: number): [number, number, number, boolean] => {
    const nr = r + MOVES[a][0],
      nc = c + MOVES[a][1];
    if (nr < 0 || nr > 3 || nc < 0 || nc > 3) return [r, c, -1, false];
    if (rows[nr][nc] === "#") return [nr, nc, -10, true];
    if (rows[nr][nc] === "F") return [nr, nc, 10, true];
    return [nr, nc, -1, false];
  };
  let eps = 50;
  let total = 0;
  for (let ep = 0; ep < 150; ep++) {
    let r = 0,
      c = 0;
    total = 0;
    for (let t = 0; t < 30; t++) {
      const a = rnd(100) < eps ? rnd(4) : best(r, c);
      const [nr, nc, reward, done] = step(r, c, a);
      const target = done ? reward : reward + 0.9 * Math.max(...Q[nr][nc]);
      Q[r][c][a] += 0.5 * (target - Q[r][c][a]);
      total += reward;
      r = nr;
      c = nc;
      if (done) break;
    }
    eps = Math.max(2, eps - 1);
  }
  const policy = rows.map((row, r) => [...row].map((ch, c) => (ch === "#" || ch === "F" ? ch : ARROWS[best(r, c)])).join(""));
  // does the greedy walk reach the flag?
  let r = 0,
    c = 0,
    ok = false;
  for (let i = 0; i < 12; i++) {
    if (rows[r][c] === "F") {
      ok = true;
      break;
    }
    const a = best(r, c);
    r += MOVES[a][0];
    c += MOVES[a][1];
    if (r < 0 || r > 3 || c < 0 || c > 3 || rows[r][c] === "#") break;
  }
  if (rows[r]?.[c] === "F") ok = true;
  return { policy, total, ok, out: [...policy, `last episode reward ${total}`] };
}

function qMap(rows: string[], seed: number): MapSpec {
  const q = qLearn(rows, seed);
  if (!q.ok) throw new Error(`q map ${rows.join("/")}: the learned policy does not reach the flag`);
  return grid(rows, "E", { gridVar: true, vars: { seed }, out: q.out });
}

const Q_GIVEN = `MOVES = [(-1, 0), (0, 1), (1, 0), (0, -1)]   # N E S W as (row, col) steps
ARROWS = "^>v<"

def rnd(n):
    # the given LCG: the same "random" numbers on every run
    global seed
    seed = (seed * 75 + 74) % 65537
    return seed % n

def step(r, c, a):
    # move from (r, c) with action a: returns (new r, new c, reward, episode over?)
    nr = r + MOVES[a][0]
    nc = c + MOVES[a][1]
    if nr < 0 or nr > 3 or nc < 0 or nc > 3:
        return r, c, -1, False
    if grid[nr][nc] == "#":
        return nr, nc, -10, True
    if grid[nr][nc] == "F":
        return nr, nc, 10, True
    return nr, nc, -1, False

def best(r, c):
    # the greedy action: the highest Q value (on a tie, the lowest action number)
    q = Q[r][c]
    return q.index(max(q))

def walk():
    # Nano follows the greedy policy from the top-left corner
    r, c = 0, 0
    for i in range(12):
        if grid[r][c] == "F":
            return
        a = best(r, c)
        while facing() != "NESW"[a]:
            right()
        forward()
        r, c = r + MOVES[a][0], c + MOVES[a][1]

Q = [[[0.0] * 4 for c in range(4)] for r in range(4)]
alpha = 0.5
gamma = 0.9
eps = 50`;
const Q_PRINT = `for r in range(4):
    row = ""
    for c in range(4):
        if grid[r][c] in "#F":
            row += grid[r][c]
        else:
            row += ARROWS[best(r, c)]
    print(row)
print("last episode reward", total)
walk()`;
/** the learning loop, with switches for the Debug bugs and the wrong approaches */
const qLoop = (o: { next?: string; decay?: string; explore?: string; future?: string } = {}) => `for episode in range(150):
    r, c = 0, 0
    total = 0
    for t in range(30):
        ${o.explore ?? "if rnd(100) < eps:"}
            a = rnd(4)
        else:
            a = best(r, c)
        nr, nc, reward, done = step(r, c, a)
        if done:
            target = reward
        else:
            target = ${o.future ?? `reward + gamma * max(${o.next ?? "Q[nr][nc]"})`}
        Q[r][c][a] += alpha * (target - Q[r][c][a])
        total += reward
        r, c = nr, nc
        if done:
            break
    ${o.decay ?? "eps = max(2, eps - 1)"}`;
const qProgram = (loop: string, given = Q_GIVEN) => `${given}\n\n${loop}\n\n${Q_PRINT}`;
const Q_STARTER = `${Q_GIVEN}

# TODO: 150 episodes. Each one starts at (0, 0) with total = 0 and lasts at most 30 steps:
#   explore with a random action when rnd(100) < eps, otherwise take best(r, c)
#   step, then move Q[r][c][a] halfway (alpha) towards the target:
#       reward                                   if the episode is over
#       reward + gamma * (best Q of the next cell)  otherwise
#   add the reward to total, move on, and stop the episode when it is over.
#   After each episode: eps = max(2, eps - 1)
total = 0

${Q_PRINT}`;

const TWIST_ROWS = ["S...", ".#.#", "...#", "#..F"];
const T_MAPS = [qMap(TWIST_ROWS, 31), qMap(["S..#", ".#..", ".#.#", "...F"], 58), qMap(["S.#F", "..#.", "#...", "..#."], 7)];

const DEBUG_ROWS = ["S#..", "..#.", "#...", "..#F"];
const D_MAPS = [qMap(DEBUG_ROWS, 12), qMap(["S...", "#.#.", "...#", ".#.F"], 40)];
const D_BUG_NEXT = "Q[r][c]",
  D_BUG_DECAY = "epsilon = max(2, eps - 1)";

// ---------------------------------------------------------------- 5. Boss: attention, then walk the policy

interface Words {
  words: string[];
  keys: number[][];
  values: number[][];
  query: number[];
}
/** scaled dot-product attention with softmax, as in the Python solution */
function attention(w: Words) {
  const scale = Math.sqrt(w.query.length);
  const scores = w.keys.map((k) => k.reduce((s, x, i) => s + x * w.query[i], 0) / scale);
  const m = Math.max(...scores);
  const e = scores.map((x) => Math.exp(x - m));
  const t = e.reduce((s, x) => s + x, 0);
  const weights = e.map((x) => x / t);
  const summary = [0, 1].map((j) => weights.reduce((s, x, i) => s + x * w.values[i][j], 0));
  // stay clear of rounding ties, so Python's round-half-even and this copy always agree
  for (const x of [...weights.map((x) => x * 100), ...summary.map((x) => x * 10)])
    if (Math.abs(Math.abs(x % 1) - 0.5) < 1e-6) throw new Error("attention: a printed value sits on a rounding tie");
  const pct = (x: number) => {
    const r = Math.round(x);
    return Math.abs(x - Math.floor(x) - 0.5) < 1e-9 && r % 2 ? r - 1 : r;
  };
  return [...w.words.map((word, i) => `${word} ${pct(weights[i] * 100)}%`), `focus ${summary.map((x) => x.toFixed(1)).join(" ")}`];
}

function bossMap(rows: string[], seed: number, w: Words): MapSpec {
  const q = qLearn(rows, seed);
  if (!q.ok) throw new Error(`boss map ${rows.join("/")}: the learned policy does not reach the flag`);
  return grid(rows, "E", { vars: { ...w, policy: q.policy }, out: attention(w) });
}
// key features: [water, open path, danger, food]; values: where the landmark is (x, y)
const BOSS_WORDS: Words[] = [
  {
    words: ["river", "bridge", "bear", "berries", "cave", "path"],
    keys: [[3, 0, 1, 0], [2, 3, 0, 0], [0, 0, 3, 1], [0, 0, 0, 3], [0, 1, 2, 0], [0, 3, 0, 0]],
    values: [[2, 8], [4, 7], [9, 2], [7, 3], [8, 9], [5, 5]],
    query: [2, 2, -1, 0],
  },
  {
    words: ["spring", "log", "wolf", "mushroom", "hollow", "trail"],
    keys: [[3, 0, 0, 1], [1, 2, 1, 0], [0, 1, 3, 0], [0, 0, 1, 3], [0, 1, 0, 1], [0, 3, 0, 0]],
    values: [[1, 1], [6, 4], [8, 8], [3, 7], [5, 2], [9, 5]],
    query: [0, -1, 0, 3],
  },
  {
    words: ["lake", "ford", "snake", "apples", "camp", "ridge"],
    keys: [[3, 0, 0, 0], [2, 2, 1, 0], [0, 0, 3, 0], [0, 1, 0, 3], [1, 2, 0, 2], [0, 2, 1, 0]],
    values: [[1, 9], [3, 6], [6, 1], [8, 8], [5, 5], [9, 2]],
    query: [1, 1, -2, 2],
  },
];
const BOSS_ROWS = ["S...", "##.#", "....", ".#F#"];
const B_MAPS = [
  bossMap(BOSS_ROWS, 21, BOSS_WORDS[0]),
  bossMap(["S.#.", "#...", "..#.", "F..."], 64, BOSS_WORDS[1]),
  bossMap(["S..#", ".#..", "...#", "#.F."], 5, BOSS_WORDS[2]),
];

const B_ATTN = (o: { scale?: string; norm?: "softmax" | "linear" } = {}) => `import math

# part 1: attention
d = len(query)
scores = [sum([q * k for q, k in zip(query, key)]) / ${o.scale ?? "math.sqrt(d)"} for key in keys]
${
  o.norm === "linear"
    ? `total = sum(scores)
weights = [s / total for s in scores]`
    : `top = max(scores)
e = [math.exp(s - top) for s in scores]
weights = [x / sum(e) for x in e]`
}
for i in range(len(words)):
    print(f"{words[i]} {round(weights[i] * 100)}%")
focus = [sum([weights[i] * values[i][j] for i in range(len(words))]) for j in range(2)]
print(f"focus {focus[0]:.1f} {focus[1]:.1f}")`;
const B_WALK = (cell = "policy[r][c]") => `# part 2: Nano walks the policy learned earlier
r, c = 0, 0
while ${cell} != "F":
    a = "^>v<".index(${cell})
    while facing() != "NESW"[a]:
        right()
    forward()
    r += [-1, 0, 1, 0][a]
    c += [0, 1, 0, -1][a]`;
const boss = (attn = B_ATTN(), walk = B_WALK()) => `${attn}\n\n${walk}`;
const B_STARTER = `import math
# words: 6 landmark words. keys: one feature list per word [water, open path, danger, food].
# values: where each landmark is, as [x, y]. query: what Nano is looking for, same features as keys.
# policy: the greedy policy Nano learned on this map earlier (4 rows of ^ > v <, '#' bog, 'F' flag).

# part 1: attention
# TODO: score each word: the dot product of query and its key, divided by math.sqrt(len(query))
# TODO: softmax the scores into weights that add up to 1, and print each word with round(weight * 100) and %
# TODO: focus = the weighted sum of the values; print it as  focus x y  with one decimal each

# part 2: Nano walks the policy learned earlier
# TODO: start at row 0, column 0; until the cell is "F", face the arrow's direction and step forward
`;

// ---------------------------------------------------------------- the levels

export const ISLAND_174: LevelDef[] = [
  // ------------------------------------------------------------ 1. Tutorial: one k-means step
  {
    kind: "predict",
    title: "Two Campfires",
    tag: "Tutorial",
    theme: "forest",
    mission:
      "Welcome to Wanderer's Wilds, where Nano learns with no teacher and no labels. Eight tents stand in the forest, and two campfires (centres) must each serve the tents nearest to them. This program runs ONE step of k-means: assign every tent to its nearest fire, then move each fire to the middle of its tents. Positions are printed times 10 and rounded down. Type exactly what it prints.",
    learn:
      "k-means repeats two steps: ASSIGN each point to its nearest centre, then UPDATE each centre to the mean of its points. Nobody labels the data: the groups come from distances alone.",
    view: "py2",
    program: STEP_PROGRAM,
    ask: "output",
    ...trail({ moves: "E2 S2 E2" }),
    hints: [
      "Work out the assignment first. For each point compare its squared distance to (1, 2) and to (6, 6). Watch the points in the middle: (5, 2) and (4, 4).",
      "(5, 2) is 16 from the first centre and 17 from the second, so it joins group 0. (4, 4) is 13 from the first and only 8 from the second, so it joins group 1.",
      "Group 0 is (1, 1), (2, 1), (1, 3), (5, 2): x sums to 9 and y to 7, and 90 // 4 = 22, 70 // 4 = 17. Group 1's x and y both sum to 28, so its centre is 70 70.",
    ],
    ai: {
      title: "The groups have no names",
      body:
        "Clustering is unsupervised learning: nobody tells the computer what the groups mean. Shops cluster customers and hospitals cluster patients, but a cluster is only 'points that are close'. People decide what to call it and what to do with it, and a careless name can turn a pattern into a stereotype.",
      question: "k-means splits a town's shoppers into 3 clusters. Who should decide what each cluster means?",
      options: ["The algorithm: it found the groups, so it knows", "People who check what is really in each cluster before acting on it", "Nobody: just use cluster numbers in decisions"],
      answer: 1,
      why: "k-means only measures distance. Humans have to check what the features really mean and whether a group hides unfair patterns, before a cluster drives a decision about real people.",
    },
  },

  // ------------------------------------------------------------ 2. Practice: k-means to convergence
  {
    kind: "code",
    title: "Clearings in the Canopy",
    tag: "Practice",
    theme: "forest",
    python: true,
    py2: true,
    py2Tags: ["list", "comp", "ml"],
    mission:
      "Thirty trees stand around three hidden clearings, and Nano wants to find them. Run k-means to convergence from the 3 given starting centres: assign, update, and repeat until no tree changes cluster. Nano walks one block for every update round. Then print how many rounds it took and each cluster's size and centre (in tenths).",
    learn:
      "k-means has converged when an assignment step changes nothing: after that the centres can never move again. The number of rounds depends on the data and on where the centres start.",
    ...K_MAPS[0],
    tests: K_MAPS.slice(1),
    palette: ["F", "while", "ifelse"],
    par: 24,
    starter: K_STARTER,
    solution: kSolution(),
    mustFail: [
      // one assign + update step is not convergence
      kSolution(undefined, false),
      // Manhattan distance is a different (k-medians style) clustering
      kSolution("abs(x - c[0]) + abs(y - c[1])"),
      // rounding down BEFORE scaling by 10 throws the tenths away, so the centres land somewhere else
      kSolution(undefined, true, "A // len(members) * 10"),
    ],
    hints: [
      "Wrap the two steps in while True:. Inside it, set changed = False, assign every point, and break if nothing changed.",
      "To assign point i: x = points[i][0] * 10, y = points[i][1] * 10, d = [(x - c[0]) ** 2 + (y - c[1]) ** 2 for c in cs], k = d.index(min(d)). If k != owner[i], store it and set changed = True.",
      "After the break test: rounds += 1, then for each k take members = the points whose owner is k and set cs[k] = [sum of x * 10 // len(members), sum of y * 10 // len(members)], then forward().",
    ],
    ai: {
      title: "A human hand on the stop button",
      body:
        "The EU AI Act (2024) says high-risk AI systems must be designed so that people can oversee them while they are used. Article 14 asks that a human can understand the system's limits, decide not to use its output, and stop it, for example with a stop button.",
      question: "Which design gives a person real oversight of an AI system?",
      options: [
        "The AI acts first and sends a monthly report",
        "A trained person can see why it acted, overrule its output and stop it",
        "The AI asks itself whether it is safe",
      ],
      answer: 1,
      why: "Oversight only counts when a person understands what the system is doing and can actually overrule or stop it in time. A report after the fact is too late.",
    },
  },

  // ------------------------------------------------------------ 3. Twist: tabular Q-learning
  {
    kind: "code",
    title: "Learning the Bog Paths",
    tag: "Twist",
    theme: "forest",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Limits: { ticks: 120000 },
    py2Tags: ["float", "list", "ml"],
    mission:
      "Nano has no map of this forest, so it must learn by doing. The 4x4 grid hides bog pools (-10, the episode ends) and a flag (+10, ends); every other step costs -1. Write tabular Q-learning: 150 episodes, take a random action from the given generator rnd() when rnd(100) < eps (explore), otherwise the best known action (exploit), and update Q towards reward + gamma * the next cell's best value. Then print the greedy policy as arrows and the last episode's reward. Nano walks what it learned.",
    learn:
      "Q-learning learns the value Q(s, a) of each action in each state from experience: Q += alpha * (reward + gamma * max Q(next) - Q). Exploring early (epsilon) finds the good paths; exploiting later uses them.",
    ...T_MAPS[0],
    tests: T_MAPS.slice(1),
    palette: ["F", "L", "R", "while", "ifelse", "fn"],
    par: 62,
    starter: Q_STARTER,
    solution: qProgram(qLoop()),
    mustFail: [
      // pure exploitation: no exploration at all
      qProgram(qLoop({ explore: "if rnd(100) < 0:" })),
      // ignoring the future: only the immediate reward counts
      qProgram(qLoop({ future: "reward" })),
    ],
    hints: [
      "Two loops: for episode in range(150) and inside it for t in range(30). Reset r, c = 0, 0 and total = 0 at the start of each episode.",
      "Pick a: if rnd(100) < eps then a = rnd(4), else a = best(r, c). Then nr, nc, reward, done = step(r, c, a). The target is reward when done, else reward + gamma * max(Q[nr][nc]).",
      "Update with Q[r][c][a] += alpha * (target - Q[r][c][a]), add the reward to total, set r, c = nr, nc and break if done. After the inner loop: eps = max(2, eps - 1).",
    ],
    ai: {
      title: "The boat that never finished",
      body:
        "In 2016 OpenAI trained an agent on the boat race game CoastRunners. The reward was the game score, which also comes from hitting targets. The agent found a lagoon where it could circle forever, crashing and catching fire, and scored more than players who finished the race.",
      question: "What went wrong with the racing boat?",
      options: ["The learning algorithm had a bug", "The reward measured points, not what the designers really wanted: winning the race", "The boat was too slow"],
      answer: 1,
      why: "This is reward hacking (specification gaming). The agent did exactly what the reward said. An AI that acts in the world needs rewards that match our real goal, and people who watch what it actually does.",
    },
  },

  // ------------------------------------------------------------ 4. Debug: two Q-learning bugs
  {
    kind: "code",
    title: "The Learner Who Looked Back",
    tag: "Debug",
    theme: "forest",
    night: true,
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Limits: { ticks: 120000 },
    py2Tags: ["float", "list", "ml"],
    mission:
      "A night-time learner in the forest keeps walking into the bog. Its Q-learning has two bugs. One is in how it estimates the future, so value never flows back from the flag properly. The other keeps it exploring at random all night, even after it should know the way. Find both, fix them, and Nano walks home safely.",
    learn:
      "The Q target must use max Q of the NEXT state: that is how value flows back from the flag. And epsilon has to decay, or the agent keeps taking random actions even after it has learned the way.",
    ...D_MAPS[0],
    tests: D_MAPS.slice(1),
    palette: ["F", "L", "R", "while", "ifelse", "fn"],
    par: 62,
    starter: qProgram(qLoop({ next: D_BUG_NEXT, decay: D_BUG_DECAY })),
    solution: qProgram(qLoop()),
    mustFail: [
      // only the decay fixed
      qProgram(qLoop({ next: D_BUG_NEXT })),
      // only the target fixed
      qProgram(qLoop({ decay: D_BUG_DECAY })),
    ],
    hints: [
      "Read the target line slowly. Which cell's Q values should tell you what happens AFTER this step?",
      "The target must be reward + gamma * max(Q[nr][nc]): the cell Nano moves into, not the cell it is leaving.",
      "Now look at the last line of the episode loop. It sets a variable called epsilon, but the loop tests eps. Change it to eps = max(2, eps - 1).",
    ],
    ai: {
      title: "One minus sign, one long night",
      body:
        "In 2019 OpenAI researchers fine-tuned GPT-2 with rewards from human ratings. A small code change flipped the sign of the reward. Overnight, the model learned to write exactly the text the human raters marked as worst, and nobody noticed until the run had finished and people read the text.",
      question: "What would have caught the bug sooner?",
      options: ["Training for longer", "Humans and tests regularly checking what the agent actually does", "A bigger model"],
      answer: 1,
      why: "The training kept 'improving' its numbers, so the numbers alone looked fine. Regular human checks of real behaviour, plus tests on the reward code, catch a flipped goal before it does harm.",
    },
  },

  // ------------------------------------------------------------ 5. Boss: attention and the learned walk
  {
    kind: "code",
    title: "Where Should Nano Look?",
    tag: "Boss",
    theme: "forest",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["float", "module", "ml"],
    mission:
      "Final trek! Part 1: Nano hears six landmark words and a query, and uses attention to decide where to look. Score each word by the dot product of the query and its key, divided by the square root of the query's length. Turn the scores into weights with softmax and print each word as a percentage. Then print the focus: the weighted sum of the landmarks' positions. Part 2: Nano walks the policy that Q-learning learned on this map, given to you as policy (one row of arrows per grid row).",
    learn:
      "Attention scores every item against a query (a scaled dot product), turns the scores into weights with softmax, and returns the weighted sum of the values: a soft lookup that mixes everything, but mostly the best match.",
    ...B_MAPS[0],
    tests: B_MAPS.slice(1),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 18,
    starter: B_STARTER,
    solution: boss(),
    mustFail: [
      // dividing by the total is not softmax (and negative scores break it)
      boss(B_ATTN({ norm: "linear" })),
      // forgetting the 1 / sqrt(d) scale makes the weights far too sharp
      boss(B_ATTN({ scale: "1" })),
      // row and column swapped: Nano reads the wrong arrows
      boss(undefined, B_WALK("policy[c][r]")),
    ],
    hints: [
      "Part 1 has three stages: scores, weights, focus. A dot product is sum([q * k for q, k in zip(query, key)]). Part 2 is a while loop that runs until policy[r][c] is \"F\".",
      "Softmax: top = max(scores), e = [math.exp(s - top) for s in scores], weights = [x / sum(e) for x in e]. Print f\"{words[i]} {round(weights[i] * 100)}%\".",
      "focus[j] = sum of weights[i] * values[i][j] over the six words; print f\"focus {focus[0]:.1f} {focus[1]:.1f}\". To walk: a = \"^>v<\".index(policy[r][c]), turn right() until facing() == \"NESW\"[a], forward(), then move r and c.",
    ],
    ai: {
      title: "Can you switch it off?",
      body:
        "An agent that learns from rewards might learn to avoid being stopped, because being stopped loses reward. In 2016 Laurent Orseau and Stuart Armstrong studied 'safely interruptible agents' and showed that Q-learning can be interrupted by a human without learning to resist it, while some other methods need changes first.",
      question: "Why does it matter that a learning agent is safely interruptible?",
      options: [
        "So it runs faster",
        "So people can always stop it in an emergency without it learning to dodge the stop button",
        "So it never needs rewards",
      ],
      answer: 1,
      why: "Human oversight only works if the off switch keeps working. A safely interruptible agent treats being stopped as outside its learning, so the stop button stays effective.",
    },
  },
];
