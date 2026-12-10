// Island 175 "Refactor Reach" (Y4, island 11 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Professional code quality: refactoring safely with golden tests, design patterns, a mini version-control system, CI and semantic versioning
// Strands: DES, DBG, PRG, IMP. Theme: city. Full brief: docs/botopia-islands.json ("175").
//   1. Tutorial (py2, refactor-to-par): Refactor a 60-line report function below a line budget (parRequired); the golden output must match exactly.
//   2. Practice (py2, write-program): Replace a long if-chain of robot behaviours with strategy objects and add an observer that logs moves.
//   3. Twist (py2, write-program): Store commits as dicts keyed by toy hash with parent links; implement commit, log and checkout; print the log.
//   4. Debug (py2, fix-bug): test_ok(commit) is an expensive oracle; find the first bad commit among 120 by halving (linear scan is a mustFail), then fix the line it changed.
//   5. Boss (NEW_KIND:project, mini-project): Project kind: prepare Nano's Town release: CI suite green, changelog lines, and the correct semantic version for 3 listed changes.
//
// Notes and adaptations:
//   - Tutorial: each map's `out` is the golden file. The 60-line starter prints it correctly but is longer than
//     the line budget, so parRequired is what stops it. Map 2's data arrives in a different key order and map 3
//     has a tie for the top district, so a refactor that loops over the dictionary, sorts the names or breaks
//     ties the other way changes the output and the golden test catches it.
//   - Practice: the engine checks behaviour (moves and printed log), not which classes exist, so the strategy
//     objects are taught by the starter, mission and hints. An if-chain that also logs would pass too; the
//     mustFail programs are the realistic pattern mistakes (a notify in the wrong place, a copy-pasted strategy).
//   - Debug: the "line it changed" is in the map data: changes[c] = [setting, old, new]. The program prints the
//     first bad commit and its change, then reverts it by driving with the OLD value. The starter has two bugs:
//     the bisect skips the bad mid (hi = mid - 1) and the revert drives with the new value.
//   - Boss (project kind): built as a multi-part py2 boss. The CI suite is map data (version, kind, wanted
//     result) run against the child's bump( ); Nano moves one block per green test, so a red CI stops short.
import type { LevelDef, PyData } from "../levels.ts";
import { grid, trail, trails, type TrailSpec } from "./trail.ts";

// ---------------------------------------------------------------- 1. Tutorial: the golden report

const DISTRICTS = ["North", "East", "South", "West"];

const OLD_REPORT = (() => {
  const L: string[] = ["def report(data):"];
  for (const d of DISTRICTS) {
    const v = d.toLowerCase();
    const s = d[0].toLowerCase();
    L.push(
      `    ${v} = data["${d}"]`,
      `    total_${s} = 0`,
      `    best_${s} = 0`,
      `    for x in ${v}:`,
      `        total_${s} = total_${s} + x`,
      `        if x > best_${s}:`,
      `            best_${s} = x`,
      `    avg_${s} = total_${s} // len(${v})`,
      `    print("${d}", total_${s}, best_${s}, avg_${s})`,
      `    if total_${s} >= target:`,
      `        forward()`,
    );
  }
  L.push("    grand = total_n + total_e + total_s + total_w", '    print("Total", grand)', '    top = "North"', "    top_total = total_n");
  for (const d of DISTRICTS.slice(1)) {
    const s = d[0].toLowerCase();
    L.push(`    if total_${s} > top_total:`, `        top = "${d}"`, `        top_total = total_${s}`);
  }
  L.push('    print("Top", top)', "", "", "report(sales)");
  return L.join("\n");
})();

const NEW_REPORT = (loop: string, better = ">") =>
  `def report(data):\n    grand = 0\n    top = ""\n    top_total = -1\n    for name in ${loop}:\n        xs = data[name]\n        total = sum(xs)\n        grand += total\n        print(name, total, max(xs), total // len(xs))\n        if total >= target:\n            forward()\n        if total ${better} top_total:\n            top = name\n            top_total = total\n    print("Total", grand)\n    print("Top", top)\n\nreport(sales)`;

/** a map's sales (keys in the order the data arrives) and target; the golden lines always use DISTRICTS order */
const golden = (sales: Record<string, number[]>, target: number): TrailSpec => {
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
  let grand = 0,
    top = "",
    topTotal = -1,
    hit = 0;
  const out: string[] = [];
  for (const d of DISTRICTS) {
    const xs = sales[d];
    const t = sum(xs);
    grand += t;
    out.push(`${d} ${t} ${Math.max(...xs)} ${Math.floor(t / xs.length)}`);
    if (t >= target) hit++;
    if (t > topTotal) {
      top = d;
      topTotal = t;
    }
  }
  out.push(`Total ${grand}`, `Top ${top}`);
  return { moves: `E${hit}`, vars: { sales, target }, out };
};

