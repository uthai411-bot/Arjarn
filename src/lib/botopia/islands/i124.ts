// Island 124 "Capstone Cape" (G12, island 12 of 12: Code Craft 3: Paths, Machines and Safety (exam year)).
// Topic: NEA-style project in Nano's Town: spec, tests first, modules, profiling, evaluation
// Strands: DES, DBG, PRG, SEC, IMP. Theme: harbor. Full brief: docs/botopia-islands.json ("124").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 124.
//   1. Tutorial (NEW_KIND:testlab, test-cases): Choose a track (ferry booking, route planner, quiz). Testlab kill mode: write cases for 5 success criteria that kill every mutant.
//   2. Practice (NEW_KIND:project, write-program): Project kind: build the track's core classes in Nano's Town (one file editable, the rest read-only) until the unit tests pass; add one integration test.
//   3. Twist (NEW_KIND:project, refactor-to-par): A 180-booking map runs out of ticks: count steps per function, replace the list scan with a dict index; then the client adds a waitlist (deque). All old tests stay green.
//   4. Debug (NEW_KIND:project, fix-bug): Two modules pass their own tests but disagree (minutes vs hours, 0- vs 1-indexed seats). Your integration test reveals both.
//   5. Boss (NEW_KIND:project, mini-project): Finish the track: salted login, validated bookings with a waitlist, the cheapest route by Dijkstra, and a daily report; print each criterion as MET or NOT MET. Nano sails the planned route.
//
// Adaptations (the engine has no "project" kind, no track picker and no read-only files):
// - The whole island follows ONE track, the ferry booking app, so every level builds on the last one.
// - A "project" is a larger py2 level. Its "files" are sections of one program, marked with comment
//   banners such as  # ===== tests.py (given: do not change) =====. The given sections are written by
//   the client or by other teams; the mission says which section is the child's. The output check makes
//   the given tests a real rule: every given test must still print "ok".
// - Profiling (Twist): the starter carries step counters and a PROFILE switch. On the small map it prints
//   the steps each function took; the 180-booking map runs out of ticks until both slow functions are O(1).
//   The client's report has no profile line, so the finished program sets PROFILE = False.
// - Nano moves with the result: one pier block per booking (Practice), per party moved up from the
//   waitlist (Twist), per 15 minutes of the trip (Debug), and along the cheapest route (Boss).
import type { LevelDef, PyData } from "../levels.ts";
import { grid, trail, type TrailSpec } from "./trail.ts";

// ---------------------------------------------------------------- shared tests module

const CHECK = `def check(name, got, want):
    if got == want:
        print("ok", name)
    else:
        print("FAIL", name, got, want)`;

/** the Practice unit tests: the client's spec for a Ferry, written before the code */
const UNIT_TESTS = `def unit_tests():
    f = Ferry(5)
    check("new", f.seats_left(), 5)
    check("fits", f.book("Ana", 3), True)
    check("too big", f.book("Bo", 3), False)
    check("empty party", f.book("Cy", 0), False)
    check("last seats", f.book("Di", 2), True)
    check("full", f.seats_left(), 0)`;
const UNIT_OK = ["new", "fits", "too big", "empty party", "last seats", "full"].map((t) => `ok ${t}`);

type Req = [string, number];

// ---------------------------------------------------------------- 2. Practice: the Ferry class

function practiceDay(capacity: number, requests: Req[]) {
  let left = capacity;
  let count = 0;
  for (const [, n] of requests)
    if (n >= 1 && n <= left) {
      left -= n;
      count++;
    }
  return { count, left };
}
/** a straight pier, one block per accepted booking, with a short side jetty for looks */
function practiceMap(dir: "E" | "S" | "N", jetty: "N" | "S" | "E" | "W", capacity: number, requests: Req[]): TrailSpec {
  const d = practiceDay(capacity, requests);
  return {
    moves: `${dir}${d.count}`,
    branches: [{ at: 1, moves: `${jetty}1` }],
    vars: { capacity, requests, expected_left: d.left },
    out: [...UNIT_OK, "ok client example", `${d.count} bookings, seats left: ${d.left}`],
  };
}

const P_TESTS = `# ===== tests.py (given: do not change) =====
${CHECK}

${UNIT_TESTS}`;
const P_CLASS = (bookLine: string) => `# ===== ferry.py (yours) =====
class Ferry:
    def __init__(self, capacity):
        self.capacity = capacity
        self.bookings = []

    def seats_left(self):
        used = 0
        for b in self.bookings:
            used += b[1]
        return self.capacity - used

    def book(self, name, n):
        if ${bookLine}:
            return False
        self.bookings.append([name, n])
        return True`;
const P_MAIN = (integration: boolean) => `# ===== main.py =====
unit_tests()
ferry = Ferry(capacity)
for r in requests:
    ferry.book(r[0], r[1])
${integration ? 'check("client example", ferry.seats_left(), expected_left)' : '# TODO: add ONE integration test here, named "client example": the seats left after the day must equal expected_left'}
print(len(ferry.bookings), "bookings, seats left:", ferry.seats_left())
for i in range(len(ferry.bookings)):
    forward()`;
