// Island 164 "Workshop Wharf" (Y3, island 13 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Software engineering workshop: requirements, user stories, estimation, test plans and a team sprint in Nano's Town
// Strands: DES, DBG, PRG, IMP. Theme: harbor. Full brief: docs/botopia-islands.json ("164").
// Levels:
//   1. Tutorial (NEW_KIND:testlab, test-cases): Testlab kill mode: from 3 user stories for a ferry timetable, write cases that kill 6 mutants.
//   2. Practice (py2, write-program): Given task sizes and a team's past speed, print a sprint plan that fits the capacity (greedy by priority, ties by name).
//   3. Twist (NEW_KIND:project, write-program): Project kind: a reported bug in the timetable module: write a failing regression test first, then fix it.
//   4. Debug (NEW_KIND:project, fix-bug): A test depends on the order of a dict built from user input and on a shared global. Make it deterministic.
//   5. Boss (NEW_KIND:project, mini-project): Project kind: deliver the 'ferry alerts' feature end to end with tests and a review checklist; Nano runs the first ferry.
//
// Adaptations (the engine has no "project" kind, no real test runner and no randomness):
//   - Tutorial: a Test Lab in kill mode. wait(now) works in minutes after midnight (06:00 is 360), because
//     Test Lab inputs are whole numbers, lists or texts. Each of the 3 user stories has mutants that break it.
//   - Practice: the team's speed ("yesterday's weather") is the mean of its last 3 sprints, rounded down.
//   - Twist: a py2 project laid out as files with "# =====" banners, like islands 104, 114 and 151. The tests
//     are a function run_tests(next_ferry) that takes the version to test, so main.py runs the SAME suite on
//     the released version 1.0 and on the child's fix. "Write a failing test first" is checked by the
//     output: the new test must fail on 1.0 (4 of 5) and pass on the fix (5 of 5).
//   - Debug: py2 has no random order, so each map gives the CI log as data: every CI worker is a fresh
//     process with its own seed, its own order of tests and its own order of the sign-up form. The starter
//     goes red on a different test in different workers (flaky); the fix makes every worker green.
//   - Boss: a larger py2 project. Each test is tagged with the user story it checks. The review checklist
//     is computed: all tests pass, every story has a passing test, and the suite catches bug #17 when the
//     reviewer puts release 1.0's next_ferry back in (monkeypatching), so a test that cannot fail loses.
import type { LevelDef, PyData } from "../levels.ts";
import { trails } from "./trail.ts";

// ---------------------------------------------------------------- shared helpers (TypeScript mirrors that work out the printed answers)

const pad2 = (n: number) => String(n).padStart(2, "0");
/** minutes after midnight as a 24-hour clock, like Python's f"{m // 60:02d}:{m % 60:02d}" */
const clock = (m: number) => `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`;
/** the first ferry at or after now, or null when the last one has gone (the fixed version, after bug #17) */
function nextFerry(times: number[], now: number): number | null {
  for (const t of times) if (t >= now) return t;
  return null;
}
const byText = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

// ---------------------------------------------------------------- 2. Practice: plan the sprint

type Task = [string, number, number]; // name, size in points, priority (1 = most important)
function sprint(dir: string, tasks: Task[], speeds: number[]) {
  const recent = speeds.slice(-3);
  const capacity = Math.floor(recent.reduce((t, x) => t + x, 0) / recent.length);
  let left = capacity;
  let taken = 0;
  const out = [`capacity ${capacity}`];
  for (const [name, size] of [...tasks].sort((a, b) => a[2] - b[2] || byText(a[0], b[0]))) {
    if (size <= left) {
      left -= size;
      taken++;
      out.push(`take ${name} ${size}`);
    } else out.push(`skip ${name} ${size}`);
  }
  out.push(`planned ${capacity - left} of ${capacity}`);
  return { moves: `${dir}${taken}`, vars: { tasks, speeds }, out };
}

const PLAN = (capacity: string, order: string, skip: string) => `recent = speeds[-3:]
capacity = ${capacity}
print("capacity", capacity)
room = capacity
plan = []
for name, size, priority in ${order}:
    if size <= room:
        plan.append(name)
        room -= size
        print("take", name, size)
    else:
        print("skip", name, size)
${skip}print("planned", capacity - room, "of", capacity)
for name in plan:
    forward()`;
const CAP_OK = "sum(recent) // len(recent)";
const ORDER_OK = "sorted(tasks, key=lambda t: (t[2], t[0]))";

// ---------------------------------------------------------------- 3. Twist: bug #17

