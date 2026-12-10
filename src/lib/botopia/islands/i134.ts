// Island 134 "Matrix Meadows" (Y1, island 10 of 13: University Year 1: Foundations of Computer Science).
// Topic: Linear algebra: vectors, matrices, matrix-vector and matrix-matrix products, transformations, and solving small systems
// Strands: MTH, ALG, AI. Theme: meadow. Full brief: docs/botopia-islands.json ("134").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: dot([1,2,3],[4,5,6]) and a 2x2 matrix times a vector. Predict both.
//   2. Practice (py2, write-program): Write matmul(A, B) and check (AB)C == A(BC) on 3 small integer cases.
//   3. Twist (py2, write-program): Integer 90-degree rotation matrices turn Nano's facing vector; apply a list of turns and print the final facing, then drive it.
//   4. Debug (py2, fix-bug): matmul uses B[i][k] instead of B[k][j], and a 3x2 times 2x3 crashes. Fix both (floats on; round to 2 places).
//   5. Boss (py2, mini-project): Solve 3 small linear systems by Gaussian elimination with rounding to 2 places (CPython-checked); print the solution or 'NO UNIQUE SOLUTION'.
// Notes: vectors use x = east and y = north, so the left-turn matrix [[0, -1], [1, 0]] sends east [1, 0] to
// north [0, 1]. The Debug and Boss levels use py2Mode "uni" (real floats); their printed answers were worked
// out with CPython 3 using the exact same arithmetic, and the data avoids x.xx5 ties and -0.0 so the rounding
// is the same everywhere. In the Boss each map holds 3 systems, and every system with a unique solution lays
// one stepping stone (Nano steps forward once), so a solver that "solves" a singular system walks into water.
import type { LevelDef, MapSpec } from "../levels.ts";
import { grid, trails } from "./trail.ts";

type Mat = number[][];

// ---------------------------------------------------------------- 2. Practice: (AB)C == A(BC)

const mul = (A: Mat, B: Mat): Mat => A.map((row) => B[0].map((_, j) => row.reduce((s, a, k) => s + a * B[k][j], 0)));
const show = (v: number[]) => `[${v.join(", ")}]`;

const TRIPLES: Array<{ moves: string; A: Mat; B: Mat; C: Mat }> = [
  { moves: "E5", A: [[1, 2], [3, 4]], B: [[0, 1], [1, 0]], C: [[2, 0], [1, 1]] },
  { moves: "S4", A: [[1, 0, 2], [0, 1, 1]], B: [[1, 1], [2, 0], [0, 3]], C: [[1, -1], [2, 1]] },
  { moves: "N6", A: [[2, 1], [0, 1], [1, -1]], B: [[1, 0, 1], [2, 1, 0]], C: [[1], [0], [2]] },
];
const triple = (t: (typeof TRIPLES)[number]) => ({
  moves: t.moves,
  vars: { A: t.A, B: t.B, C: t.C },
  out: [...mul(mul(t.A, t.B), t.C).map(show), "True"],
});
const MATMUL = (o: { k?: string; j?: string; body?: string } = {}) =>
  "def matmul(A, B):\n" +
  "    R = []\n" +
  "    for i in range(len(A)):\n" +
  "        row = []\n" +
  `        for j in range(${o.j ?? "len(B[0])"}):\n` +
  "            s = 0\n" +
  `            for k in range(${o.k ?? "len(B)"}):\n` +
  `                s += ${o.body ?? "A[i][k] * B[k][j]"}\n` +
  "            row.append(s)\n" +
  "        R.append(row)\n" +
  "    return R";
const ASSOC_CHECK =
  "lhs = matmul(matmul(A, B), C)\nfor row in lhs:\n    print(row)\nprint(lhs == matmul(A, matmul(B, C)))\nwhile not at_flag():\n    forward()";

// ---------------------------------------------------------------- 3. Twist: turning with matrices

const L: Mat = [[0, -1], [1, 0]];
const R: Mat = [[0, 1], [-1, 0]];
const U: Mat = [[-1, 0], [0, -1]];
const NAMES: Record<string, string> = { "1,0": "E", "0,1": "N", "-1,0": "W", "0,-1": "S" };

