// Island 150 "Semaphore Square" (Y2, island 13 of 14: University Year 2: Algorithms, Structures and Machines).
// Topic: Concurrency: interleavings, race conditions, locks, deadlock and producer-consumer
// Strands: SYS, ALG, DBG. Theme: city. Full brief: docs/botopia-islands.json ("150").
//   1. Tutorial (NEW_KIND:predict, predict-output): Count mode: two threads with 3 steps each. Predict how many schedules exist (20), then list them.
//   2. Practice (py2, write-program): Run every schedule of two increment threads; print the final values and how many lose an update.
//   3. Twist (py2, write-program): Add acquire and release steps; rerun all schedules and print that every final value is correct.
//   4. Debug (py2, fix-bug): Two threads take locks A and B in opposite order. Detect the cycle in the wait-for graph, then fix the lock order.
//   5. Boss (py2, mini-project): A bounded buffer of size 3 with producer and consumer threads under a given schedule; print the buffer log; Nano carries the consumed crates.
//
// Notes on how the briefs were built:
// - The engine has no real threads, so every level simulates them: a thread is a string of steps
//   (R = read the counter into the thread's own tmp, W = write tmp + 1 back, L = acquire the lock,
//   U = release it) and a schedule is a word like "ABBA" saying whose step runs next.
// - Tutorial: the count question is about Nano's moves, so the program walks one square per schedule it
//   lists; the child predicts 20 and then sees all 20 schedules printed.
// - Twist: instead of a scheduler that knows about locks, run() returns None when a thread tries to take a
//   lock that is held: that schedule cannot happen. So the child reuses the Practice code and only adds
//   the lock steps, and the output shows the lock removed every bad schedule.
// - Debug: the wait-for cycle detector is part of the program. So that a broken detector is visible even
//   after the deadlock is fixed, every map also carries last night's crash graph, which the detector must
//   reduce to just the threads in the cycle (threads that only queue behind it are not part of it).
// - Boss: every crate is a move for Nano (F forward, L left, R right), so a crate that is lost, doubled
//   or taken in the wrong order sends Nano off the road as well as spoiling the log.
import type { LevelDef } from "../levels.ts";
import { trail, trails, type TrailSpec } from "./trail.ts";

// ---------------------------------------------------------------- shared: every schedule of two threads

const ORDERS =
  'def orders(a, b):\n    if a == 0 or b == 0:\n        return ["A" * a + "B" * b]\n    return ["A" + s for s in orders(a - 1, b)] + ["B" + s for s in orders(a, b - 1)]';

/** every interleaving of a steps of A with b steps of B, in the same order as ORDERS */
function orders(a: number, b: number): string[] {
  if (a === 0 || b === 0) return ["A".repeat(a) + "B".repeat(b)];
  return [...orders(a - 1, b).map((s) => "A" + s), ...orders(a, b - 1).map((s) => "B" + s)];
}

// ---------------------------------------------------------------- Practice: lost updates

const RUN_PLAIN =
  'def run(order):\n    counter = start\n    tmp = {"A": 0, "B": 0}\n    done = {"A": 0, "B": 0}\n    for t in order:\n        code = A if t == "A" else B\n        op = code[done[t]]\n        done[t] += 1\n        if op == "R":\n            tmp[t] = counter\n        else:\n            counter = tmp[t] + 1\n    return counter';
const RACE_MAIN = (loop = "for order in all_orders:") =>
  `all_orders = orders(len(A), len(B))\nlost = 0\n${loop}\n    final = run(order)\n    print(order, final)\n    if final != start + na + nb:\n        lost += 1\nprint("lost", lost, "of", len(all_orders))\nfor i in range(len(all_orders) - lost):\n    forward()`;
const RACE = (run = RUN_PLAIN, main = RACE_MAIN()) => `A = "RW" * na\nB = "RW" * nb\n\n${ORDERS}\n\n${run}\n\n${main}`;