type Ask = [string, number];
function bug17(dir: string, times: number[], asks: Ask[]) {
  const out = ["release 1.0: 4 of 5 tests pass", "your fix: 5 of 5 tests pass"];
  for (const [name, now] of asks) {
    const t = nextFerry(times, now);
    out.push(t === null ? `${name} ${clock(now)} -> no more ferries today` : `${name} ${clock(now)} -> ferry at ${clock(t)}`);
  }
  // Nano walks one step per passenger answered, so a wrong answer shows up as wrong printed lines, not a fall
  return { moves: `${dir}${asks.length}`, vars: { times, asks }, out };
}

const RELEASE_PY = `# ===== release_1_0.py  (read-only: the version passengers use today) =====
def next_ferry_v1(times, now):
    for t in times:
        if t >= now:
            return t
    return times[0]
`;
const TIMETABLE_PY = (cmp: string, last: string) => `# ===== timetable.py  (YOURS: bug #17 lives here) =====
def clock(m):
    return f"{m // 60:02d}:{m % 60:02d}"

def next_ferry(times, now):
    for t in times:
        if t ${cmp} now:
            return t
    return ${last}
`;
const TESTS_17 = (extra: string) => `# ===== tests.py  (the suite runs on whichever version it is given) =====
def run_tests(next_ferry):
    day = [360, 380, 400, 1300, 1320]
    tests = [
        next_ferry(day, 300) == 360,      # before the first ferry
        next_ferry(day, 380) == 380,      # a ferry leaving right now
        next_ferry(day, 385) == 400,      # between two ferries
        next_ferry(day, 1320) == 1320,    # the last ferry itself
${extra}    ]
    return tests.count(True), len(tests)
`;
const REGRESSION = "        next_ferry(day, 1330) is None,    # bug #17: after the last ferry there is none\n";
const MAIN_17 = `# ===== main.py  (run the suite on both versions, then answer today's passengers) =====
old, n = run_tests(next_ferry_v1)
print("release 1.0:", old, "of", n, "tests pass")
new, n = run_tests(next_ferry)
print("your fix:", new, "of", n, "tests pass")
for name, now in asks:
    t = next_ferry(times, now)
    if t is None:
        print(name, clock(now), "-> no more ferries today")
    else:
        print(name, clock(now), "-> ferry at", clock(t))
    forward()`;
const PROJECT_17 = (cmp: string, last: string, extra: string) => `${RELEASE_PY}\n${TIMETABLE_PY(cmp, last)}\n${TESTS_17(extra)}\n${MAIN_17}`;

// ---------------------------------------------------------------- 4. Debug: the flaky suite

type Form = [string, string][];
type Worker = { seed: number; tests: string[]; form: Form };
const SORTED: Form = [["Ana", "Koh Nok"], ["Ben", "Koh Yai"], ["Mali", "Koh Nok"], ["Pim", "Koh Yai"], ["Tom", "Koh Nok"]];
const SHUFFLED_A: Form = [["Tom", "Koh Nok"], ["Ben", "Koh Yai"], ["Ana", "Koh Nok"], ["Pim", "Koh Yai"], ["Mali", "Koh Nok"]];
const SHUFFLED_B: Form = [["Pim", "Koh Yai"], ["Mali", "Koh Nok"], ["Ana", "Koh Nok"], ["Tom", "Koh Nok"], ["Ben", "Koh Yai"]];
const SHUFFLED_C: Form = [["Ben", "Koh Yai"], ["Ana", "Koh Nok"], ["Tom", "Koh Nok"], ["Mali", "Koh Nok"], ["Pim", "Koh Yai"]];
function ci(dir: string, workers: Worker[]) {
  return {
    moves: `${dir}${workers.length}`,
    vars: { ci_runs: workers as unknown as PyData },
    out: workers.map((w) => `seed ${w.seed} green`),
  };
}

const ALERTS_DEBUG = (list: string, send: string) => `# ===== alerts.py  (YOURS) =====
sent = 0

def subscribers(form, route):
    routes = {}
    for name, r in form:
        routes[name] = r
${list}

def send_alerts(form, route):
${send}
`;
const LIST_BUG = "    return [name for name in routes if routes[name] == route]";
const LIST_OK = "    return sorted(name for name in routes if routes[name] == route)";
const SEND_BUG = "    global sent\n    for name in subscribers(form, route):\n        sent += 1\n    return sent";
const SEND_OK = "    count = 0\n    for name in subscribers(form, route):\n        count += 1\n    return count";
const TESTS_DEBUG = (yai = 2) => `# ===== tests.py  (read-only: what the team agreed the code must do) =====
def test_list(form):
    return subscribers(form, "Koh Nok") == ["Ana", "Mali", "Tom"]

def test_send_nok(form):
    return send_alerts(form, "Koh Nok") == 3

def test_send_yai(form):
    return send_alerts(form, "Koh Yai") == ${yai}

tests = {"test_list": test_list, "test_send_nok": test_send_nok, "test_send_yai": test_send_yai}
`;
const CI_PY = (order = 'run["tests"]') => `# ===== ci.py  (read-only: each worker is a fresh process with its own seed) =====
green = 0
for run in ci_runs:
    sent = 0
    red = [t for t in ${order} if not tests[t](run["form"])]
    if red:
        print("seed", run["seed"], "RED:", ", ".join(red))
    else:
        print("seed", run["seed"], "green")
        green += 1
for i in range(green):
    forward()`;