const P_OK = "n < 1 or n > self.seats_left()";
const practice = (bookLine: string, integration = true) => `${P_TESTS}\n\n${P_CLASS(bookLine)}\n\n${P_MAIN(integration)}`;
const P_STARTER = `${P_TESTS}

# ===== ferry.py (yours) =====
class Ferry:
    def __init__(self, capacity):
        self.capacity = capacity
        self.bookings = []    # each booking is [name, seats]

    def seats_left(self):
        # TODO: the capacity minus every seat already booked
        return self.capacity

    def book(self, name, n):
        # TODO: refuse an empty party or one that does not fit (return False),
        # otherwise save [name, n] and return True
        return False

${P_MAIN(false)}`;

// ---------------------------------------------------------------- 3. Twist: profile, dict index, waitlist

/** what the client's day looks like with the waitlist (a deque served from the front) */
function twistDay(capacity: number, requests: Req[], cancels: string[], arrivals: string[]) {
  const index = new Map<string, number>();
  const wait: Req[] = [];
  let used = 0;
  let promoted = 0;
  const book = (name: string, n: number) => {
    if (n < 1) return;
    if (n > capacity - used) return void wait.push([name, n]);
    index.set(name, n);
    used += n;
  };
  for (const [name, n] of requests) book(name, n);
  for (const c of cancels) {
    const n = index.get(c);
    if (n === undefined) continue;
    index.delete(c);
    used -= n;
    while (wait.length && wait[0][1] <= capacity - used) {
      const w = wait.shift()!;
      book(w[0], w[1]);
      promoted++;
    }
  }
  return { here: arrivals.filter((a) => index.has(a)).length, waiting: wait.length, promoted };
}
const WAIT_OK = ["waits", "in line", "moved up", "line empty"].map((t) => `ok ${t}`);
function twistMap(dir: "E" | "S" | "W", jetty: "N" | "S" | "E" | "W", capacity: number, requests: Req[], cancels: string[], arrivals: string[]): TrailSpec {
  const d = twistDay(capacity, requests, cancels, arrivals);
  if (d.promoted < 1) throw new Error("twist map: nobody moves up from the waitlist");
  return {
    moves: `${dir}${d.promoted}`,
    branches: [{ at: 1, moves: `${jetty}1` }],
    vars: { capacity, requests, cancels, arrivals },
    out: [...UNIT_OK, ...WAIT_OK, `${d.here} checked in, ${d.waiting} waiting`],
  };
}
/** a busy day of 180 bookings, made with a fixed pseudo-random generator so it never changes */
function busyDay() {
  let seed = 124;
  const rnd = (n: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return Math.floor((seed / 2147483648) * n);
  };
  const requests: Req[] = [];
  for (let i = 0; i < 180; i++) requests.push([`T${101 + i}`, 1 + rnd(6)]);
  // the last parties do not fit any more, so they wait; these cancellations let some of them on
  const cancels = ["T104", "T133", "T150", "T171", "T120"];
  const arrivals: string[] = [];
  for (let i = 0; i < 180; i += 1) if (i % 7 !== 3) arrivals.push(`T${101 + i}`);
  arrivals.push("T999");
  return { requests, cancels, arrivals };
}
const BUSY = busyDay();

const T_TESTS = `# ===== tests.py (given: do not change) =====
${CHECK}

${UNIT_TESTS}

def waitlist_tests():
    f = Ferry(4)
    f.book("Ana", 3)
    check("waits", f.book("Bo", 2), False)
    check("in line", len(f.waitlist), 1)
    f.cancel("Ana")
    check("moved up", f.find("Bo") is not None, True)
    check("line empty", len(f.waitlist), 0)`;
const T_MAIN = (profile: boolean) => `# ===== main.py =====
unit_tests()
waitlist_tests()
ferry = Ferry(capacity)
for r in requests:
    ferry.book(r[0], r[1])
for name in cancels:
    ferry.cancel(name)
here = 0
for name in arrivals:
    if ferry.find(name) is not None:
        here += 1
print(here, "checked in,", len(ferry.waitlist), "waiting")
if PROFILE:
    print("profile", steps)
for i in range(ferry.moved_up):
    forward()`;
const T_HEAD = (profile: boolean) => `from collections import deque

PROFILE = ${profile ? "True" : "False"}
steps = {"seats_left": 0, "find": 0}`;
/** the old list-based Ferry; `waitlist` adds the client's new feature to it (still slow) */
const T_LIST = (waitlist: boolean) => `# ===== ferry.py (yours) =====
class Ferry:
    def __init__(self, capacity):
        self.capacity = capacity
        self.bookings = []
        self.waitlist = deque()
        self.moved_up = 0

    def seats_left(self):
        used = 0
        for b in self.bookings:
            steps["seats_left"] += 1
            used += b[1]
        return self.capacity - used

    def find(self, name):
        for b in self.bookings:
            steps["find"] += 1
            if b[0] == name:
                return b
        return None

    def book(self, name, n):
${
  waitlist
    ? `        if n < 1:
            return False
        if n > self.seats_left():
            self.waitlist.append([name, n])
            return False`
    : `        if n < 1 or n > self.seats_left():
            return False`
}
        self.bookings.append([name, n])
        return True

    def cancel(self, name):
${
  waitlist
    ? `        b = self.find(name)
        if b is None:
            return
        self.bookings.remove(b)
        while self.waitlist and self.waitlist[0][1] <= self.seats_left():
            w = self.waitlist.popleft()
            self.book(w[0], w[1])
            self.moved_up += 1`
    : `        # TODO (client's new feature): free the seats, then let waiting parties
        # at the FRONT of the line board while they fit
        pass`
}`;
/** the fast Ferry: a running seat total and a dict index; `serve` is how the waitlist is served */
const T_FAST = (serve: "front" | "back" | "once") => `# ===== ferry.py (yours) =====
class Ferry:
    def __init__(self, capacity):
        self.capacity = capacity
        self.used = 0
        self.index = {}
        self.waitlist = ${serve === "back" ? "[]" : "deque()"}
        self.moved_up = 0

    def seats_left(self):
        steps["seats_left"] += 1
        return self.capacity - self.used

    def find(self, name):
        steps["find"] += 1
        return self.index.get(name)

    def book(self, name, n):
        if n < 1:
            return False
        if n > self.seats_left():
            self.waitlist.append([name, n])
            return False
        self.index[name] = n
        self.used += n
        return True

    def cancel(self, name):
        n = self.find(name)
        if n is None:
            return
        del self.index[name]
        self.used -= n
${
  serve === "front"
    ? `        while self.waitlist and self.waitlist[0][1] <= self.seats_left():
            w = self.waitlist.popleft()`
    : serve === "back"
      ? `        while self.waitlist and self.waitlist[-1][1] <= self.seats_left():
            w = self.waitlist.pop()`
      : `        if self.waitlist and self.waitlist[0][1] <= self.seats_left():
            w = self.waitlist.popleft()`
}
            self.book(w[0], w[1])
            self.moved_up += 1`;
