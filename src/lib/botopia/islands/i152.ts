// Island 152 "Process Pier" (Y3, island 1 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Operating systems: processes, shortest-job-first, multi-level feedback queues and aging
// Strands: SYS, ALG. Theme: harbor. Full brief: docs/botopia-islands.json ("152").
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: 4 jobs with arrival and burst under non-preemptive SJF. Predict the timeline string and the average wait x10.
//   2. Practice (py2, write-program): Simulate shortest-remaining-time-first tick by tick; print the Gantt string and waits.
//   3. Twist (py2, write-program): Three queues with quanta 1, 2 and 4; demote jobs that use a full quantum; print the timeline.
//   4. Debug (py2, fix-bug): A long job never runs because short jobs keep arriving. Add aging (boost after 10 ticks) and fix a wait counter that counts running time.
//   5. Boss (py2, mini-project): For 3 workloads, run FCFS, RR and MLFQ and print the best average wait for each; Nano's jobs then run in that order.
//
// Notes on adapting the briefs:
// - Shared rules on every level: a job is [name, arrival tick, burst ticks]; waiting time = finish - arrival - burst;
//   averages are printed x10 with // so they stay whole numbers (45 means 4.5 ticks).
// - Twist and Boss: a job runs its whole slice (no preemption in the middle of a slice), and jobs that arrive
//   during a slice join queue 0 BEFORE the job that is put back at the end of the slice.
// - Debug: a finite run cannot show "never runs", so the starter runs every job to the end and the long job Z
//   comes last of all; with aging, Z jumps to priority 0 after waiting 10 ticks in a row.
// - Boss: "Nano's jobs then run in that order" = Nano's own jobs are visits to the three docks, run
//   shortest-first: the dock with the lowest best average wait first, ending at the flag.
import type { LevelDef } from "../levels.ts";
import { grid, trail } from "./trail.ts";

const ROAD = "while not at_flag():\n    if not path_ahead():\n        if path_left():\n            left()\n        else:\n            right()\n    forward()";

// ---------------------------------------------------------------- level 1: non-preemptive SJF (predict)
const SJF_PROGRAM =
  'jobs = [["A", 0, 6], ["B", 1, 4], ["C", 2, 2], ["D", 4, 3]]\nt = 0\ndone = []\nline = ""\ntotal = 0\nwhile len(done) < len(jobs):\n    ready = [j for j in jobs if j[1] <= t and j[0] not in done]\n    name, arrive, burst = min(ready, key=lambda j: j[2])\n    total += t - arrive\n    line += name * burst\n    t += burst\n    done.append(name)\nprint(line)\nprint(total * 10 // len(jobs))';

// ---------------------------------------------------------------- level 2: SRTF tick by tick
const SRTF = (pick: string) =>
  `rest = {}\nfor name, arr, burst in jobs:\n    rest[name] = burst\ngantt = ""\nt = 0\nwhile sum(rest.values()) > 0:\n    ready = [j for j in jobs if j[1] <= t and rest[j[0]] > 0]\n    if ready:\n${pick}\n        rest[j[0]] -= 1\n        gantt += j[0]\n    else:\n        gantt += "-"\n    t += 1\n    forward()\nprint(gantt)\nfor name, arr, burst in jobs:\n    print(name, gantt.rfind(name) + 1 - arr - burst)`;
const PICK_SRTF = "        j = min(ready, key=lambda j: (rest[j[0]], j[1]))";
const PICK_BURST = "        j = min(ready, key=lambda j: (j[2], j[1]))";
const PICK_FCFS = "        j = min(ready, key=lambda j: j[1])";
/** non-preemptive SJF: once a job starts, it keeps the CPU until it is done */
const NON_PREEMPTIVE = SRTF(
  "        if cur is None or rest[cur[0]] == 0:\n            cur = min(ready, key=lambda j: (j[2], j[1]))\n        j = cur",
).replace('gantt = ""', 'gantt = ""\ncur = None');