const FLAKY = (list: string, send: string, yai = 2, order?: string) => `${ALERTS_DEBUG(list, send)}\n${TESTS_DEBUG(yai)}\n${CI_PY(order)}`;

// ---------------------------------------------------------------- 5. Boss: ferry alerts

type Delay = [string, number, number]; // route, departure, minutes late (-1 = cancelled)
function alertsFor(form: Form, delays: Delay[], timetable: Record<string, number[]>): string[] {
  const out: string[] = [];
  for (const [route, time, late] of delays) {
    let msg: string;
    if (late === -1) {
      const nxt = nextFerry(timetable[route], time + 1);
      msg = nxt === null ? "cancelled, no more ferries today" : `cancelled, next ferry ${clock(nxt)}`;
    } else if (late >= 5) msg = `late ${late} min`;
    else continue;
    for (const [name, r] of form) if (r === route) out.push(`${name}: ${route} ${clock(time)} ${msg}`);
  }
  return out.sort(byText);
}
function golive(dir: string, timetable: Record<string, number[]>, form: Form, delays: Delay[]) {
  const alerts = alertsFor(form, delays, timetable);
  return {
    moves: `${dir}${alerts.length}`,
    vars: { timetable, form, delays },
    out: ["tests: 5 of 5 pass", "[x] all tests pass", "[x] every story has a passing test", "[x] the tests catch bug #17 if it comes back", ...alerts],
  };
}

const TIMETABLE_BOSS = `# ===== timetable.py  (read-only: fixed in sprint 3, bug #17) =====
def clock(m):
    return f"{m // 60:02d}:{m % 60:02d}"

def next_ferry(times, now):
    for t in times:
        if t >= now:
            return t
    return None
`;
const ALERTS_BOSS = (body: string) => `# ===== alerts.py  (YOURS: the ferry alerts feature) =====
def alerts_for(form, delays, timetable):
${body}
`;
const ALERTS_OK = (next = "time + 1", minLate = "late >= 5", result = "sorted(out)") => `    routes = {}
    for name, route in form:
        routes[name] = route
    out = []
    for route, time, late in delays:
        if late == -1:
            nxt = next_ferry(timetable[route], ${next})
            if nxt is None:
                msg = "cancelled, no more ferries today"
            else:
                msg = "cancelled, next ferry " + clock(nxt)
        elif ${minLate}:
            msg = "late " + str(late) + " min"
        else:
            continue
        for name in routes:
            if routes[name] == route:
                out.append(name + ": " + route + " " + clock(time) + " " + msg)
    return ${result}`;
const ALERTS_STUB = `    # S1: every subscriber of a route gets "<name>: <route> <HH:MM> late <n> min" for each late ferry
    # S2: a ferry less than 5 minutes late sends nothing
    # S3: a cancelled ferry (late == -1) says "cancelled, next ferry <HH:MM>" with the next ferry
    #     on that route, or "cancelled, no more ferries today"
    # S4: return the alerts in name order, whatever order people signed up in
    return []`;
const S3_LAST =
  '        ("S3", alerts_for(form, [["Koh Nok", 1320, -1]], day) == ["Ana: Koh Nok 22:00 cancelled, no more ferries today", "Tom: Koh Nok 22:00 cancelled, no more ferries today"]),\n';
const S3_MIDDAY =
  '        ("S3", alerts_for(form, [["Koh Nok", 360, -1]], day) == ["Ana: Koh Nok 06:00 cancelled, next ferry 07:00", "Tom: Koh Nok 06:00 cancelled, next ferry 07:00"]),\n';
