// Island 155 "Kernel Keep" (Y3, island 4 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Review: scheduling, memory and files, plus deadlock avoidance with the banker's algorithm
// Strands: SYS, DBG, ALG. Theme: hall. Full brief: docs/botopia-islands.json ("155").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: an MLFQ step, an LRU fault count and a path resolution. Predict each.
//   2. Practice (py2, write-program): Given allocation, max and available, print a safe order or 'UNSAFE'.
//   3. Twist (py2, trace-table): Print TLB contents after each of 8 accesses.
//   4. Debug (py2, fix-bug): A banker's check forgets to release resources after a process finishes, and the scheduler double-counts the wait. Fix both.
//   5. Boss (py2, mini-project): Run processes that request memory pages and files; print the scheduler log, faults and any deadlock; Nano escapes the keep.
//
// Notes on how the briefs are built:
// - Every printed answer below is worked out by the small TypeScript models in this file (bankers, rrWaits,
//   tlbTrace, keep), so the maps can never disagree with the stated rules. The verifier then checks that
//   the py2 solutions print exactly the same lines.
// - The banker's safe order is made unique by one stated rule: after a process finishes, look again from
//   P0 (the lowest number that can finish goes next). Nano crosses one block per process that finishes.
// - Twist (trace table): the program prints one trace row per access; the TLB uses FIFO replacement, so it
//   is a different policy from the LRU page frames in the Tutorial. Nano moves one block per TLB miss.
// - Boss: the "files" are locks on shared files (lock / free). One op runs per turn, round robin. The
//   deadlock check is "every live process waited in a row with no progress". Nano escapes along a winding
//   corridor, one block per op that really ran, so a deadlock leaves it part way along.
import type { LevelDef, PyData } from "../levels.ts";
import { trail, type TrailSpec } from "./trail.ts";

// ---------------------------------------------------------------- shared models

/** the banker's safety check: the lowest-numbered process that can finish goes next */
function bankers(alloc: number[][], maxneed: number[][], avail: number[]) {
  const work = [...avail];
  const done: number[] = [];
  let moved = true;
  while (moved) {
    moved = false;
    for (let i = 0; i < alloc.length; i++) {
      if (done.includes(i)) continue;
      if (work.every((w, j) => maxneed[i][j] - alloc[i][j] <= w)) {
        work.forEach((_, j) => (work[j] += alloc[i][j]));
        done.push(i);
        moved = true;
        break;
      }
    }
  }
  return { done, safe: done.length === alloc.length };
}

/** a straight hall of `n` blocks with a small alcove for looks */
function hall(dir: "N" | "E" | "S" | "W", n: number, alcove: "N" | "E" | "S" | "W", at = 1): Pick<TrailSpec, "moves" | "branches"> {
  if (n < 1) throw new Error("hall: Nano must move");
  return { moves: `${dir}${n}`, branches: n > at ? [{ at, moves: `${alcove}1` }] : undefined };
}

const FACE_NOTE = "Nano walks after the printing is done.";

// ---------------------------------------------------------------- 2. Practice: banker's algorithm

function practiceMap(dir: "N" | "E" | "S" | "W", alcove: "N" | "E" | "S" | "W", alloc: number[][], maxneed: number[][], avail: number[]): TrailSpec {
  const b = bankers(alloc, maxneed, avail);
  return {
    ...hall(dir, b.done.length, alcove),
    vars: { alloc, maxneed, avail },
    out: [b.safe ? b.done.map((i) => `P${i}`).join(" ") : "UNSAFE"],
  };
}

const BANKER = (o: { test?: string; release?: boolean; restart?: boolean } = {}) => `m = len(avail)
work = list(avail)
done = []
moved = True
while moved:
    moved = False
    for i in range(len(alloc)):
        need = [maxneed[i][j] - alloc[i][j] for j in range(m)]
        if i not in done and all(${o.test ?? "need[j] <= work[j]"} for j in range(m)):${
          o.release === false
            ? ""
            : `
            for j in range(m):
                work[j] += alloc[i][j]`
        }
            done.append(i)
            moved = True${o.restart === false ? "" : "\n            break"}
if len(done) == len(alloc):
    print(" ".join(["P" + str(i) for i in done]))
else:
    print("UNSAFE")
for i in done:
    forward()`;

// ---------------------------------------------------------------- 3. Twist: TLB trace (FIFO)

