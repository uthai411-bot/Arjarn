// Island 120 "Timeslice Tower" (G12, island 7 of 12: Code Craft 3: Paths, Machines and Safety (exam year)).
// Topic: Sharing the CPU: first-come-first-served and round robin, and why two programs sharing data can clash
// Strands: SYS, ALG, PRG. Theme: hall. Full brief: docs/botopia-islands.json ("120").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 120.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: processes (name, burst) run in order; predict the timeline string 'AAABBC' and each waiting time.
//   2. Practice (py2, write-program): Quantum 2 with a deque: print the Gantt string and the total waiting time (integers); compare with FCFS.
//   3. Twist (py2, write-program): Two workers each do read x, add 1, write x. List all 6 interleavings (recursively) and print the final x for each; some lose an update.
//   4. Debug (py2, fix-bug): An unfinished process is not re-queued, and the clock adds a full quantum even when a job finishes early.
//   5. Boss (py2, mini-project): Process objects hold robot moves; schedule them round robin so the interleaved moves get Nano past the guards; print the log.
//
// Notes:
// - Practice, Debug and Boss import collections.deque, and Nano's Python only allows import on "uni"
//   levels, so those three set py2Mode: "uni" (nothing else changes for the child).
// - Twist: "read x, add 1, write x" is two shared-memory steps per worker (the add happens in the
//   worker's own register: x = tmp + 1), which is exactly why there are 4! / (2! * 2!) = 6 interleavings.
//   The test maps vary the start value and each worker's amount so the lost update is visible.
// - Boss: the "guards" are the hall's edges: the route only exists for the round-robin order of the
//   moves, so first-come-first-served (or a scheduler that forgets to re-queue) walks Nano off the floor.
//   Every map, its log and its route are worked out below from the processes, so they always match.
import type { LevelDef, PyData } from "../levels.ts";
import { trail, trails, type TrailSpec } from "./trail.ts";

// ---------------------------------------------------------------- helpers

type Job = [string, number];

/** round robin on jobs that all arrive at time 0: the Gantt string, finish lines and total wait */
function roundRobin(jobs: Job[], quantum: number) {
  const q: Job[] = jobs.map(([n, b]) => [n, b]);
  const burst = new Map(jobs);
  let clock = 0;
  let gantt = "";
  let wait = 0;
  const done: string[] = [];
  while (q.length) {
    const [name, left] = q.shift()!;
    const run = Math.min(quantum, left);
    gantt += name.repeat(run);
    clock += run;
    if (left > run) q.push([name, left - run]);
    else {
      done.push(`${name} done at ${clock}`);
      wait += clock - burst.get(name)!;
    }
  }
  return { gantt, wait, done };
}

/** total waiting time if the jobs simply run in order */
function fcfsWait(jobs: Job[]) {
  let clock = 0;
  let wait = 0;
  for (const [, b] of jobs) {
    wait += clock;
    clock += b;
  }
  return wait;
}

/** Practice map: one hall tile per CPU tick, so Nano climbs exactly len(gantt) tiles */
function rrMap(dir: "E" | "S" | "N", jobs: Job[]): TrailSpec {
  const r = roundRobin(jobs, 2);
  return { moves: `${dir}${r.gantt.length}`, vars: { jobs: jobs as PyData }, out: [r.gantt, String(r.wait)] };
}

/** Debug map: winding road, a quantum and jobs; out = finish lines and the total wait */
function debugMap(moves: string, quantum: number, jobs: Job[]): TrailSpec {
  const r = roundRobin(jobs, quantum);
  return { moves, vars: { quantum, jobs: jobs as PyData }, out: [...r.done, `total wait ${r.wait}`] };
}