// ---------------------------------------------------------------- 2. Practice: strategies and an observer

const BOT_SUBJECT =
  "class Bot:\n    def __init__(self):\n        self.observers = []\n\n    def attach(self, obs):\n        self.observers.append(obs)\n\n    def notify(self, move):\n        for obs in self.observers:\n            obs.update(move)";
const LOGGER = "class Logger:\n    def __init__(self):\n        self.moves = \"\"\n\n    def update(self, move):\n        self.moves = self.moves + move";
const GO = (late = false) =>
  late
    ? "class Go:\n    def run(self, bot, n):\n        for i in range(n):\n            forward()\n        bot.notify(\"F\")"
    : "class Go:\n    def run(self, bot, n):\n        for i in range(n):\n            forward()\n            bot.notify(\"F\")";
const DIG = (always = false) =>
  `class Dig:\n    def run(self, bot, n):\n        for i in range(n):\n            if rock_ahead():\n                mine()\n${always ? "            bot.notify(\"M\")" : "                bot.notify(\"M\")"}\n            forward()\n            bot.notify("F")`;
const TURN =
  "class Turn:\n    def __init__(self, way):\n        self.way = way\n\n    def run(self, bot, n):\n        if self.way == \"L\":\n            left()\n        else:\n            right()\n        bot.notify(self.way)";
const PATTERNS = (opts: { lateGo?: boolean; alwaysM?: boolean; right?: string } = {}) =>
  `${BOT_SUBJECT}\n\n${LOGGER}\n\n${GO(opts.lateGo)}\n\n${DIG(opts.alwaysM)}\n\n${TURN}\n\nbot = Bot()\nlog = Logger()\nbot.attach(log)\nstrategies = {"go": Go(), "dig": Dig(), "left": Turn("L"), "right": Turn("${opts.right ?? "R"}")}\nfor mode, n in plan:\n    strategies[mode].run(bot, n)\nprint(log.moves)`;
const IF_CHAIN = `${BOT_SUBJECT}\n\n# class Logger: an observer. update(move) adds the move letter to self.moves\n# class Go, class Dig, class Turn: strategies, each with run(self, bot, n)\n\nbot = Bot()\nfor mode, n in plan:\n    if mode == "go":\n        for i in range(n):\n            forward()\n    elif mode == "dig":\n        for i in range(n):\n            if rock_ahead():\n                mine()\n            forward()\n    elif mode == "left":\n        left()\n    elif mode == "right":\n        right()\n# print the log of every move`;

type Seg = { mode: "go" | "dig" | "left" | "right"; n: number; rocks?: number[] };
const DIRS = "NESW";
/** the road, rocks and move log for a plan; rocks are the steps (from 1) of a dig segment that hit a rock */
const city = (start: string, plan: Seg[]): TrailSpec => {
  let d = DIRS.indexOf(start);
  let idx = 0;
  let log = "";
  const moves: string[] = [];
  const marks: Record<number, string> = {};
  for (const s of plan) {
    if (s.mode === "left" || s.mode === "right") {
      d = (d + (s.mode === "left" ? 3 : 1)) % 4;
      log += s.mode === "left" ? "L" : "R";
      continue;
    }
    for (let k = 1; k <= s.n; k++) {
      if (s.rocks?.includes(k)) {
        marks[idx + 1] = "R";
        log += "M";
      }
      idx++;
      log += "F";
    }
    moves.push(`${DIRS[d]}${s.n}`);
  }
  return { moves: moves.join(" "), marks, vars: { plan: plan.map((s) => [s.mode, s.n]) }, out: [log] };
};

// ---------------------------------------------------------------- 3. Twist: a mini version-control store

const TOY_HASH =
  'def toy_hash(text):\n    h = 7\n    for c in text:\n        h = (h * 31 + ord(c)) % 100003\n    return "c" + str(h)';
const VCS_MAIN =
  'work = {}\nfor msg, steps in edits:\n    work["steps"] = steps\n    commit(msg, work)\nh = head\nfor i in range(back):\n    h = repo[h]["parent"]\nwork = checkout(h)\nwork["note"] = "rollback"\ncommit("roll back to " + repo[h]["msg"], work)\nlog()\nfor i in range(work["steps"]):\n    forward()';
