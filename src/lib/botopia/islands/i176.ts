// Island 176 "Firewall Fort" (Y4, island 12 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Web and application security: injection, cross-site scripting, request forgery, timing attacks, fuzzing and threat modelling
// Strands: SEC, DBG, NET. Theme: hall. Full brief: docs/botopia-islands.json ("176").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 176.
//   1. Tutorial (py2, faded-copy): The provided db_query(template, params) toy is shown beside a string-built query; convert 3 handlers and show the attack map now returns no rows.
//   2. Practice (py2, write-program): Escape < > & and quotes in user comments; print the safe page for 5 comments.
//   3. Twist (NEW_KIND:testlab, test-cases): Testlab break mode: a blacklist XSS filter removes '<script>' once; find an input that still produces a script tag.
//   4. Debug (py2, fix-bug): Password compare returns at the first mismatch (timing leak) and the form handler skips the CSRF token. Fix both.
//   5. Boss (py2, mini-project): Fuzz a command parser with 150 generated inputs from the LCG; print crashes found, fix them, then fill a STRIDE table; Nano passes the fort.
//
// Notes on how the briefs are built:
// - Tutorial: the "database" is a toy WHERE-clause reader written in py2 (given code). db_query(where, params)
//   reads the text first and drops each ? value in AFTER reading, so a value can never become code. The
//   faded copy: login( ) is already converted as the worked example; the child converts the other 3 handlers.
// - Debug: real time cannot be measured in the game, so the compare counts its work in `steps`. The given
//   timing attacker picks, digit by digit, the guess that took the most steps. The login log prints the
//   steps, so "return a == b" (no visible work) is not accepted as constant time.
// - Boss: the STRIDE table maps the security property each threat breaks to its STRIDE letter; the fort's
//   threat list (map data) is then printed through that table. Nano follows the route commands through the
//   child's fixed parser, so a parser that "never crashes" but accepts "move 12" walks Nano into the moat.
import type { LevelDef, PyData } from "../levels.ts";
import { trail, type TrailSpec } from "./trail.ts";

// ---------------------------------------------------------------- 1. Tutorial: parameterised queries

type Row = { name: string; pin: string; city: string; role: string };
type Req = string[];

/** two short side alcoves on a straight hall, so the halls look different (Nano never enters them) */
function alcoves(moves: string, at: [number, number]): TrailSpec["branches"] {
  const side: Record<string, [string, string]> = { E: ["N1", "S1"], W: ["S1", "N1"], N: ["W1", "E1"], S: ["E1", "W1"] };
  const [a, b] = side[moves[0]];
  return [
    { at: at[0], moves: a },
    { at: at[1], moves: b },
  ];
}

/** what each handler should return: an exact match on the fields, because ? values are only data */
function safeRows(table: Row[], r: Req): string[] {
  const pick = (ok: (x: Row) => boolean) => table.filter(ok).map((x) => x.name);
  switch (r[0]) {
    case "login":
      return pick((x) => x.name === r[1] && x.pin === r[2]);
    case "profile":
      return pick((x) => x.name === r[1]);
    case "city":
      return pick((x) => x.city === r[1]);
    case "staff":
      return pick((x) => x.city === r[1] && x.role === r[2]);
  }
  throw new Error(`unknown request ${r[0]}`);
}
function queryMap(moves: string, table: Row[], requests: Req[]): TrailSpec {
  const steps = moves.split(" ").reduce((n, m) => n + Number(m.slice(1)), 0);
  if (steps !== requests.length) throw new Error("tutorial map: one road block per request");
  return {
    moves,
    branches: alcoves(moves, [1, 3]),
    vars: { table: table as unknown as PyData, requests },
    out: requests.map((r) => {
      const rows = safeRows(table, r);
      return `${r[0]} -> ${rows.length ? rows.join(", ") : "no rows"}`;
    }),
  };
}

const T_DB = `# ===== toydb.py (given: a tiny database, do not change) =====
def tokens(text, params):
    out = []
    i = 0
    k = 0
    while i < len(text):
        c = text[i]
        if c == " ":
            i += 1
        elif c == "'":
            j = text.find("'", i + 1)
            if j < 0:
                raise ValueError("a quote is never closed")
            out.append(["lit", text[i + 1:j]])
            i = j + 1
        elif c == "?":
            out.append(["lit", params[k]])
            k += 1
            i += 1
        elif c == "=":
            out.append(["op", "="])
            i += 1
        else:
            j = i
            while j < len(text) and text[j] not in " ='?":
                j += 1
            out.append(["word", text[i:j].lower()])
            i = j
    return out

def value(tok, row):
    if tok[0] == "lit":
        return tok[1]
    return row[tok[1]]

def matches(toks, row):
    found = False
    group = True
    i = 0
    while i < len(toks):
        group = group and value(toks[i], row) == value(toks[i + 2], row)
        if i + 3 >= len(toks) or toks[i + 3][1] == "or":
            found = found or group
            group = True
        i += 4
    return found

def db_query(where, params):
    # the text is read first; each ? is filled in AFTER reading, so a value is data, never code
    toks = tokens(where, params)
    return [row["name"] for row in table if matches(toks, row)]`;