/** A plus-shaped meadow: Nano in the middle facing east, a dead-end arm each way, the flag on arm `to`. */
function cross(to: "N" | "S" | "W", turns: Mat[]): MapSpec {
  const n = 3;
  const rows = Array.from({ length: 2 * n + 1 }, (_, z) =>
    Array.from({ length: 2 * n + 1 }, (_, x) => (x === n || z === n ? "." : "#")).join(""),
  );
  const put = (x: number, z: number, c: string) => (rows[z] = rows[z].slice(0, x) + c + rows[z].slice(x + 1));
  put(n, n, "S");
  if (to === "N") put(n, 0, "F");
  if (to === "S") put(n, 2 * n, "F");
  if (to === "W") put(0, n, "F");
  let f = [1, 0];
  for (const T of turns) f = [T[0][0] * f[0] + T[0][1] * f[1], T[1][0] * f[0] + T[1][1] * f[1]];
  const d = NAMES[`${f[0]},${f[1]}`];
  if (d !== to) throw new Error(`turns end facing ${d}, not ${to}`);
  return grid(rows, "E", { vars: { turns }, out: [`${show(f)} ${d}`] });
}
const TURN_MAPS = [cross("S", [L, R, R, U, L, L]), cross("N", [R, R, U, L]), cross("W", [U, L, L, R, U, R, L, L])];

const MATVEC = "def matvec(M, v):\n    return [sum(M[i][k] * v[k] for k in range(len(v))) for i in range(len(M))]";
const NAMES_PY = 'names = {(1, 0): "E", (0, 1): "N", (-1, 0): "W", (0, -1): "S"}';
const TURN_DRIVE = (o: { apply?: string; turn?: boolean } = {}) =>
  `${MATVEC}\n\n${NAMES_PY}\n` +
  (o.apply ?? "f = [1, 0]\nfor T in turns:\n    f = matvec(T, f)") +
  "\nd = names[tuple(f)]\nprint(f, d)\n" +
  (o.turn === false ? "" : "while facing() != d:\n    left()\n") +
  "while not at_flag():\n    forward()";

// ---------------------------------------------------------------- 4. Debug: the neural layer that crashes

const LAYERS: Array<{ moves: string; A: number[][]; B: number[][]; out: string[] }> = [
  {
    moves: "E4",
    A: [[0.5, 1.5], [2.5, -1.2]],
    B: [[0.1, 0.2], [0.3, 0.4]],
    out: ["[0.5, 0.7]", "[-0.11, 0.02]"],
  },
  {
    moves: "S5",
    A: [[1.5, 0.5], [0.2, 0.1], [-1.5, 2.5]],
    B: [[0.1, 0.2, 0.3], [1.5, 0.3, -0.5]],
    out: ["[0.9, 0.45, 0.2]", "[0.17, 0.07, 0.01]", "[3.6, 0.45, -1.7]"],
  },
  {
    moves: "E6",
    A: [[0.1, 0.2, 0.3], [1.5, 2.5, 3.5]],
    B: [[1.5, 0.5], [0.5, 1.5], [2.5, 0.7]],
    out: ["[1.0, 0.56]", "[12.25, 6.95]"],
  },
];
const FMATMUL = (k: string, body: string) =>
  "def matmul(A, B):\n" +
  "    R = []\n" +
  "    for i in range(len(A)):\n" +
  "        row = []\n" +
  "        for j in range(len(B[0])):\n" +
  "            s = 0.0\n" +
  `            for k in range(${k}):\n` +
  `                s += ${body}\n` +
  "            row.append(round(s, 2))\n" +
  "        R.append(row)\n" +
  "    return R\n\n" +
  "for row in matmul(A, B):\n    print(row)\nwhile not at_flag():\n    forward()";

// ---------------------------------------------------------------- 5. Boss: Gaussian elimination

