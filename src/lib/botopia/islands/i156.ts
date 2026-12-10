// Island 156 "Subnet Sound" (Y3, island 5 of 13: University Year 3: Systems, Networks, Data and Intelligence).
// Topic: Networks: IP addresses and subnets, longest-prefix match, and distance-vector routing with count-to-infinity
// Strands: NET, ALG. Theme: harbor. Full brief: docs/botopia-islands.json ("156").
// Coming soon: add exactly these 5 levels, then run npm run verify:botopia -- 156.
//   1. Tutorial (NEW_KIND:predict, predict-output): Output mode: '10.1.2.3' to a number and checks against '10.1.0.0/16' and '10.2.0.0/16'. Predict.
//   2. Practice (py2, write-program): Forward 10 packets with a routing table; ties broken by the longest prefix; print the next hop.
//   3. Twist (py2, write-program): Run synchronous rounds of distance-vector updates on 5 routers; print the tables after convergence.
//   4. Debug (py2, fix-bug): A link breaks and two routers keep raising their cost. Add split horizon and fix a table update that ignores the link cost.
//   5. Boss (py2, mini-project): Route packets across the sound after a link failure; print each packet's path and Nano sails the delivered route.
//
// How Nano moves:
//   - Practice: every forwarded packet leaves through a harbor gate (gate[hop] is N, E or S) and Nano sails one
//     block that way, so a wrong next hop sends Nano into the water.
//   - Twist and Debug: Nano sails one block for every round in which some table changed, so a program that
//     stops too early, or keeps counting to infinity, ends off the flag.
//   - Boss: Nano rides along with every delivered packet, sailing the sea lanes of its path (lanes["A B"] is a
//     text of compass letters). Each packet starts where the last delivered one arrived.
// The tables in the Twist, Debug and Boss are recomputed here in TypeScript (dvSettle) with the same rules as
// the Python, including the order neighbours are tried in, so the expected output is not typed by hand.
// Addresses come from private ranges (10/8, 172.16/12, 192.168/16), shared space (100.64/10) and the
// documentation ranges (192.0.2.x, 198.51.100.x, 203.0.113.x).
import type { LevelDef } from "../levels.ts";
import { trails, type TrailSpec } from "./trail.ts";

type D = "N" | "E" | "S" | "W";
const FLIP: Record<D, D> = { N: "S", S: "N", E: "W", W: "E" };

/** "EEESS" -> "E3 S2" (the trail() road format) */
function squeeze(steps: string): string {
  const out: string[] = [];
  for (const c of steps) {
    const last = out[out.length - 1];
    if (last && last[0] === c) out[out.length - 1] = c + (Number(last.slice(1)) + 1);
    else out.push(c + "1");
  }
  return out.join(" ");
}

// ---------------------------------------------------------------- subnets and longest-prefix match
const toNum = (ip: string) => ip.split(".").reduce((n, p) => n * 256 + Number(p), 0);
function inSubnet(ip: string, net: string): boolean {
  const [base, bits] = net.split("/");
  const size = 2 ** (32 - Number(bits));
  return Math.floor(toNum(ip) / size) === Math.floor(toNum(base) / size);
}
/** the entry with the longest matching prefix ("" when nothing matches) */
function lpm(ip: string, table: Array<[string, string]>): string {
  let best = -1;
  let hop = "";
  for (const [net, nxt] of table) {
    const bits = Number(net.split("/")[1]);
    if (inSubnet(ip, net) && bits > best) {
      best = bits;
      hop = nxt;
    }
  }
  return hop;
}

const TO_NUM = "def to_num(ip):\n    n = 0\n    for part in ip.split(\".\"):\n        n = n * 256 + int(part)\n    return n";
const IN_SUBNET =
  'def in_subnet(ip, net):\n    base, bits = net.split("/")\n    size = 2 ** (32 - int(bits))\n    return to_num(ip) // size == to_num(base) // size';
const SAIL = "def sail(d):\n    while facing() != d:\n        right()\n    forward()";

// ---------------------------------------------------------------- 2. Practice: forward 10 packets
function lpmMap(table: Array<[string, string]>, gate: Record<string, D>, packets: string[]): TrailSpec {
  const hops = packets.map((ip) => lpm(ip, table));
  return {
    moves: squeeze(hops.map((h) => gate[h]).join("")),
    vars: { table, gate, packets },
    out: packets.map((ip, i) => `${ip} ${hops[i]}`),
  };
}
const FORWARD_LOOP = (test: string, bits = 'int(net.split("/")[1])') =>
  `for ip in packets:\n    best = -1\n    hop = ""\n    for net, nxt in table:\n        bits = ${bits}\n        if ${test} and bits > best:\n            best = bits\n            hop = nxt\n    print(ip, hop)\n    sail(gate[hop])`;
