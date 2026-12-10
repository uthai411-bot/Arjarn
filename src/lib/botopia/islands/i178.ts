// Island 178 "Diploma Docks" (Y4, island 14 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Final-year project in Nano's Town: choose a track, write a spec, build, test, evaluate and present
// Strands: DES, PRG, DBG, SEC, IMP, AI. Theme: harbor. Full brief: docs/botopia-islands.json ("178").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 178.
//   1. Tutorial (NEW_KIND:testlab, test-cases): Choose a track (route-planning service, secure chat relay, learning tutor). Testlab kill mode: write cases for 6 success criteria that kill every mutant.
//   2. Practice (NEW_KIND:project, write-program): Project kind: define module interfaces and stubs; the read-only grader checks signatures and the first unit tests.
//   3. Twist (NEW_KIND:project, refactor-to-par): Profile with step counts, replace a slow part with the right algorithm or index, and keep every test green within the budget.
//   4. Debug (NEW_KIND:project, fix-bug): Seeded issues in the track (one injection, one crash on bad input). Find and fix both; hidden attack maps must print BLOCKED.
//   5. Boss (NEW_KIND:project, mini-project): Finish the track, print every success criterion as MET or NOT MET, and choose answers for a short reflection on the AI card. Nano sails Botopia's whole archipelago to the graduation flag.
//
// Adaptations (the engine has no "project" kind, no track picker and no read-only files):
// - The island follows ONE track, the secure chat relay ("Harbor Relay"), so every level builds on the last
//   one. The other two tracks are named in the Tutorial mission as the paths the class did not pick.
// - A "project" is a larger py2 level. Its "files" are sections of one program, marked with comment banners
//   such as  # ===== grader.py (given: do not change) =====. The given grader is the read-only part: the
//   output check makes it a real rule, because every given check must still print "ok".
// - Practice: the grader checks each interface with hasattr( ) and calls every method with the agreed
//   inputs (a wrong signature raises TypeError and stops the run). The Router is a stub that raises
//   NotImplementedError: it only has to exist.
// - Twist: profiling is a step counter in the router plus a performance test in the grader ("within
//   budget": at most one step per station per message). The starter's all-paths search is correct but
//   blows the budget on the small map and runs out of ticks on the big one; breadth-first search fits.
// - Debug: the hidden attack maps are the extra test maps; they use other commands (WIPE) and inject
//   through the address field, so only "reject any frame with a ; in it" passes everywhere.
// - Boss: the reflection is the AI card (an opinion question with a note for each choice).
import type { LevelDef, PyData } from "../levels.ts";
import { grid, trail, type TrailSpec } from "./trail.ts";

// ---------------------------------------------------------------- shared pieces

const CHECK = `def check(name, got, want):
    if got == want:
        print("ok", name)
    else:
        print("FAIL", name, got, want)`;

/** the relay's frame format "sender>to:body", decoded like the finished Codec does */
function decodeFrame(frame: string): [string, string, string] | null {
  const c = frame.indexOf(":");
  if (c < 0) return null;
  const head = frame.slice(0, c);
  const body = frame.slice(c + 1);
  const a = head.indexOf(">");
  if (a < 0) return null;
  return [head.slice(0, a), head.slice(a + 1), body];
}

/** fewest-hop route by breadth-first search (neighbours in list order) */
function bfs(links: Record<string, string[]>, a: string, b: string): string[] | null {
  const prev = new Map<string, string | null>([[a, null]]);
  const queue = [a];
  while (queue.length) {
    const here = queue.shift()!;
    if (here === b) {
      const path: string[] = [];
      for (let p: string | null = here; p !== null; p = prev.get(p)!) path.unshift(p);
      return path;
    }
    for (const n of links[here] ?? []) if (!prev.has(n)) prev.set(n, here), queue.push(n);
  }
  return null;
}

// ---------------------------------------------------------------- 2. Practice: interfaces and stubs

const P_UNIT = ["interface Codec", "interface Mailbox", "interface Router", "encode", "decode", "colon in body", "no arrow", "no colon", "count", "empty box"].map((t) => `ok ${t}`);

function practiceMap(dir: "E" | "S" | "N" | "W", jetty: "N" | "S" | "E" | "W", frames: string[], stations: string[]): TrailSpec {
  const box = new Map<string, number>();
  let rejected = 0;
  for (const f of frames) {
    const m = decodeFrame(f);
    if (!m) rejected++;
    else box.set(m[1], (box.get(m[1]) ?? 0) + 1);
  }
  const delivered = frames.length - rejected;
  return {
    moves: `${dir}${delivered}`,
    branches: [{ at: 1, moves: `${jetty}1` }],
    vars: { frames, stations },
    out: [...P_UNIT, `delivered ${delivered} rejected ${rejected}`, ...stations.map((s) => `${s} ${box.get(s) ?? 0}`)],
  };
}

const P_GRADER = `# ===== grader.py (given: do not change) =====
${CHECK}

def interface(name, cls, methods):
    missing = [m for m in methods if not hasattr(cls, m)]
    check("interface " + name, missing, [])

def grade():
    interface("Codec", Codec, ["encode", "decode"])
    interface("Mailbox", Mailbox, ["put", "count"])
    interface("Router", Router, ["route"])
    c = Codec()
    check("encode", c.encode("ana", "bo", "hi"), "ana>bo:hi")
    check("decode", c.decode("ana>bo:hi"), ["ana", "bo", "hi"])
    check("colon in body", c.decode("ana>bo:at 9:30"), ["ana", "bo", "at 9:30"])
    check("no arrow", c.decode("ana bo:hi"), None)
    check("no colon", c.decode("ana>bo hi"), None)
    m = Mailbox()
    m.put("bo", "hi")
    m.put("bo", "yo")
    check("count", m.count("bo"), 2)
    check("empty box", m.count("cy"), 0)`;