function tlbTrace(addrs: number[], pageSize: number, slots: number) {
  const tlb: number[] = [];
  const rows: string[] = [];
  let misses = 0;
  for (const a of addrs) {
    const p = Math.floor(a / pageSize);
    let res = "hit";
    if (!tlb.includes(p)) {
      res = "miss";
      misses++;
      if (tlb.length === slots) tlb.shift();
      tlb.push(p);
    }
    rows.push(`${p} ${res} ${tlb.join(" ")}`);
  }
  return { rows, misses };
}
function twistMap(dir: "N" | "E" | "S" | "W", alcove: "N" | "E" | "S" | "W", addrs: number[], page_size: number, slots: number): TrailSpec {
  if (addrs.length !== 8) throw new Error("twist map: 8 accesses");
  const t = tlbTrace(addrs, page_size, slots);
  return { ...hall(dir, t.misses, alcove, 2), vars: { addrs, page_size, slots }, out: t.rows };
}
const TLB = (o: { page?: string; onHit?: string; evict?: string } = {}) => `tlb = []
for a in addrs:
    p = ${o.page ?? "a // page_size"}
    if p in tlb:
        result = "hit"${o.onHit ? `\n        ${o.onHit}` : ""}
    else:
        result = "miss"
        if len(tlb) == slots:
            tlb.pop(${o.evict ?? "0"})
        tlb.append(p)
        forward()
    print(p, result, " ".join([str(x) for x in tlb]))`;

// ---------------------------------------------------------------- 4. Debug: two bugs

function rrWaits(names: string[], burst: Record<string, number>, quantum: number) {
  let t = 0;
  const left = { ...burst };
  const last: Record<string, number> = Object.fromEntries(names.map((p) => [p, 0]));
  const wait: Record<string, number> = Object.fromEntries(names.map((p) => [p, 0]));
  const queue = [...names];
  while (queue.length) {
    const p = queue.shift()!;
    wait[p] += t - last[p];
    const run = Math.min(quantum, left[p]);
    t += run;
    left[p] -= run;
    last[p] = t;
    if (left[p] > 0) queue.push(p);
  }
  return wait;
}
function debugMap(
  dir: "N" | "E" | "S" | "W",
  alcove: "N" | "E" | "S" | "W",
  names: string[],
  burst: Record<string, number>,
  quantum: number,
  alloc: number[][],
  maxneed: number[][],
  avail: number[],
): TrailSpec {
  const w = rrWaits(names, burst, quantum);
  const b = bankers(alloc, maxneed, avail);
  if (!b.safe) throw new Error("debug map: keep the states safe, so the release bug shows");
  return {
    ...hall(dir, b.done.length, alcove),
    vars: { names, burst, quantum, alloc, maxneed, avail },
    out: [...names.map((p) => `${p} waited ${w[p]}`), `total wait ${names.reduce((s, p) => s + w[p], 0)}`, `safe ${b.done.map((i) => names[i]).join(" ")}`],
  };
}
const SCHED = (lastLine: string | null) => `# ---- scheduler: round robin, everyone arrives at time 0
t = 0
remaining = dict(burst)
last = {p: 0 for p in names}    # the time p last left the CPU
wait = {p: 0 for p in names}
queue = list(names)
while queue:
    p = queue.pop(0)
    wait[p] += t - last[p]
    run = min(quantum, remaining[p])
    t += run
    remaining[p] -= run${lastLine === null ? "" : `\n    ${lastLine}`}
    if remaining[p] > 0:
        queue.append(p)
for p in names:
    print(p, "waited", wait[p])
print("total wait", sum(wait.values()))`;
const CHECK = (release: boolean) => `# ---- banker's safety check
work = list(avail)
done = []
moved = True
while moved:
    moved = False
    for i in range(len(alloc)):
        if i not in done and all(maxneed[i][j] - alloc[i][j] <= work[j] for j in range(len(work))):${
          release
            ? `
            for j in range(len(work)):
                work[j] += alloc[i][j]`
            : ""
        }
            done.append(i)
            moved = True
            break
if len(done) == len(alloc):
    print("safe", " ".join([names[i] for i in done]))
else:
    print("UNSAFE")
for i in done:
    forward()`;
const debugProg = (lastLine: string | null, release: boolean) => `${SCHED(lastLine)}\n\n${CHECK(release)}`;

// ---------------------------------------------------------------- 5. Boss: the keep simulation