type QStyle = "safe" | "glue" | "strip" | "quoted";
const Q: Record<"profile" | "city" | "staff", Record<QStyle, string>> = {
  profile: {
    safe: `db_query("name = ?", [name])`,
    glue: `db_query("name = '" + name + "'", [])`,
    strip: `db_query("name = '" + name.replace("'", "") + "'", [])`,
    quoted: `db_query("name = '?'", [name])`,
  },
  city: {
    safe: `db_query("city = ?", [city])`,
    glue: `db_query("city = '" + city + "'", [])`,
    strip: `db_query("city = '" + city.replace("'", "") + "'", [])`,
    quoted: `db_query("city = '?'", [city])`,
  },
  staff: {
    safe: `db_query("city = ? and role = ?", [city, role])`,
    glue: `db_query("city = '" + city + "' and role = '" + role + "'", [])`,
    strip: `db_query("city = '" + city.replace("'", "") + "' and role = '" + role.replace("'", "") + "'", [])`,
    quoted: `db_query("city = '?' and role = '?'", [city, role])`,
  },
};
const T_MAIN = `# ===== main.py =====
for r in requests:
    if r[0] == "login":
        rows = login(r[1], r[2])
    elif r[0] == "profile":
        rows = profile(r[1])
    elif r[0] == "city":
        rows = city_list(r[1])
    else:
        rows = staff(r[1], r[2])
    print(r[0], "->", ", ".join(rows) if rows else "no rows")
    forward()`;
const tutorial = (p: QStyle, c: QStyle, s: QStyle, todo = false) => {
  const note = todo ? "    # TODO: use ? marks and a params list, like login\n" : "";
  return `${T_DB}

# ===== handlers.py (yours) =====
def login(name, pin):
    # worked example. The old, string-built line was:
    #   db_query("name = '" + name + "' and pin = '" + pin + "'", [])
    return db_query("name = ? and pin = ?", [name, pin])

def profile(name):
${note}    return ${Q.profile[p]}

def city_list(city):
${note}    return ${Q.city[c]}

def staff(city, role):
${note}    return ${Q.staff[s]}

${T_MAIN}`;
};

const HALL_A: Row[] = [
  { name: "ada", pin: "4821", city: "rome", role: "admin" },
  { name: "bo", pin: "1234", city: "oslo", role: "guard" },
  { name: "cy", pin: "9090", city: "rome", role: "guard" },
  { name: "dee", pin: "5555", city: "lima", role: "cook" },
];
const HALL_B: Row[] = [
  { name: "o'neil", pin: "2468", city: "cork", role: "guard" },
  { name: "eli", pin: "1357", city: "oslo", role: "admin" },
  { name: "fay", pin: "8642", city: "cork", role: "cook" },
  { name: "gus", pin: "3141", city: "oslo", role: "guard" },
];
const HALL_C: Row[] = [
  { name: "hana", pin: "7777", city: "kyiv", role: "guard" },
  { name: "ivo", pin: "2020", city: "pune", role: "admin" },
  { name: "jai", pin: "6060", city: "pune", role: "guard" },
];

// ---------------------------------------------------------------- 2. Practice: escaping HTML

function escapeHtml(t: string): string {
  return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
}
function wallMap(moves: string, comments: [string, string][]): TrailSpec {
  if (comments.length !== 5) throw new Error("practice map: 5 comments");
  return {
    moves,
    branches: alcoves(moves, [2, 2]),
    vars: { comments },
    out: ["<ul>", ...comments.map(([u, t]) => `<li data-user="${escapeHtml(u)}">${escapeHtml(t)}</li>`), "</ul>"],
  };
}
const ESC_LINES: Record<string, string> = {
  amp: `    text = text.replace("&", "&amp;")`,
  lt: `    text = text.replace("<", "&lt;")`,
  gt: `    text = text.replace(">", "&gt;")`,
  quot: `    text = text.replace('"', "&quot;")`,
  apos: `    text = text.replace("'", "&#x27;")`,
};
const P_MAIN = (escapeUser: boolean) => `print("<ul>")
for c in comments:
    user = ${escapeUser ? "escape(c[0])" : "c[0]"}
    print('<li data-user="' + user + '">' + escape(c[1]) + "</li>")
    forward()
print("</ul>")`;
const practice = (order: string[], escapeUser = true) =>
  `def escape(text):\n${order.map((k) => ESC_LINES[k]).join("\n")}\n    return text\n\n${P_MAIN(escapeUser)}`;
const P_GOOD = ["amp", "lt", "gt", "quot", "apos"];
const P_STARTER = `def escape(text):
    # TODO: turn & < > " and ' into &amp; &lt; &gt; &quot; and &#x27;
    return text

${P_MAIN(true)}`;