const P_MAIN = `# ===== main.py (given: do not change) =====
grade()
codec = Codec()
box = Mailbox()
rejected = 0
for frame in frames:
    msg = codec.decode(frame)
    if msg is None:
        rejected += 1
    else:
        box.put(msg[1], msg[2])
delivered = len(frames) - rejected
print("delivered", delivered, "rejected", rejected)
for s in stations:
    print(s, box.count(s))
for i in range(delivered):
    forward()`;

const P_DECODE_OK = `    def decode(self, frame):
        if ":" not in frame:
            return None
        head, body = frame.split(":", 1)
        if ">" not in head:
            return None
        sender, to = head.split(">", 1)
        return [sender, to, body]`;
const P_DECODE_SPLIT = `    def decode(self, frame):
        if ":" not in frame:
            return None
        head, body = frame.split(":")
        if ">" not in head:
            return None
        sender, to = head.split(">", 1)
        return [sender, to, body]`;
const P_COUNT_OK = "        return len(self.boxes.get(to, []))";
const P_COUNT_KEY = "        return len(self.boxes[to])";
const P_ROUTER = `# ===== router.py (yours: a stub until the next sprint) =====
class Router:
    def route(self, a, b):
        raise NotImplementedError("route comes in sprint 2")`;

const practice = (o: { decode?: string; count?: string; router?: boolean } = {}) => `${P_GRADER}

# ===== codec.py (yours) =====
class Codec:
    def encode(self, sender, to, body):
        return sender + ">" + to + ":" + body

${o.decode ?? P_DECODE_OK}

# ===== mailbox.py (yours) =====
class Mailbox:
    def __init__(self):
        self.boxes = {}

    def put(self, to, body):
        if to not in self.boxes:
            self.boxes[to] = []
        self.boxes[to].append(body)

    def count(self, to):
${o.count ?? P_COUNT_OK}
${o.router === false ? "" : `\n${P_ROUTER}\n`}
${P_MAIN}`;

const P_STARTER = `${P_GRADER}

# ===== codec.py (yours) =====
class Codec:
    def encode(self, sender, to, body):
        # TODO: the frame text "sender>to:body"
        return ""

    def decode(self, frame):
        # TODO: [sender, to, body], or None when the frame has no ":" or no ">" before it.
        # Split at the FIRST ":" only, because a body may contain ":" too.
        return None

# ===== mailbox.py (yours) =====
class Mailbox:
    def __init__(self):
        self.boxes = {}    # station -> list of bodies

    def put(self, to, body):
        # TODO: keep the body in the box for station "to"
        pass

    def count(self, to):
        # TODO: how many bodies are in that box (0 for a box nobody used yet)
        return 0

# ===== router.py (yours) =====
# TODO: class Router with one method, route(self, a, b), that will give the list of
# stations from a to b. Not this sprint: write a stub that raises NotImplementedError,
# so the interface exists for the other teams.

${P_MAIN}`;

// ---------------------------------------------------------------- 3. Twist: profile and replace the router

type Links = Record<string, string[]>;
/** a grid of relay stations named A1, A2, ... (rows A, B, C...), minus the cut cables, plus a cut-off station */
function gridNet(rows: number, cols: number, cut: string[]): Links {
  const name = (r: number, c: number) => `${"ABCDEF"[r]}${c + 1}`;
  const gone = new Set(cut.flatMap((e) => [e, e.split("-").reverse().join("-")]));
  const links: Links = {};
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const here = name(r, c);
      links[here] = [];
      for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
        const rr = r + dr,
          cc = c + dc;
        if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) continue;
        const there = name(rr, cc);
        if (!gone.has(`${here}-${there}`)) links[here].push(there);
      }
    }
  links.Fog = [];
  return links;
}
const T_UNIT = ["one hop", "shortest", "same place", "cut off"].map((t) => `ok ${t}`);
function twistMap(dir: "E" | "S" | "N" | "W", jetty: "N" | "S" | "E" | "W", links: Links, messages: Array<[string, string]>): TrailSpec {
  let hops = 0,
    longest = 0,
    lost = 0;
  for (const [a, b] of messages) {
    const p = bfs(links, a, b);
    if (!p) lost++;
    else {
      hops += p.length - 1;
      longest = Math.max(longest, p.length - 1);
    }
  }
  const budget = Object.keys(links).length * messages.length;
  return {
    moves: `${dir}${longest}`,
    branches: [{ at: 1, moves: `${jetty}1` }],
    vars: { links: links as unknown as PyData, messages, budget },
    out: [...T_UNIT, `${messages.length} messages, ${hops} hops, longest ${longest}, ${lost} cut off`, "ok within budget"],
  };
}

const T_HEAD = `from collections import deque

steps = {"route": 0}

# ===== grader.py (given: do not change) =====
${CHECK}

def router_tests():
    r = Router({"a": ["b"], "b": ["a", "c", "d"], "c": ["b", "d"], "d": ["b", "c", "e"], "e": ["d"], "z": []})
    check("one hop", r.route("a", "b"), ["a", "b"])
    check("shortest", r.route("a", "e"), ["a", "b", "d", "e"])
    check("same place", r.route("c", "c"), ["c"])
    check("cut off", r.route("a", "z"), None)

def budget_test():
    # the performance test: at most one step per station for each message
    if steps["route"] <= budget:
        print("ok within budget")
    else:
        print("FAIL within budget:", steps["route"], "steps, budget", budget)`;