/** one race map: every schedule with its final value, then the lost count; one square per safe schedule */
function race(na: number, nb: number, start: number, dir: "E" | "S"): TrailSpec {
  const code = { A: "RW".repeat(na), B: "RW".repeat(nb) };
  const all = orders(code.A.length, code.B.length);
  const out: string[] = [];
  let lost = 0;
  for (const o of all) {
    let counter = start;
    const tmp = { A: 0, B: 0 },
      done = { A: 0, B: 0 };
    for (const t of o as Iterable<"A" | "B">) {
      const op = code[t][done[t]++];
      if (op === "R") tmp[t] = counter;
      else counter = tmp[t] + 1;
    }
    out.push(`${o} ${counter}`);
    if (counter !== start + na + nb) lost++;
  }
  out.push(`lost ${lost} of ${all.length}`);
  return { moves: `${dir}${all.length - lost}`, vars: { na, nb, start }, out };
}

// ---------------------------------------------------------------- Twist: locks

const RUN_LOCK = (take = "\n            lock = t") =>
  `def run(order):\n    counter = start\n    lock = ""\n    tmp = {"A": 0, "B": 0}\n    done = {"A": 0, "B": 0}\n    for t in order:\n        code = A if t == "A" else B\n        op = code[done[t]]\n        done[t] += 1\n        if op == "L":\n            if lock != "":\n                return None${take}\n        elif op == "U":\n            lock = ""\n        elif op == "R":\n            tmp[t] = counter\n        else:\n            counter = tmp[t] + 1\n    return counter`;
const LOCK_MAIN =
  'all_orders = orders(len(A), len(B))\npossible = 0\nfinals = set()\nfor order in all_orders:\n    final = run(order)\n    if final is not None:\n        possible += 1\n        finals.add(final)\nprint("possible", possible, "of", len(all_orders))\nprint("finals", sorted(finals))\nfor i in range(possible):\n    forward()';
const LOCKED = (thread = "LRWU", run = RUN_LOCK()) => `A = "${thread}" * na\nB = "${thread}" * nb\n\n${ORDERS}\n\n${run}\n\n${LOCK_MAIN}`;

// ---------------------------------------------------------------- Debug: deadlock at the bank

const ORDER_BUG = "return [src, dst]",
  ORDER_OK = "return sorted([src, dst])",
  ORDER_FLIP = "return [dst, src]";
const CYCLE_BUG = "return path + [t]",
  CYCLE_OK = "return path[path.index(t):] + [t]";
const BANK = (order: string, cycle: string) =>
  `def find_cycle(waits):\n    for first in waits:\n        path = [first]\n        t = waits[first]\n        while t in waits and t not in path:\n            path.append(t)\n            t = waits[t]\n        if t in path:\n            ${cycle}\n    return []\n\ndef lock_order(src, dst):\n    ${order}\n\nprint("crash:", " -> ".join(find_cycle(crash)))\n\nsteps = []\nfor src, dst, amount in jobs:\n    first, second = lock_order(src, dst)\n    steps.append([["lock", first], ["lock", second], ["move", src, dst, amount], ["unlock", second], ["unlock", first]])\n\nowner = {}\npc = [0] * len(jobs)\nk = 0\nwhile True:\n    waits = {}\n    ready = []\n    for i in range(len(jobs)):\n        if pc[i] < 5:\n            op = steps[i][pc[i]]\n            if op[0] == "lock" and op[1] in owner:\n                waits["T" + str(i + 1)] = owner[op[1]]\n            else:\n                ready.append(i)\n    if len(ready) == 0:\n        break\n    i = schedule[k % len(schedule)] - 1\n    k += 1\n    if i not in ready:\n        continue\n    op = steps[i][pc[i]]\n    pc[i] += 1\n    if op[0] == "lock":\n        owner[op[1]] = "T" + str(i + 1)\n    elif op[0] == "unlock":\n        del owner[op[1]]\n    else:\n        money[op[1]] -= op[3]\n        money[op[2]] += op[3]\n\nif len(waits) > 0:\n    print("DEADLOCK", " -> ".join(find_cycle(waits)))\nfor name in sorted(money):\n    print(name, money[name])\nfor j in range(pc.count(5)):\n    forward()`;

