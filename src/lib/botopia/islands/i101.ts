// Island 101 "Gate Garden" (G10, island 8 of 11: Code Craft 1: Tracing, Sorting, Codes and Objects).
// Topic: Boolean algebra: De Morgan's laws and 3-input circuits, ending in a half adder
// Strands: MTH, SYS, PRG. Theme: maze. Full brief: docs/botopia-islands.json ("101").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: not (a and b) and (not a) or (not b) printed side by side for all 4 rows. Predict the rows and whether they always match.
//   2. Practice (py2, fill-gap): Fill Q = (A and B) or not C as 0/1 logic and print all 8 rows in order.
//   3. Twist (py2, test-cases): 'Forward if path ahead and no rock, otherwise turn right' as one expression of path_ahead() and rock_ahead(), driving Nano through a hedge maze on 2 maps.
//   4. Debug (py2, fix-bug): XOR is written as (a or b), and not(a and b) was 'simplified' to (not a and not b). Print both tables side by side and fix both.
//   5. Boss (py2, mini-project): For bits a and b print 'a b -> sum carry' (sum = XOR, carry = AND), then use it to add two 1-bit sensor readings that tell Nano how many steps to take.
//
// Adaptations (the verifier is the judge):
// - Practice: the 8-row table is the same on every map, so the circuit's output also drives Nano: each
//   row is one step down the hedge avenue, and every row where Q is 0 has a rock to dig first. A typed-in
//   table without the circuit no longer reaches the flag.
// - Twist: in this engine path_ahead() is already False when a rock blocks the way, so "path ahead and no
//   rock" would equal path_ahead() alone. The rule keeps both sensors and the same idea (a written rule
//   becomes one Boolean expression): "turn right only when there is no path AND no rock ahead; otherwise
//   dig and step". The classic De Morgan slip, not (path and rock), spins Nano forever.
// - Debug: both maps must print different tables (so a typed-in answer can't pass), so each map gives
//   the gate pairs as data (pairs) in its own order instead of fixed nested loops.
import type { LevelDef } from "../levels.ts";
import { trail, trails } from "./trail.ts";

// ---------------------------------------------------------------- Practice: Q = (A and B) or not C
// Rows in order 000 .. 111. Q is 0 on rows 001, 011 and 101, so road cells 2, 4 and 6 hold a rock.
const Q_ROWS: string[] = [];
const Q_ROCKS: Record<number, string> = {};
for (let a = 0; a < 2; a++)
  for (let b = 0; b < 2; b++)
    for (let c = 0; c < 2; c++) {
      const q = (a && b) || !c ? 1 : 0;
      Q_ROWS.push(`${a} ${b} ${c} ${q}`);
      if (!q) Q_ROCKS[Q_ROWS.length] = "R";
    }

// ---------------------------------------------------------------- Debug: XOR and NAND side by side
const xorNand = (pairs: number[][]) => pairs.map(([a, b]) => `${a} ${b} ${a !== b ? 1 : 0} ${a && b ? 0 : 1}`);
const PAIRS_A = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
];
const PAIRS_B = [
  [1, 1],
  [1, 0],
  [0, 1],
  [0, 0],
];

// ---------------------------------------------------------------- Boss: half adder
const HALF_TABLE = ["0 0 -> 0 0", "0 1 -> 1 0", "1 0 -> 1 0", "1 1 -> 0 1"];
/** A staircase road (east, south, east, ...) whose leg lengths are the sums of the readings. Stubs (short
 *  dead ends straight ahead at the corners) mean "walk until the path ends" overshoots: the sum must count. */
function adderMap(readings: number[][]) {
  const legs = readings.map(([a, b]) => a + b);
  if (legs.some((n) => n < 1)) throw new Error("every reading pair must add up to at least 1");
  return trail({
    moves: legs.map((n, i) => `${i % 2 ? "S" : "E"}${n}`).join(" "),
    vars: { readings },
    stubs: true,
    out: [...HALF_TABLE, ...readings.map(([a, b]) => `${a} + ${b} = ${a & b}${a ^ b}`)],
  });
}
const READ_A = [
  [1, 0],
  [1, 1],
  [0, 1],
  [1, 1],
  [1, 0],
];
const READ_B = [
  [1, 1],
  [0, 1],
  [1, 1],
  [1, 1],
  [0, 1],
  [1, 0],
];

// mine() with no rock ahead stops the run, so the "dig" half of the rule checks for the rock first
const TWIST_SOLUTION =
  "while not at_flag():\n    if not path_ahead() and not rock_ahead():\n        right()\n    else:\n        if rock_ahead():\n            mine()\n        forward()";
