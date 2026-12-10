// Island 172 "Clockwork Cluster" (Y4, island 8 of 14: University Year 4: Advanced Algorithms, Theory, Distributed Systems and the Final Project).
// Topic: Distributed systems: logical clocks, replication, quorums, write-ahead logs, leader election and transactions
// Strands: SYS, NET, ALG. Theme: city. Full brief: docs/botopia-islands.json ("172").
// Levels:
//   1. Tutorial (NEW_KIND:predict, trace-table): Table mode: messages between 3 nodes. Fill each event's clock value.
//   2. Practice (py2, write-program): For N replicas with R and W, print whether reads always see the latest write for 6 settings, then simulate one.
//   3. Twist (py2, write-program): Replay a log after a crash, ignoring uncommitted transactions; print the final state.
//   4. Debug (py2, fix-bug): Two nodes both think they are leader because terms are not compared, and a vote is counted twice. Fix both.
//   5. Boss (py2, mini-project): Replicate Nano's command log to 3 nodes with a leader and quorum writes through a scripted crash; Nano executes only committed commands.
//
// Adaptations:
//   - Tutorial: a table row has to be filled in completely, so each row is the three clocks (A, B, C)
//     right after one event. The event itself is the line of the program the child is reading.
//   - Practice: "simulate one" is a read from R replicas: store holds every replica's [version, value]
//     and reads names the replicas that answered, so the newest version wins. Nano steps forward once
//     for every safe setting, so the walk checks the quorum rule too.
//   - Debug: a simplified Raft. A node's term only changes when it receives a vote (as the candidate) or
//     a heartbeat ("beat"). Some beats are lost or arrive late, which is exactly when the bugs show.
//   - Boss: three nodes A, B and C, with A the first leader. A follower named in a put copies the
//     leader's whole log (Raft's catch-up), so logs are always prefixes of each other. After the leader
//     crashes, the live node with the longest log takes over (the first one in alive on a tie).
import type { LevelDef } from "../levels.ts";
import { grid, trails } from "./trail.ts";

// ---------------------------------------------------------------- 1. Tutorial: Lamport clocks

const LAMPORT = [
  'clock = {"A": 0, "B": 0, "C": 0}',
  "",
  "def show():",
  '    print(clock["A"], clock["B"], clock["C"])',
  "",
  "def local(n):",
  "    clock[n] += 1",
  "    show()",
  "",
  "def send(n):",
  "    clock[n] += 1",
  "    show()",
  "    return clock[n]",
  "",
  "def receive(n, stamp):",
  "    clock[n] = max(clock[n], stamp) + 1",
  "    show()",
  "",
  'local("A")',
  'm1 = send("A")        # A sends m1 to B',
  'local("C")',
  'receive("B", m1)',
  'm2 = send("B")        # B sends m2 to C',
  'receive("C", m2)',
  'm3 = send("C")        # C sends m3 to A',
  'local("A")',
  'receive("A", m3)',
].join("\n");

// ---------------------------------------------------------------- 2. Practice: quorums

const QUORUM = (rule: string, read: string) =>
  `for n, r, w in settings:\n    if ${rule}:\n        print(n, r, w, "fresh")\n        forward()\n    else:\n        print(n, r, w, "stale")\n${read}`;
const READ_NEWEST = 'best = reads[0]\nfor i in reads:\n    if store[i][0] > store[best][0]:\n        best = i\nprint("read", store[best][1])';

// ---------------------------------------------------------------- 3. Twist: write-ahead log

const WALK = "while not at_flag():\n    forward()";
const SHOW_STATE = "for k in sorted(state):\n    print(k, state[k])";
const REPLAY = (start: string) =>
  `done = set()\nfor rec in log:\n    if rec[0] == "commit":\n        done.add(rec[1])\nstate = ${start}\nfor rec in log:\n    if rec[0] == "set" and rec[1] in done:\n        state[rec[2]] = rec[3]\n${SHOW_STATE}\n${WALK}`;