// ---------------------------------------------------------------- level 3: MLFQ timeline
const ADMIT = (indent: string, item: string) =>
  `${indent}while todo and todo[0][1] <= t:\n${indent}    qs[0].append(todo.pop(0)${item})`;
const MLFQ = (quanta: string, back: string) =>
  `from collections import deque\nquanta = ${quanta}\nqs = [deque(), deque(), deque()]\nrest = {}\nfor name, arr, burst in jobs:\n    rest[name] = burst\ntodo = list(jobs)\nt = 0\nline = ""\nwhile sum(rest.values()) > 0:\n${ADMIT("    ", "[0]")}\n    busy = [lv for lv in range(3) if len(qs[lv]) > 0]\n    if not busy:\n        line += "-"\n        t += 1\n        continue\n    lv = busy[0]\n    name = qs[lv].popleft()\n    run = min(quanta[lv], rest[name])\n    line += name * run\n    t += run\n    rest[name] -= run\n${ADMIT("    ", "[0]")}\n    if rest[name] > 0:\n        qs[${back}].append(name)\nprint(line)\n${ROAD}`;

// ---------------------------------------------------------------- level 4: aging
const AGING = (o: { boost?: string; waitFixed: boolean }) => {
  const count = o.waitFixed
    ? "        for n in ready:\n            if n != run:\n                wait[n] += 1\n                age[n] += 1"
    : "        for n in ready:\n            wait[n] += 1\n            if n != run:\n                age[n] += 1";
  const boost = o.boost ? `\n                if age[n] ${o.boost}:\n                    prio[n] = 0` : "";
  return `prio = {}\nrest = {}\nage = {}\nwait = {}\nfor name, arr, burst, p in jobs:\n    prio[name] = p\n    rest[name] = burst\n    age[name] = 0\n    wait[name] = 0\nline = ""\nt = 0\nwhile sum(rest.values()) > 0:\n    ready = [j[0] for j in jobs if j[1] <= t and rest[j[0]] > 0]\n    if ready:\n        run = min(ready, key=lambda n: prio[n])\n        rest[run] -= 1\n        age[run] = 0\n        line += run\n        if run == "Z":\n            forward()\n${count}${boost}\n    else:\n        line += "-"\n    t += 1\nprint(line)\nfor name in sorted(wait):\n    print(name, wait[name])`;
};
const pings = (start: number, count: number, gap: number, burst: number) =>
  Array.from({ length: count }, (_, i) => ["ABCDEFGH"[i], start + i * gap, burst, 1]);

// ---------------------------------------------------------------- level 5: choose a scheduler
const RUN = (o: { wait?: string } = {}) =>
  `from collections import deque\ndef run(jobs, quanta):\n    qs = [deque() for q in quanta]\n    rest = {}\n    for name, arr, burst in jobs:\n        rest[name] = burst\n    todo = list(jobs)\n    t = 0\n    wait = 0\n    while sum(rest.values()) > 0:\n${ADMIT("        ", "")}\n        busy = [lv for lv in range(len(qs)) if len(qs[lv]) > 0]\n        if not busy:\n            t += 1\n            continue\n        lv = busy[0]\n        job = qs[lv].popleft()\n        took = min(quanta[lv], rest[job[0]])\n        t += took\n        rest[job[0]] -= took\n${ADMIT("        ", "")}\n        if rest[job[0]] > 0:\n            qs[min(lv + 1, len(qs) - 1)].append(job)\n        else:\n            wait += ${o.wait ?? "t - job[1] - job[2]"}\n    return wait`;
const SCHEDS = 'scheds = [["FCFS", [1000]], ["RR", [2]], ["MLFQ", [1, 2, 4]]]';
const CHOOSE = (avg = "run(jobs, best[1]) * 10 // len(jobs)") =>
  `visits = []\nfor name, jobs in workloads:\n    best = min(scheds, key=lambda s: run(jobs, s[1]))\n    avg = ${avg}\n    print(name, best[0], avg)\n    visits.append((avg, name))`;
