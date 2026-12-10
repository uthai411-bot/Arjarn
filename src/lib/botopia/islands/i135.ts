// Island 135 "Newton's Knoll" (Y1, island 11 of 13: University Year 1: Foundations of Computer Science).
// Topic: Floating point and numerical methods: rounding error, derivatives by small steps, bisection and Newton's method
// Strands: MTH, ALG, SYS. Theme: mine. Full brief: docs/botopia-islands.json ("135").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode (floats on, CPython-checked): print 0.1 + 0.2 == 0.3, abs(0.1 + 0.2 - 0.3) < 1e-9 and round(2.675, 2). Predict.
//   2. Practice (py2, write-program): Estimate the slope of the knoll's height function at 3 points with h = 0.001, rounded to 3 places.
//   3. Twist (py2, write-program): Find where the height equals 50 by bisection; print the root to 4 places and the iteration count.
//   4. Debug (py2, fix-bug): Newton's method divides by the derivative at a flat point and never stops. Add a guard and a max-iteration stop.
//   5. Boss (py2, mini-project): Compare bisection and Newton on 3 functions: print iterations to reach tolerance 1e-6 and which wins; Nano climbs to the root's tile.
//
// Build notes:
//   - Tutorial (adapted): predict levels run py2 WITHOUT the "uni" float mode, so a py2 view cannot hold 0.1.
//     The program is shown as a text view in JavaScript, which uses exactly the same IEEE 754 64-bit floats
//     as CPython (=== for ==, Math.abs for abs, toFixed(2) for round(x, 2); all three give the same answers
//     as Python: false / true / 2.67). The py2 reference models the doubles exactly with whole numbers
//     (a float is m * 2**e with m < 2**53, rounded half to even), so the answer is computed, not typed in.
//     Every expected output on this island was also checked by running the solutions in CPython 3.
//   - The polynomials use x * x and Horner's rule instead of ** so every result is plain + - * /, which is
//     bit-for-bit the same in CPython and in Nano's interpreter.
//   - Practice: a centred step is required (a one-sided step and a far too small h are mustFail programs).
//   - Twist: waiting for height(mid) == target (exact float equality) is a mustFail: it halves far past the
//     tolerance (about 50 times) and only stops when a float happens to hit the target exactly.
//   - Debug: map 1 starts on the flat top (slope 0, division by zero), map 3 asks for a height above the
//     knoll (no root, Newton wanders forever). Each half-fix is a mustFail.
//   - Boss: map 3 is (x - 3)**3, a flat triple root where Newton slows down and bisection wins. Stopping
//     Newton on abs(f(x)) < 1e-6 (wrong tolerance) or walking int(root) instead of round(root) loses.
//     The knoll is a staircase, so Nano must jump() up to the root's tile; at_flag() is off.
import type { LevelDef, MapSpec } from "../levels.ts";
import { trails } from "./trail.ts";

/** A staircase up the knoll: Nano at the bottom facing east, the flag `flagAt` steps up the stairs. */
function stairs(flagAt: number, vars: MapSpec["vars"], out: string[]): MapSpec {
  const steps = "123456789";
  const w = steps.length + 2;
  const blank = ".".repeat(w);
  const row = [...steps].map((_, i) => (i === 0 ? "E" : i === flagAt ? "F" : ".")).join("");
  return {
    heights: [blank, "." + steps + ".", blank, ".11" + ".".repeat(w - 3)],
    objects: [blank, "." + row + ".", blank, ".P." + ".".repeat(w - 3)],
    vars,
    out,
  };
}

const BOSS_FUNCS =
  "def f(x):\n    y = 0\n    for k in reversed(c):\n        y = y * x + k\n    return y\n\n" +
  "def df(x):\n    y = 0\n    for i in range(len(c) - 1, 0, -1):\n        y = y * x + i * c[i]\n    return y\n\n";
const BOSS_BISECT =
  "b = 0\nwhile hi - lo > 0.000001:\n    mid = (lo + hi) / 2\n    if f(mid) < 0:\n        lo = mid\n    else:\n        hi = mid\n    b += 1\n";
const BOSS_NEWTON = "n = 0\nstep = 1\nwhile abs(step) > 0.000001:\n    step = f(x) / df(x)\n    x = x - step\n    n += 1\n";
const BOSS_REPORT =
  'print("bisection", b)\nprint("newton", n)\nif n < b:\n    print("newton wins")\nelse:\n    print("bisection wins")\n';