// ---------------------------------------------------------------- 4. Debug: two crowns

const ELECTION = (box: string, add: string, beat: string, check = true) =>
  [
    "role = {}",
    "term = {}",
    "for name in nodes:",
    '    role[name] = "follower"',
    "    term[name] = 0",
    "votes = {}",
    "",
    "for kind, frm, to, t in msgs:",
    '    if kind == "vote":',
    "        term[to] = max(term[to], t)",
    "        key = to + str(t)",
    "        if key not in votes:",
    `            votes[key] = ${box}`,
    `        votes[key].${add}(frm)`,
    "        if len(votes[key]) > len(nodes) // 2:",
    '            role[to] = "leader"',
    '    elif kind == "beat":',
    `        if ${beat}:`,
    '            role[to] = "follower"',
    "            term[to] = t",
    "",
    "leaders = 0",
    "for name in nodes:",
    "    print(name, role[name], term[name])",
    '    if role[name] == "leader":',
    "        leaders += 1",
    ...(check ? ['assert leaders == 1, "split brain: more than one leader!"'] : []),
    WALK,
  ].join("\n");

const v = (frm: string, to: string, t: number) => ["vote", frm, to, t];
const b = (frm: string, to: string, t: number) => ["beat", frm, to, t];

// ---------------------------------------------------------------- 5. Boss: Nano's replicated route

const BOSS = (opts: { majority?: string; pick?: boolean; run?: string; copy?: string } = {}) =>
  [
    'logs = {"A": [], "B": [], "C": []}',
    'alive = ["A", "B", "C"]',
    'leader = "A"',
    "commit = 0",
    "for ev in events:",
    '    if ev[0] == "put":',
    "        logs[leader].append(ev[1])",
    "        for f in ev[2]:",
    `            logs[f] = ${opts.copy ?? "list(logs[leader])"}`,
    `        if ${opts.majority ?? "1 + len(ev[2]) > len(logs) // 2"}:`,
    "            commit = len(logs[leader])",
    "    else:",
    "        alive.remove(ev[1])",
    "        if ev[1] == leader:",
    "            leader = alive[0]",
    ...(opts.pick === false
      ? []
      : ["            for n in alive:", "                if len(logs[n]) > len(logs[leader]):", "                    leader = n"]),
    `run = ${opts.run ?? "logs[leader][:commit]"}`,
    'print("leader", leader)',
    'print("run", " ".join(run))',
    "for c in run:",
    '    if c == "F":',
    "        forward()",
    '    elif c == "L":',
    "        left()",
    "    else:",
    "        right()",
  ].join("\n");

const put = (cmd: string, ...copies: string[]) => ["put", cmd, copies];
const crash = (node: string) => ["crash", node];

