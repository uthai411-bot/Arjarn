// Island 102 "Record Vault" (G10, island 9 of 11: Code Craft 1: Tracing, Sorting, Codes and Objects).
// Topic: Tables of records and queries: SELECT, WHERE, ORDER BY, and primary keys
// Strands: DAT, PRG, SEC. Theme: mine. Full brief: docs/botopia-islands.json ("102").
//   1. Tutorial (py2, faded-copy): The miners table is a list of dicts. 'SELECT name FROM miners WHERE gems > 5' is shown beside its Python twin with one blank. Print the names.
//   2. Practice (py2, fill-gap): Fill the key function and reverse argument for ORDER BY gems DESC; print 'name gems' for the top 3.
//   3. Twist (NEW_KIND:predict, predict-output): Text view (SQL) with a py2 reference: "SELECT id FROM ore WHERE kind = 'gold' ORDER BY weight". Predict the result rows.
//   4. Debug (py2, fix-bug): where() compares '5' (text from CSV) with 5, and duplicate ids silently overwrite in the index. Fix the conversion and print 'DUPLICATE id 7'.
//   5. Boss (py2, mini-project): Run query dicts like {'select': [...], 'where': ('kind', '=', 'gem'), 'order': 'weight'}; values containing a quote are rejected (an injection preview). The first row's spot number tells Nano which rock to mine.
//
// Adaptations (the verifier is the judge):
// - Tutorial / Practice: Nano takes one step per printed row, so the query's result also decides the
//   walk. Three maps with different tables stop a typed-in answer.
// - Debug: the fix makes the table behave like a real PRIMARY KEY: a duplicate id is reported and the
//   later row is rejected (not stored over the first one), so the query reads the clean table. The
//   second map's duplicate is id 12, so 'DUPLICATE id 7' can't be typed in.
// - Boss: map data is plain JSON, so each where triple arrives as a list ['kind', '=', 'gem'] (it unpacks
//   exactly like the tuple). The rock comes from the first row of the LAST query that returned rows,
//   because on one map the last query is an injection attempt that is rejected.
import type { LevelDef, PyData } from "../levels.ts";
import { trail, trails } from "./trail.ts";

// ---------------------------------------------------------------- shared miners tables
type Miner = { id: number; name: string; gems: number };
const crew = (rows: Array<[number, string, number]>): Miner[] => rows.map(([id, name, gems]) => ({ id, name, gems }));
const CREW_A = crew([
  [1, "Ada", 7],
  [2, "Bo", 3],
  [3, "Cy", 5],
  [4, "Dev", 9],
  [5, "Eli", 2],
  [6, "Fay", 6],
]);
const CREW_B = crew([
  [11, "Gus", 5],
  [12, "Hana", 8],
  [13, "Ivo", 12],
  [14, "Jun", 1],
  [15, "Kai", 6],
  [16, "Lin", 4],
  [17, "Mo", 11],
]);
const CREW_C = crew([
  [21, "Nia", 2],
  [22, "Oto", 6],
  [23, "Pip", 5],
  [24, "Quin", 10],
  [25, "Rua", 0],
]);
const CREW_D = crew([
  [21, "Nia", 2],
  [22, "Oto", 6],
  [23, "Pip", 5],
  [24, "Quin", 10],
  [25, "Rua", 0],
  [26, "Sol", 7],
]);

/** SELECT name FROM miners WHERE gems > 5: one step per row, in the direction given. */
function whereMap(dir: "N" | "E" | "S" | "W", miners: Miner[]) {
  const names = miners.filter((m) => m.gems > 5).map((m) => m.name);
  return { moves: `${dir}${names.length}`, vars: { miners: miners as unknown as PyData }, out: names };
}

/** SELECT name, gems FROM miners ORDER BY gems DESC LIMIT 3: one step per row. */
function top3Map(dir: "N" | "E" | "S" | "W", miners: Miner[]) {
  const top = [...miners].sort((a, b) => b.gems - a.gems).slice(0, 3);
  return { moves: `${dir}3`, vars: { miners: miners as unknown as PyData }, out: top.map((m) => `${m.name} ${m.gems}`) };
}

// ---------------------------------------------------------------- Tutorial
const TUT_SOLUTION = 'for m in miners:\n    if m["gems"] > 5:\n        print(m["name"])\n        forward()';
const TUT_STARTER =
  '# SQL:     SELECT name FROM miners WHERE gems > 5\n# Python:  the same query, one row at a time\nfor m in miners:                # FROM miners\n    if m["gems"] > 0:           # WHERE gems > ?   <- fill the blank\n        print(m["name"])        # SELECT name\n        forward()';

