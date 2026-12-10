// Island 132 "Modulo Moorings" (Y1, island 8 of 13: University Year 1: Foundations of Computer Science).
// Topic: Number theory: divisibility, gcd by Euclid, modular arithmetic, inverses, fast power and a toy RSA
// Strands: MTH, SEC, ALG. Theme: harbor. Full brief: docs/botopia-islands.json ("132").
//   1. Tutorial (py2, faded-copy): Worked gcd(a, b) by repeated remainders; add a step counter and print gcd and steps for 3 pairs.
//   2. Practice (py2, write-program): Extended Euclid returns (g, x, y); print the inverse of a mod m or 'NONE' for 4 pairs.
//   3. Twist (py2, write-program): Write modpow(b, e, m) with halving e; compare its multiplications with the naive loop for e = 1000 (3-argument pow is not available).
//   4. Debug (py2, fix-bug): A toy RSA uses ** then % (number too big) and picks e not coprime with phi. Fix both; modulus stays below 9 x 10^7.
//   5. Boss (py2, mini-project): Generate keys from given primes, encrypt a 3-number message, decrypt it, and sign a short command list that Nano only follows if the signature checks.
// Notes: every level moves Nano with the numbers it computes, so a wrong number is also a wrong route.
// Tutorial: each remainder step moves Nano one mooring post, and Nano turns right after each pair (a U-shaped
// quay). Practice: an inverse that exists opens the gate ahead (forward), NONE sends Nano right. Twist: the
// berth number is modpow(base, power, mod) for a power near 10^12..10^15, so the naive loop runs out of time
// and ** builds a number far too big; decoy berths line the pier. Debug: the e-picking bug is the realistic
// "phi % e == 0" test instead of gcd(e, phi) == 1: with 3, 5 and 7 dividing phi (but not 9) it picks e = 9,
// which shares the factor 3 with phi (maps 1 and 3). Debug and Boss keep n = p * q below 9 x 10^7, so every
// product of two numbers below n stays exact. pow( ) is switched off from the Twist on: the child uses the
// modpow they wrote. Route letters are F (forward), L (left) and R (right), sent as ord(letter).
import type { LevelDef, Pal, PyData } from "../levels.ts";
import { trails, type TrailSpec } from "./trail.ts";

const PAL: Pal[] = ["F", "L", "R", "rep", "ifelse", "fn"];
const DIRS = "NESW";
const B0 = BigInt(0);
const B1 = BigInt(1);

// ---------------------------------------------------------------- number theory (the answer key)

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
/** gcd and the number of remainder steps Euclid takes */
function gcdSteps(a: number, b: number): [number, number] {
  let steps = 0;
  while (b !== 0) {
    [a, b] = [b, a % b];
    steps++;
  }
  return [a, steps];
}
/** the inverse of a mod m, or null when gcd(a, m) is not 1 */
function inverse(a: number, m: number): number | null {
  if (gcd(a, m) !== 1) return null;
  let [r0, r] = [BigInt(a), BigInt(m)];
  let [x0, x] = [B1, B0];
  while (r !== B0) {
    const k = r0 / r;
    [r0, r] = [r, r0 - k * r];
    [x0, x] = [x, x0 - k * x];
  }
  return Number(((x0 % BigInt(m)) + BigInt(m)) % BigInt(m));
}
function modpow(b: number, e: number, m: number): number {
  let [bb, ee, r] = [BigInt(b) % BigInt(m), BigInt(e), B1];
  const mm = BigInt(m);
  while (ee > B0) {
    if (ee & B1) r = (r * bb) % mm;
    bb = (bb * bb) % mm;
    ee >>= B1;
  }
  return Number(r);
}
/** multiplications square-and-multiply makes: one square per round, one more when e is odd */
function fastCount(e: number): number {
  let c = 0;
  while (e > 0) {
    if (e % 2 === 1) c++;
    c++;
    e = Math.floor(e / 2);
  }
  return c;
}
/** the RSA key the level's program picks: the smallest odd e >= 3 with gcd(e, phi) == 1 */
function rsaKey(p: number, q: number) {
  const n = p * q;
  const phi = (p - 1) * (q - 1);
  let e = 3;
  while (gcd(e, phi) !== 1) e += 2;
  if (n >= 9e7) throw new Error(`modulus ${n} is not below 9 x 10^7`);
  return { n, e, d: inverse(e, phi)! };
}
const list = (xs: number[]) => `[${xs.join(", ")}]`;