/** Twist map: every order of A A B B, the final x for each, and how many orders lose an update */
function raceMap(moves: string, start: number, a: number, b: number): TrailSpec {
  const add: Record<string, number> = { A: a, B: b };
  const orders: string[] = [];
  const build = (o: string, na: number, nb: number) => {
    if (na === 0 && nb === 0) orders.push(o);
    if (na > 0) build(o + "A", na - 1, nb);
    if (nb > 0) build(o + "B", na, nb - 1);
  };
  build("", 2, 2);
  const out: string[] = [];
  let lost = 0;
  for (const o of orders) {
    let x = start;
    const tmp: Record<string, number> = {};
    for (const w of o) {
      if (w in tmp) x = tmp[w] + add[w];
      else tmp[w] = x;
    }
    out.push(`${o} ${x}`);
    if (x !== start + a + b) lost++;
  }
  out.push(`lost ${lost}`);
  return { moves, vars: { start, add }, out };
}

/** Boss map: run the processes round robin, turn the interleaved moves into Nano's road, and log each slice */
function bossMap(dir: "N" | "E" | "S" | "W", procs: Array<[string, string]>, quantum: number): TrailSpec {
  const q = procs.map(([name, moves]) => ({ name, moves, pc: 0 }));
  const log: string[] = [];
  let seq = "";
  while (q.length) {
    const p = q.shift()!;
    let ran = "";
    for (let i = 0; i < quantum && p.pc < p.moves.length; i++) ran += p.moves[p.pc++];
    log.push(`${p.name} ${ran}`);
    seq += ran;
    if (p.pc < p.moves.length) q.push(p);
  }
  const dirs = ["N", "E", "S", "W"];
  let d = dirs.indexOf(dir);
  const legs: Array<[string, number]> = [];
  for (const m of seq) {
    if (m === "L") d = (d + 3) % 4;
    else if (m === "R") d = (d + 1) % 4;
    else if (legs.length && legs[legs.length - 1][0] === dirs[d]) legs[legs.length - 1][1]++;
    else legs.push([dirs[d], 1]);
  }
  if (legs[0][0] !== dir || seq[0] !== "F" || seq[seq.length - 1] !== "F") throw new Error("boss map: the moves must start and end with F");
  return { moves: legs.map(([c, n]) => c + n).join(" "), vars: { procs: procs as PyData, quantum }, out: log };
}

// ---------------------------------------------------------------- programs

const WALK = "while not at_flag():\n    forward()";
const FOLLOW = "while not at_flag():\n    if path_ahead():\n        forward()\n    elif path_left():\n        left()\n    else:\n        right()";

// Tutorial
const FCFS_TRACE =
  'jobs = [("A", 3), ("B", 2), ("C", 1)]\nclock = 0\ntimeline = ""\ntotal = 0\nfor name, burst in jobs:\n    print(name, "waits", clock)\n    total = total + clock\n    timeline = timeline + name * burst\n    clock = clock + burst\nprint(timeline)\nprint("total wait", total)';

// Practice
const RR = (slice: string, take: string) =>
  `from collections import deque\nburst = dict(jobs)\nq = deque(jobs)\nclock = 0\ngantt = ""\nwait = 0\nwhile q:\n    name, rest = q.${take}()\n    run = ${slice}\n    gantt += name * run\n    clock += run\n    if rest > run:\n        q.append([name, rest - run])\n    else:\n        wait += clock - burst[name]\nprint(gantt)\nprint(wait)\nfor tick in gantt:\n    forward()`;
const RR_OK = RR("min(2, rest)", "popleft");

// Debug
const SCHED = (clockStep: string, requeue: boolean) =>
  "from collections import deque\nburst = dict(jobs)\nq = deque(jobs)\nclock = 0\nwait = 0\nwhile q:\n    name, rest = q.popleft()\n    run = min(quantum, rest)\n" +
  `    clock += ${clockStep}\n    rest -= run\n    if rest == 0:\n        print(name, "done at", clock)\n        wait += clock - burst[name]\n` +
  (requeue ? "    else:\n        q.append([name, rest])\n" : "") +
  `print("total wait", wait)\n${FOLLOW}`;