const twist = (ferry: string, profile = false) => `${T_HEAD(profile)}\n\n${T_TESTS}\n\n${ferry}\n\n${T_MAIN(profile)}`;

// ---------------------------------------------------------------- 4. Debug: two modules disagree

const label = (i: number) => `${Math.floor(i / 4) + 1}${"ABCD"[i % 4]}`;
const clock = (t: number) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
function debugMap(dir: "E" | "S" | "N", jetty: "N" | "S" | "E" | "W", names: string[], dep: number, minutes: number): TrailSpec {
  if (minutes % 15) throw new Error("debug map: minutes must be a multiple of 15");
  const passes = names.map((n, i) => `${n} ${label(i)} ${clock(dep)}-${clock(dep + minutes)}`);
  return {
    moves: `${dir}${minutes / 15}`,
    branches: [{ at: 2, moves: `${jetty}1` }],
    vars: { names, dep, minutes, example: passes[0] },
    out: [...["seat 0", "seat 5", "2 hours", "clock", "first seat"].map((t) => `ok ${t}`), ...passes, "ok client example"],
  };
}
const D_MODULES = `# ===== seats.py (team A: all its tests pass) =====
def seat_label(i):
    # i counts from 0: seat 0 is "1A", seat 4 is "2A"
    return str(i // 4 + 1) + "ABCD"[i % 4]

# ===== times.py (team B: all its tests pass) =====
def arrive(dep, hours):
    # dep and the answer are minutes after midnight
    return dep + hours * 60

def clock(t):
    return str(t // 60) + ":" + str(t % 60 // 10) + str(t % 10)

# ===== booking.py (team C: all its tests pass) =====
class Booking:
    def __init__(self):
        self.seats = {}

    def add(self, name):
        # seat numbers count from 1, like on the printed tickets
        self.seats[name] = len(self.seats) + 1
        return self.seats[name]

# ===== tests.py (given: do not change) =====
${CHECK}

check("seat 0", seat_label(0), "1A")
check("seat 5", seat_label(5), "2B")
check("2 hours", arrive(540, 2), 660)
check("clock", clock(545), "9:05")
check("first seat", Booking().add("Ana"), 1)`;
const D_GLUE = (seat: string, end: string) => `# ===== main.py: the glue between the modules =====
def end_time(dep, minutes):
    return ${end}

def boarding_pass(name, seat, dep, minutes):
    return name + " " + seat_label(${seat}) + " " + clock(dep) + "-" + clock(end_time(dep, minutes))

b = Booking()
for name in names:
    b.add(name)
for name in names:
    print(boarding_pass(name, b.seats[name], dep, minutes))
# integration test: the client's example boarding pass
check("client example", boarding_pass(names[0], b.seats[names[0]], dep, minutes), example)
t = dep
while t < end_time(dep, minutes):
    forward()
    t += 15`;
const SEAT_BUG = "seat",
  SEAT_OK = "seat - 1",
  END_BUG = "arrive(dep, minutes)",
  END_OK = "dep + minutes";
const debug = (seat: string, end: string) => `${D_MODULES}\n\n${D_GLUE(seat, end)}`;

// ---------------------------------------------------------------- 5. Boss: the whole track