type Op = [string, string | number];
/** one op per turn, round robin; LRU page frames; a lock held by anyone else makes the process wait */
function keep(procs: Record<string, Op[]>, size: number) {
  const frames: (string | number)[] = [];
  const held = new Set<string | number>();
  const pc: Record<string, number> = Object.fromEntries(Object.keys(procs).map((p) => [p, 0]));
  const queue = Object.keys(procs);
  const log: string[] = [];
  let faults = 0,
    stuck = 0,
    steps = 0;
  while (queue.length && stuck < queue.length) {
    const p = queue.shift()!;
    const [kind, arg] = procs[p][pc[p]];
    if (kind === "lock" && held.has(arg)) {
      log.push(`${p} ${kind} ${arg} wait`);
      stuck++;
      queue.push(p);
      continue;
    }
    stuck = 0;
    let res = "ok";
    if (kind === "lock") held.add(arg);
    else if (kind === "free") held.delete(arg);
    else if (frames.includes(arg)) {
      res = "hit";
      frames.splice(frames.indexOf(arg), 1);
      frames.push(arg);
    } else {
      res = "fault";
      faults++;
      if (frames.length === size) frames.shift();
      frames.push(arg);
    }
    log.push(`${p} ${kind} ${arg} ${res}`);
    steps++;
    pc[p]++;
    if (pc[p] < procs[p].length) queue.push(p);
  }
  const end = queue.length ? `deadlock ${[...queue].sort().join(" ")}` : "all done";
  return { out: [...log, `faults ${faults}`, end], steps, deadlock: queue.length > 0 };
}
/** a winding corridor: follow the legs, cut off after exactly `n` blocks */
function corridor(n: number, legs: string[]): string {
  const out: string[] = [];
  let left = n;
  for (const leg of legs) {
    if (left <= 0) break;
    const k = Math.min(left, Number(leg.slice(1)));
    out.push(`${leg[0]}${k}`);
    left -= k;
  }
  if (left > 0) throw new Error(`corridor too short by ${left}`);
  return out.join(" ");
}
function bossMap(procs: Record<string, Op[]>, size: number, legs: string[], wantDeadlock: boolean): TrailSpec {
  const k = keep(procs, size);
  if (k.deadlock !== wantDeadlock) throw new Error("boss map: deadlock is not as planned");
  if (k.out.length > 40) throw new Error("boss map: log too long");
  return { moves: corridor(k.steps, legs), vars: { procs: procs as unknown as PyData, size }, out: k.out };
}
const STEP_FN = `def step():
    if not path_ahead():
        if path_left():
            left()
        else:
            right()
    forward()`;
const BOSS = (o: { onHit?: boolean; guard?: boolean; lockTest?: string } = {}) => `${STEP_FN}

frames = []
faults = 0
held = set()
pc = {p: 0 for p in procs}
queue = list(procs)
stuck = 0
steps = 0
while ${o.guard === false ? "queue" : "queue and stuck < len(queue)"}:
    p = queue.pop(0)
    kind, arg = procs[p][pc[p]]
    if ${o.lockTest ?? 'kind == "lock" and arg in held'}:
        print(p, kind, arg, "wait")
        stuck += 1
        queue.append(p)
        continue
    stuck = 0
    result = "ok"
    if kind == "lock":
        held.add(arg)
    elif kind == "free":
        held.remove(arg)
    elif arg in frames:
        result = "hit"${
          o.onHit === false
            ? ""
            : `
        frames.remove(arg)
        frames.append(arg)`
        }
    else:
        result = "fault"
        faults += 1
        if len(frames) == size:
            frames.pop(0)
        frames.append(arg)
    print(p, kind, arg, result)
    steps += 1
    pc[p] += 1
    if pc[p] < len(procs[p]):
        queue.append(p)
print("faults", faults)
if queue:
    print("deadlock", " ".join(sorted(queue)))
else:
    print("all done")
for i in range(steps):
    step()`;