// ---------------------------------------------------------------- Practice
const PRAC_LOOP = '\nfor m in rows[:3]:\n    print(m["name"], m["gems"])\n    forward()';
const pracWith = (sortLine: string) => sortLine + PRAC_LOOP;

// ---------------------------------------------------------------- Debug: CSV text and duplicate ids
const WHERE_FN =
  "def where(rows, col, value):\n    found = []\n    for r in rows:\n        if r[col] == value:\n            found.append(r)\n    return found\n\n";
const QUERY = '\nfor r in where(list(table.values()), "weight", want):\n    print(r["id"], r["kind"])\n    forward()';
const ROW_TEXT = 'row = {"id": int(parts[0]), "kind": parts[1], "weight": parts[2]}';
const ROW_INT = 'row = {"id": int(parts[0]), "kind": parts[1], "weight": int(parts[2])}';
const debugProg = (rowLine: string, store: string) =>
  `${WHERE_FN}table = {}\nfor line in csv:\n    parts = line.split(",")\n    ${rowLine}\n${store}${QUERY}`;
const STORE_OVERWRITE = '    table[row["id"]] = row';
const STORE_CHECKED = '    if row["id"] in table:\n        print("DUPLICATE id", row["id"])\n    else:\n        table[row["id"]] = row';
const STORE_PRINT_ONLY = '    if row["id"] in table:\n        print("DUPLICATE id", row["id"])\n    table[row["id"]] = row';
const DEBUG_STARTER = debugProg(ROW_TEXT, STORE_OVERWRITE);
const DEBUG_SOLUTION = debugProg(ROW_INT, STORE_CHECKED);

/** Load the CSV like a table with a primary key, then SELECT id, kind WHERE weight = want. */
function csvMap(dir: "N" | "E" | "S" | "W", csv: string[], want: number) {
  const table = new Map<number, { id: number; kind: string; weight: number }>();
  const out: string[] = [];
  for (const line of csv) {
    const [id, kind, weight] = line.split(",");
    if (table.has(Number(id))) out.push(`DUPLICATE id ${id}`);
    else table.set(Number(id), { id: Number(id), kind, weight: Number(weight) });
  }
  const hits = [...table.values()].filter((r) => r.weight === want);
  out.push(...hits.map((r) => `${r.id} ${r.kind}`));
  return { moves: `${dir}${hits.length}`, vars: { csv, want }, out };
}

// ---------------------------------------------------------------- Boss: a mini query engine
type Rock = { id: number; kind: string; weight: number; spot: number };
type Query = { select: string[]; where: [string, string, string | number]; order: string };
const rockRows = (rows: Array<[number, string, number, number]>): Rock[] => rows.map(([id, kind, weight, spot]) => ({ id, kind, weight, spot }));

/** The engine in TypeScript, to work out each map's expected lines and the rock to mine. */
function runQueries(rocks: Rock[], queries: Query[]) {
  const out: string[] = [];
  let spot = 0;
  for (const q of queries) {
    const [col, op, val] = q.where;
    if (String(val).includes("'")) {
      out.push("REJECTED");
      continue;
    }
    const get = (r: Rock) => r[col as keyof Rock];
    const rows = rocks
      .filter((r) => (op === "=" ? get(r) === val : op === ">" ? get(r) > val : get(r) < val))
      .sort((a, b) => (a[q.order as keyof Rock] < b[q.order as keyof Rock] ? -1 : a[q.order as keyof Rock] > b[q.order as keyof Rock] ? 1 : 0));
    for (const r of rows) out.push(q.select.map((c) => String(r[c as keyof Rock])).join(" "));
    if (rows.length) spot = rows[0].spot;
  }
  return { out, spot };
}