/** road moves ("E2 S3") from route letters F / L / R, starting east */
function movesOf(route: string, start = "E"): string {
  let d = DIRS.indexOf(start);
  const out: string[] = [];
  for (const c of route) {
    if (c === "F") {
      const ch = DIRS[d];
      const last = out[out.length - 1];
      if (last && last[0] === ch) out[out.length - 1] = ch + (Number(last.slice(1)) + 1);
      else out.push(ch + "1");
    } else d = (d + (c === "R" ? 1 : 3)) % 4;
  }
  return out.join(" ");
}

// ---------------------------------------------------------------- 1. Tutorial: Euclid's quay

const QUAYS: Array<Array<[number, number]>> = [
  [[48, 18], [35, 64], [100, 75]],
  [[34, 21], [91, 28], [60, 84]],
  [[144, 89], [96, 36], [17, 51]],
];
const quay = (pairs: Array<[number, number]>): TrailSpec => {
  const res = pairs.map(([a, b]) => gcdSteps(a, b));
  return { moves: `E${res[0][1]} S${res[1][1]} W${res[2][1]}`, vars: { pairs }, out: res.map(([g, s]) => `${g} ${s}`) };
};
const GCD_LOOP = (body: string, ret = "a, steps") => `def gcd(a, b):\n    steps = 0\n    while b != 0:\n${body}\n    return ${ret}`;
const TUT_MAIN = "\n\nfor a, b in pairs:\n    g, steps = gcd(a, b)\n    print(g, steps)\n    right()";

// ---------------------------------------------------------------- 2. Practice: inverse gates

const GATES: Array<Array<[number, number]>> = [
  [[17, 1000003], [6, 999999], [123457, 7654321], [4321, 98765432]],
  [[777, 1000007], [2024, 1234567891], [10, 250000], [99991, 123456789]],
  [[1009, 999983], [15, 6000000], [65537, 3233000], [35, 999985]],
];
const gates = (pairs: Array<[number, number]>): TrailSpec => {
  const inv = pairs.map(([a, m]) => inverse(a, m));
  return {
    moves: movesOf(inv.map((x) => (x === null ? "R" : "F")).join("")),
    vars: { pairs },
    out: inv.map((x) => (x === null ? "NONE" : String(x))),
  };
};
const EGCD = (back = "x - (a // b) * y") =>
  `def egcd(a, b):\n    if b == 0:\n        return a, 1, 0\n    g, x, y = egcd(b, a % b)\n    return g, y, ${back}`;
const GATE_LOOP = (show = "x % m", check = "g == 1") =>
  `for a, m in pairs:\n    g, x, y = egcd(a, m)\n    if ${check}:\n        print(${show})\n        forward()\n    else:\n        print("NONE")\n        right()`;

// ---------------------------------------------------------------- 3. Twist: the berth code

const BERTHS: Array<{ base: number; power: number; mod: number }> = [
  { base: 7, power: 987654321987, mod: 13 },
  { base: 2, power: 123456789012345, mod: 23 },
  { base: 5, power: 1000000000000037, mod: 19 },
];
const berth = (b: (typeof BERTHS)[number]): TrailSpec => {
  const k = modpow(b.base, b.power, b.mod);
  const r = modpow(b.base, 1000, b.mod);
  if (k < 2 || k > 12) throw new Error(`berth ${k} does not fit the pier`);
  // empty berths every second post before the real one (they may not touch each other)
  const branches = [];
  for (let i = k - 2; i >= 1; i -= 2) branches.push({ at: i, moves: "S2" });
  return {
    moves: `E${k} S2`,
    branches,
    vars: { base: b.base, power: b.power, mod: b.mod },
    out: [`naive ${r} 1000`, `fast ${r} ${fastCount(1000)}`, `berth ${k}`],
  };
};
const MODPOW_COUNT = (opts: { square?: boolean; countSquares?: boolean } = {}) =>
  "def modpow(b, e, m):\n    result = 1\n    count = 0\n    while e > 0:\n        if e % 2 == 1:\n            result = result * b % m\n            count += 1\n" +
  (opts.square === false ? "" : "        b = b * b % m\n") +
  (opts.countSquares === false ? "" : "        count += 1\n") +
  "        e = e // 2\n    return result, count";