// ---------------------------------------------------------------- Boss: the bounded buffer

const DELIVER = 'def deliver(crate):\n    if crate[0] == "F":\n        forward()\n    elif crate[0] == "L":\n        left()\n    else:\n        right()';
const PRODUCE = (wait = "") =>
  `        if empty == 0:\n            print("P waits [" + " ".join(buf) + "]")${wait}\n            continue\n        empty -= 1\n        buf.append(crates[made])\n        made += 1\n        full += 1\n        print("P put", crates[made - 1], "[" + " ".join(buf) + "]")`;
const CONSUME = (take = "popleft") =>
  `        if full == 0:\n            print("C waits [" + " ".join(buf) + "]")\n            continue\n        full -= 1\n        crate = buf.${take}()\n        empty += 1\n        print("C got", crate, "[" + " ".join(buf) + "]")\n        deliver(crate)`;
const BUFFER = (produce = PRODUCE(), consume = CONSUME()) =>
  `from collections import deque\n\n${DELIVER}\n\nbuf = deque()\nempty = 3\nfull = 0\nmade = 0\nfor who in schedule:\n    if who == "P":\n${produce}\n    else:\n${consume}`;
const NO_FULL_CHECK =
  '        empty -= 1\n        buf.append(crates[made])\n        made += 1\n        full += 1\n        print("P put", crates[made - 1], "[" + " ".join(buf) + "]")';

const TURN: Record<string, Record<string, string>> = {
  L: { E: "N", N: "W", W: "S", S: "E" },
  R: { E: "S", S: "W", W: "N", N: "E" },
};
/** the road Nano drives when the crates are delivered in order (Nano starts facing east) */
function roadOf(crates: string[]): string {
  let dir = "E";
  const runs: Array<[string, number]> = [];
  for (const c of crates) {
    if (c[0] !== "F") dir = TURN[c[0]][dir];
    else if (runs.length && runs[runs.length - 1][0] === dir) runs[runs.length - 1][1]++;
    else runs.push([dir, 1]);
  }
  return runs.map(([d, n]) => `${d}${n}`).join(" ");
}
/** one buffer map: the log the size-3 bounded buffer prints for this schedule */
function conveyor(list: string, schedule: string): TrailSpec {
  const crates = list.split(" ");
  const buf: string[] = [];
  const out: string[] = [];
  let made = 0;
  for (const who of schedule) {
    if (who === "P") {
      if (buf.length === 3) out.push(`P waits [${buf.join(" ")}]`);
      else {
        buf.push(crates[made++]);
        out.push(`P put ${crates[made - 1]} [${buf.join(" ")}]`);
      }
    } else if (!buf.length) out.push("C waits []");
    else {
      const c = buf.shift();
      out.push(`C got ${c} [${buf.join(" ")}]`);
    }
  }
  if (made !== crates.length || buf.length) throw new Error(`schedule ${schedule} does not move every crate`);
  return { moves: roadOf(crates), vars: { crates, schedule }, out };
}