const BOSS_CLIMB = "for i in range(round((lo + hi) / 2)):\n    jump()";

const PRACTICE_HEAD = "def height(x):\n    return 60 / (1 + (x - 5) * (x - 5) / 9) + x\n\nh = 0.001\n";
const PRACTICE_WALK = "while not at_flag():\n    forward()";

const KNOLL = "def height(x):\n    return 20 + 15 * x - x * x\n\n";
const TWIST_WALK = "while not at_flag():\n    forward()";

const NEWTON_HEAD = KNOLL + "def slope(x):\n    return 15 - 2 * x\n\nx = start\nsteps = 0\n";
const NEWTON_TAIL =
  'if abs(height(x) - target) <= 0.000001:\n    print(round(x, 4), steps)\nelse:\n    print("stuck after", steps, "steps")\nwhile not at_flag():\n    forward()';

export const ISLAND_135: LevelDef[] = [
  // 1. Tutorial: predict what floats really do (shown in JavaScript, same 64-bit floats as Python)
  {
    kind: "predict",
    title: "Fool's Gold Decimals",
    tag: "Tutorial",
    theme: "mine",
    mission:
      "Welcome to Newton's Knoll, where the miners measure everything in decimals. This short program is JavaScript, which stores decimals in exactly the same 64-bit floats as Python. Predict the three lines it prints.",
    learn:
      "Floats are stored in binary, so 0.1 + 0.2 is not exactly 0.3. Never compare floats with ==: check that the gap is tiny, like abs(a - b) < 1e-9.",
    view: "text",
    lang: "js",
    program:
      "// JavaScript: the same 64-bit floats as Python\n" +
      "console.log(0.1 + 0.2 === 0.3);                // Python: print(0.1 + 0.2 == 0.3)\n" +
      "console.log(Math.abs(0.1 + 0.2 - 0.3) < 1e-9); // Python: print(abs(0.1 + 0.2 - 0.3) < 1e-9)\n" +
      "console.log((2.675).toFixed(2));               // Python: print(round(2.675, 2))",
    reference:
      "# A 64-bit float is m * 2**e, where m is a whole number below 2**53 (x << k is x * 2**k).\n" +
      "# This copy uses whole numbers only, so every step is exact.\n" +
      "def to_float(num, den):\n" +
      "    e = 0\n" +
      "    while num >= den << 53:\n" +
      "        den = den << 1\n" +
      "        e += 1\n" +
      "    while num < den << 52:\n" +
      "        num = num << 1\n" +
      "        e -= 1\n" +
      "    m, r = divmod(num, den)\n" +
      "    if 2 * r > den or (2 * r == den and m % 2 == 1):\n" +
      "        m += 1\n" +
      "    return [m, e]\n" +
      "\n" +
      "def exact(f):\n" +
      "    if f[1] >= 0:\n" +
      "        return [f[0] << f[1], 1]\n" +
      "    return [f[0], 1 << -f[1]]\n" +
      "\n" +
      "def add(f, g, sign):\n" +
      "    a, b = exact(f)\n" +
      "    c, d = exact(g)\n" +
      "    return to_float(a * d + sign * c * b, b * d)\n" +
      "\n" +
      "def less(f, g):\n" +
      "    a, b = exact(f)\n" +
      "    c, d = exact(g)\n" +
      "    return a * d < c * b\n" +
      "\n" +
      "def show(t):\n" +
      "    if t:\n" +
      '        print("true")\n' +
      "    else:\n" +
      '        print("false")\n' +
      "\n" +
      "x1 = to_float(1, 10)\n" +
      "x2 = to_float(2, 10)\n" +
      "x3 = to_float(3, 10)\n" +
      "s = add(x1, x2, 1)\n" +
      "show(s == x3)\n" +
      "show(less(add(s, x3, -1), to_float(1, 10 ** 9)))\n" +
      "a, b = exact(to_float(2675, 1000))\n" +
      "q, r = divmod(a * 100, b)\n" +
      "if 2 * r > b or (2 * r == b and q % 2 == 1):\n" +
      "    q += 1\n" +
      'print(str(q // 100) + "." + str(q % 100 // 10) + str(q % 10))',
    ask: "output",
    question: "What are the three printed lines? (JavaScript writes true and false in lower case.)",
    heights: ["111111", "1....1", "111111"],
    objects: ["E....F", "R....R", "..R..."],
    hints: [
      "0.1 has no exact binary form, just as 1/3 has no exact decimal form (0.333...). The computer keeps the nearest float, which is very slightly off.",
      "0.1 + 0.2 really gives 0.30000000000000004, but the gap to 0.3 is about 0.00000000000000006, far below 1e-9. And 2.675 is stored as 2.67499999...",
      "Line 1 is false and line 2 is true. For line 3, round the stored value 2.67499999... to 2 decimal places.",
    ],
    ai: {
      title: "Why 0.1 is never exact",
      body:
        "Python, JavaScript, C and Java all store decimals with the IEEE 754 standard from 1985: 64 bits, good for about 15 to 17 significant digits. In binary, 0.1 is an endless repeating pattern, like 1/3 in decimal, so it is cut off and rounded. Tiny errors like this are normal, and good programs expect them.",
      question: "A shop program adds 0.1 and 0.2 and checks if the total is 0.3. What is the safest way to write it?",
      options: [
        "Count money in whole cents, or test abs(total - 0.3) < 1e-9",
        "total == 0.3, because Python is always exact",
        "str(total) == \"0.3\"",
      ],
      answer: 0,
      why: "Whole cents are exact, and a tolerance test accepts the tiny rounding gap. == and text comparisons fail because the stored total is 0.30000000000000004.",
    },
  },
  // 2. Practice: slopes by small steps
  {
    kind: "code",
    title: "Slope Sensor",
    tag: "Practice",
    theme: "mine",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["float", "param"],
    mission:
      "The miners want to know how steep the knoll is before they lay rails. height(x) gives the ground height x metres along. For every x in spots, estimate the slope with a centred small step, h = 0.001, and print it rounded to 3 decimal places. Then walk to the flag.",
    learn:
      "The slope at x is about (height(x + h) - height(x - h)) / (2 * h). The centred step is far more accurate than a one-sided one, and h must be small, but not too small.",
    ...trails(
      { moves: "E4", vars: { spots: [2, 4, 7] }, out: ["11.0", "11.8", "-11.781"] },
      { moves: "S3", vars: { spots: [1, 6, 8] }, out: ["7.912", "-9.8", "-9.0"] },
      { moves: "E6", vars: { spots: [3, 5.5, 9] }, out: ["13.781", "-5.311", "-5.912"] },
    ),
    palette: ["F", "while"],
    par: 8,
    starter: PRACTICE_HEAD + "# for each x in spots, print the slope rounded to 3 places\n\n" + PRACTICE_WALK,
    solution:
      PRACTICE_HEAD +
      "for x in spots:\n    slope = (height(x + h) - height(x - h)) / (2 * h)\n    print(round(slope, 3))\n" +
      PRACTICE_WALK,
    mustFail: [
      // one-sided (forward) step: off by about h times the bend, which shows in the third decimal place
      PRACTICE_HEAD + "for x in spots:\n    slope = (height(x + h) - height(x)) / h\n    print(round(slope, 3))\n" + PRACTICE_WALK,
      // "smaller is always better": h = 1e-12 subtracts two almost equal floats, and rounding noise takes over
      PRACTICE_HEAD.replace("h = 0.001", "h = 0.000000000001") +
        "for x in spots:\n    slope = (height(x + h) - height(x - h)) / (2 * h)\n    print(round(slope, 3))\n" +
        PRACTICE_WALK,
      // a whole metre is far too big a step for a curved knoll
      PRACTICE_HEAD.replace("h = 0.001", "h = 1") +
        "for x in spots:\n    slope = (height(x + h) - height(x - h)) / (2 * h)\n    print(round(slope, 3))\n" +
        PRACTICE_WALK,
      // forgets to round, so the float's noisy last digits are printed
      PRACTICE_HEAD + "for x in spots:\n    slope = (height(x + h) - height(x - h)) / (2 * h)\n    print(slope)\n" + PRACTICE_WALK,
    ],
    hints: [
      "A slope is rise over run: how much the height changes for a tiny change in x. Look at the height a tiny step to the left AND a tiny step to the right of x.",
      "The rise is height(x + h) - height(x - h) and the run is 2 * h. A one-sided step, (height(x + h) - height(x)) / h, is off in the third decimal place here.",
      "Inside for x in spots: slope = (height(x + h) - height(x - h)) / (2 * h), then print(round(slope, 3)).",
    ],
    ai: {
      title: "Ariane 5: a number too big to fit",
      body:
        "On 4 June 1996 the first Ariane 5 rocket broke up about 37 seconds after launch. Its guidance software, reused from the smaller Ariane 4, turned a 64-bit float about the rocket's sideways speed into a 16-bit whole number. Ariane 5 flew faster, the value did not fit, and the error shut down both guidance computers.",
      question: "What was the root cause of the Ariane 5 failure?",
      options: [
        "A number was converted into a smaller format it could not fit in, with no check",
        "The rocket ran out of fuel",
        "A hacker attacked the guidance computer",
      ],
      answer: 0,
      why: "A 16-bit signed integer holds at most 32767. The float was bigger, the conversion failed, and old code was trusted on a new, faster rocket.",
    },
  },
  // 3. Twist: bisection with a tolerance, and a count you can predict
  {
    kind: "code",
    title: "Halving the Shaft",
    tag: "Twist",
    theme: "mine",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["float", "algo"],
    mission:
      "A miner needs the spot x where the knoll is exactly target metres high (50 on the first map). height(x) climbs all the way from lo to hi. Use bisection: halve the interval while hi - lo > 0.000001 and count the halvings. Print the middle of the last interval rounded to 4 places, and the count. Then walk to the flag.",
    learn:
      "Bisection keeps the half where the answer must be. Each halving gains one binary digit, so the count is the first n where (hi - lo) / 2**n is no bigger than the tolerance.",
    ...trails(
      { moves: "E5", vars: { target: 50, lo: 0, hi: 7 }, out: ["2.3765 23"] },
      { moves: "S4", vars: { target: 40, lo: 1, hi: 7 }, out: ["1.4792 23"] },
      { moves: "E3", vars: { target: 72, lo: 3, hi: 7 }, out: ["5.4384 22"] },
    ),
    palette: ["F", "while"],
    par: 13,
    starter: KNOLL + "# halve [lo, hi] here, then print the root and the count\n\n" + TWIST_WALK,
    solution:
      KNOLL +
      "count = 0\nwhile hi - lo > 0.000001:\n    mid = (lo + hi) / 2\n    if height(mid) < target:\n        lo = mid\n    else:\n        hi = mid\n    count += 1\nprint(round((lo + hi) / 2, 4), count)\n" +
      TWIST_WALK,
    mustFail: [
      // waits for an exact float hit: it only stops by luck, after about 50 halvings instead of 23 (wrong count)
      KNOLL +
        "count = 0\nmid = (lo + hi) / 2\nwhile height(mid) != target:\n    if height(mid) < target:\n        lo = mid\n    else:\n        hi = mid\n    mid = (lo + hi) / 2\n    count += 1\nprint(round(mid, 4), count)\n" +
        TWIST_WALK,
      // a fixed 10 halvings: the root is only good to about 0.01
      KNOLL +
        "count = 0\nfor i in range(10):\n    mid = (lo + hi) / 2\n    if height(mid) < target:\n        lo = mid\n    else:\n        hi = mid\n    count += 1\nprint(round((lo + hi) / 2, 4), count)\n" +
        TWIST_WALK,
      // moves the wrong end, so the answer is thrown away each time
      KNOLL +
        "count = 0\nwhile hi - lo > 0.000001:\n    mid = (lo + hi) / 2\n    if height(mid) < target:\n        hi = mid\n    else:\n        lo = mid\n    count += 1\nprint(round((lo + hi) / 2, 4), count)\n" +
        TWIST_WALK,
    ],
    hints: [
      "This is the halving search from Search Sands, but on a number line. Look at the middle: is the height there below the target or not?",
      "If height(mid) < target, the spot is to the right, so lo = mid; otherwise hi = mid. Do not wait for height(mid) == target: with floats that may never happen.",
      "while hi - lo > 0.000001: set mid = (lo + hi) / 2, move lo or hi, count += 1. After the loop: print(round((lo + hi) / 2, 4), count).",
    ],
    ai: {
      title: "The Patriot clock that drifted",
      body:
        "In 1991 a Patriot missile battery in Dhahran, Saudi Arabia, failed to stop an incoming Scud missile, and 28 soldiers died. Its clock counted tenths of a second, but 0.1 was stored in 24 bits and chopped, losing about 0.0000001 seconds per tick. After 100 hours switched on, the clock was 0.34 seconds off, and a Scud travels more than 500 metres in that time.",
      question: "Why did such a tiny error become deadly?",
      options: [
        "It was added up millions of times, so it kept growing",
        "The error was random, so nobody could have known",
        "Tenths of a second are too small to matter",
      ],
      answer: 0,
      why: "One tick's error was tiny, but 100 hours is 3.6 million ticks. Rounding errors that add up in the same direction grow, which is why long-running systems must be checked for drift.",
    },
  },
  // 4. Debug: Newton's method needs a flat guard and a step limit
  {
    kind: "code",
    title: "Newton's Flat Top",
    tag: "Debug",
    theme: "mine",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["float", "logic"],
    mission:
      "Newton's method slides down the tangent line: x = x - (height(x) - target) / slope(x). On map 1 Nano starts on the flat top of the knoll, where the slope is 0. On map 3 the target is higher than the knoll, so the loop never ends. Make it stop when abs(slope(x)) < 0.000001 and after at most 50 steps.",
    learn:
      "A Newton loop needs two safety exits besides success: a guard for a flat slope (no division by zero) and a maximum number of steps.",
    ...trails(
      { moves: "E4", vars: { start: 7.5, target: 50 }, out: ["stuck after 0 steps"] },
      { moves: "S3", vars: { start: 1, target: 50 }, out: ["2.3765 4"] },
      { moves: "E6", vars: { start: 3, target: 80 }, out: ["stuck after 50 steps"] },
    ),
    palette: ["F", "while"],
    par: 17,
    starter:
      NEWTON_HEAD +
      "while abs(height(x) - target) > 0.000001:\n    x = x - (height(x) - target) / slope(x)\n    steps += 1\n" +
      NEWTON_TAIL,
    solution:
      NEWTON_HEAD +
      "while abs(height(x) - target) > 0.000001 and steps < 50:\n    if abs(slope(x)) < 0.000001:\n        break\n    x = x - (height(x) - target) / slope(x)\n    steps += 1\n" +
      NEWTON_TAIL,
    mustFail: [
      // only the step limit: the flat top still divides by zero
      NEWTON_HEAD +
        "while abs(height(x) - target) > 0.000001 and steps < 50:\n    x = x - (height(x) - target) / slope(x)\n    steps += 1\n" +
        NEWTON_TAIL,
      // only the flat guard: with no root, Newton wanders forever
      NEWTON_HEAD +
        "while abs(height(x) - target) > 0.000001:\n    if abs(slope(x)) < 0.000001:\n        break\n    x = x - (height(x) - target) / slope(x)\n    steps += 1\n" +
        NEWTON_TAIL,
      // guard checked after the division: too late
      NEWTON_HEAD +
        "while abs(height(x) - target) > 0.000001 and steps < 50:\n    x = x - (height(x) - target) / slope(x)\n    if abs(slope(x)) < 0.000001:\n        break\n    steps += 1\n" +
        NEWTON_TAIL,
    ],
    hints: [
      "Run it on map 1 and read the error. What is slope(x) when Nano starts at x = 7.5, and what happens when you divide by it?",
      "Put a guard first inside the loop: if abs(slope(x)) < 0.000001: break. Then look at map 3: the knoll is never 80 metres high, so the loop needs a step limit too.",
      "Make the loop line: while abs(height(x) - target) > 0.000001 and steps < 50: and keep the flat guard as the first line inside it.",
    ],
    ai: {
      title: "The guard Ariane 5 was missing",
      body:
        "The Ariane 5 inquiry found 7 number conversions in the guidance code that could overflow. 4 were protected; 3, including the sideways speed, were not, because on Ariane 4 those values could never get that big and the computer had little spare time. The code was also never tested with Ariane 5's own flight path.",
      question: "Which habit would most likely have caught the Ariane 5 bug before launch?",
      options: [
        "Testing the reused code with Ariane 5's own flight data, and guarding every risky conversion",
        "Using a faster computer",
        "Writing the code in a newer language",
      ],
      answer: 0,
      why: "The bug only appears with Ariane 5's bigger speeds. A test with realistic data, or a guard like the one you just added, would have exposed or contained it.",
    },
  },
  // 5. Boss: bisection against Newton, then climb to the root's tile
  {
    kind: "code",
    title: "Race to the Root",
    tag: "Boss",
    theme: "mine",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["float", "algo"],
    py2Ban: ["at_flag"],
    mission:
      "Boss! Race bisection against Newton on three mine shafts. f(x) and its slope df(x) are given, and f(lo) < 0 < f(hi). Bisection: halve while hi - lo > 0.000001. Newton: start at the ORIGINAL hi and stop once a step is no bigger than 0.000001. Print bisection N, newton N and the winner (fewer steps). Then jump() up round(root) stairs to the root's tile.",
    learn:
      "Newton is usually much faster than bisection, but near a flat root it slows down. A good stopping test looks at how far x moved, not only at how small f(x) is.",
    ...stairs(5, { c: [-30, 0, 1], lo: 0, hi: 8 }, ["bisection 23", "newton 5", "newton wins"]),
    tests: [
      stairs(2, { c: [-5, -2, 0, 1], lo: 0, hi: 4 }, ["bisection 22", "newton 6", "newton wins"]),
      stairs(3, { c: [-27, 27, -9, 1], lo: 0, hi: 8 }, ["bisection 23", "newton 33", "bisection wins"]),
    ],
    palette: ["J", "while"],
    par: 33,
    starter: BOSS_FUNCS + "# 1. bisection   2. Newton from the original hi   3. report   4. climb\n",
    solution: BOSS_FUNCS + "x = hi\n" + BOSS_BISECT + BOSS_NEWTON + BOSS_REPORT + BOSS_CLIMB,
    mustFail: [
      // stops Newton when f(x) is small: on the flat root f is tiny long before x is close, so Newton "wins"
      BOSS_FUNCS +
        "x = hi\n" +
        BOSS_BISECT +
        "n = 0\nwhile abs(f(x)) > 0.000001:\n    x = x - f(x) / df(x)\n    n += 1\n" +
        BOSS_REPORT +
        BOSS_CLIMB,
      // starts Newton from hi AFTER bisection moved it, so Newton starts next to the root
      BOSS_FUNCS + BOSS_BISECT + "x = hi\n" + BOSS_NEWTON + BOSS_REPORT + BOSS_CLIMB,
      // int() chops 2.99998... down to 2, one stair short
      BOSS_FUNCS + "x = hi\n" + BOSS_BISECT + BOSS_NEWTON + BOSS_REPORT + BOSS_CLIMB.replace("round(", "int("),
      // walks instead of climbing: Nano bumps into the first stair
      BOSS_FUNCS + "x = hi\n" + BOSS_BISECT + BOSS_NEWTON + BOSS_REPORT + BOSS_CLIMB.replace("jump()", "forward()"),
    ],
    hints: [
      "Save the starting point first (x = hi), because bisection changes hi. Then reuse your bisection from Halving the Shaft, testing f(mid) < 0.",
      "Newton: n = 0 and step = 1, then while abs(step) > 0.000001: step = f(x) / df(x), x = x - step, n += 1. Print the two counts, then the winner with an if.",
      "To climb: for i in range(round((lo + hi) / 2)): jump(). Use round, not int: on the flat shaft the root comes out as 2.99998...",
    ],
    ai: {
      title: "AI learns by following slopes",
      body:
        "Training a neural network is a giant slope problem: for each of its millions or billions of weights it needs the slope of the error, then takes a small step downhill (gradient descent). Backpropagation computes all those slopes exactly, and engineers check it against small-step slopes like yours, called gradient checking. Many AI chips use 16-bit or 8-bit floats to go faster.",
      question: "Why do engineers compare backpropagation's slopes with small-step slopes?",
      options: [
        "Two different ways of getting the same slope should agree, so a mismatch reveals a bug",
        "Small steps are faster for billions of weights",
        "Backpropagation is always wrong",
      ],
      answer: 0,
      why: "Small-step slopes need two runs of the network per weight, far too slow for training, but they are simple, so they make a great check on a few weights.",
    },
  },
];