const BOSS_MAIN: Record<string, Op[]> = {
  A: [["page", 1], ["lock", "map"], ["page", 2], ["free", "map"], ["page", 1]],
  B: [["page", 3], ["page", 1], ["lock", "map"], ["page", 4], ["free", "map"]],
  C: [["page", 2], ["page", 5], ["page", 3]],
};
const BOSS_LOCKED: Record<string, Op[]> = {
  A: [["page", 1], ["lock", "map"], ["lock", "key"], ["free", "key"], ["free", "map"]],
  B: [["page", 2], ["lock", "key"], ["lock", "map"], ["free", "map"], ["free", "key"]],
  C: [["page", 1], ["page", 3]],
};
const BOSS_SMALL: Record<string, Op[]> = {
  N: [["lock", "log"], ["page", 7], ["page", 8], ["free", "log"]],
  O: [["page", 7], ["lock", "log"], ["page", 9], ["free", "log"]],
  Q: [["page", 8], ["page", 7]],
};

export const ISLAND_155: LevelDef[] = [
  {
    kind: "predict",
    title: "Morning Rounds",
    tag: "Tutorial",
    theme: "hall",
    mission:
      "Welcome to Kernel Keep, where Nano reviews the whole operating system before the climb out. The keeper's morning rounds have three parts: a multi-level feedback queue (MLFQ) picks who runs, a 3-frame memory uses LRU, and a path is looked up through the directory tree. Read the program and type exactly what it prints, one line per print.",
    learn:
      "Three OS ideas in one reading: MLFQ always serves the highest non-empty queue and drops a job that uses its whole slice; LRU evicts the page unused the longest; a path is resolved one name at a time, and '..' goes back to the parent.",
    view: "py2",
    program: `# 1) MLFQ: three queues; a job that uses its whole slice drops one level
queues = [["A", "B"], [], []]
remaining = {"A": 5, "B": 3}
quantum = [1, 2, 4]
log = []
while queues[0] or queues[1] or queues[2]:
    lvl = 0
    while not queues[lvl]:
        lvl += 1
    job = queues[lvl].pop(0)
    run = min(quantum[lvl], remaining[job])
    remaining[job] -= run
    log.append(job + str(run))
    if remaining[job] > 0:
        queues[min(lvl + 1, 2)].append(job)
print(" ".join(log))

# 2) LRU with 3 frames: the front of the list is the least recently used
frames = []
faults = 0
for page in [1, 2, 3, 1, 4, 2, 5, 1]:
    if page in frames:
        frames.remove(page)
    else:
        faults += 1
        if len(frames) == 3:
            frames.pop(0)
    frames.append(page)
print("faults", faults, frames)

# 3) path lookup: each directory maps names to inode numbers
dirs = {1: {"home": 2, "etc": 3}, 2: {"..": 1, "nano": 4}, 4: {"..": 2, "notes.txt": 9}}
node = 1
seen = [node]
for part in "home/nano/../nano/notes.txt".split("/"):
    node = dirs[node][part]
    seen.append(node)
print(seen)`,
    ask: "output",
    heights: ["11111", "11111", "11111"],
    objects: [".....", "E...F", "....."],
    hints: [
      "Do the three parts one at a time and write the values down as you go. In the MLFQ, both jobs start in queue 0, where the slice is only 1.",
      "MLFQ: A runs 1, then B runs 1, and both drop to queue 1 (slice 2). For LRU, a hit moves the page to the END of the list, and a miss with 3 full frames pops the FRONT one.",
      "MLFQ: in queue 1 A runs 2 and B finishes with its last 2; A finishes in queue 2. LRU: only ONE access is a hit, and the frames end as the three most recently used pages, oldest first. Path: '..' inside inode 4 leads back to inode 2, and seen starts with the root, 1.",
    ],
    ai: {
      title: "Millions of crash reports",
      body:
        "When an app crashes on millions of computers, a crash reporter can send a small report home, with the user's permission. Microsoft's Windows Error Reporting groups reports into buckets by crash signature: where the program died and in which version. Engineers found that a small share of bugs causes most of the crashes.",
      question: "Thousands of new crash reports arrive every hour. What do engineers usually do first?",
      options: [
        "Read every report one by one, in the order they arrived",
        "Group reports with the same signature and fix the biggest buckets first",
        "Ignore crashes that happen on fewer than half of all computers",
      ],
      answer: 1,
      why: "Bucketing turns a flood of reports into a ranked list of bugs. Fixing the largest buckets first helps the most people for each hour of work.",
    },
  },
  {
    kind: "code",
    title: "The Banker's Ledger",
    tag: "Practice",
    theme: "hall",
    python: true,
    py2: true,
    py2Tags: ["algo", "list", "comp"],
    mission: `The keep's banker hands out resources, and must never let the processes get stuck. You get three lists: alloc[i] (what process Pi holds now), maxneed[i] (the most Pi may ever ask for) and avail (what is free). Run the banker's safety check. Pi can finish when need = maxneed[i] - alloc[i] fits inside work in every column; when it finishes it gives back all of alloc[i]. Rule for the order: always pick the LOWEST-numbered process that can finish now, and after each pick start looking again from P0. Print the order like "P2 P0 P1", or "UNSAFE" if some processes can never finish. Then Nano crosses one block for each process that finished. ${FACE_NOTE}`,
    learn:
      "The banker's algorithm keeps a state safe: it pretends to run processes one by one, each one finishing and giving back what it holds. If every process can finish in some order, the state is safe; if work stops growing first, it is unsafe.",
    ...trail(practiceMap("E", "N", [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]], [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]], [3, 3, 2])),
    tests: [
      trail(practiceMap("S", "E", [[1, 0], [2, 1], [0, 1], [1, 1]], [[3, 2], [2, 2], [1, 3], [4, 2]], [1, 1])),
      trail(practiceMap("N", "W", [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1]], [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2]], [1, 1, 1])),
    ],
    palette: ["F"],
    par: 20,
    starter: `m = len(avail)          # how many kinds of resource
work = list(avail)      # a copy: what would be free as processes finish
done = []               # the safe order, as process numbers
# Repeat until no process can finish:
#     find the lowest i not in done whose need (maxneed[i][j] - alloc[i][j]) fits in work for every j
#     it finishes: add alloc[i] to work, add i to done, then start looking again from P0
# print the order like "P1 P3 P0", or "UNSAFE" if some processes never finish
for i in done:
    forward()`,
    solution: BANKER(),
    mustFail: [BANKER({ test: "maxneed[i][j] <= work[j]" }), BANKER({ release: false }), BANKER({ restart: false })],
    hints: [
      "Keep a flag such as moved. Loop  while moved:  and inside it scan i = 0, 1, 2, ... for one process that is not done yet and whose whole need fits in work.",
      "need = [maxneed[i][j] - alloc[i][j] for j in range(m)] and the test is  all(need[j] <= work[j] for j in range(m)). Compare the NEED, not maxneed: what Pi already holds is not asked for again.",
      "When Pi fits: add alloc[i][j] to work[j] for every j, append i to done, set moved = True and break (so the scan restarts at P0). After the loop, the state is safe exactly when len(done) == len(alloc).",
    ],
    ai: {
      title: "Stack traces without your secrets",
      body:
        "A crash report rarely holds the whole memory of your computer. It sends a minidump: the call stack, a few registers and small pieces of memory. The company keeps the debug symbols that turn raw addresses back into function names and line numbers.",
      question: "Why do crash reporters send a small minidump instead of a full copy of memory?",
      options: [
        "Full memory could hold passwords and private files, and it is huge to upload",
        "Small dumps make the crash happen less often",
        "Debug symbols only work on small files",
      ],
      answer: 0,
      why: "A minidump has enough to see where and why the program died, while sending far less personal data over the network.",
    },
  },
  {
    kind: "code",
    title: "TLB Lantern Trace",
    tag: "Twist",
    theme: "hall",
    python: true,
    py2: true,
    py2Tags: ["list", "algo", "string"],
    mission: `The keep's lanterns are a tiny TLB: a cache of recent page numbers, so the CPU can skip the slow page-table walk. For each of the 8 addresses in addrs, the page is  address // page_size. If the page is in the TLB it is a hit. Otherwise it is a miss: if all the slots are full, the OLDEST entry leaves (first in, first out; a hit does not change the order), then the page goes in at the end, and Nano moves forward one block (a page-table walk). After EVERY access print one trace row: the page, hit or miss, then the TLB contents from oldest to newest, like "3 miss 1 3".`,
    learn:
      "A TLB caches page-number translations. A trace table shows the cache after every access, which is the fastest way to see a replacement policy at work. With FIFO a hit does not refresh an entry, unlike LRU.",
    ...trail(twistMap("N", "E", [120, 340, 150, 560, 199, 710, 333, 105], 100, 3)),
    tests: [
      trail(twistMap("E", "S", [64, 300, 70, 900, 520, 10, 1100, 290], 256, 2)),
      trail(twistMap("W", "N", [4096, 9000, 13000, 4100, 21000, 1000, 9500, 30000], 4096, 4)),
    ],
    palette: ["F"],
    par: 12,
    starter: `tlb = []    # oldest page at the front
for a in addrs:
    p = a // page_size
    # hit if p is already in tlb
    # miss: if the TLB is full, remove the OLDEST page; add p at the end; Nano moves one block
    # print the page, "hit" or "miss", then the TLB contents`,
    solution: TLB(),
    mustFail: [
      TLB({ onHit: "tlb.remove(p)\n        tlb.append(p)" }),
      TLB({ evict: "" }),
      TLB({ page: "a % page_size" }),
    ],
    hints: [
      "Build the row after the hit / miss decision, so it shows the TLB AFTER this access. A list where you append at the end and pop index 0 is a FIFO queue.",
      "On a miss: if len(tlb) == slots, tlb.pop(0); then tlb.append(p) and forward(). On a hit change nothing at all (moving the page to the end would make it LRU).",
      'Print with  print(p, result, " ".join([str(x) for x in tlb])). The page is  a // page_size : the remainder  a % page_size  is the offset inside the page, not the page.',
    ],
    ai: {
      title: "Roll out slowly",
      body:
        "On 19 July 2024 a faulty CrowdStrike content update crashed about 8.5 million Windows computers in a few hours, grounding flights and disrupting hospitals and banks. The update went to everyone at once. Afterwards the company said it would send updates in stages, starting with a small canary group.",
      question: "Which release practice limits the damage when an update hides a crash bug?",
      options: [
        "Send it to every computer at the same moment",
        "Send it to a small canary group first, watch the crash rate, then widen step by step",
        "Skip testing so the fix arrives sooner",
      ],
      answer: 1,
      why: "A staged rollout turns a global outage into a small one: if the canaries crash, the rollout stops before it reaches millions.",
    },
  },
  {
    kind: "code",
    title: "Two Ghosts in the Keep",
    tag: "Debug",
    theme: "hall",
    night: true,
    python: true,
    py2: true,
    py2Tags: ["dict", "algo", "comp"],
    mission:
      "The keeper's program has two parts. A round-robin scheduler prints how long each process waited for the CPU, and then a banker's check prints a safe order and Nano crosses one block per process that finishes. Both parts have a ghost. The waits come out far too big, as if some time is counted twice. And the banker says UNSAFE about states that are really safe. Find both bugs and fix them.",
    learn:
      "Two classic simulation bugs: a running total needs its 'since when' marker updated every time, or old time is counted again; and the banker's check only works if a finished process gives its resources back to work.",
    ...trail(debugMap("E", "S", ["A", "B", "C"], { A: 5, B: 3, C: 4 }, 2, [[1, 0], [1, 1], [0, 2]], [[3, 2], [2, 2], [1, 3]], [1, 1])),
    tests: [
      trail(debugMap("S", "W", ["P", "Q", "R", "S"], { P: 3, Q: 6, R: 1, S: 4 }, 3, [[0, 1, 1], [1, 0, 0], [1, 1, 0], [0, 0, 1]], [[1, 2, 2], [2, 1, 1], [1, 2, 0], [1, 1, 1]], [0, 1, 0])),
      trail(debugMap("N", "E", ["X", "Y"], { X: 2, Y: 5 }, 1, [[2, 1], [0, 1]], [[3, 1], [2, 3]], [1, 1])),
    ],
    palette: ["F"],
    par: 35,
    starter: debugProg(null, false),
    solution: debugProg("last[p] = t", true),
    mustFail: [debugProg("last[p] = t", false), debugProg(null, true), debugProg("last[p] = t - run", true)],
    hints: [
      "Test the two parts on their own. For the scheduler, work out by hand when B first runs: it waits 2 time units on the main map. Which variable is meant to remember when a process last left the CPU, and is it ever changed?",
      "The comment says  last  is 'the time p last left the CPU', but nothing updates it, so every turn adds the wait since time 0 again. In the banker, look at what happens to work when a process finishes.",
      "Add  last[p] = t  right after  remaining[p] -= run  (t is already the time p leaves). In the banker, before done.append(i), add a loop:  for j in range(len(work)):  then  work[j] += alloc[i][j].",
    ],
    ai: {
      title: "Record, then replay",
      body:
        "Some crashes appear once in ten thousand runs, because they depend on timing between threads. Mozilla built rr, a tool that records one run of a program on Linux and replays it exactly, again and again, even backwards in a debugger, so the rare crash can be studied step by step.",
      question: "A crash shows up only once in thousands of runs. What helps most?",
      options: [
        "Add a sleep() until it stops happening",
        "Record a failing run and replay it exactly, or stress test until it shows up reliably",
        "Close the bug report as cannot reproduce",
      ],
      answer: 1,
      why: "A bug you can reproduce is half fixed. Recording or stressing turns a rare, random crash into one you can examine; a sleep() only hides a timing bug.",
    },
  },
  {
    kind: "code",
    title: "Escape from Kernel Keep",
    tag: "Boss",
    theme: "hall",
    python: true,
    py2: true,
    py2Tags: ["dict", "set", "algo", "tuple"],
    mission:
      "The final night in the keep! procs maps each process to its list of ops: [\"page\", n] touches page n in a memory that holds size pages (LRU: a hit moves the page to the newest end; a fault evicts the least recently used), [\"lock\", f] takes file f, and [\"free\", f] gives it back. Round robin: the process at the front runs ONE op and goes to the back (it leaves when its ops are done). A lock on a file someone else holds prints a wait and the process goes to the back without moving on. Print one log line per turn, like \"A page 3 fault\", \"B lock map ok\" or \"C lock map wait\"; then \"faults N\"; then \"all done\", or \"deadlock\" with the stuck names in A-Z order if every live process waited in a row with no progress. Nano escapes along the winding corridor, one block per op that really ran.",
    learn:
      "An OS is many small parts working together: a scheduler takes turns, memory replaces pages, locks protect files, and a deadlock is a cycle where every process waits for another. Detecting it means noticing a full round with no progress.",
    ...trail(bossMap(BOSS_MAIN, 3, ["E3", "S2", "E3", "N2", "E3", "S3", "W2", "S2", "E4"], false)),
    tests: [
      trail(bossMap(BOSS_LOCKED, 2, ["S2", "E3", "S2", "W3", "S3"], true)),
      trail(bossMap(BOSS_SMALL, 2, ["W3", "N2", "W2", "S3", "W3", "N4"], false)),
    ],
    palette: ["F"],
    par: 50,
    starter: `${STEP_FN}

frames = []         # pages in memory, least recently used first
faults = 0
held = set()        # files that are locked right now
pc = {p: 0 for p in procs}    # the next op of each process
queue = list(procs)
stuck = 0           # waits in a row with no progress
steps = 0           # ops that really ran
# while there are processes and not everyone has waited in a row:
#     take the front process and its next op: kind, arg = procs[p][pc[p]]
#     a lock on a held file: print the wait, count it, send p to the back, and continue
#     otherwise run the op (lock, free, or page with LRU), print the log line,
#     count the step, move pc on, and send p to the back if it has ops left
# print the faults, then "all done" or "deadlock" with the stuck names sorted
for i in range(steps):
    step()`,
    solution: BOSS(),
    mustFail: [BOSS({ onHit: false }), BOSS({ guard: false }), BOSS({ lockTest: 'kind == "lock" and arg in held and stuck < 0' })],
    hints: [
      "Build it in layers. First the round robin with pc and the queue, printing every op as ok. Then add the page frames, then the locks, and only then the deadlock check.",
      "Pages: on a hit,  frames.remove(arg)  then  frames.append(arg)  (LRU); on a fault, pop(0) when the frames are full and append. A lock on a file in held is a wait: print it, stuck += 1, put p at the back, continue. Any real op sets stuck = 0.",
      'Loop with  while queue and stuck < len(queue):  so a full round of waits stops it. After the loop:  print("faults", faults), then if queue is not empty print "deadlock" and " ".join(sorted(queue)), else "all done". Nano then calls step() steps times.',
    ],
    ai: {
      title: "Blameless postmortems and AI triage",
      body:
        "After a big outage, many teams write a blameless postmortem: what happened, why the system allowed it, and what will stop it next time, without blaming one person. Today machine learning also helps: it clusters similar crash reports and suggests a likely cause, but engineers still confirm it with evidence.",
      question: "An AI tool says a crash is caused by the new file cache. What should the team do?",
      options: [
        "Ship a fix at once, the AI is always right",
        "Treat it as a lead: reproduce the crash and check the evidence before fixing",
        "Blame whoever wrote the file cache",
      ],
      answer: 1,
      why: "AI triage speeds up the search, but it can be wrong. A reproduced crash and real evidence decide the fix, and a blameless review fixes the system, not a person.",
    },
  },
];
