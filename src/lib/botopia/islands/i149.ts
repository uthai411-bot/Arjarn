// Island 149 "Automaton Alley" (Y2, island 12 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Automata and computability: NFAs, the subset construction, regex to NFA, DFA minimisation, Turing machines and the halting problem
// Strands: MTH, ALG. Theme: maze. Full brief: docs/botopia-islands.json ("149").
//   1. Tutorial (py2, faded-copy): The worked NFA runner keeps a set of current states; finish the accept check and test 8 strings.
//   2. Practice (py2, write-program): Convert a 3-state NFA to a DFA; print the DFA states as sorted tuples and its table.
//   3. Twist (py2, write-program): Build NFAs for a, ab, a|b and a* and combine them for (a|b)*abb; test 10 strings.
//   4. Debug (py2, fix-bug): The partition refinement never splits accepting from non-accepting states. Fix it; print the minimal state count.
//   5. Boss (NEW_KIND:predict, predict-output): Text view: a program that would decide halting is fed to itself. Choose which outcome is impossible on the AI card; Nano's alley gate opens on the right answer.
//
// Notes:
// - Map data is JSON, so NFA and DFA states are short text names ("p", "q", ...) and transition
//   tables are dictionaries of dictionaries. Every expected output below is worked out in TypeScript by
//   a DIFFERENT method from the child's program (JS RegExp for the regex level, table filling for the
//   minimisation level), so the solutions are checked, not copied.
// - Twist: the child writes the four Thompson builders (sym = "a", cat = "ab", alt = "a|b", star = "a*");
//   the starter gives the recursive build( ) that combines them from a regex tree, plus the
//   epsilon-closure matcher. Map 1 is (a|b)*abb as in the brief; maps 2 and 3 use other regexes so a
//   builder that only works for one pattern loses.
// - Boss: a predict level with ask "choose" (the closest buildable form of "choose which outcome is
//   impossible"): the question says two outcomes are impossible and the child picks the true statement;
//   the other two choices are those two impossible outcomes. The py2 reference checks both possible verdicts of halts( ).
import type { LevelDef, PyData } from "../levels.ts";
import { trail, trails, type TrailSpec } from "./trail.ts";

// ---------------------------------------------------------------- helpers

type Nfa = Record<string, Record<string, string[]>>;
type Dfa = Record<string, Record<string, string>>;

/** Python's str( ) of a tuple of texts */
const tup = (xs: string[]) => (xs.length === 0 ? "()" : xs.length === 1 ? `('${xs[0]}',)` : `(${xs.map((x) => `'${x}'`).join(", ")})`);

function nfaAccepts(d: Nfa, start: string, acc: string[], w: string) {
  let cur = new Set([start]);
  for (const c of w) {
    const nxt = new Set<string>();
    for (const s of cur) for (const t of d[s][c] ?? []) nxt.add(t);
    cur = nxt;
  }
  return [...cur].some((s) => acc.includes(s));
}

/** Tutorial map: each word with accept / reject */
function runMap(moves: string, delta: Nfa, start: string, accept: string[], words: string[]): TrailSpec {
  return {
    moves,
    vars: { delta: delta as PyData, start, accept, words },
    out: words.map((w) => `${w} ${nfaAccepts(delta, start, accept, w) ? "accept" : "reject"}`),
  };
}

/** Practice map: the reachable DFA states (breadth first), one table row each, then the count */
function subsetMap(moves: string, delta: Nfa, start: string, accept: string[], alphabet: string[]): TrailSpec {
  const seen: string[][] = [[start]];
  const key = (xs: string[]) => xs.join(",");
  const out: string[] = [];
  for (let i = 0; i < seen.length; i++) {
    const S = seen[i];
    let row = tup(S);
    for (const c of alphabet) {
      const T = [...new Set(S.flatMap((s) => delta[s][c] ?? []))].sort();
      if (!seen.some((x) => key(x) === key(T))) seen.push(T);
      row += ` ${c}=${tup(T)}`;
    }
    if (S.some((s) => accept.includes(s))) row += " accept";
    out.push(row);
  }
  out.push(`DFA states: ${seen.length}`);
  return { moves, vars: { delta: delta as PyData, start, accept, alphabet }, out };
}