// ---------------------------------------------------------------- 4. Debug: timing leak and CSRF

type Form = { site: string; token?: string; field: string; value: string };
function gateMap(moves: string, secret: string, token: string, email: string, logins: string[], forms: Form[]): TrailSpec {
  if (secret === "0000" || secret.length !== 4 || logins.some((p) => p.length !== 4)) throw new Error("debug map: 4-digit PINs, not 0000");
  const steps = moves.split(" ").reduce((n, m) => n + Number(m.slice(1)), 0);
  if (steps !== forms.length) throw new Error("debug map: one road block per form");
  const account = { email };
  const out = logins.map((p) => `login ${p} ${p === secret ? "True" : "False"} 4 steps`);
  for (const f of forms) {
    const ok = f.token === token;
    if (ok) account.email = f.value;
    out.push(`form from ${f.site} ${ok ? "done" : "blocked"}`);
  }
  out.push("attacker locked out", `email is ${account.email}`);
  return { moves, branches: alcoves(moves, [1, 2]), vars: { secret_pin: secret, session_token: token, email, logins, forms: forms as unknown as PyData }, out };
}
const D_SAME_LEAKY = `def same(a, b):
    # compares two secrets of the same length, counting its work in steps
    global steps
    if len(a) != len(b):
        return False
    for i in range(len(a)):
        if a[i] != b[i]:
            return False
        steps += 1
    return True`;
const D_SAME_FIXED = `def same(a, b):
    # compares two secrets of the same length, counting its work in steps
    global steps
    if len(a) != len(b):
        return False
    diff = 0
    for i in range(len(a)):
        diff |= ord(a[i]) ^ ord(b[i])
        steps += 1
    return diff == 0`;
const D_SAME_EQ = `def same(a, b):
    # compares two secrets of the same length, counting its work in steps
    global steps
    return a == b`;
const D_FORM_SKIP = `def handle_form(form):
    # every form must carry this session's secret CSRF token
    if "token" in form and not same(form["token"], session_token):
        return "blocked"
    account["email"] = form["value"]
    return "done"`;
const D_FORM_FIXED = `def handle_form(form):
    # every form must carry this session's secret CSRF token
    if not same(form.get("token", ""), session_token):
        return "blocked"
    account["email"] = form["value"]
    return "done"`;
const debug = (same: string, form: string) => `# ===== gate.py (the fort's login and forms) =====
steps = 0
account = {"email": email}

${same}

def login(pin):
    global steps
    steps = 0
    return same(pin, secret_pin)

${form}

# ===== attacker.py (given: what a timing attacker does) =====
def timing_attack():
    found = ""
    for pos in range(4):
        best = "0"
        most = -1
        for d in "0123456789":
            login(found + d + "0" * (3 - pos))
            if steps > most:
                most = steps
                best = d
        found += best
    return found

# ===== main.py =====
for pin in logins:
    ok = login(pin)
    print("login", pin, ok, steps, "steps")
for form in forms:
    print("form from", form["site"], handle_form(form))
    forward()
guess = timing_attack()
if login(guess):
    print("attacker got in with", guess)
else:
    print("attacker locked out")
print("email is", account["email"])`;

// ---------------------------------------------------------------- 5. Boss: fuzz, fix, threat model

const WORDS = ["move", "turn", "jump", "move"];
const ARGS = ["", "3", "0", "12", "left", "right", "up", "x7"];
/** the game's LCG, the same as rand( ) in the program (BigInt, so no digits are lost) */
function fuzzReport(start: number) {
  let seed = BigInt(start);
  const rand = (n: number) => {
    seed = (seed * BigInt(1103515245) + BigInt(12345)) % BigInt(2147483648);
    return Number((seed / BigInt(65536)) % BigInt(n));
  };
  const crashes: Record<string, number> = {};
  for (let i = 0; i < 150; i++) {
    const parts = [WORDS[rand(4)]];
    const k = rand(3);
    for (let j = 0; j < k; j++) parts.push(ARGS[rand(8)]);
    const p = parts.join(" ").split(" ");
    let crash = "";
    if (p[0] === "move") crash = p.length < 2 ? "IndexError" : /^[0-9]+$/.test(p[1]) ? "" : "ValueError";
    else if (p[0] === "turn") crash = p.length < 2 ? "IndexError" : p[1] === "left" || p[1] === "right" ? "" : "KeyError";
    if (crash) crashes[crash] = (crashes[crash] ?? 0) + 1;
  }
  const total = Object.values(crashes).reduce((a, b) => a + b, 0);
  return [`parse_v1: ${total} crashes in 150 inputs`, ...Object.keys(crashes).sort().map((k) => `crash ${k} ${crashes[k]}`)];
}
const STRIDE: Record<string, string> = {
  authenticity: "S Spoofing",
  integrity: "T Tampering",
  "non-repudiation": "R Repudiation",
  confidentiality: "I Information disclosure",
  availability: "D Denial of service",
  authorization: "E Elevation of privilege",
};
type D = "N" | "E" | "S" | "W";
const TURN_RIGHT: Record<D, D> = { N: "E", E: "S", S: "W", W: "N" };
/** the route commands for a road, with junk commands slipped in before command number i */
function routeFor(moves: string, junk: Record<number, string>): string[] {
  const cmds: string[] = [];
  let dir = moves[0] as D;
  for (const m of moves.split(" ")) {
    const d = m[0] as D;
    if (d !== dir) cmds.push(TURN_RIGHT[dir] === d ? "turn right" : "turn left");
    dir = d;
    cmds.push(`move ${m.slice(1)}`);
  }
  const out: string[] = [];
  cmds.forEach((c, i) => {
    if (junk[i]) out.push(junk[i]);
    out.push(c);
  });
  return out;
}
function fortMap(moves: string, seed: number, threats: [string, string][], junk: Record<number, string>): TrailSpec {
  return {
    moves,
    vars: { fuzz_seed: seed, threats, route: routeFor(moves, junk) },
    out: [...fuzzReport(seed), "parse: 0 crashes in 150 inputs", ...threats.map(([t, p]) => `${STRIDE[p]}: ${t}`)],
  };
}