/** the game's toy hash, the same sum as toy_hash( ) in the program */
function toyHash(text: string): number {
  let h = 7;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) % 1000003;
  return h;
}
type Edge = [string, string, number];
interface BossSpec {
  /** the harbor: '#' water, '.' road, capital letters are ports (H = Home, I = Isle) */
  rows: string[];
  names: Record<string, string>;
  dir: "N" | "E" | "S" | "W";
  edges: Edge[];
  budget: number;
  capacity: number;
  requests: Req[];
  cancels: string[];
  /** name -> [salt, password] */
  accounts: Record<string, [string, string]>;
  loginTests: Array<[string, string, boolean]>;
}
function bossMap(b: BossSpec) {
  const ports: Record<string, PyData> = {};
  b.rows.forEach((r, z) => [...r].forEach((c, x) => b.names[c] && (ports[b.names[c]] = [x, z])));
  const routes: Record<string, Record<string, number>> = {};
  for (const [a, c, w] of b.edges) {
    for (const [p, q] of [[a, c], [c, a]]) {
      if (!ports[p]) throw new Error(`boss map: unknown port ${p}`);
      (routes[p] ??= {})[q] = w;
    }
    const [ax, az] = ports[a] as number[],
      [cx, cz] = ports[c] as number[];
    if (ax !== cx && az !== cz) throw new Error(`boss map: ${a}-${c} is not a straight road`);
    for (let x = Math.min(ax, cx); x <= Math.max(ax, cx); x++)
      for (let z = Math.min(az, cz); z <= Math.max(az, cz); z++) if (b.rows[z][x] === "#") throw new Error(`boss map: ${a}-${c} crosses water`);
  }
  // Dijkstra (the answer the program must print)
  const best: Record<string, number> = { Home: 0 };
  const prev: Record<string, string> = {};
  const todo = new Set(Object.keys(routes));
  while (todo.size) {
    const u = [...todo].filter((p) => p in best).sort((p, q) => best[p] - best[q])[0];
    if (!u) break;
    todo.delete(u);
    for (const [v, w] of Object.entries(routes[u])) if (!(v in best) || best[u] + w < best[v]) (best[v] = best[u] + w), (prev[v] = u);
  }
  const path = ["Isle"];
  while (path[0] !== "Home") path.unshift(prev[path[0]]);
  // bookings: refuse 0 or more than 8, a full ferry puts the party in line, cancellations move the line up
  const index = new Map<string, number>();
  const wait: Req[] = [];
  let used = 0;
  const book = (name: string, n: number) => {
    if (n < 1 || n > 8) return;
    if (n > b.capacity - used) return void wait.push([name, n]);
    index.set(name, n);
    used += n;
  };
  for (const [name, n] of b.requests) book(name, n);
  for (const c of b.cancels) {
    const n = index.get(c);
    if (n !== undefined) {
      used -= n;
      index.delete(c);
    }
    while (wait.length && wait[0][1] <= b.capacity - used) {
      const w = wait.shift()!;
      book(w[0], w[1]);
    }
  }
  const users: Record<string, PyData> = {};
  for (const [name, [salt, pw]] of Object.entries(b.accounts)) users[name] = [salt, toyHash(salt + pw)];
  const cost = best.Isle;
  const rows = b.rows.map((r) => r.replace(/[A-Z]/g, (c) => (c === "H" ? "S" : c === "I" ? "F" : ".")));
  const metC3 = cost <= b.budget;
  return grid(rows, b.dir, {
    vars: {
      users,
      login_tests: b.loginTests,
      capacity: b.capacity,
      requests: b.requests,
      cancels: b.cancels,
      want_board: [...index.keys()],
      routes,
      ports,
      budget: b.budget,
    },
    out: [
      `route ${path.join(" ")} cost ${cost}`,
      `on board ${index.size} waiting ${wait.length}`,
      "C1 salted login MET",
      "C2 bookings and waitlist MET",
      `C3 trip within budget ${metC3 ? "MET" : "NOT MET"}`,
    ],
  });
}

const B_GIVEN = `# ===== given.py (do not change) =====
import heapq
from collections import deque

def toy_hash(text):
    # a toy hash for this game: real apps use a slow hash such as bcrypt or Argon2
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
const B_LOGIN_OK = `# ===== login.py (C1) =====
def login(name, password):
    if name not in users:
        return False
    salt, stored = users[name]
    return toy_hash(salt + password) == stored`;
const B_LOGIN_NOSALT = `# ===== login.py (C1) =====
def login(name, password):
    if name not in users:
        return False
    salt, stored = users[name]
    return toy_hash(password) == stored`;
const B_FERRY = (validate: boolean) => `# ===== ferry.py (C2) =====
class Ferry:
    def __init__(self, capacity):
        self.capacity = capacity
        self.used = 0
        self.index = {}
        self.waitlist = deque()

    def book(self, name, n):
        if ${validate ? "n < 1 or n > 8" : "n < 1"}:
            return False
        if n > self.capacity - self.used:
            self.waitlist.append([name, n])
            return False
        self.index[name] = n
        self.used += n
        return True

    def cancel(self, name):
        if name in self.index:
            self.used -= self.index[name]
            del self.index[name]
        while self.waitlist and self.waitlist[0][1] <= self.capacity - self.used:
            w = self.waitlist.popleft()
            self.book(w[0], w[1])`;
const B_DIJKSTRA = `# ===== routes.py (C3) =====
def cheapest(start, goal):
    best = {start: 0}
    prev = {}
    heap = [(0, start)]
    while heap:
        cost, port = heapq.heappop(heap)
        if port == goal:
            break
        if cost > best[port]:
            continue
        for nxt in routes[port]:
            c = cost + routes[port][nxt]
            if nxt not in best or c < best[nxt]:
                best[nxt] = c
                prev[nxt] = port
                heapq.heappush(heap, (c, nxt))
    path = [goal]
    while path[-1] != start:
        path.append(prev[path[-1]])
    path.reverse()
    return best[goal], path`;
const B_BFS = `# ===== routes.py (C3) =====
def cheapest(start, goal):
    prev = {start: None}
    queue = deque([start])
    while queue:
        port = queue.popleft()
        for nxt in routes[port]:
            if nxt not in prev:
                prev[nxt] = port
                queue.append(nxt)
    path = [goal]
    while path[-1] != start:
        path.append(prev[path[-1]])
    path.reverse()
    cost = 0
    for i in range(len(path) - 1):
        cost += routes[path[i]][path[i + 1]]
    return cost, path`;
const B_MAIN_TOP = `# ===== main.py =====
ok1 = True
for t in login_tests:
    if login(t[0], t[1]) != t[2]:
        ok1 = False
