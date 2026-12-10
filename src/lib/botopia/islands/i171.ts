// Island 171 "Lambda Lake" (Y4, island 7 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Lambda calculus and evaluation: terms, substitution, beta reduction, evaluation strategies and Church numerals
// Strands: MTH, PRG. Theme: harbor. Full brief: docs/botopia-islands.json ("171").
//   1. Tutorial (NEW_KIND:predict, predict-output): Text view: (\x. x x)(\y. y) with a py2 reducer reference (normal order). Predict each step.
//   2. Practice (py2, write-program): Write subst(term, name, value) with renaming to avoid capture; test 5 cases.
//   3. Twist (py2, write-program): Reduce 4 terms in normal and applicative order; print step counts and which never finishes (step cap).
//   4. Debug (py2, fix-bug): Substitution replaces bound variables inside a lambda with the same name. Fix it.
//   5. Boss (py2, mini-project): Encode 0..5 and plus as term tuples, reduce plus 2 3, and decode the result to 5; Nano takes that many steps.
//
// Adaptations (the verifier is the judge):
// - Terms are tagged tuples everywhere: ("var", "x"), ("lam", "x", body), ("app", f, a). Map data can only
//   hold lists, so a map's terms arrive as nested lists and a given helper tup( ) turns them into tuples.
// - Tutorial: "predict each step" is a choose question: the child picks the whole printed reduction (one
//   term per line) out of four traces; the wrong ones are the usual slips (stopping early, forgetting to
//   substitute, substituting the wrong way round). Nano walks one tile per beta step.
// - Every py2 level has two maps with different terms, so a typed-in answer cannot pass. The expected
//   lines are computed below by a TypeScript copy of the same reducer (same renaming rule: add primes).
// - Twist: Nano walks one tile for every term that finishes in normal order, so the count must be right.
import type { LevelDef } from "../levels.ts";
import { trail, trails } from "./trail.ts";

// ---------------------------------------------------------------- a TypeScript copy of the reducer

type Term = ["var", string] | ["lam", string, Term] | ["app", Term, Term];