const SYSTEMS: Array<{ moves: string; systems: Array<[Mat, number[]]>; out: string[] }> = [
  {
    moves: "E2",
    systems: [
      [[[0, 2, 1], [1, 1, 1], [2, 1, 3]], [7, 6, 13]],
      [[[0.1, 0.2, 0.3], [0.4, 0.5, 0.6], [0.7, 0.8, 0.9]], [1, 2, 3]],
      [[[2, 1, -1], [-3, -1, 2], [-2, 1, 2]], [8, -11, -3]],
    ],
    out: ["[1.0, 2.0, 3.0]", "NO UNIQUE SOLUTION", "[2.0, 3.0, -1.0]"],
  },
  {
    moves: "S3",
    systems: [
      [[[0.3, 0.1], [0.2, 0.7]], [0.5, 0.9]],
      [[[1, 1, 1], [0, 2, 5], [2, 5, -1]], [6, -4, 27]],
      [[[0, 1, 2], [3, 0, 1], [1, 2, 0]], [1, 1, 1]],
    ],
    out: ["[1.37, 0.89]", "[5.0, 3.0, -2.0]", "[0.23, 0.38, 0.31]"],
  },
  {
    moves: "N1",
    systems: [
      [[[4, -2, 1], [-2, 4, -2], [1, -2, 4]], [11, -16, 17]],
      [[[0.2, 0.4, 0.6], [0.1, 0.7, 0.3], [0.3, 1.1, 0.9]], [1, 2, 3]],
      [[[1, 2, 3], [4, 5, 6], [7, 8, 9]], [1, 2, 3]],
    ],
    out: ["[1.0, -2.0, 3.0]", "NO UNIQUE SOLUTION", "NO UNIQUE SOLUTION"],
  },
];
const SOLVE = (o: { pivot?: boolean; zero?: string; show?: string } = {}) =>
  "def solve(A, b):\n" +
  "    n = len(A)\n" +
  "    M = [A[i][:] + [b[i]] for i in range(n)]\n" +
  "    for c in range(n):\n" +
  (o.pivot === false ? "        p = c\n" : "        p = max(range(c, n), key=lambda r: abs(M[r][c]))\n") +
  `        if ${o.zero ?? "abs(M[p][c]) < 1e-9"}:\n` +
  "            return None\n" +
  "        M[c], M[p] = M[p], M[c]\n" +
  "        for r in range(c + 1, n):\n" +
  "            f = M[r][c] / M[c][c]\n" +
  "            for k in range(c, n + 1):\n" +
  "                M[r][k] -= f * M[c][k]\n" +
  "    x = [0] * n\n" +
  "    for i in range(n - 1, -1, -1):\n" +
  "        s = sum(M[i][k] * x[k] for k in range(i + 1, n))\n" +
  "        x[i] = (M[i][n] - s) / M[i][i]\n" +
  "    return x\n\n" +
  "for A, b in systems:\n" +
  "    x = solve(A, b)\n" +
  "    if x is None:\n" +
  '        print("NO UNIQUE SOLUTION")\n' +
  "    else:\n" +
  `        print(${o.show ?? "[round(v, 2) for v in x]"})\n` +
  "        forward()";