/** Twist: a regex as a tree, e.g. ["cat", ["sym", "a"], ["star", ["sym", "b"]]] */
type Rx = ["sym", string] | ["cat", Rx, Rx] | ["alt", Rx, Rx] | ["star", Rx];
const sym = (c: string): Rx => ["sym", c];
const cat = (...xs: Rx[]): Rx => xs.reduce((a, b) => ["cat", a, b]);
const alt = (a: Rx, b: Rx): Rx => ["alt", a, b];
const star = (a: Rx): Rx => ["star", a];
function toJs(t: Rx): string {
  if (t[0] === "sym") return t[1];
  if (t[0] === "cat") return `(?:${toJs(t[1])})(?:${toJs(t[2])})`;
  if (t[0] === "alt") return `(?:${toJs(t[1])}|${toJs(t[2])})`;
  return `(?:${toJs(t[1])})*`;
}
function regexMap(moves: string, regex: Rx, words: string[]): TrailSpec {
  const re = new RegExp(`^${toJs(regex)}$`);
  return { moves, vars: { regex: regex as PyData, words }, out: words.map((w) => `'${w}' ${re.test(w) ? "yes" : "no"}`) };
}

/** Debug map: the minimal DFA's blocks by the table-filling method (pairs of distinguishable states) */
function minMap(moves: string, states: string[], delta: Dfa, accept: string[], alphabet: string[]): TrailSpec {
  const k = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);
  const dist = new Set<string>();
  for (const a of states) for (const b of states) if (accept.includes(a) !== accept.includes(b)) dist.add(k(a, b));
  for (let changed = true; changed; ) {
    changed = false;
    for (const a of states)
      for (const b of states)
        if (a !== b && !dist.has(k(a, b)) && alphabet.some((c) => delta[a][c] !== delta[b][c] && dist.has(k(delta[a][c], delta[b][c])))) {
          dist.add(k(a, b));
          changed = true;
        }
  }
  const groups: string[][] = [];
  for (const s of states) {
    const g = groups.find((g) => !dist.has(k(g[0], s)));
    if (g) g.push(s);
    else groups.push([s]);
  }
  return {
    moves,
    vars: { states, delta: delta as PyData, accept, alphabet },
    out: [...groups.map((g) => g.join(" ")), `minimal states ${groups.length}`],
  };
}

// ---------------------------------------------------------------- programs

const WALK = "while not at_flag():\n    forward()";
const FOLLOW = "while not at_flag():\n    if path_ahead():\n        forward()\n    elif path_left():\n        left()\n    else:\n        right()";

// Tutorial: the worked NFA runner, with the accept check given as a parameter
const RUNNER = (check: string) =>
  `def run(word):\n    current = {start}\n    for ch in word:\n        nxt = set()\n        for s in current:\n            for t in delta[s].get(ch, []):\n                nxt.add(t)\n        current = nxt\n${check}\n\nfor w in words:\n    if run(w):\n        print(w, "accept")\n    else:\n        print(w, "reject")\n${WALK}`;

// Practice: subset construction (the target set made as a tuple by `make`, accepting rows marked by `acc`)
const SUBSET = (make: string, acc: string) =>
  `seen = [(start,)]\ni = 0\nwhile i < len(seen):\n    S = seen[i]\n    i += 1\n    row = str(S)\n    for c in alphabet:\n        T = set()\n        for s in S:\n            for t in delta[s].get(c, []):\n                T.add(t)\n        T = ${make}\n        if T not in seen:\n            seen.append(T)\n        row += " " + c + "=" + str(T)\n    if ${acc}(s in accept for s in S):\n        row += " accept"\n    print(row)\nprint("DFA states:", len(seen))\n${FOLLOW}`;

// Twist: Thompson's construction
const NEW = "n = 0\n\ndef new():\n    global n\n    n += 1\n    return n";
const SYM = "def sym(c):\n    s = new()\n    e = new()\n    edges.append((s, c, e))\n    return (s, e)";
const CAT = 'def cat(f, g):\n    edges.append((f[1], "", g[0]))\n    return (f[0], g[1])';
const ALT = (second: boolean) =>
  'def alt(f, g):\n    s = new()\n    e = new()\n    edges.append((s, "", f[0]))\n' +
  (second ? '    edges.append((s, "", g[0]))\n' : "") +
  '    edges.append((f[1], "", e))\n' +
  (second ? '    edges.append((g[1], "", e))\n' : "") +
  "    return (s, e)";