/** A tunnel with one rock alcove per spot before the target; the target alcove hides the flag. */
function vaultMap(dir: "E" | "S", rocks: Rock[], queries: Query[]) {
  const { out, spot } = runQueries(rocks, queries);
  const side = dir === "E" ? "N" : "E"; // Nano's left
  const far = Math.max(...rocks.map((r) => r.spot));
  const branches: Array<{ at: number; moves: string; marks?: Record<number, string> }> = rocks
    .filter((r) => r.spot < spot)
    .map((r) => ({ at: r.spot, moves: `${side}2`, marks: { 0: "R" } }));
  if (far > spot) branches.push({ at: spot, moves: `${dir}${far - spot}` });
  return trail({
    moves: `${dir}${spot} ${side}2`,
    marks: { [spot + 1]: "R" },
    branches,
    vars: { rocks: rocks as unknown as PyData, queries: queries as unknown as PyData },
    out,
  });
}

const ROCKS_A = rockRows([
  [1, "gem", 9, 2],
  [2, "coal", 3, 4],
  [3, "gem", 4, 6],
  [4, "iron", 6, 8],
  [5, "gem", 7, 10],
]);
const QUERIES_A: Query[] = [
  { select: ["id", "kind"], where: ["weight", ">", 5], order: "id" },
  { select: ["id"], where: ["kind", "=", "gem' OR '1'='1"], order: "id" },
  { select: ["id", "weight", "spot"], where: ["kind", "=", "gem"], order: "weight" },
];
const ROCKS_B = rockRows([
  [21, "iron", 8, 2],
  [22, "gem", 5, 4],
  [23, "coal", 2, 6],
  [24, "gem", 9, 8],
  [25, "iron", 4, 10],
]);
const QUERIES_B: Query[] = [
  { select: ["kind"], where: ["kind", "=", "x' OR 'a'='a"], order: "id" },
  { select: ["id", "spot"], where: ["weight", ">", 4], order: "weight" },
];
const ROCKS_C = rockRows([
  [31, "gem", 6, 2],
  [35, "iron", 3, 4],
  [34, "coal", 5, 6],
  [32, "iron", 7, 8],
  [33, "iron", 2, 10],
]);
const QUERIES_C: Query[] = [
  { select: ["id", "kind"], where: ["weight", "<", 5], order: "weight" },
  { select: ["id", "weight", "spot"], where: ["kind", "=", "iron"], order: "id" },
  { select: ["id"], where: ["kind", "=", "gem'; DROP TABLE rocks; --"], order: "id" },
];

const MATCH_FN =
  'def match(v, op, val):\n    if op == "=":\n        return v == val\n    if op == ">":\n        return v > val\n    return v < val\n\n';
const RUN_CHECK = '    if "\'" in str(val):\n        print("REJECTED")\n        return []\n';
const RUN_SORT = '    rows = sorted(rows, key=lambda r: r[q["order"]])\n';
const RUN_PRINT = '    for r in rows:\n        print(" ".join([str(r[c]) for c in q["select"]]))\n';
const runFn = (check: string, sort: string, show: string) =>
  `def run(q):\n    col, op, val = q["where"]\n${check}    rows = [r for r in rocks if match(r[col], op, val)]\n${sort}${show}    return rows\n\n`;
const PICK = 'for q in queries:\n    found = run(q)\n    if found:\n        spot = found[0]["spot"]\n\n';
const DRIVE = "for i in range(spot):\n    forward()\nleft()\nmine()\nforward()\nforward()";
const bossProg = (o: { check?: string; sort?: string; show?: string; pick?: string } = {}) =>
  MATCH_FN + runFn(o.check ?? RUN_CHECK, o.sort ?? RUN_SORT, o.show ?? RUN_PRINT) + (o.pick ?? PICK) + DRIVE;

const BOSS_STARTER =
  'def match(v, op, val):\n    # True when  v op val  holds; op is "=", ">" or "<"\n    return True\n\n' +
  'def run(q):\n    col, op, val = q["where"]\n    # 1. a value with a quote in it: print REJECTED and return []\n' +
  '    # 2. WHERE: keep the rows r where match(r[col], op, val)\n    # 3. ORDER BY: sort them by the column q["order"]\n' +
  '    # 4. SELECT: print the chosen columns, joined by spaces\n    rows = []\n    return rows\n\n' +
  'spot = 0\nfor q in queries:\n    found = run(q)\n    # the first row of the last query that finds rows gives the spot\n\n' +
  DRIVE;