export const ISLAND_172: LevelDef[] = [
  // ---------------------------------------------------------------- 1. Tutorial
  {
    kind: "predict",
    title: "Ticking Towers",
    tag: "Tutorial",
    theme: "city",
    mission:
      "Welcome to Clockwork Cluster! Three servers, A, B and C, run the city. They share no clock, so each keeps a Lamport clock: a counter that ticks once for every event. A message carries the sender's clock, and the receiver jumps ahead of it. Trace the program and fill in all three clocks after each event.",
    learn:
      "Lamport clocks: tick before every local event or send, and on a receive set clock = max(own clock, message stamp) + 1. If event a can affect event b, a always gets the smaller number.",
    question: "Each row shows the clocks of A, B and C right after one event. Fill in the empty rows.",
    view: "py2",
    program: LAMPORT,
    ask: "table",
    table: { cols: ["A", "B", "C"], fill: [3, 4, 5, 6, 8] },
    ...grid(["S...F"], "E"),
    hints: [
      "Only one server's clock changes in each row. Copy the other two from the row above.",
      "A send works like a local event: tick, and the new value is the stamp on the message. m1 = 2, because A had already ticked once.",
      "B receives m1 = 2 while its clock is 0, so B becomes max(0, 2) + 1 = 3. The row is 2 3 1. Then do the same for C with m2, and for A with m3.",
    ],
    ai: {
      title: "Clocks that disagree",
      body:
        "Every computer clock drifts a little, so two servers can disagree by milliseconds or more. Google's Spanner database fixes this with GPS receivers and atomic clocks in its data centres, and it even waits out the small doubt that is left before it confirms a write. Many distributed systems use logical clocks instead, like the one you just traced, so they never have to trust the time on a clock.",
      question: "Why can't servers simply order events by the time on their own clocks?",
      options: [
        "Their clocks drift apart, so a later event can get an earlier time",
        "Computers cannot read the time at all",
        "Clocks only count whole hours",
      ],
      answer: 0,
      why: "Clocks on different machines are never exactly in step. A logical clock gives an order that respects cause and effect without trusting the wall clock.",
    },
  },

  // ---------------------------------------------------------------- 2. Practice
  {
    kind: "code",
    title: "Quorum Crossing",
    tag: "Practice",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["tuple", "logic", "list"],
    mission:
      "The city keeps n copies (replicas) of every traffic light setting. A write waits for w replicas to store it, and a read asks r replicas. For each [n, r, w] in settings, print n, r, w and \"fresh\" if every read is sure to meet the latest write, otherwise \"stale\". Step forward once after each fresh one. Then simulate a read: store[i] is replica i's [version, value], and reads lists the replicas that answered. Print \"read\" and the value with the highest version.",
    learn:
      "A read quorum and a write quorum must overlap: if r + w > n, any r replicas share at least one with any w replicas, so a read always sees the newest version. The highest version number wins, not the first answer.",
    ...trails(
      {
        moves: "E3",
        vars: {
          settings: [[3, 2, 2], [3, 1, 1], [5, 3, 3], [5, 2, 3], [5, 1, 5], [4, 2, 2]],
          store: [[6, "yellow"], [7, "green"], [6, "yellow"], [7, "green"], [7, "green"]],
          reads: [0, 2, 3],
        },
        out: ["3 2 2 fresh", "3 1 1 stale", "5 3 3 fresh", "5 2 3 stale", "5 1 5 fresh", "4 2 2 stale", "read green"],
      },
      {
        moves: "S2",
        vars: {
          settings: [[3, 2, 1], [3, 3, 1], [6, 3, 3], [6, 4, 3], [7, 3, 4], [2, 1, 1]],
          store: [[4, "amber"], [5, "red"], [4, "amber"]],
          reads: [2, 1],
        },
        out: ["3 2 1 stale", "3 3 1 fresh", "6 3 3 stale", "6 4 3 fresh", "7 3 4 stale", "2 1 1 stale", "read red"],
      },
      {
        moves: "E4",
        vars: {
          settings: [[5, 3, 2], [5, 4, 2], [4, 1, 4], [4, 3, 2], [9, 5, 5], [9, 4, 5]],
          store: [[9, "white"], [9, "white"], [8, "pink"], [8, "pink"]],
          reads: [2, 3],
        },
        out: ["5 3 2 stale", "5 4 2 fresh", "4 1 4 fresh", "4 3 2 fresh", "9 5 5 fresh", "9 4 5 stale", "read pink"],
      },
    ),
    palette: ["F", "while", "ifelse"],
    par: 11,
    starter:
      "for n, r, w in settings:\n    # fresh or stale? print it, and step forward after a fresh one\n    pass\n\n# ask the replicas in reads and print the newest value",
    solution: QUORUM("r + w > n", READ_NEWEST),
    mustFail: [
      // r + w = n is not enough: the two groups can miss each other
      QUORUM("r + w >= n", READ_NEWEST),
      // majorities are safe, but not the only safe choice (5 1 5 is fresh)
      QUORUM("r > n // 2 and w > n // 2", READ_NEWEST),
      // trusts whichever replica answers first
      QUORUM("r + w > n", 'print("read", store[reads[0]][1])'),
      // picks the biggest value instead of the newest version
      QUORUM("r + w > n", 'print("read", max([store[i][1] for i in reads]))'),
    ],
    hints: [
      "Picture n boxes. The write fills w of them and the read opens r of them. When can the read miss every box the write filled?",
      "The two groups must share at least one replica, so r + w has to be MORE than n. 5 2 3 is stale: 2 + 3 is only 5. For the read, compare store[i][0], the version.",
      "Use if r + w > n: print(n, r, w, \"fresh\") and forward(), else print \"stale\". Then keep best = reads[0] and switch to i whenever store[i][0] > store[best][0].",
    ],
    ai: {
      title: "Dials for speed and safety",
      body:
        "Amazon's Dynamo system, described in 2007, let engineers choose N, R and W for each service. Databases such as Cassandra still work this way. Small R and W make reads and writes fast and keep working when machines fail, but a read may return old data. Choosing R + W > N makes reads see the latest write.",
      question: "A service picks N = 3, R = 1, W = 1 to be as fast as possible. What is the risk?",
      options: [
        "A read can return an old value, because it may ask a replica the write never reached",
        "The data is stored on only one computer",
        "Writes become impossible",
      ],
      answer: 0,
      why: "1 + 1 is not more than 3, so the read and write groups can miss each other. That can be fine for a like counter, but not for a bank balance.",
    },
  },

  // ---------------------------------------------------------------- 3. Twist
  {
    kind: "code",
    title: "After the Blackout",
    tag: "Twist",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["dict", "set", "list"],
    mission:
      "A power cut hit a city server. disk holds the values saved before the log started, and log is the write-ahead log: [\"set\", tx, key, value], [\"commit\", tx] or [\"abort\", tx]. Some transactions committed, some may have aborted, and some were still running when the power went out. Rebuild the state: apply the sets of committed transactions only, in log order. Print every key and value in sorted key order, then walk Nano to the flag.",
    learn:
      "A write-ahead log records every change before it happens. Recovery starts from the saved state and redoes only committed transactions: a transaction without a commit record never happened, whether it was aborted or cut off by the crash.",
    ...trails(
      {
        moves: "E4",
        vars: {
          disk: { ana: 50, ben: 20, cho: 10 },
          log: [
            ["set", 1, "ana", 40], ["set", 1, "ben", 30], ["commit", 1],
            ["set", 2, "cho", 0], ["set", 2, "ana", 100], ["abort", 2],
            ["set", 3, "ben", 25], ["set", 3, "dan", 5], ["commit", 3],
            ["set", 4, "ana", 0], ["set", 4, "cho", 60],
          ],
        },
        out: ["ana 40", "ben 25", "cho 10", "dan 5"],
      },
      {
        moves: "S5",
        vars: {
          disk: { gate: 3, lamp: 1, pump: 7 },
          log: [
            ["set", 7, "lamp", 0], ["set", 8, "pump", 2], ["commit", 8],
            ["set", 7, "gate", 9], ["set", 9, "bell", 1], ["commit", 9],
          ],
        },
        out: ["bell 1", "gate 3", "lamp 1", "pump 2"],
      },
      {
        moves: "E3",
        vars: {
          disk: { bus: 12, tram: 4 },
          log: [
            ["set", 21, "bus", 11], ["abort", 21],
            ["set", 22, "tram", 6], ["set", 22, "bus", 10], ["commit", 22],
            ["set", 23, "tram", 0],
          ],
        },
        out: ["bus 10", "tram 6"],
      },
    ),
    palette: ["F", "while", "if"],
    par: 12,
    starter: `state = dict(disk)\nfor rec in log:\n    if rec[0] == "set":\n        state[rec[2]] = rec[3]\n${SHOW_STATE}\n${WALK}`,
    solution: REPLAY("dict(disk)"),
    mustFail: [
      // the starter: replays every set, even aborted and unfinished ones
      `state = dict(disk)\nfor rec in log:\n    if rec[0] == "set":\n        state[rec[2]] = rec[3]\n${SHOW_STATE}\n${WALK}`,
      // skips aborted transactions but forgets the one the crash cut off
      `bad = set()\nfor rec in log:\n    if rec[0] == "abort":\n        bad.add(rec[1])\nstate = dict(disk)\nfor rec in log:\n    if rec[0] == "set" and rec[1] not in bad:\n        state[rec[2]] = rec[3]\n${SHOW_STATE}\n${WALK}`,
      // starts from nothing instead of the saved state
      REPLAY("{}"),
      // one pass: the commit record comes AFTER the sets, so nothing is ever replayed
      `done = set()\nstate = dict(disk)\nfor rec in log:\n    if rec[0] == "commit":\n        done.add(rec[1])\n    if rec[0] == "set" and rec[1] in done:\n        state[rec[2]] = rec[3]\n${SHOW_STATE}\n${WALK}`,
    ],
    hints: [
      "The starter replays every set. Which transactions should not count? Look for the ones with no commit record.",
      "The commit record comes after a transaction's sets, so use two passes: first collect the committed tx numbers in a set, then replay.",
      'First pass: if rec[0] == "commit": done.add(rec[1]). Second pass: if rec[0] == "set" and rec[1] in done: state[rec[2]] = rec[3].',
    ],
    ai: {
      title: "Write it down first",
      body:
        "Databases such as PostgreSQL and SQLite can use a write-ahead log: a change is saved to the log on disk before the real data files are changed. If the power fails, the database replays the log when it restarts, so committed work is never lost and half-finished work is undone. Cloud databases also send the log to other machines, which keep a copy up to date. A database must also keep transactions apart while they run (isolation). Without it, one transaction could read a change that is later aborted (a dirty read), or two transfers could both read the same balance and the second write would wipe out the first (a lost update).",
      question: "Why must the log record reach the disk BEFORE the change is confirmed to the user?",
      options: [
        "So a crash right after the confirmation cannot lose a change the user was told was saved",
        "Because logs are faster to read than data",
        "So the user can read the log",
      ],
      answer: 0,
      why: "Once a bank says \"done\", the money must stay moved even if the power fails a millisecond later. The log on disk is the promise that recovery can keep.",
    },
  },

  // ---------------------------------------------------------------- 4. Debug
  {
    kind: "code",
    title: "Two Crowns",
    tag: "Debug",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["dict", "set", "error"],
    mission:
      "The city's servers elect a leader. A candidate wins its term when votes from MORE than half of the nodes, all different, reach it. A leader sends beats; a node that gets a beat with a newer term than its own becomes a follower in that term, and a late beat from an older term is ignored. Some messages are sent twice, and some beats get lost or arrive late. The code has TWO bugs, one in how votes are counted and one in how beats are handled, so more than one node ends up wearing a crown. Find and fix both so there is exactly one leader.",
    learn:
      "Raft-style elections stay safe because each node counts each voter once (a set, not a list) and terms are compared: a newer term always wins, so an old leader steps down and stale messages are ignored.",
    ...trails(
      {
        moves: "E4",
        vars: {
          nodes: ["A", "B", "C", "D", "E"],
          msgs: [
            v("A", "A", 1), v("B", "A", 1), v("C", "A", 1),
            b("A", "B", 1), b("A", "C", 1), b("A", "D", 1), b("A", "E", 1),
            v("B", "B", 2), v("C", "B", 2), v("C", "B", 2),
            v("E", "E", 3), v("D", "E", 3), v("C", "E", 3),
            b("E", "C", 3), b("A", "C", 1), b("E", "D", 3), b("E", "A", 3),
          ],
        },
        out: ["A follower 3", "B follower 2", "C follower 3", "D follower 3", "E leader 3"],
      },
      {
        moves: "S3",
        vars: {
          nodes: ["P", "Q", "R"],
          msgs: [
            v("P", "P", 1), v("Q", "P", 1),
            b("P", "Q", 1), b("P", "R", 1),
            v("R", "R", 2), v("R", "R", 2),
            v("Q", "Q", 3), v("R", "Q", 3),
            b("Q", "P", 3), b("P", "R", 1),
          ],
        },
        out: ["P follower 3", "Q leader 3", "R follower 2"],
      },
      {
        moves: "E5",
        vars: {
          nodes: ["K", "L", "M", "N", "O"],
          msgs: [
            v("K", "K", 1), v("L", "K", 1), v("M", "K", 1),
            b("K", "L", 1), b("K", "M", 1), b("K", "N", 1), b("K", "O", 1),
            v("N", "N", 2), v("O", "N", 2), v("M", "N", 2),
            b("N", "K", 2), b("N", "L", 2), b("N", "M", 2), b("N", "O", 2),
            b("K", "L", 1),
            v("L", "L", 3), v("K", "L", 3), v("K", "L", 3),
          ],
        },
        out: ["K follower 2", "L follower 3", "M follower 2", "N leader 2", "O follower 2"],
      },
    ),
    palette: ["F", "while", "ifelse"],
    par: 27,
    starter: ELECTION("[]", "append", 'role[to] != "leader"'),
    solution: ELECTION("set()", "add", "t > term[to]"),
    mustFail: [
      // only the double vote fixed: the old leader never hears that it lost
      ELECTION("set()", "add", 'role[to] != "leader"'),
      // only the terms fixed: a repeated vote still crowns a candidate with too few voters
      ELECTION("[]", "append", "t > term[to]"),
      // deleting the check hides the split brain but prints the wrong cluster
      ELECTION("[]", "append", 'role[to] != "leader"', false),
      // a beat from ANY term turns a node into a follower, even a stale one from an old leader
      ELECTION("set()", "add", "True"),
    ],
    hints: [
      "Run it and read the printout before the error: who wears a crown? Then look at the votes B receives on the main map. How many DIFFERENT nodes voted for B?",
      "votes[key] is a list, so the same voter can be added twice. Then look at the beat: it checks the role, but never the term t against term[to].",
      'Make votes[key] = set() and use .add(frm). Change the beat check to  if t > term[to]:  so newer terms win and old beats are ignored.',
    ],
    ai: {
      title: "One leader at a time",
      body:
        "Raft, published in 2014, is a way for a group of servers to agree. etcd uses it, and etcd stores the state of Kubernetes clusters, which run a large share of the world's cloud apps. If two nodes both acted as leader (a split brain), they could accept different writes, and the copies of the data would no longer agree.",
      question: "Why does every Raft message carry a term number?",
      options: [
        "So nodes can spot an out-of-date leader and ignore its old messages",
        "To count how many messages were sent",
        "To make messages more secret",
      ],
      answer: 0,
      why: "Terms act like a logical clock for elections: a higher term means a newer election, so an old leader steps down as soon as it sees one.",
    },
  },

  // ---------------------------------------------------------------- 5. Boss
  {
    kind: "code",
    title: "Nano's Replicated Route",
    tag: "Boss",
    theme: "city",
    python: true,
    py2: true,
    py2Tags: ["dict", "list", "algo"],
    mission:
      "Nano's route is kept by three nodes, A, B and C, with A as the first leader. For [\"put\", cmd, copies], the leader appends cmd to its log, and each follower in copies copies the leader's whole log. If the leader plus those copies are more than half of the 3 nodes, everything in the leader's log is committed. For [\"crash\", node], remove the node from alive; if it was the leader, the live node with the longest log takes over. At the end print \"leader\" and its name, then \"run\" and the committed commands, and make Nano run only those (F, L or R).",
    learn:
      "Replication with a leader: an entry is committed once a majority stores it. Two majorities always share a node, so the longest live log still holds every committed entry after a crash, and uncommitted entries may be lost.",
    ...grid(["S...", "##F#", "##.#"], "E", {
      vars: {
        events: [
          put("F", "B", "C"), put("F", "B"), put("R", "C"), put("F"),
          crash("A"),
          put("F", "B"), put("F"),
        ],
      },
      out: ["leader C", "run F F R F"],
    }),
    tests: [
      grid(["#.#", "#F#", "#.#", "#.#", "S.#"], "E", {
        vars: {
          events: [
            put("F", "C"), put("L", "C"), put("F", "B"), put("F", "B"), put("R"),
            crash("A"),
            put("F", "C"), put("F"),
          ],
        },
        out: ["leader B", "run F L F F F"],
      }),
      grid(["#..", "S.F", "#.#"], "N", {
        vars: {
          events: [
            put("R", "B", "C"), put("F", "C"),
            crash("B"),
            put("F", "C"), put("L"),
            crash("A"),
            put("F"),
          ],
        },
        out: ["leader C", "run R F F"],
      }),
    ],
    palette: ["F", "L", "R", "while", "ifelse"],
    par: 28,
    starter:
      'logs = {"A": [], "B": [], "C": []}\nalive = ["A", "B", "C"]\nleader = "A"\ncommit = 0\nfor ev in events:\n    if ev[0] == "put":\n        # append, copy to the followers, commit on a majority\n        pass\n    else:\n        # remove the node; a crashed leader is replaced by the longest live log\n        pass\n# print the leader and the committed run, then make Nano run it',
    solution: BOSS(),
    mustFail: [
      // runs everything the leader has, committed or not
      BOSS({ run: "logs[leader]" }),
      // waits for every node, so nothing commits once one has crashed
      BOSS({ majority: "1 + len(ev[2]) == len(logs)" }),
      // forgets that the leader's own copy counts
      BOSS({ majority: "len(ev[2]) > len(logs) // 2" }),
      // the first live node takes over, even with a shorter log: committed commands vanish
      BOSS({ pick: false }),
      // shares the leader's list instead of copying it, so uncommitted commands leak to the followers
      BOSS({ copy: "logs[leader]" }),
    ],
    hints: [
      "Build it in two parts and print the logs as you go: first the put (append, copy, count the copies), then the crash. A follower's copy must be a NEW list made with list(...), or it will keep changing along with the leader's log.",
      "For a put: logs[leader].append(ev[1]), then logs[f] = list(logs[leader]) for every f in ev[2]. Count the copies: 1 for the leader plus len(ev[2]). With 3 nodes a majority is 2 or more, then commit = len(logs[leader]). On a crash, start with leader = alive[0] and switch to any live node with a longer log.",
      'At the end run = logs[leader][:commit]. Print "leader", leader and "run", " ".join(run), then loop over run calling forward(), left() or right().',
    ],
    ai: {
      title: "How many copies?",
      body:
        "Cloud services keep several copies of important data, often in different buildings or regions, so a fire or power cut in one place does not stop the service. Every extra copy costs money and energy, and waiting for distant copies makes each write slower. Even big providers still have outages that take popular apps offline for hours.",
      question: "A hospital's booking system runs in the cloud. What matters most to you when choosing how it keeps copies?",
      options: [
        "Copies in several regions, even if it costs much more",
        "Fast and cheap, with copies in one region",
        "A second provider as backup, in case the whole cloud fails",
      ],
      answer: -1,
      why: "There is no single right answer: engineers trade cost and speed against how much failure the system can survive. For a hospital, many people would pay more to stay online.",
      whyEach: [
        "Spreading copies survives the loss of a whole region, but every write must travel further and the bill grows.",
        "Cheap and fast is fine for a game, but one regional outage could stop patients from booking.",
        "Two providers protect against one company's outage, but the system becomes much harder to build and test.",
      ],
    },
  },
];