const twistWith = (cond: string) => TWIST_SOLUTION.replace("not path_ahead() and not rock_ahead()", cond);

const DEBUG_SOLUTION =
  "for a, b in pairs:\n    x = int((a or b) and not (a and b))\n    n = int(not a or not b)\n    print(a, b, x, n)\n    forward()";
const DEBUG_STARTER = "for a, b in pairs:\n    x = int(a or b)\n    n = int(not a and not b)\n    print(a, b, x, n)\n    forward()";

const BOSS_TABLE =
  'for a in range(2):\n    for b in range(2):\n        s, c = half_adder(a, b)\n        print(a, b, "->", s, c)\n';
const BOSS_DRIVE =
  'for a, b in readings:\n    s, c = half_adder(a, b)\n    print(f"{a} + {b} = {c}{s}")\n    for step in range(2 * c + s):\n        forward()\n    if path_right():\n        right()\n    elif path_left():\n        left()';
const bossWith = (ret: string, drive = BOSS_DRIVE) => `def half_adder(a, b):\n    return ${ret}\n\n${BOSS_TABLE}${drive}`;

export const ISLAND_101: LevelDef[] = [
  {
    kind: "predict",
    title: "Two Ways to Say Not",
    tag: "Tutorial",
    theme: "maze",
    mission:
      "Welcome to the Gate Garden! Two gardeners wrote the gate rule in different ways. Read the program and predict all 4 rows it prints. Do their answers ever disagree?",
    learn:
      "De Morgan's law: not (a and b) is the same as (not a) or (not b). Two expressions are equal when their truth tables match on every row.",
    view: "py2",
    program:
      "for a in range(2):\n    for b in range(2):\n        x = int(not (a and b))\n        y = int((not a) or (not b))\n        print(a, b, x, y, x == y)",
    ask: "output",
    question: "Type the 4 lines this program prints, one row per line.",
    heights: ["11111"],
    objects: ["E...F"],
    hints: [
      "The loops make the rows 0 0, then 0 1, then 1 0, then 1 1. Work out one row at a time.",
      "x is 0 only when a and b are BOTH 1. y is 1 as soon as one of a or b is 0. int(True) is 1, int(False) is 0.",
      "Only the last row has zeros in the middle: 1 1 0 0. Every row ends with True, because x and y always match.",
    ],
    ai: {
      title: "Algebra for switches",
      body:
        "George Boole wrote the algebra of true and false in 1854, and Augustus De Morgan found the laws you just used. In 1937 Claude Shannon showed that this algebra describes electric switch circuits. Every chip since then, including the chips that run AI, is designed with it.",
      question: "How can you prove that two logic expressions always give the same answer?",
      options: [
        "Try one row and hope",
        "Compare their truth tables on every row",
        "Check that they have the same number of words",
      ],
      answer: 1,
      why: "A truth table lists every possible input. If both expressions agree on all of them, they are equal. Chip designers use tools that do exactly this check, just with far more inputs.",
    },
  },
  {
    kind: "code",
    title: "Lantern Avenue",
    tag: "Practice",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["logic", "print"],
    mission:
      "The lanterns on Lantern Avenue follow the circuit Q = (A and B) or not C. Fill the gap so Q is 0 or 1, and print all 8 rows in order. Nano walks one step per row and digs a rock wherever Q is 0.",
    learn:
      "Three inputs give 2 x 2 x 2 = 8 rows. Three nested loops list them in order, and int( ) turns True / False into 1 / 0.",
    ...trail({ moves: "E8", marks: Q_ROCKS, out: Q_ROWS }),
    palette: ["F", "L", "R", "M", "rep", "ifelse"],
    par: 8,
    starter:
      "for a in range(2):\n    for b in range(2):\n        for c in range(2):\n            q = 0  # fill the gap: (A and B) or not C, as 0 or 1\n            print(a, b, c, q)\n            if q == 0:\n                mine()\n            forward()",
    solution:
      "for a in range(2):\n    for b in range(2):\n        for c in range(2):\n            q = int((a and b) or not c)\n            print(a, b, c, q)\n            if q == 0:\n                mine()\n            forward()",
    mustFail: [
      // forgot the NOT on C
      "for a in range(2):\n    for b in range(2):\n        for c in range(2):\n            q = int((a and b) or c)\n            print(a, b, c, q)\n            if q == 0:\n                mine()\n            forward()",
      // wrong grouping: the "or not C" got pulled inside the brackets
      "for a in range(2):\n    for b in range(2):\n        for c in range(2):\n            q = int(a and (b or not c))\n            print(a, b, c, q)\n            if q == 0:\n                mine()\n            forward()",
      // rows in the wrong order: C changes slowest instead of fastest
      "for c in range(2):\n    for b in range(2):\n        for a in range(2):\n            q = int((a and b) or not c)\n            print(a, b, c, q)\n            if q == 0:\n                mine()\n            forward()",
    ],
    hints: [
      "Only the line q = 0 needs to change. Write the circuit with Python's and, or and not.",
      "(a and b) or not c gives True or False (or a 0 / 1). Wrap it in int( ) so the table shows 1 or 0.",
      "q = int((a and b) or not c). The first row, 0 0 0, gives 1, because not 0 is True.",
    ],
    ai: {
      title: "Gates made of transistors",
      body:
        "Inside a chip, AND, OR and NOT gates are built from transistors, tiny switches that turn on and off billions of times a second. A big AI chip holds tens of billions of transistors, but each one still only does on or off.",
      question: "A big AI chip has tens of billions of transistors. What does each single transistor do?",
      options: ["It switches on or off", "It thinks about the answer", "It stores a whole picture"],
      answer: 0,
      why: "Each transistor is only a switch. Wire a few into a gate, gates into adders and memory, and billions of them together can run an AI model.",
    },
  },
  {
    kind: "code",
    title: "Hedge Rule",
    tag: "Twist",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["logic"],
    mission:
      "The head gardener's rule for the hedge maze: \"Turn right only when there is no path ahead and no rock ahead. Otherwise dig any rock and step forward.\" Turn the rule into ONE if condition. It must work in both mazes.",
    learn:
      "A written rule becomes a circuit of sensors: \"no path and no rock\" is not path_ahead() and not rock_ahead(). By De Morgan that equals not (path_ahead() or rock_ahead()), but it is NOT the same as not (path_ahead() and rock_ahead()).",
    ...trails(
      {
        moves: "E5 S5 W3 N2",
        marks: { 3: "R", 6: "R", 12: "R" },
        branches: [
          { at: 2, moves: "N2" },
          { at: 8, moves: "E2" },
        ],
      },
      {
        moves: "S3 W5 N4 E3",
        marks: { 5: "R", 9: "R", 14: "R" },
        branches: [{ at: 6, moves: "S2" }],
      },
    ),
    palette: ["F", "L", "R", "M", "while", "ifelse"],
    par: 7,
    starter: "while not at_flag():\n    if not path_ahead():\n        right()\n    else:\n        if rock_ahead():\n            mine()\n        forward()",
    solution: TWIST_SOLUTION,
    mustFail: [
      // the rock half of the rule is missing: Nano turns away from every rock
      twistWith("not path_ahead()"),
      // the De Morgan slip: NOT of an AND is not the same as two NOTs joined by AND
      twistWith("not (path_ahead() and rock_ahead())"),
      // AND and OR swapped
      twistWith("not path_ahead() or not rock_ahead()"),
      // digs at every step, rock or not
      TWIST_SOLUTION.replace("if rock_ahead():\n            mine()", "mine()"),
    ],
    hints: [
      "Run the starter and watch what Nano does at the first rock. The rule talks about TWO sensors, but the starter checks only one.",
      "\"No path ahead\" is not path_ahead(). \"No rock ahead\" is not rock_ahead(). The rule needs both at once.",
      "if not path_ahead() and not rock_ahead(): right(), else: if rock_ahead(): mine(), then forward().",
    ],
    ai: {
      title: "Rules or learning?",
      body:
        "Early robots ran on hand-written rules like this one: sensor readings joined by AND, OR and NOT. Many modern robots learn their behaviour from data instead, but safety checks, like stopping when a bumper is pressed, are still often simple logic rules people can read and test.",
      question: "Why do engineers often keep safety stops as simple logic rules, even in robots that learn?",
      options: [
        "Simple rules can be read and tested on every case",
        "Logic rules make the robot faster",
        "Learning robots can't use sensors",
      ],
      answer: 0,
      why: "A short rule has a small truth table, so people can check every case. A learned behaviour is much harder to check completely.",
    },
  },
  {
    kind: "code",
    title: "Too Simple",
    tag: "Debug",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["logic", "print"],
    mission:
      "A helper printed the XOR and NAND tables of the garden side by side (a, b, XOR, NAND). To save typing, the helper \"simplified\" both gates, and both shortcuts are wrong. Check the rows, find the two bugs and fix them so the tables are right on both maps.",
    learn:
      "XOR means \"a or b, but not both\": (a or b) and not (a and b). NAND is not (a and b), which De Morgan turns into not a OR not b, never not a AND not b.",
    ...trails(
      { moves: "E4", vars: { pairs: PAIRS_A }, out: xorNand(PAIRS_A) },
      { moves: "S4", vars: { pairs: PAIRS_B }, out: xorNand(PAIRS_B) },
    ),
    palette: ["F", "rep"],
    par: 5,
    starter: DEBUG_STARTER,
    solution: DEBUG_SOLUTION,
    mustFail: [
      DEBUG_STARTER,
      // only XOR fixed
      DEBUG_STARTER.replace("int(a or b)", "int((a or b) and not (a and b))"),
      // only NAND fixed
      DEBUG_STARTER.replace("int(not a and not b)", "int(not a or not b)"),
    ],
    hints: [
      "Run it and check every row by hand. XOR is 1 when exactly one input is 1. NAND is 0 only when both inputs are 1.",
      "(a or b) is also 1 when both are 1, so XOR needs \"and not (a and b)\". For NAND, De Morgan swaps AND for OR when the not moves inside.",
      "x = int((a or b) and not (a and b)) and n = int(not a or not b).",
    ],
    ai: {
      title: "The XOR puzzle",
      body:
        "In 1969 Marvin Minsky and Seymour Papert showed that a single artificial neuron (a perceptron) can learn AND and OR, but it can never learn XOR. Networks with a hidden layer solve it, and that idea grew into today's deep learning.",
      question: "Why can't one perceptron learn XOR?",
      options: [
        "XOR has too many rows",
        "One perceptron draws a single straight line, and no single line separates XOR's 1s from its 0s",
        "Computers can't store XOR",
      ],
      answer: 1,
      why: "Plot the 4 rows: the 1s sit on one diagonal and the 0s on the other. One straight line can't split them, so you need more neurons working together.",
    },
  },
  {
    kind: "code",
    title: "Half Adder Hedge",
    tag: "Boss",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["logic", "param"],
    mission:
      "Build a half adder! Write half_adder(a, b) that returns sum (XOR) and carry (AND), print its table as 'a b -> sum carry', then add each pair of sensor readings and print it like 1 + 1 = 10 (carry, then sum). That binary answer is how many steps Nano walks before it turns along the hedge.",
    learn:
      "A half adder adds two bits: sum = a XOR b and carry = a AND b. 1 + 1 = 10 in binary: sum 0, carry 1. Every adder in a chip is built from gates like these.",
    ...adderMap(READ_A),
    tests: [adderMap(READ_B)],
    palette: ["F", "L", "R", "rep", "ifelse", "fn"],
    par: 15,
    solution: bossWith("a ^ b, a & b"),
    mustFail: [
      // sum as OR: 1 + 1 comes out as 1
      bossWith("a | b, a & b"),
      // carry forgotten: 1 + 1 comes out as 0
      bossWith("a ^ b, 0"),
      // sum and carry swapped
      bossWith("a & b, a ^ b"),
      // right adder, but the steps ignore the carry
      bossWith("a ^ b, a & b", BOSS_DRIVE.replace("range(2 * c + s)", "range(s)")),
    ],
    hints: [
      "Start with the function: def half_adder(a, b): return sum, carry. Then print the 4 rows with two nested loops, like Lantern Avenue.",
      "For bits, a ^ b is XOR and a & b is AND. For the walk, carry is worth 2 and sum is worth 1, so Nano takes 2 * c + s steps.",
      "After the steps, turn toward the hedge path: if path_right(): right(), elif path_left(): left(). Print each sum as f\"{a} + {b} = {c}{s}\".",
    ],
    ai: {
      title: "Adders all the way down",
      body:
        "An AI model's work is mostly multiplying and adding numbers, billions of times for every answer. AI chips do this with huge grids of multiply-add circuits, and every one of them is built from adders made of XOR, AND and OR gates, just like yours.",
      question: "Why does an AI chip need millions of adder circuits?",
      options: [
        "An AI model does billions of multiplications and additions for every answer",
        "Adders store the model's memories",
        "Adders make the chip look clever",
      ],
      answer: 0,
      why: "Running a model is mostly multiply-and-add, done billions of times. Many adders working at once make that fast. Chain your half adder with others and they can add numbers of any size.",
    },
  },
];