const S4_TEST = '        ("S4", alerts_for(form, [["Koh Nok", 420, 10]], day) == ["Ana: Koh Nok 07:00 late 10 min", "Tom: Koh Nok 07:00 late 10 min"]),\n';
const TESTS_BOSS = (extra: string) => `# ===== tests.py  (each test is tagged with the user story it checks) =====
def run_suite():
    day = {"Koh Nok": [360, 420, 1320], "Koh Yai": [400, 500]}
    form = [["Tom", "Koh Nok"], ["Ben", "Koh Yai"], ["Ana", "Koh Nok"]]
    return [
        ("S1", alerts_for(form, [["Koh Yai", 400, 15]], day) == ["Ben: Koh Yai 06:40 late 15 min"]),
        ("S2", alerts_for(form, [["Koh Yai", 500, 4]], day) == []),
        ("S2", alerts_for(form, [["Koh Yai", 500, 5]], day) == ["Ben: Koh Yai 08:20 late 5 min"]),
${extra}    ]
`;
const REVIEW_PY = `# ===== review.py  (read-only: the reviewer's checklist) =====
def next_ferry_v1(times, now):
    for t in times:
        if t >= now:
            return t
    return times[0]

def tick(ok):
    return "[x]" if ok else "[ ]"

results = run_suite()
passed = [story for story, ok in results if ok]
print("tests:", len(passed), "of", len(results), "pass")
print(tick(len(passed) == len(results)), "all tests pass")
print(tick(all(s in passed for s in ["S1", "S2", "S3", "S4"])), "every story has a passing test")
fixed = next_ferry
next_ferry = next_ferry_v1
caught = not all(ok for story, ok in run_suite())
next_ferry = fixed
print(tick(caught), "the tests catch bug #17 if it comes back")
`;
const MAIN_BOSS = `# ===== main.py  (go live: send today's alerts, then Nano runs the first ferry) =====
today = alerts_for(form, delays, timetable)
for line in today:
    print(line)
for line in today:
    forward()`;
const PROJECT_BOSS = (body: string, extra: string) => `${TIMETABLE_BOSS}\n${ALERTS_BOSS(body)}\n${TESTS_BOSS(extra)}\n${REVIEW_PY}\n${MAIN_BOSS}`;

// ---------------------------------------------------------------- the island