// Twist
const RUN_ATOMIC = (write: string) =>
  `def run(order):\n    x = start\n    tmp = {}\n    for w in order:\n        if w in tmp:\n            x = ${write}\n        else:\n            tmp[w] = x\n    return x`;
const RUN = RUN_ATOMIC("tmp[w] + add[w]");
const BUILD =
  'def build(order, a, b):\n    if a == 0 and b == 0:\n        orders.append(order)\n    if a > 0:\n        build(order + "A", a - 1, b)\n    if b > 0:\n        build(order + "B", a, b - 1)';
const REPORT = (fill: string) =>
  `orders = []\n${fill}\nlost = 0\nfor order in orders:\n    x = run(order)\n    print(order, x)\n    if x != start + add["A"] + add["B"]:\n        lost += 1\nprint("lost", lost)\n${WALK}`;

// Boss
const PROCESS =
  'class Process:\n    def __init__(self, name, moves):\n        self.name = name\n        self.moves = moves\n        self.pc = 0\n\n    def done(self):\n        return self.pc == len(self.moves)\n\n    def step(self):\n        m = self.moves[self.pc]\n        self.pc += 1\n        if m == "F":\n            forward()\n        elif m == "L":\n            left()\n        else:\n            right()\n        return m';
const SCHEDULER = (slice: string, requeue: boolean) =>
  `from collections import deque\n\n${PROCESS}\n\nq = deque([Process(p[0], p[1]) for p in procs])\nwhile q:\n    p = q.popleft()\n    ran = ""\n    for i in range(${slice}):\n        if not p.done():\n            ran += p.step()\n    print(p.name, ran)\n` +
  (requeue ? "    if not p.done():\n        q.append(p)" : "");

// ---------------------------------------------------------------- maps

const P1: Job[] = [["A", 5], ["B", 2], ["C", 3]];
const P2: Job[] = [["L", 6], ["S", 1], ["T", 1]];
const P3: Job[] = [["X", 3], ["Y", 4], ["Z", 2], ["W", 3]];

const BOSS_A = bossMap("E", [["A", "FFFFFF"], ["B", "RFLF"]], 2);
const BOSS_B = bossMap("E", [["A", "FFFFFF"], ["B", "LFF"], ["C", "RFF"]], 3);
const BOSS_C = bossMap("N", [["A", "FFFF"], ["B", "RFFF"], ["C", "FLFF"]], 2);

// ---------------------------------------------------------------- levels