ferry = Ferry(capacity)
for r in requests:
    ferry.book(r[0], r[1])
for name in cancels:
    ferry.cancel(name)
cost, path = cheapest("Home", "Isle")
print("route", " ".join(path), "cost", cost)
print("on board", len(ferry.index), "waiting", len(ferry.waitlist))`;
const B_REPORT = (honest: boolean) => `report("C1 salted login", ok1)
report("C2 bookings and waitlist", list(ferry.index) == want_board)
report("C3 trip within budget", ${honest ? "cost <= budget" : "True"})`;
const B_SAIL = `for i in range(len(path) - 1):
    sail(path[i], path[i + 1])`;
const boss = (o: { login?: string; validate?: boolean; route?: string; honest?: boolean } = {}) =>
  `${B_GIVEN}\n\n${o.login ?? B_LOGIN_OK}\n\n${B_FERRY(o.validate ?? true)}\n\n${o.route ?? B_DIJKSTRA}\n\n${B_MAIN_TOP}\n${B_REPORT(o.honest ?? true)}\n${B_SAIL}`;
const B_STARTER = `${B_GIVEN}

# ===== login.py (C1: yours) =====
def login(name, password):
    # TODO: users[name] is [salt, stored hash]. Hash the salt + the password
    # and compare with the stored hash. An unknown name never logs in.
    return False

# ===== ferry.py (C2: yours) =====
class Ferry:
    def __init__(self, capacity):
        self.capacity = capacity
        self.used = 0
        self.index = {}
        self.waitlist = deque()

    def book(self, name, n):
        # TODO: refuse a party of 0 or more than 8; a party that does not fit
        # joins the waitlist; otherwise save it in the index
        return False

    def cancel(self, name):
        # TODO: free the seats, then board waiting parties from the front while they fit
        pass

# ===== routes.py (C3: yours) =====
def cheapest(start, goal):
    # TODO: Dijkstra with heapq. Return (total cost, [start, ..., goal])
    return 0, [start, goal]

