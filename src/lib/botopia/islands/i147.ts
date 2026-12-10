// Island 147 "Compiler Quarry" (Y2, island 10 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: A tiny compiler: expression trees to stack-machine code, variables, and a simple optimiser
// Strands: PRG, SYS, ALG. Theme: mine. Full brief: docs/botopia-islands.json ("147").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 147.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: run PUSH 2, PUSH 3, ADD, PUSH 4, MUL on a stack VM. Predict the stack after each step.
//   2. Practice (py2, write-program): Compile parsed trees to stack code with a post-order walk; run them on the VM; outputs must match the evaluator.
//   3. Twist (py2, write-program): Add LOAD x and STORE x with an environment dict; compile 'a = 2; b = a * 3 + 1' and print b.
//   4. Debug (py2, fix-bug): SUB and DIV pop operands in the wrong order, and STORE leaves the value on the stack. Fix both.
//   5. Boss (py2, mini-project): Fold constant sub-trees before code generation; print instruction counts before and after; the compiled robot program drives Nano.
//
// How the compiler works on this island:
//   - an expression tree (as Grammar Gulch's parser would build it) is a whole number, a variable name
//     (text), or a list [op, lhs, rhs] with op one of "+", "-", "*", "//"
//   - stack-machine code is a list of texts: "PUSH 7", "LOAD a", "STORE a", "ADD", "SUB", "MUL", "DIV"
//     (and on the Boss also "FWD", "LEFT", "RIGHT", which drive Nano)
//   - every map's printed lines, source texts and roads are worked out below in TypeScript from the
//     same trees, so the expected output always matches the program.
// Notes:
//   - Debug: the "STORE leaves the value on the stack" bug only shows if somebody looks at the stack,
//     so the VM returns its stack and the program prints it at the end (a compiled statement must
//     leave the stack empty: that is the invariant a real code generator keeps).
//   - Boss: the robot program is a list of statements ["set", name, expr], ["fwd", expr], ["left"],
//     ["right"]; FWD pops a number and drives Nano that many tiles, so the road is the program's meaning.
import type { LevelDef, PyData } from "../levels.ts";
import { trail, trails, type TrailSpec } from "./trail.ts";

// ---------------------------------------------------------------- helpers (TypeScript twins of the py2 code)

type Tree = number | string | [string, Tree, Tree];
const INSTR: Record<string, string> = { "+": "ADD", "-": "SUB", "*": "MUL", "//": "DIV" };
const PREC: Record<string, number> = { "+": 1, "-": 1, "*": 2, "//": 2 };

function calc(op: string, a: number, b: number): number {
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  if (op === "*") return a * b;
  return Math.floor(a / b);
}

function evalT(t: Tree, env: Record<string, number> = {}): number {
  if (typeof t === "number") return t;
  if (typeof t === "string") return env[t];
  return calc(t[0], evalT(t[1], env), evalT(t[2], env));
}

function compileT(t: Tree): string[] {
  if (typeof t === "number") return [`PUSH ${t}`];
  if (typeof t === "string") return [`LOAD ${t}`];
  return [...compileT(t[1]), ...compileT(t[2]), INSTR[t[0]]];
}

/** the tree as source text, with only the brackets it needs (operators group to the left) */
function show(t: Tree): string {
  if (typeof t !== "object") return String(t);
  const [op, l, r] = t;
  const side = (c: Tree, right: boolean) => {
    if (typeof c !== "object") return String(c);
    const p = PREC[c[0]];
    return p < PREC[op] || (right && p === PREC[op]) ? `(${show(c)})` : show(c);
  };
  return `${side(l, false)} ${op} ${side(r, true)}`;
}

function foldT(t: Tree): Tree {
  if (typeof t !== "object") return t;
  const l = foldT(t[1]);
  const r = foldT(t[2]);
  if (typeof l === "number" && typeof r === "number") return calc(t[0], l, r);
  return [t[0], l, r];
}

/** Practice: a list of [source text, tree]; out = the code line and the vm/tree line for each */
function exprMap(moves: string, trees: Tree[]): TrailSpec {
  const exprs = trees.map((t) => [show(t), t]);
  const out = trees.flatMap((t) => [`${show(t)} -> ${compileT(t).join(", ")}`, `vm ${evalT(t)} tree ${evalT(t)}`]);
  return { moves, vars: { exprs: exprs as PyData }, out };
}