const PRACTICE_HEAD = `${TO_NUM}\n\n${IN_SUBNET}\n\n${SAIL}\n\n`;

// ---------------------------------------------------------------- distance vector (Twist, Debug, Boss)
type Link = [string, string, number];
type Table = Record<string, Record<string, number>>;
interface DvState {
  routers: string[];
  nb: Table;
  dist: Table;
  via: Record<string, Record<string, string>>;
}
function dvStart(routers: string[], links: Link[], inf: number): DvState {
  const nb: Table = {};
  for (const r of routers) nb[r] = {};
  for (const [a, b, c] of links) {
    nb[a][b] = c;
    nb[b][a] = c;
  }
  const dist: Table = {};
  const via: Record<string, Record<string, string>> = {};
  for (const r of routers) {
    dist[r] = {};
    via[r] = {};
    for (const d of routers) {
      dist[r][d] = inf;
      via[r][d] = "-";
    }
    dist[r][r] = 0;
    via[r][r] = r;
  }
  return { routers, nb, dist, via };
}
/** Synchronous rounds until nothing changes; returns the number of rounds that changed something.
 *  splitHorizon: a router never tells a neighbour about a route that goes through that neighbour. */
function dvSettle(s: DvState, inf: number, splitHorizon: boolean): number {
  let rounds = 0;
  for (;;) {
    const nd: Table = {};
    const nv: Record<string, Record<string, string>> = {};
    for (const r of s.routers) {
      nd[r] = {};
      nv[r] = {};
      for (const d of s.routers) {
        let best = inf;
        let hop = "-";
        if (d === r) {
          best = 0;
          hop = r;
        }
        for (const n of Object.keys(s.nb[r])) {
          let told = s.dist[n][d];
          if (splitHorizon && s.via[n][d] === r) told = inf;
          const cost = Math.min(s.nb[r][n] + told, inf);
          if (cost < best) {
            best = cost;
            hop = n;
          }
        }
        nd[r][d] = best;
        nv[r][d] = hop;
      }
    }
    if (JSON.stringify(nd) === JSON.stringify(s.dist) && JSON.stringify(nv) === JSON.stringify(s.via)) return rounds;
    s.dist = nd;
    s.via = nv;
    rounds++;
    if (rounds > 200) throw new Error("distance vector does not settle");
  }
}
const tableLines = (s: DvState) => s.routers.map((r) => `${r} ${s.routers.map((d) => s.dist[r][d]).join(" ")}`);

// ---------------------------------------------------------------- 3. Twist: converge from nothing
function dvMap(dir: D, routers: string[], links: Link[]): TrailSpec {
  const s = dvStart(routers, links, 99);
  const rounds = dvSettle(s, 99, false);
  return { moves: `${dir}${rounds}`, vars: { routers, links }, out: [...tableLines(s), `rounds ${rounds}`] };
}
const NB_SETUP =
  "nb = {}\nfor r in routers:\n    nb[r] = {}\nfor a, b, cost in links:\n    nb[a][b] = cost\n    nb[b][a] = cost";
const TWIST_SETUP = `INF = 99\n${NB_SETUP}\ndist = {}\nfor r in routers:\n    dist[r] = {}\n    for d in routers:\n        dist[r][d] = INF\n    dist[r][r] = 0`;
const PRINT_TABLES = 'for r in routers:\n    print(r, " ".join([str(dist[r][d]) for d in routers]))\nprint("rounds", rounds)';
const TWIST_SYNC = `rounds = 0
while True:
    new = {}
    for r in routers:
        new[r] = {}
        for d in routers:
            best = INF
            if d == r:
                best = 0
            for n in nb[r]:
                best = min(best, nb[r][n] + dist[n][d])
            new[r][d] = best
    if new == dist:
        break
    dist = new
    rounds += 1
    forward()`;

