// Island 159 "Request Relay" (Y3, island 8 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Review: the web stack end to end: DNS hierarchy, HTTP, REST APIs and JSON
// Strands: NET, PRG, DAT. Theme: city. Full brief: docs/botopia-islands.json ("159").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 159.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: a resolver walks root, '.th' and 'botopia.th' servers with a cache. Predict the queries made for 3 names.
//   2. Practice (py2, write-program): Map 'GET /ships/7' and 'POST /ships' to handler functions and print status codes and bodies.
//   3. Twist (py2, write-program): Write to_json and from_json for dicts of strings, ints and lists (no json module); round-trip 4 values.
//   4. Debug (py2, fix-bug): A handler returns 200 for a missing ship and builds JSON with single quotes. Fix both.
//   5. Boss (py2, mini-project): Trace one page load: DNS, HTTP request, REST handler, query, JSON response; print every hop; Nano relays the reply.
//
// How Nano moves: in the Practice Nano carries one parcel per successful (2xx) answer, so a wrong status
// code sends it too far or not far enough. From the Twist on, Nano's route travels INSIDE the JSON text
// as a list of words ("forward", "left", "right"): only a correct encoder and decoder get it home.
// In the Twist the child writes to_json and the parser; the tokenizer (the dull character-by-character
// part) is given, so the level stays about the shape of JSON rather than string scanning.
// IP addresses come from the ranges kept for documentation (192.0.2.x, 198.51.100.x, 203.0.113.x).
import type { LevelDef, PyData } from "../levels.ts";
import { trail, trails, type TrailSpec } from "./trail.ts";

type D = "N" | "E" | "S" | "W";
const DIRS = "NESW";

/** Route words for a road: the turn into each new direction, then one "forward" per block. */
function wordsFrom(moves: string, facing: D): { words: string[]; facing: D } {
  const words: string[] = [];
  let d = DIRS.indexOf(facing);
  for (const m of moves.trim().split(/\s+/)) {
    const nd = DIRS.indexOf(m[0]);
    if (nd !== d) words.push((d + 1) % 4 === nd ? "right" : "left");
    d = nd;
    for (let i = 0; i < Number(m.slice(1)); i++) words.push("forward");
  }
  return { words, facing: DIRS[d] as D };
}

/** JSON text exactly as Python's json.dumps writes it by default (", " and ": " separators). */
function jsonOf(v: PyData): string {
  if (typeof v === "string") return `"${v}"`;
  if (typeof v === "number") return String(v);
  if (typeof v === "boolean") throw new Error("no booleans in this island's JSON");
  if (Array.isArray(v)) return `[${v.map(jsonOf).join(", ")}]`;
  return `{${Object.entries(v)
    .map(([k, x]) => `${jsonOf(k)}: ${jsonOf(x)}`)
    .join(", ")}}`;
}

// ---------------------------------------------------------------- shared Python
const DRIVE_FN = 'def drive(steps):\n    for w in steps:\n        if w == "left":\n            left()\n        elif w == "right":\n            right()\n        else:\n            forward()';
const TOKENS = `def tokens(text):
    # cut JSON text into pieces: "quoted text", numbers, [ ] { }
    out = []
    i = 0
    while i < len(text):
        c = text[i]
        if c == '"':
            j = text.index('"', i + 1)
            out.append(text[i:j + 1])
            i = j + 1
        elif c.isdigit() or c == "-":
            j = i + 1
            while j < len(text) and text[j].isdigit():
                j += 1
            out.append(text[i:j])
            i = j
        elif c in "[]{}":
            out.append(c)
            i += 1
        elif c in " ,:":
            i += 1
        else:
            raise ValueError("bad JSON at " + c)
    return out`;
const TO_JSON = `def to_json(v):
    if isinstance(v, str):
        return '"' + v + '"'
    if isinstance(v, list):
        return "[" + ", ".join([to_json(x) for x in v]) + "]"
    if isinstance(v, dict):
        return "{" + ", ".join([to_json(k) + ": " + to_json(v[k]) for k in v]) + "}"
    return str(v)`;
