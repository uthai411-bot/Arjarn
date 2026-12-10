// Island 146 "Grammar Gulch" (Y2, island 9 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Grammars and parsing: tokenising, BNF, recursive-descent parsing and expression trees
// Strands: PRG, MTH, ALG. Theme: mine. Full brief: docs/botopia-islands.json ("146").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 146.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: tokenize('12+3*(4-1)'). Predict the token list.
//   2. Practice (py2, write-program): Given expr := term (('+'|'-') term)*, write parse_expr and parse_term for + - * / (integer) and print the tree as nested tuples.
//   3. Twist (py2, write-program): Evaluate parsed trees; print results for 5 expressions (depth limit raised to 100).
//   4. Debug (py2, fix-bug): The parser treats 8-3-2 as 8-(3-2) and multiplies before parentheses. Fix both.
//   5. Boss (py2, mini-project): Parse 'repeat 3 { forward; if rock { mine } }' style programs into trees and run them on Nano on 2 maps.
//
// Notes:
// - Every printed tree and value below is worked out by the small TypeScript parser in this file (the
//   same grammar as the Python the child writes), so the expected output always matches the maps.
// - "/" in the expression language is whole-number division, so the Python uses // (no "uni" mode).
// - Twist: one expression per map is nested 24 brackets deep. Each bracket costs three calls
//   (parse_expr -> parse_term -> parse_factor), about 75 in all, which is past the default call depth
//   of 60, so the level raises it to 100 (py2Limits.depth), as the brief asks.
// - Debug: "multiplies before parentheses" is built as a tokenizer that throws the brackets away like
//   spaces, so 2*(3+4) is read as 2*3+4. The other bug is a right-recursive parse_expr (8-(3-2)).
import type { LevelDef } from "../levels.ts";
import { trail, trails, type TrailSpec } from "./trail.ts";

// ---------------------------------------------------------------- helpers (TypeScript twin of the Python)

type Tree = number | [string, Tree, Tree];

/** expr := term (('+'|'-') term)* ; term := factor (('*'|'/') factor)* ; factor := NUMBER | '(' expr ')' */
function parseArith(src: string): Tree {
  const t = src.match(/\d+|[^\s\d]/g) ?? [];
  let i = 0;
  const factor = (): Tree => {
    const tok = t[i++];
    if (tok === "(") {
      const n = expr();
      i++;
      return n;
    }
    return Number(tok);
  };
  const term = (): Tree => {
    let n = factor();
    while (t[i] === "*" || t[i] === "/") {
      const op = t[i++];
      n = [op, n, factor()];
    }
    return n;
  };
  const expr = (): Tree => {
    let n = term();
    while (t[i] === "+" || t[i] === "-") {
      const op = t[i++];
      n = [op, n, term()];
    }
    return n;
  };
  const tree = expr();
  if (i !== t.length) throw new Error(`parseArith: leftover tokens in ${src}`);
  return tree;
}

/** the tree as Python prints nested tuples */
const pyTree = (n: Tree): string => (typeof n === "number" ? String(n) : `('${n[0]}', ${pyTree(n[1])}, ${pyTree(n[2])})`);

function evalTree(n: Tree): number {
  if (typeof n === "number") return n;
  const a = evalTree(n[1]);
  const b = evalTree(n[2]);
  if (n[0] === "+") return a + b;
  if (n[0] === "-") return a - b;
  if (n[0] === "*") return a * b;
  if (b === 0) throw new Error("division by zero in a map expression");
  return Math.floor(a / b); // Python's //
}

/** a bracket nest like ((((1+1)+1)+1)...) that is `depth` brackets deep */
const deep = (depth: number, start: number, tail: string) => "(".repeat(depth) + start + `${tail})`.repeat(depth);

/** Practice map: print each tree */
const treeMap = (moves: string, exprs: string[]): TrailSpec => ({ moves, vars: { exprs }, out: exprs.map((e) => pyTree(parseArith(e))) });

/** Twist and Debug maps: print "expr = value" */
const valueMap = (moves: string, exprs: string[]): TrailSpec => ({ moves, vars: { exprs }, out: exprs.map((e) => `${e} = ${evalTree(parseArith(e))}`) });

// Boss: the robot language
type Stmt = string | [string, number | string, Stmt[]];