// ---------------------------------------------------------------- 4. Debug: a link breaks
function breakMap(dir: D, routers: string[], links: Link[], broken: [string, string]): TrailSpec {
  const s = dvStart(routers, links, 16);
  dvSettle(s, 16, true);
  delete s.nb[broken[0]][broken[1]];
  delete s.nb[broken[1]][broken[0]];
  const rounds = dvSettle(s, 16, true);
  return { moves: `${dir}${rounds}`, vars: { routers, links, broken }, out: [...tableLines(s), `rounds ${rounds}`] };
}
const DV_SETUP = `INF = 16
${NB_SETUP}
dist = {}
via = {}
for r in routers:
    dist[r] = {}
    via[r] = {}
    for d in routers:
        dist[r][d] = INF
        via[r][d] = "-"
    dist[r][r] = 0
    via[r][r] = r`;
const SPLIT = "                if via[n][d] == r:\n                    told = INF\n";
const UPDATE = (split: boolean, linkCost: string) => `def update():
    new_dist = {}
    new_via = {}
    for r in routers:
        new_dist[r] = {}
        new_via[r] = {}
        for d in routers:
            best = INF
            hop = "-"
            if d == r:
                best = 0
                hop = r
            for n in nb[r]:
                told = dist[n][d]
${split ? SPLIT : ""}                cost = min(${linkCost} + told, INF)
                if cost < best:
                    best = cost
                    hop = n
            new_dist[r][d] = best
            new_via[r][d] = hop
    return new_dist, new_via`;
const SETTLE = `def settle():
    global dist, via
    rounds = 0
    while True:
        new_dist, new_via = update()
        if new_dist == dist and new_via == via:
            return rounds
        dist = new_dist
        via = new_via
        rounds += 1`;
const BREAK = "a, b = broken\ndel nb[a][b]\ndel nb[b][a]";
const debugProgram = (split: boolean, linkCost: string) =>
  `${DV_SETUP}\n\n${UPDATE(split, linkCost)}\n\n${SETTLE}\n\nsettle()\n${BREAK}\nrounds = settle()\n${PRINT_TABLES}\nfor i in range(rounds):\n    forward()`;
const DEBUG_STARTER = debugProgram(false, "1").replace(
  "            for n in nb[r]:\n                told = dist[n][d]\n",
  "            for n in nb[r]:\n                # what neighbour n tells r about d\n                told = dist[n][d]\n",
);

// ---------------------------------------------------------------- 5. Boss: route the sound after a failure
interface BossSpec {
  pos: Record<string, [number, number]>;
  links: Link[];
  broken: [string, string];
  owners: Array<[string, string]>;
  packets: Array<[string, string]>;
}
/** the lane from a to b: along x first, then z; the way back is the same water in reverse */
function lanesOf(b: BossSpec): Record<string, string> {
  const lanes: Record<string, string> = {};
  for (const [x, y] of b.links) {
    const [ax, az] = b.pos[x];
    const [bx, bz] = b.pos[y];
    const there = (bx > ax ? "E" : "W").repeat(Math.abs(bx - ax)) + (bz > az ? "S" : "N").repeat(Math.abs(bz - az));
    lanes[`${x} ${y}`] = there;
    lanes[`${y} ${x}`] = [...there].reverse().map((c) => FLIP[c as D]).join("");
  }
  return lanes;
}
function bossMap(b: BossSpec): TrailSpec {
  const routers = Object.keys(b.pos);
  const s = dvStart(routers, b.links, 16);
  dvSettle(s, 16, true);
  delete s.nb[b.broken[0]][b.broken[1]];
  delete s.nb[b.broken[1]][b.broken[0]];
  const rounds = dvSettle(s, 16, true);
  const lanes = lanesOf(b);
  const out = [`settled in ${rounds} rounds`];
  let steps = "";
  let at = "";
  for (const [src, ip] of b.packets) {
    const dest = lpm(ip, b.owners);
    if (dest === "" || s.dist[src][dest] >= 16) {
      out.push(`${ip} drop`);
      continue;
    }
    if (at && at !== src) throw new Error(`packet ${ip} starts at ${src}, but Nano is at ${at}`);
    const path = [src];
    while (path[path.length - 1] !== dest) {
      path.push(s.via[path[path.length - 1]][dest]);
      if (path.length > 20) throw new Error("routing loop");
    }
    out.push(`${ip} ${path.join(" ")} ${s.dist[src][dest]}`);
    for (let i = 0; i + 1 < path.length; i++) steps += lanes[`${path[i]} ${path[i + 1]}`];
    at = dest;
  }
  return {
    moves: squeeze(steps),
    vars: { routers, links: b.links, broken: b.broken, owners: b.owners, packets: b.packets, lanes },
    out,
  };
}
const OWNER = (test: string) =>
  `def owner(ip):\n    best = -1\n    who = ""\n    for net, r in owners:\n        bits = int(net.split("/")[1])\n        if ${test}:\n            best = bits\n            who = r\n    return who`;