const B_GIVEN = `# ===== fuzzgen.py (given: inputs from the LCG) =====
seed = 1
WORDS = ["move", "turn", "jump", "move"]
ARGS = ["", "3", "0", "12", "left", "right", "up", "x7"]
TURNS = {"left": "L", "right": "R"}

def rand(n):
    global seed
    seed = (seed * 1103515245 + 12345) % 2147483648
    return seed // 65536 % n

def gen_input():
    parts = [WORDS[rand(4)]]
    for i in range(rand(3)):
        parts.append(ARGS[rand(8)])
    return " ".join(parts)

# ===== parser_v1.py (given: the old parser, keep it for the report) =====
def parse_v1(cmd):
    parts = cmd.split(" ")
    if parts[0] == "move":
        return ["move", int(parts[1])]
    if parts[0] == "turn":
        return ["turn", TURNS[parts[1]]]
    return ["skip"]`;
const B_FUZZ = (o: { reset?: boolean; stop?: boolean } = {}) => `# ===== fuzz.py (yours) =====
def fuzz(parser):
    global seed
${o.reset === false ? "" : "    seed = fuzz_seed\n"}    crashes = {}
    for i in range(150):
        cmd = gen_input()
        try:
            parser(cmd)
        except Exception as e:
            name = type(e).__name__
            crashes[name] = crashes.get(name, 0) + 1${o.stop ? "\n            break" : ""}
    return crashes`;
const B_PARSE_OK = `# ===== parser.py (yours) =====
def parse(cmd):
    parts = cmd.split()
    if len(parts) != 2:
        return ["skip"]
    if parts[0] == "move" and parts[1].isdigit() and 1 <= int(parts[1]) <= 9:
        return ["move", int(parts[1])]
    if parts[0] == "turn" and parts[1] in TURNS:
        return ["turn", TURNS[parts[1]]]
    return ["skip"]`;
const B_PARSE_TRY = `# ===== parser.py (yours) =====
def parse(cmd):
    try:
        return parse_v1(cmd)
    except Exception:
        return ["skip"]`;
const B_PARSE_NORANGE = `# ===== parser.py (yours) =====
def parse(cmd):
    parts = cmd.split()
    if len(parts) != 2:
        return ["skip"]
    if parts[0] == "move" and parts[1].isdigit():
        return ["move", int(parts[1])]
    if parts[0] == "turn" and parts[1] in TURNS:
        return ["turn", TURNS[parts[1]]]
    return ["skip"]`;
const B_STRIDE = (swap: boolean) => `# ===== threats.py (yours: the STRIDE table) =====
STRIDE = {
    "authenticity": "${swap ? "E Elevation of privilege" : "S Spoofing"}",
    "integrity": "T Tampering",
    "non-repudiation": "R Repudiation",
    "confidentiality": "I Information disclosure",
    "availability": "D Denial of service",
    "authorization": "${swap ? "S Spoofing" : "E Elevation of privilege"}",
}`;
const B_MAIN = `# ===== main.py (given) =====
def follow(route):
    for cmd in route:
        c = parse(cmd)
        if c[0] == "move":
            for i in range(c[1]):
                forward()
        elif c[0] == "turn":
            if c[1] == "L":
                left()
            else:
                right()

old = fuzz(parse_v1)
print("parse_v1:", sum(old.values()), "crashes in 150 inputs")
for name in sorted(old):
    print("crash", name, old[name])
new = fuzz(parse)
print("parse:", sum(new.values()), "crashes in 150 inputs")
for t in threats:
    print(STRIDE[t[1]] + ":", t[0])
follow(route)`;
const boss = (o: { fuzz?: string; parse?: string; swap?: boolean } = {}) =>
  `${B_GIVEN}\n\n${o.fuzz ?? B_FUZZ()}\n\n${o.parse ?? B_PARSE_OK}\n\n${B_STRIDE(o.swap ?? false)}\n\n${B_MAIN}`;