/** block := stmt (';' stmt)* ; stmt := word | 'repeat' N '{' block '}' | 'if' COND '{' block '}' */
function parseRobot(src: string): Stmt[] {
  const t = src.replace(/([{};])/g, " $1 ").split(/\s+/).filter(Boolean);
  let i = 0;
  const stmt = (): Stmt => {
    const word = t[i++];
    if (word === "repeat" || word === "if") {
      const arg = word === "repeat" ? Number(t[i++]) : t[i++];
      i++; // {
      const body = block();
      i++; // }
      return [word, arg, body];
    }
    return word;
  };
  const block = (): Stmt[] => {
    const b = [stmt()];
    while (t[i] === ";") {
      i++;
      b.push(stmt());
    }
    return b;
  };
  const tree = block();
  if (i !== t.length) throw new Error(`parseRobot: leftover tokens in ${src}`);
  return tree;
}

const pyStmt = (s: Stmt): string =>
  typeof s === "string" ? `'${s}'` : `('${s[0]}', ${typeof s[1] === "number" ? s[1] : `'${s[1]}'`}, ${pyBlock(s[2])})`;
const pyBlock = (b: Stmt[]): string => `[${b.map(pyStmt).join(", ")}]`;

/** Boss map: the road, its rocks, the program text and the tree it must print */
const robotMap = (moves: string, rocks: number[], code: string): TrailSpec => ({
  moves,
  marks: Object.fromEntries(rocks.map((r) => [r, "R"])),
  vars: { code },
  out: [pyBlock(parseRobot(code))],
});

// ---------------------------------------------------------------- programs

const WALK = "while not at_flag():\n    forward()";
const FOLLOW = "while not at_flag():\n    if path_ahead():\n        forward()\n    elif path_left():\n        left()\n    else:\n        right()";

/** the tokenizer; `skip` is the set of characters it throws away */
const TOKENIZE = (skip: string) =>
  `def tokenize(text):\n    tokens = []\n    num = ""\n    for ch in text:\n        if ch.isdigit():\n            num += ch\n        else:\n            if num != "":\n                tokens.append(num)\n                num = ""\n            if ${skip}:\n                tokens.append(ch)\n    if num != "":\n        tokens.append(num)\n    return tokens`;
const TOK = TOKENIZE('ch != " "');

const FACTOR =
  'def parse_factor(toks):\n    tok = toks.pop(0)\n    if tok == "(":\n        node = parse_expr(toks)\n        toks.pop(0)\n        return node\n    return int(tok)';
const TERM =
  'def parse_term(toks):\n    node = parse_factor(toks)\n    while toks and toks[0] in ("*", "/"):\n        op = toks.pop(0)\n        node = (op, node, parse_factor(toks))\n    return node';
const EXPR =
  'def parse_expr(toks):\n    node = parse_term(toks)\n    while toks and toks[0] in ("+", "-"):\n        op = toks.pop(0)\n        node = (op, node, parse_term(toks))\n    return node';
// right recursion: 8-3-2 becomes 8-(3-2)
const EXPR_RIGHT =
  'def parse_expr(toks):\n    node = parse_term(toks)\n    if toks and toks[0] in ("+", "-"):\n        op = toks.pop(0)\n        return (op, node, parse_expr(toks))\n    return node';
const TERM_RIGHT =
  'def parse_term(toks):\n    node = parse_factor(toks)\n    if toks and toks[0] in ("*", "/"):\n        op = toks.pop(0)\n        return (op, node, parse_term(toks))\n    return node';
// no precedence: one loop for all four operators, left to right like a pocket calculator
const FLAT =
  'def parse_term(toks):\n    return parse_factor(toks)\n\ndef parse_expr(toks):\n    node = parse_factor(toks)\n    while toks and toks[0] in ("+", "-", "*", "/"):\n        op = toks.pop(0)\n        node = (op, node, parse_factor(toks))\n    return node';

// Tutorial
const TUTORIAL = `${TOK}\n\ntokens = tokenize("12+3*(4-1)")\nprint(tokens)\nprint(len(tokens), "tokens")`;

// Practice
const PRINT_TREES = `for e in exprs:\n    print(parse_expr(tokenize(e)))\n${WALK}`;
const PRACTICE = (parsers: string) => `${TOK}\n\n${FACTOR}\n\n${parsers}\n\n${PRINT_TREES}`;

// Twist
const EVAL = (unpack: string) =>
  `def evaluate(tree):\n    if isinstance(tree, int):\n        return tree\n    ${unpack} = tree\n    a = evaluate(lhs)\n    b = evaluate(rhs)\n    if op == "+":\n        return a + b\n    if op == "-":\n        return a - b\n    if op == "*":\n        return a * b\n    return a // b`;