const LPM_TEST = "in_subnet(ip, net) and bits > best";
const DELIVER = `for src, ip in packets:
    dest = owner(ip)
    if dest == "" or dist[src][dest] == INF:
        print(ip, "drop")
    else:
        path = [src]
        while path[-1] != dest:
            path.append(via[path[-1]][dest])
        print(ip, " ".join(path), dist[src][dest])
        for i in range(len(path) - 1):
            for ch in lanes[path[i] + " " + path[i + 1]]:
                sail(ch)`;
const bossProgram = (opts: { owner?: string; linkCost?: string; resettle?: boolean } = {}) =>
  `${DV_SETUP}\n\n${TO_NUM}\n\n${IN_SUBNET}\n\n${SAIL}\n\n${OWNER(opts.owner ?? LPM_TEST)}\n\n${UPDATE(true, opts.linkCost ?? "nb[r][n]")}\n\n${SETTLE}\n\nsettle()\n${BREAK}\n` +
  (opts.resettle === false ? 'print("settled in", 0, "rounds")' : 'print("settled in", settle(), "rounds")') +
  `\n${DELIVER}`;

export const ISLAND_156: LevelDef[] = [
  // ------------------------------------------------------------ 1. Tutorial (predict)
  {
    kind: "predict",
    title: "Which Harbor Is Mine?",
    tag: "Tutorial",
    theme: "harbor",
    mission:
      "Welcome to Subnet Sound, where every boat carries an IP address. A dotted address is really one 32-bit number: each part is a base-256 digit. A subnet like 10.1.0.0/16 keeps the first 16 bits as the network, so // 65536 gives the network part and % 65536 the host part. Read the program and type the five lines it prints.",
    learn:
      "An IPv4 address is a 32-bit number. A /n subnet shares the top n bits: two addresses are in the same subnet when number // 2**(32 - n) is the same for both.",
    view: "py2",
    program: `${TO_NUM}\n\n${IN_SUBNET}\n\nip = "10.1.2.3"\nprint(to_num(ip))\nprint(to_num(ip) // 65536)\nprint(to_num(ip) % 65536)\nprint(in_subnet(ip, "10.1.0.0/16"))\nprint(in_subnet(ip, "10.2.0.0/16"))`,
    ask: "output",
    heights: ["111111", "111111", "111111"],
    objects: ["......", "E....F", "......"],
    hints: [
      "to_num reads the parts left to right like digits in base 256: n = n * 256 + part. Write down n after each of the four parts.",
      "10.1.2.3 is 10 * 256**3 + 1 * 256**2 + 2 * 256 + 3, where 256**3 = 16777216 and 256**2 = 65536. Dividing by 65536 keeps the top two parts as one number: 10 * 256 + 1.",
      "The number is 167838211. // 65536 keeps the top two parts (10.1) as 10 * 256 + 1, and % 65536 keeps the bottom two parts (2.3) as 2 * 256 + 3. For /16, size is 65536, so in_subnet compares the top-two-parts number of the ip with the same number for 10.1.0.0, then for 10.2.0.0.",
    ],
    ai: {
      title: "Billions of addresses, and not enough",
      body:
        "IPv4 has 2**32 addresses, about 4.3 billion, and the free pool ran out in the 2010s. Home routers share one public address between many devices (NAT), and IPv6 uses 128-bit addresses, about 3.4 * 10**38 of them.",
      question: "Why can your phone and laptop at home share one public IPv4 address?",
      options: [
        "The router translates private addresses like 192.168.1.5 to its one public address (NAT)",
        "Every device secretly has its own public address",
        "Phones do not use IP addresses",
      ],
      answer: 0,
      why: "Private ranges such as 10/8 and 192.168/16 are reused in millions of homes. The router rewrites them to its public address on the way out and remembers which reply belongs to which device.",
    },
  },
  // ------------------------------------------------------------ 2. Practice
  {
    kind: "code",
    title: "Longest Prefix Wins",
    tag: "Practice",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["string", "list", "algo", "param"],
    mission:
      "Nano runs the harbor router. table is a list of [subnet, next hop] entries, in no useful order, and packets holds 10 destination addresses. For each packet, find EVERY entry that matches and pick the one with the longest prefix (the biggest /n). Print the address and the next hop, then sail(gate[hop]) to send Nano one block out of that gate.",
    learn:
      "Longest-prefix match: when several routes cover an address, the most specific one (longest prefix) wins. 0.0.0.0/0 matches everything, so it is the default route that is only used when nothing else fits.",
    ...trails(
      lpmMap(
        [["0.0.0.0/0", "sea"], ["10.0.0.0/8", "pier"], ["10.1.0.0/16", "ferry"], ["10.1.2.0/24", "buoy"], ["172.16.0.0/12", "ferry"]],
        { sea: "E", pier: "S", ferry: "N", buoy: "E" },
        ["10.1.2.9", "192.168.5.1", "10.200.3.4", "10.0.9.9", "172.40.1.1", "10.1.2.200", "10.1.77.5", "172.20.0.1", "203.0.113.5", "10.1.2.3"],
      ),
      lpmMap(
        [["0.0.0.0/0", "sea"], ["192.168.0.0/16", "dock"], ["192.168.4.0/22", "tug"], ["192.168.6.0/24", "ferry"], ["10.0.0.0/8", "dock"]],
        { sea: "E", dock: "S", tug: "E", ferry: "N" },
        ["192.168.9.1", "10.4.4.4", "192.168.5.20", "198.51.100.7", "192.168.200.1", "192.168.7.255", "203.0.113.9", "192.168.6.66", "192.168.4.1", "192.0.2.1"],
      ),
      lpmMap(
        [["172.16.0.0/12", "reef"], ["0.0.0.0/0", "sea"], ["172.16.0.0/16", "mast"], ["172.31.255.0/24", "gull"], ["100.64.0.0/10", "reef"]],
        { reef: "N", sea: "E", mast: "S", gull: "E" },
        ["172.17.3.3", "100.100.1.1", "172.31.255.9", "192.0.2.77", "172.16.9.1", "172.16.200.200", "100.200.0.1", "172.31.255.1", "172.30.0.5", "172.32.0.1"],
      ),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 23,
    starter: `${PRACTICE_HEAD}# For each ip in packets:
#   look at EVERY [net, nxt] entry in table,
#   keep the matching entry with the biggest prefix length (the number after "/"),
#   then print(ip, hop) and sail(gate[hop]).
`,
    solution: PRACTICE_HEAD + FORWARD_LOOP("in_subnet(ip, net)"),
    mustFail: [
      // first match in table order: the default route 0.0.0.0/0 (or a short prefix) grabs everything
      PRACTICE_HEAD +
        'for ip in packets:\n    hop = ""\n    for net, nxt in table:\n        if hop == "" and in_subnet(ip, net):\n            hop = nxt\n    print(ip, hop)\n    sail(gate[hop])',
      // compares whole dotted parts only: /12, /22 and /10 do not end on a dot, so 172.40.1.1 "matches" 172.16.0.0/12
      PRACTICE_HEAD +
        FORWARD_LOOP('ip.split(".")[:bits // 8] == net.split("/")[0].split(".")[:bits // 8]'),
    ],
    hints: [
      "Several entries can match one address. Do not stop at the first match: loop over the whole table and remember the best one so far.",
      'The prefix length is the number after the slash: int(net.split("/")[1]). Keep best = -1 and hop = "", and replace them whenever in_subnet(ip, net) is True and bits > best.',
      'for ip in packets: best = -1, hop = "", then for net, nxt in table: bits = int(net.split("/")[1]) and if in_subnet(ip, net) and bits > best: best = bits; hop = nxt. After the inner loop: print(ip, hop) and sail(gate[hop]).',
    ],
    ai: {
      title: "Routers forward billions of packets",
      body:
        "A backbone router holds around a million routes and must pick the longest match for every packet in nanoseconds. Real routers use tries and special memory called TCAM, which compares an address with every entry at once.",
      question: "Why do routers not just scan the table entry by entry, like your program?",
      options: [
        "A million entries per packet, billions of packets per second, would be far too slow",
        "Scanning gives a different answer",
        "Routers are not allowed to use loops",
      ],
      answer: 0,
      why: "The answer is the same, only the speed differs. A trie walks the address bit by bit, so lookup time depends on 32 bits, not on the size of the table.",
    },
  },
  // ------------------------------------------------------------ 3. Twist
  {
    kind: "code",
    title: "Rounds of Gossip",
    tag: "Twist",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["dict", "graph", "algo"],
    py2Limits: { ticks: 200000 },
    mission:
      "Five harbor routers know only their own sea lanes. In each round, EVERY router builds a new table at the same time from its neighbours' OLD tables: the cost to d is 0 for itself, else the smallest nb[r][n] + dist[n][d] over its neighbours n. Repeat until a round changes nothing. Nano sails one block per round that changed something. Print each router's table, then 'rounds' and the count.",
    learn:
      "Distance-vector routing (Bellman-Ford): each router only talks to its neighbours, yet after a few synchronous rounds every router knows the cheapest cost to every other one. Good news spreads one hop per round.",
    ...trails(
      dvMap("E", ["Kelp", "Reef", "Gull", "Tide", "Cove"], [["Kelp", "Reef", 1], ["Reef", "Gull", 2], ["Gull", "Tide", 1], ["Tide", "Cove", 3], ["Cove", "Kelp", 2], ["Reef", "Tide", 5]]),
      dvMap("S", ["Ark", "Buoy", "Crab", "Dune", "Eel"], [["Ark", "Buoy", 4], ["Buoy", "Crab", 1], ["Crab", "Dune", 1], ["Dune", "Eel", 1], ["Ark", "Eel", 9]]),
      dvMap("N", ["Fin", "Bay", "Oar", "Sail", "Wave"], [["Fin", "Bay", 2], ["Fin", "Oar", 1], ["Fin", "Sail", 6], ["Oar", "Sail", 2], ["Sail", "Wave", 1]]),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 33,
    starter: `${TWIST_SETUP}

# Each round: build a NEW table for every router from the OLD dist.
#   new[r][d] = 0 when d == r, else the smallest nb[r][n] + dist[n][d] over neighbours n
# Stop when new == dist. Otherwise dist = new, count the round and forward().
rounds = 0

${PRINT_TABLES}`,
    solution: `${TWIST_SETUP}\n${TWIST_SYNC}\n${PRINT_TABLES}`,
    mustFail: [
      // updates in place: later routers in the same round already see this round's news, so it is not synchronous
      `${TWIST_SETUP}
rounds = 0
changed = True
while changed:
    changed = False
    for r in routers:
        for d in routers:
            best = INF
            if d == r:
                best = 0
            for n in nb[r]:
                best = min(best, nb[r][n] + dist[n][d])
            if best != dist[r][d]:
                dist[r][d] = best
                changed = True
    if changed:
        rounds += 1
        forward()
${PRINT_TABLES}`,
      // counts hops, not lane costs
      `${TWIST_SETUP}\n${TWIST_SYNC.replace("nb[r][n] + dist[n][d]", "1 + dist[n][d]")}\n${PRINT_TABLES}`,
    ],
    hints: [
      "Keep two tables: dist is last round's, new is this round's. Every router reads only dist, so they all update at the same moment.",
      "Inside while True: build new for every r and d. For d == r it is 0; otherwise start at INF and take min(best, nb[r][n] + dist[n][d]) for every n in nb[r]. If new == dist, break.",
      "After the loops: if new == dist: break. Otherwise dist = new, rounds += 1 and forward(). The print loop at the bottom is already written.",
    ],
    ai: {
      title: "RIP, routers that gossip",
      body:
        "RIP, from the 1980s, is one of the oldest routing protocols still in use, and it is distance-vector routing: every 30 seconds each router sends its whole table to its neighbours. It counts hops and treats 16 as unreachable, so it only suits small networks. Larger networks moved to link-state protocols like OSPF.",
      question: "Why is a hop limit of 16 a problem for a big network?",
      options: [
        "A route longer than 15 hops can never be used",
        "Routers can only have 16 neighbours",
        "Packets get bigger with every hop",
      ],
      answer: 0,
      why: "In RIP, 16 means infinity, so any route of 16 hops or more looks unreachable. The small limit keeps count-to-infinity short, which you will meet on the next level.",
    },
  },
  // ------------------------------------------------------------ 4. Debug
  {
    kind: "code",
    title: "Counting to Infinity",
    tag: "Debug",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["dict", "graph", "algo"],
    py2Limits: { ticks: 200000 },
    mission:
      "The routers settle, then the lane named in broken snaps. Two routers now keep telling each other they can still reach the lost harbor, and their costs climb round after round until 16 (unreachable, as in RIP). Nano sails one block per round, so it overshoots. Fix two bugs in update(): add split horizon (if n's route to d goes via r, n tells r INF), and make the update use the real lane cost.",
    learn:
      "Count-to-infinity: after a link breaks, two routers can keep learning a route from each other that only exists through themselves. Split horizon stops it: never advertise a route back to the neighbour you learned it from.",
    ...trails(
      breakMap("E", ["Kelp", "Reef", "Gull", "Tide", "Cove"], [["Kelp", "Reef", 2], ["Reef", "Gull", 1], ["Gull", "Tide", 3], ["Gull", "Cove", 1]], ["Gull", "Tide"]),
      breakMap("S", ["Ark", "Buoy", "Crab", "Dune", "Eel"], [["Ark", "Buoy", 2], ["Buoy", "Crab", 3], ["Crab", "Dune", 1], ["Dune", "Eel", 2]], ["Buoy", "Crab"]),
      breakMap("N", ["Fin", "Bay", "Oar", "Sail", "Wave"], [["Fin", "Bay", 1], ["Fin", "Oar", 2], ["Fin", "Sail", 3], ["Fin", "Wave", 1]], ["Fin", "Sail"]),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 60,
    starter: DEBUG_STARTER,
    solution: debugProgram(true, "nb[r][n]"),
    mustFail: [
      // real lane costs, but no split horizon: still counts to infinity
      debugProgram(false, "nb[r][n]"),
      // split horizon, but every lane still costs 1
      debugProgram(true, "1"),
    ],
    hints: [
      "Run it and watch rounds: it is far bigger than the number of harbors. Look at the line that works out cost. Where is the price of the lane from r to n?",
      "cost should be nb[r][n] + told, not 1 + told. Then split horizon: via[n][d] is the neighbour n uses to reach d. If that is r itself, n must not offer the route to r.",
      "Change 1 to nb[r][n] in the cost line, and right after told = dist[n][d] add:  if via[n][d] == r:  then  told = INF  (indented one more step).",
    ],
    ai: {
      title: "When the internet takes a wrong turn",
      body:
        "Routing mistakes spread fast. In 2008 a Pakistani provider announced a more specific route for YouTube's addresses to block it at home; the announcement leaked out, and longest-prefix match sent much of the world's YouTube traffic to Pakistan for about two hours.",
      question: "Why did routers everywhere prefer the wrong route?",
      options: [
        "It was a longer prefix, so longest-prefix match picked it",
        "It was the oldest route",
        "YouTube had switched off its servers",
      ],
      answer: 0,
      why: "The leaked route was a /24 inside YouTube's /22, and the most specific route always wins. Today, route filtering and signed route origins (RPKI) help stop such leaks.",
    },
  },
  // ------------------------------------------------------------ 5. Boss
  {
    kind: "code",
    title: "Storm over the Sound",
    tag: "Boss",
    theme: "harbor",
    python: true,
    py2: true,
    py2Tags: ["dict", "graph", "algo", "string", "param"],
    py2Limits: { ticks: 400000 },
    mission:
      "A storm breaks one sea lane. Settle the tables, cut the lane named in broken, settle again with split horizon and print 'settled in N rounds'. Then for each [src, ip] in packets: owner(ip) finds the harbor by longest-prefix match on owners. No owner or cost INF? Print 'ip drop'. Otherwise follow via from src, print ip, the path and its cost, and sail every lane of the path (lanes[a + ' ' + b] is a text of compass letters).",
    learn:
      "Real routing is all of these at once: longest-prefix match picks WHERE a packet is going, distance-vector tables pick the NEXT HOP at every router, and after a failure the network must settle again before packets find the new way.",
    ...trails(
      bossMap({
        pos: { Kelp: [0, 0], Reef: [4, 0], Gull: [8, 0], Cove: [0, 4], Tide: [4, 4], Mast: [8, 4] },
        links: [["Kelp", "Reef", 2], ["Reef", "Gull", 2], ["Kelp", "Cove", 3], ["Reef", "Tide", 4], ["Gull", "Mast", 3], ["Cove", "Tide", 2], ["Tide", "Mast", 4]],
        broken: ["Reef", "Gull"],
        owners: [["10.0.0.0/8", "Kelp"], ["10.4.0.0/16", "Tide"], ["10.4.200.0/24", "Mast"], ["10.8.0.0/14", "Gull"], ["10.12.0.0/16", "Reef"], ["10.3.0.0/16", "Cove"]],
        packets: [["Kelp", "10.4.1.1"], ["Tide", "192.0.2.9"], ["Tide", "10.9.3.3"]],
      }),
      bossMap({
        pos: { Bay: [0, 0], Fin: [3, 0], Oar: [7, 0], Wave: [7, 4], Sail: [3, 4], Rope: [11, 4] },
        links: [["Bay", "Fin", 2], ["Fin", "Oar", 3], ["Oar", "Wave", 2], ["Wave", "Sail", 2], ["Fin", "Sail", 3], ["Wave", "Rope", 1]],
        broken: ["Wave", "Rope"],
        owners: [["172.16.0.0/12", "Fin"], ["172.20.0.0/16", "Oar"], ["172.20.64.0/18", "Rope"], ["172.24.0.0/14", "Sail"], ["172.30.0.0/15", "Wave"], ["172.16.8.0/24", "Bay"]],
        packets: [["Bay", "172.20.1.9"], ["Oar", "172.20.99.1"], ["Oar", "172.25.0.7"], ["Sail", "198.51.100.3"]],
      }),
      bossMap({
        pos: { Ark: [0, 0], Buoy: [3, 0], Crab: [6, 0], Dune: [9, 0], Eel: [12, 0], Fog: [0, 4] },
        links: [["Ark", "Buoy", 1], ["Buoy", "Crab", 1], ["Crab", "Dune", 1], ["Dune", "Eel", 1], ["Ark", "Fog", 4], ["Fog", "Eel", 4]],
        broken: ["Buoy", "Crab"],
        owners: [["100.64.0.0/10", "Ark"], ["100.96.0.0/11", "Eel"], ["100.112.0.0/12", "Dune"], ["100.120.0.0/13", "Crab"], ["100.64.0.0/12", "Fog"], ["100.80.0.0/12", "Buoy"]],
        packets: [["Ark", "100.100.1.1"], ["Eel", "100.115.2.2"], ["Dune", "100.121.0.1"], ["Crab", "100.200.0.1"]],
      }),
    ),
    palette: ["F", "L", "R", "rep", "while", "ifelse", "fn"],
    par: 89,
    starter: `${DV_SETUP}\n\n${TO_NUM}\n\n${IN_SUBNET}\n\n${SAIL}

def owner(ip):
    # longest-prefix match on owners ([subnet, harbor] entries); "" if nothing matches
    return ""

def update():
    # one synchronous round WITH split horizon and real lane costs (your Debug fix)
    return dist, via

def settle():
    # repeat update() until nothing changes; return the number of rounds that changed something
    return 0

# 1. settle(), cut the lane named in broken out of nb, then print("settled in", settle(), "rounds")
# 2. for src, ip in packets: find owner(ip); print ip and "drop", or follow via from src to the owner,
#    print(ip, " ".join(path), cost) and sail every lane of the path
`,
    solution: bossProgram(),
    mustFail: [
      // forgets to settle again after the storm: packets still use the broken lane
      bossProgram({ resettle: false }),
      // first match in the owners list instead of the longest prefix
      bossProgram({ owner: 'who == "" and in_subnet(ip, net)' }),
      // fewest hops instead of the cheapest lanes
      bossProgram({ linkCost: "1" }),
    ],
    hints: [
      "Build it from earlier levels: owner() is the Practice loop, update() is your fixed Debug update, and settle() is the Debug settle(). Then write the delivery loop.",
      "To follow a route: path = [src], then while path[-1] != dest: path.append(via[path[-1]][dest]). The cost is dist[src][dest]. Drop when owner(ip) is \"\" or that cost is INF.",
      'Sail the path one lane at a time: for i in range(len(path) - 1): for ch in lanes[path[i] + " " + path[i + 1]]: sail(ch). Print "settled in", settle(), "rounds" right after removing the broken lane from nb.',
    ],
    ai: {
      title: "Finding one computer among billions",
      body:
        "No router knows the whole internet. About 75,000 networks (autonomous systems) announce their address blocks to each other with BGP, a path-vector cousin of distance vector. Every router only picks the next hop; the route emerges hop by hop.",
      question: "How does a packet from Bangkok find a server in Brazil?",
      options: [
        "Each router on the way looks up the longest matching prefix and passes it one hop closer",
        "The sender's computer knows the whole route in advance",
        "One central computer plans every packet's route",
      ],
      answer: 0,
      why: "Routing is decentralised: every router decides only the next hop from its own table. That is why the internet keeps working when lanes break, as long as the tables can settle again.",
    },
  },
];