const T_MAIN = `# ===== main.py (given: do not change) =====
router_tests()
steps["route"] = 0
router = Router(links)
hops = 0
longest = 0
lost = 0
for m in messages:
    path = router.route(m[0], m[1])
    if path is None:
        lost += 1
    else:
        hops += len(path) - 1
        longest = max(longest, len(path) - 1)
print(f"{len(messages)} messages, {hops} hops, longest {longest}, {lost} cut off")
budget_test()
for i in range(longest):
    forward()`;

/** the sprint-1 router: tries every simple path and keeps the shortest (right answers, far too many steps) */
const T_ALLPATHS = `# ===== router.py (yours) =====
class Router:
    def __init__(self, links):
        self.links = links

    def route(self, a, b):
        self.best = None
        self.explore(a, b, [a])
        return self.best

    def explore(self, here, goal, path):
        steps["route"] += 1    # profile: one step per station visited
        if here == goal:
            if self.best is None or len(path) < len(self.best):
                self.best = list(path)
            return
        for nxt in self.links[here]:
            if nxt not in path:
                path.append(nxt)
                self.explore(nxt, goal, path)
                path.pop()`;

/** breadth-first search; `take` is how the next station leaves the waiting line, `none` what a cut-off route gives */
const T_BFS = (take: "popleft()" | "pop()" = "popleft()", none = "None") => `# ===== router.py (yours) =====
class Router:
    def __init__(self, links):
        self.links = links

    def route(self, a, b):
        prev = {a: None}
        queue = deque([a])
        while queue:
            here = queue.${take}
            steps["route"] += 1    # profile: one step per station visited
            if here == b:
                path = []
                while here is not None:
                    path.append(here)
                    here = prev[here]
                path.reverse()
                return path
            for nxt in self.links[here]:
                if nxt not in prev:
                    prev[nxt] = here
                    queue.append(nxt)
        return ${none}`;
const twist = (router: string) => `${T_HEAD}\n\n${router}\n\n${T_MAIN}`;

// ---------------------------------------------------------------- 4. Debug: injection and a crash

function debugMap(dir: "E" | "S" | "N" | "W", jetty: "N" | "S" | "E" | "W", frames: string[]): TrailSpec {
  const out: string[] = [];
  let sent = 0;
  for (const f of frames) {
    const m = decodeFrame(f);
    if (!m || f.includes(";")) out.push(`BLOCKED ${f}`);
    else {
      out.push(`deliver ${m[1]} ${m[2]}`);
      sent++;
    }
  }
  return { moves: `${dir}${sent}`, branches: [{ at: 2, moves: `${jetty}1` }], vars: { frames }, out };
}

const D_DISPATCH = `# ===== dispatcher.py (given: do not change) =====
inbox = []

def run_commands(line):
    for cmd in line.split(";"):
        parts = cmd.split(" ", 2)
        if parts[0] == "SEND":
            inbox.append(parts[1])
            print("deliver", parts[1], parts[2])
        elif parts[0] == "OPEN":
            print("SEA GATE OPENED")
        elif parts[0] == "WIPE":
            inbox.clear()
            print("LOG WIPED")`;
const D_DECODE_BUG = `def decode(frame):
    head, body = frame.split(":", 1)
    sender, to = head.split(">", 1)
    return [sender, to, body]`;
const D_DECODE_OK = `def decode(frame):
    if ":" not in frame:
        return None
    head, body = frame.split(":", 1)
    if ">" not in head:
        return None
    sender, to = head.split(">", 1)
    return [sender, to, body]`;
/** the guard line(s) at the top of handle( ); "" = no guard (the seeded bug) */
const D_GUARD = {
  none: "",
  ok: `    if msg is None or ";" in frame:
        print("BLOCKED", frame)
        return
`,
  crashOnly: `    if msg is None:
        print("BLOCKED", frame)
        return
`,
  bodyOnly: `    if msg is None or ";" in msg[2]:
        print("BLOCKED", frame)
        return
`,
  denyOpen: `    if msg is None or "OPEN" in frame:
        print("BLOCKED", frame)
        return
`,
};
const D_MAIN = `# ===== main.py (given: do not change) =====
for frame in frames:
    handle(frame)
for i in range(len(inbox)):
    forward()`;
const debug = (decode: string, guard: string) => `${D_DISPATCH}

# ===== relay.py (yours: the security review found two problems here) =====
${decode}

def handle(frame):
    msg = decode(frame)
${guard}    run_commands("SEND " + msg[1] + " " + msg[2])

${D_MAIN}`;

// ---------------------------------------------------------------- 5. Boss: the whole track