type Stmt = [string, Tree];
const sourceOf = (stmts: Stmt[]) => stmts.map(([n, t]) => `${n} = ${show(t)}`).join("; ");
function runStmts(stmts: Stmt[]) {
  const env: Record<string, number> = {};
  for (const [n, t] of stmts) env[n] = evalT(t, env);
  return env;
}
const codeOf = (stmts: Stmt[]) => stmts.flatMap(([n, t]) => [...compileT(t), `STORE ${n}`]);

/** Twist: the cart rolls `goal` tiles in direction dir */
function varMap(dir: "N" | "E" | "S" | "W", stmts: Stmt[], goal: string): TrailSpec {
  const env = runStmts(stmts);
  const source = sourceOf(stmts);
  return {
    moves: `${dir}${env[goal]}`,
    vars: { source, stmts: stmts as PyData, goal },
    out: [source, codeOf(stmts).join(", "), `${goal} = ${env[goal]}`],
  };
}

/** Debug: a winding road; out = the source, every variable, then the (empty) stack */
function debugMap(moves: string, stmts: Stmt[]): TrailSpec {
  const env = runStmts(stmts);
  const source = sourceOf(stmts);
  return { moves, vars: { source, stmts: stmts as PyData }, out: [source, ...Object.entries(env).map(([n, v]) => `${n} = ${v}`), "stack []"] };
}

/** Boss: robot statements; the road is what the program does, out = the counts and the folded code */
type RStmt = ["set", string, Tree] | ["fwd", Tree] | ["left"] | ["right"];
function bossMap(dir: "N" | "E" | "S" | "W", prog: RStmt[]): TrailSpec {
  const dirs = ["N", "E", "S", "W"];
  let d = dirs.indexOf(dir);
  const env: Record<string, number> = {};
  const legs: Array<[string, number]> = [];
  const gen = (opt: boolean) =>
    prog.flatMap((s): string[] => {
      if (s[0] === "left") return ["LEFT"];
      if (s[0] === "right") return ["RIGHT"];
      const e = opt ? foldT(s[s.length - 1] as Tree) : (s[s.length - 1] as Tree);
      return [...compileT(e), s[0] === "set" ? `STORE ${s[1]}` : "FWD"];
    });
  for (const s of prog) {
    if (s[0] === "left") d = (d + 3) % 4;
    else if (s[0] === "right") d = (d + 1) % 4;
    else if (s[0] === "set") env[s[1]] = evalT(s[2], env);
    else {
      const n = evalT(s[1], env);
      if (n < 1) throw new Error("boss map: fwd needs at least 1 tile");
      if (legs.length && legs[legs.length - 1][0] === dirs[d]) legs[legs.length - 1][1] += n;
      else legs.push([dirs[d], n]);
    }
  }
  if (legs[0][0] !== dir) throw new Error("boss map: the first fwd must go the way Nano faces");
  const before = gen(false);
  const after = gen(true);
  if (after.length >= before.length) throw new Error("boss map: folding must save instructions");
  return {
    moves: legs.map(([c, n]) => c + n).join(" "),
    vars: { program: prog as PyData },
    out: [`before ${before.length}`, `after ${after.length}`, after.join(", ")],
  };
}

// ---------------------------------------------------------------- py2 programs

const WALK = "while not at_flag():\n    forward()";
const FOLLOW = "while not at_flag():\n    if path_ahead():\n        forward()\n    elif path_left():\n        left()\n    else:\n        right()";

// Tutorial
const TRACE = `code = ["PUSH 2", "PUSH 3", "ADD", "PUSH 4", "MUL"]
stack = []
for ins in code:
    parts = ins.split()
    if parts[0] == "PUSH":
        stack.append(int(parts[1]))
    else:
        b = stack.pop()
        a = stack.pop()
        if parts[0] == "ADD":
            stack.append(a + b)
        else:
            stack.append(a * b)
    print(ins, stack)`;

const OPS = 'OPS = {"+": "ADD", "-": "SUB", "*": "MUL", "//": "DIV"}';