const STAR = (skip: boolean, loop: boolean) =>
  'def star(f):\n    s = new()\n    e = new()\n    edges.append((s, "", f[0]))\n' +
  (skip ? '    edges.append((s, "", e))\n' : "") +
  (loop ? '    edges.append((f[1], "", f[0]))\n' : "") +
  '    edges.append((f[1], "", e))\n    return (s, e)';
const MATCHER =
  'def build(t):\n    if t[0] == "sym":\n        return sym(t[1])\n    if t[0] == "cat":\n        return cat(build(t[1]), build(t[2]))\n    if t[0] == "alt":\n        return alt(build(t[1]), build(t[2]))\n    return star(build(t[1]))\n\n' +
  'def closure(states):\n    seen = set(states)\n    stack = list(states)\n    while stack:\n        s = stack.pop()\n        for a, c, b in edges:\n            if a == s and c == "" and b not in seen:\n                seen.add(b)\n                stack.append(b)\n    return seen\n\n' +
  'def matches(m, w):\n    cur = closure({m[0]})\n    for ch in w:\n        nxt = set()\n        for a, c, b in edges:\n            if a in cur and c == ch:\n                nxt.add(b)\n        cur = closure(nxt)\n    return m[1] in cur\n\n' +
  `m = build(regex)\nfor w in words:\n    if matches(m, w):\n        print(repr(w), "yes")\n    else:\n        print(repr(w), "no")\n${FOLLOW}`;
const THOMPSON = (sym: string, catF: string, altF: string, starF: string) => `edges = []\n${NEW}\n\n${sym}\n\n${catF}\n\n${altF}\n\n${starF}\n\n${MATCHER}`;

// Debug: Moore's partition refinement
const START_OK = "part = {s: (1 if s in accept else 0) for s in states}";
const START_BUG = "# start with one block; the refinement below will split it\npart = {s: 0 for s in states}";
const GROUPS =
  'groups = {}\nfor s in states:\n    if part[s] not in groups:\n        groups[part[s]] = []\n    groups[part[s]].append(s)\nfor g in groups.values():\n    print(" ".join(g))\nprint("minimal states", len(groups))';
const REFINE = (start: string, key: string) =>
  `${start}\nwhile True:\n    sig = {}\n    new = {}\n    for s in states:\n        key = ${key}\n        if key not in sig:\n            sig[key] = len(sig)\n        new[s] = sig[key]\n    if len(sig) == len(set(part.values())):\n        break\n    part = new\n${GROUPS}\n${FOLLOW}`;
const KEY_OK = "(part[s],) + tuple(part[delta[s][c]] for c in alphabet)";

// Boss
const HALT_TEXT = `// Imagine someone hands you this function. They promise it ALWAYS
// finishes and ALWAYS answers correctly, for any program and input.
FUNCTION halts(program, input)
    RETURN True if program(input) would stop, False if it runs forever
ENDFUNCTION

// Now we write a troublemaker that does the opposite of the forecast.
FUNCTION trouble(p)
    IF halts(p, p) THEN
        WHILE True        // loop forever
        ENDWHILE
    ELSE
        RETURN "stopped"
    ENDIF
ENDFUNCTION

// Feed trouble to itself.
trouble(trouble)`;
const HALT_REF = `def trouble_does(verdict):
    # what trouble(trouble) really does when halts(trouble, trouble) gives verdict
    if verdict:
        return "runs forever"
    return "stops"

honest = []
for verdict in [True, False]:
    promised = "stops" if verdict else "runs forever"
    if trouble_does(verdict) == promised:
        honest.append(verdict)
if len(honest) == 0:
    print("Whatever halts answers, trouble does the opposite, so no correct halts can exist")
elif honest[0]:
    print("halts answers True and trouble(trouble) stops, so halts was right")
else:
    print("halts answers False and trouble(trouble) runs forever, so halts was right")`;

// ---------------------------------------------------------------- maps

// Tutorial: three NFAs with a choice (one letter can lead to two states)
const ENDS_AB: Nfa = { p: { a: ["p", "q"], b: ["p"] }, q: { b: ["r"] }, r: {} };
const HAS_BB: Nfa = { s: { a: ["s"], b: ["s", "t"] }, t: { b: ["u"] }, u: { a: ["u"], b: ["u"] } };
const THIRD_A: Nfa = { w: { a: ["w", "x"], b: ["w"] }, x: { a: ["y"], b: ["y"] }, y: { a: ["z"], b: ["z"] }, z: {} };