/** the game's toy hash, the same sum as toy_hash( ) in the program */
function toyHash(text: string): number {
  let h = 7;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) % 1000003;
  return h;
}
interface BossSpec {
  /** the archipelago: '#' water, '.' sea lane, capital letters are relay islands (H = Home, G = Grad) */
  rows: string[];
  names: Record<string, string>;
  dir: "N" | "E" | "S" | "W";
  edges: Array<[string, string]>;
  /** island names with no cable at all (they are in links, but nobody can reach them) */
  lonely: string[];
  keys: Record<string, string>;
  /** frame, and who really signed it (a different key than the sender's = a forgery) */
  inbox: Array<[string, string]>;
}
function bossMap(b: BossSpec) {
  const ports: Record<string, PyData> = {};
  b.rows.forEach((r, z) => [...r].forEach((c, x) => b.names[c] && (ports[b.names[c]] = [x, z])));
  const links: Links = {};
  for (const n of Object.values(b.names)) links[n] = [];
  for (const n of b.lonely) links[n] = [];
  for (const [p, q] of b.edges) {
    if (!ports[p] || !ports[q]) throw new Error(`boss map: unknown island ${p} or ${q}`);
    links[p].push(q);
    links[q].push(p);
    const [ax, az] = ports[p] as number[],
      [cx, cz] = ports[q] as number[];
    if (ax !== cx && az !== cz) throw new Error(`boss map: ${p}-${q} is not a straight lane`);
    for (let x = Math.min(ax, cx); x <= Math.max(ax, cx); x++)
      for (let z = Math.min(az, cz); z <= Math.max(az, cz); z++) if (b.rows[z][x] === "#") throw new Error(`boss map: ${p}-${q} crosses water`);
  }
  const out: string[] = [];
  const inbox: PyData[] = [];
  const attacks: string[] = [];
  let real = 0,
    sent = 0;
  let grad = false;
  for (const [frame, signer] of b.inbox) {
    const m = decodeFrame(frame);
    const sig = toyHash((b.keys[signer] ?? "zz") + frame);
    inbox.push([frame, sig]);
    const ok = m && m[2].length >= 1 && m[2].length <= 12 && !frame.includes(";") && b.keys[m[0]] !== undefined && toyHash(b.keys[m[0]] + frame) === sig;
    if (!ok) {
      out.push(`BLOCKED ${frame}`);
      attacks.push(frame);
      continue;
    }
    real++;
    const p = bfs(links, "Home", m![1]);
    if (!p) out.push(`NO ROUTE ${m![1]}`);
    else {
      out.push(`SENT ${m![1]} hops ${p.length - 1}`);
      sent++;
      if (m![1] === "Grad") grad = true;
    }
  }
  if (!grad) throw new Error("boss map: the graduation message must get through");
  out.push("C1 every attack blocked MET", `C2 every real message sent ${sent === real ? "MET" : "NOT MET"}`, "C3 graduation message sent MET");
  const rows = b.rows.map((r) => r.replace(/[A-Z]/g, (c) => (c === "H" ? "S" : c === "G" ? "F" : ".")));
  return grid(rows, b.dir, { vars: { keys: b.keys, inbox, attacks, links: links as unknown as PyData, ports }, out });
}

const B_GIVEN = `# ===== given.py (do not change) =====
from collections import deque

def toy_hash(text):
    # a toy signature for this game: real relays use HMAC-SHA256 or digital signatures
    h = 7
    for ch in text:
        h = (h * 31 + ord(ch)) % 1000003
    return h

def report(name, ok):
    if ok:
        print(name, "MET")
    else:
        print(name, "NOT MET")

def face(d):
    while facing() != d:
        right()

def sail(a, b):
    dx = ports[b][0] - ports[a][0]
    dz = ports[b][1] - ports[a][1]
    if dx > 0:
        face("E")
    elif dx < 0:
        face("W")
    elif dz > 0:
        face("S")
    else:
        face("N")
    for i in range(abs(dx) + abs(dz)):
        forward()`;
const B_CODEC = (o: { len?: string; semi?: string } = {}) => `# ===== codec.py (C1: yours) =====
def decode(frame):
    if ":" not in frame:
        return None
    head, body = frame.split(":", 1)
    if ">" not in head:
        return None
    sender, to = head.split(">", 1)
    return [sender, to, body]

def valid(frame, body):
    return ${o.len ?? "1 <= len(body) <= 12"} and ${o.semi ?? '";" not in frame'}`;
const B_AUTH_OK = `# ===== auth.py (C1: yours) =====
def signed(sender, frame, sig):
    return sender in keys and toy_hash(keys[sender] + frame) == sig`;
const B_AUTH_NONE = `# ===== auth.py (C1: yours) =====
def signed(sender, frame, sig):
    return sender in keys`;
const B_ROUTE = (take: "popleft()" | "pop()") => `# ===== router.py (C2: yours) =====
def route(a, b):
    prev = {a: None}
    queue = deque([a])
    while queue:
        here = queue.${take}
        if here == b:
            path = []
            while here is not None:
                path.append(here)
                here = prev[here]
            path.reverse()
            return path
        for nxt in links[here]:
            if nxt not in prev:
                prev[nxt] = here
                queue.append(nxt)
    return None`;
const B_MAIN_TOP = `# ===== main.py =====
blocked = []
real = 0
routed = 0
sent = {}
for item in inbox:
    frame = item[0]
    msg = decode(frame)
    if msg is None or not valid(frame, msg[2]) or not signed(msg[0], frame, item[1]):
        blocked.append(frame)
        print("BLOCKED", frame)
        continue
    real += 1
    path = route("Home", msg[1])
    if path is None:
        print("NO ROUTE", msg[1])
    else:
        routed += 1
        sent[msg[1]] = path
        print("SENT", msg[1], "hops", len(path) - 1)`;
const B_REPORT = (honest: boolean) => `report("C1 every attack blocked", all(f in blocked for f in attacks))
report("C2 every real message sent", ${honest ? "routed == real" : "True"})
report("C3 graduation message sent", "Grad" in sent)`;
const B_SAIL = `path = sent["Grad"]
for i in range(len(path) - 1):
    sail(path[i], path[i + 1])`;
const boss = (o: { codec?: string; auth?: string; take?: "popleft()" | "pop()"; honest?: boolean } = {}) =>
  `${B_GIVEN}\n\n${o.codec ?? B_CODEC()}\n\n${o.auth ?? B_AUTH_OK}\n\n${B_ROUTE(o.take ?? "popleft()")}\n\n${B_MAIN_TOP}\n${B_REPORT(o.honest ?? true)}\n${B_SAIL}`;