/** Parse "\x. x x" style text: a lambda body runs as far right as it can, application is left-assoc. */
function parse(src: string): Term {
  const toks = src.match(/\\|\.|\(|\)|[a-z][a-z0-9']*/g) ?? [];
  let i = 0;
  const term = (): Term => {
    if (toks[i] === "\\") {
      const x = toks[i + 1];
      if (toks[i + 2] !== ".") throw new Error(`bad lambda in ${src}`);
      i += 3;
      return ["lam", x, term()];
    }
    let t: Term | null = null;
    while (i < toks.length && toks[i] !== ")") {
      let a: Term;
      if (toks[i] === "\\") a = term();
      else if (toks[i] === "(") {
        i++;
        a = term();
        if (toks[i++] !== ")") throw new Error(`missing ) in ${src}`);
      } else a = ["var", toks[i++]];
      t = t ? ["app", t, a] : a;
    }
    if (!t) throw new Error(`empty term in ${src}`);
    return t;
  };
  const t = term();
  if (i !== toks.length) throw new Error(`extra text in ${src}`);
  return t;
}

function free(t: Term): Set<string> {
  if (t[0] === "var") return new Set([t[1]]);
  if (t[0] === "lam") {
    const s = free(t[2]);
    s.delete(t[1]);
    return s;
  }
  return new Set([...free(t[1]), ...free(t[2])]);
}

function subst(t: Term, name: string, value: Term): Term {
  if (t[0] === "var") return t[1] === name ? value : t;
  if (t[0] === "app") return ["app", subst(t[1], name, value), subst(t[2], name, value)];
  let x = t[1];
  let body = t[2];
  if (x === name) return t;
  if (free(value).has(x)) {
    let y = x + "'";
    while (free(value).has(y) || free(body).has(y)) y += "'";
    body = subst(body, x, ["var", y]);
    x = y;
  }
  return ["lam", x, subst(body, name, value)];
}

function show(t: Term): string {
  if (t[0] === "var") return t[1];
  if (t[0] === "lam") return `\\${t[1]}. ${show(t[2])}`;
  let f = show(t[1]);
  let a = show(t[2]);
  if (t[1][0] === "lam") f = `(${f})`;
  if (t[2][0] !== "var") a = `(${a})`;
  return `${f} ${a}`;
}

/** normal order: the leftmost, outermost redex first */
function normal(t: Term): Term | null {
  if (t[0] === "app") {
    const f = t[1];
    if (f[0] === "lam") return subst(f[2], f[1], t[2]);
    const s = normal(f);
    if (s) return ["app", s, t[2]];
    const s2 = normal(t[2]);
    return s2 ? ["app", f, s2] : null;
  }
  if (t[0] === "lam") {
    const s = normal(t[2]);
    return s ? ["lam", t[1], s] : null;
  }
  return null;
}

/** applicative order: the leftmost, innermost redex first (function, then argument, then the call) */
function applicative(t: Term): Term | null {
  if (t[0] === "lam") {
    const s = applicative(t[2]);
    return s ? ["lam", t[1], s] : null;
  }
  if (t[0] === "var") return null;
  const s = applicative(t[1]);
  if (s) return ["app", s, t[2]];
  const s2 = applicative(t[2]);
  if (s2) return ["app", t[1], s2];
  return t[1][0] === "lam" ? subst(t[1][2], t[1][1], t[2]) : null;
}

function count(t: Term, stepper: (t: Term) => Term | null, cap: number): number | "never" {
  for (let n = 0; n <= cap; n++) {
    const s = stepper(t);
    if (!s) return n;
    t = s;
  }
  return "never";
}

function normalize(t: Term): [Term, number] {
  let n = 0;
  for (let s = normal(t); s; s = normal(t)) {
    t = s;
    n++;
    if (n > 500) throw new Error(`no normal form: ${show(t)}`);
  }
  return [t, n];
}

// ---------------------------------------------------------------- py2 building blocks (given code)

const TUP = String.raw`def tup(d):
    if d[0] == "var":
        return ("var", d[1])
    if d[0] == "lam":
        return ("lam", d[1], tup(d[2]))
    return ("app", tup(d[1]), tup(d[2]))`;

const SHOW = String.raw`def show(t):
    if t[0] == "var":
        return t[1]
    if t[0] == "lam":
        return "\\" + t[1] + ". " + show(t[2])
    f = show(t[1])
    a = show(t[2])
    if t[1][0] == "lam":
        f = "(" + f + ")"
    if t[2][0] != "var":
        a = "(" + a + ")"
    return f + " " + a`;

const FREE = String.raw`def free(t):
    if t[0] == "var":
        return {t[1]}
    if t[0] == "lam":
        return {v for v in free(t[2]) if v != t[1]}
    return free(t[1]) | free(t[2])`;

/** capture-avoiding substitution; the parts can be swapped for the wrong versions the levels teach past */
const substWith = (o: { shadow?: string; rename?: string } = {}) => String.raw`def subst(t, name, value):
    if t[0] == "var":
        return value if t[1] == name else t
    if t[0] == "app":
        return ("app", subst(t[1], name, value), subst(t[2], name, value))
    x, body = t[1], t[2]
${o.shadow ?? `    if x == name:
        return t
`}${o.rename ?? `    if x in free(value):
        y = x + "'"
        while y in free(value) or y in free(body):
            y += "'"
        body = subst(body, x, ("var", y))
        x = y
`}    return ("lam", x, subst(body, name, value))`;
const SUBST = substWith();

const NORMAL = String.raw`def normal(t):
    if t[0] == "app":
        f = t[1]
        if f[0] == "lam":
            return subst(f[2], f[1], t[2])
        s = normal(f)
        if s is not None:
            return ("app", s, t[2])
        s = normal(t[2])
        if s is not None:
            return ("app", f, s)
        return None
    if t[0] == "lam":
        s = normal(t[2])
        if s is not None:
            return ("lam", t[1], s)
    return None`;

const NORMALIZE = String.raw`def normalize(t):
    n = 0
    s = normal(t)
    while s is not None:
        t = s
        n += 1
        s = normal(t)
    return t, n`;

const code = (...parts: string[]) => parts.join("\n\n");

// ---------------------------------------------------------------- 1. Tutorial: predict the steps

const TUT_TERM = String.raw`("app", ("lam", "x", ("app", ("var", "x"), ("var", "x"))), ("lam", "y", ("var", "y")))`;
const TUT_REFERENCE = code(
  FREE,
  SUBST,
  SHOW,
  NORMAL,
  `t = ${TUT_TERM}
print(show(t))
s = normal(t)
while s is not None:
    t = s
    forward()
    print(show(t))
    s = normal(t)`,
);
const tutTrace = (() => {
  let t = parse(String.raw`(\x. x x) (\y. y)`);
  const lines = [show(t)];
  for (let s = normal(t); s; s = normal(t)) lines.push(show((t = s)));
  return lines;
})();

// ---------------------------------------------------------------- 2. Practice: subst

type Case = [string, string, string];
function practiceMap(dir: "E" | "S", jetty: "N" | "S" | "E" | "W", cases: Case[]) {
  const data = cases.map(([t, n, v]) => [parse(t), n, parse(v)]);
  return {
    moves: `${dir}${cases.length}`,
    branches: [{ at: 2, moves: `${jetty}1` }],
    vars: { cases: data },
    out: cases.map(([t, n, v]) => {
      const a = parse(t),
        b = parse(v);
      return `${show(a)} [${n} := ${show(b)}] = ${show(subst(a, n, b))}`;
    }),
  };
}
const P_CASES_A: Case[] = [
  ["x", "x", "\\a. a"],
  ["y x", "x", "z"],
  ["\\x. x y", "x", "z"],
  ["\\y. x y", "x", "z"],
  ["\\y. x y", "x", "y"],
];
const P_CASES_B: Case[] = [
  ["x x", "x", "\\b. b"],
  ["\\z. z", "z", "w"],
  ["(\\x. x) x", "x", "q"],
  ["\\y. \\z. x y z", "x", "z"],
  ["\\y. x y'", "x", "y"],
];
const P_MAIN = String.raw`for c in cases:
    t, name, v = tup(c[0]), c[1], tup(c[2])
    print(f"{show(t)} [{name} := {show(v)}] = {show(subst(t, name, v))}")
    forward()`;
const practice = (subst: string) => code(TUP, SHOW, FREE, subst, P_MAIN);
const P_STUB = String.raw`def subst(t, name, value):
    # TODO: give t with every FREE use of name replaced by value.
    #   ("var", x)        -> value if x is name, else t itself
    #   ("app", f, a)     -> substitute in both halves
    #   ("lam", x, body)  -> careful! a lambda that binds name again hides it,
    #                        and if x is free in value, x must get a fresh name first: add ' (x', x'', ...)
    #                        until the new name clashes with nothing
    return t`;

// ---------------------------------------------------------------- 3. Twist: normal vs applicative

const CAP = 30;
type Named = [string, string];
function twistMap(dir: "E" | "S" | "W", jetty: "N" | "S" | "E" | "W", terms: Named[]) {
  let finish = 0;
  const out = terms.map(([name, src]) => {
    const t = parse(src);
    const a = count(t, normal, CAP);
    const b = count(t, applicative, CAP);
    if (a !== "never") finish++;
    return `${name}: normal ${a}, applicative ${b}`;
  });
  if (!out.some((l) => l.includes("applicative never") && !l.includes("normal never"))) throw new Error("twist map: no term where only applicative order loops");
  return { moves: `${dir}${finish}`, branches: [{ at: 1, moves: `${jetty}1` }], vars: { cap: CAP, terms: terms.map(([n, s]) => [n, parse(s)]) }, out };
}
const T_TERMS_A: Named[] = [
  ["unused loop", "(\\x. \\y. y) ((\\z. z z) (\\z. z z))"],
  ["used twice", "(\\x. x x) ((\\a. a) (\\b. b))"],
  ["thrown away", "(\\x. \\y. y) ((\\a. a) (\\b. b))"],
  ["omega", "(\\x. x x) (\\x. x x)"],
];
const T_TERMS_B: Named[] = [
  ["keep first", "(\\x. \\y. x) (\\a. a) ((\\w. w w) (\\w. w w))"],
  ["growing", "(\\x. x x x) (\\x. x x x)"],
  ["same work", "(\\a. a) (\\b. b) ((\\c. c) (\\d. d))"],
  ["used three times", "(\\x. x (x (x q))) ((\\a. a) (\\b. b))"],
];
const APPLICATIVE = String.raw`def applicative(t):
    if t[0] == "var":
        return None
    if t[0] == "lam":
        s = applicative(t[2])
        if s is not None:
            return ("lam", t[1], s)
        return None
    s = applicative(t[1])
    if s is not None:
        return ("app", s, t[2])
    s = applicative(t[2])
    if s is not None:
        return ("app", t[1], s)
    if t[1][0] == "lam":
        return subst(t[1][2], t[1][1], t[2])
    return None`;
const COUNT = String.raw`def count(t, stepper):
    for n in range(cap + 1):
        s = stepper(t)
        if s is None:
            return n
        t = s
    return "never"`;
const T_MAIN = String.raw`for name, d in terms:
    t = tup(d)
    a = count(t, normal)
    b = count(t, applicative)
    print(f"{name}: normal {a}, applicative {b}")
    if a != "never":
        forward()`;
const twist = (applicative = APPLICATIVE, count = COUNT) => code(TUP, SHOW, FREE, SUBST, NORMAL, applicative, count, T_MAIN);
const T_STARTER = twist(
  String.raw`def applicative(t):
    # TODO: the leftmost INNERMOST redex first. Reduce inside a lambda's body;
    # in ("app", f, a) step f first, then a, and only when both are done, if f is a lambda,
    # do the beta step itself. Return None when there is nothing left to reduce.
    return None`,
  String.raw`def count(t, stepper):
    # TODO: call stepper again and again and count the steps until it returns None.
    # If the term is still not done after cap steps, give up and return "never".
    return 0`,
);

// ---------------------------------------------------------------- 4. Debug: the shadowing bug

function debugMap(dir: "E" | "S" | "N", terms: string[]) {
  return {
    moves: `${dir}${terms.length}`,
    branches: [{ at: 1, moves: dir === "E" ? "S1" : "E1" }],
    vars: { terms: terms.map(parse) },
    out: terms.map((src) => {
      const t = parse(src);
      const [nf, n] = normalize(t);
      return `${show(t)}  =>  ${show(nf)}  [beta steps: ${n}]`;
    }),
  };
}
const D_TERMS_A = ["(\\x. \\x. x) a b", "(\\x. x (\\x. x)) y", "(\\f. \\x. f (f x)) g z"];
const D_TERMS_B = ["(\\x. \\y. x) y z", "(\\x. (\\x. x x) (\\z. x)) w", "(\\a. \\b. \\a. a b) p q r", "(\\k. k) m"];
const D_MAIN = String.raw`for d in terms:
    t = tup(d)
    nf, n = normalize(t)
    print(f"{show(t)}  =>  {show(nf)}  [beta steps: {n}]")
    forward()`;
const debug = (subst: string) => code(TUP, SHOW, FREE, subst, NORMAL, NORMALIZE, D_MAIN);
const D_STARTER = debug(substWith({ shadow: "" }));

// ---------------------------------------------------------------- 5. Boss: Church numerals

const church = (n: number): Term => {
  let body: Term = ["var", "x"];
  for (let i = 0; i < n; i++) body = ["app", ["var", "f"], body];
  return ["lam", "f", ["lam", "x", body]];
};
const PLUS_T = parse("\\m. \\n. \\f. \\x. m f (n f x)");
function bossMap(moves: string, a: number, b: number) {
  const [nf, steps] = normalize(["app", ["app", PLUS_T, church(a)], church(b)]);
  if (show(nf) !== show(church(a + b))) throw new Error("plus does not add");
  if (moves.match(/\d+/g)!.map(Number).reduce((x, y) => x + y) !== a + b) throw new Error("boss map length must be a + b");
  return {
    moves,
    vars: { a, b },
    out: [
      ...[0, 1, 2, 3, 4, 5].map((k) => `${k} = ${show(church(k))}`),
      `plus ${a} ${b} = ${show(nf)}`,
      `decoded: ${a + b} after ${steps} beta steps`,
    ],
  };
}
const CHURCH = String.raw`def church(n):
    body = ("var", "x")
    for i in range(n):
        body = ("app", ("var", "f"), body)
    return ("lam", "f", ("lam", "x", body))`;
const PLUS = String.raw`PLUS = ("lam", "m", ("lam", "n", ("lam", "f", ("lam", "x",
    ("app", ("app", ("var", "m"), ("var", "f")), ("app", ("app", ("var", "n"), ("var", "f")), ("var", "x")))))))`;
const DECODE = String.raw`def decode(t):
    body = t[2][2]
    n = 0
    while body[0] == "app":
        n += 1
        body = body[2]
    return n`;
const B_MAIN = String.raw`for k in range(6):
    print(k, "=", show(church(k)))
nf, steps = normalize(("app", ("app", PLUS, church(a)), church(b)))
print(f"plus {a} {b} = {show(nf)}")
n = decode(nf)
print(f"decoded: {n} after {steps} beta steps")
for i in range(n):
    forward()`;
const boss = (o: { church?: string; plus?: string; decode?: string } = {}) =>
  code(SHOW, FREE, SUBST, NORMAL, NORMALIZE, o.church ?? CHURCH, o.plus ?? PLUS, o.decode ?? DECODE, B_MAIN);
const B_STARTER = boss({
  church: String.raw`def church(n):
    # TODO: \f. \x. f (f (... (f x))) with n copies of f
    return ("lam", "f", ("lam", "x", ("var", "x")))`,
  plus: String.raw`# TODO: plus = \m. \n. \f. \x. m f (n f x) as a term tuple
PLUS = ("lam", "m", ("lam", "n", ("var", "m")))`,
  decode: String.raw`def decode(t):
    # TODO: t is \f. \x. f (f (... x)): count the f's
    return 0`,
});

// ---------------------------------------------------------------- the levels

export const ISLAND_171: LevelDef[] = [
  {
    kind: "predict",
    title: "Self-Service Ferry",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "Welcome to Lambda Lake, where every program is a function! Read the term and reduce it in normal order, one beta step at a time. Which trace does the reducer print? Nano sails one pier tile per step.",
    learn:
      "A beta step turns (\\x. body) arg into body with every free x replaced by arg. Normal order always reduces the leftmost, outermost redex first, and stops when no redex is left (the normal form).",
    view: "text",
    lang: "lambda",
    program: String.raw`-- terms:  x  (a variable)   \x. body  (a function)   f a  (apply f to a)
-- a redex is a function applied to an argument:  (\x. body) arg
-- beta step:  (\x. body) arg  ->  body, with each free x replaced by arg
-- normal order: reduce the leftmost, outermost redex first; stop when none is left

(\x. x x) (\y. y)`,
    reference: TUT_REFERENCE,
    ask: "choose",
    question: "Which lines does the normal-order reducer print (the start term, then one line per beta step)?",
    choices: [
      tutTrace.join("\n"),
      tutTrace.slice(0, 2).join("\n"),
      [tutTrace[0], "x x"].join("\n"),
      [tutTrace[0], String.raw`\y. y y`].join("\n"),
    ],
    heights: [".....", "11111", "....."],
    objects: [".....", ".E.F.", "....."],
    hints: [
      "The whole term is one redex: the function \\x. x x applied to the argument \\y. y. Do that beta step first.",
      "Replace BOTH x's in the body x x with \\y. y. You get (\\y. y) (\\y. y), which is a redex again, so the reducer keeps going.",
      "\\y. y hands back whatever it is given. Do that last beta step, then check: is any function still applied to an argument? If not, the trace is over.",
    ],
    ai: {
      title: "The smallest language",
      body:
        "In the 1930s Alonzo Church invented the lambda calculus: only variables, functions and application. Church and Alan Turing showed that it can compute exactly what a Turing machine can. Lisp, Haskell, OCaml and the lambda in Python all grew from it.",
      question: "What did Church and Turing find about the lambda calculus and Turing machines?",
      options: [
        "Lambda calculus is much weaker: it can only add numbers",
        "They can compute exactly the same functions",
        "Turing machines can compute things lambda calculus never can",
        "Lambda calculus only works on modern computers",
      ],
      answer: 1,
      why: "Turing proved in 1937 that both models compute exactly the same functions. The Church-Turing thesis goes one step further: anything computable by following fixed rules can be computed by either one.",
    },
  },
  {
    kind: "code",
    title: "No Stowaways",
    tag: "Practice",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["tuple", "recursion", "set"],
    mission:
      "The harbor master needs subst(t, name, value): replace every free use of name in t with value. Watch out for two traps: a lambda that binds the same name again, and a binder that would capture a free variable of value. Pass all 5 cases on both piers.",
    learn:
      "Substitution only touches FREE variables. \\x. ... hides x, so substituting for x stops there. If the binder appears free in the value, rename it first (y becomes y') so nothing gets captured.",
    ...trails(practiceMap("E", "N", P_CASES_A), practiceMap("S", "E", P_CASES_B)),
    palette: ["F"],
    par: 43,
    starter: practice(P_STUB),
    solution: practice(SUBST),
    mustFail: [
      // replaces bound variables too and never renames
      practice(substWith({ shadow: "", rename: "" })),
      // stops at a binder of the same name, but lets the value's free variables be captured
      practice(substWith({ rename: "" })),
      // renames, but the new name only avoids the value: \y. x y' with x := y captures y'
      practice(
        substWith({
          rename: `    if x in free(value):
        y = x + "'"
        while y in free(value):
            y += "'"
        body = subst(body, x, ("var", y))
        x = y
`,
        }),
      ),
      // renames, but forgot that a lambda binding the same name hides it
      practice(substWith({ shadow: "" })),
    ],
    hints: [
      "Write three cases, one per tag, and call subst again on the smaller parts. The var and app cases are one line each.",
      "In the lam case, first: if the binder x is the name you are replacing, return t unchanged. Next: if x is in free(value), the value would be captured, so x needs a new name.",
      "To rename: y = x + \"'\", and keep adding \"'\" while y is in free(value) or free(body). Then body = subst(body, x, (\"var\", y)), x = y, and finally return (\"lam\", x, subst(body, name, value)).",
    ],
    ai: {
      title: "Names that never clash",
      body:
        "Renaming is easy to get wrong, so in 1972 Nicolaas de Bruijn replaced names with numbers: a variable says how many lambdas out its binder is. \\x. \\y. x becomes \\ \\ 2. Many proof assistants and compilers use this inside, so capture simply cannot happen.",
      question: "Why do some proof assistants store variables as de Bruijn numbers instead of names?",
      options: [
        "Numbers print more nicely for people",
        "Terms that differ only in bound names become identical, and capture can't happen",
        "Numbers make the programs run on more computers",
      ],
      answer: 1,
      why: "\\x. x and \\y. y both become \\ 1, so checking that two terms are the same is a plain comparison, and there are no names to capture. The cost: these terms are much harder for people to read.",
    },
  },
  {
    kind: "code",
    title: "Lazy Tide, Eager Tide",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["recursion", "lambda", "algo"],
    mission:
      "Same terms, two strategies! Write applicative(t), which reduces the leftmost innermost redex (arguments before the call), and count(t, stepper), which counts steps but gives up with \"never\" after cap steps. Nano sails one tile for each term that finishes in normal order.",
    learn:
      "Applicative order (call by value) evaluates the argument first, even if the function throws it away, so it can loop where normal order finishes. Normal order finds the normal form whenever one exists, but may redo work on a copied argument.",
    ...trails(twistMap("E", "S", T_TERMS_A), twistMap("S", "W", T_TERMS_B)),
    palette: ["F"],
    par: 87,
    starter: T_STARTER,
    solution: twist(),
    mustFail: [
      // "both strategies are the same": applicative just calls normal
      twist(`def applicative(t):\n    return normal(t)`),
      // no step cap: the omega term spins forever
      twist(
        APPLICATIVE,
        String.raw`def count(t, stepper):
    n = 0
    s = stepper(t)
    while s is not None:
        n += 1
        t = s
        s = stepper(t)
    return n`,
      ),
      // the cap is reached, but the count is printed as if the term had finished
      twist(APPLICATIVE, COUNT.replace('return "never"', "return cap")),
      // the call is reduced before its argument (that is normal order again, just without reducing inside first)
      twist(
        String.raw`def applicative(t):
    if t[0] == "var":
        return None
    if t[0] == "app" and t[1][0] == "lam":
        return subst(t[1][2], t[1][1], t[2])
    if t[0] == "lam":
        s = applicative(t[2])
        if s is not None:
            return ("lam", t[1], s)
        return None
    s = applicative(t[1])
    if s is not None:
        return ("app", s, t[2])
    s = applicative(t[2])
    if s is not None:
        return ("app", t[1], s)
    return None`,
      ),
    ],
    hints: [
      "normal(t) is already written. applicative(t) visits the same three tags, but in an (\"app\", f, a) it tries the beta step LAST, after f and a have nothing left to reduce.",
      "count(t, stepper) is a loop: s = stepper(t); if s is None the term is finished after n steps; otherwise t = s and go round again. A for loop over range(cap + 1) gives the cap for free.",
      "\"unused loop\" should come out as normal 1, applicative never: normal order throws the looping argument away, applicative order tries to finish it first. If it says 0 or 30, check where your count returns.",
    ],
    ai: {
      title: "Lazy languages",
      body:
        "Python, Java and C evaluate arguments before a call: applicative order, or call by value. Haskell is lazy: it waits until a value is needed (call by need), like normal order but each argument is worked out at most once and shared.",
      question: "Python runs f(slow(), 2) where f never uses its first input. What happens?",
      options: [
        "slow() still runs first, because Python evaluates arguments before the call",
        "slow() is skipped, because Python is lazy",
        "Python refuses to run the program",
      ],
      answer: 0,
      why: "Python is strict: it evaluates every argument first, even unused ones. A lazy language like Haskell would skip slow() completely, the same way normal order threw away the looping term.",
    },
    py2Limits: { ticks: 200000, depth: 120 },
  },
  {
    kind: "code",
    title: "The Hidden Harbor",
    tag: "Debug",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["recursion", "tuple"],
    mission:
      "The reducer gives wrong answers! (\\x. \\x. x) a b should reduce to b, but it says a. One of the given functions has a bug. Find it and fix it, so every term reduces correctly on both piers.",
    learn:
      "An inner \\x. starts a new scope: the x inside it is a different variable from the outer x. Substitution for x must stop at any lambda that binds x again.",
    ...trails(debugMap("E", D_TERMS_A), debugMap("S", D_TERMS_B)),
    palette: ["F"],
    par: 69,
    starter: D_STARTER,
    solution: debug(SUBST),
    mustFail: [
      D_STARTER,
      // the shadow check is back, but the renaming was "tidied away" with it
      debug(substWith({ rename: "" })),
      // the check compares the binder with the value instead of the name
      debug(substWith({ shadow: `    if x == value:\n        return t\n` })),
    ],
    hints: [
      "Only subst can be wrong: free, show, normal and normalize are fine. Look at the lam case and ask: what if the lambda's own name is the name being replaced?",
      "In (\\x. \\x. x) a, the body \\x. x has NO free x, so substituting x := a must leave it alone. The lam case never checks for that.",
      "Right after x, body = t[1], t[2], add: if x == name: return t. Keep the renaming lines below it.",
    ],
    ai: {
      title: "Checked by a tiny kernel",
      body:
        "Proof assistants such as Lean and Rocq (formerly Coq) are built on typed lambda calculi. A proof is a term, and a small trusted kernel checks it. At the 2024 International Mathematical Olympiad, Google DeepMind's AlphaProof solved 3 of the 6 problems. People first translated the problems into Lean, and AlphaProof wrote its proofs in Lean so the kernel could check every step.",
      question: "An AI writes a long proof in Lean and the kernel accepts it. How much should mathematicians trust the result?",
      options: [
        "Fully: the kernel checked every step",
        "Mostly, but check that the statement says what we really meant",
        "Not at all: an AI wrote it",
      ],
      answer: -1,
      whyEach: [
        "The kernel's check is strong evidence, but it only proves the statement that was written. If the statement itself is wrong, the proof proves the wrong thing.",
        "A widely held view: trust the checked steps, and have people read the theorem statement and the definitions carefully, since that is where mistakes can still hide.",
        "Who wrote a proof matters less than whether it was checked. A kernel-checked proof is often more reliable than a long proof checked only by people.",
      ],
      why: "A small kernel makes AI-written proofs checkable step by step. The hard human job moves to making sure the statement is the one we meant, just like this bug: the code ran, but it did not mean what we meant.",
    },
    py2Limits: { ticks: 100000, depth: 120 },
  },
  {
    kind: "code",
    title: "Church Bells",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["tuple", "recursion", "algo"],
    mission:
      "Boss! Numbers made of nothing but functions: n is \\f. \\x. f applied n times to x. Write church(n), the term PLUS = \\m. \\n. \\f. \\x. m f (n f x), and decode(t), which counts the f's. Reduce plus a b, decode it, and Nano sails that many tiles.",
    learn:
      "Church numerals encode n as \"apply f n times\". Plus works because m f (n f x) applies f n times, then m more times. Data, numbers and arithmetic can all be built from functions alone.",
    ...trails(bossMap("E5", 2, 3), bossMap("S4", 0, 4)),
    palette: ["F"],
    par: 80,
    starter: B_STARTER,
    solution: boss(),
    mustFail: [
      // multiplication instead of plus: \m. \n. \f. m (n f)
      boss({
        plus: String.raw`PLUS = ("lam", "m", ("lam", "n", ("lam", "f", ("app", ("var", "m"), ("app", ("var", "n"), ("var", "f"))))))`,
      }),
      // one f too many in every numeral
      boss({ church: CHURCH.replace("range(n)", "range(n + 1)") }),
      // off by one: decode starts counting at 1
      boss({ decode: DECODE.replace("body = t[2][2]\n    n = 0", "body = t[2][2]\n    n = 1") }),
      // plus forgets to pass f to n
      boss({
        plus: String.raw`PLUS = ("lam", "m", ("lam", "n", ("lam", "f", ("lam", "x",
    ("app", ("app", ("var", "m"), ("var", "f")), ("app", ("var", "n"), ("var", "x")))))))`,
      }),
    ],
    hints: [
      "church(n): start with body = (\"var\", \"x\") and wrap it n times in (\"app\", (\"var\", \"f\"), body). Then put \\f. \\x. around it.",
      "PLUS is four lambdas m, n, f, x around one application: ((m f) (n f x)). Write each application as (\"app\", function, argument), and remember n f x is (n f) applied to x.",
      "decode(t): body = t[2][2] is under both lambdas. While body is an application, count one f and step to body[2]. For plus 2 3 you should get 5.",
    ],
    ai: {
      title: "From lambda to AI",
      body:
        "In 1958 John McCarthy built Lisp on Church's lambda notation, and for decades Lisp was the main language of AI research. Today functional ideas live on in Python's lambda, in map and filter, and in machine learning tools that transform whole functions, for example to work out gradients automatically.",
      question: "Which language, built on lambda notation, was the main AI language for decades?",
      options: ["Lisp", "COBOL", "HTML", "SQL"],
      answer: 0,
      why: "McCarthy, who also coined the term \"artificial intelligence\", designed Lisp in 1958. Its functions-as-data style, straight from the lambda calculus, made it the favourite tool of AI labs for about thirty years.",
    },
    py2Limits: { ticks: 100000, depth: 120 },
  },
];