// the four arithmetic instructions, after a and b are popped (b is the right operand: it was pushed last)
const ARITH = (ind: string) =>
  [
    'if op == "ADD":',
    "    stack.append(a + b)",
    'elif op == "SUB":',
    "    stack.append(a - b)",
    'elif op == "MUL":',
    "    stack.append(a * b)",
    "else:",
    "    stack.append(a // b)",
  ]
    .map((l) => ind + l)
    .join("\n");

// Practice
const EVALUATE = `def evaluate(t):
    if isinstance(t, int):
        return t
    op, lhs, rhs = t
    a = evaluate(lhs)
    b = evaluate(rhs)
    if op == "+":
        return a + b
    if op == "-":
        return a - b
    if op == "*":
        return a * b
    return a // b`;

const RUN_EXPR = `def run(code):
    stack = []
    for ins in code:
        parts = ins.split()
        op = parts[0]
        if op == "PUSH":
            stack.append(int(parts[1]))
        else:
            b = stack.pop()
            a = stack.pop()
${ARITH("            ")}
    return stack.pop()`;

const COMPILE_BODY = (body: string) => `def compile_expr(t):\n${body}`;
const POSTORDER = '    if isinstance(t, int):\n        return ["PUSH " + str(t)]\n    op, lhs, rhs = t\n    return compile_expr(lhs) + compile_expr(rhs) + [OPS[op]]';

const PRACTICE = (compiler: string) =>
  `${OPS}\n\n\n${EVALUATE}\n\n\n${RUN_EXPR}\n\n\n${compiler}\n\n\nfor text, tree in exprs:\n    code = compile_expr(tree)\n    print(text, "->", ", ".join(code))\n    print("vm", run(code), "tree", evaluate(tree))\n${WALK}`;

// Twist
const COMPILE_VARS = (leaf: string) =>
  `def compile_expr(t):\n    if isinstance(t, int):\n        return ["PUSH " + str(t)]\n    if isinstance(t, str):\n        return ["${leaf} " + t]\n    op, lhs, rhs = t\n    return compile_expr(lhs) + compile_expr(rhs) + [OPS[op]]`;
const COMPILE_PROGRAM = (line: string) =>
  `def compile_program(stmts):\n    code = []\n    for name, expr in stmts:\n        code += ${line}\n    return code`;
const RIGHT_STORE = 'compile_expr(expr) + ["STORE " + name]';
const RUN_VARS = (load: string) => `def run(code):
    stack = []
    env = {}
    for ins in code:
        parts = ins.split()
        op = parts[0]
        if op == "PUSH":
            stack.append(int(parts[1]))
        elif op == "LOAD":
            stack.append(${load})
        elif op == "STORE":
            env[parts[1]] = stack.pop()
        else:
            b = stack.pop()
            a = stack.pop()
${ARITH("            ")}
    return env`;
const TWIST_MAIN = `print(source)\ncode = compile_program(stmts)\nprint(", ".join(code))\nenv = run(code)\nprint(goal, "=", env[goal])\nfor i in range(env[goal]):\n    forward()`;
const TWIST = (expr: string, prog: string, run: string) => `${OPS}\n\n\n${expr}\n\n\n${prog}\n\n\n${run}\n\n\n${TWIST_MAIN}`;

// Debug
const COMPILER_OK = `${COMPILE_VARS("LOAD")}\n\n\n${COMPILE_PROGRAM(RIGHT_STORE)}`;
const RUN_DEBUG = (popOk: boolean, storeOk: boolean) => `def run(code):
    stack = []
    env = {}
    for ins in code:
        parts = ins.split()
        op = parts[0]
        if op == "PUSH":
            stack.append(int(parts[1]))
        elif op == "LOAD":
            stack.append(env[parts[1]])
        elif op == "STORE":
            env[parts[1]] = ${storeOk ? "stack.pop()" : "stack[-1]"}
        else:
            ${popOk ? "b" : "a"} = stack.pop()
            ${popOk ? "a" : "b"} = stack.pop()
${ARITH("            ")}
    return env, stack`;
const DEBUG = (popOk: boolean, storeOk: boolean) =>
  `${OPS}\n\n\n${COMPILER_OK}\n\n\n${RUN_DEBUG(popOk, storeOk)}\n\n\nprint(source)\nenv, stack = run(compile_program(stmts))\nfor name in env:\n    print(name, "=", env[name])\nprint("stack", stack)\n${FOLLOW}`;