const VISIT = (order = "sorted(visits)") =>
  `pos = 0\nfor avg, name in ${order}:\n    step = docks[name] - pos\n    while facing() != ("E" if step > 0 else "W"):\n        right()\n    for i in range(abs(step)):\n        forward()\n    pos = docks[name]`;

const W1 = [
  ["ferry", [["A", 0, 6], ["B", 1, 1], ["C", 3, 2]]],
  ["cargo", [["A", 1, 5], ["B", 4, 7], ["C", 6, 3]]],
  ["fish", [["A", 0, 8], ["B", 2, 1], ["C", 6, 6]]],
];
const W2 = [
  ["ferry", [["A", 2, 4], ["B", 2, 3], ["C", 3, 4], ["D", 4, 2]]],
  ["cargo", [["A", 1, 4], ["B", 2, 2], ["C", 4, 8], ["D", 4, 1]]],
  ["fish", [["A", 1, 3], ["B", 4, 9], ["C", 4, 9], ["D", 6, 1]]],
];
const W3 = [
  ["ferry", [["A", 0, 4], ["B", 0, 1], ["C", 3, 7], ["D", 4, 1], ["E", 6, 4]]],
  ["cargo", [["A", 0, 3], ["B", 1, 3], ["C", 2, 5], ["D", 3, 8], ["E", 5, 1]]],
  ["fish", [["A", 0, 1], ["B", 3, 5], ["C", 5, 8], ["D", 5, 5]]],
];