const NAIVE = "def naive(b, e, m):\n    result = 1\n    count = 0\n    for i in range(e):\n        result = result * b % m\n        count += 1\n    return result, count";
const TWIST_MAIN = (big = "modpow(base, power, mod)") =>
  `r, c = naive(base, 1000, mod)\nprint("naive", r, c)\nr, c = modpow(base, 1000, mod)\nprint("fast", r, c)\nk, c = ${big}\nprint("berth", k)\nfor i in range(k):\n    forward()\nright()\nforward()\nforward()`;

// ---------------------------------------------------------------- shared RSA toolbox (Debug and Boss)

const GCD = "def gcd(a, b):\n    while b != 0:\n        a, b = b, a % b\n    return a";
const INVERSE =
  "def inverse(a, m):\n    old_r, r = a, m\n    old_x, x = 1, 0\n    while r != 0:\n        k = old_r // r\n        old_r, r = r, old_r - k * r\n        old_x, x = x, old_x - k * x\n    return old_x % m";
const MODPOW = "def modpow(b, e, m):\n    result = 1\n    while e > 0:\n        if e % 2 == 1:\n            result = result * b % m\n        b = b * b % m\n        e = e // 2\n    return result";
const MODPOW_BIG = "def modpow(b, e, m):\n    return b ** e % m";
const MOVE = 'def move(order):\n    if order == "F":\n        forward()\n    elif order == "L":\n        left()\n    else:\n        right()';
const KEYS = (pick = "gcd(e, phi) != 1", start = "e = 3") =>
  `n = p * q\nphi = (p - 1) * (q - 1)\n${start}\nwhile ${pick}:\n    e = e + 2\nd = inverse(e, phi)\nprint("public", n, e)`;

// ---------------------------------------------------------------- 4. Debug: the stormy key

const STORMY: Array<{ p: number; q: number; route: string }> = [
  { p: 1051, q: 9419, route: "FFFRFFLFFF" },
  { p: 5003, q: 7907, route: "FFLFFFRFFRFF" },
  { p: 4831, q: 8999, route: "FFRFFFFLFF" },
];
const stormy = (s: (typeof STORMY)[number]): TrailSpec => {
  const k = rsaKey(s.p, s.q);
  return {
    moves: movesOf(s.route),
    vars: { p: s.p, q: s.q, route: s.route },
    out: [`public ${k.n} ${k.e}`, list([...s.route].map((c) => modpow(c.charCodeAt(0), k.e, k.n)))],
  };
};
const DEBUG_MAIN = "secret = [modpow(ord(c), e, n) for c in route]\nprint(secret)\nfor s in secret:\n    move(chr(modpow(s, d, n)))";
const DEBUG = (opts: { big?: boolean; pick?: string } = {}) =>
  `${GCD}\n\n${INVERSE}\n\n${opts.big ? MODPOW_BIG : MODPOW}\n\n${MOVE}\n\n${KEYS(opts.pick)}\n${DEBUG_MAIN}`;

// ---------------------------------------------------------------- 5. Boss: signed orders