const COMMIT = (copy = true) =>
  `def commit(msg, files):\n    global head\n    h = toy_hash(str(head) + msg)\n    repo[h] = {"msg": msg, "parent": head, "files": ${copy ? "dict(files)" : "files"}}\n    head = h`;
const LOG_OK = 'def log():\n    h = head\n    while h != None:\n        print(h, repo[h]["msg"])\n        h = repo[h]["parent"]';
const CHECKOUT = (move = true) =>
  move ? 'def checkout(h):\n    global head\n    head = h\n    return dict(repo[h]["files"])' : 'def checkout(h):\n    return dict(repo[h]["files"])';
const VCS = (parts: { commit?: string; log?: string; checkout?: string } = {}) =>
  `${TOY_HASH}\n\nrepo = {}\nhead = None\n\n${parts.commit ?? COMMIT()}\n\n${parts.log ?? LOG_OK}\n\n${parts.checkout ?? CHECKOUT()}\n\n${VCS_MAIN}`;

const toyHash = (text: string) => {
  let h = 7;
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) % 100003;
  return `c${h}`;
};
/** commit every edit, step back `back` commits, check it out and commit a rollback; the log follows parents */
const history = (dir: string, edits: Array<[string, number]>, back: number): TrailSpec => {
  const repo = new Map<string, { msg: string; parent: string | null; steps: number }>();
  let head: string | null = null;
  const commit = (msg: string, steps: number) => {
    const h = toyHash(String(head ?? "None") + msg);
    if (repo.has(h)) throw new Error(`toy hash collision on ${msg}`);
    repo.set(h, { msg, parent: head, steps });
    head = h;
    return h;
  };
  let h = "";
  for (const [m, s] of edits) h = commit(m, s);
  for (let i = 0; i < back; i++) h = repo.get(h)!.parent as string;
  const good = repo.get(h)!;
  head = h;
  commit(`roll back to ${good.msg}`, good.steps);
  const out: string[] = [];
  for (let c: string | null = head; c !== null; c = repo.get(c)!.parent) out.push(`${c} ${repo.get(c)!.msg}`);
  return { moves: `${dir}${good.steps}`, vars: { edits, back }, out };
};

// ---------------------------------------------------------------- 4. Debug: bisect the regression

const N_COMMITS = 120;
const TEST_COST = 250;
const SETTINGS = ["speed", "lamps", "lanes", "signs", "bins", "trees", "buses", "bells"];
/** 120 commits, each changing one setting; commit `bad` is the first one whose tests fail */
function regression(seed: number, bad: number, broken: [string, number, number]) {
  let s = seed;
  const rnd = (k: number) => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return Math.floor((s / 2147483648) * k);
  };
  const changes: PyData[] = Array.from({ length: N_COMMITS }, () => {
    const old = rnd(9) + 1;
    let nu = rnd(9) + 1;
    if (nu === old) nu = (old % 9) + 1;
    return [SETTINGS[rnd(SETTINGS.length)], old, nu];
  });
  changes[bad] = broken;
  const data = Array.from({ length: N_COMMITS }, (_, i) => i < bad);
  return { changes, data };
}
const BISECT_MAPS = [
  { seed: 11, bad: 97, broken: ["speed", 4, 9] as [string, number, number], layout: ["S..#", "##.#", "##F#"] },
  { seed: 23, bad: 38, broken: ["lanes", 3, 1] as [string, number, number], layout: ["S..F"] },
  { seed: 37, bad: 71, broken: ["signs", 5, 8] as [string, number, number], layout: ["S...", "###.", "###F"] },
];
function bisectMaps() {
  const [main, ...tests] = BISECT_MAPS.map((m) => {
    const { changes, data } = regression(m.seed, m.bad, m.broken);
    const [name, old, nu] = m.broken;
    const out = [`first bad commit ${m.bad}`, `it changed ${name} from ${old} to ${nu}`];
    return { ...grid(m.layout, "E", { vars: { n: N_COMMITS, changes }, out }), oracle: { name: "test_ok", data, cost: TEST_COST } };
  });
  return { ...main, tests };
}
const BISECT_FN = (cond: string, down: string) =>
  `def first_bad():\n    lo = 0\n    hi = n - 1\n    while ${cond}:\n        mid = (lo + hi) // 2\n        if test_ok(mid):\n            lo = mid + 1\n        else:\n            hi = ${down}\n    return lo`;