// Practice: three 3-state NFAs
const SECOND_A: Nfa = { p: { a: ["p", "q"], b: ["p"] }, q: { a: ["r"], b: ["r"] }, r: {} };
const BITS: Nfa = { x: { "0": ["x"], "1": ["z", "y"] }, y: { "0": ["z"] }, z: { "0": ["x"], "1": ["y", "x"] } };

const AB = alt(sym("a"), sym("b"));

export const ISLAND_149: LevelDef[] = [
  {
    kind: "code",
    title: "Many Doors at Once",
    tag: "Tutorial",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["set", "dict", "algo"],
    mission:
      "Welcome to Automaton Alley! Its gates are run by NFAs: machines where one letter can lead to SEVERAL next states. Instead of guessing, the worked runner below follows every choice at once: it keeps a set of current states and moves the whole set on each letter. delta maps a state and a letter to a list of next states, like delta[\"p\"][\"a\"] == [\"p\", \"q\"]. One line is missing: the accept check at the end. Finish it, and the 8 test words in words get their verdicts.",
    learn:
      "An NFA accepts a word if at least ONE of the paths it could take ends in an accepting state. Simulating it with a set of current states follows all paths together, so no guessing or backtracking is needed.",
    ...trails(
      runMap("E6", ENDS_AB, "p", ["r"], ["ab", "aab", "ba", "abab", "aba", "b", "bab", "abb"]),
      runMap("S5", HAS_BB, "s", ["u"], ["abba", "bab", "bb", "ababa", "abbb", "a", "babb", "baab"]),
      runMap("N7", THIRD_A, "w", ["z"], ["abb", "bab", "aaaa", "baa", "abaa", "bbbb", "aabab", "ab"]),
    ),
    palette: ["F", "while"],
    par: 16,
    starter: RUNNER("    # the accept check: when is the word accepted?\n    return False"),
    solution: RUNNER("    return any(s in accept for s in current)"),
    mustFail: [
      // treating the set like a team vote: every path must accept
      RUNNER("    return all(s in accept for s in current)"),
      // accepting as soon as an accepting state was EVER reached, even in the middle of the word
      "def run(word):\n    current = {start}\n    ever = start in accept\n    for ch in word:\n        nxt = set()\n        for s in current:\n            for t in delta[s].get(ch, []):\n                nxt.add(t)\n        current = nxt\n        if any(s in accept for s in current):\n            ever = True\n    return ever\n\nfor w in words:\n    if run(w):\n        print(w, \"accept\")\n    else:\n        print(w, \"reject\")\n" +
        WALK,
      // a deterministic guess: always take the first choice, so other paths are never tried
      "def run(word):\n    s = start\n    for ch in word:\n        nxt = delta[s].get(ch, [])\n        if len(nxt) == 0:\n            return False\n        s = nxt[0]\n    return s in accept\n\nfor w in words:\n    if run(w):\n        print(w, \"accept\")\n    else:\n        print(w, \"reject\")\n" +
        WALK,
    ],
    hints: [
      "After the loop, current holds every state the NFA could be in after reading the whole word. Which of them matter?",
      "The word is accepted if SOME path ends in an accepting state, not if every path does. accept is a list of accepting states.",
      "return any(s in accept for s in current)",
    ],
    ai: {
      title: "Does guessing make a machine stronger?",
      body:
        "In 1959 Michael Rabin and Dana Scott described nondeterministic finite automata: machines allowed to 'guess' the right path. They proved that guessing adds no power: every NFA has a DFA that accepts exactly the same words. They won the 1976 Turing Award for this work.",
      question: "An NFA can follow many paths at once. Can it recognise a language that no DFA can?",
      options: [
        "Yes, guessing always makes a machine more powerful",
        "No: for every NFA there is a DFA that accepts exactly the same words",
        "Only when the words are very long",
      ],
      answer: 1,
      why: "Keeping the SET of possible states is itself a deterministic step, so a DFA can do it. Some ideas that look more powerful are not; later on this island you meet a limit that is real.",
    },
  },
  {
    kind: "code",
    title: "Every Room Is a Set",
    tag: "Practice",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["set", "tuple", "algo"],
    mission:
      "Turn the alley's NFA into a DFA with the subset construction. Each DFA state is a SET of NFA states, stored as a sorted tuple so that the same set always looks the same, like ('p', 'q'). Start from (start,), and visit the DFA states breadth first in the order you discover them, trying the letters in alphabet in order. For each DFA state print one table row: the state, then letter=target for each letter, then the word accept if it contains an accepting NFA state, like ('p', 'q') a=('p', 'q', 'r') b=('p', 'r'). An empty target () is a real DFA state too (the dead state). Finish with DFA states: and how many you found.",
    learn:
      "The subset construction makes one DFA state for each set of NFA states the NFA can really be in. A DFA state accepts if it contains an accepting NFA state. Writing each set the same way (a sorted tuple) is what stops the same state appearing twice.",
    ...trails(
      subsetMap("E2 S2 E2 N2 E2", ENDS_AB, "p", ["r"], ["a", "b"]),
      subsetMap("S3 E3 S3", BITS, "x", ["y"], ["0", "1"]),
      subsetMap("N2 E4 S4 E2", SECOND_A, "p", ["r"], ["a", "b"]),
    ),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 26,
    starter:
      "seen = [(start,)]\n# visit seen in order, like a queue: seen[0], seen[1], ...\n# for each DFA state S and each letter c, collect every NFA state you can reach,\n# make it a sorted tuple, add it to seen if it is new, and build the row text\nprint(\"DFA states:\", len(seen))\n" +
      FOLLOW,
    solution: SUBSET("tuple(sorted(T))", "any"),
    mustFail: [
      // forgetting to sort: the same set can appear twice, in two different orders
      SUBSET("tuple(T)", "any"),
      // a DFA state accepts only if ALL its NFA states accept
      SUBSET("tuple(sorted(T))", "all"),
    ],
    hints: [
      "Use seen as both the list of DFA states and the queue: an index i walks through it while new states are appended at the end.",
      "For a state S and letter c, gather every t in delta[s].get(c, []) for each s in S into a set T, then T = tuple(sorted(T)). If T is not in seen yet, append it.",
      "Build row = str(S), then for each c add \" \" + c + \"=\" + str(T). If any(s in accept for s in S), add \" accept\". print(row) after the letter loop.",
    ],
    ai: {
      title: "When a correct answer is too big",
      body:
        "An NFA with n states can need up to 2 to the power n DFA states. 'The k-th letter from the end is a' needs k + 1 NFA states but 2 to the power k DFA states. Engines like Google's RE2 therefore build DFA states lazily: only the ones the input text actually reaches, kept in a cache.",
      question: "Why do some regex engines build DFA states only when the input needs them?",
      options: [
        "Because the full DFA could be exponentially large, even though it always exists",
        "Because a full DFA would give wrong answers",
        "Because DFAs cannot be stored in memory at all",
      ],
      answer: 0,
      why: "The DFA always exists, so the problem is solvable, but 'solvable' is not the same as 'affordable'. Computer science separates what is impossible from what is merely too expensive.",
    },
  },
  {
    kind: "code",
    title: "Thompson's Toolkit",
    tag: "Twist",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["recursion", "tuple", "set"],
    py2Limits: { ticks: 300000 },
    mission:
      "The alley's gates now speak regular expressions. Ken Thompson's trick builds an NFA from four tiny parts. Each builder returns a fragment (start, end) of whole-number states and adds edges (from, letter, to) to edges; the letter \"\" is an epsilon move, taken for free. Write sym(c) for one letter like a, cat(f, g) for f then g like ab, alt(f, g) for f or g like a|b, and star(f) for f repeated zero or more times like a*. new( ) gives a fresh state. build( ) combines your parts from a regex tree such as (a|b)*abb, and the matcher tests 10 words.",
    learn:
      "Thompson's construction turns any regular expression into an NFA by gluing small fragments with epsilon moves: one edge for a letter, a link for concatenation, a fork and a join for |, and a loop plus a skip for *. Running the NFA with sets of states then matches in time proportional to the word's length.",
    ...trails(
      regexMap("E3 N3 E3", cat(star(AB), sym("a"), sym("b"), sym("b")), ["abb", "aabb", "babb", "ab", "abba", "", "bbabb", "abab", "aaabb", "b"]),
      regexMap("S2 W3 S3 E5", cat(star(sym("a")), sym("b"), AB), ["ba", "bb", "aaba", "ab", "b", "aab", "abbb", "", "aaabb", "bab"]),
      regexMap("N3 W2 N2 E4", cat(star(alt(cat(sym("a"), sym("b")), sym("c"))), sym("a")), ["a", "aba", "cca", "abca", "", "ab", "aa", "cabcaba", "abab", "acba"]),
    ),
    palette: ["F", "L", "R", "while", "ifelse", "fn"],
    par: 70,
    starter: THOMPSON(
      "def sym(c):\n    # one edge from a new start to a new end, labelled c\n    return (0, 0)",
      "def cat(f, g):\n    # f, then g: link f's end to g's start with an epsilon edge\n    return f",
      "def alt(f, g):\n    # a new start that forks to f and g, and a new end they both join\n    return f",
      "def star(f):\n    # zero or more times: you may skip f, and after f you may go round again\n    return f",
    ),
    solution: THOMPSON(SYM, CAT, ALT(true), STAR(true, true)),
    mustFail: [
      // a star with no skip edge is really a+ (one or more), so (a|b)*abb rejects "abb"
      THOMPSON(SYM, CAT, ALT(true), STAR(false, true)),
      // a star with no loop back is really a? (zero or one)
      THOMPSON(SYM, CAT, ALT(true), STAR(true, false)),
      // an alt that only wires up its first choice: a|b behaves like a
      THOMPSON(SYM, CAT, ALT(false), STAR(true, true)),
    ],
    hints: [
      "Every builder except cat makes two new states with s = new() and e = new() and returns (s, e). sym(c) adds one edge (s, c, e).",
      "cat(f, g) needs no new states: add (f[1], \"\", g[0]) and return (f[0], g[1]). alt(f, g): epsilon edges from s to both starts, and from both ends to e.",
      "star(f): epsilon edges (s, \"\", f[0]) to enter, (s, \"\", e) to skip, (f[1], \"\", f[0]) to go round again, and (f[1], \"\", e) to leave.",
    ],
    ai: {
      title: "The regex that stopped the web",
      body:
        "Ken Thompson published this construction in 1968 and used it in the QED editor and later in grep. Many popular engines instead try one path at a time and backtrack. On 2 July 2019 one backtracking regex used up the CPUs of Cloudflare's servers, and many websites went down for about half an hour.",
      question: "Why can a set-of-states matcher like yours never get stuck the way a backtracking one can?",
      options: [
        "Its work grows only in step with the word's length, because it never retries paths",
        "It skips the hard words",
        "It runs on faster computers",
      ],
      answer: 0,
      why: "Each letter moves a set of at most m states forward once, so a word of length n costs about n times m steps. Backtracking can retry exponentially many paths on a bad input.",
    },
  },
  {
    kind: "code",
    title: "The Partition That Never Splits",
    tag: "Debug",
    theme: "maze",
    python: true,
    py2: true,
    py2Tags: ["dict", "tuple", "algo"],
    mission:
      "This DFA minimiser uses partition refinement: give each state a block number, then keep splitting blocks whose states lead to different blocks, until nothing changes. States in the same final block can be merged. But it always reports minimal states 1, as if every DFA accepted everything or nothing! Find the bug, fix it, and print each final block (its states in order) and the minimal state count. Nano's maze-following code at the bottom is fine.",
    learn:
      "Minimisation starts from the one split we know for sure: accepting versus non-accepting states. Refinement can only split blocks whose states lead to DIFFERENT blocks, so if everything starts in one block, nothing is ever told apart.",
    ...trails(
      minMap("E3 S3 W2 S2", ["A", "B", "C", "D", "E"], {
        A: { a: "B", b: "C" },
        B: { a: "B", b: "D" },
        C: { a: "B", b: "C" },
        D: { a: "B", b: "E" },
        E: { a: "B", b: "C" },
      }, ["E"], ["a", "b"]),
      minMap("S4 E3 N2", ["s0", "s1", "s2", "s3", "s4", "s5"], {
        s0: { "0": "s3", "1": "s1" },
        s1: { "0": "s2", "1": "s0" },
        s2: { "0": "s1", "1": "s2" },
        s3: { "0": "s0", "1": "s4" },
        s4: { "0": "s5", "1": "s3" },
        s5: { "0": "s4", "1": "s5" },
      }, ["s0", "s3"], ["0", "1"]),
      minMap("N3 E2 N2 E3", ["W", "X", "Y", "Z", "V"], {
        W: { a: "X", b: "Y" },
        X: { a: "Z", b: "V" },
        Y: { a: "V", b: "Z" },
        Z: { a: "Z", b: "Z" },
        V: { a: "Z", b: "Z" },
      }, ["Z", "V"], ["a", "b"]),
    ),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 27,
    starter: REFINE(START_BUG, KEY_OK),
    solution: REFINE(START_OK, KEY_OK),
    mustFail: [
      // splitting accepting from non-accepting, but never refining further
      `${START_OK}\n${GROUPS}\n${FOLLOW}`,
      // refining only by where the letters lead, forgetting the state's own block
      REFINE(START_OK, "tuple(part[delta[s][c]] for c in alphabet)"),
    ],
    hints: [
      "Run it: every state lands in one block. Refinement only splits states whose letters lead to different blocks. Can that ever happen if every state starts in the same block?",
      "Look at the very first line that builds part. Which two kinds of state can NEVER be merged, whatever happens next?",
      "Start with accepting states in block 1 and the rest in block 0: part = {s: (1 if s in accept else 0) for s in states}",
    ],
    ai: {
      title: "Same machine, or not?",
      body:
        "Two DFAs accept the same language exactly when their minimal DFAs are the same up to renaming states, so a computer can always check them. For full programs, Rice's theorem (1953) says no algorithm can decide, for every program, any non-trivial fact about what it computes, such as 'does it ever print 7?'. Whether two programs do the same thing is undecidable too.",
      question: "An AI rewrites your function to make it faster. Can a tool always prove the new version behaves the same?",
      options: [
        "Yes, a big enough AI can always check it",
        "Not in general, but tests and proofs about this particular function can give strong evidence",
        "Only if both versions are short",
      ],
      answer: 1,
      why: "Equivalence of whole programs is undecidable, so no checker wins every time. For one specific function, careful tests, types and hand proofs still help a lot. That is why AI-written code still needs review.",
    },
  },
  {
    kind: "predict",
    title: "The Gate That Cannot Exist",
    tag: "Boss",
    theme: "maze",
    mission:
      "The last gate of Automaton Alley guards the deepest idea of all. Someone claims to have halts(program, input): a function that always finishes and always says correctly whether a program stops. Read the pseudocode, where trouble asks halts about itself and then does the opposite. Two of the statements below describe outcomes that are impossible. Pick the one that is true, and Nano's gate opens.",
    learn:
      "The halting problem is undecidable (Turing, 1936): if a perfect halts existed, trouble(trouble) would stop exactly when it runs forever. Both answers lead to a contradiction, so the assumption is false and no such program can exist.",
    view: "text",
    lang: "pseudocode",
    program: HALT_TEXT,
    reference: HALT_REF,
    ask: "choose",
    question: "halts(trouble, trouble) must answer True or False. Two of these outcomes are impossible. Which statement is true?",
    choices: [
      "halts answers True and trouble(trouble) stops, so halts was right",
      "halts answers False and trouble(trouble) runs forever, so halts was right",
      "Whatever halts answers, trouble does the opposite, so no correct halts can exist",
    ],
    ...trail({ moves: "E3 N2 E3" }),
    hints: [
      "Try one case at a time. Suppose halts(trouble, trouble) answers True. Which branch of trouble runs then?",
      "If halts says True, trouble loops forever, so True was wrong. Now suppose it says False: trouble returns \"stopped\", so False was wrong too.",
      "Neither answer can be right, so the promise about halts must be impossible: pick the statement that says no correct halts can exist.",
    ],
    ai: {
      title: "A limit even AI cannot break",
      body:
        "Alan Turing proved in 1936 that no program can decide, for every program and input, whether it halts. The argument works against ANY claimed decider, so it applies to AI systems too. Real tools still find many infinite loops: they just must sometimes answer 'I don't know' or be wrong.",
      question: "Could a future AI, far smarter than today's, solve the halting problem for every program?",
      options: [
        "Yes, with enough data and training",
        "No: the trouble argument works against any program that claims to decide halting, an AI included",
        "Only if it runs on a quantum computer",
      ],
      answer: 1,
      why: "An AI is a program, so trouble can be built around it. Quantum computers are faster for some tasks but compute the same kinds of functions, so they cannot decide halting either.",
    },
  },
];