export const ISLAND_102: LevelDef[] = [
  {
    kind: "code",
    title: "The Miners Table",
    tag: "Tutorial",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["dict", "list", "logic"],
    mission:
      "Welcome to the Record Vault, deep in the mine! The miners table is a list of records, one dict per miner, and each miner has a unique id. The SQL query SELECT name FROM miners WHERE gems > 5 sits beside its Python twin, which has one blank. Fill it in, print the names, and Nano takes one step per name to the vault door.",
    learn:
      "A table is a list of records (rows). WHERE is a filter: keep only the rows where the condition is true. SELECT name picks which column to show.",
    ...trails(whereMap("E", CREW_A), whereMap("S", CREW_B), whereMap("N", CREW_C)),
    palette: ["F", "rep", "if"],
    par: 4,
    starter: TUT_STARTER,
    solution: TUT_SOLUTION,
    mustFail: [
      // >= lets in a miner with exactly 5 gems
      TUT_SOLUTION.replace("> 5", ">= 5"),
      // SELECT * : the whole record instead of the name column
      TUT_SOLUTION.replace('print(m["name"])', "print(m)"),
      // an extra column the query never asked for
      TUT_SOLUTION.replace('print(m["name"])', 'print(m["name"], m["gems"])'),
    ],
    hints: [
      "Read the SQL line by line: FROM is the for loop, WHERE is the if, SELECT is the print. Only the WHERE line has a blank.",
      "The blank is the number after gems >. Copy it from the SQL. Careful: > 5 means more than 5, so a miner with exactly 5 gems stays out.",
      'The if line should read  if m["gems"] > 5:  and the rest stays as it is.',
    ],
    ai: {
      title: "Select only what you need",
      body:
        "A query can show a whole record or just one column. Data protection laws, such as Europe's GDPR and Thailand's PDPA, ask for data minimisation: collect and show only the personal data a task really needs. A leaderboard needs names, not birthdays or home addresses.",
      question: "The vault's leaderboard only needs miners' names. Which query fits data minimisation best?",
      options: ["SELECT * FROM miners", "SELECT name FROM miners WHERE gems > 5", "SELECT name, address, phone FROM miners"],
      answer: 1,
      why: "SELECT * shows every column, including ones the leaderboard has no reason to show. Picking only the name column shares the least personal data that still does the job.",
    },
  },
  {
    kind: "code",
    title: "Gem Leaderboard",
    tag: "Practice",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["dict", "lambda", "algo"],
    mission:
      "The mine wants a leaderboard: SELECT name, gems FROM miners ORDER BY gems DESC, top 3 only. The sorted( ) line has two gaps: the key that says which column to sort by, and the reverse setting for DESC. Fill them, print 'name gems' for the top 3, and Nano carries the trophy one step per row.",
    learn:
      "ORDER BY is a sort. In Python, sorted(rows, key=lambda m: m[\"gems\"]) sorts records by one column, and reverse=True gives DESC (biggest first). rows[:3] keeps the top 3.",
    ...trails(top3Map("E", CREW_A), top3Map("S", CREW_B), top3Map("N", CREW_D)),
    palette: ["F", "rep"],
    par: 4,
    starter: pracWith('rows = sorted(miners, key=lambda m: m["name"], reverse=False)  # fill the gaps: ORDER BY gems DESC'),
    solution: pracWith('rows = sorted(miners, key=lambda m: m["gems"], reverse=True)'),
    mustFail: [
      // ASC instead of DESC: the bottom 3
      pracWith('rows = sorted(miners, key=lambda m: m["gems"], reverse=False)'),
      // sorted by the wrong column
      pracWith('rows = sorted(miners, key=lambda m: m["name"], reverse=True)'),
      // no ORDER BY at all: just the first 3 rows of the table
      pracWith("rows = miners"),
      // a minus sign AND reverse: the two flips cancel out
      pracWith('rows = sorted(miners, key=lambda m: -m["gems"], reverse=True)'),
      // ascending, then the last 3: the right miners, upside down
      'rows = sorted(miners, key=lambda m: m["gems"])\nfor m in rows[-3:]:\n    print(m["name"], m["gems"])\n    forward()',
    ],
    hints: [
      "Two gaps on line 1: which column decides the order, and which way round. ORDER BY gems DESC answers both.",
      'The key gets one record m and returns the value to sort by, so it should return m["gems"]. DESC means the biggest first.',
      'rows = sorted(miners, key=lambda m: m["gems"], reverse=True)',
    ],
    ai: {
      title: "Who may see which table?",
      body:
        "Real databases give each account an access level. The public leaderboard can be read by everyone, but a table with miners' home addresses or health notes should only be readable by the few staff who need it for their job. This idea is called least privilege.",
      question: "Which accounts should be able to read the miners' home addresses?",
      options: [
        "Every player of the game",
        "Only the staff who need them for their job",
        "Every staff member, whatever their job",
      ],
      answer: 1,
      why: "Least privilege means each account gets only the access its job needs. If a player's account is ever hacked, the private table stays safe.",
    },
  },
  {
    kind: "predict",
    title: "Gold by Weight",
    tag: "Twist",
    theme: "mine",
    mission:
      "A real database speaks SQL. Read this query about the ore table and predict the rows it gives back, in order. Look at the data carefully before you answer!",
    learn:
      "Read SQL in this order: FROM (which table), WHERE (which rows stay), ORDER BY (in what order), and SELECT (which columns are shown).",
    view: "text",
    lang: "sql",
    program: "SELECT id\nFROM ore\nWHERE kind = 'gold'\nORDER BY weight;",
    reference:
      'rows = []\nfor r in ore:\n    if r["kind"] == "gold":\n        rows.append(r)\nfor r in sorted(rows, key=lambda r: r["weight"]):\n    print(r["id"])',
    ask: "output",
    question: "Type the ids the query gives back, one per line, in order.",
    vars: {
      ore: [
        { id: 1, kind: "gold", weight: 7 },
        { id: 2, kind: "iron", weight: 3 },
        { id: 3, kind: "gold", weight: 2 },
        { id: 4, kind: "coal", weight: 1 },
        { id: 5, kind: "gold", weight: 4 },
        { id: 6, kind: "iron", weight: 5 },
      ],
    },
    heights: ["11111"],
    objects: ["E...F"],
    hints: [
      "First cross out every row whose kind is not gold. How many rows are left?",
      "Three gold rows stay: ids 1, 3 and 5. ORDER BY weight sorts them by weight, smallest first, not by id.",
      "The weights are 7, 2 and 4. Lightest first gives id 3, then id 5, then id 1.",
    ],
    ai: {
      title: "SQL and AI helpers",
      body:
        "SQL was designed at IBM in the 1970s, building on Edgar Codd's idea of tables of records, and banks, hospitals and schools still use it every day. Today AI assistants can turn a question in plain English into SQL. They can still make mistakes, so their database account should only be allowed to read the tables they need.",
      question: "An AI helper writes and runs SQL on the school database. What access should its account have?",
      options: [
        "Full access, so it never gets stuck",
        "Read-only access to just the tables it needs",
        "The head teacher's password",
      ],
      answer: 1,
      why: "If the AI writes a wrong or harmful query, a read-only account limited to a few tables can't delete or leak the rest. Least privilege applies to programs too, not just people.",
    },
  },
  {
    kind: "code",
    title: "Silent Overwrite",
    tag: "Debug",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["dict", "string", "logic"],
    mission:
      "The ore table arrives as CSV text lines like \"3,gold,5\". The loader builds a table keyed by id, then asks where( ) for the rows with the wanted weight. Two bugs: nothing ever comes back, even though the CSV clearly has rows with that weight, and a row with a repeated id quietly replaces the first one! Find out why where( ) finds nothing and fix it. Then make id work like a real primary key: when an id is already in the table, print 'DUPLICATE id 7' (or whichever id it is) and keep the first row.",
    learn:
      "Text from a file is text: '5' == 5 is False, so convert with int( ) first. A primary key must be unique: check  id in table  before storing a row (a dict finds a key at once, with no scan of every row), or the old row is silently overwritten.",
    ...trails(
      csvMap("E", ["3,gold,5", "7,iron,5", "4,coal,2", "7,gold,8", "9,gem,5"], 5),
      csvMap("S", ["12,gem,6", "15,gold,4", "18,coal,6", "12,iron,3", "20,gem,6", "21,gold,6"], 6),
    ),
    palette: ["F", "rep", "ifelse", "fn"],
    par: 17,
    starter: DEBUG_STARTER,
    solution: DEBUG_SOLUTION,
    mustFail: [
      DEBUG_STARTER,
      // only the conversion fixed: the duplicate still overwrites without a word
      debugProg(ROW_INT, STORE_OVERWRITE),
      // only the duplicate check fixed: where( ) still compares '5' with 5
      debugProg(ROW_TEXT, STORE_CHECKED),
      // reports the duplicate but stores it anyway
      debugProg(ROW_INT, STORE_PRINT_ONLY),
    ],
    hints: [
      "Print one row after it is loaded. Is the weight 5 or '5'? Then count the rows in the CSV and the keys in table.",
      "Wrap the weight in int( ) so where( ) compares numbers with numbers. Before table[row[\"id\"]] = row, ask: is this id already in table?",
      'Use  if row["id"] in table:  print("DUPLICATE id", row["id"])  else:  table[row["id"]] = row.',
    ],
    ai: {
      title: "When two records share a key",
      body:
        "In a hospital or school database, the primary key links every record to one person. If two people end up with the same id, one person's notes can be shown on the other's file. That is a privacy breach and can lead to wrong decisions. Real databases reject a duplicate primary key instead of overwriting.",
      question: "Two students were both given id 7 and the second record silently replaced the first. What is the biggest risk?",
      options: [
        "The table uses a little less memory",
        "One student's data is lost or shown as someone else's",
        "The ids are no longer in order",
      ],
      answer: 1,
      why: "A primary key is how the system knows whose data is whose. A silent overwrite loses one record and can attach private information to the wrong person, so it must be caught and reported.",
    },
  },
  {
    kind: "code",
    title: "The Query Engine",
    tag: "Boss",
    theme: "mine",
    python: true,
    py2: true,
    py2Tags: ["dict", "lambda", "param", "string"],
    mission:
      "Boss! Build a tiny query engine. Each query is a dict with 'select' (columns), 'where' (column, operator, value; the operator is =, > or <) and 'order' (a column to sort by, smallest first). Run every query on the rocks table and print each result row's selected values, separated by spaces. A value with a quote ' in it is an attack: print REJECTED instead. The first row of the last query that finds rows gives the spot: Nano walks that many steps, turns left and mines the rock hiding the flag.",
    learn:
      "A query engine is filter, sort, then pick columns: WHERE, ORDER BY, SELECT. Never trust input: a value like gem' OR '1'='1 tries to change the query itself, so it must be rejected before it runs.",
    ...vaultMap("E", ROCKS_A, QUERIES_A),
    tests: [vaultMap("S", ROCKS_B, QUERIES_B), vaultMap("E", ROCKS_C, QUERIES_C)],
    palette: ["F", "L", "R", "M", "rep", "ifelse", "fn"],
    par: 26,
    starter: BOSS_STARTER,
    solution: bossProg(),
    mustFail: [
      // no input check: the attack value just finds nothing, and REJECTED is never printed
      bossProg({ check: "" }),
      // no ORDER BY: rows come back in table order
      bossProg({ sort: "" }),
      // ORDER BY always weight, whatever the query says
      bossProg({ sort: RUN_SORT.replace('r[q["order"]]', 'r["weight"]') }),
      // DESC instead of ASC
      bossProg({ sort: RUN_SORT.replace("])\n", "], reverse=True)\n") }),
      // SELECT * : every column printed
      bossProg({ show: '    for r in rows:\n        print(" ".join([str(r[c]) for c in r]))\n' }),
      // trusts the last query to have rows: crashes when it was rejected
      bossProg({ pick: 'for q in queries:\n    found = run(q)\nspot = found[0]["spot"]\n\n' }),
    ],
    hints: [
      "Split the job into functions: match(v, op, val) answers one comparison, and run(q) does one whole query. Start run with  col, op, val = q[\"where\"].",
      "In run: if \"'\" in str(val), print REJECTED and return []. Otherwise keep the rows that match, sort them with key=lambda r: r[q[\"order\"]], and print the selected columns joined with spaces.",
      "Loop over queries with found = run(q), and only when found is not empty set spot = found[0][\"spot\"]. Then: forward() spot times, left(), mine(), forward(), forward().",
    ],
    ai: {
      title: "SQL injection",
      body:
        "If a program glues user text straight into SQL, a value like gem' OR '1'='1 closes the quote and adds a condition that is always true, so the query returns every record. This SQL injection attack has leaked millions of records, and injection has been on the OWASP Top 10 list of web security risks for over 20 years.",
      question: "What is the safest fix that real programmers use against SQL injection?",
      options: [
        "Hide the error messages from users",
        "Parameterised queries, which send the value separately from the SQL code",
        "Give the table a secret name",
      ],
      answer: 1,
      why: "With a parameterised query the database always treats the value as data, never as part of the command. Rejecting quotes, as you did, is a useful first check, but parameters close the hole for every kind of input.",
    },
  },
];