// Boss
const BOSS_GIVEN = `${OPS}
NAMES = {"ADD": "+", "SUB": "-", "MUL": "*", "DIV": "//"}


def calc(op, a, b):
    if op == "+":
        return a + b
    if op == "-":
        return a - b
    if op == "*":
        return a * b
    return a // b


${COMPILE_VARS("LOAD")}


def run(code):
    stack = []
    env = {}
    for ins in code:
        parts = ins.split()
        op = parts[0]
        if op == "PUSH":
            stack.append(int(parts[1]))
        elif op == "LOAD":
            stack.append(env[parts[1]])
        elif op == "STORE":
            env[parts[1]] = stack.pop()
        elif op == "FWD":
            for i in range(stack.pop()):
                forward()
        elif op == "LEFT":
            left()
        elif op == "RIGHT":
            right()
        else:
            b = stack.pop()
            a = stack.pop()
            stack.append(calc(NAMES[op], a, b))`;
const BOSS_MAIN = `plain = compile_program(program, False)\nfast = compile_program(program, True)\nprint("before", len(plain))\nprint("after", len(fast))\nprint(", ".join(fast))\nrun(fast)`;
const FOLD_OK =
  "def fold(t):\n    if not isinstance(t, list):\n        return t\n    op, lhs, rhs = t\n    lhs = fold(lhs)\n    rhs = fold(rhs)\n    if isinstance(lhs, int) and isinstance(rhs, int):\n        return calc(op, lhs, rhs)\n    return [op, lhs, rhs]";
const FOLD_TOP_DOWN =
  "def fold(t):\n    if not isinstance(t, list):\n        return t\n    op, lhs, rhs = t\n    if isinstance(lhs, int) and isinstance(rhs, int):\n        return calc(op, lhs, rhs)\n    return [op, fold(lhs), fold(rhs)]";
const FOLD_SWAPPED = FOLD_OK.replace("calc(op, lhs, rhs)", "calc(op, rhs, lhs)");
const COMPILE_ROBOT = (useFold: boolean) =>
  `def compile_program(program, optimise):\n    code = []\n    for s in program:\n        if s[0] == "left":\n            code.append("LEFT")\n        elif s[0] == "right":\n            code.append("RIGHT")\n        else:\n            expr = s[-1]\n            if optimise:\n                expr = ${useFold ? "fold(expr)" : "expr"}\n            code += compile_expr(expr)\n            if s[0] == "set":\n                code.append("STORE " + s[1])\n            else:\n                code.append("FWD")\n    return code`;
const BOSS = (fold: string, useFold = true) => `${BOSS_GIVEN}\n\n\n${fold}\n\n\n${COMPILE_ROBOT(useFold)}\n\n\n${BOSS_MAIN}`;

// ---------------------------------------------------------------- maps

const PRACTICE_MAPS = trails(
  exprMap("E5", [["+", 2, ["*", 3, 4]], ["*", ["-", 9, 4], 2]]),
  exprMap("S4", [["-", ["-", 20, 6], 4], ["//", ["*", 7, ["-", 8, 5]], 2]]),
  exprMap("W6", [["-", ["//", 100, ["+", 2, 3]], 7], ["-", 6, ["*", 2, ["-", 3, 1]]], ["+", ["+", ["+", 1, 2], 3], 4]]),
);

const TWIST_MAPS = trails(
  varMap("E", [["a", 2], ["b", ["+", ["*", "a", 3], 1]]], "b"),
  varMap("S", [["x", 12], ["y", ["//", "x", 4]], ["z", ["+", ["-", "x", ["*", "y", 3]], "y"]]], "z"),
  varMap("N", [["n", 3], ["n", ["*", "n", "n"]], ["m", ["-", "n", 5]]], "m"),
);

const DEBUG_MAPS = trails(
  debugMap("E3 S2 E3", [["p", 18], ["q", ["-", "p", 12]], ["r", ["//", "p", "q"]]]),
  debugMap("S2 E4 N2", [["m", 7], ["n", ["-", 30, ["*", "m", 2]]], ["k", ["-", ["//", "n", 4], 1]]]),
  debugMap("E2 N3 E3 S2", [["x", 40], ["y", ["//", "x", 8]], ["z", ["-", ["-", "x", "y"], "y"]]]),
);