interface Mooring {
  p: number;
  q: number;
  message: number[];
  plan: string;
  /** fake orders slipped into the inbox: [position, order, a signature that is NOT this order's] */
  fakes: Array<[at: number, order: string, sig: "swap" | number]>;
}
const MOORINGS: Mooring[] = [
  { p: 7919, q: 9973, message: [4207, 1830, 96], plan: "FFLFFRFF", fakes: [[3, "R", "swap"], [6, "F", 31337]] },
  { p: 6091, q: 9293, message: [512, 2045, 7], plan: "FRFFLFFFLFF", fakes: [[1, "L", 4242], [5, "R", "swap"], [9, "F", "swap"]] },
  { p: 3001, q: 8837, message: [88, 1215, 3001], plan: "FFFRFFRFF", fakes: [[4, "L", "swap"], [7, "R", 9000001]] },
];
const mooring = (b: Mooring): TrailSpec => {
  const k = rsaKey(b.p, b.q);
  const sign = (c: string) => modpow(c.charCodeAt(0), k.d, k.n);
  const inbox: PyData[] = [...b.plan].map((c) => [c, sign(c)]);
  // insert from the back so earlier positions stay right; "swap" reuses the signature of the order before it
  for (const [at, order, sig] of [...b.fakes].sort((x, y) => y[0] - x[0])) {
    const real = b.plan[at - 1];
    inbox.splice(at, 0, [order, sig === "swap" ? sign(real === order ? "F" : real) : sig]);
  }
  const secret = b.message.map((x) => modpow(x, k.e, k.n));
  const rejects = inbox.filter((o) => {
    const [c, s] = o as [string, number];
    return modpow(s, k.e, k.n) !== c.charCodeAt(0);
  });
  if (rejects.length !== b.fakes.length) throw new Error("a fake order passes the signature check");
  return {
    moves: movesOf(b.plan),
    vars: { p: b.p, q: b.q, message: b.message, plan: b.plan, inbox },
    out: [
      `public ${k.n} ${k.e}`,
      list(secret),
      list(secret.map((c) => modpow(c, k.d, k.n))),
      list([...b.plan].map(sign)),
      ...rejects.map((o) => `REJECT ${(o as string[])[0]}`),
    ],
  };
};
const BOSS_MAIN = (opts: { verify?: string; signKey?: string; openKey?: string; check?: boolean } = {}) =>
  `secret = [modpow(x, e, n) for x in message]\nprint(secret)\nprint([modpow(c, ${opts.openKey ?? "d"}, n) for c in secret])\nprint([modpow(ord(o), ${opts.signKey ?? "d"}, n) for o in plan])\nfor order, sig in inbox:\n` +
  (opts.check === false
    ? "    move(order)"
    : `    if modpow(sig, ${opts.verify ?? "e"}, n) == ord(order):\n        move(order)\n    else:\n        print("REJECT", order)`);
const BOSS = (opts: Parameters<typeof BOSS_MAIN>[0] & { pick?: string } = {}) =>
  `${GCD}\n\n${INVERSE}\n\n${MODPOW}\n\n${MOVE}\n\n${KEYS(opts.pick)}\n${BOSS_MAIN(opts)}`;