export const ISLAND_164: LevelDef[] = [
  // ------------------------------------------------------------ 1. Tutorial: user stories into acceptance tests
  {
    kind: "testlab",
    title: "Stories into Tests",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "Welcome to Workshop Wharf, where Nano's Town builds its ferry app like a real software team! The harbor master wrote 3 user stories for wait(now), the minutes until the next ferry. Six robot coders each broke a story in a different way. Turn the stories into acceptance tests that catch all six. Times are minutes after midnight: 06:00 is 360 and 22:00 is 1320.",
    learn:
      "A user story says who wants what and why. An acceptance test turns it into an exact example: this input must give this answer. Test inside each story and right on its edges, where one story hands over to the next.",
    heights: ["1111111", "1111111", "..111..", "..111.."],
    objects: ["E.....F", ".......", "...P...", "......."],
    mode: "kill",
    spec:
      "wait(now) gives the minutes until the next ferry. Story 1: as an early commuter, before the first ferry at 06:00 (360) I wait until 06:00. Story 2: as a passenger, from 06:00 to 22:00 a ferry leaves every 20 minutes (on :00, :20 and :40); if one leaves right now my wait is 0. Story 3: as a late traveller, after the last ferry at 22:00 (1320) has gone I get -1, meaning no more ferries today.",
    signature: "wait(now) -> int",
    domain: {
      text: "a time of day in minutes after midnight, from 0 (00:00) to 1439 (23:59)",
      args: [{ type: "int", min: 0, max: 1439, edges: [359, 360, 1320, 1321] }],
    },
    reference: "def wait(now):\n    if now < 360:\n        return 360 - now\n    if now > 1320:\n        return -1\n    return (20 - now % 20) % 20",
    mutants: [
      {
        code: "def wait(now):\n    if now < 360:\n        return 360 - now\n    if now >= 1320:\n        return -1\n    return (20 - now % 20) % 20",
        hint: "One robot thinks the 22:00 ferry has already gone at 22:00. Story 3 starts AFTER it: test exactly 1320.",
      },
      {
        code: "def wait(now):\n    if now > 1320:\n        return -1\n    return (20 - now % 20) % 20",
        hint: "One robot forgot story 1 and treats the night like the day. Test a time well before 06:00, like 300.",
      },
      {
        code: "def wait(now):\n    if now < 360:\n        return 360 - now\n    if now > 1320:\n        return -1\n    return 20 - now % 20",
        hint: "One robot never says 0, even when a ferry is at the pier. Test a time when a ferry leaves right now.",
      },
      {
        code: "def wait(now):\n    if now < 360:\n        return 360 - now\n    if now > 1320:\n        return 1440 - now + 360\n    return (20 - now % 20) % 20",
        hint: "One robot counts all the way to tomorrow's first ferry. Test a time after 22:00.",
      },
      {
        code: "def wait(now):\n    if now < 360:\n        return 360 - now\n    if now > 1320:\n        return -1\n    return now % 20",
        hint: "One robot counts the minutes since the LAST ferry. Test a daytime minute like 485, not one exactly halfway between ferries.",
      },
      {
        code: "def wait(now):\n    if now < 360 or now > 1320:\n        return -1\n    return (20 - now % 20) % 20",
        hint: "One robot says 'no more ferries' in the early morning too. Test a time before 06:00.",
      },
    ],
    maxCases: 8,
    parCases: 4,
    starter: [{ args: ["370"], want: "10" }],
    solution: [
      { args: ["300"], want: "60" },
      { args: ["485"], want: "15" },
      { args: ["1320"], want: "0" },
      { args: ["1330"], want: "-1" },
    ],
    hints: [
      "The starter test (06:10, wait 10) is an ordinary daytime case, and every robot gets it right. Give each story at least one test of its own.",
      "Story 1 needs an early time, story 2 a daytime minute that is neither on a departure nor exactly halfway between two, and story 3 a time after 22:00. Then test the edge where stories 2 and 3 meet.",
      "Four tests are enough: 300 gives 60, 485 gives 15, 1320 gives 0 (the last ferry is still there), and 1330 gives -1.",
    ],
    ai: {
      title: "A code for software engineers",
      body:
        "In 1999 the ACM and the IEEE Computer Society published the Software Engineering Code of Ethics. It has 8 principles, starting with Public, Client and Employer, and Product, and ending with Self. The first and most important one is Public: software engineers shall act consistently with the public interest.",
      question: "Your client and the people who ride the ferry both matter. Whose interest does the Code put first?",
      options: ["The public, the people the software affects", "Whoever pays for the software", "The engineer's own convenience"],
      answer: 0,
      why: "The Code serves the client and employer too, but only in ways consistent with the public interest. Acceptance tests help: they check the app does what real passengers need.",
    },
  },

  // ------------------------------------------------------------ 2. Practice: estimation and the sprint plan
  {
    kind: "code",
    title: "Yesterday's Weather",
    tag: "Practice",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["lambda", "tuple", "algo"],
    mission:
      "Sprint planning on the wharf! Each task is [name, size in points, priority], where priority 1 is most important. speeds holds the points the team finished in past sprints. The capacity is the mean of the LAST 3 sprints, rounded down. Go through the tasks by priority, ties by name, and take each task that still fits; print take or skip for each, then what you planned. Nano walks one step per task taken.",
    learn:
      "Estimate from evidence: the team's recent speed ('yesterday's weather') predicts the next sprint better than hopes or best days. A greedy plan takes the most important work first and keeps going: a smaller task can still fill the gap.",
    ...trails(
      sprint(
        "E",
        [["login-fix", 3, 1], ["ferry-alerts", 5, 1], ["harbor-map", 8, 2], ["fare-calc", 2, 2], ["dark-mode", 3, 3], ["ticket-qr", 1, 3]],
        [18, 16, 9, 12, 14],
      ),
      sprint(
        "S",
        [["route-api", 8, 2], ["pay-qr", 5, 1], ["bug-212", 3, 1], ["seat-map", 13, 2], ["audit-log", 5, 2], ["help-page", 2, 3], ["night-mode", 3, 3]],
        [30, 21, 19, 24],
      ),
      sprint("N", [["wifi", 3, 2], ["crew-roster", 5, 1], ["tide-feed", 2, 1], ["menu", 1, 3], ["refunds", 8, 1]], [7, 10, 16, 11, 9, 8]),
    ),
    palette: ["F", "rep", "if", "ifelse"],
    par: 15,
    starter:
      'recent = speeds[-3:]\ncapacity = 0   # the mean of the last 3 sprints, rounded down\nprint("capacity", capacity)\nroom = capacity\nplan = []\n# go through the tasks by priority (1 first), ties by name\n# take a task if it fits in the room left: print("take", name, size)\n# otherwise print("skip", name, size) and keep going\nprint("planned", capacity - room, "of", capacity)\nfor name in plan:\n    forward()',
    solution: PLAN(CAP_OK, ORDER_OK, ""),
    mustFail: [
      // ties stay in the order they were written down, not by name
      PLAN(CAP_OK, "sorted(tasks, key=lambda t: t[2])", ""),
      // the mean of every sprint ever, not the recent ones
      PLAN("sum(speeds) // len(speeds)", ORDER_OK, ""),
      // plans for the team's best sprint: optimism, not evidence
      PLAN("max(speeds)", ORDER_OK, ""),
      // stops at the first task that does not fit, so a small task never fills the gap
      PLAN(CAP_OK, ORDER_OK, "").replace('print("skip", name, size)', 'print("skip", name, size)\n        break'),
    ],
    hints: [
      "Start with the capacity: recent already holds the last 3 sprints. Then think about the order you visit the tasks in.",
      "capacity = sum(recent) // len(recent). Sort with a key that is a tuple: priority first, then name. When a task is too big, skip it but do not stop.",
      "for name, size, priority in sorted(tasks, key=lambda t: (t[2], t[0])):  then  if size <= room: plan.append(name), room -= size, print take;  else: print skip.",
    ],
    ai: {
      title: "Honest estimates",
      body:
        "The Software Engineering Code of Ethics asks engineers to make realistic estimates of cost, schedule and quality, and to say how uncertain they are. Promising more than a team can deliver leads to rushed work, skipped tests and bugs that reach real people.",
      question: "The team finishes about 11 points a sprint. A manager wants 20 points done by Friday. What should you do?",
      options: [
        "Agree to 20 and hope the team works late",
        "Show the evidence, plan about 11 points, and agree together what waits for the next sprint",
        "Quietly drop the testing to save time",
      ],
      answer: 1,
      why: "Being honest about estimates is part of being a professional. The evidence lets the manager choose what matters most, instead of finding out on Friday that the promise was impossible.",
    },
  },

  // ------------------------------------------------------------ 3. Twist: regression test first, then the fix
  {
    kind: "code",
    title: "Bug #17",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["module", "param", "error"],
    mission:
      "A passenger filed bug #17: \"At 22:10 the app said the next ferry was at 06:00. That one is tomorrow! It should say there are no more ferries today.\" Professionals write a failing test before they fix a bug. Add a regression test to tests.py that release 1.0 FAILS, then fix next_ferry in timetable.py so it returns None after the last ferry. main.py runs the suite on both versions, then answers today's passengers while Nano walks one step per passenger.",
    learn:
      "A regression test reproduces a reported bug. Write it first and watch it fail on the old code: that proves it really catches the bug. After the fix it passes, and it stays in the suite so the bug can never quietly come back.",
    ...trails(
      bug17("E", [360, 420, 480, 600, 720, 1080, 1260], [["Ana", 350], ["Ben", 480], ["Mali", 1270], ["Tom", 700]]),
      bug17("S", [400, 460, 520, 900, 1200], [["Pim", 1210], ["Nok", 455], ["Lek", 1200], ["Jo", 1439], ["Kai", 0]]),
      bug17("W", [330, 390, 450, 510, 990], [["Dao", 991], ["Fah", 330], ["Gun", 500], ["Ice", 989], ["Jay", 1100], ["Kim", 10]]),
    ),
    palette: ["F", "rep", "if", "ifelse", "fn"],
    par: 33,
    starter: PROJECT_17(">=", "times[0]", "        # bug #17: add a regression test here\n"),
    solution: PROJECT_17(">=", "None", REGRESSION),
    mustFail: [
      // fixes the code but writes no test: nothing stops bug #17 coming back
      PROJECT_17(">=", "None", ""),
      // writes the test but forgets the fix
      PROJECT_17(">=", "times[0]", REGRESSION),
      // a test that passes on release 1.0 too, so it does not reproduce the bug
      PROJECT_17(">=", "None", "        next_ferry(day, 1310) == 1320,    # bug #17?\n"),
      // "fixes" the wrong line: the old test for a ferry leaving right now goes red
      PROJECT_17(">", "None", REGRESSION),
    ],
    hints: [
      "Run it first: both versions pass all 4 old tests, because none of them asks about a time after the last ferry. Your new test must fail on release 1.0.",
      "In the tests list, add a line that asks next_ferry(day, ...) about a time after 1320 and checks that the answer is None. Then look at what next_ferry returns after its loop.",
      "Add  next_ferry(day, 1330) is None,  to the tests list, and change  return times[0]  to  return None  in timetable.py. Expect 4 of 5 on release 1.0 and 5 of 5 on your fix.",
    ],
    ai: {
      title: "Listen to bug reports",
      body:
        "From 1985 to 1987 the Therac-25 radiation therapy machine gave at least six patients massive overdoses, and some died. A software race condition was to blame, and the older hardware safety locks had been removed. When hospitals reported problems, the maker at first insisted the machine could not be at fault.",
      question: "A passenger reports a bug you cannot reproduce on your laptop. What does a professional do?",
      options: [
        "Close the report: it works on my machine",
        "Take it seriously: ask for details, write a test that reproduces it, then fix it",
        "Wait until many people complain",
      ],
      answer: 1,
      why: "Professional codes ask engineers to take reports of risk seriously. A reproducing test turns a complaint into evidence, and keeps the fix in place for good.",
    },
  },

  // ------------------------------------------------------------ 4. Debug: the flaky test
  {
    kind: "code",
    title: "Red, Green, Red",
    tag: "Debug",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["dict", "comp", "module"],
    mission:
      "The CI server runs the suite in several workers. Each worker is a fresh process with its own seed, its own order of tests and its own order of the sign-up form. On the same code, a different test goes red in different workers: the suite is flaky! Two things in alerts.py depend on luck. Fix alerts.py so every worker is green, whatever the order. Do not change the tests.",
    learn:
      "A flaky test passes or fails by luck, so nobody trusts it. Common causes: results that follow the order the input arrived in, and shared global state that one test leaves behind for the next. Make results deterministic (sort them) and keep each call's state local.",
    ...trails(
      ci("E", [
        { seed: 4821, tests: ["test_send_nok", "test_list"], form: SORTED },
        { seed: 907, tests: ["test_send_nok", "test_send_yai"], form: SHUFFLED_B },
        { seed: 3316, tests: ["test_list", "test_send_yai"], form: SHUFFLED_A },
      ]),
      ci("S", [
        { seed: 15, tests: ["test_send_yai", "test_send_nok"], form: SHUFFLED_C },
        { seed: 2604, tests: ["test_list"], form: SHUFFLED_B },
        { seed: 731, tests: ["test_list", "test_send_nok", "test_send_yai"], form: SORTED },
        { seed: 88, tests: ["test_send_yai"], form: SHUFFLED_A },
      ]),
      ci("N", [
        { seed: 5150, tests: ["test_list", "test_send_yai"], form: SORTED },
        { seed: 42, tests: ["test_send_yai", "test_list", "test_send_nok"], form: SHUFFLED_C },
        { seed: 1999, tests: ["test_send_nok"], form: SHUFFLED_A },
      ]),
    ),
    palette: ["F", "rep", "if", "ifelse", "fn"],
    par: 29,
    starter: FLAKY(LIST_BUG, SEND_BUG),
    solution: FLAKY(LIST_OK, SEND_OK),
    mustFail: [
      // sorts the list but keeps the shared counter: the second send in a worker still goes red
      FLAKY(LIST_OK, SEND_BUG),
      // fixes the counter but keeps the sign-up order
      FLAKY(LIST_BUG, SEND_OK),
      // runs the tests in a fixed order instead of fixing the code: still red
      FLAKY(LIST_BUG, SEND_BUG, 2, 'sorted(run["tests"])'),
      // "updates the snapshot": makes today's failing number the expected one
      FLAKY(LIST_OK, SEND_BUG, 5),
    ],
    hints: [
      "Read the RED lines: which tests fail, and in which workers? Compare a green worker with a red one: what is different about its order of tests and its form?",
      "test_list fails when the form is not in name order: subscribers returns names in the order the dictionary was filled. A send test fails when another send ran first: sent is shared and never starts again.",
      "Wrap the comprehension in sorted( ... ) in subscribers. In send_alerts, drop global sent and count with a local count = 0, count += 1, return count.",
    ],
    ai: {
      title: "When the computer is trusted too much",
      body:
        "In the UK Post Office Horizon scandal, faulty accounting software showed cash missing from branches. From 1999 to 2015 more than 900 sub-postmasters were prosecuted, because the computer's numbers were trusted over people. Bugs in Horizon had been known about, but were not openly reported.",
      question: "A test fails now and then, and a teammate wants to mark it 'skip' so the release can go out. What should you do?",
      options: [
        "Skip it: a test that only fails sometimes does not matter",
        "Find out why it fails and tell the team what you know before releasing",
        "Delete the test so nobody sees it fail",
      ],
      answer: 1,
      why: "An unexplained failure is evidence that something may be wrong. Professionals investigate it and are honest about known problems, because hidden bugs can hurt real people.",
    },
  },

  // ------------------------------------------------------------ 5. Boss: ferry alerts, end to end
  {
    kind: "code",
    title: "Ferry Alerts Go Live",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["module", "tuple", "dict"],
    mission:
      "Sprint review day! Deliver the ferry alerts feature from its 4 user stories (written in alerts.py) and pass the review checklist: every test passes, every story has a passing test, and your tests catch bug #17 if the reviewer puts release 1.0's next_ferry back. Build alerts_for, add tests for S3 and S4 to tests.py, then main.py sends today's alerts and Nano runs the first ferry, one step per alert.",
    learn:
      "Delivering a feature means more than code that runs: each user story gets an acceptance test, old bugs keep their regression tests, results are deterministic, and a review checks that the tests can really fail. Then it ships.",
    ...trails(
      golive(
        "E",
        { "Koh Nok": [360, 450, 540, 1080, 1290], "Koh Yai": [380, 620, 1200], "Koh Lan": [400, 700] },
        [["Mali", "Koh Yai"], ["Ana", "Koh Nok"], ["Tom", "Koh Nok"], ["Ben", "Koh Lan"], ["Dao", "Koh Yai"]],
        [["Koh Nok", 450, 12], ["Koh Yai", 620, -1], ["Koh Lan", 400, 3], ["Koh Yai", 1200, -1], ["Koh Nok", 1080, 5]],
      ),
      golive(
        "S",
        { "Koh Nok": [400, 500, 900], "Koh Yai": [420, 1260] },
        [["Win", "Koh Yai"], ["Fah", "Koh Nok"], ["Ploy", "Koh Yai"], ["Arun", "Koh Yai"]],
        [["Koh Yai", 1260, -1], ["Koh Nok", 500, 4], ["Koh Yai", 420, 7]],
      ),
      golive(
        "N",
        { "Koh Lan": [380, 440, 500, 560], "Koh Mak": [600, 1000] },
        [["Lek", "Koh Mak"], ["Kai", "Koh Lan"], ["Jo", "Koh Lan"]],
        [["Koh Lan", 440, -1], ["Koh Mak", 1000, 5], ["Koh Lan", 560, -1], ["Koh Mak", 600, 2]],
      ),
    ),
    palette: ["F", "rep", "if", "ifelse", "fn"],
    par: 59,
    starter: PROJECT_BOSS(ALERTS_STUB, "        # S3: a cancelled ferry names the next one, or says there are no more today\n        # S4: alerts come in name order, whatever order people signed up in\n"),
    solution: PROJECT_BOSS(ALERTS_OK(), S3_LAST + S4_TEST),
    mustFail: [
      // the feature works, but S3 and S4 have no tests
      PROJECT_BOSS(ALERTS_OK(), ""),
      // the S3 test only cancels a morning ferry, so it cannot catch bug #17
      PROJECT_BOSS(ALERTS_OK(), S3_MIDDAY + S4_TEST),
      // a cancelled ferry names itself as the next one
      PROJECT_BOSS(ALERTS_OK("time"), S3_LAST + S4_TEST),
      // exactly 5 minutes late is not "less than 5", so it needs an alert
      PROJECT_BOSS(ALERTS_OK("time + 1", "late > 5"), S3_LAST + S4_TEST),
      // alerts in sign-up order (the flaky bug from Red, Green, Red)
      PROJECT_BOSS(ALERTS_OK("time + 1", "late >= 5", "out"), S3_LAST + S4_TEST),
    ],
    hints: [
      "Build alerts_for one story at a time and run after each: the tests line and the checklist show what is still missing. Copy the shape of the S1 and S2 tests for S3 and S4.",
      "Loop over the delays: late == -1 is a cancellation, which asks next_ferry about the time just after it (time + 1); late >= 5 is a late message; anything else continues. Return sorted(out). Your S3 test must cancel the LAST ferry of the day, or bug #17 would slip past it.",
      'Make a routes dictionary from the form, then for each subscriber of the route append name + ": " + route + " " + clock(time) + " " + msg. Test S3 with ["Koh Nok", 1320, -1] and S4 with ["Koh Nok", 420, 10]: both expect Ana before Tom.',
    ],
    ai: {
      title: "Ship it, but for whom?",
      body:
        "The ACM Code of Ethics (2018) says computing professionals should contribute to society and human well-being, avoid harm and be fair, and that the public good should be the central concern. Accessibility is part of this: a feature should not leave out the people who need it most.",
      question: "The ferry alerts only reach smartphone apps. Some older islanders have no smartphone. The launch is today. What would you do?",
      options: [
        "Launch now and never think about it again",
        "Launch now, tell the team who is left out, and plan text messages or harbor screens for the next sprint",
        "Stop the launch until every passenger can be reached",
      ],
      answer: -1,
      whyEach: [
        "The app helps many people today, but ignoring the passengers it misses would leave them stranded without warning.",
        "A balanced choice: the benefit arrives now, the gap is reported honestly, and the team plans to close it.",
        "This is fair to every passenger, but holding back the feature also delays help for everyone who could use it today. Sometimes waiting is right, but it has a cost.",
      ],
      why: "Professional responsibility means asking who a system helps and who it leaves out, being honest about the gaps, and planning to fix them.",
    },
  },
];