export const ISLAND_134: LevelDef[] = [
  // 1. Tutorial: predict a dot product and a matrix-vector product
  {
    kind: "predict",
    title: "Daisy Dot",
    tag: "Tutorial",
    theme: "meadow",
    mission:
      "Welcome to Matrix Meadows! dot(u, v) multiplies the numbers in matching positions and adds them up. Then a 2x2 matrix M meets a vector x. Read the program and predict both printed lines.",
    learn:
      "The dot product of two vectors is the sum of the products in matching positions. A matrix times a vector is just one dot product per row: row i of M dotted with x gives entry i of the answer.",
    view: "py2",
    program:
      "def dot(u, v):\n    total = 0\n    for i in range(len(u)):\n        total += u[i] * v[i]\n    return total\n\nprint(dot([1, 2, 3], [4, 5, 6]))\nM = [[2, 1], [0, 3]]\nx = [4, 5]\nprint([dot(row, x) for row in M])",
    ask: "output",
    heights: ["1111111", "1111111"],
    objects: ["E......", "......F"],
    hints: [
      "Start with the first line: dot pairs 1 with 4, 2 with 5 and 3 with 6.",
      "dot([1, 2, 3], [4, 5, 6]) is 1*4 + 2*5 + 3*6. For the second line, each ROW of M is dotted with x = [4, 5], and the results go into a list.",
      "Row [2, 1] gives 2*4 + 1*5 = 13. Row [0, 3] gives 0*4 + 3*5. The second line is a list of those two numbers.",
    ],
    ai: {
      title: "A neuron is a dot product",
      body:
        "An artificial neuron takes its inputs, multiplies each one by a weight and adds them up: that is exactly a dot product of the input vector with the weight vector. Then it adds a bias and passes the total through a simple function. Big language models do billions of these multiply-and-add steps for every word they write.",
      question: "A neuron has weights [2, -1] and gets inputs [3, 4]. What is its weighted sum (before the bias)?",
      options: ["2", "10", "-4"],
      answer: 0,
      why: "2*3 + (-1)*4 = 6 - 4 = 2. A negative weight means that input pushes the neuron's output down.",
    },
  },
  // 2. Practice: write matmul and test associativity
  {
    kind: "code",
    title: "Clover Products",
    tag: "Practice",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["list", "algo", "param"],
    mission:
      "Write matmul(A, B) for any shapes that fit: A is n x m, B is m x p, and the answer is n x p. Each map gives three integer matrices A, B and C. The rest of the program prints (AB)C row by row, then checks it equals A(BC). Make it print True on all 3 maps, then Nano can stroll to the flag.",
    learn:
      "Entry [i][j] of AB is row i of A dotted with column j of B, so you need three nested loops: i over A's rows, j over B's columns, and k over the shared middle size. Matrix multiplication is associative: (AB)C == A(BC), even though AB != BA in general.",
    ...trails(triple(TRIPLES[0]), triple(TRIPLES[1]), triple(TRIPLES[2])),
    palette: ["F", "while"],
    par: 17,
    starter:
      "def matmul(A, B):\n    # A is n x m, B is m x p: the answer R is n x p\n    # R[i][j] = A[i][0] * B[0][j] + A[i][1] * B[1][j] + ... (m terms)\n    return []\n\n" +
      ASSOC_CHECK,
    solution: `${MATMUL()}\n\n${ASSOC_CHECK}`,
    mustFail: [
      // multiplies matching entries instead of rows by columns
      `${MATMUL({ j: "len(A[0])", k: "1", body: "A[i][j] * B[i][j]" })}\n\n${ASSOC_CHECK}`,
      // assumes square matrices: the middle loop runs over A's rows
      `${MATMUL({ k: "len(A)" })}\n\n${ASSOC_CHECK}`,
      // the answer gets A's width instead of B's
      `${MATMUL({ j: "len(A[0])" })}\n\n${ASSOC_CHECK}`,
    ],
    hints: [
      "Build the answer one row at a time. Which sizes do the three loops need? Map 2 has a 2x3 times a 3x2, so the shapes really matter.",
      "i runs over range(len(A)), j over range(len(B[0])) (B's columns) and k over range(len(B)), the size A and B share. Add A[i][k] * B[k][j] into s.",
      "for i in range(len(A)): row = [] ... for j in range(len(B[0])): s = 0, then for k in range(len(B)): s += A[i][k] * B[k][j]; append s to row, and row to R.",
    ],
    ai: {
      title: "Why AI runs on graphics cards",
      body:
        "A neural network layer is one big matrix product: the weight matrix times a batch of input vectors. GPUs were first built to draw 3D game graphics, which is also matrix maths, and they can do thousands of multiply-adds at the same time. That is why modern AI is trained on GPUs and special matrix chips.",
      question: "Why is a GPU so much faster than a normal processor for training a neural network?",
      options: [
        "It does thousands of independent multiply-adds at once, and a matrix product is full of them",
        "It stores the answers to every question in advance",
        "It only works with small numbers, so it never makes mistakes",
      ],
      answer: 0,
      why: "Every entry of a matrix product can be computed separately from the others, so a chip with thousands of small cores can work on many entries in parallel.",
    },
  },
  // 3. Twist: rotation matrices turn Nano's facing vector
  {
    kind: "code",
    title: "Turning Tulips",
    tag: "Twist",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["list", "tuple", "dict", "comp"],
    mission:
      "Nano faces east, the vector f = [1, 0] (x points east, y points north). The list turns holds 2x2 rotation matrices: [[0, -1], [1, 0]] turns left, [[0, 1], [-1, 0]] turns right, and [[-1, 0], [0, -1]] turns around. Apply them all with matvec, print the final f and its compass letter, then turn Nano to face it and drive to the flag. The other paths are dead ends!",
    learn:
      "A matrix is a transformation: multiplying a vector by a rotation matrix turns it. Each new entry is a ROW of the matrix dotted with the vector, and applying several turns one after another builds up the final direction.",
    heights: TURN_MAPS[0].heights,
    objects: TURN_MAPS[0].objects,
    vars: TURN_MAPS[0].vars,
    out: TURN_MAPS[0].out,
    tests: TURN_MAPS.slice(1),
    palette: ["F", "L", "R", "while"],
    par: 12,
    starter: `${MATVEC}\n\n${NAMES_PY}\nf = [1, 0]\n# apply every matrix in turns to f\n# then print(f, d) where d = names[tuple(f)]\n# turn Nano until facing() == d, and drive to the flag`,
    solution: TURN_DRIVE(),
    mustFail: [
      // multiplies the vector by the COLUMNS: that is the opposite turn, so left and right swap
      TURN_DRIVE({ apply: "f = [1, 0]\nfor T in turns:\n    f = [T[0][0] * f[0] + T[1][0] * f[1], T[0][1] * f[0] + T[1][1] * f[1]]" }),
      // only the last turn counts: each turn starts again from east instead of from f
      TURN_DRIVE({ apply: "f = [1, 0]\nfor T in turns:\n    g = matvec(T, [1, 0])\nf = g" }),
      // works out the direction but never turns Nano, so it drives east into a dead end
      TURN_DRIVE({ turn: false }),
    ],
    hints: [
      "Start with f = [1, 0] and replace f with matvec(T, f) for every T in turns. Check by hand: the left matrix sends [1, 0] to [0, 1], which is north.",
      "After the loop, d = names[tuple(f)] gives the letter (a list can't be a dictionary key, a tuple can). print(f, d) prints both.",
      "Turn with  while facing() != d: left()  and then drive with  while not at_flag(): forward().",
    ],
    ai: {
      title: "Every game frame is matrix maths",
      body:
        "In a 3D game, every corner of every model is a vector. To draw a frame, the computer multiplies millions of them by rotation, scaling and camera matrices, often 60 times a second. Photo apps rotate and resize pictures with the same kind of matrices.",
      question: "A game wants to turn a character AND then shrink it. Why do programmers often multiply the two matrices together first?",
      options: [
        "One combined matrix does both jobs, so each corner needs one product instead of two",
        "Matrices must always be multiplied before use or they don't work",
        "It makes the character look more realistic",
      ],
      answer: 0,
      why: "Because matrix multiplication is associative, S(Rv) = (SR)v. Combining the matrices once saves a lot of work when there are millions of vectors.",
    },
  },
  // 4. Debug: rows mixed up with columns, and a crash on non-square shapes
  {
    kind: "code",
    title: "Crossed Columns",
    tag: "Debug",
    theme: "meadow",
    night: true,
    python: true,
    py2: true,
    py2Tags: ["float", "list", "algo"],
    py2Mode: "uni",
    mission:
      "This tiny neural layer multiplies a weight matrix A by an input matrix B and rounds every entry to 2 places. On map 1 the numbers are wrong, on map 2 (a 3x2 times a 2x3) it crashes, and on map 3 it quietly skips part of the sum. There are two bugs. Fix both so every map prints the right rows.",
    learn:
      "In R[i][j], the row index i belongs to A and the column index j belongs to B: the term is A[i][k] * B[k][j]. The k loop runs over the shared size, len(B) (which is also len(A[0])), not over len(A), which only works for square matrices.",
    ...trails(
      { moves: LAYERS[0].moves, vars: { A: LAYERS[0].A, B: LAYERS[0].B }, out: LAYERS[0].out },
      { moves: LAYERS[1].moves, vars: { A: LAYERS[1].A, B: LAYERS[1].B }, out: LAYERS[1].out },
      { moves: LAYERS[2].moves, vars: { A: LAYERS[2].A, B: LAYERS[2].B }, out: LAYERS[2].out },
    ),
    palette: ["F", "while"],
    par: 15,
    starter: FMATMUL("len(A)", "A[i][k] * B[i][k]"),
    solution: FMATMUL("len(B)", "A[i][k] * B[k][j]"),
    mustFail: [
      // fixes the index but still assumes square matrices
      FMATMUL("len(A)", "A[i][k] * B[k][j]"),
      // fixes the loop size but still walks along a row of B
      FMATMUL("len(B)", "A[i][k] * B[i][k]"),
    ],
    hints: [
      "Map 1 is square and still wrong, so look at the line that adds up s first. Which index should pick the row of B, and which the column?",
      "Bug 1: B[i][k] reads row i of B, but you need column j, row k: B[k][j]. Bug 2 shows on maps 2 and 3: k must cover the size A and B share.",
      "Line 8 becomes  s += A[i][k] * B[k][j]  and line 7 becomes  for k in range(len(B)):  (len(A[0]) works too).",
    ],
    ai: {
      title: "Filters are matrices too",
      body:
        "A photo is a grid of numbers. A blur filter replaces each pixel with a weighted sum of its neighbours, using a small grid of weights called a kernel; a sharpen filter uses a different kernel. Beauty filters on social media use these tricks, plus AI models, to smooth skin or reshape faces in real time.",
      question: "Many apps now add beauty filters by default. What do you think about that?",
      options: [
        "Filters should be off by default, so people choose to use them",
        "It's fine: people know photos are edited",
        "Apps should label photos that were changed",
      ],
      answer: -1,
      whyEach: [
        "A reasonable view: defaults are powerful, and most people never change them, so off-by-default keeps the choice with the user.",
        "Some people do know, but studies suggest that seeing many smoothed faces can still change what looks 'normal', especially for young people.",
        "Some countries have tried rules like this for adverts with retouched bodies. Labels help, but they are easy to miss.",
      ],
      why: "A filter is just maths on a grid of numbers, but the choices around it (defaults, labels, who it is shown to) affect how people see themselves.",
    },
  },
  // 5. Boss: Gaussian elimination with partial pivoting
  {
    kind: "code",
    title: "Meadow Solver",
    tag: "Boss",
    theme: "meadow",
    python: true,
    py2: true,
    py2Tags: ["float", "algo", "lambda", "comp"],
    py2Mode: "uni",
    mission:
      "Boss! Each map gives systems, a list of 3 linear systems [A, b], and you must solve A x = b by Gaussian elimination. For each one, print x as a list rounded to 2 places, or print NO UNIQUE SOLUTION. Every solved system lays a stepping stone, so call forward() once for it. Watch out: some systems start with a 0 pivot, and a float that should be 0 is often not exactly 0.",
    learn:
      "Gaussian elimination clears the entries below each pivot, then back-substitutes from the last row up. Partial pivoting swaps in the row with the biggest pivot, and a pivot smaller than a tiny tolerance means the system has no unique solution: never test floats with == 0.",
    ...trails(
      { moves: SYSTEMS[0].moves, vars: { systems: SYSTEMS[0].systems }, out: SYSTEMS[0].out },
      { moves: SYSTEMS[1].moves, vars: { systems: SYSTEMS[1].systems }, out: SYSTEMS[1].out },
      { moves: SYSTEMS[2].moves, vars: { systems: SYSTEMS[2].systems }, out: SYSTEMS[2].out },
    ),
    palette: ["F", "ifelse", "fn"],
    par: 24,
    starter:
      "def solve(A, b):\n    n = len(A)\n    M = [A[i][:] + [b[i]] for i in range(n)]  # the augmented matrix [A | b]\n    # for each column c: pick the row p (from c down) with the biggest abs(M[p][c])\n    #   if that pivot is smaller than 1e-9, return None; else swap rows c and p\n    #   then subtract a multiple of row c from every row below it\n    # back-substitute from the last row up and return x\n    return None\n\nfor A, b in systems:\n    x = solve(A, b)\n    # print x rounded to 2 places and forward(), or print NO UNIQUE SOLUTION",
    solution: SOLVE(),
    mustFail: [
      // no pivoting: a 0 in the pivot spot looks like "no solution" even when there is one
      SOLVE({ pivot: false }),
      // tests the float pivot with == 0: rounding noise lets a singular system through
      SOLVE({ zero: "M[p][c] == 0" }),
      // forgets to round, so 3.0000000000000004 is printed
      SOLVE({ show: "x" }),
    ],
    hints: [
      "Work column by column. In column c, the pivot is M[c][c]; for every row r below it, f = M[r][c] / M[c][c], and row r -= f * row c makes M[r][c] zero.",
      "Before eliminating, pick p = the row from c down with the biggest abs(M[p][c]) (max with key=lambda r: abs(M[r][c])). If abs(M[p][c]) < 1e-9, return None; otherwise swap rows c and p.",
      "Back-substitute: for i from n - 1 down to 0, x[i] = (M[i][n] - sum of M[i][k] * x[k] for k > i) / M[i][i]. Then print [round(v, 2) for v in x] and forward(), or print NO UNIQUE SOLUTION.",
    ],
    ai: {
      title: "From ancient China to machine learning",
      body:
        "Elimination is old: the Chinese book The Nine Chapters on the Mathematical Art solved systems this way about 2,000 years ago, long before Gauss. Today, fitting a straight line through data, the simplest machine learning model, means solving a small linear system, and science and engineering software solves ones with millions of unknowns.",
      question: "Your solver finds a pivot of 0.0000000000000001 in a system that should be singular. What is the most likely reason?",
      options: [
        "Floating-point rounding: the true value is 0, but tiny errors crept in",
        "The system has a unique solution with very big numbers",
        "Python made a random mistake",
      ],
      answer: 0,
      why: "Numbers like 0.1 cannot be stored exactly in binary, so a value that should be 0 can come out as 1e-16. That is why solvers compare pivots with a small tolerance instead of == 0.",
    },
  },
];