const PARSE = (leaf = `    if t[0] == '"':\n        return t[1:-1]\n    return int(t)`) => `def parse(toks):
    t = toks.pop(0)
    if t == "[":
        out = []
        while toks[0] != "]":
            out.append(parse(toks))
        toks.pop(0)
        return out
    if t == "{":
        out = {}
        while toks[0] != "}":
            key = parse(toks)
            out[key] = parse(toks)
        toks.pop(0)
        return out
${leaf}`;
const FROM_JSON = "def from_json(text):\n    return parse(tokens(text))";
/** the JSON "library" the Debug and the Boss give the child */
const JSON_LIB = `${TOKENS}\n\n${PARSE()}\n\n${FROM_JSON}`;

// ---------------------------------------------------------------- 1. Tutorial: the DNS hierarchy
const DNS_TREE: Record<string, Record<string, string>> = {
  root: { th: "th" },
  th: { "botopia.th": "botopia.th", "school.th": "school.th" },
  "botopia.th": { "www.botopia.th": "203.0.113.5", "api.botopia.th": "203.0.113.9" },
  "school.th": { "www.school.th": "198.51.100.4", "maps.school.th": "198.51.100.30" },
};

// ---------------------------------------------------------------- 2. Practice: REST routes
interface Req {
  method: string;
  path: string;
  body: string;
}
const get = (id: number): Req => ({ method: "GET", path: `/ships/${id}`, body: "" });
const post = (name: string, path = "/ships"): Req => ({ method: "POST", path, body: name });
const other = (method: string, id: number): Req => ({ method, path: `/ships/${id}`, body: "" });

function restMap(dir: D, names: string[], requests: Req[]): TrailSpec {
  const ships: Record<string, string> = {};
  names.forEach((n, i) => (ships[String(i + 1)] = n));
  const live = { ...ships };
  const out: string[] = [];
  let ok = 0;
  for (const r of requests) {
    const parts = r.path.split("/");
    let status: number, body: string;
    if (r.method === "GET" && parts.length === 3) {
      if (parts[2] in live) [status, body] = [200, live[parts[2]]];
      else [status, body] = [404, `no ship ${parts[2]}`];
    } else if (r.method === "POST" && parts.length === 2) {
      const id = String(Object.keys(live).length + 1);
      live[id] = r.body;
      [status, body] = [201, `/ships/${id}`];
    } else [status, body] = [405, "method not allowed"];
    out.push(`${r.method} ${r.path} ${status} ${body}`);
    if (status < 300) ok++;
  }
  return {
    moves: `${dir}${ok}`,
    branches: [{ at: 1, moves: dir === "E" || dir === "W" ? "N1" : "E1" }],
    vars: { ships, requests: requests as unknown as PyData },
    out,
  };
}
const REST_HANDLERS = (getBody: string) => `def get_ship(ship_id):
${getBody}

def post_ship(name):
    ship_id = str(len(ships) + 1)
    ships[ship_id] = name
    return 201, "/ships/" + ship_id`;
const GET_OK = '    if ship_id in ships:\n        return 200, ships[ship_id]\n    return 404, "no ship " + ship_id';
const ROUTE_OK = `def route(req):
    parts = req["path"].split("/")
    if req["method"] == "GET" and len(parts) == 3:
        return get_ship(parts[2])
    if req["method"] == "POST" and len(parts) == 2:
        return post_ship(req["body"])
    return 405, "method not allowed"`;
const REST_MAIN = 'for req in requests:\n    status, body = route(req)\n    print(req["method"], req["path"], status, body)\n    if status < 300:\n        forward()';
const rest = (getBody = GET_OK, route = ROUTE_OK) => `${REST_HANDLERS(getBody)}\n\n${route}\n\n${REST_MAIN}`;

// ---------------------------------------------------------------- 3. Twist: JSON both ways
/** four parcels; Nano's road is cut into four pieces and each parcel carries one piece as "steps" */
function jsonMap(moves: string, parcels: Array<Record<string, PyData>>): TrailSpec {
  const words = wordsFrom(moves, moves.trim()[0] as D).words;
  const n = parcels.length;
  const values = parcels.map((p, i) => {
    const steps = words.slice(Math.floor((i * words.length) / n), Math.floor(((i + 1) * words.length) / n));
    if (!steps.length) throw new Error("every parcel needs at least one step");
    return { ...p, steps };
  });
  return { moves, vars: { parcels: values }, out: values.map((v) => `${jsonOf(v)} True`) };
}
const TWIST_MAIN = "for v in parcels:\n    text = to_json(v)\n    back = from_json(text)\n    print(text, back == v)\n    drive(back[\"steps\"])";
const twist = (toJson = TO_JSON, leaf?: string) =>
  `${DRIVE_FN}\n\n${TOKENS}\n\n${toJson}\n\n${PARSE(leaf)}\n\n${FROM_JSON}\n\n${TWIST_MAIN}`;