// forgetting to recurse: works for 2+3, crashes as soon as a child is itself a tree
const EVAL_SHALLOW =
  'def evaluate(tree):\n    if isinstance(tree, int):\n        return tree\n    op, a, b = tree\n    if op == "+":\n        return a + b\n    if op == "-":\n        return a - b\n    if op == "*":\n        return a * b\n    return a // b';
const PRINT_VALUES = `for e in exprs:\n    print(e, "=", evaluate(parse_expr(tokenize(e))))`;
const TWIST = (evaluate: string) => `${TOK}\n\n${FACTOR}\n\n${TERM}\n\n${EXPR}\n\n${evaluate}\n\n${PRINT_VALUES}\n${FOLLOW}`;

// Debug
const DEBUG = (tokSkip: string, expr: string) =>
  `${TOKENIZE(tokSkip)}\n\n${FACTOR}\n\n${TERM}\n\n${expr}\n\n${EVAL("op, lhs, rhs")}\n\n${PRINT_VALUES}\n${FOLLOW}`;
const BRACKETS_LOST = 'ch not in " ()"';
const BRACKETS_KEPT = 'ch != " "';

// Boss
const ROBOT_TOKENIZE = (pad: boolean) =>
  pad ? 'def tokenize(src):\n    for sym in "{};":\n        src = src.replace(sym, " " + sym + " ")\n    return src.split()' : "def tokenize(src):\n    return src.split()";
const ROBOT_PARSE =
  'def parse_block(toks):\n    block = [parse_stmt(toks)]\n    while toks and toks[0] == ";":\n        toks.pop(0)\n        block.append(parse_stmt(toks))\n    return block\n\ndef parse_stmt(toks):\n    word = toks.pop(0)\n    if word == "repeat" or word == "if":\n        arg = toks.pop(0)\n        if word == "repeat":\n            arg = int(arg)\n        toks.pop(0)\n        body = parse_block(toks)\n        toks.pop(0)\n        return (word, arg, body)\n    return word';
const CHECK = 'def check(cond):\n    if cond == "rock":\n        return rock_ahead()\n    return path_ahead()';
const ROBOT_RUN = (repeat: string, test: string) =>
  `def run(block):\n    for node in block:\n        if node == "forward":\n            forward()\n        elif node == "left":\n            left()\n        elif node == "right":\n            right()\n        elif node == "mine":\n            mine()\n        else:\n            kind, arg, body = node\n            if kind == "repeat":\n                for i in range(${repeat}):\n                    run(body)\n            elif ${test}:\n                run(body)`;
const BOSS = (pad: boolean, repeat: string, test: string) =>
  `${ROBOT_TOKENIZE(pad)}\n\n${ROBOT_PARSE}\n\n${CHECK}\n\n${ROBOT_RUN(repeat, test)}\n\ntree = parse_block(tokenize(code))\nprint(tree)\nrun(tree)`;

// ---------------------------------------------------------------- levels