export const ISLAND_152: LevelDef[] = [
  {
    kind: "predict",
    title: "Shortest Boat First",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "Welcome to Process Pier! One crane (the CPU) unloads boats (the jobs). Each job is [name, arrival tick, burst ticks]. This crane uses non-preemptive shortest-job-first: when it is free, it picks the waiting job with the smallest burst and runs it to the end. Read the program and type exactly what it prints: the timeline, one letter per tick, then the average wait x10.",
    learn:
      "Shortest-job-first (SJF) runs the shortest waiting job next. A job's wait is the time it sits ready but not running. When the jobs are all waiting together, running the shortest first gives the smallest possible AVERAGE wait, but only if you know the bursts in advance.",
    view: "py2",
    program: SJF_PROGRAM,
    ask: "output",
    heights: ["1111111", "1111111", "1111111"],
    objects: [".......", "E.....F", "......."],
    hints: [
      "A is the only job at tick 0, so the crane starts A, and non-preemptive means it keeps going for all 6 ticks.",
      "At tick 6, B (4), C (2) and D (3) are all waiting. The smallest burst goes first, then the next smallest.",
      "The order is A, C, D, B. Each job waits from its arrival tick until the tick it starts. Add the four waits, times 10, then // 4.",
    ],
    ai: {
      title: "Hundreds of apps, a few cores",
      body: "A phone may have 8 CPU cores but hundreds of processes and threads: messages, music, maps, the screen itself. The operating system's scheduler gives each one a short turn of a few milliseconds and switches very fast, so it feels as if everything runs at once.",
      question: "How can 8 cores run 300 processes 'at the same time'?",
      options: [
        "Each core runs one process forever and the rest wait until tomorrow",
        "The scheduler switches cores between processes many times a second",
        "The phone secretly has 300 cores",
      ],
      answer: 1,
      why: "Time sharing: each process gets short turns. Switching is so fast that people can't notice, which is why picking WHO goes next matters so much.",
    },
  },
  {
    kind: "code",
    title: "Remaining Time Tug",
    tag: "Practice",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["algo", "dict", "lambda"],
    mission:
      "The new crane can stop a job in the middle! Use shortest-remaining-time-first (SRTF): every tick, among the jobs that have arrived and are not done, run the one with the LEAST time left (ties: earlier arrival). Add its letter to a Gantt string ('-' if nothing is ready), and Nano walks one plank per tick. Print the Gantt string, then each job's wait (finish - arrival - burst) in the order of jobs.",
    learn:
      "SRTF is the preemptive form of SJF: it re-decides every tick, so a short job that arrives can take over from a long one. It gives the smallest average wait, but long jobs can be pushed back again and again.",
    ...trail({ moves: "E16", out: ["AABBCBBDDDDAAAAA", "A 9", "B 1", "C 0", "D 2"], vars: { jobs: [["A", 0, 7], ["B", 2, 4], ["C", 4, 1], ["D", 5, 4]] } }),
    tests: [
      trail({
        moves: "S16",
        out: ["AAABCCCCEDDBBBBB", "A 0", "B 9", "C 0", "D 3", "E 0"],
        vars: { jobs: [["A", 0, 3], ["B", 1, 6], ["C", 4, 4], ["D", 6, 2], ["E", 8, 1]] },
      }),
      trail({ moves: "W15", out: ["-ABBAAAACCDCCCC", "A 2", "B 0", "C 6", "D 0"], vars: { jobs: [["A", 1, 5], ["B", 2, 2], ["C", 3, 6], ["D", 10, 1]] } }),
    ],
    palette: ["F"],
    par: 18,
    starter:
      'rest = {}\nfor name, arr, burst in jobs:\n    rest[name] = burst\ngantt = ""\nt = 0\nwhile sum(rest.values()) > 0:\n    # ready = the jobs that have arrived (j[1] <= t) and still have time left\n    # if any are ready: pick the one with the least time left (ties: earlier arrival),\n    #     take 1 tick off it and add its letter to gantt; otherwise add "-"\n    t += 1\n    forward()\nprint(gantt)\n# for each job: print its name and its wait = finish - arrival - burst\n# (its finish tick is one after the last place its letter appears in gantt)',
    solution: SRTF(PICK_SRTF),
    mustFail: [NON_PREEMPTIVE, SRTF(PICK_BURST), SRTF(PICK_FCFS)],
    hints: [
      "Build ready with a list comprehension: [j for j in jobs if j[1] <= t and rest[j[0]] > 0]. The rest dictionary holds each job's REMAINING time, not its burst.",
      "Pick with min(ready, key=lambda j: (rest[j[0]], j[1])): the tuple compares time left first, then arrival. Then rest[j[0]] -= 1 and gantt += j[0].",
      "For the waits, gantt.rfind(name) is the last tick the job ran, so it finishes at gantt.rfind(name) + 1. Print name and gantt.rfind(name) + 1 - arr - burst.",
    ],
    ai: {
      title: "The tap comes first",
      body: "At 60 frames per second a phone has about 16.7 milliseconds to draw each frame. So the scheduler runs short, urgent work like a tap or an animation before a long photo backup, a bit like SRTF letting short jobs jump ahead. Miss the deadline and you see a stutter, called jank.",
      question: "Why should a tap be handled before a big backup that is already running?",
      options: [
        "The tap is tiny and a person is waiting for it; the backup barely notices the delay",
        "Backups are not important at all",
        "Taps use more battery than backups",
      ],
      answer: 0,
      why: "Running the short job first saves the user a long wait and costs the long job only a moment. That is the SJF idea: it lowers the average wait.",
    },
  },
  {
    kind: "code",
    title: "Three Tide Queues",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["algo", "module", "list"],
    mission:
      "SRTF needs to know every burst in advance, and real schedulers don't. A multi-level feedback queue (MLFQ) learns instead! Three deques: queue 0 (quantum 1), queue 1 (quantum 2), queue 2 (quantum 4). New jobs join queue 0. Always serve the top non-empty queue (queue 0 is the top); a job runs its whole slice. If it used the full quantum and still needs time, it drops one queue (queue 2 stays in 2). Jobs that arrived during the slice join queue 0 before the job is put back. Print the timeline, then Nano follows the boardwalk.",
    learn:
      "MLFQ guesses a job's length from how it behaves: short jobs finish in the fast top queue, and jobs that keep using their whole quantum sink to slower queues with longer slices. No burst times are needed.",
    ...trail({ moves: "E3 S2 E4 N3 E2", out: ["ABCAADBBDDAAAAD"], vars: { jobs: [["A", 0, 7], ["B", 1, 3], ["C", 2, 1], ["D", 5, 4]] } }),
    tests: [
      trail({ moves: "N2 E3 N2 W5 N2", out: ["AAAAAAABCDBCCAACC"], vars: { jobs: [["A", 0, 9], ["B", 4, 2], ["C", 5, 5], ["D", 6, 1]] } }),
      trail({ moves: "W4 S3 E2 S2 W3", out: ["--ABCAABBCCACCCCDDC"], vars: { jobs: [["A", 2, 4], ["B", 3, 3], ["C", 3, 8], ["D", 14, 2]] } }),
    ],
    palette: ["F", "L", "R"],
    par: 35,
    starter:
      'from collections import deque\nquanta = [1, 2, 4]\nqs = [deque(), deque(), deque()]\nrest = {}\nfor name, arr, burst in jobs:\n    rest[name] = burst\ntodo = list(jobs)\nt = 0\nline = ""\nwhile sum(rest.values()) > 0:\n    # 1. move every job in todo that has arrived (todo[0][1] <= t) into qs[0], by name\n    # 2. find the highest queue that is not empty; if none, add "-" and move on one tick\n    # 3. pop the front job, run it for min(quantum, time left), add its letters to line\n    # 4. move in the jobs that arrived during that slice, THEN put the job back one queue lower\n    #    if it still needs time (queue 2 stays in queue 2)\n    t += 1\nprint(line)\nwhile not at_flag():\n    if not path_ahead():\n        if path_left():\n            left()\n        else:\n            right()\n    forward()',
    solution: MLFQ("[1, 2, 4]", "min(lv + 1, 2)"),
    mustFail: [MLFQ("[1, 2, 4]", "lv"), MLFQ("[4, 2, 1]", "min(lv + 1, 2)")],
    hints: [
      "Keep a list todo of jobs not yet arrived. while todo and todo[0][1] <= t: qs[0].append(todo.pop(0)[0]) moves the arrivals in. You need it at the top of the loop AND right after a slice.",
      "busy = [lv for lv in range(3) if len(qs[lv]) > 0] lists the non-empty queues; busy[0] is the highest. If busy is empty, add '-' and t += 1, then continue.",
      "name = qs[lv].popleft(), run = min(quanta[lv], rest[name]), line += name * run, t += run, rest[name] -= run. Then move arrivals in, and if rest[name] > 0: qs[min(lv + 1, 2)].append(name).",
    ],
    ai: {
      title: "Quality of service",
      body: "Apple's systems sort work into quality-of-service classes, from user-interactive (what you are touching) down to background (backups, indexing). Interactive work goes first and gets the fast cores; background work waits and runs on slow, efficient cores. Like MLFQ, the aim is snappy apps without wasting energy.",
      question: "Which job belongs in the lowest, background queue?",
      options: ["Scrolling the page you are reading", "Typing a message", "Backing up last month's photos to the cloud"],
      answer: 2,
      why: "Nobody is waiting for the old-photo backup right now, so it can run slowly, later, or when the phone is charging. Scrolling and typing need answers in milliseconds.",
    },
  },
  {
    kind: "code",
    title: "The Forgotten Barge",
    tag: "Debug",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["algo", "dict", "logic"],
    mission:
      "Jobs are now [name, arrival, burst, priority], and priority 1 beats priority 3. Every tick the ready job with the lowest priority number runs (ties: first in jobs). Z is a long barge job, and Nano rides it: forward() on every tick Z runs. But short pings keep arriving and Z starves! Fix two things: add aging (a job that has waited 10 ticks in a row gets priority 0), and fix the wait counter, which also counts ticks where the job was running.",
    learn:
      "Starvation: a job that never gets the CPU because others always beat it. Aging fixes it by raising a job's priority the longer it waits. And a job's wait only counts ticks when it was ready but NOT running.",
    ...trail({
      moves: "E5",
      out: ["AABBCCDDEEZZZZZFFGGHH", "A 0", "B 0", "C 0", "D 0", "E 0", "F 5", "G 5", "H 5", "Z 10"],
      vars: { jobs: [["Z", 0, 5, 3], ...pings(0, 8, 2, 2)] },
    }),
    tests: [
      trail({
        moves: "N4",
        out: ["AAABBBCCCDDZZZZDEEEFFFGGG", "A 0", "B 0", "C 0", "D 4", "E 4", "F 4", "G 4", "Z 10"],
        vars: { jobs: [["Z", 1, 4, 2], ...pings(0, 7, 3, 3)] },
      }),
      trail({
        moves: "W6",
        out: ["YAABBCCDDEZYYZZZZZEEFFGG", "A 0", "B 0", "C 0", "D 0", "E 8", "F 8", "G 8", "Y 10", "Z 12"],
        vars: {
          jobs: [["Y", 0, 3, 2], ["Z", 0, 6, 4], ["A", 1, 2, 1], ["B", 3, 2, 1], ["C", 5, 2, 1], ["D", 7, 2, 1], ["E", 9, 3, 1], ["F", 12, 2, 1], ["G", 14, 2, 1]],
        },
      }),
    ],
    palette: ["F"],
    par: 32,
    starter: AGING({ waitFixed: false }),
    solution: AGING({ boost: "== 10", waitFixed: true }),
    mustFail: [AGING({ waitFixed: true }), AGING({ boost: "== 10", waitFixed: false }), AGING({ boost: "> 10", waitFixed: true })],
    hints: [
      "Run it and look at the timeline: Z only runs after every ping is done. Then look at age: the code counts it up, but nothing ever reads it.",
      "Aging goes where age[n] grows: when age[n] reaches 10, set prio[n] = 0. For the counter, the running job must not get wait[n] += 1.",
      "Inside for n in ready: put wait[n] += 1 under if n != run, next to age[n] += 1, and add  if age[n] == 10:  prio[n] = 0  right after it.",
    ],
    ai: {
      title: "Trouble on Mars",
      body: "In 1997 NASA's Mars Pathfinder kept resetting itself. A low-priority task held a shared lock, medium tasks kept running, and a high-priority task waited for the lock until a watchdog timer gave up. Engineers on Earth switched on priority inheritance, so a task holding a lock borrows the priority of whoever waits for it, and uploaded the fix.",
      question: "What is the general lesson from Pathfinder and the forgotten barge?",
      options: [
        "Low-priority work can never matter",
        "A scheduler must make sure every waiting task eventually runs",
        "Spacecraft should not use schedulers",
      ],
      answer: 1,
      why: "Strict priorities can leave a task waiting forever, and sometimes everyone else depends on it. Aging and priority inheritance are two ways to make sure it gets its turn.",
    },
  },
  {
    kind: "code",
    title: "Harbor Master",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["algo", "param", "lambda", "module"],
    mission:
      "Final boss! workloads lists three docks, each [name, jobs]. Write run(jobs, quanta) that returns the total wait: FCFS is one queue with a huge quantum [1000], RR is [2], and MLFQ is [1, 2, 4]. For each dock print  name best avg  for the scheduler with the lowest total wait (ties: FCFS, then RR, then MLFQ) and its average wait x10. Then Nano does its own jobs shortest-first: visit the docks in order of lowest avg, along the pier. docks[name] is how many planks east of Nano's start (negative = west).",
    learn:
      "No scheduler wins every workload. FCFS is fine when short jobs arrive first, round robin rescues short jobs stuck behind a long one, and MLFQ adapts when lengths are mixed. Engineers measure on real workloads, then choose.",
    ...grid(["G...S..G..F"], "E", { out: ["ferry MLFQ 13", "cargo FCFS 30", "fish RR 20"], vars: { workloads: W1, docks: { ferry: 3, cargo: 6, fish: -4 } } }),
    tests: [
      grid(["F..G.S...G"], "W", { out: ["ferry FCFS 47", "cargo RR 30", "fish MLFQ 45"], vars: { workloads: W2, docks: { ferry: -5, cargo: -2, fish: 4 } } }),
      grid(["G..S.G....F"], "N", { out: ["ferry RR 34", "cargo MLFQ 52", "fish FCFS 35"], vars: { workloads: W3, docks: { ferry: -3, cargo: 7, fish: 2 } } }),
    ],
    palette: ["F", "R"],
    par: 43,
    starter:
      'from collections import deque\n# def run(jobs, quanta): your MLFQ from Three Tide Queues, with one deque per quantum,\n#     the jobs kept whole in the queues, and the total wait (finish - arrival - burst) returned.\n#     A job that ends a slice still needing time drops one queue, but never below the last one.\nscheds = [["FCFS", [1000]], ["RR", [2]], ["MLFQ", [1, 2, 4]]]\n# for each [name, jobs] in workloads: find the best scheduler, print name, its name, and avg wait x10\n# then visit the docks, lowest avg first: turn right until facing E (or W), walk the planks',
    solution: [RUN(), SCHEDS, CHOOSE(), VISIT()].join("\n"),
    mustFail: [
      [RUN(), SCHEDS, CHOOSE(), VISIT("visits")].join("\n"),
      [RUN(), 'scheds = [["FCFS", [1000]], ["RR", [2]]]', CHOOSE(), VISIT()].join("\n"),
      [RUN({ wait: "t - job[1]" }), SCHEDS, CHOOSE(), VISIT()].join("\n"),
      [RUN(), SCHEDS, CHOOSE("run(jobs, best[1]) * 10 / len(jobs)"), VISIT()].join("\n"),
    ],
    hints: [
      "One function does all three: a single queue with quantum 1000 never cuts a job short (that is FCFS), and a single queue with quantum 2 is round robin. So write MLFQ with len(quanta) queues: qs = [deque() for q in quanta].",
      "Keep whole jobs in the queues, so at the end wait += t - job[1] - job[2]. Pick the best with min(scheds, key=lambda s: run(jobs, s[1])): min keeps the first on a tie. The average is total * 10 // len(jobs).",
      "Save (avg, name) pairs in visits and loop over sorted(visits). For each: step = docks[name] - pos, turn right until facing() is \"E\" if step > 0 else \"W\", forward abs(step) times, then pos = docks[name].",
    ],
    ai: {
      title: "Big cores, little cores",
      body: "Most phone chips mix fast 'big' cores with slow, efficient 'little' cores (Arm's big.LITTLE idea). Background work goes to the little cores. Since Android 6, Doze also gathers background jobs from idle phones and runs them together in short windows, so the phone can sleep in between.",
      question: "Should a phone delay an app's background work to save battery, even if its messages arrive a few minutes late?",
      options: [
        "Yes: a battery that lasts the day matters most",
        "No: people expect messages straight away",
        "It depends on the app and the user",
      ],
      answer: -1,
      why: "There is no single right answer. Phone makers balance battery life against fast updates, and they let urgent messages through.",
      whyEach: [
        "Batching background work saves a lot of energy, which is why Doze exists. A dead phone delivers no messages at all.",
        "Some messages are urgent, so Android lets high-priority notifications through even in Doze.",
        "That is how real systems work: defaults that save battery, plus exceptions for urgent apps and settings that users can change.",
      ],
    },
  },
];