// ---------------------------------------------------------------- 4. Debug: two API bugs
function debugMap(ships: Array<[string, string, string]>, asks: string[]): TrailSpec {
  // ships: [id, name, road piece]; each asked ship that exists drives its piece of the road, in ask order
  const records: Record<string, PyData> = {};
  const roads: Record<string, string> = {};
  for (const [id, name, road] of ships) roads[id] = road;
  let facing = roads[asks.find((a) => a in roads)!].trim()[0] as D;
  const out: string[] = [];
  const driven: string[] = [];
  // the record's steps depend on which way Nano faces when it is fetched, so build them in ask order
  for (const id of asks) {
    if (!(id in roads)) {
      const body = jsonOf({ error: `no ship ${id}` });
      out.push(`404 ${body}`, `client: no ship ${id}`);
      continue;
    }
    const w = wordsFrom(roads[id], facing);
    facing = w.facing;
    driven.push(roads[id]);
    const name = ships.find((s) => s[0] === id)![1];
    records[id] = { name, steps: w.words };
    out.push(`200 ${jsonOf(records[id])}`);
  }
  // ships that are never asked for still sit in the table
  for (const [id, name] of ships) if (!(id in records)) records[id] = { name, steps: ["forward", "left", "forward"] };
  return { moves: driven.join(" "), vars: { ships: records, asks }, out };
}
const GET_SHIP = (missing: string, found: string) => `def get_ship(ship_id):
    status = 200
    if ship_id in ships:
        body = ${found}
    else:
${missing}
        body = to_json({"error": "no ship " + ship_id})
    return status, body`;
const MISSING_OK = "        status = 404";
const MISSING_BUG = "        # the ship is not in the table";
const FOUND_OK = "to_json(ships[ship_id])";
const FOUND_BUG = "str(ships[ship_id])";
const CLIENT = `for ship_id in asks:
    status, body = get_ship(ship_id)
    print(status, body)
    data = from_json(body)
    if status == 200:
        drive(data["steps"])
    else:
        print("client:", data["error"])`;
const debugProg = (missing: string, found: string) => `${DRIVE_FN}\n\n${JSON_LIB}\n\n${TO_JSON}\n\n${GET_SHIP(missing, found)}\n\n${CLIENT}`;

// ---------------------------------------------------------------- 5. Boss: one page load, every hop
interface Row {
  id: number;
  name: string;
  road: string;
}
interface BossSpec {
  start: D;
  /** ip -> table -> rows (each row's road is the piece Nano drives when that row comes back) */
  db: Record<string, Record<string, Row[]>>;
  visits: string[];
}
function bossMap(b: BossSpec): TrailSpec {
  const cache: Record<string, string> = {};
  const out: string[] = [];
  const moves: string[] = [];
  let facing = b.start;
  // build the rows' steps in visit order (they depend on Nano's facing); rows never fetched get a decoy
  const steps = new Map<Row, string[]>();
  for (const url of b.visits) {
    const cut = url.indexOf("/");
    const host = url.slice(0, cut),
      path = url.slice(cut);
    const parts = host.split(".");
    let server = "root";
    let asked = 0;
    for (let i = parts.length - 1; i >= 0; i--) {
      const zone = parts.slice(i).join(".");
      if (!(zone in cache)) {
        asked++;
        cache[zone] = DNS_TREE[server][zone];
      }
      server = cache[zone];
    }
    out.push(`dns ${host} ${server} asked ${asked}`, `GET ${path} HTTP/1.1`);
    const [, table, id] = path.split("/");
    const rows = b.db[server][table].filter((r) => r.id === Number(id));
    out.push(`SELECT * FROM ${table} WHERE id = ${id} -> ${rows.length}`);
    if (rows.length) {
      const w = wordsFrom(rows[0].road, facing);
      facing = w.facing;
      moves.push(rows[0].road);
      steps.set(rows[0], w.words);
      out.push(`200 ${jsonOf({ id: rows[0].id, name: rows[0].name, steps: w.words })}`);
    } else out.push(`404 ${jsonOf({ error: `no ${table} ${id}` })}`);
  }
  const db: Record<string, Record<string, PyData>> = {};
  for (const [ip, tables] of Object.entries(b.db)) {
    db[ip] = {};
    for (const [t, rows] of Object.entries(tables))
      db[ip][t] = rows.map((r) => ({ id: r.id, name: r.name, steps: steps.get(r) ?? ["right", "forward", "forward"] }));
  }
  return { moves: moves.join(" "), vars: { dns: DNS_TREE, db, visits: b.visits }, out };
}
const RESOLVE = (fresh: string) => `def resolve(host):
    parts = host.split(".")
    server = "root"
    asked = 0
    for i in reversed(range(len(parts))):
        zone = ".".join(parts[i:])
        if ${fresh}:
            asked += 1
            cache[zone] = dns[server][zone]
        server = cache[zone]
    print("dns", host, server, "asked", asked)
    return server`;