const LINEAR_FN = "def first_bad():\n    for c in range(n):\n        if not test_ok(c):\n            return c";
const REVERT = (value: string) =>
  `b = first_bad()\nname, old, new = changes[b]\nprint("first bad commit", b)\nprint("it changed", name, "from", old, "to", new)\n# revert: drive with the value from before the bad commit\nfor i in range(${value}):\n    if path_ahead():\n        forward()\n    else:\n        right()\n        forward()`;
const BISECT = (fn: string, value: string) => `${fn}\n\n${REVERT(value)}`;

// ---------------------------------------------------------------- 5. Boss: release day

const BUMP_OK =
  'def bump(version, kind):\n    major, minor, patch = [int(p) for p in version.split(".")]\n    if kind == "breaking":\n        return str(major + 1) + ".0.0"\n    if kind == "feature":\n        return str(major) + "." + str(minor + 1) + ".0"\n    return str(major) + "." + str(minor) + "." + str(patch + 1)';
const CI_RUN =
  'passed = 0\nfor v, kind, want in ci:\n    if bump(v, kind) == want:\n        passed += 1\n        forward()\nprint("CI passed", passed, "of", len(ci))';
const PICK_ONCE = "for k in order:\n    if k in kinds:\n        new = bump(version, k)\n        break";
const PICK_EACH = "new = version\nfor kind, text in changes:\n    new = bump(new, kind)";
const NOTES_GROUPED = 'for k in order:\n    for kind, text in changes:\n        if kind == k:\n            print("- " + labels[k] + ": " + text)';
const NOTES_AS_GIVEN = 'for kind, text in changes:\n    print("- " + labels[kind] + ": " + text)';
const RELEASE = (o: { bump?: string; pick?: string; notes?: string } = {}) =>
  `${o.bump ?? BUMP_OK}\n\n${CI_RUN}\n\norder = ["breaking", "feature", "fix"]\nlabels = {"breaking": "BREAKING", "feature": "Added", "fix": "Fixed"}\nkinds = [kind for kind, text in changes]\n${o.pick ?? PICK_ONCE}\nprint("## " + new)\n${o.notes ?? NOTES_GROUPED}`;

type Kind = "breaking" | "feature" | "fix";
const bumpTs = (v: string, k: Kind) => {
  const [a, b, c] = v.split(".").map(Number);
  return k === "breaking" ? `${a + 1}.0.0` : k === "feature" ? `${a}.${b + 1}.0` : `${a}.${b}.${c + 1}`;
};
const LABEL: Record<Kind, string> = { breaking: "BREAKING", feature: "Added", fix: "Fixed" };
const ORDER: Kind[] = ["breaking", "feature", "fix"];
/** a release map: one block of road per CI test, so a red CI stops Nano short of the flag */
const releaseDay = (dir: string, version: string, changes: Array<[Kind, string]>, ci: Array<[string, Kind]>): TrailSpec => {
  const top = ORDER.find((k) => changes.some((c) => c[0] === k)) as Kind;
  const out = [`CI passed ${ci.length} of ${ci.length}`, `## ${bumpTs(version, top)}`];
  for (const k of ORDER) for (const [kind, text] of changes) if (kind === k) out.push(`- ${LABEL[k]}: ${text}`);
  return { moves: dir, vars: { version, changes, ci: ci.map(([v, k]) => [v, k, bumpTs(v, k)]) }, out };
};