const B_STARTER = `${B_GIVEN}

# ===== codec.py (C1: yours) =====
def decode(frame):
    # TODO: your Practice decoder: [sender, to, body], or None for a broken frame
    return None

def valid(frame, body):
    # TODO: a body of 1 to 12 characters (the Tutorial spec), and no ";" anywhere in the frame (the Debug fix)
    return False

# ===== auth.py (C1: yours) =====
def signed(sender, frame, sig):
    # TODO: keys[sender] is the sender's secret key. The frame is genuine when
    # toy_hash(key + frame) equals sig. An unknown sender is never genuine.
    return False

# ===== router.py (C2: yours) =====
def route(a, b):
    # TODO: your Twist router as a function: fewest hops from a to b through links, or None
    return None

${B_MAIN_TOP}
# TODO: evaluate honestly with report(name, ok), using exactly these names:
#   "C1 every attack blocked": is every frame in attacks in your blocked list?
#   "C2 every real message sent": did every real (not blocked) message get a route (routed == real)?
#   "C3 graduation message sent": is "Grad" in sent?
${B_SAIL}`;

const KEYS_A = { ana: "k7", bo: "x2", cy: "m9", nano: "gr4d" };
const ARCH_A: BossSpec = {
  rows: ["H..A..B", ".##.##.", "C..D..G"],
  names: { H: "Home", A: "Gull", B: "Bay", C: "Cove", D: "Mill", G: "Grad" },
  dir: "E",
  edges: [
    ["Home", "Gull"],
    ["Gull", "Bay"],
    ["Home", "Cove"],
    ["Cove", "Mill"],
    ["Gull", "Mill"],
    ["Mill", "Grad"],
    ["Bay", "Grad"],
  ],
  lonely: ["Fog"],
  keys: KEYS_A,
  inbox: [
    ["ana>Bay:fish at 9:30", "ana"],
    ["eve>Mill:hi;OPEN gate", "eve"],
    ["bo>Fog:are you ok", "bo"],
    ["cy>Mill:hello", "bo"],
    ["bo>Cove:", "bo"],
    ["nano>Grad:graduate!", "nano"],
  ],
};
const ARCH_B: BossSpec = {
  rows: ["H...A...B", ".###.###.", "C...D...E", ".###.###.", "J...K...G"],
  names: { H: "Home", A: "Gull", B: "Bay", C: "Cove", D: "Mill", E: "Reef", J: "Pier", K: "Fort", G: "Grad" },
  dir: "S",
  edges: [
    ["Home", "Gull"],
    ["Gull", "Bay"],
    ["Home", "Cove"],
    ["Bay", "Reef"],
    ["Cove", "Mill"],
    ["Mill", "Reef"],
    ["Cove", "Pier"],
    ["Pier", "Fort"],
    ["Fort", "Grad"],
    ["Reef", "Grad"],
  ],
  lonely: ["Fog"],
  keys: { dee: "q1", eli: "w5", fay: "z8", nano: "gr4d" },
  inbox: [
    ["dee>Reef:nets mended", "dee"],
    ["eli>Fort:a message longer", "eli"],
    ["mal>Bay:free fish", "dee"],
    ["fay>Mill x;WIPE log:hey", "fay"],
    ["eli>Pier:twelve chars", "eli"],
    ["dee Bay:lost arrow", "dee"],
    ["nano>Grad:hello world", "nano"],
  ],
};
const ARCH_C: BossSpec = {
  rows: ["B..A..H", ".##.##.", "C..D..E", ".#####.", "G.....K"],
  names: { B: "Bay", A: "Gull", H: "Home", C: "Cove", D: "Mill", E: "Reef", G: "Grad", K: "Fort" },
  dir: "W",
  edges: [
    ["Home", "Gull"],
    ["Gull", "Bay"],
    ["Home", "Reef"],
    ["Gull", "Mill"],
    ["Mill", "Reef"],
    ["Bay", "Cove"],
    ["Cove", "Mill"],
    ["Cove", "Grad"],
    ["Reef", "Fort"],
    ["Fort", "Grad"],
  ],
  lonely: ["Fog", "Rock"],
  keys: { gus: "p3", hal: "t6", nano: "gr4d" },
  inbox: [
    ["gus>Cove:boat is late", "gus"],
    ["hal>Bay:ok;SEND eve keys", "hal"],
    ["gus>Mill:see you", "hal"],
    ["nano>Grad:i made it", "nano"],
    ["hal>Fort:fort calling", "hal"],
    ["hal>Cove:no colon here", "hal"],
  ],
};

// ---------------------------------------------------------------- the island