export const ISLAND_132: LevelDef[] = [
  {
    kind: "code",
    title: "Euclid's Quay",
    tag: "Tutorial",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["algo", "tuple", "param"],
    mission:
      "Welcome to Modulo Moorings! gcd(a, b) below is Euclid's algorithm: replace (a, b) with (b, a % b) until b is 0, and a is the greatest common divisor. Each remainder step moves Nano one mooring post. Add a step counter: gcd should return the gcd AND the number of steps, and for each pair print both, like 6 3.",
    learn:
      "Euclid's algorithm finds gcd(a, b) by repeated remainders, because gcd(a, b) = gcd(b, a % b). It is fast: the numbers at least halve every two steps, so it never needs more than about 5 steps per digit of the smaller number (Lame, 1844).",
    ...trails(quay(QUAYS[0]), quay(QUAYS[1]), quay(QUAYS[2])),
    palette: PAL,
    par: 11,
    starter:
      "def gcd(a, b):\n    # 1. start a step counter here\n    while b != 0:\n        a, b = b, a % b\n        # 2. count this step\n        forward()\n    return a  # 3. return the gcd and the steps\n\nfor a, b in pairs:\n    print(gcd(a, b))  # 4. unpack both values and print them\n    right()",
    solution: GCD_LOOP("        a, b = b, a % b\n        steps += 1\n        forward()") + TUT_MAIN,
    mustFail: [
      "def gcd(a, b):\n    while b != 0:\n        a, b = b, a % b\n        forward()\n    return a\n\nfor a, b in pairs:\n    print(gcd(a, b))\n    right()",
      "def gcd(a, b):\n    steps = 0\n    while a != b:\n        if a > b:\n            a = a - b\n        else:\n            b = b - a\n        steps += 1\n        forward()\n    return a, steps" + TUT_MAIN,
      GCD_LOOP("        a, b = b, a % b\n        steps += 1\n        forward()").replace("steps = 0", "steps = 1") + TUT_MAIN,
    ],
    hints: [
      "Follow the comments in order. A counter is a variable that starts at 0 and grows by 1 each time the loop runs.",
      "Put steps = 0 before the while loop and steps += 1 inside it. A function can return two values at once: return a, steps.",
      "In the loop at the bottom, unpack the pair:  g, steps = gcd(a, b)  then  print(g, steps). gcd(48, 18) gives 6 after 3 steps.",
    ],
    ai: {
      title: "The padlock in the address bar",
      body:
        "When you pay in an online shop, the address starts with https and the browser shows a padlock or a similar icon. It means the connection uses TLS: what you type is encrypted on the way, so anyone on the same Wi-Fi or along the route only sees scrambled bytes.",
      question: "A shopping site shows the padlock. What does that prove?",
      options: ["The shop is honest and safe to buy from", "The connection between you and that site is encrypted", "The site has no viruses"],
      answer: 1,
      why: "The padlock protects the connection and shows the site holds a certificate for that address. Scam sites can get one too, so still check the address and the shop itself.",
    },
  },
  {
    kind: "code",
    title: "Inverse Gates",
    tag: "Practice",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["recursion", "tuple", "algo"],
    mission:
      "Each harbor gate has a pair (a, m). The gate opens with the inverse of a mod m: the number x from 0 to m - 1 with a * x % m == 1. Write egcd(a, b) that returns (g, x, y) with a*x + b*y == g. For each pair print the inverse and go forward, or print NONE and turn right when gcd(a, m) is not 1. The numbers are far too big to try every x.",
    learn:
      "Extended Euclid gives g = gcd(a, m) and x, y with a*x + m*y = g. When g is 1, a*x leaves remainder 1 mod m, so x % m is the inverse. When g is not 1, no inverse exists.",
    ...trails(gates(GATES[0]), gates(GATES[1]), gates(GATES[2])),
    palette: PAL,
    par: 13,
    starter:
      "def egcd(a, b):\n    # return (g, x, y) with a*x + b*y == g\n    # base case: b == 0 gives (a, 1, 0)\n    return a, 1, 0\n\nfor a, m in pairs:\n    # inverse: print it and forward()\n    # no inverse: print(\"NONE\") and right()\n    forward()",
    solution: `${EGCD()}\n\n${GATE_LOOP()}`,
    mustFail: [
      `for a, m in pairs:\n    found = False\n    for x in range(1, m):\n        if a * x % m == 1:\n            print(x)\n            forward()\n            found = True\n            break\n    if not found:\n        print("NONE")\n        right()`,
      `${EGCD()}\n\n${GATE_LOOP("x")}`,
      `${EGCD()}\n\n${GATE_LOOP("x % m", "True")}`,
      `${EGCD("x - (a % b) * y")}\n\n${GATE_LOOP()}`,
    ],
    hints: [
      "Recursion: egcd(a, b) can ask egcd(b, a % b) for its answer (g, x, y), then fix up x and y for (a, b).",
      "If b*x + (a % b)*y == g, then a*y + b*(x - (a // b)*y) == g. So return g, y, x - (a // b) * y.",
      "In the loop: g, x, y = egcd(a, m). If g == 1, print(x % m) (x can be negative) and forward(); else print(\"NONE\") and right().",
    ],
    ai: {
      title: "Two keys, not one",
      body:
        "For centuries, two people had to share one secret key before they could write in code. In 1976 Diffie and Hellman published the idea of public-key cryptography, and in 1977 Rivest, Shamir and Adleman built RSA. Each owner has a public key that locks and a private key that unlocks.",
      question: "An online shop has a key pair. Which key may it show to every customer?",
      options: ["The public key", "The private key", "Both, because they are the same number"],
      answer: 0,
      why: "The public key only locks messages (and checks signatures), so anyone may have it. The private key, found with a modular inverse, never leaves the shop's server.",
    },
  },
  {
    kind: "code",
    title: "Berth Code",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["algo", "param", "tuple"],
    py2Ban: ["pow"],
    mission:
      "Nano's berth number is base ** power % mod, but power is about a million million! Write naive(b, e, m) (multiply e times) and modpow(b, e, m) (square and multiply: each round, if e is odd multiply result by b, then square b and halve e). Both return (result, multiplications). Print naive and fast for e = 1000, like: naive 9 1000 / fast 9 16. Then print berth k, sail k posts east and moor: right, then 2 forward. pow( ) is off.",
    learn:
      "Square-and-multiply uses e's binary digits: about 2 multiplications per bit instead of e of them. For e = 1000 that is 16 instead of 1000, and for a 2048-bit key it is still only a few thousand.",
    ...trails(berth(BERTHS[0]), berth(BERTHS[1]), berth(BERTHS[2])),
    palette: PAL,
    par: 29,
    starter:
      "def naive(b, e, m):\n    # multiply result by b, e times; count every *\n    return 1, 0\n\ndef modpow(b, e, m):\n    # while e > 0: odd e -> result = result * b % m\n    # then b = b * b % m and e = e // 2; count every *\n    return 1, 0\n\nr, c = naive(base, 1000, mod)\nprint(\"naive\", r, c)",
    solution: `${NAIVE}\n\n${MODPOW_COUNT()}\n\n${TWIST_MAIN()}`,
    mustFail: [
      `${NAIVE}\n\n${MODPOW_COUNT()}\n\n${TWIST_MAIN("naive(base, power, mod)")}`,
      `${NAIVE}\n\n${MODPOW_COUNT()}\n\n${TWIST_MAIN("base ** power % mod, 0")}`,
      `${NAIVE}\n\n${MODPOW_COUNT({ countSquares: false })}\n\n${TWIST_MAIN()}`,
      `${NAIVE}\n\n${MODPOW_COUNT({ square: false })}\n\n${TWIST_MAIN()}`,
    ],
    hints: [
      "Start with naive: a for loop over range(e) that does result = result * b % m and count += 1. Taking % m every time keeps the numbers small.",
      "modpow: while e > 0, if e % 2 == 1 multiply result by b (count it); then b = b * b % m (count it) and e = e // 2. Return result, count.",
      "For the berth use  k, c = modpow(base, power, mod)  (naive would need a million million rounds), print(\"berth\", k), forward() k times, then right() and forward() twice.",
    ],
    ai: {
      title: "Fast power in every handshake",
      body:
        "Each time your browser opens a secure shop page, computers raise numbers hundreds of digits long to huge powers, mod n. Square-and-multiply makes that take milliseconds: a 2048-bit exponent needs at most about 4,096 multiplications.",
      question: "Why can't the browser simply multiply b by itself e times?",
      options: ["e is so large that it would never finish", "Multiplying is not allowed in cryptography", "It would give a different answer"],
      answer: 0,
      why: "A 2048-bit exponent is around 10^616. Even a billion multiplications a second would not finish before the Sun burns out. Halving e each round needs only about 2 per bit.",
    },
  },
  {
    kind: "code",
    title: "Stormy Key",
    tag: "Debug",
    theme: "harbor",
    night: true,
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["algo", "string", "comp"],
    py2Ban: ["pow"],
    mission:
      "A toy RSA sends Nano's route through the storm. It makes keys from primes p and q, prints the public key and each letter encrypted as ord(letter) ** e % n, then decrypts with d and moves. It crashes with a number too big, and on some maps it picks an e with no inverse. Fix both bugs. pow( ) is off.",
    learn:
      "Never build b ** e and then take % n: the number grows to millions of digits. Take % n after every multiplication (square-and-multiply). And e must share no factor with phi (gcd(e, phi) == 1), or d = inverse(e, phi) does not exist.",
    ...trails(stormy(STORMY[0]), stormy(STORMY[1]), stormy(STORMY[2])),
    palette: PAL,
    par: 38,
    starter: DEBUG({ big: true, pick: "phi % e == 0" }),
    solution: DEBUG(),
    mustFail: [DEBUG({ pick: "phi % e == 0" }), DEBUG({ big: true })],
    hints: [
      "Run it: which line crashes? c ** d with d in the millions has millions of digits, so modpow must take % m after every multiplication.",
      "Rewrite modpow as square-and-multiply from the Twist. Then on map 1, print e and phi: e = 9 does not divide phi, but do they share a factor?",
      "phi % e == 0 only asks whether e divides phi. Coprime means gcd(e, phi) == 1, so loop with  while gcd(e, phi) != 1:  (gcd is already written).",
    ],
    ai: {
      title: "Small keys break",
      body:
        "RSA is safe only while nobody can factor n = p x q. Our harbor key is below 9 x 10^7, so a laptop factors it in a blink. Real keys use n of 2048 bits or more (about 617 digits). In 2020, researchers factored the 829-bit RSA-250 using about 2,700 CPU core-years.",
      question: "Why is the toy key on this island not safe for real shopping?",
      options: ["n is small enough to factor at once, which reveals d", "e is an odd number", "The message is made of numbers"],
      answer: 0,
      why: "From p and q anyone gets phi, and then d with Extended Euclid. That is why real keys are huge and p and q are destroyed or kept secret.",
    },
  },
  {
    kind: "code",
    title: "Signed Orders",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["algo", "comp", "tuple", "string"],
    py2Ban: ["pow"],
    mission:
      "Boss! Make the harbor key from p and q: e is the smallest odd number from 3 with gcd(e, phi) == 1, and d = inverse(e, phi). Print it like: public 3233 7. Encrypt the 3 numbers in message and print the list, then decrypt it and print that list. Sign ord(letter) for each letter of plan with the private key d and print the signatures. A pirate added fake orders to inbox: follow an [order, sig] only if the signature checks, else print REJECT and the order.",
    learn:
      "A signature is the message raised to the PRIVATE key: sig = h ** d % n. Anyone can check it with the PUBLIC key, sig ** e % n == h, but only the key owner can make it. Real systems sign a hash of the whole message, with padding, and add a counter so old orders cannot be replayed.",
    ...trails(mooring(MOORINGS[0]), mooring(MOORINGS[1]), mooring(MOORINGS[2])),
    palette: PAL,
    par: 43,
    starter: `${GCD}\n\n${INVERSE}\n\n${MODPOW}\n\n${MOVE}\n\n# 1. keys: n, phi, e (gcd(e, phi) == 1), d; print("public", n, e)\n# 2. encrypt message with e, print it; decrypt with d, print it\n# 3. sign every letter of plan with d (use ord), print the list\n# 4. for order, sig in inbox: follow it only if the signature checks\n`,
    solution: BOSS(),
    mustFail: [
      BOSS({ check: false }),
      BOSS({ verify: "d" }),
      BOSS({ signKey: "e" }),
      BOSS({ openKey: "e" }),
      BOSS({ pick: "False" }),
    ],
    hints: [
      "Steps 1 and 2 are the Stormy Key again: n = p * q, phi = (p - 1) * (q - 1), find e with gcd, d = inverse(e, phi). Encrypt with e, decrypt with d.",
      "To sign, use the private key:  [modpow(ord(o), d, n) for o in plan].  To check an order, use the public key: modpow(sig, e, n) should be ord(order).",
      "for order, sig in inbox:  if modpow(sig, e, n) == ord(order): move(order)  else: print(\"REJECT\", order)",
    ],
    ai: {
      title: "A spare key for the police?",
      body:
        "The same maths that protects shoppers also protects chat apps, so their makers cannot read messages. Some governments ask for a spare key so police can read criminals' chats. Many security experts warn that a spare key can be stolen or misused, and then everyone is at risk.",
      question: "Should encrypted apps keep a spare key for the police?",
      options: ["Yes, catching criminals matters most", "No, a spare key puts everyone at risk", "Only with a judge's order and strict checks"],
      answer: -1,
      whyEach: [
        "Safety matters, and police do lose evidence to encryption. The worry is that criminals can switch to apps without a spare key, while ordinary users keep the risk.",
        "This is what most cryptographers argue: maths cannot tell a good user of a key from a thief, and keys do leak.",
        "Many people look for this middle way. The hard part is building a key that only works with a judge's order, which nobody has yet shown to be safe.",
      ],
      why: "This is a real debate between safety and privacy. Knowing how the maths works helps you judge the arguments on both sides.",
    },
  },
];