export const ISLAND_120: LevelDef[] = [
  {
    kind: "predict",
    title: "First Come, First Served",
    tag: "Tutorial",
    theme: "hall",
    mission:
      "Welcome to Timeslice Tower! One CPU has to run three programs (processes). Each has a name and a burst: how many ticks of CPU time it needs. This scheduler is first-come-first-served (FCFS): it runs each process to the end, in order. Read the program and type exactly what it prints.",
    learn:
      "FCFS runs jobs in arrival order, each until it finishes. A job's waiting time is how long it sits in the queue before it starts, so every job waits for the total burst of all the jobs in front of it.",
    view: "py2",
    program: FCFS_TRACE,
    ask: "output",
    ...trail({ moves: "E2 N2 E2" }),
    hints: [
      "The loop prints a waits line BEFORE it adds the burst to the clock. A goes first, so the clock is still 0 when A is printed.",
      "After A the clock is 3, after B it is 3 + 2 = 5. name * burst repeats the letter, so A adds \"AAA\" to the timeline.",
      "The lines are: A waits 0, B waits 3, C waits 5, then the timeline AAABBC, then total wait with 0 + 3 + 5.",
    ],
    ai: {
      title: "Time-sharing was born at MIT",
      body:
        "Early computers ran one job at a time: you handed in your program and came back hours later. In 1961, Fernando Corbató's team at MIT showed CTSS, a time-sharing system that gave each user a tiny slice of CPU time in turn. It switched so fast that everyone felt they had the computer to themselves.",
      question: "Why did time-sharing feel like having your own computer?",
      options: [
        "Each user got a separate CPU",
        "The CPU switched between users many times a second, so nobody waited long for a reply",
        "Programs were made shorter",
      ],
      answer: 1,
      why: "There was still one CPU. Fast switching between short time slices meant every user got a quick response, even though the machine was shared.",
    },
  },
  {
    kind: "code",
    title: "Take Turns, Two Ticks Each",
    tag: "Practice",
    theme: "hall",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["module", "string", "algo"],
    mission:
      "The tower's CPU now uses round robin with a quantum of 2: take the job at the front of a deque, run it for up to 2 ticks, and if it still needs time, put it at the BACK of the queue. jobs is a list like [[\"A\", 5], [\"B\", 2]], and all jobs arrive at time 0. Print the Gantt string (one letter per tick), then the total waiting time (finish time minus burst, added up). Then Nano walks one hall tile per tick. To compare: FCFS would give AAAAABBCCC and a total wait of " +
      fcfsWait(P1) +
      " on map 1, and a total wait of " +
      fcfsWait(P2) +
      " on map 2 (one long job in front of two short ones). Which scheduler wins where?",
    learn:
      "Round robin gives every job a short turn (a quantum), then sends it to the back of the queue. Short jobs finish early instead of waiting behind a long one, so the system feels responsive, even when the total wait is not always lower than FCFS.",
    ...trails(rrMap("E", P1), rrMap("S", P2), rrMap("E", P3)),
    palette: ["F", "while"],
    par: 19,
    starter:
      "from collections import deque\nburst = dict(jobs)\nq = deque(jobs)\nclock = 0\ngantt = \"\"\nwait = 0\n# while the queue is not empty: take the front job, run it for up to 2 ticks,\n# send it to the back if it still needs time, or add its waiting time if it is done\nprint(gantt)\nprint(wait)\nfor tick in gantt:\n    forward()",
    solution: RR_OK,
    mustFail: [
      // first-come-first-served: no quantum, every job runs to the end
      RR("rest", "popleft"),
      // taking from the wrong end of the deque: a stack (last in, first out), not a queue
      RR("min(2, rest)", "pop"),
    ],
    hints: [
      "Loop while q:  and take the front job with  name, rest = q.popleft(). It runs for run = min(2, rest) ticks.",
      "Add name * run to gantt and run to clock. If rest > run, the job is not finished: q.append([name, rest - run]).",
      "Otherwise the job just finished at time clock, so its wait is clock - burst[name]: add that to wait.",
    ],
    ai: {
      title: "Fair turns on AI servers",
      body:
        "An AI chat service has many more users than powerful chips (GPUs). Requests wait in queues, and services often set rate limits: how many requests one user may send per minute. Limits stop one very busy user from filling the queue so everyone else waits.",
      question: "Why might an AI service limit how many requests each user can send per minute?",
      options: [
        "So that one heavy user cannot make everyone else wait",
        "Because AI models get tired",
        "To make the answers shorter",
      ],
      answer: 0,
      why: "The chips are shared. A per-user limit is a simple fairness rule, a bit like a time quantum: each user gets a fair share of the queue.",
    },
  },
  {
    kind: "code",
    title: "The Lost Update",
    tag: "Twist",
    theme: "hall",
    python: true,
    py2: true,
    py2Tags: ["recursion", "string", "dict"],
    mission:
      "Two workers, A and B, share one counter x. Each does two steps: READ x into its own tmp, then WRITE x = tmp + its amount (the adding happens inside the worker, so only the read and the write touch x). run(order) is ready: \"ABAB\" means A reads, B reads, A writes, B writes. Write the recursive build(order, a, b) that puts every possible order of the 4 steps into orders, each order once. At every step try A before B, so AABB comes first and BBAA last. Then print each order with its final x, like AABB 2, and finally lost and how many orders lost an update.",
    learn:
      "When two programs share data and their steps interleave, the result can depend on the order: a race condition. If both read the old value before either writes, one update is lost. Listing every interleaving is how you find the bad ones.",
    ...trails(raceMap("E4", 0, 1, 1), raceMap("S5", 10, 3, 5), raceMap("N3", 7, 2, 4)),
    palette: ["F", "while"],
    par: 27,
    starter: `${RUN}\n\ndef build(order, a, b):\n    # a and b are how many steps A and B still have to do\n    # when both are 0, the order is complete\n    pass\n\n${REPORT('build("", 2, 2)')}`,
    solution: `${RUN}\n\n${BUILD}\n\n${REPORT('build("", 2, 2)')}`,
    mustFail: [
      // shuffling the four letters as if they were all different: 24 orders with repeats
      `${RUN}\n\n${REPORT('def perms(order, rest):\n    if rest == "":\n        orders.append(order)\n    for i in range(len(rest)):\n        perms(order + rest[i], rest[:i] + rest[i + 1:])\nperms("", "AABB")')}`,
      // only the two "obvious" orders: one worker after the other, so no race is ever seen
      `${RUN}\n\n${REPORT('orders = ["AABB", "BBAA"]')}`,
      // believing x = x + 1 is one unbreakable step: the write ignores what was read
      `${RUN_ATOMIC("x + add[w]")}\n\n${BUILD}\n\n${REPORT('build("", 2, 2)')}`,
    ],
    hints: [
      "Base case: when a == 0 and b == 0, the order is complete, so append it to orders.",
      "Otherwise there are up to two choices for the next step: A (if a > 0) or B (if b > 0). Try A first.",
      "if a > 0: build(order + \"A\", a - 1, b)   and   if b > 0: build(order + \"B\", a, b - 1)",
    ],
    ai: {
      title: "A race that blacked out a region",
      body:
        "On 14 August 2003, a race condition in an electricity company's alarm software made the alarms stall silently. Operators did not see that power lines were failing, and the blackout spread across the north-east USA and Canada, leaving about 50 million people without power.",
      question: "Why are race conditions so hard to find by testing?",
      options: [
        "They only happen for some timings of the steps, so most test runs look fine",
        "They only happen in Python",
        "They always crash the program at once",
      ],
      answer: 0,
      why: "A race needs an unlucky interleaving. It may appear once in a million runs, so programmers reason about all orders, or use locks so the read and write cannot be split.",
    },
  },
  {
    kind: "code",
    title: "The Scheduler That Drops Jobs",
    tag: "Debug",
    theme: "hall",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["module", "algo", "list"],
    mission:
      "The tower's round-robin scheduler has two bugs. Jobs that still need time just vanish, because nobody puts them back in the queue. And the clock always jumps a full quantum, even when a job only needed 1 tick. Fix both, so each job prints when it is done (like B done at 5) and the total wait is right. Nano's road-following code at the bottom is fine.",
    learn:
      "A round-robin loop has two duties: an unfinished job goes back to the end of the queue, and the clock moves by the time the job really ran (min(quantum, rest)), not by the full quantum.",
    ...trails(
      debugMap("E3 S2 E3", 3, [["A", 4], ["B", 2], ["C", 5]]),
      debugMap("S3 E4 N2", 2, [["P", 3], ["Q", 1], ["R", 4]]),
      debugMap("E2 N3 E3 S2", 4, [["M", 6], ["N", 3], ["O", 5]]),
    ),
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 23,
    starter: SCHED("quantum", false),
    solution: SCHED("run", true),
    mustFail: [
      // only the queue fixed: the clock still jumps a full quantum
      SCHED("quantum", true),
      // only the clock fixed: unfinished jobs are still dropped
      SCHED("run", false),
    ],
    hints: [
      "Run it and count the done lines: on map 1, A and C never finish. What happens to a job when rest is not 0 yet?",
      "Add an else to the  if rest == 0:  line and put the job back with q.append([name, rest]).",
      "Then look at clock += quantum. A job that only needs 1 more tick should move the clock by 1: use clock += run.",
    ],
    ai: {
      title: "A scheduler bug on Mars",
      body:
        "In 1997 the Mars Pathfinder lander kept resetting itself. A low-priority task held a shared resource that a high-priority task needed, while medium tasks kept running: priority inversion. Engineers found it on Earth and sent a fix that switched on priority inheritance.",
      question: "What lesson does Pathfinder teach about schedulers?",
      options: [
        "Schedulers never have bugs",
        "Small rules about who runs next can break a whole system, so they need careful testing",
        "Space robots should only run one task",
      ],
      answer: 1,
      why: "The bug was in the rules for sharing the CPU and a shared resource. Being able to log and patch the software from Earth saved the mission.",
    },
  },
  {
    kind: "code",
    title: "Round Robin Robot",
    tag: "Boss",
    theme: "hall",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["class", "module", "algo"],
    mission:
      "Top of the tower! Nano's moves are split between processes: procs is a list like [[\"A\", \"FFFF\"], [\"B\", \"RFLF\"]], where F is forward, L left and R right. The floor only has a path for the round-robin order, so a wrong schedule walks Nano off the edge. Finish the Process class (done and step), then schedule the processes round robin with a deque: each turn runs up to quantum moves, prints the log line (like A FF), and goes to the back if it still has moves.",
    learn:
      "An operating system keeps each process as an object with its own state, like a program counter (pc) that remembers the next instruction. The scheduler only decides whose turn it is, and the interleaved instructions are what the machine really does.",
    ...trails(BOSS_A, BOSS_B, BOSS_C),
    palette: ["F", "L", "R", "while", "ifelse", "fn"],
    par: 28,
    starter:
      "from collections import deque\n\nclass Process:\n    def __init__(self, name, moves):\n        self.name = name\n        self.moves = moves\n        self.pc = 0\n\n    def done(self):\n        # True when every move has been run\n        return True\n\n    def step(self):\n        # run moves[pc] with Nano, move pc on by one, and return the move's letter\n        return \"\"\n\n# make a Process for each [name, moves] in procs and put them in a deque.\n# Each turn: take the front process, run up to quantum moves, print the log line,\n# and put it at the back if it is not done.",
    solution: SCHEDULER("quantum", true),
    mustFail: [
      // first-come-first-served: each process runs all its moves in one go
      SCHEDULER("len(p.moves)", true),
      // forgetting to re-queue: every process gets one turn only
      SCHEDULER("quantum", false),
      // a quantum of 1 is still round robin, but it is not the schedule the tower uses
      SCHEDULER("1", true),
    ],
    hints: [
      "Start with the class. pc is the index of the next move, so a process is done when pc has reached the end of its moves. step() runs ONE move: the letter at index pc.",
      "done(): return self.pc == len(self.moves). step(): m = self.moves[self.pc], add 1 to pc, call forward(), left() or right(), return m. Build the queue: q = deque([Process(p[0], p[1]) for p in procs]). Then while q: take p = q.popleft() and start an empty text ran.",
      "for i in range(quantum): if not p.done(): ran += p.step()   then print(p.name, ran), and if not p.done(): q.append(p).",
    ],
    ai: {
      title: "Who goes first on a busy AI server?",
      body:
        "AI servers share expensive chips between thousands of users. Some services give paying customers a faster queue, some share time equally, and some save capacity for schools or emergency services. Each choice is a fairness rule, written into a scheduler.",
      question: "On a busy AI server, what do you think is the fairest rule?",
      options: [
        "Paying users always go first",
        "Everyone gets equal turns, like round robin",
        "Urgent uses, like health or safety, go first",
      ],
      answer: -1,
      whyEach: [
        "Paying for speed keeps the service running, but free users might wait a very long time (starvation).",
        "Equal turns are simple and fair, but an urgent request waits as long as a game or a joke.",
        "Priorities can save time where it matters most, but someone has to decide fairly what counts as urgent.",
      ],
      why: "There is no perfect rule. Real schedulers mix ideas: priorities, fair shares and limits, so nobody waits forever.",
    },
  },
];