export const ISLAND_150: LevelDef[] = [
  {
    kind: "predict",
    title: "Twenty Ways to Cross",
    tag: "Tutorial",
    theme: "city",
    mission:
      "Semaphore Square's traffic computer runs two threads. Thread A has 3 steps (A1 A2 A3) and thread B has 3 steps (B1 B2 B3). Each thread keeps its own order, but the computer may switch threads at any moment. The program lists every possible schedule, and Nano walks one square for each schedule it lists. How many squares will Nano walk?",
    learn:
      "An interleaving (a schedule) mixes the steps of two threads but keeps each thread's own order. Threads of m and n steps have C(m + n, m) schedules, because a schedule is just a choice of which m of the m + n places belong to the first thread.",
    question: "How many schedules are there, so how many squares will Nano walk?",
    view: "py2",
    program:
      'def step():\n    if not path_ahead():\n        if path_left():\n            left()\n        else:\n            right()\n    forward()\n\ndef schedules(a, b, done):\n    if a == 3 and b == 3:\n        print(" ".join(done))\n        step()\n        return\n    if a < 3:\n        schedules(a + 1, b, done + ["A" + str(a + 1)])\n    if b < 3:\n        schedules(a, b + 1, done + ["B" + str(b + 1)])\n\nschedules(0, 0, [])',
    ask: "count",
    metric: "moves",
    hints: [
      "Every schedule is 6 steps long: three steps of A and three of B. A1 always comes before A2, and A2 before A3.",
      "So a schedule is decided by WHICH 3 of the 6 places hold A's steps; B fills the other places in its own order. How many ways can you pick 3 places out of 6?",
      "C(6, 3) = (6 × 5 × 4) / (3 × 2 × 1). Work it out, and remember Nano walks one square per schedule.",
    ],
    ai: {
      title: "Why apps say 'Not Responding'",
      body:
        "An app's main thread draws the screen and answers your taps. If it waits for something slow, like a download, nothing else can run on it and the app freezes. Android shows an 'app isn't responding' message when the main thread doesn't answer a tap for about 5 seconds.",
      question: "A photo app freezes every time it uploads a picture. What is the usual fix?",
      options: [
        "Do the upload on a background thread, so the main thread keeps answering taps",
        "Ask users to buy a faster phone",
        "Hide the screen until the upload is finished",
      ],
      answer: 0,
      why: "Slow work belongs on another thread. The main thread stays free to draw and react, and the background thread reports back when the upload is done.",
    },
    ...(({ heights, objects }) => ({ heights, objects }))(trail({ moves: "E6 S3 W6 S3 E2" })),
  },
  {
    kind: "code",
    title: "The Lost Update",
    tag: "Practice",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["string", "dict", "algo"],
    mission:
      "Two threads each add 1 to the square's shared visitor counter. But counter += 1 is really two steps: R reads the counter into the thread's own tmp, and W writes tmp + 1 back. Thread A does RW na times and thread B nb times. Write run(order), which plays one schedule and returns the final counter. Then print every schedule with its final value and count the schedules that LOST an update. Nano crosses one street for every schedule that kept every update.",
    learn:
      "A race condition: when threads read and write shared data in separate steps, some schedules overwrite another thread's update. Trying one or two orders is not enough, because the bug hides in the interleavings you didn't try.",
    ...trails(race(1, 1, 0, "E"), race(2, 1, 5, "E"), race(1, 2, 9, "S")),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 29,
    starter: RACE(
      'def run(order):\n    # play one schedule: each thread has its own tmp and its own place in its code\n    # R copies counter into tmp[t]; W sets counter to tmp[t] + 1\n    counter = start\n    return counter',
      'all_orders = orders(len(A), len(B))\nlost = 0\nfor order in all_orders:\n    final = run(order)\n    print(order, final)\n    # count the schedule if an update was lost (the right answer is start + na + nb)\nprint("lost", lost, "of", len(all_orders))\nfor i in range(len(all_orders) - lost):\n    forward()',
    ),
    solution: RACE(),
    mustFail: [
      // counter += 1 treated as one step that can't be split
      RACE(RUN_PLAIN.replace("counter = tmp[t] + 1", "counter += 1")),
      // one tmp shared by both threads instead of one each
      RACE(
        'def run(order):\n    counter = start\n    tmp = 0\n    done = {"A": 0, "B": 0}\n    for t in order:\n        code = A if t == "A" else B\n        op = code[done[t]]\n        done[t] += 1\n        if op == "R":\n            tmp = counter\n        else:\n            counter = tmp + 1\n    return counter',
      ),
      // testing only the two obvious orders: all of A then all of B, and the other way round
      RACE(RUN_PLAIN, RACE_MAIN('all_orders = ["A" * len(A) + "B" * len(B), "B" * len(B) + "A" * len(A)]\nfor order in all_orders:')),
    ],
    hints: [
      "run needs a little state: the counter, tmp for each thread and how far each thread has got (done). Walk through order one letter at a time.",
      "For each letter t: code = A if t == \"A\" else B, op = code[done[t]], then done[t] += 1. If op is \"R\" copy the counter into tmp[t]; otherwise write tmp[t] + 1 into the counter.",
      "Start run with tmp = {\"A\": 0, \"B\": 0} and done = {\"A\": 0, \"B\": 0}, and return counter at the end. In the main loop add: if final != start + na + nb: lost += 1",
    ],
    ai: {
      title: "Two cash machines, one balance",
      body:
        "Two cash machines both read a balance of 100. Each pays out 80 and writes back 20. The bank paid 160 but recorded only one withdrawal: a lost update. Banks prevent it with database transactions, which run all-or-nothing and isolated from each other.",
      question: "Two payments leave the same account at exactly the same moment. What must the bank's system guarantee?",
      options: [
        "One payment must see the balance the other one left, so they never both use the same old balance",
        "The faster payment counts and the slower one is free",
        "Payments that arrive at the same moment are skipped",
      ],
      answer: 0,
      why: "Correct results must look as if the payments ran one after the other. That property is called serializability, and transactions exist to give it.",
    },
  },
  {
    kind: "code",
    title: "Lock the Counter",
    tag: "Twist",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["set", "logic", "algo"],
    py2Limits: { ticks: 400000, size: 600 },
    mission:
      "Fix the race with a lock. Wrap every increment in L (acquire the lock) and U (release it), so each thread is LRWU. In run, L takes the lock; if the OTHER thread holds it, that schedule can never happen, so return None. U frees the lock. Rerun all schedules and print how many are possible and which final values they reach. Nano crosses one street per possible schedule.",
    learn:
      "A lock makes read-and-write one critical section: only one thread can be inside it, so the schedules that lost updates can no longer happen and every final value is correct.",
    ...trails(
      { moves: "E2", vars: { na: 1, nb: 1, start: 0 }, out: ["possible 2 of 70", "finals [2]"] },
      { moves: "E3", vars: { na: 2, nb: 1, start: 3 }, out: ["possible 3 of 495", "finals [6]"] },
      { moves: "S3", vars: { na: 1, nb: 2, start: 7 }, out: ["possible 3 of 495", "finals [10]"] },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 38,
    starter: `A = "RW" * na\nB = "RW" * nb\n\n${ORDERS}\n\ndef run(order):\n    counter = start\n    lock = ""\n    tmp = {"A": 0, "B": 0}\n    done = {"A": 0, "B": 0}\n    for t in order:\n        code = A if t == "A" else B\n        op = code[done[t]]\n        done[t] += 1\n        # L: if the lock is taken this schedule can't happen (return None), else take it\n        # U: free the lock\n        if op == "R":\n            tmp[t] = counter\n        else:\n            counter = tmp[t] + 1\n    return counter\n\nall_orders = orders(len(A), len(B))\npossible = 0\nfinals = set()\nfor order in all_orders:\n    final = run(order)\n    # skip impossible schedules (None); count the others and collect their final values\nprint("possible", possible, "of", len(all_orders))\nprint("finals", sorted(finals))\nfor i in range(possible):\n    forward()`,
    solution: LOCKED(),
    mustFail: [
      // the lock only around the write: both threads can still read the same old value
      LOCKED("RLWU"),
      // the lock is never released
      LOCKED("LRW"),
      // check the lock but forget to take it
      LOCKED("LRWU", RUN_LOCK("")),
    ],
    hints: [
      "The lock must cover the whole increment, from the read to the write. Where do L and U go in each thread's code?",
      "A = \"LRWU\" * na and the same for B. In run keep lock = \"\" (nobody). On L: if lock != \"\": return None, else lock = t. On U: lock = \"\". Keep R and W as before.",
      "In the main loop: if final is not None: possible += 1 and finals.add(final). Each thread only waits for the other, so 'lock != \"\"' is enough.",
    ],
    ai: {
      title: "Hold the seat?",
      body:
        "When you pick a concert seat, many ticket sites lock it for you for a few minutes while you pay. Nobody else can buy it, so it is never sold twice. But if you walk away, the seat stays locked until the timer runs out.",
      question: "For a very busy concert, which rule is fairest?",
      options: [
        "Lock each chosen seat for a few minutes while the buyer pays",
        "No locks: whoever finishes paying first gets the seat, the others get a refund",
        "Lock the seat for as long as the buyer keeps the page open",
      ],
      answer: -1,
      why: "Every choice trades waiting against fairness: a lock keeps the data correct, but someone else always has to wait for it.",
      whyEach: [
        "A short lock stops double selling, and the timer stops a seat being blocked forever, but fans may watch seats vanish while others pay.",
        "Nobody waits, but many people pay and then get a refund, which feels unfair and costs money.",
        "Safe from double selling, but one idle page can block a seat for hours: waiting forever is exactly how apps freeze.",
      ],
    },
  },
  {
    kind: "code",
    title: "Deadlock at the Bank",
    tag: "Debug",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["dict", "graph", "list"],
    mission:
      "Semaphore Bank froze last night. The ops team saved its wait-for graph in crash (each thread -> the thread it waits for). Bug 1: find_cycle should name only the threads IN the cycle, but it also prints the ones just queued behind it. Bug 2: today's transfers still deadlock. Read the DEADLOCK line, find which locks the threads hold and want, and fix the cause. Fix both. Nano walks one square per finished transfer.",
    learn:
      "A deadlock is a cycle in the wait-for graph: every thread in it holds a lock that the next one needs. If all threads take locks in one global order, such a cycle can never form.",
    ...trails(
      {
        moves: "E2",
        vars: {
          money: { A: 100, B: 100 },
          jobs: [["A", "B", 30], ["B", "A", 20]],
          schedule: [1, 2],
          crash: { T3: "T1", T1: "T2", T2: "T1" },
        },
        out: ["crash: T1 -> T2 -> T1", "A 90", "B 110"],
      },
      {
        moves: "S3",
        vars: {
          money: { A: 50, B: 50, C: 50 },
          jobs: [["A", "B", 10], ["B", "C", 20], ["C", "A", 5]],
          schedule: [1, 2, 3],
          crash: { T1: "T2", T2: "T3", T3: "T2" },
        },
        out: ["crash: T2 -> T3 -> T2", "A 45", "B 40", "C 65"],
      },
      {
        moves: "E4",
        vars: {
          money: { A: 40, B: 40, C: 40, D: 40 },
          jobs: [["D", "A", 15], ["B", "C", 5], ["C", "B", 10], ["A", "D", 25]],
          schedule: [2, 3, 1, 4],
          crash: { T4: "T5", T5: "T2", T2: "T3", T3: "T5" },
        },
        out: ["crash: T5 -> T2 -> T3 -> T5", "A 30", "B 45", "C 35", "D 50"],
      },
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 51,
    starter: BANK(ORDER_BUG, CYCLE_BUG),
    solution: BANK(ORDER_OK, CYCLE_OK),
    mustFail: [
      // only the detector fixed: today's run still deadlocks
      BANK(ORDER_BUG, CYCLE_OK),
      // only the lock order fixed: the crash report still blames innocent threads
      BANK(ORDER_OK, CYCLE_BUG),
      // flipping every transfer's order is still two opposite orders
      BANK(ORDER_FLIP, CYCLE_OK),
    ],
    hints: [
      "Run it and read the crash line: draw the arrows of crash on paper. Which threads wait in a circle, and which only wait for a thread in the circle?",
      "find_cycle stops at t, the first thread it meets twice, so the cycle starts where t FIRST appears in path. For the deadlock: T1 locks A then B while T2 locks B then A. Can both always lock in the same order?",
      "In find_cycle return path[path.index(t):] + [t]. In lock_order return sorted([src, dst]), so every transfer locks accounts in alphabetical order.",
    ],
    ai: {
      title: "How databases break a deadlock",
      body:
        "Databases have deadlocks too. PostgreSQL waits deadlock_timeout (1 second by default), then searches the wait-for graph for a cycle. If it finds one, it cancels one transaction with a 'deadlock detected' error so the others can go on.",
      question: "The database cancels your transfer with 'deadlock detected'. What should a well-written banking app do?",
      options: [
        "Retry the transfer, because the cancelled one changed nothing",
        "Tell the customer the money is gone",
        "Keep waiting until the other transfer gives up",
      ],
      answer: 0,
      why: "A cancelled transaction is rolled back completely, so trying again is safe. Waiting is what caused the deadlock in the first place.",
    },
  },
  {
    kind: "code",
    title: "Crate Conveyor",
    tag: "Boss",
    theme: "city",
    python: true,
    py2: true,
    py2Mode: "uni",
    py2Tags: ["module", "list", "logic"],
    mission:
      "Final boss! A producer thread P puts crates on a conveyor that holds 3, and a consumer thread C takes them off and hands each one to Nano (F forward, L left, R right). schedule says whose turn it is. P puts the next crate if a slot is free, otherwise it waits; C takes the OLDEST crate if one is ready, otherwise it waits. Use the two semaphores empty and full, and print every turn; [...] lists the crates on the conveyor, oldest first, with spaces between them.",
    learn:
      "The bounded buffer: the semaphore empty counts free slots and full counts ready crates. A thread that finds its semaphore at 0 waits instead of overfilling or reading nothing, and a FIFO queue keeps the crates in order.",
    ...trails(
      conveyor("F1 F2 L3 F4 R5 F6 F7", "CPPPPCCPPCPCCPCCC"),
      conveyor("F1 R2 F3 F4 L5 F6 F7 L8 F9", "PPPPPCPCCCCPPPCPCPCCCC"),
      conveyor("F1 F2 F3 R4 F5 F6 R7 F8 F9", "PCCPPPPCCCPPPPCPCPCCC"),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 31,
    starter: `from collections import deque\n\n${DELIVER}\n\nbuf = deque()\nempty = 3   # free slots on the conveyor\nfull = 0    # crates ready to take\nmade = 0    # crates the producer has put so far\nfor who in schedule:\n    if who == "P":\n        # [...] = the crates on the conveyor, oldest first, joined with spaces\n        # no free slot: print "P waits [...]"\n        # else: put crates[made] on the conveyor and print "P put <crate> [...]"\n        pass\n    else:\n        # no crate ready: print "C waits [...]"\n        # else: take the oldest crate, print "C got <crate> [...]" and deliver it\n        pass`,
    solution: BUFFER(),
    mustFail: [
      // a stack instead of a queue: the newest crate comes off first
      BUFFER(PRODUCE(), CONSUME("pop")),
      // no waiting when the conveyor is full: it holds 4 and more
      BUFFER(NO_FULL_CHECK),
      // a full conveyor throws the crate away instead of waiting
      BUFFER(PRODUCE("\n            made += 1")),
    ],
    hints: [
      "Each letter of schedule is one turn. Before P puts a crate it needs a free slot (empty > 0); before C takes one it needs a ready crate (full > 0). If not, that thread just waits this turn.",
      "P: if empty == 0, print \"P waits [\" + \" \".join(buf) + \"]\" and continue; otherwise empty -= 1, buf.append(crates[made]), made += 1, full += 1 and print. C is the mirror image with full and empty.",
      "C: full -= 1, crate = buf.popleft() (the OLDEST crate), empty += 1, print(\"C got\", crate, \"[\" + \" \".join(buf) + \"]\") and deliver(crate).",
    ],
    ai: {
      title: "Paying twice by accident",
      body:
        "A payment app sends 'pay 50', then the network times out. Did the payment happen? If the app simply tries again, the customer may pay twice. Payment services such as Stripe accept an idempotency key: a unique id sent with the request, so a repeat with the same key is processed only once.",
      question: "Your payment screen times out and the app wants to try again. What stops a double charge?",
      options: [
        "Send the retry with the same unique request id, so the payment service processes it only once",
        "Retry quickly with a new id before the first one finishes",
        "Never retry: tell the customer to pay in cash",
      ],
      answer: 0,
      why: "With the same id, the payment service sees the second request as a repeat of the first and returns the first result instead of paying again.",
    },
  },
];