export const ISLAND_178: LevelDef[] = [
  // ------------------------------------------------------------ 1. Tutorial: spec and acceptance tests
  {
    kind: "testlab",
    title: "Pick a Track, Write the Spec",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "Welcome to Diploma Docks, the last island of Botopia! Your final project has three tracks: a route-planning service, a secure chat relay or a learning tutor. Your class picked the secure chat relay. The client's spec for accept( ) has 6 success criteria, and six robot coders each broke a different one. Write acceptance tests that catch all six.",
    learn:
      "A project starts with a spec and its acceptance tests. Give every success criterion its own test that breaks only that criterion, and test right on the edges: exactly 12 characters, exactly 5 hops.",
    heights: ["111111", "111111", "111111"],
    objects: ["E.....", "...F..", ".P...."],
    mode: "kill",
    spec:
      "accept(body, hops, signed) is True when the relay may pass a message on. C1: the body is not empty. C2: the body has at most 12 characters. C3: the body has no ; anywhere (it separates commands). C4: hops is at least 1. C5: hops is at most 5. C6: the message is signed.",
    signature: "accept(body, hops, signed) -> bool",
    domain: {
      text: "a body of 0 to 16 small letters, spaces or ;, a hop count from 0 to 9, and True or False",
      args: [
        { type: "str", minLen: 0, maxLen: 16, chars: "abcdefghijklmnopqrstuvwxyz ;" },
        { type: "int", min: 0, max: 9, edges: [0, 1, 5, 6] },
        { type: "bool" },
      ],
    },
    reference:
      'def accept(body, hops, signed):\n    if body == "" or len(body) > 12:\n        return False\n    if ";" in body:\n        return False\n    if hops < 1 or hops > 5:\n        return False\n    return signed',
    mutants: [
      {
        code: 'def accept(body, hops, signed):\n    if len(body) > 12:\n        return False\n    if ";" in body:\n        return False\n    if hops < 1 or hops > 5:\n        return False\n    return signed',
        hint: "One robot forgot C1. Send an empty body with a good hop count and a signature.",
      },
      {
        code: 'def accept(body, hops, signed):\n    if body == "" or len(body) >= 12:\n        return False\n    if ";" in body:\n        return False\n    if hops < 1 or hops > 5:\n        return False\n    return signed',
        hint: "One robot is off by one on C2. Try a body of exactly 12 characters.",
      },
      {
        code: 'def accept(body, hops, signed):\n    if body == "" or len(body) > 12:\n        return False\n    if body.startswith(";"):\n        return False\n    if hops < 1 or hops > 5:\n        return False\n    return signed',
        hint: "One robot only looks for ; at the very start. Put the ; in the middle of the body.",
      },
      {
        code: 'def accept(body, hops, signed):\n    if body == "" or len(body) > 12:\n        return False\n    if ";" in body:\n        return False\n    if hops < 0 or hops > 5:\n        return False\n    return signed',
        hint: "One robot lets a message with 0 hops through. Test hops = 0.",
      },
      {
        code: 'def accept(body, hops, signed):\n    if body == "" or len(body) > 12:\n        return False\n    if ";" in body:\n        return False\n    if hops < 1 or hops > 6:\n        return False\n    return signed',
        hint: "One robot is off by one on C5. Test the first hop count that is too many.",
      },
      {
        code: 'def accept(body, hops, signed):\n    if body == "" or len(body) > 12:\n        return False\n    if ";" in body:\n        return False\n    if hops < 1 or hops > 5:\n        return False\n    return True',
        hint: "One robot never checks C6. Send a good message that is not signed.",
      },
    ],
    maxCases: 8,
    parCases: 6,
    starter: [{ args: ['"hi bo"', "2", "True"], want: "True" }],
    solution: [
      { args: ['""', "2", "True"], want: "False" },
      { args: ['"twelve chars"', "2", "True"], want: "True" },
      { args: ['"hi;wipe"', "2", "True"], want: "False" },
      { args: ['"hi bo"', "0", "True"], want: "False" },
      { args: ['"hi bo"', "6", "True"], want: "False" },
      { args: ['"hi bo"', "2", "False"], want: "False" },
    ],
    hints: [
      "The starter test sends an ordinary good message. Every robot gets that right, so it catches nobody. A useful test breaks just ONE criterion.",
      "Start from the good message (\"hi bo\", 2, True) and change one thing per test. Two robots are off by one, so for C2 and C5 test the exact edge.",
      'Try ("", 2, True) False, ("twelve chars", 2, True) True, ("hi;wipe", 2, True) False, ("hi bo", 0, True) False, ("hi bo", 6, True) False and ("hi bo", 2, False) False.',
    ],
    ai: {
      title: "Many careers, one toolkit",
      body:
        "Computing graduates become software engineers, security analysts, data scientists, machine learning engineers, game developers, teachers and researchers. The tracks look different, but they share a toolkit: write a clear spec, test it, build in small steps and explain your work to other people.",
      question: "Which skill from this level would help you in every one of those careers?",
      options: [
        "Knowing one programming language very well",
        "Turning a vague request into clear, testable criteria",
        "Typing very fast",
      ],
      answer: 1,
      why: "Languages and tools change every few years, but every career needs someone who can say exactly what success means and check it. That is what a spec with acceptance tests does.",
    },
  },

  // ------------------------------------------------------------ 2. Practice: architecture, interfaces and stubs
  {
    kind: "code",
    title: "Interfaces First",
    tag: "Practice",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["class", "module", "string"],
    mission:
      "Sprint 1 of the Harbor Relay! The team agreed on three modules: Codec turns messages into frames, Mailbox keeps them, and Router will plan routes later. The grader is read-only: it checks that each interface exists and runs the first unit tests. Write Codec and Mailbox, and a Router stub. Nano carries each good frame one pier block.",
    learn:
      "Design the architecture as modules with agreed interfaces: names, inputs and outputs. A stub keeps an interface in place before the real code exists, so other teams can build against it.",
    ...(() => {
      const main = trail(
        practiceMap("E", "N", ["ana>dock:hello", "bo>mill:fish at 9:30", "bad frame", "cy>dock:ok", "dee mill:hi"], ["dock", "mill"]),
      );
      return {
        ...main,
        tests: [
          trail(practiceMap("S", "E", ["eli>reef:nets mended", "fay>dock:see you", "gus>reef:tide at 6:15", "hal>reef:", "no arrow:here"], ["dock", "reef"])),
          trail(
            practiceMap("N", "W", ["ida>mill:ready", "jo>fort:ok", "kai-fort:hi", "lu>mill:a:b:c", "mo>mill:bye", "nia>fort no colon"], ["mill", "fort", "dock"]),
          ),
        ],
      };
    })(),
    palette: ["F", "rep", "while", "ifelse", "fn"],
    par: 62,
    starter: P_STARTER,
    solution: practice(),
    mustFail: [
      // no Router stub: the grader cannot find the interface the next sprint depends on
      practice({ router: false }),
      // splits at every ":" so a body like "at 9:30" breaks the frame
      practice({ decode: P_DECODE_SPLIT }),
      // a box nobody used yet makes count( ) crash with a KeyError
      practice({ count: P_COUNT_KEY }),
    ],
    hints: [
      "Start with the class names and methods the grader asks for, even if the bodies are tiny. A Router stub is just one method whose body is  raise NotImplementedError(\"...\").",
      'decode: return None if ":" is not in the frame; split at the first ":" with frame.split(":", 1); return None if ">" is not in the head; then split the head at ">". Mailbox keeps a dict from station to a list of bodies.',
      "count(to) is len(self.boxes.get(to, [])), so an unused box gives 0. encode(sender, to, body) returns sender + \">\" + to + \":\" + body.",
    ],
    ai: {
      title: "Teams build to interfaces",
      body:
        "Big systems such as the Linux kernel are built by thousands of developers from many companies. They can work at the same time because each part has a clear interface. Agreeing the interfaces first, then filling in stubs, is a normal skill in any software engineering job.",
      question: "Why did your team write the Router stub now, before anyone knows how routing will work?",
      options: [
        "So other modules and tests can already use its name and inputs",
        "Because stubs make the program faster",
        "So nobody has to write the router later",
      ],
      answer: 0,
      why: "A stub fixes the contract early. Other teams can build and test against route(a, b) today, and the real code can be swapped in later without changing them.",
    },
  },

  // ------------------------------------------------------------ 3. Twist: profile, then the right algorithm
  {
    kind: "code",
    title: "Too Many Paths",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["graph", "algo", "class"],
    mission:
      "Sprint 2: the router from last week tries EVERY path and keeps the shortest. Its answers are right, but the grader's new performance test fails, and on the big relay network Nano runs out of time. Read the profile line, then replace the router with an algorithm that visits each station at most once per message. Every unit test must stay green.",
    learn:
      "Profile first: count the steps, then fix the slow part with the right algorithm. Trying every path grows exponentially with the network; breadth-first search visits each station once, so its cost grows only with the size of the network.",
    ...(() => {
      const main = trail(
        twistMap("E", "S", gridNet(3, 3, []), [
          ["A1", "C3"],
          ["A3", "C1"],
          ["B2", "A1"],
          ["A1", "Fog"],
        ]),
      );
      return {
        ...main,
        tests: [
          trail(
            twistMap("S", "E", gridNet(5, 6, ["B2-B3", "C4-D4", "D1-D2", "A5-B5"]), [
              ["A1", "E6"],
              ["E1", "A6"],
              ["C3", "A1"],
              ["B6", "E2"],
              ["D4", "Fog"],
            ]),
          ),
          trail(
            twistMap("N", "W", gridNet(4, 4, ["A2-B2", "B3-C3", "C1-C2"]), [
              ["A1", "D4"],
              ["D1", "A4"],
              ["B2", "C3"],
            ]),
          ),
        ],
      };
    })(),
    palette: ["F", "rep", "while", "ifelse", "fn"],
    par: 56,
    starter: twist(T_ALLPATHS),
    solution: twist(T_BFS()),
    mustFail: [
      // the old router: correct routes, but every simple path is tried, so the budget (and the big map) fails
      twist(T_ALLPATHS),
      // hides the profile line instead of fixing the router: the budget test passes, but the big map still runs out of time
      twist(T_ALLPATHS.replace('        steps["route"] += 1    # profile: one step per station visited\n', "")),
      // takes the NEWEST station from the line (a stack): fast, but the routes are not the shortest
      twist(T_BFS("pop()")),
      // a cut-off station gives an empty list instead of None: the unit test "cut off" fails
      twist(T_BFS("popleft()", "[]")),
    ],
    hints: [
      "Run it and read the FAIL line: the old router makes far more steps than the budget. explore( ) walks every possible path, and a grid of stations has a huge number of paths.",
      "Use breadth-first search: prev = {a: None} remembers how you reached each station, and a deque is the waiting line. Take stations from the FRONT with popleft( ), and add each neighbour only if it is not in prev yet.",
      "When here == b, walk back: path = []; while here is not None: path.append(here); here = prev[here]. Then path.reverse( ) and return it. If the line empties first, return None. Keep the steps line inside the loop.",
    ],
    ai: {
      title: "Learning never stops",
      body:
        "Breadth-first search was published by Edward F. Moore in 1959 to find routes through mazes, and it still runs inside network and game software today. Languages and frameworks change every few years, but ideas like this last a whole career. That is why good engineers keep learning both new tools and old foundations.",
      question: "You start a job where the team uses a language you have never seen. What is the best plan?",
      options: [
        "Refuse to work until they switch to Python",
        "Learn the new syntax and reuse what you know: specs, tests, algorithms and profiling",
        "Copy code from the internet without understanding it",
      ],
      answer: 1,
      why: "Your foundations travel with you. A new language is mostly new spelling for ideas you already know, so you can be useful quickly and keep learning as you go.",
    },
  },

  // ------------------------------------------------------------ 4. Debug: security and failure review
  {
    kind: "code",
    title: "The Gate Opener",
    tag: "Debug",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["string", "error", "module"],
    mission:
      "Security review! An attacker hid a command inside a message, and the sea gate opened. Then one broken frame made the whole relay crash. relay.py turns every frame into commands for the dispatcher. Fix both problems in relay.py: a frame that cannot be decoded, or that has a ; anywhere in it, must print BLOCKED and the frame. Hidden attack maps will test your fix.",
    learn:
      "Never glue untrusted text into a command. Reject input that breaks the format (here, any ;) in EVERY field, and handle bad input without crashing. Blocking one bad word is not enough, because attackers simply use another one.",
    ...(() => {
      const main = trail(debugMap("E", "N", ["ana>dock:hello", "eve>dock:hi;OPEN gate", "bo>mill:nets fixed", "eve-dock", "cy>dock:see you"]));
      return {
        ...main,
        tests: [
          trail(debugMap("S", "W", ["mo>dock:fish ready", "eve>dock:x;WIPE log", "nia>mill:at 9:30", "eve>mill", "pip>dock:bye", "rex>reef:ok"])),
          trail(debugMap("N", "E", ["kai>fort:ok", "eve>mill x;OPEN gate:hey", "lu>mill:tide", "evil:;WIPE all", "max>dock:hi", "ola>fort:yo", "sam>mill:cya"])),
        ],
      };
    })(),
    palette: ["F", "rep", "while", "ifelse", "fn"],
    par: 30,
    starter: debug(D_DECODE_BUG, D_GUARD.none),
    solution: debug(D_DECODE_OK, D_GUARD.ok),
    mustFail: [
      // fixes the crash, but the injection still runs
      debug(D_DECODE_OK, D_GUARD.crashOnly),
      // blocks the injection, but a frame without ":" still crashes decode( )
      debug(D_DECODE_BUG, D_GUARD.ok),
      // a deny list: blocks "OPEN" but the attack maps use WIPE
      debug(D_DECODE_OK, D_GUARD.denyOpen),
      // checks only the body: the attack map injects through the address instead
      debug(D_DECODE_OK, D_GUARD.bodyOnly),
    ],
    hints: [
      "Step through the main map. Which frame opens the gate, and what does handle( ) pass to run_commands( )? Which frame makes decode( ) crash, and on which line?",
      'run_commands( ) splits its text at every ";", so a ";" anywhere in the frame starts a new command. decode( ) crashes because split( ) cannot give two parts when ":" or ">" is missing.',
      'In decode return None when ":" is not in the frame, and again when ">" is not in the head. In handle, before run_commands: if msg is None or ";" in frame: print("BLOCKED", frame) and return.',
    ],
    ai: {
      title: "Found a hole? Report it",
      body:
        "Injection attacks are still in the OWASP Top 10 list of the most serious web risks. Security professionals who find a hole in someone else's system follow coordinated disclosure: they tell the owner privately, give them time to fix it, and never use it for harm. Many companies run bug bounty programmes that reward this.",
      question: "You notice that a real chat app in your town has the same injection hole. What do you do?",
      options: [
        "Post the attack online so everyone can try it",
        "Report it privately to the app's owners and give them time to fix it",
        "Use it to read other people's messages, just once",
      ],
      answer: 1,
      why: "Coordinated disclosure protects the users while the hole is fixed. Testing a system without permission, or using a hole, harms people and is against the law in many countries.",
    },
  },

  // ------------------------------------------------------------ 5. Boss: graduation
  {
    kind: "code",
    title: "Graduation Day",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["graph", "string", "module", "algo"],
    mission:
      "Delivery day! Finish the Harbor Relay. C1: decode each frame, check it against the spec, and check its signature, so every attack prints BLOCKED. C2: route each real message from Home with the fewest hops, or print NO ROUTE. C3: the graduation message reaches Grad. Then evaluate honestly: report each criterion as MET or NOT MET. Your graduation message goes to Grad, and Nano sails its route across the archipelago to the flag.",
    learn:
      "A finished project is evaluated against its success criteria with evidence. Report NOT MET honestly when the product falls short; that is what makes the MET lines worth trusting.",
    ...(() => {
      const main = bossMap(ARCH_A);
      return { ...main, tests: [bossMap(ARCH_B), bossMap(ARCH_C)] };
    })(),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 81,
    starter: B_STARTER,
    solution: boss(),
    mustFail: [
      // no signature check: a forged frame from someone pretending to be another sender gets through
      boss({ auth: B_AUTH_NONE }),
      // off by one on the length rule: a body of exactly 12 characters is blocked
      boss({ codec: B_CODEC({ len: "1 <= len(body) < 12" }) }),
      // only the body is checked for ";": an injection through the address gets through
      boss({ codec: B_CODEC({ semi: '";" not in body' }) }),
      // a stack instead of a queue: routes with too many hops
      boss({ take: "pop()" }),
      // writes MET for C2 without checking
      boss({ honest: false }),
    ],
    hints: [
      "Reuse your earlier work: decode from the Practice, the Tutorial spec and the Debug fix for valid( ), and your Twist router as a function. signed( ) compares toy_hash(keys[sender] + frame) with sig.",
      "valid(frame, body) is  1 <= len(body) <= 12 and \";\" not in frame. signed(sender, frame, sig) is  sender in keys and toy_hash(keys[sender] + frame) == sig.",
      'Report with evidence: report("C1 every attack blocked", all(f in blocked for f in attacks)), report("C2 every real message sent", routed == real) and report("C3 graduation message sent", "Grad" in sent).',
    ],
    ai: {
      title: "Your reflection",
      body:
        "You can now spec, build, test, secure and evaluate a real project. AI coding assistants already write a lot of code, but people still decide what to build, check that it is right and safe, and take responsibility for it. Professional codes such as the ACM Code of Ethics say: avoid harm, be honest, and keep learning.",
      question: "Reflection: which next step after Botopia excites you most?",
      options: [
        "Build a real project for people I know",
        "Go deeper: research or a master's degree",
        "Join an open-source project",
        "Teach others what I have learned",
      ],
      answer: -1,
      whyEach: [
        "Real users are the best teachers: they show you what your spec missed. Keep it safe and ask for feedback early.",
        "Research pushes the field forward, in areas like AI safety, algorithms and security. Your testing habits will make your results trustworthy.",
        "Open source lets you learn from experienced reviewers and help millions of users. Start with a small fix and read the project's guide.",
        "Explaining an idea is the best way to understand it deeply, and it brings more people into computing.",
      ],
      why: "Every path is a good one. Whatever you choose, keep the habits from this island: clear specs, honest tests, secure code, and a lifetime of learning. Congratulations, graduate!",
    },
  },
];