${B_MAIN_TOP}
# TODO: evaluate honestly with report(name, ok), using exactly these names:
#   "C1 salted login": did every login test give the right answer? (ok1)
#   "C2 bookings and waitlist": is the list of names on board equal to want_board?
#   "C3 trip within budget": is the route's cost within budget?
${B_SAIL}`;

const HARBOR_A: BossSpec = {
  rows: ["H...G", ".###.", ".###.", "R.M.I"],
  names: { H: "Home", G: "Gull", R: "Reef", M: "Mill", I: "Isle" },
  dir: "E",
  edges: [
    ["Home", "Gull", 2],
    ["Gull", "Isle", 9],
    ["Home", "Reef", 4],
    ["Reef", "Mill", 1],
    ["Mill", "Isle", 2],
  ],
  budget: 8,
  capacity: 12,
  requests: [["Ana", 4], ["Ben", 9], ["Cleo", 5], ["Dev", 0], ["Eva", 4], ["Finn", 2], ["Gia", 1]],
  cancels: ["Cleo"],
  accounts: { mia: ["q7", "harbor-7"], tom: ["zx", "gulls4ever"] },
  loginTests: [["mia", "harbor-7", true], ["mia", "Harbor-7", false], ["tom", "harbor-7", false], ["ola", "pw", false]],
};
const HARBOR_B: BossSpec = {
  rows: ["H..A..B", ".##.##.", "C..D..I"],
  names: { H: "Home", A: "Fort", B: "Bay", C: "Cove", D: "Pier", I: "Isle" },
  dir: "S",
  edges: [
    ["Home", "Fort", 1],
    ["Fort", "Bay", 1],
    ["Bay", "Isle", 8],
    ["Home", "Cove", 3],
    ["Cove", "Pier", 2],
    ["Pier", "Isle", 2],
    ["Fort", "Pier", 5],
  ],
  budget: 6,
  capacity: 10,
  requests: [["Hana", 3], ["Ivo", 4], ["Jai", 4], ["Kit", 12], ["Lea", 2], ["Moe", 3], ["Nia", 1]],
  cancels: ["Ivo", "Hana"],
  accounts: { raj: ["m3", "ferry-time"], sue: ["k9", "salt&pepper"] },
  loginTests: [["sue", "salt&pepper", true], ["raj", "ferry-time", true], ["raj", "salt&pepper", false]],
};
const HARBOR_C: BossSpec = {
  rows: ["H..A", "###.", "B..C", ".##.", "I..D"],
  names: { H: "Home", A: "Gull", B: "Reef", C: "Mill", D: "Bay", I: "Isle" },
  dir: "N",
  edges: [
    ["Home", "Gull", 2],
    ["Gull", "Mill", 2],
    ["Mill", "Reef", 1],
    ["Reef", "Isle", 6],
    ["Mill", "Bay", 2],
    ["Bay", "Isle", 1],
  ],
  budget: 9,
  capacity: 8,
  requests: [["Omar", 5], ["Pip", 2], ["Quy", 4], ["Ros", 1], ["Sam", 0], ["Tia", 3]],
  cancels: ["Omar"],
  accounts: { lin: ["a1", "cape-town"], max: ["b2", "isle"] },
  loginTests: [["lin", "cape-town", true], ["max", "isle", true], ["max", "b2isle", false], ["lin", "", false]],
};

// ---------------------------------------------------------------- the island

export const ISLAND_124: LevelDef[] = [
  // ------------------------------------------------------------ 1. Tutorial: spec and acceptance tests
  {
    kind: "testlab",
    title: "Spec Before Ship",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "Welcome to Capstone Cape, your final project! Your track is a ferry booking app, and every good project starts with a spec. The client wrote 5 success criteria for can_book. Five robot coders built it, and each one broke a different criterion. Write acceptance tests that catch all five before any code ships.",
    learn:
      "Write the spec and its acceptance tests BEFORE the code. Each success criterion needs at least one test that fails when that criterion is broken, so aim for the edges where a rule just holds or just breaks.",
    heights: ["11111", "11111", "11111"],
    objects: ["N....", "..F..", "...P."],
    mode: "kill",
    spec:
      "can_book(party, free, age) is True when a booking is accepted. C1: a party has at least 1 person. C2: a party has at most 8 people. C3: the party must fit in the free seats. C4: the lead passenger is 18 or older. C5: a party may take exactly the last free seats.",
    signature: "can_book(party, free, age) -> bool",
    domain: {
      text: "a party of 0 to 12 people, 0 to 20 free seats, and a lead passenger aged 0 to 99",
      args: [
        { type: "int", min: 0, max: 12, edges: [0, 1, 8, 9] },
        { type: "int", min: 0, max: 20, edges: [0, 8] },
        { type: "int", min: 0, max: 99, edges: [17, 18] },
      ],
    },
    reference: "def can_book(party, free, age):\n    if party < 1 or party > 8:\n        return False\n    if party > free:\n        return False\n    return age >= 18",
    mutants: [
      {
        code: "def can_book(party, free, age):\n    if party > 8:\n        return False\n    if party > free:\n        return False\n    return age >= 18",
        hint: "One robot forgot C1. Test a party of 0 people with plenty of seats and an adult.",
      },
      {
        code: "def can_book(party, free, age):\n    if party < 1:\n        return False\n    if party > free:\n        return False\n    return age >= 18",
        hint: "One robot forgot C2. Test a party of 9 that would fit in the free seats.",
      },
      {
        code: "def can_book(party, free, age):\n    if party < 1 or party > 8:\n        return False\n    return age >= 18",
        hint: "One robot forgot C3. Test a party that is bigger than the free seats.",
      },
      {
        code: "def can_book(party, free, age):\n    if party < 1 or party > 8:\n        return False\n    if party > free:\n        return False\n    return age >= 16",
        hint: "One robot uses an old age rule for C4. Test a lead passenger who is 16 or 17.",
      },
      {
        code: "def can_book(party, free, age):\n    if party < 1 or party > 8:\n        return False\n    if party >= free:\n        return False\n    return age >= 18",
        hint: "One robot broke C5. Test a party that takes exactly the last free seats.",
      },
    ],
    maxCases: 8,
    parCases: 5,
    starter: [{ args: ["2", "10", "30"], want: "True" }],
    solution: [
      { args: ["0", "5", "30"], want: "False" },
      { args: ["9", "12", "40"], want: "False" },
      { args: ["4", "3", "40"], want: "False" },
      { args: ["2", "6", "17"], want: "False" },
      { args: ["3", "3", "30"], want: "True" },
    ],
    hints: [
      "The starter test books an ordinary party. Every robot gets that right, so it catches nobody. Each test should break just ONE criterion.",
      "Make one test per criterion and keep the other inputs ordinary. For example, for C1 use a party of 0, many free seats and an adult.",
      "Try (0, 5, 30) False, (9, 12, 40) False, (4, 3, 40) False, (2, 6, 17) False, and the edge (3, 3, 30) True.",
    ],
    ai: {
      title: "A code for professionals",
      body:
        "Doctors and engineers follow codes of ethics, and so do computing professionals. The ACM Code of Ethics (2018) and the BCS Code of Conduct ask them to avoid harm, be honest about what their systems can do, and keep the public good at the centre of their work.",
      question: "Your tests find that can_book lets children book alone, but the launch is tomorrow. What does a professional do?",
      options: ["Ship it and hope nobody notices", "Tell the client about the bug and fix it before launch, even if launch is late", "Delete the failing test"],
      answer: 1,
      why: "Professional codes put public safety and honesty above deadlines. A failing acceptance test is a warning, not an obstacle. Hiding it would break the trust the client put in you.",
    },
  },

  // ------------------------------------------------------------ 2. Practice: modules and unit tests
  {
    kind: "code",
    title: "Build the Ferry",
    tag: "Practice",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["class", "module", "list"],
    mission:
      "The project has three files. tests.py is the client's unit tests (do not change it) and main.py runs the day. Your file is ferry.py: finish the Ferry class until every unit test prints ok. Then add ONE integration test to main.py that checks the whole day against the client's example. Nano walks one pier block per booking.",
    learn:
      "Split a project into modules with clear interfaces. Unit tests check one class on its own; an integration test checks that the parts work together on a real example from the spec.",
    ...(() => {
      const main = trail(practiceMap("E", "N", 12, [["Ana", 4], ["Ben", 0], ["Caro", 5], ["Dev", 6], ["Eli", 3]]));
      return {
        ...main,
        tests: [
          trail(practiceMap("S", "E", 20, [["Fay", 6], ["Gus", 8], ["Hal", 9], ["Ivy", 2], ["Jo", 0], ["Kim", 3]])),
          trail(practiceMap("N", "W", 18, [["Lu", 5], ["Max", 5], ["Ned", 7], ["Oli", 6], ["Pia", 1], ["Quin", 0]])),
        ],
      };
    })(),
    palette: ["F", "rep", "while", "ifelse", "fn"],
    par: 35,
    starter: P_STARTER,
    solution: practice(P_OK),
    mustFail: [
      // forgets the empty party: unit test "empty party" fails
      practice("n > self.seats_left()"),
      // off by one: refuses a party that takes exactly the last seats
      practice("n < 1 or n >= self.seats_left()"),
      // the unit tests pass, but nobody wrote the integration test
      practice(P_OK, false),
    ],
    hints: [
      "seats_left() is the capacity minus the seats already booked. Each booking in self.bookings is [name, seats], so add up b[1].",
      "book(name, n) must return False for n < 1 or n > self.seats_left(). Otherwise append [name, n] to self.bookings and return True.",
      'The integration test is one line in main.py, after the loop: check("client example", ferry.seats_left(), expected_left)',
    ],
    ai: {
      title: "The EU AI Act",
      body:
        "In 2024 the European Union passed the AI Act, the first big law for AI. It sorts AI systems by risk. A few uses are banned, such as social scoring, where people are ranked by their behaviour. High-risk systems, for example AI that screens job applicants or marks exams, must be tested, documented and overseen by humans.",
      question: "Under the AI Act, which group does an AI that ranks job applicants belong to?",
      options: ["Minimal risk: no rules", "High risk: testing, records and human oversight", "Banned everywhere in the world"],
      answer: 1,
      why: "Hiring is on the AI Act's high-risk list because a wrong ranking can harm a person's life. Like your unit and integration tests, the law asks for evidence that the system works.",
    },
  },

  // ------------------------------------------------------------ 3. Twist: profiling and change
  {
    kind: "code",
    title: "Rush Hour at the Pier",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["class", "dict", "algo"],
    mission:
      "Success! Now the client sends a busy day of 180 bookings, and Nano runs out of time. Run the small map with PROFILE = True to see how many steps each function takes. Make the slow ones fast: keep a running total of used seats and a dict index from name to seats. Then add the client's waitlist (a deque). All old tests must stay green. Set PROFILE = False at the end.",
    learn:
      "Profile before you optimise: count the steps each function takes and fix the hottest one. A list scan is O(n) per lookup, so n lookups cost O(n squared). A dict index makes each lookup O(1).",
    ...(() => {
      const main = trail(
        twistMap(
          "E",
          "S",
          12,
          [["Ana", 4], ["Bo", 5], ["Cy", 3], ["Dee", 2], ["Eko", 1], ["Fen", 3], ["Gil", 0]],
          ["Bo"],
          ["Ana", "Cy", "Dee", "Eko", "Zed"],
        ),
      );
      return {
        ...main,
        tests: [
          trail(twistMap("S", "E", 520, BUSY.requests, BUSY.cancels, BUSY.arrivals)),
          trail(
            twistMap(
              "W",
              "N",
              15,
              [["Hal", 6], ["Ida", 6], ["Jon", 4], ["Kai", 2], ["Liv", 3], ["Mo", 1]],
              ["Ida", "Hal", "Kai"],
              ["Jon", "Kai", "Liv", "Mo", "Hal"],
            ),
          ),
        ],
      };
    })(),
    palette: ["F", "rep", "while", "ifelse", "fn"],
    par: 72,
    starter: twist(T_LIST(false), true),
    solution: twist(T_FAST("front")),
    mustFail: [
      // the waitlist is right, but nobody profiled: the list scans run out of time on 180 bookings
      twist(T_LIST(true)),
      // a plain list served from the back: the last party to join boards first
      twist(T_FAST("back")),
      // only one party moves up per cancellation, even when more would fit
      twist(T_FAST("once")),
      // everything right, but the profile line is still printed
      twist(T_FAST("front"), true),
    ],
    hints: [
      "Look at the profile on the small map: seats_left and find both walk the whole bookings list every time they are called. With 180 bookings that is far too many steps.",
      "Keep self.used (add n when you book, subtract it when you cancel), so seats_left() is just self.capacity - self.used. Keep self.index = {} with index[name] = n, so find(name) is self.index.get(name).",
      "cancel(name): n = self.find(name); if it is None, return; del self.index[name]; self.used -= n; then  while self.waitlist and self.waitlist[0][1] <= self.seats_left():  popleft() the party, book it and add 1 to self.moved_up.",
    ],
    ai: {
      title: "Green software",
      body:
        "Data centres use around 1 to 2 percent of the world's electricity, and AI training is making that grow. Efficient code is greener code: a fix like yours, from O(n squared) to O(n), can cut the work for a big job by a factor of hundreds, and that saves real energy on real servers.",
      question: "Besides speed, why is your dict index a win for a ferry company with millions of bookings?",
      options: [
        "It uses less computing power, so it costs less money and less energy",
        "It makes the bookings more accurate",
        "It stops all hackers",
      ],
      answer: 0,
      why: "Both versions give the same answers, but the fast one does far less work. At scale, less work means smaller bills, fewer servers and a smaller carbon footprint.",
    },
  },

  // ------------------------------------------------------------ 4. Debug: integration bugs
  {
    kind: "code",
    title: "Two Clocks, One Ferry",
    tag: "Debug",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["module", "class", "string"],
    mission:
      "Three teams built seats.py, times.py and booking.py, and every module passes its own tests. But the boarding passes are wrong and Nano sails off the end of the pier! The integration test at the bottom compares the first pass with the client's example. The modules disagree about two things. Find both bugs in the glue in main.py and fix them there.",
    learn:
      "Modules can each pass their own tests and still disagree: one counts seats from 0 and another from 1; one uses minutes and another hours. Integration tests catch these mismatches where the modules meet.",
    ...(() => {
      const main = trail(debugMap("E", "N", ["Ana", "Ben", "Cleo"], 540, 45));
      return {
        ...main,
        tests: [
          trail(debugMap("S", "W", ["Dara", "Eli", "Fox", "Gem", "Hugo", "Iris"], 615, 75)),
          trail(debugMap("N", "E", ["Jas", "Kofi", "Lena", "Mai", "Noor"], 425, 60)),
        ],
      };
    })(),
    palette: ["F", "rep", "while", "ifelse", "fn"],
    par: 36,
    starter: debug(SEAT_BUG, END_BUG),
    solution: debug(SEAT_OK, END_OK),
    mustFail: [debug(SEAT_OK, END_BUG), debug(SEAT_BUG, END_OK)],
    hints: [
      "Read the comments in each module: how does seats.py count seats, and how does booking.py count them? Which unit does arrive( ) want, and what does end_time( ) give it?",
      "booking.py gives the first passenger seat 1, but seat_label( ) calls the first seat 0. And arrive( ) wants hours, but the trip length is in minutes.",
      "In boarding_pass use seat_label(seat - 1). In end_time return dep + minutes instead of calling arrive( ).",
    ],
    ai: {
      title: "Lost in units",
      body:
        "In 1999 NASA lost the Mars Climate Orbiter. One team's software reported thruster firings in pound-force seconds, but the interface spec and the navigation team expected newton-seconds. Each part worked on its own, nobody tested them together, and the spacecraft flew too close to Mars.",
      question: "What would most likely have caught the orbiter's bug before launch?",
      options: ["Faster computers", "An interface spec with units, plus an integration test across both teams' code", "More unit tests inside one team's module"],
      answer: 1,
      why: "Each part looked fine on its own, just like here. The bug lived between the modules, so a shared spec with units and an end-to-end test were the way to see it.",
    },
  },

  // ------------------------------------------------------------ 5. Boss: capstone delivery
  {
    kind: "code",
    title: "Capstone Cape",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["class", "graph", "algo", "module"],
    mission:
      "Delivery day! Finish the track. C1: login(name, password) hashes the user's salt + the password and compares it with the stored hash. C2: the Ferry refuses parties of 0 or more than 8, puts full-ferry parties on a waitlist, and moves the line up after a cancellation. C3: cheapest( ) finds the cheapest route Home to Isle with Dijkstra. Then evaluate honestly: report each criterion as MET or NOT MET. Nano sails your route.",
    learn:
      "A finished project is evaluated against its success criteria with evidence. Report NOT MET honestly when the product falls short; that is how the client can trust the MET lines.",
    ...(() => {
      const main = bossMap(HARBOR_A);
      return { ...main, tests: [bossMap(HARBOR_B), bossMap(HARBOR_C)] };
    })(),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 93,
    starter: B_STARTER,
    solution: boss(),
    mustFail: [
      // hashes the password without its salt: the right password never logs in
      boss({ login: B_LOGIN_NOSALT }),
      // no 1..8 check: a party of 9 or 12 waits at the front of the line and blocks everyone
      boss({ validate: false }),
      // breadth-first search finds the fewest stops, not the cheapest trip
      boss({ route: B_BFS }),
      // writes MET without checking the budget
      boss({ honest: false }),
    ],
    hints: [
      "Work one criterion at a time and run after each. users[name] is [salt, stored]: compare toy_hash(salt + password) with stored. The Ferry is your Twist ferry plus a check for 0 or more than 8.",
      "Dijkstra: best = {start: 0}, prev = {}, heap = [(0, start)]. Pop the cheapest port; for each neighbour, if this way is cheaper, update best and prev and push it. Then walk prev back from the goal and reverse.",
      'Report with evidence: report("C1 salted login", ok1), report("C2 bookings and waitlist", list(ferry.index) == want_board) and report("C3 trip within budget", cost <= budget).',
    ],
    ai: {
      title: "Honest evaluation",
      body:
        "On one harbor the cheapest trip still costs more than the client's budget, so C3 is NOT MET. Professional codes ask you to be honest about what your system can and cannot do. The same goes for passwords: laws like the GDPR require proper security for personal data, which is why you store salted hashes, never plain passwords.",
      question: "C3 is NOT MET on one harbor, and the client will read your report. What should you write?",
      options: [
        "MET, because the code is correct",
        "NOT MET, with the cost, the budget and a suggestion such as a cheaper route or a new budget",
        "Leave C3 out of the report",
      ],
      answer: 1,
      why: "An evaluation is only useful if it is honest. Saying NOT MET with evidence and a next step helps the client decide; hiding it would mislead them and break the trust that MET depends on.",
    },
  },
];