export const ISLAND_146: LevelDef[] = [
  {
    kind: "predict",
    title: "Chop the Ore into Tokens",
    tag: "Tutorial",
    theme: "mine",
    mission:
      "Welcome to Grammar Gulch! Before a computer can understand 12+3*(4-1), it chops the text into tokens: the smallest pieces that mean something, like numbers, operators and brackets. Read this tokenizer and type exactly what it prints.",
    learn:
      "A tokenizer (lexer) is the first step of reading code: it turns a string of characters into a list of tokens. Digits next to each other join into ONE number token, and every operator or bracket is a token of its own.",
    view: "py2",
    program: TUTORIAL,
    ask: "output",
    ...trail({ moves: "E3 N2 E2" }),
    hints: [
      "Walk through the text one character at a time. A digit is added to num; anything else first saves num (if it has digits) and then becomes its own token.",
      "So 1 then 2 build num = \"12\", which is saved as one token when the + arrives. The last token, the ), is followed by nothing, so the final if has no number to save.",
      "There are 9 tokens. Python prints a list of texts with single quotes: ['12', '+', '3', ... ] and then the line 9 tokens.",
    ],
    ai: {
      title: "Chatbots read tokens, not letters",
      body:
        "A large language model never sees the letters you type. Its tokenizer first splits the text into tokens: common words are often one token, and rare words are split into pieces. In English a token is roughly three quarters of a word on average.",
      question: "Why can a chatbot get the number of r's in \"strawberry\" wrong?",
      options: [
        "It sees a few tokens like \"straw\" and \"berry\", not the single letters",
        "It cannot read English",
        "The word is too long to store",
      ],
      answer: 0,
      why: "The model works with token pieces, so letter-level questions are harder for it than they look. Tokenizing decides what the model can easily see.",
    },
  },
  {
    kind: "code",
    title: "Grammar Rails",
    tag: "Practice",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["recursion", "tuple", "string"],
    mission:
      "The gulch's mine carts run on a grammar. In BNF:  expr := term (('+' | '-') term)*   term := factor (('*' | '/') factor)*   factor := NUMBER | '(' expr ')'. tokenize and parse_factor are ready. Write parse_term and parse_expr so each rule becomes one function, and each operator builds a tuple (op, lhs, rhs), where lhs and rhs are the left-hand and right-hand sides. Then the loop prints the tree of every expression in exprs, like ('+', 1, ('*', 2, 3)) for 1+2*3.",
    learn:
      "Recursive descent turns each grammar rule into a function. A rule that is lower in the grammar (term) binds tighter, so * and / end up deeper in the tree. A loop that keeps building (op, node, next) makes the operators group from the left.",
    ...trails(
      treeMap("E6", ["1+2*3", "8-3-2", "(1+2)*3"]),
      treeMap("S5", ["9-2*4", "9-4+1", "2*(3+4)*5"]),
      treeMap("E4", ["100/10/2", "6+8/2-3", "((5))"]),
    ),
    palette: ["F", "while", "fn"],
    par: 38,
    starter: `${TOK}\n\n${FACTOR}\n\ndef parse_term(toks):\n    # term := factor (('*' | '/') factor)*\n    return parse_factor(toks)\n\ndef parse_expr(toks):\n    # expr := term (('+' | '-') term)*\n    return parse_term(toks)\n\n${PRINT_TREES}`,
    solution: PRACTICE(`${TERM}\n\n${EXPR}`),
    mustFail: [
      // no precedence: all four operators in one left-to-right loop, so 1+2*3 means (1+2)*3
      PRACTICE(FLAT),
      // right recursion: precedence is right, but 8-3-2 becomes 8-(3-2)
      PRACTICE(`${TERM_RIGHT}\n\n${EXPR_RIGHT}`),
    ],
    hints: [
      "Copy the shape of the rule. parse_term starts with node = parse_factor(toks). Then, WHILE the next token is * or /, it keeps going.",
      "Inside the loop: op = toks.pop(0), then node = (op, node, parse_factor(toks)). The old node becomes the LEFT child, so 100/10/2 groups as (100/10)/2. Check toks is not empty before you look at toks[0].",
      "parse_expr is the same with parse_term instead of parse_factor and (\"+\", \"-\") instead of (\"*\", \"/\"). Both functions end with return node.",
    ],
    ai: {
      title: "BNF: a grammar for programs",
      body:
        "In 1959 John Backus (who also led the FORTRAN team at IBM) wrote down the rules of a language as a formal grammar. Peter Naur used it to define ALGOL 60, and it became Backus-Naur Form. Grammars like this still define Python, Java and most languages today.",
      question: "Why do languages need a formal grammar, not just examples?",
      options: [
        "So that every compiler and every programmer agrees exactly which programs are valid and how they group",
        "To make programs run faster",
        "Because computers cannot read examples",
      ],
      answer: 0,
      why: "A precise grammar removes guesswork: two different compilers given the same code build the same tree, so the code means the same thing everywhere.",
    },
  },
  {
    kind: "code",
    title: "Deep Shaft Calculator",
    tag: "Twist",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["recursion", "tuple", "logic"],
    py2Limits: { depth: 100 },
    mission:
      "Now the trees must give numbers. The full parser is ready; write evaluate(tree). A number is already its own value. A tuple (op, lhs, rhs) needs both children evaluated first, then the operator applied. (Name the children lhs and rhs: left and right are Nano's turn commands.) In this language / is whole-number division, so use //. The loop prints all 5 results, like 2+3*4 = 14. One expression on each map goes about 24 brackets deep, so Grammar Gulch raises the call-depth limit to 100 for this level.",
    learn:
      "Evaluating an expression tree is a post-order walk: work out the children first, then combine them at the parent. The recursion follows the tree's shape, and deep nesting means deep recursion, which uses one stack frame per call.",
    ...trails(
      valueMap("E3 S2 E3", ["2+3*4", "(2+3)*4", "20-6-4", "100/5/2", deep(24, 1, "+1")]),
      valueMap("S3 E4 N2", ["7-2*3", "8/(1+3)", "2*3*4-5", "50-(10-3)*2", deep(24, 2, "*2-1")]),
      valueMap("E2 N3 E3 S2", ["9-8-7", "(4+4)/(1+1)", "30/4", "1+2*3-4/2", deep(23, 5, "-1")]),
    ),
    palette: ["F", "L", "R", "while", "ifelse", "fn"],
    par: 56,
    starter: TWIST("def evaluate(tree):\n    # a number is its own value; a tuple is (op, lhs, rhs)\n    return 0"),
    solution: TWIST(EVAL("op, lhs, rhs")),
    mustFail: [
      // no recursion: the children are used as if they were already numbers
      TWIST(EVAL_SHALLOW),
      // reading the tuple in the wrong order: 20-6-4 becomes 4-6-20 style answers
      TWIST(EVAL("op, rhs, lhs")),
    ],
    hints: [
      "Two cases. If isinstance(tree, int), the answer is the tree itself. Otherwise unpack it: op, lhs, rhs = tree (left-hand and right-hand side; left and right are Nano's turn commands).",
      "Call evaluate on lhs and on rhs first (this is the recursion), and keep the answers as a and b.",
      "Then return a + b, a - b, a * b or a // b, depending on op.",
    ],
    ai: {
      title: "Compilers think in trees",
      body:
        "Python, Java and C compilers all turn your code into an abstract syntax tree (AST) before doing anything else. Python even lets you see it: import ast and ast.dump(ast.parse(\"1+2*3\")) shows a BinOp tree with the multiplication inside the addition.",
      question: "Why do compilers work on a tree instead of the original text?",
      options: [
        "The tree already shows which parts belong together, so the meaning is clear",
        "Trees use less electricity",
        "Text cannot be stored in memory",
      ],
      answer: 0,
      why: "Once code is a tree, precedence and brackets are settled. Checking, optimising and running the program become walks over the tree, just like your evaluate.",
    },
  },
  {
    kind: "code",
    title: "The Crooked Parser",
    tag: "Debug",
    theme: "mine",
    night: true,
    python: true,
    py2: true,
    py2Tags: ["recursion", "string", "algo"],
    mission:
      "The night-shift calculator gives wrong answers! It says 8-3-2 = 7, as if it read 8-(3-2). And it says 2*(3+4) = 10, as if the brackets were not there. There are two bugs, in two different functions. Find and fix both, so every line like 8-3-2 = 3 comes out right. evaluate and Nano's walk are fine.",
    learn:
      "Subtraction and division are left-associative: a-b-c means (a-b)-c, so the parser must LOOP and keep the old node on the left, not recurse to the right. And brackets carry meaning: a tokenizer that drops them changes what the expression says.",
    ...trails(
      valueMap("E5", ["8-3-2", "2*(3+4)", "10-(2+3)"]),
      valueMap("S4 E2", ["20-5-5-5", "(1+1)*(2+2)", "3*(6-2)-1"]),
      valueMap("N3 E3", ["100-50+10", "(9-3)*(2+1)", "9-(4-1)"]),
    ),
    palette: ["F", "L", "R", "while", "ifelse", "fn"],
    par: 56,
    starter: DEBUG(BRACKETS_LOST, EXPR_RIGHT),
    solution: DEBUG(BRACKETS_KEPT, EXPR),
    mustFail: [
      // brackets fixed, but 8-3-2 still groups to the right
      DEBUG(BRACKETS_KEPT, EXPR_RIGHT),
      // grouping fixed, but the tokenizer still throws the brackets away
      DEBUG(BRACKETS_LOST, EXPR),
    ],
    hints: [
      "Debug one bug at a time. Add print(tokenize(\"2*(3+4)\")) at the bottom: are the brackets in the token list? For 8-3-2, compare parse_expr with parse_term, which groups 100/10/2 the right way.",
      "Bug 1 is the if line in tokenize that decides which characters to keep: brackets are thrown away like spaces. Bug 2 is in parse_expr: it calls itself for the rest of the chain, so the rest lands on the RIGHT.",
      "Fix tokenize so only spaces are skipped: if ch != \" \":. Fix parse_expr with a while loop like parse_term: node = (op, node, parse_term(toks)), then return node after the loop.",
    ],
    ai: {
      title: "Which way does it group?",
      body:
        "Every language has to decide how a chain of the same operator groups. In Python, 8-3-2 groups to the left and gives 3. But the power operator groups to the RIGHT, because that matches maths: 2 ** 3 ** 2 means 2 ** (3 ** 2).",
      question: "What does Python print for 2 ** 3 ** 2?",
      options: ["64", "512", "36"],
      answer: 1,
      why: "** is right-associative, so it is 2 ** 9 = 512. Grouping from the left would give (2 ** 3) ** 2 = 64. The grammar decides, and the parser must follow it.",
    },
  },
  {
    kind: "code",
    title: "Nano's Own Language",
    tag: "Boss",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["recursion", "tuple", "list"],
    mission:
      "Build a language for Nano! On each map, code is a program like repeat 3 { forward; if rock { mine } }. Grammar:  block := stmt (';' stmt)*   stmt := 'forward' | 'left' | 'right' | 'mine' | 'repeat' NUMBER '{' block '}' | 'if' ('rock' | 'path') '{' block '}'. Write tokenize (the symbols { } ; are tokens even with no spaces around them), parse_block and parse_stmt (a block is a list; repeat is (\"repeat\", n, block); if is (\"if\", cond, block); a command is its word), and run(tree), which moves Nano. The program prints the tree and then runs it.",
    learn:
      "This is how an interpreter works: tokenize, parse by the grammar into a tree, then walk the tree to run it. Each rule is one function, a block inside a block is just recursion, and run(body) calls itself for loops and ifs.",
    ...trails(
      robotMap("E5 S2", [2, 4], "repeat 5 { if rock { mine }; forward }; right; repeat 4 { if path { forward } }"),
      robotMap("E3 S2 E3 S2", [2, 7], "repeat 2 { repeat 3 { if rock { mine }; forward }; right; repeat 2 { forward }; left }"),
    ),
    palette: ["F", "L", "R", "M", "while", "ifelse", "fn"],
    par: 45,
    starter:
      "def tokenize(src):\n    # put spaces around { } and ; then split into words\n    return src.split()\n\ndef parse_block(toks):\n    # block := stmt (';' stmt)*   ->  a list of statements\n    return []\n\ndef parse_stmt(toks):\n    # a word like \"forward\", or (\"repeat\", n, block), or (\"if\", cond, block)\n    return toks.pop(0)\n\ndef run(block):\n    # walk the tree: move Nano for each command, loop for repeat, check the sensor for if\n    pass\n\ntree = parse_block(tokenize(code))\nprint(tree)\nrun(tree)",
    solution: BOSS(true, "arg", "check(arg)"),
    mustFail: [
      // splitting on spaces only: "forward;" and "}" glued to words are not separate tokens
      BOSS(false, "arg", "check(arg)"),
      // repeat runs its body once, as if it were a plain block
      BOSS(true, "1", "check(arg)"),
      // if runs its body without checking the sensor: Nano walks past the end of the tunnel
      BOSS(true, "arg", "True"),
    ],
    hints: [
      "Build it in steps and print as you go: first print(tokenize(code)) and check that every { } and ; is a token of its own, then print the tree, then run it. parse_block reads one statement, then keeps going WHILE the next token is ;.",
      "tokenize: replace each of { } ; with the same symbol with spaces around it, then split(). parse_stmt: pop a word. For repeat or if, pop the argument (int() it for repeat), pop the {, parse_block for the body, pop the }, and return (word, arg, body). Any other word is returned as it is.",
      "run(block): for each node, call forward(), left(), right() or mine() for a word. Otherwise kind, arg, body = node: for repeat, run(body) arg times; for if, run(body) only when rock_ahead() (cond rock) or path_ahead() (cond path) is True.",
    ],
    ai: {
      title: "Will we just talk to computers in English?",
      body:
        "AI assistants can now turn English requests into code. But English is ambiguous: \"move twice and mine\" could mean mine once or twice. A grammar has exactly one meaning, which is why the AI's answer is still written in a programming language that a parser can read.",
      question: "If an AI can write code from English, should people still learn to read real code?",
      options: [
        "Yes, because someone has to check what the AI wrote does what was meant",
        "No, English is enough for everything",
        "Only experts need to, and everyone else can trust the AI",
      ],
      answer: -1,
      whyEach: [
        "Reading code lets you spot when the AI understood your ambiguous English in a different way than you meant.",
        "English is great for ideas, but its ambiguity means the exact meaning still has to be pinned down somewhere.",
        "Experts are important, but if nobody else can check, mistakes and unfair rules can hide inside the code.",
      ],
      why: "AI makes writing code faster, but code is still the precise version of an idea. Understanding grammars and parsers is how you know what a program really says.",
    },
  },
];