const BOSS_MAPS = trails(
  bossMap("E", [
    ["set", "size", ["-", ["*", 2, 3], 4]],
    ["fwd", ["+", "size", 1]],
    ["right"],
    ["fwd", ["*", "size", ["+", 1, 1]]],
    ["left"],
    ["fwd", ["//", 10, ["+", 2, 3]]],
  ]),
  bossMap("S", [
    ["set", "gap", ["//", ["-", 8, 2], 3]],
    ["fwd", ["*", "gap", "gap"]],
    ["left"],
    ["fwd", ["-", ["+", "gap", 3], 2]],
    ["left"],
    ["fwd", ["+", ["+", 1, 1], "gap"]],
  ]),
  bossMap("N", [
    ["set", "w", 4],
    ["set", "h", ["*", "w", ["-", 6, 5]]],
    ["fwd", ["-", "h", 1]],
    ["right"],
    ["fwd", ["+", ["//", "w", 2], ["*", 2, 1]]],
    ["right"],
    ["fwd", ["-", ["//", 12, 4], 1]],
  ]),
);

// ---------------------------------------------------------------- levels

export const ISLAND_147: LevelDef[] = [
  {
    kind: "predict",
    title: "The Stack Cart",
    tag: "Tutorial",
    theme: "mine",
    mission:
      "Welcome to Compiler Quarry! Down here every calculation runs on a stack machine: PUSH puts a number on top of the stack, and ADD or MUL pops the top two numbers and pushes the result. This tiny machine prints each instruction and the stack after it. Read the program and type exactly what it prints.",
    learn:
      "A stack machine needs no named registers: operands wait on a stack, and each operator pops its two inputs and pushes one result. The value of the whole calculation is what is left on top.",
    view: "py2",
    program: TRACE,
    ask: "output",
    ...trail({ moves: "E3 S2 E2" }),
    hints: [
      "The print happens at the end of every loop round, so each line shows the stack AFTER that instruction. Python prints a list like [2, 3].",
      "PUSH 2 gives [2] and PUSH 3 gives [2, 3]. ADD pops 3 and 2 and pushes their sum, so only one number is left.",
      "The five lines are: PUSH 2 [2], PUSH 3 [2, 3], ADD [5], PUSH 4 [5, 4], and MUL with 5 * 4 alone on the stack.",
    ],
    ai: {
      title: "Grace Hopper's first compiler",
      body:
        "In 1952 Grace Hopper wrote the A-0 system, one of the very first compilers: a program that turns instructions people can read into code a machine can run. Many experts then believed computers could only do arithmetic, not write programs. She went on to shape COBOL, which still runs in many banks today.",
      question: "What does a compiler do?",
      options: [
        "It translates code that people write into instructions a machine can run",
        "It finds the fastest computer on the internet",
        "It checks the spelling in your emails",
      ],
      answer: 0,
      why: "A compiler is a translator. Every AI coding tool today still relies on compilers and interpreters like these to turn its suggested code into something a machine can actually run.",
    },
  },
  {
    kind: "code",
    title: "Post-Order Pickaxe",
    tag: "Practice",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["recursion", "list", "string"],
    mission:
      "Grammar Gulch's parser already turned each formula into an expression tree: a whole number, or a list [op, lhs, rhs] where lhs and rhs are the left-hand and right-hand sub-trees (we cannot call them left and right, because those are Nano's turn commands). So 2 + 3 * 4 is [\"+\", 2, [\"*\", 3, 4]]. Write compile_expr(t): it returns a list of stack-machine instructions, like [\"PUSH 2\", \"PUSH 3\", \"PUSH 4\", \"MUL\", \"ADD\"]. The VM run(code) and the tree evaluator evaluate(t) are ready, and the program prints both answers, so you can check that your compiled code means the same as the tree.",
    learn:
      "Code generation for a stack machine is a post-order walk: emit the code for the left subtree, then the right subtree, then the operator. When the operator runs, both of its operands are waiting on top of the stack, in the right order.",
    ...PRACTICE_MAPS,
    palette: ["F", "while"],
    par: PRACTICE(COMPILE_BODY(POSTORDER)).split("\n").filter((l) => l.trim()).length,
    starter: PRACTICE(
      COMPILE_BODY(
        '    # a whole number becomes one PUSH instruction\n    # a list [op, lhs, rhs] becomes: code for left, code for right, then OPS[op]\n    return []',
      ),
    ),
    solution: PRACTICE(COMPILE_BODY(POSTORDER)),
    mustFail: [
      // pre-order: the operator comes first, so it pops from an empty stack
      PRACTICE(COMPILE_BODY('    if isinstance(t, int):\n        return ["PUSH " + str(t)]\n    op, lhs, rhs = t\n    return [OPS[op]] + compile_expr(lhs) + compile_expr(rhs)')),
      // right subtree first: fine for + and *, wrong for - and //
      PRACTICE(COMPILE_BODY('    if isinstance(t, int):\n        return ["PUSH " + str(t)]\n    op, lhs, rhs = t\n    return compile_expr(rhs) + compile_expr(lhs) + [OPS[op]]')),
      // "compiling" by working the answer out now: one PUSH, no code for the machine to run
      PRACTICE(COMPILE_BODY('    return ["PUSH " + str(evaluate(t))]')),
    ],
    hints: [
      "Look at how evaluate(t) is built: a base case for a number, and a recursive case for a list. compile_expr has the same shape, but it returns a list of instructions instead of a number.",
      "A number t becomes [\"PUSH \" + str(t)]. For a list, unpack op, lhs, rhs = t. The operator may only run once BOTH operands are on the stack.",
      "Return compile_expr(lhs) + compile_expr(rhs) + [OPS[op]]: left code, right code, then the operator (adding lists joins them).",
    ],
    ai: {
      title: "FORTRAN had to be fast",
      body:
        "In 1957 John Backus's team at IBM released the first FORTRAN compiler. Programmers did not believe a compiler could produce code as fast as their hand-written machine code, so the team spent years on optimisation. It worked: FORTRAN code ran almost as fast, and programs became much shorter to write.",
      question: "Why did the FORTRAN team work so hard on making the compiled code fast?",
      options: [
        "Programmers would only switch if compiled code was nearly as fast as hand-written code",
        "IBM computers could not run slow programs at all",
        "Fast code uses fewer letters on the screen",
      ],
      answer: 0,
      why: "Trust had to be earned. Today we take compilers for granted, and AI coding tools are earning trust the same way: by showing their output is correct and good, again and again.",
    },
  },
  {
    kind: "code",
    title: "Names in the Rock",
    tag: "Twist",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["dict", "recursion", "string"],
    mission:
      "Now programs have variables! stmts is a list of assignments [name, tree], so 'a = 2; b = a * 3 + 1' is [[\"a\", 2], [\"b\", [\"+\", [\"*\", \"a\", 3], 1]]], and a variable in a tree is its name as text. Add two instructions: LOAD x pushes the value of x from the VM's environment dict env, and STORE x pops the top of the stack into env. Teach compile_expr to emit LOAD for a name, write compile_program(stmts), and teach run(code) the two new instructions. The cart then rolls goal tiles, so b = 7 means 7 tiles.",
    learn:
      "A compiler turns a variable into a memory access: reading a name becomes LOAD name, and an assignment compiles its right-hand side first, then STORE name. The VM keeps the values in an environment (here a dict from name to value).",
    ...TWIST_MAPS,
    palette: ["F", "while"],
    par: TWIST(COMPILE_VARS("LOAD"), COMPILE_PROGRAM(RIGHT_STORE), RUN_VARS("env[parts[1]]")).split("\n").filter((l) => l.trim()).length,
    starter: `${OPS}\n\n\ndef compile_expr(t):\n    if isinstance(t, int):\n        return ["PUSH " + str(t)]\n    # a variable name (text) should become a LOAD instruction\n    op, lhs, rhs = t\n    return compile_expr(lhs) + compile_expr(rhs) + [OPS[op]]\n\n\ndef compile_program(stmts):\n    code = []\n    # for each [name, expr]: compute the value, then store it in name\n    return code\n\n\ndef run(code):\n    stack = []\n    env = {}\n    for ins in code:\n        parts = ins.split()\n        op = parts[0]\n        if op == "PUSH":\n            stack.append(int(parts[1]))\n        # LOAD and STORE go here\n        else:\n            b = stack.pop()\n            a = stack.pop()\n${ARITH("            ")}\n    return env\n\n\n${TWIST_MAIN}`,
    solution: TWIST(COMPILE_VARS("LOAD"), COMPILE_PROGRAM(RIGHT_STORE), RUN_VARS("env[parts[1]]")),
    mustFail: [
      // reading "a = 2" left to right: STORE first, before the value has been computed
      TWIST(COMPILE_VARS("LOAD"), COMPILE_PROGRAM('["STORE " + name] + compile_expr(expr)'), RUN_VARS("env[parts[1]]")),
      // LOAD pushes the name itself instead of its value
      TWIST(COMPILE_VARS("LOAD"), COMPILE_PROGRAM(RIGHT_STORE), RUN_VARS("parts[1]")),
      // treating a variable like a constant: PUSH a
      TWIST(COMPILE_VARS("PUSH"), COMPILE_PROGRAM(RIGHT_STORE), RUN_VARS("env[parts[1]]")),
    ],
    hints: [
      "Three small jobs: a name leaf in compile_expr, a loop in compile_program, and two new branches in run. isinstance(t, str) is True for a variable name.",
      "A name compiles to [\"LOAD \" + t]. In run, LOAD pushes env[parts[1]], and STORE does env[parts[1]] = stack.pop(). For an assignment, the value must be on the stack BEFORE you store it.",
      "In compile_program: for name, expr in stmts:  code += compile_expr(expr) + [\"STORE \" + name]",
    ],
    ai: {
      title: "AI writes code, compilers still run it",
      body:
        "AI coding assistants suggest source code in languages like Python or C. They do not replace compilers or interpreters: every suggestion still has to be translated by the same kind of tools you are building here. A compiler checks that code follows the language rules, but it cannot know what the code was meant to do.",
      question: "An AI assistant writes a function that compiles and runs with no errors. What do you know for sure?",
      options: [
        "It follows the language rules, but it may still give wrong answers",
        "It is correct, because the computer accepted it",
        "It is faster than code a person would write",
      ],
      answer: 0,
      why: "Compiling proves the code is well formed, not that it is right. That is why programmers still read, test and check AI-written code, just like you check vm against tree.",
    },
  },
  {
    kind: "code",
    title: "Upside-Down Minus",
    tag: "Debug",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["list", "dict", "algo"],
    mission:
      "The quarry's VM has two bugs. First, q = p - 12 comes out as -6 when p is 18, even though every sum and product is right. Second, when the program ends, old values are still sitting on the stack. Every statement should leave the stack empty, so a correct run prints stack []. Find and fix both bugs in run(code). The compiler and Nano's road-following code are fine.",
    learn:
      "Operand order matters: the right operand was pushed last, so it is the FIRST one you pop. And every statement must leave the stack as it found it: STORE has to pop, or old values pile up.",
    ...DEBUG_MAPS,
    palette: ["F", "L", "R", "while", "ifelse"],
    par: DEBUG(true, true).split("\n").filter((l) => l.trim()).length,
    starter: DEBUG(false, false),
    solution: DEBUG(true, true),
    mustFail: [
      // only the operand order fixed: the stack still fills up with stored values
      DEBUG(true, false),
      // only STORE fixed: SUB and DIV still compute right - left and right // left
      DEBUG(false, true),
    ],
    hints: [
      "Trace p - 12 by hand: PUSH 18 (from LOAD p), PUSH 12, SUB. Which number is on top when SUB starts, and which name does the code give it?",
      "The first pop gives the number pushed LAST, which is the right operand b. Swap the two lines so b is popped first, then a. ADD and MUL hid the bug, because their order does not matter.",
      "Then look at the STORE line: stack[-1] only reads the top. Use env[parts[1]] = stack.pop() so the value leaves the stack.",
    ],
    ai: {
      title: "Can you trust your compiler?",
      body:
        "In his Turing Award lecture \"Reflections on Trusting Trust\" (given in 1983, printed in 1984), Ken Thompson showed that a compiler could be changed to secretly add a back door to the login program, and to copy that trick into every new compiler it builds. The source code everyone reads would look perfectly clean.",
      question: "What is the main lesson of \"Trusting Trust\"?",
      options: [
        "You must also trust the tools that build your code, not only the source code you can read",
        "Compilers never have bugs, so you can stop checking",
        "Only assembly language is safe",
      ],
      answer: 0,
      why: "Every program depends on its compiler. Today projects use reproducible builds and signed toolchains so anyone can check that the machine code really matches the source, whether a person or an AI wrote it.",
    },
  },
  {
    kind: "code",
    title: "Fold the Rock, Drive the Cart",
    tag: "Boss",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["recursion", "algo", "list"],
    mission:
      "Final dig! Nano's cart is driven by a compiled robot program: a list of statements [\"set\", name, expr], [\"fwd\", expr], [\"left\"] and [\"right\"]. FWD pops a number and drives that many tiles. Many expressions contain constant sub-trees like 2 * 3 - 4 that could be worked out once, by the compiler. Write fold(t), which replaces every sub-tree made only of numbers by its value (use calc), and compile_program(program, optimise), which folds each expression first when optimise is True. The program prints the instruction counts before and after folding, the folded code, and then runs it.",
    learn:
      "Constant folding is a compiler optimisation: work bottom-up, fold the children first, and if both sides are now numbers, replace the node by its value. A sub-tree with a variable must stay, because its value is only known when the program runs.",
    ...BOSS_MAPS,
    palette: ["F", "L", "R", "while", "ifelse", "fn"],
    par: BOSS(FOLD_OK).split("\n").filter((l) => l.trim()).length,
    starter: `${BOSS_GIVEN}\n\n\ndef fold(t):\n    # a number or a variable name stays as it is\n    # for [op, lhs, rhs]: fold both sides first; if both are now numbers, return calc(op, lhs, rhs)\n    return t\n\n\ndef compile_program(program, optimise):\n    code = []\n    for s in program:\n        if s[0] == "left":\n            code.append("LEFT")\n        elif s[0] == "right":\n            code.append("RIGHT")\n        # "set" and "fwd": the expression is s[-1]; fold it if optimise is True,\n        # compile it, then add "STORE " + name or "FWD"\n    return code\n\n\n${BOSS_MAIN}`,
    solution: BOSS(FOLD_OK),
    mustFail: [
      // top-down: checks the children before folding them, so (2 * 3) - 4 is never folded
      BOSS(FOLD_TOP_DOWN),
      // calc with the operands swapped: 2 * 3 - 4 becomes 4 - 6
      BOSS(FOLD_SWAPPED),
      // never calls fold: the "optimised" code is as long as before
      BOSS(FOLD_OK, false),
    ],
    hints: [
      "Start with fold. It has the same shape as evaluate from the Practice level: a base case for a leaf, and a recursive case for [op, lhs, rhs]. Then finish compile_program: set and fwd both compile s[-1].",
      "Fold the children FIRST (lhs = fold(lhs), rhs = fold(rhs)), and only then check isinstance(lhs, int) and isinstance(rhs, int). Note that gap + 3 - 2 is (gap + 3) - 2, so it has no constant sub-tree at all.",
      "If both sides are numbers return calc(op, lhs, rhs), else return [op, lhs, rhs]. In compile_program: expr = s[-1], if optimise: expr = fold(expr), code += compile_expr(expr), then append \"STORE \" + s[1] for set or \"FWD\" for fwd.",
    ],
    ai: {
      title: "Machine learning inside the compiler",
      body:
        "Modern compilers make thousands of optimisation choices, such as whether to copy a small function into the place where it is called. Google's MLGO project (2021-2022) trained a machine-learning model to make that choice in the LLVM compiler, which made programs a few percent smaller. The model only chooses between changes that are already known to be safe.",
      question: "Whether a person, a compiler or an AI optimises code, what must stay the same?",
      options: [
        "What the program does: the same results for the same inputs",
        "The number of instructions",
        "The names of the variables",
      ],
      answer: 0,
      why: "An optimisation may change how the work is done, never what it means. Your fold made the code shorter, and Nano still drove the exact same road.",
    },
  },
];