const B_STARTER = `${B_GIVEN}

# ===== fuzz.py (yours) =====
def fuzz(parser):
    # TODO: set the global seed to fuzz_seed, so every run tests the same inputs.
    # Run parser on 150 inputs from gen_input(). Catch every crash and count it
    # by its name, type(e).__name__, in a dict such as {"KeyError": 3}.
    return {}

# ===== parser.py (yours) =====
def parse(cmd):
    # TODO: never crash. A command is exactly two words: "move N" with N from 1 to 9,
    # or "turn left" / "turn right". Anything else is ["skip"].
    return parse_v1(cmd)

# ===== threats.py (yours: the STRIDE table) =====
# The six letters: S Spoofing, T Tampering, R Repudiation,
# I Information disclosure, D Denial of service, E Elevation of privilege
STRIDE = {
    "authenticity": "?",
    "integrity": "?",
    "non-repudiation": "?",
    "confidentiality": "?",
    "availability": "?",
    "authorization": "?",
}

${B_MAIN}`;

// ---------------------------------------------------------------- the island

export const ISLAND_176: LevelDef[] = [
  // ------------------------------------------------------------ 1. Tutorial: parameterised queries
  {
    kind: "code",
    title: "Placeholders, Not Glue",
    tag: "Tutorial",
    theme: "hall",
    python: true,
    py2: true,
    py2Tags: ["string", "param", "list"],
    mission:
      "Welcome to Firewall Fort! The fort's guest book glues user input straight into its database queries, so a visitor who types ' or 'a'='a can read every row. login( ) has already been converted to db_query with ? marks. Convert the other 3 handlers the same way, so the attack requests return no rows and an honest name like o'neil still works.",
    learn:
      "Never build a query by gluing text together. Write the query with ? placeholders and pass the values in a separate list: the database reads the query first, then drops each value in as plain data, so a value can never change the query. Python's real sqlite3 works the same way: cur.execute(\"SELECT * FROM users WHERE name = ?\", (name,)).",
    ...(() => {
      const main = trail(
        queryMap("E7", HALL_A, [
          ["login", "bo", "1234"],
          ["profile", "cy"],
          ["city", "rome"],
          ["profile", "' or 'a'='a"],
          ["city", "x' or role='admin"],
          ["staff", "rome", "guard"],
          ["staff", "rome", "x' or 'b'='b"],
        ]),
      );
      return {
        ...main,
        tests: [
          trail(
            queryMap("S6", HALL_B, [
              ["profile", "o'neil"],
              ["city", "cork"],
              ["login", "eli", "' or 'a'='a"],
              ["staff", "oslo", "guard"],
              ["city", "nowhere' or city='oslo"],
              ["profile", "fay"],
            ]),
          ),
          trail(
            queryMap("N5", HALL_C, [
              ["profile", "nobody' OR 'x'='x"],
              ["city", "pune"],
              ["staff", "pune", "admin"],
              ["staff", "kyiv' or 'a'='a", "cook"],
              ["login", "hana", "7777"],
            ]),
          ),
        ],
      };
    })(),
    palette: ["F", "rep", "while", "ifelse", "fn"],
    par: 65,
    starter: tutorial("glue", "glue", "glue", true),
    solution: tutorial("safe", "safe", "safe"),
    mustFail: [
      // two handlers converted, the third forgotten: its attack still leaks rows
      tutorial("safe", "safe", "glue"),
      // "sanitise" by deleting quotes: the attacks stop, but o'neil can never be found
      tutorial("strip", "strip", "strip"),
      // quotes around the ? turn it into the letter ? itself, so nothing is ever found
      tutorial("quoted", "quoted", "quoted"),
    ],
    hints: [
      "Compare login( ) with its old line in the comment. The query text has a ? where the value used to be glued in, and the values travel in a separate list.",
      "Each handler needs one ? per value and a list with the values in the same order. Do not put quotes around a ?: the database adds no quotes because the value is never read as code.",
      'profile: db_query("name = ?", [name]). city_list: db_query("city = ?", [city]). staff: db_query("city = ? and role = ?", [city, role]).',
    ],
    ai: {
      title: "Found a hole? Report it quietly",
      body:
        "Responsible (or coordinated) disclosure means you tell the owner privately, give them time to fix it, and only then talk about it in public. Google's Project Zero, for example, gives vendors 90 days before it publishes a bug. Posting a hole first puts every user at risk before a fix exists.",
      question: "You notice the school's search box shows every student when you type ' or 'a'='a. What is the responsible next step?",
      options: [
        "Post a screenshot online so everyone knows",
        "Stop testing and tell the school's IT team privately what you saw",
        "Keep trying other tricks to see how much you can read",
      ],
      answer: 1,
      why: "Report privately and stop there. Telling the owner lets them fix it before attackers learn about it, and going further than you need to would read other people's data without permission.",
    },
  },

  // ------------------------------------------------------------ 2. Practice: escaping HTML
  {
    kind: "code",
    title: "The Safe Comment Wall",
    tag: "Practice",
    theme: "hall",
    python: true,
    py2: true,
    py2Tags: ["string", "print", "param"],
    mission:
      "Visitors leave comments on the fort's wall, and one of them wrote <script>. Write escape(text) so the browser shows every character as text instead of running it: turn & < > \" and ' into &amp; &lt; &gt; &quot; and &#x27;. Then print the safe page for the 5 comments; the user name goes inside an attribute, so escape it too. Nano walks one block per comment.",
    learn:
      "Escape untrusted text for the place it goes: in HTML, turn & < > \" ' into entities. Replace & FIRST, or you will escape your own escapes a second time.",
    ...(() => {
      const main = trail(
        wallMap("E5", [
          ["mia", "Tea & cake at 5?"],
          ["evil", "<script>steal()</script>"],
          ['bo" onclick="steal()', "hi all"],
          ["cy", "It's true: 3 > 2"],
          ["dee", "Write &lt; to show <"],
        ]),
      );
      return {
        ...main,
        tests: [
          trail(
            wallMap("S5", [
              ["ola", "<b>bold</b> & proud"],
              ["x' y", "Who's there?"],
              ["pat", '<img src=x onerror="alert(1)">'],
              ['q"q', "5 > 4 & 4 > 3"],
              ["zed", "AT&T rocks"],
            ]),
          ),
          trail(
            wallMap("W5", [
              ["kim", "Nice fort!"],
              ["lou", "a<b>c"],
              ["moe's", "&amp; is how you write &"],
              ["ned", '"quoted" and \'single\''],
              ["<i>", "x > y"],
            ]),
          ),
        ],
      };
    })(),
    palette: ["F", "rep", "while", "ifelse", "fn"],
    par: 13,
    starter: P_STARTER,
    solution: practice(P_GOOD),
    mustFail: [
      // & replaced last: every &lt; it just made becomes &amp;lt;
      practice(["lt", "gt", "quot", "apos", "amp"]),
      // < and > only: a " in a user name still breaks out of the attribute
      practice(["amp", "lt", "gt"]),
      // the comment is escaped, but the user name goes into the attribute raw
      practice(P_GOOD, false),
    ],
    hints: [
      "escape(text) can use text.replace(old, new) once for each of the five characters, then return the result.",
      'Order matters: replace "&" with "&amp;" first. If you replace "<" first, its "&lt;" contains an & that you would escape again.',
      "Five lines: & to &amp;, < to &lt;, > to &gt;, \" to &quot;, ' to &#x27;. Then return text. The printing loop is already written.",
    ],
    ai: {
      title: "Where do I report it?",
      body:
        "Many websites publish a file at /.well-known/security.txt (a standard since 2022, RFC 9116) that says who to contact about security holes. Many companies also run bug bounty programs that pay finders and promise not to sue people who follow the rules and stay in scope.",
      question: "You find that a game site shows comments without escaping them. How do you find the right person to tell?",
      options: [
        "Look for its security.txt file or bug bounty page and use that contact",
        "Leave a comment with a script in it so the owner notices",
        "Message random staff members on social media with the details",
      ],
      answer: 0,
      why: "security.txt and bug bounty pages exist exactly for this: they reach the people who can fix it, privately. A live attack or a public post could hurt other users.",
    },
  },

  // ------------------------------------------------------------ 3. Twist: break the blacklist filter
  {
    kind: "testlab",
    title: "Script Slips Through",
    tag: "Twist",
    theme: "hall",
    mission:
      "Before your escape( ) went live, a guard wrote a quick filter: it deletes the text <script> from each comment and says the wall is now safe. Think like an attacker on your own test system: find ONE comment that still contains <script> after the filter has run.",
    learn:
      "A blacklist filter only blocks the exact patterns its author thought of. Deleting <script> in one pass can build a NEW <script> out of the pieces left behind. Escape the output instead of hunting for bad words.",
    heights: ["11111", "11111", "11111"],
    objects: ["E....", "...F.", ".P..."],
    mode: "break",
    spec: "clean(comment) should make a comment safe to show: the result must never contain a <script> tag.",
    claim: "clean(comment) never returns text that contains <script>.",
    signature: "clean(comment) -> str",
    domain: {
      text: "a comment of up to 24 characters from a-z, < > / ( ) and 1",
      args: [{ type: "str", minLen: 0, maxLen: 24, chars: "abcdefghijklmnopqrstuvwxyz<>/()1" }],
    },
    reference: 'def clean(comment):\n    return comment.replace("<script>", "")',
    violates: 'def violates(comment, out):\n    return "<script>" in out',
    maxCases: 5,
    parCases: 1,
    starter: [{ args: ['"<script>alert(1)</script>"'] }],
    solution: [{ args: ['"<scr<script>ipt>"'] }],
    hints: [
      "The starter comment loses its <script>, so the claim holds for it. The filter goes through the text once and never looks at what is left.",
      "What if deleting one <script> makes the letters on its left and right join together?",
      "Hide a whole <script> inside another one: <scr + <script> + ipt>. The filter deletes the middle one, and the outside pieces join up.",
    ],
    ai: {
      title: "Permission first",
      body:
        "Laws such as the UK Computer Misuse Act 1990 and the US Computer Fraud and Abuse Act make it a crime to access a computer without permission, even just out of curiosity. Security testers get written permission and a clear scope first. Your own code, a lab like this one, or a bug bounty's listed targets are fair game.",
      question: "A friend says, 'Try your filter trick on the bank's real website, it's only a test.' What do you do?",
      options: [
        "Try it, because nobody gets hurt by one comment",
        "Say no: you have no permission, so test only your own systems or a program's listed scope",
        "Try it from a friend's computer so it can't be traced to you",
      ],
      answer: 1,
      why: "Testing someone else's system without permission can be illegal even if you mean no harm. Good security work always starts with permission and a scope.",
    },
  },

  // ------------------------------------------------------------ 4. Debug: timing leak and CSRF
  {
    kind: "code",
    title: "Two Leaks in the Gate",
    tag: "Debug",
    theme: "hall",
    python: true,
    py2: true,
    py2Tags: ["string", "logic", "dict"],
    mission:
      "The fort's gate has TWO security bugs. First, same( ) stops at the first wrong digit, so a wrong PIN takes fewer steps, and the attacker at the bottom reads the PIN from the step counts. Second, handle_form( ) only checks the CSRF token when a form sends one, so a forged form with no token changes the email. Fix both. Every login must take 4 steps.",
    learn:
      "Compare secrets in constant time: always look at every character and combine the differences, so the time says nothing about the secret. In real Python, use hmac.compare_digest(a, b). Check the CSRF token on every form and treat a missing token as a wrong one.",
    ...(() => {
      const main = trail(
        gateMap("E3", "4821", "k9x2", "ada@fort.example", ["4821", "4800", "1234"], [
          { site: "fort.example", token: "k9x2", field: "email", value: "ada@new.example" },
          { site: "evil.example", field: "email", value: "thief@evil.example" },
          { site: "evil.example", token: "aaaa", field: "email", value: "x@evil.example" },
        ]),
      );
      return {
        ...main,
        tests: [
          trail(
            gateMap("S4", "0707", "zz81", "bo@fort.example", ["0700", "0707"], [
              { site: "prize.example", field: "email", value: "win@prize.example" },
              { site: "fort.example", token: "zz81", field: "email", value: "bo@home.example" },
              { site: "fort.example", token: "zz8", field: "email", value: "short@token.example" },
              { site: "prize.example", field: "email", value: "again@prize.example" },
            ]),
          ),
          trail(
            gateMap("W3", "9356", "m4m4", "cy@fort.example", ["1111", "9350", "9356", "9056"], [
              { site: "cats.example", field: "email", value: "cats@cats.example" },
              { site: "fort.example", token: "m4m4", field: "email", value: "cy@fort.example" },
              { site: "cats.example", token: "", field: "email", value: "empty@cats.example" },
            ]),
          ),
        ],
      };
    })(),
    palette: ["F", "rep", "while", "ifelse", "fn"],
    par: 44,
    starter: debug(D_SAME_LEAKY, D_FORM_SKIP),
    solution: debug(D_SAME_FIXED, D_FORM_FIXED),
    mustFail: [
      // constant-time compare fixed, CSRF hole left open
      debug(D_SAME_FIXED, D_FORM_SKIP),
      // CSRF fixed, timing leak left in
      debug(D_SAME_LEAKY, D_FORM_FIXED),
      // == hides the work: real == also stops at the first difference, and the log shows 0 steps
      debug(D_SAME_EQ, D_FORM_FIXED),
    ],
    hints: [
      "Run it and read the log: the wrong PIN 4800 takes 2 steps but 1234 takes 0, because 4800 starts with the right digits. That difference is the leak. Then look at which forms say done.",
      "In same( ), do not return inside the loop. Keep diff = 0 and add up the differences for every position, then return diff == 0. In handle_form( ), a form without a token must be blocked too.",
      'Loop body: diff |= ord(a[i]) ^ ord(b[i]) then steps += 1, and after the loop return diff == 0. Form check: if not same(form.get("token", ""), session_token): return "blocked".',
    ],
    ai: {
      title: "Do no more than you need",
      body:
        "If a test of yours really does get into someone else's account, stop at once. Do not read, copy or change their data; write down what you did and report it. In 2022 the US Department of Justice said it will not charge good-faith security research, but research is not good faith if it is used to demand money or to harm people.",
      question: "Your timing test on a bug bounty target logs you into another user's account. What now?",
      options: [
        "Download their messages as proof",
        "Log out, note exactly what you did, and report it without touching their data",
        "Change their password so the company notices the bug",
      ],
      answer: 1,
      why: "Proof only needs your steps, not the victim's data. Stopping, recording and reporting keeps the user safe and keeps you inside the rules of good-faith research.",
    },
  },

  // ------------------------------------------------------------ 5. Boss: fuzz, fix and threat model
  {
    kind: "code",
    title: "Fuzz the Fort",
    tag: "Boss",
    theme: "hall",
    python: true,
    py2: true,
    py2Tags: ["error", "dict", "string", "algo"],
    py2Limits: { ticks: 200000 },
    mission:
      "Final test of Firewall Fort! Nano crosses the fort by following route commands, but the old parser crashes on odd input. 1) Write fuzz(parser): reset the seed, run 150 inputs from the LCG and count the crashes by exception name. 2) Write parse(cmd), which never crashes: only \"move N\" (N from 1 to 9) and \"turn left/right\" count, everything else is skip. 3) Fill the STRIDE table. Then Nano passes the fort.",
    learn:
      "Fuzzing throws many generated inputs at code to find crashes; a fixed seed makes every crash easy to reproduce. Fix a parser by validating its input, not by hiding the crash. STRIDE names six kinds of threat, one for each security property they break.",
    ...(() => {
      const main = trail(
        fortMap(
          "E3 S2 E2",
          176,
          [
            ["a guest reads every row with ' or 'a'='a", "confidentiality"],
            ["an attacker reads the PIN from step counts and logs in as ada", "authenticity"],
            ["bad commands crash the parser and stop the gate", "availability"],
            ["a forged form changes ada's email", "integrity"],
            ["a guard says he never sent a command and no log exists", "non-repudiation"],
            ["a cook runs the admin-only open_vault command", "authorization"],
          ],
          { 0: "move", 2: "move 12", 4: "turn up" },
        ),
      );
      return {
        ...main,
        tests: [
          trail(
            fortMap(
              "S2 W3 S1",
              2024,
              [
                ["a comment script steals other visitors' cookies", "confidentiality"],
                ["a guest edits the price field in a request", "integrity"],
                ["a guard account calls the admin page directly", "authorization"],
                ["a stolen token lets a thief act as bo", "authenticity"],
              ],
              { 1: "move x7", 3: "move 15" },
            ),
          ),
          trail(
            fortMap(
              "N2 E4",
              31337,
              [
                ["150 requests a second fill the queue and the fort stops", "availability"],
                ["nobody can prove who deleted the guest book", "non-repudiation"],
                ["a fake login page pretends to be the fort", "authenticity"],
                ["a guest uploads a file over the guard list", "integrity"],
                ["a timing leak reveals the session token", "confidentiality"],
              ],
              { 0: "move 0", 1: "jump 3", 2: "move 12" },
            ),
          ),
        ],
      };
    })(),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 69,
    starter: B_STARTER,
    solution: boss(),
    mustFail: [
      // wraps the old parser in try/except: no crashes, but "move 12" walks Nano into the moat
      boss({ parse: B_PARSE_TRY }),
      // validates the shape but not the range of N
      boss({ parse: B_PARSE_NORANGE }),
      // forgets to reset the seed: the crash report can't be reproduced
      boss({ fuzz: B_FUZZ({ reset: false }) }),
      // stops at the first crash instead of counting them all
      boss({ fuzz: B_FUZZ({ stop: true }) }),
      // mixes up Spoofing (who you are) and Elevation of privilege (what you may do)
      boss({ swap: true }),
    ],
    hints: [
      "Do one part at a time. fuzz: global seed, then seed = fuzz_seed, a dict for crashes, and a loop of 150 with try / except Exception as e around parser(gen_input()).",
      'In the except: name = type(e).__name__ and crashes[name] = crashes.get(name, 0) + 1. parse: split the command, return ["skip"] unless there are exactly 2 words, and check the number with isdigit( ) and 1 <= n <= 9 before you use it.',
      "STRIDE by property: authenticity S Spoofing, integrity T Tampering, non-repudiation R Repudiation, confidentiality I Information disclosure, availability D Denial of service, authorization E Elevation of privilege.",
    ],
    ai: {
      title: "AI bug hunters",
      body:
        "Fuzzing at scale finds real holes: Google's OSS-Fuzz has found thousands of bugs in open-source projects, and since 2023 it has used AI to write new fuzz targets. In 2024 Google's Big Sleep AI agent found an exploitable bug in SQLite, which was fixed before it reached a release. Faster bug finding makes responsible disclosure even more important.",
      question: "Your AI fuzzer finds a crash in a popular open-source library. What should you do?",
      options: [
        "Report it privately to the maintainers with the crashing input, then wait for a fix before publishing",
        "Publish the crashing input today so everyone can protect themselves",
        "Sell the crashing input to whoever pays the most",
      ],
      answer: 0,
      why: "The maintainers need the exact input to reproduce and fix the bug. Publishing it first, or selling it, hands attackers a weapon before users have a patch.",
    },
  },
];