export const ISLAND_175: LevelDef[] = [
  // ---------------------------------------------------------------- 1. Tutorial
  {
    kind: "code",
    title: "The Golden Report",
    tag: "Tutorial",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["list", "dict"],
    parRequired: true,
    mission:
      "Welcome to Refactor Reach! The town's sales report works, but it is 60 lines of copy-paste: the same eleven lines for each district. Nano's backpack holds 17 lines. Refactor report( ) so it fits, without changing a single character of what it prints. The map checks your output against the golden file, line by line. Careful: the data may arrive with its districts in any order, but the report always lists North, East, South, West.",
    learn:
      "Refactoring changes how code is written, never what it does. A golden test (also called a characterization test) records the exact output of the old code first, so every refactor step can be checked against it.",
    ...trails(
      golden({ North: [12, 30, 18], East: [25, 25, 40, 10], South: [8, 9, 11], West: [33, 21, 30] }, 90),
      golden({ West: [14, 6, 22], South: [40, 35, 31], North: [9, 9, 9, 9], East: [50, 12] }, 40),
      golden({ North: [20, 40, 30], East: [45, 45], South: [70, 19, 1], West: [5, 15, 25, 40] }, 81),
    ),
    palette: ["F", "while", "ifelse", "fn"],
    par: 17,
    starter: OLD_REPORT,
    solution: NEW_REPORT('["North", "East", "South", "West"]'),
    mustFail: [
      // the old code: the golden output, but 60 lines do not fit the backpack
      OLD_REPORT,
      // loops over the dictionary: map 2's data arrives in another order, so the report's order changes
      NEW_REPORT("data"),
      // a "tidy" sort puts East first: different output
      NEW_REPORT("sorted(data)"),
      // >= breaks a tie the other way: map 3 names the last top district, not the first
      NEW_REPORT('["North", "East", "South", "West"]', ">="),
    ],
    hints: [
      "Run the old code first and read its output: that is the golden file. Then find the eleven lines that repeat for every district.",
      "Write the district block once, inside  for name in [\"North\", \"East\", \"South\", \"West\"]:  with xs = data[name]. sum(xs) and max(xs) replace the two little loops. Keep grand, top and top_total outside the loop.",
      "In the loop: total = sum(xs), grand += total, print(name, total, max(xs), total // len(xs)), forward() if total >= target, and if total > top_total: remember name and total. Start top_total at -1.",
    ],
    ai: {
      title: "Legacy code and golden tests",
      body:
        "In his 2004 book Working Effectively with Legacy Code, Michael Feathers defined legacy code as code without tests. Before changing such code, you record what it does today. AI assistants can now rewrite a long function in seconds, but a confident rewrite can still change behaviour, so the golden test is your safety net either way.",
      question: "An AI assistant offers to rewrite a 600-line function that has no tests. What should you do first?",
      options: [
        "Accept it: AI tools never change behaviour",
        "Record the old function's outputs as golden tests, then check the new version against them",
        "Delete the old function so nobody compares them",
      ],
      answer: 1,
      why: "A golden test turns \"I think it still works\" into a check. Any difference in output, from you or from an AI, shows up at once.",
    },
  },

  // ---------------------------------------------------------------- 2. Practice
  {
    kind: "code",
    title: "Strategy Street",
    tag: "Practice",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["class", "dict"],
    mission:
      "Nano drives through town from a plan such as [[\"go\", 2], [\"dig\", 3], [\"right\", 1]]. Today a long if-chain decides what each step does, and every new behaviour makes it longer. Replace it with strategy objects: classes Go, Dig and Turn, each with run(self, bot, n), kept in a dictionary by name. Then add an observer: class Logger with update(self, move). Attach it to the bot, and make every move notify it with \"F\" (forward), \"M\" (mine), \"L\" or \"R\". Print the log at the end.",
    learn:
      "Strategy: each behaviour is its own object with the same method, so the main loop just calls strategies[mode].run( ) and a new behaviour is a new class, not a new elif. Observer: the bot only calls notify( ); any number of watchers can listen without the bot knowing what they do.",
    ...trails(
      city("E", [
        { mode: "go", n: 2 },
        { mode: "dig", n: 3, rocks: [2] },
        { mode: "right", n: 1 },
        { mode: "go", n: 2 },
        { mode: "left", n: 1 },
        { mode: "dig", n: 2, rocks: [1] },
      ]),
      city("S", [
        { mode: "dig", n: 2, rocks: [1] },
        { mode: "left", n: 1 },
        { mode: "go", n: 3 },
        { mode: "left", n: 1 },
        { mode: "dig", n: 3, rocks: [2] },
      ]),
      city("E", [
        { mode: "go", n: 1 },
        { mode: "right", n: 1 },
        { mode: "dig", n: 4, rocks: [1, 3] },
        { mode: "left", n: 1 },
        { mode: "go", n: 3 },
      ]),
    ),
    palette: ["F", "L", "R", "M", "while", "ifelse", "fn"],
    conds: ["rockAhead"],
    par: 42,
    starter: IF_CHAIN,
    solution: PATTERNS(),
    mustFail: [
      // notify sits outside the for loop: one "F" per go command, not per block
      PATTERNS({ lateGo: true }),
      // logs "M" on every dig step, even with no rock to mine
      PATTERNS({ alwaysM: true }),
      // copy-pasted strategy: "right" also turns left
      PATTERNS({ right: "L" }),
    ],
    hints: [
      "Start with the observer. Logger keeps a text self.moves that begins empty, and update(move) adds the letter to it. Make one Logger and bot.attach( ) it.",
      "Each strategy class has run(self, bot, n) holding one branch of the if-chain, plus a bot.notify(...) right after every forward( ), mine( ) or turn. Turn stores its way (\"L\" or \"R\") in __init__.",
      "strategies = {\"go\": Go(), \"dig\": Dig(), \"left\": Turn(\"L\"), \"right\": Turn(\"R\")}, then  for mode, n in plan: strategies[mode].run(bot, n)  and finally print(log.moves).",
    ],
    ai: {
      title: "Names that explain a design",
      body:
        "In 1994 four authors (the \"Gang of Four\") published Design Patterns, a catalogue of 23 reusable designs, including Strategy and Observer. Their names became shared words: a reviewer who reads \"Logger is an observer\" understands the whole design at once. Clear structure is a kindness to whoever reads the code next, maybe you in two years.",
      question: "Why do teams use pattern names like \"strategy\" and \"observer\" in code and reviews?",
      options: [
        "Pattern names make programs run faster",
        "A shared name explains a whole design in one word, so future readers understand it quickly",
        "Code without pattern names cannot be compiled",
      ],
      answer: 1,
      why: "Code is read far more often than it is written. Well-known names let a new reader recognise the design instead of puzzling it out line by line.",
    },
  },

  // ---------------------------------------------------------------- 3. Twist
  {
    kind: "code",
    title: "Commit Corner",
    tag: "Twist",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["dict", "string"],
    mission:
      "Build a tiny version-control system. repo is a dictionary of commits keyed by hash. commit(msg, files) stores {\"msg\": msg, \"parent\": head, \"files\": a COPY of files} under toy_hash(str(head) + msg) and moves head to it. log( ) prints \"hash msg\" from head back to the very first commit by following parent links. checkout(h) moves head to h and returns a copy of its files. The main program is written: it commits every edit, steps back through the parents (back of them), checks that commit out, commits the rollback and drives the old route.",
    learn:
      "A commit is a snapshot plus a link to its parent, keyed by a hash of its parent and message (real Git also hashes the files). History is a chain you walk through the parent links, so commits left behind by a rollback are still stored but no longer in the log.",
    ...trails(
      history("E", [["lay the road", 3], ["add a bus stop", 5], ["paint the lines", 2], ["new bridge", 6]], 2),
      history("S", [["first map", 4], ["park benches", 7], ["street lamps", 6]], 1),
      history("E", [["start", 2], ["roundabout", 6], ["cycle lane", 3], ["speed bumps", 7], ["tram", 5]], 3),
    ),
    palette: ["F", "while", "ifelse", "fn"],
    par: 34,
    starter: `${TOY_HASH}\n\nrepo = {}\nhead = None\n\ndef commit(msg, files):\n    pass  # store a snapshot under toy_hash(str(head) + msg) and move head\n\ndef log():\n    pass  # print "hash msg" from head back to the first commit\n\ndef checkout(h):\n    pass  # move head to h and return a copy of its files\n\n${VCS_MAIN}`,
    solution: VCS(),
    mustFail: [
      // stores the working dictionary itself: every commit shares it, so the rollback drives the newest route
      VCS({ commit: COMMIT(false) }),
      // walks the dictionary instead of the parent links: oldest first, and abandoned commits too
      VCS({ log: 'def log():\n    for h in repo:\n        print(h, repo[h]["msg"])' }),
      // stops one commit early: the very first commit is missing
      VCS({ log: 'def log():\n    h = head\n    while repo[h]["parent"] != None:\n        print(h, repo[h]["msg"])\n        h = repo[h]["parent"]' }),
      // checkout forgets to move head, so the rollback commit's parent is the newest commit
      VCS({ checkout: CHECKOUT(false) }),
    ],
    hints: [
      "commit and checkout change head, so they need  global head. A commit needs its own copy of the files: dict(files).",
      "commit: h = toy_hash(str(head) + msg), then repo[h] = {\"msg\": msg, \"parent\": head, \"files\": dict(files)}, then head = h.",
      "log: start at h = head; while h != None: print(h, repo[h][\"msg\"]) and h = repo[h][\"parent\"]. checkout: global head, head = h, return dict(repo[h][\"files\"]).",
    ],
    ai: {
      title: "Letters to the future",
      body:
        "Linus Torvalds wrote Git in 2005 to manage the Linux kernel. Like your repo, every Git commit is named by a hash of its content and its parent, so history can't be changed quietly. Each commit message is a short letter to a future reader. Some tools now draft commit messages with AI, but only the author knows WHY a change was made.",
      question: "Which commit message will help a teammate most in three years?",
      options: ["fix stuff", "Fix crash when a bus route has no stops", "asdfgh"],
      answer: 1,
      why: "A good message says what changed and why, so a future reader (or a bisect search) can understand a change without asking anyone.",
    },
  },

  // ---------------------------------------------------------------- 4. Debug
  {
    kind: "code",
    title: "The Bisect Hunt",
    tag: "Debug",
    theme: "city",
    night: true,
    python: true,
    py2: true,
    py2Tags: ["algo", "list"],
    mission:
      "Commit 0 of Nano's Town passed every test, but commit 119 fails. test_ok(c) rebuilds the town at commit c and runs the tests, which takes a long time, so checking all 120 commits one by one runs out of time. This program should halve the range to find the FIRST bad commit, print it and the change it made, then revert that change by driving with the old value. It has two bugs. Fix them both.",
    learn:
      "Bisect: if mid is still good, the first bad commit is after it (lo = mid + 1); if mid is bad, it could BE the first bad one, so keep it (hi = mid). 120 commits need only 7 tests. Then revert the change: go back to the value from before it.",
    ...bisectMaps(),
    palette: ["F", "R", "while", "ifelse", "fn"],
    conds: ["pathAhead"],
    par: 20,
    starter: BISECT(BISECT_FN("lo < hi", "mid - 1"), "new"),
    solution: BISECT(BISECT_FN("lo < hi", "mid"), "old"),
    mustFail: [
      // only the bisect fixed: Nano still drives with the broken new value
      BISECT(BISECT_FN("lo < hi", "mid"), "new"),
      // only the revert fixed: hi = mid - 1 skips past the first bad commit
      BISECT(BISECT_FN("lo < hi", "mid - 1"), "old"),
      // a linear scan finds it, but 98 slow tests run out of time
      BISECT(LINEAR_FN, "old"),
      // hi = mid with lo <= hi never ends once lo == hi
      BISECT(BISECT_FN("lo <= hi", "mid"), "old"),
    ],
    hints: [
      "Trace it with lo = 0 and hi = 3 when commit 2 is the first bad one. When test_ok(mid) is False, could mid itself be the answer?",
      "When mid fails, it might be the first bad commit, so it must stay in the range: hi = mid, not mid - 1. Then read the last lines: reverting means going back to the value from BEFORE the bad commit.",
      "Change  hi = mid - 1  to  hi = mid, and  range(new)  to  range(old).",
    ],
    ai: {
      title: "Technical debt",
      body:
        "In 1992 Ward Cunningham compared quick shortcuts in code to borrowing money: shipping fast is fine, but until you clean up, you pay \"interest\" as every later change gets slower and riskier. Tests that do not run on every commit are a common kind of debt: had they run, the bad commit would have been caught the day it landed, with no bisect hunt needed.",
      question: "A team skipped tests to ship quickly. Months later, every small change breaks something else. What is happening?",
      options: [
        "They are paying interest on technical debt",
        "The computer is getting old",
        "Bugs appear at random, so nothing can be done",
      ],
      answer: 0,
      why: "The shortcuts saved time once and now cost time on every change. Paying the debt back, for example by adding tests and refactoring, makes changes safe and fast again.",
    },
  },

  // ---------------------------------------------------------------- 5. Boss
  {
    kind: "code",
    title: "Release Day",
    tag: "Boss",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["string", "dict", "list"],
    mission:
      "Boss! Ship Nano's Town. 1) Write bump(version, kind): \"breaking\" bumps MAJOR, \"feature\" bumps MINOR and \"fix\" bumps PATCH, and the parts after the bumped one reset to 0. 2) CI: for every [v, kind, want] in ci, test bump(v, kind) == want; Nano drives one block per green test; print \"CI passed\", passed, \"of\", the number of tests. 3) Bump version ONCE, by the biggest change in changes, and print \"## \" + the new version. 4) Print the changelog: \"- BREAKING: text\", \"- Added: text\", \"- Fixed: text\", breaking changes first, then features, then fixes.",
    learn:
      "Semantic versioning: MAJOR.MINOR.PATCH. A release gets one bump, set by its biggest change: breaking changes bump MAJOR, new features bump MINOR, fixes bump PATCH. The CI suite and the changelog are how a team keeps that promise to its users.",
    ...trails(
      releaseDay(
        "E6",
        "1.4.2",
        [
          ["fix", "Buses no longer skip the last stop"],
          ["breaking", "route() now takes a list of stops"],
          ["feature", "Night mode for street lamps"],
        ],
        [
          ["1.4.2", "fix"],
          ["1.4.2", "feature"],
          ["1.4.2", "breaking"],
          ["0.9.9", "feature"],
          ["2.10.3", "fix"],
          ["3.0.7", "breaking"],
        ],
      ),
      releaseDay(
        "S5",
        "0.9.4",
        [
          ["feature", "Tram stops show the next tram"],
          ["fix", "Lamps switch off at sunrise"],
          ["feature", "Parks list their benches"],
        ],
        [
          ["0.9.4", "feature"],
          ["0.9.4", "fix"],
          ["1.2.9", "feature"],
          ["0.0.1", "breaking"],
          ["5.5.5", "fix"],
        ],
      ),
      releaseDay(
        "E7",
        "2.10.9",
        [
          ["fix", "Bridge sign spells River right"],
          ["fix", "Bus clock no longer runs fast"],
          ["fix", "Bins are emptied on Mondays"],
        ],
        [
          ["2.10.9", "fix"],
          ["2.10.9", "feature"],
          ["2.10.9", "breaking"],
          ["9.9.9", "fix"],
          ["1.0.0", "feature"],
          ["4.19.2", "breaking"],
          ["0.1.0", "fix"],
        ],
      ),
    ),
    palette: ["F", "while", "ifelse", "fn"],
    par: 25,
    starter:
      'def bump(version, kind):\n    # "1.4.2": "fix" gives "1.4.3", "feature" gives "1.5.0", "breaking" gives "2.0.0"\n    return version\n\n# 1. CI: test bump( ) on every [v, kind, want] in ci; forward() for each green test\n#    then print("CI passed", passed, "of", len(ci))\n# 2. bump version ONCE, by the biggest change in changes; print("## " + new)\n# 3. changelog: "- BREAKING: ...", "- Added: ...", "- Fixed: ...", biggest kind first',
    solution: RELEASE(),
    mustFail: [
      // bumps once per change: two features (or a fix after a breaking change) bump too far
      RELEASE({ pick: PICK_EACH }),
      // a feature keeps the old patch number: CI goes red and Nano stops short
      RELEASE({
        bump: BUMP_OK.replace('str(minor + 1) + ".0"', 'str(minor + 1) + "." + str(patch)'),
      }),
      // reads the version character by character, as if every part were one digit: "2.10.9" becomes 2, 1, 0
      RELEASE({
        bump: 'def bump(version, kind):\n    major = int(version[0])\n    minor = int(version[2])\n    patch = int(version[4])\n    if kind == "breaking":\n        return str(major + 1) + ".0.0"\n    if kind == "feature":\n        return str(major) + "." + str(minor + 1) + ".0"\n    return str(major) + "." + str(minor) + "." + str(patch + 1)',
      }),
      // the changelog in the order the changes were listed
      RELEASE({ notes: NOTES_AS_GIVEN }),
    ],
    hints: [
      "Start with bump( ): version.split(\".\") gives three texts; turn them into whole numbers with int( ). Then build the new text with str( ) and \".\".",
      "The CI loop is  for v, kind, want in ci:  with a counter and forward() inside the if. For the release, go through [\"breaking\", \"feature\", \"fix\"] and bump by the FIRST kind that appears in changes, then stop.",
      "Changelog: for k in that same order, loop over changes and print \"- \" + labels[k] + \": \" + text when kind == k, with labels = {\"breaking\": \"BREAKING\", \"feature\": \"Added\", \"fix\": \"Fixed\"}.",
    ],
    ai: {
      title: "A version number is a promise",
      body:
        "Semantic Versioning was written up by Tom Preston-Werner, a co-founder of GitHub. A new MAJOR number warns users that something may break. AI tools now write a lot of code quickly, and code that ships fast still has to be read, tested and maintained for years.",
      question: "Your team's AI assistant writes most new code. What matters most to keep the project healthy for years?",
      options: [
        "A human reviews every change and the CI tests must pass",
        "Clear commit messages and changelogs that explain why",
        "Ship whatever the AI writes, as fast as possible",
      ],
      answer: -1,
      whyEach: [
        "Review and tests catch mistakes before users do, whoever wrote the code.",
        "Explaining why is kind to future readers: they can change the code safely without guessing.",
        "Speed feels good now, but unchecked code piles up technical debt that someone pays later.",
      ],
      why: "There is no single right answer, but healthy projects balance speed with tests, review and clear explanations, so the code stays easy to change.",
    },
  },
];