const HANDLE = (match: string, missing = '    if len(rows) == 0:\n        return 404, to_json({"error": "no " + table + " " + parts[2]})\n', reply = "to_json(rows[0])") => `def handle(ip, request):
    method, path, version = request.split(" ")
    parts = path.split("/")
    table = parts[1]
    rows = [r for r in db[ip][table] if ${match}]
    print("SELECT * FROM", table, "WHERE id =", parts[2], "->", len(rows))
${missing}    return 200, ${reply}`;
const BOSS_MAIN = `for url in visits:
    cut = url.find("/")
    ip = resolve(url[:cut])
    request = "GET " + url[cut:] + " HTTP/1.1"
    print(request)
    status, body = handle(ip, request)
    print(status, body)
    data = from_json(body)
    if status == 200:
        drive(data["steps"])`;
const bossProg = (fresh = "zone not in cache", handle = HANDLE('r["id"] == int(parts[2])')) =>
  `cache = {}\n\n${DRIVE_FN}\n\n${JSON_LIB}\n\n${TO_JSON}\n\n${RESOLVE(fresh)}\n\n${handle}\n\n${BOSS_MAIN}`;

export const ISLAND_159: LevelDef[] = [
  // ------------------------------------------------------------ 1. Tutorial (predict)
  {
    kind: "predict",
    title: "Who Do You Ask?",
    tag: "Tutorial",
    theme: "city",
    mission:
      "Welcome to Request Relay, where every message in the city gets passed along! Before Nano can visit a website, a resolver must turn its name into an IP address. It starts at the root, which only knows who runs '.th'. The th server knows who runs 'botopia.th', and that server knows the full name. Answers are cached, so a server is only asked once per zone. Type the three lines the program prints.",
    learn:
      "DNS is a hierarchy read from right to left: root, then the top-level domain (.th), then the domain's own server. A resolver caches every answer, so later names under the same domain skip the servers it already knows.",
    view: "py2",
    program: `servers = {
    "root": {"th": "th"},
    "th": {"botopia.th": "botopia.th", "school.th": "school.th"},
    "botopia.th": {"www.botopia.th": "203.0.113.5", "api.botopia.th": "203.0.113.9"},
    "school.th": {"www.school.th": "198.51.100.4"},
}
cache = {}

def resolve(name):
    parts = name.split(".")
    server = "root"
    asked = []
    for i in reversed(range(len(parts))):
        zone = ".".join(parts[i:])
        if zone not in cache:
            asked.append(server)
            cache[zone] = servers[server][zone]
        server = cache[zone]
    print(name, "asked:", " ".join(asked))
    return server

for name in ["www.botopia.th", "api.botopia.th", "www.school.th"]:
    resolve(name)`,
    ask: "output",
    ...trail({ moves: "E2 N2 E3" }),
    hints: [
      "The loop reads each name from the right: first the zone 'th', then 'botopia.th', then the full name. A server goes into asked only when its zone is NOT in the cache yet.",
      "The first name finds an empty cache, so it asks root, then th, then botopia.th. After that, the cache knows 'th' and 'botopia.th'.",
      "Line 1 is 'www.botopia.th asked: root th botopia.th'. For api.botopia.th only the last step is new, so only one server is asked. For www.school.th the cache still knows 'th', but not 'school.th'.",
    ],
    ai: {
      title: "Your resolver sees your list",
      body:
        "Every name your device looks up goes to a DNS resolver, usually run by your internet provider or a public service. Together, those names form a list of the sites and apps you use. Some resolvers promise to delete logs quickly; others keep or sell them. Encrypted DNS (DNS over HTTPS) hides the names from the Wi-Fi network, but the resolver still sees them.",
      question: "Who can always see the full list of names your device looks up?",
      options: ["Only you", "The DNS resolver your device uses", "The root servers"],
      answer: 1,
      why: "The resolver does the whole walk for you, so it sees every name. Root and .th servers only see the part they are asked about, and caching means they see even less. Choosing a resolver is choosing who holds that list.",
    },
  },
  // ------------------------------------------------------------ 2. Practice
  {
    kind: "code",
    title: "Routes to the Docks",
    tag: "Practice",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["dict", "string", "param", "tuple"],
    mission:
      "Nano runs the harbour's ship API. ships maps an id (as text) to a ship's name. Write the handlers: GET /ships/<id> returns 200 and the name, or 404 and 'no ship <id>'. POST /ships adds the request body as a new ship with id len(ships) + 1 and returns 201 and '/ships/<new id>'. route(req) picks the handler from the method AND the shape of the path; anything else gets 405 'method not allowed'. Nano drives one block for every 2xx answer, so a wrong status code stops it in the wrong place.",
    learn:
      "REST names resources with paths (/ships is the collection, /ships/7 is one ship) and actions with methods (GET reads, POST creates). The status code tells the client what happened: 200 OK, 201 Created, 404 Not Found, 405 Method Not Allowed.",
    ...trails(
      restMap("E", ["Comet", "Nova", "Lark", "Orbit", "Pip", "Wren"], [get(2), post("Kite"), get(7), get(9), other("DELETE", 2)]),
      restMap("S", ["Vega", "Juno", "Atlas"], [post("Mira"), post("Sol"), get(5), other("PUT", 1), get(6), get(1)]),
      restMap("N", ["Echo", "Flint", "Gale", "Haze"], [get(4), get(0), other("DELETE", 4), post("Ray", "/ships/3"), post("Ray"), get(5)]),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 20,
    starter: `def get_ship(ship_id):
    # 200 and the name, or 404 and "no ship " + ship_id
    return 404, "not written yet"

def post_ship(name):
    # new id = len(ships) + 1 (as text); store the name; 201 and "/ships/" + id
    return 404, "not written yet"

def route(req):
    # split req["path"] on "/": "/ships/7" gives ["", "ships", "7"]
    # GET with 3 parts -> get_ship, POST with 2 parts -> post_ship, else 405
    return 405, "method not allowed"

${REST_MAIN}`,
    solution: rest(),
    mustFail: [
      // forgets the 404: a missing id crashes the server with a KeyError
      rest("    return 200, ships[ship_id]"),
      // routes on the path only, so DELETE /ships/2 reads the ship instead of being refused
      rest(
        GET_OK,
        'def route(req):\n    parts = req["path"].split("/")\n    if len(parts) == 3:\n        return get_ship(parts[2])\n    if req["method"] == "POST":\n        return post_ship(req["body"])\n    return 405, "method not allowed"',
      ),
      // answers every success with 200, even when something was created
      rest(GET_OK, ROUTE_OK).replace("return 201,", "return 200,"),
    ],
    hints: [
      'req["path"].split("/") gives ["", "ships", "7"] for one ship and ["", "ships"] for the collection. The method is in req["method"].',
      "get_ship checks 'if ship_id in ships' before reading it. post_ship makes the id with str(len(ships) + 1). route checks the method and the number of parts together.",
      'route: if req["method"] == "GET" and len(parts) == 3: return get_ship(parts[2])   then   if req["method"] == "POST" and len(parts) == 2: return post_ship(req["body"])   else return 405, "method not allowed"',
    ],
    ai: {
      title: "When an API shares too much",
      body:
        "Until 2015, Facebook's API let an app read data about the friends of the people who used it. One quiz app, installed by about 270,000 people, collected data on up to 87 million users. It reached Cambridge Analytica, which used it for political ads. Most of those people never used the app at all.",
      question: "Whose permission should an app need before it reads your data through an API?",
      options: ["Your friend's, if they used the app", "Yours", "Only the API company's"],
      answer: 1,
      why: "Your friend can agree for their own data, not for yours. Facebook closed the friends' data API in 2015 and limited its APIs further after the scandal came out in 2018. Laws like the GDPR require a clear reason, such as your consent, before anyone uses your personal data.",
    },
  },
  // ------------------------------------------------------------ 3. Twist
  {
    kind: "code",
    title: "Pack It as Text",
    tag: "Twist",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["recursion", "string", "dict", "list"],
    mission:
      "APIs send data as JSON text, and Nano's route travels inside it! There is no json module here, so write your own. to_json(v) turns a dict, list, text or whole number into text like {\"ship\": \"Comet\", \"crates\": [3, 12]}: double quotes, ', ' between items and ': ' after each key. tokens(text) is given: it cuts JSON text into pieces. Write parse(toks), which rebuilds the value from those pieces. Each parcel must come back equal to how it left.",
    learn:
      "JSON is a text format for data: objects {\"key\": value}, arrays [a, b], \"strings\" in double quotes, and numbers. Writing it is a recursive walk over the value; reading it back is a recursive parser that takes one piece at a time.",
    ...trails(
      jsonMap("E2 S2 E2 N1", [
        { ship: "Comet", id: 7 },
        { dock: "Nano's pier", crates: [3, 12, 40] },
        { note: "fragile", temp: -4 },
        { tags: ["red", "blue"], extra: [] },
      ]),
      jsonMap("S3 W2 S2", [
        { crew: ["Ada", "Lin", "Kai"] },
        { id: 12, weight: 250 },
        { cargo: { kind: "books", boxes: 9 } },
        { from: "Bangkok", to: "Chiang Mai" },
      ]),
      jsonMap("N2 E3 N2 W1", [
        { msg: "it's late", codes: [-1, 0, 1] },
        { ship: "Wren", id: 4 },
        { grid: [[1, 2], [3, 4]] },
        { done: "no", left: 2 },
      ]),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 64,
    starter: `${DRIVE_FN}

${TOKENS}

def to_json(v):
    # text -> "text" in double quotes; list -> [a, b]; dict -> {"k": v, ...}; number -> str(v)
    return ""

def parse(toks):
    # take the first piece with toks.pop(0)
    # "[" -> read values until "]"; "{" -> read key, value pairs until "}"
    # '"text"' -> the text without its quotes; anything else -> int(...)
    return None

${FROM_JSON}

${TWIST_MAIN}`,
    solution: twist(),
    mustFail: [
      // Python's own text for a dict is not JSON: single quotes
      twist("def to_json(v):\n    return str(v)"),
      // the quick fix for that: swap the quotes. It breaks on text with an apostrophe in it
      twist("def to_json(v):\n    return str(v).replace(\"'\", '\"')"),
      // puts quotes round numbers too, so 7 comes back as the text "7"
      twist(TO_JSON.replace("    return str(v)", "    return '\"' + str(v) + '\"'")),
      // the parser forgets numbers: it only strips quotes, so -4 stays the text "-4"
      twist(TO_JSON, "    return t.replace('\"', \"\")"),
    ],
    hints: [
      "Both functions are recursive. to_json(v) asks isinstance(v, str), isinstance(v, list) and isinstance(v, dict), and calls itself for every item inside. parse calls itself for every value inside a [ ] or { }.",
      'to_json: a list is "[" + ", ".join([to_json(x) for x in v]) + "]", and a dict joins to_json(k) + ": " + to_json(v[k]) for k in v. parse: after "[" keep calling parse(toks) while toks[0] != "]", then pop the "]".',
      'parse: t = toks.pop(0). For "{": out = {}; while toks[0] != "}": key = parse(toks) then out[key] = parse(toks); then toks.pop(0) and return out. For a quoted piece return t[1:-1], otherwise return int(t).',
    ],
    ai: {
      title: "Take your data with you",
      body:
        "Under the EU's GDPR (Article 20), you can ask a service for the personal data you gave it, in a structured, commonly used and machine-readable format, and have it sent to another service. Exports are often JSON. Google Takeout and Facebook's 'Download your information' are examples.",
      question: "Why does the law ask for a machine-readable format like JSON, not just a printed report?",
      options: [
        "So another app can read the data and you can actually move it there",
        "Because JSON is impossible for hackers to read",
        "Because printed reports are not allowed in Europe",
      ],
      answer: 0,
      why: "Portability means you can leave a service and take your data with you. A shared format like JSON or CSV lets a new app load it, so you are not locked in. JSON is plain text: it gives no protection by itself.",
    },
  },
  // ------------------------------------------------------------ 4. Debug
  {
    kind: "code",
    title: "Two Lies in One Reply",
    tag: "Debug",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["error", "dict", "string"],
    mission:
      "The ship API has two bugs, and the client app keeps crashing. The client and the JSON code are correct, so both bugs are in get_ship. Run it, read each error, and fix get_ship so that every status code tells the truth and every body is real JSON. Then Nano can drive the steps inside each reply.",
    learn:
      "A reply must not lie: its status code has to match what happened (404 when the resource is missing), and its body has to be valid JSON. str(a_dict) gives Python's own text with single quotes, which JSON does not allow.",
    ...trails(
      debugMap([["7", "Comet", "E2"], ["3", "Nova", "S2"], ["5", "Pip", "E1"]], ["7", "9", "3", "5"]),
      debugMap([["2", "Vega", "S1 W2"], ["8", "Juno", "W1 S1"], ["4", "Sol", "E2"]], ["2", "6", "8"]),
      debugMap([["1", "Echo", "N1"], ["6", "Haze", "N2 E2"]], ["5", "1", "4", "6"]),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 75,
    starter: debugProg(MISSING_BUG, FOUND_BUG),
    solution: debugProg(MISSING_OK, FOUND_OK),
    mustFail: [
      // only the status fixed: the body is still Python text, not JSON
      debugProg(MISSING_OK, FOUND_BUG),
      // only the JSON fixed: the missing ship still says 200, so the client looks for steps that are not there
      debugProg(MISSING_BUG, FOUND_OK),
    ],
    hints: [
      "Press Run and read the error. 'bad JSON at ...' means a body is not JSON. A KeyError for 'steps' means the client got a 200 with no ship in it.",
      "Look at get_ship. status starts at 200: which branch should change it? And which function in the file turns a dict into real JSON text?",
      "In the else branch, add status = 404 before the body line. In the if branch, build the body with to_json(ships[ship_id]) instead of str(ships[ship_id]).",
    ],
    ai: {
      title: "Change the number, see someone else's data",
      body:
        "The top risk in the OWASP API Security Top 10 (2023) is broken object level authorization. An API checks that you are logged in, but not that the record is yours. Change /orders/1041 to /orders/1042 in a request and you get a stranger's order, address and all. Real apps have leaked millions of records this way.",
      question: "A logged-in user asks for /ships/8, which belongs to another company. What should the API do?",
      options: [
        "Send it: the user is logged in",
        "Check who owns ship 8 and refuse if it is not theirs",
        "Send it, but only if the id is a real number",
      ],
      answer: 1,
      why: "Being logged in proves who you are, not what you may see. Every handler must check that the record belongs to the caller, and answer 403 or 404 if not, so data stays with the people who own it.",
    },
  },
  // ------------------------------------------------------------ 5. Boss
  {
    kind: "code",
    title: "One Click, Every Hop",
    tag: "Boss",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["dict", "string", "recursion", "comp", "param"],
    mission:
      "Follow one page load all the way. For each url in visits: resolve(host) walks the DNS tree (dns) with the cache and prints 'dns host ip asked N'. The main loop sends 'GET path HTTP/1.1'. handle(ip, request) splits the request, runs the query on db[ip][table] for the row whose id matches, prints the SQL line, and replies 200 with the row as JSON, or 404 with {\"error\": \"no <table> <id>\"}. The client decodes the reply and Nano relays it by driving its steps.",
    learn:
      "One click uses the whole stack: DNS (root, top-level domain, then the domain's server, with a cache) finds the IP, HTTP carries the request, a REST handler maps the path to a table and an id, the database query finds the row, and JSON carries the answer back to the client.",
    ...trails(
      bossMap({
        start: "E",
        db: {
          "203.0.113.9": { ships: [{ id: 7, name: "Comet", road: "E3" }, { id: 3, name: "Nova", road: "E2 S1" }, { id: 5, name: "Pip", road: "W1" }] },
          "198.51.100.30": { docks: [{ id: 2, name: "North Pier", road: "E2 N1" }] },
        },
        visits: ["api.botopia.th/ships/7", "api.botopia.th/ships/9", "maps.school.th/docks/2", "api.botopia.th/ships/3"],
      }),
      bossMap({
        start: "S",
        db: {
          "203.0.113.9": { ships: [{ id: 1, name: "Vega", road: "S2" }, { id: 4, name: "Juno", road: "E2 S1" }] },
          "203.0.113.5": { pages: [{ id: 1, name: "Home", road: "S1 E1" }, { id: 2, name: "News", road: "E1" }] },
        },
        visits: ["www.botopia.th/pages/1", "api.botopia.th/ships/4", "api.botopia.th/ships/1", "www.botopia.th/pages/8"],
      }),
      bossMap({
        start: "N",
        db: {
          "198.51.100.4": { maps: [{ id: 3, name: "Old Town", road: "N2 E1" }] },
          "198.51.100.30": { docks: [{ id: 6, name: "South Pier", road: "E2 N1" }, { id: 2, name: "North Pier", road: "W3" }] },
        },
        visits: ["maps.school.th/docks/4", "www.school.th/maps/3", "maps.school.th/docks/6"],
      }),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 91,
    starter: `cache = {}

${DRIVE_FN}

${JSON_LIB}

def to_json(v):
    # your encoder from Pack It as Text
    return str(v)

def resolve(host):
    # walk the zones right to left: "th", then "school.th", then "maps.school.th"
    # ask dns[server][zone] only when the zone is not cached; count the servers asked
    # print("dns", host, ip, "asked", count) and return the ip
    return "0.0.0.0"

def handle(ip, request):
    # split the request line, then the path: "/ships/7" -> table "ships", id "7"
    # rows = the rows of db[ip][table] whose "id" equals the id (careful: text vs number!)
    # print("SELECT * FROM", table, "WHERE id =", id, "->", len(rows))
    # reply 200 and the row as JSON, or 404 and {"error": "no " + table + " " + id}
    return 404, "{}"

${BOSS_MAIN}`,
    solution: bossProg(),
    mustFail: [
      // no cache: every visit walks the tree from the root again
      bossProg("True"),
      // compares the id in the path (text) with the row's id (a number): never a match, every reply is 404
      bossProg("zone not in cache", HANDLE('r["id"] == parts[2]')),
      // Python text instead of JSON in the reply
      bossProg("zone not in cache", HANDLE('r["id"] == int(parts[2])', undefined, "str(rows[0])")),
      // forgets the 404: a missing row crashes the handler with an IndexError
      bossProg("zone not in cache", HANDLE('r["id"] == int(parts[2])', "")),
    ],
    hints: [
      "Build it in pieces, reusing the island: resolve is the Tutorial's walk with a counter, to_json is your Twist encoder, and handle is a REST route plus one query.",
      'resolve: for i in reversed(range(len(parts))): zone = ".".join(parts[i:]). If the zone is not in cache, count it and store dns[server][zone]. Then server = cache[zone]. handle: the path splits into ["", table, id].',
      'handle: rows = [r for r in db[ip][table] if r["id"] == int(parts[2])]   then print the SELECT line   then if len(rows) == 0: return 404, to_json({"error": "no " + table + " " + parts[2]})   else return 200, to_json(rows[0])',
    ],
    ai: {
      title: "Open banking: your data, their API",
      body:
        "Since 2018, rules such as the EU's PSD2 and the UK's Open Banking make banks offer secure APIs. With your consent, a licensed app, such as a budgeting app, can read your transactions directly, without your password. You can take that permission back at any time.",
      question: "Would you let a budgeting app read every payment you make through your bank's API?",
      options: ["Yes, it could help me save", "No, my payments say too much about me", "Only if I can see and cancel exactly what it reads"],
      answer: -1,
      whyEach: [
        "Many people find these apps useful. The app still learns a lot: where you shop, eat and travel, and when.",
        "A fair choice. Payment records can reveal health, religion or habits, so keeping them private is a real protection.",
        "This is the idea behind consent in open banking: clear scopes, a time limit and a button to revoke access.",
      ],
      why: "The data is yours, and APIs make it easy to move. Good rules give you the choice, show exactly what is shared, and let you take it back.",
    },
  },
];
