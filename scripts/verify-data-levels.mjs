// Verifies every Data & Network Island level before it can ship.
// Run:  node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/verify-data-levels.mjs
//
// For each level this proves (independently of the game's own helpers where it matters):
//   make    — place values are distinct powers of two, biggest first; the target is in range,
//             reachable by EXACTLY ONE set of cards (brute force over all 2^n), not solved at
//             the start, and fewestFlips() equals the size of that set.
//   read    — pattern fits the bits; the answer is in range and appears exactly once among
//             unique, in-range choices.
//   pixels  — the picture is rectangular "#"/"." of the stated width; every code row sums to
//             the width with no empty runs after the first; the codes decode (by an independent
//             decoder) to exactly the stored picture; the codes are the canonical encoding.
//   route   — node ids unique, positions inside the view and spread apart for touch, cables
//             valid and unique, broken cables are real cables; from/to differ and are not
//             directly joined; optimalHops == independent BFS shortest path avoiding broken
//             cables; with a broken cable, the BFS ignoring the break is strictly shorter.
//   packets — arrival is a permutation, not in order, not reversed, and at least half the
//             packets are out of place; binary labels fit in 3 bulbs.
//   level   — ids unique, difficulty never goes down, only the last level is a boss and it is
//             difficulty 5, exactly 3 hints with "{answer}" in the last, bilingual text present.
import {
  DATA_ISLAND,
  NETWORK_VIEW,
  decodeRow,
  encodeRow,
  fewestFlips,
  shortestRoute,
} from "../src/lib/game/dataLevels.ts";

const MIN_NODE_GAP = 90; // view units between node centres (~60px on a tablet)
const MAX_PIXEL_WIDTH = 8;

let failures = 0;
const problems = [];
const fail = (msg) => {
  problems.push(msg);
  failures += 1;
};

function checkLine(line, where) {
  if (!line || typeof line.en !== "string" || typeof line.th !== "string" || !line.en.trim() || !line.th.trim()) {
    fail(`${where}: missing en/th text`);
  }
}

/** Independent run-length decoder: white first, alternate colours. */
function decodeIndependent(code) {
  let out = "";
  code.forEach((run, i) => {
    out += (i % 2 === 0 ? "." : "#").repeat(run);
  });
  return out;
}

/** Independent BFS over an adjacency built from the raw cable list. */
function bfsHops(network, from, to, ignoreBroken) {
  const key = (a, b) => [a, b].sort().join("|");
  const cut = new Set((network.broken ?? []).map(([a, b]) => key(a, b)));
  const adj = new Map(network.nodes.map((n) => [n.id, []]));
  for (const [a, b] of network.links) {
    if (!ignoreBroken && cut.has(key(a, b))) continue;
    adj.get(a).push(b);
    adj.get(b).push(a);
  }
  const dist = new Map([[from, 0]]);
  const queue = [from];
  while (queue.length) {
    const id = queue.shift();
    if (id === to) return dist.get(id);
    for (const n of adj.get(id)) {
      if (!dist.has(n)) {
        dist.set(n, dist.get(id) + 1);
        queue.push(n);
      }
    }
  }
  return Infinity;
}

function checkMake(p, where) {
  const { bits, target } = p;
  const powers = bits.every((b) => Number.isInteger(b) && b > 0 && (b & (b - 1)) === 0);
  const descending = bits.every((b, i) => i === 0 || bits[i - 1] > b);
  if (!powers || !descending) fail(`${where}: bits must be distinct powers of two, biggest first`);
  const max = bits.reduce((a, b) => a + b, 0);
  if (!(Number.isInteger(target) && target >= 1 && target <= max)) fail(`${where}: target ${target} out of 1..${max}`);
  const ways = [];
  for (let mask = 0; mask < 1 << bits.length; mask++) {
    let sum = 0;
    let size = 0;
    bits.forEach((b, i) => {
      if (mask & (1 << i)) {
        sum += b;
        size += 1;
      }
    });
    if (sum === target) ways.push(size);
  }
  if (ways.length !== 1) fail(`${where}: target ${target} reachable ${ways.length} ways (want exactly 1)`);
  else if (fewestFlips(bits, target) !== ways[0]) fail(`${where}: fewestFlips ${fewestFlips(bits, target)} != ${ways[0]}`);
  if (!["cards", "bulbs"].includes(p.look)) fail(`${where}: unknown look ${p.look}`);
  return `make ${target} (${ways[0]} flips)`;
}

function checkRead(p, where) {
  const { bits, pattern, choices } = p;
  if (pattern.length !== bits.length || pattern.some((x) => x !== 0 && x !== 1)) fail(`${where}: bad pattern`);
  const answer = bits.reduce((s, b, i) => s + (pattern[i] ? b : 0), 0);
  const max = bits.reduce((a, b) => a + b, 0);
  if (answer < 1 || answer > max) fail(`${where}: answer ${answer} out of range`);
  if (new Set(choices).size !== choices.length) fail(`${where}: duplicate choices`);
  if (choices.filter((c) => c === answer).length !== 1) fail(`${where}: answer ${answer} not exactly once in choices`);
  if (choices.some((c) => !Number.isInteger(c) || c < 0 || c > max)) fail(`${where}: a choice is out of 0..${max}`);
  if (choices.length < 3) fail(`${where}: need at least 3 choices`);
  return `read ${pattern.join("")}=${answer}`;
}

function checkPixels(p, where) {
  const { width, codes, picture } = p;
  if (width < 2 || width > MAX_PIXEL_WIDTH) fail(`${where}: width ${width} out of 2..${MAX_PIXEL_WIDTH}`);
  if (codes.length !== picture.length) fail(`${where}: ${codes.length} code rows vs ${picture.length} picture rows`);
  picture.forEach((row, r) => {
    if (row.length !== width) fail(`${where}: picture row ${r + 1} is ${row.length} wide, not ${width}`);
    if (!/^[#.]+$/.test(row)) fail(`${where}: picture row ${r + 1} has characters other than # and .`);
  });
  codes.forEach((code, r) => {
    const sum = code.reduce((a, b) => a + b, 0);
    if (sum !== width) fail(`${where}: code row ${r + 1} sums to ${sum}, not ${width}`);
    if (code.some((n, i) => !Number.isInteger(n) || n < 0 || (i > 0 && n === 0))) {
      fail(`${where}: code row ${r + 1} has an empty run after the first number`);
    }
    const decoded = decodeIndependent(code);
    if (decoded !== picture[r]) fail(`${where}: row ${r + 1} decodes to ${decoded}, picture says ${picture[r]}`);
    const viaGame = decodeRow(code).map((b) => (b ? "#" : ".")).join("");
    if (viaGame !== decoded) fail(`${where}: game decoder disagrees on row ${r + 1}`);
    const canonical = encodeRow([...(picture[r] ?? "")].map((ch) => ch === "#"));
    if (canonical.join(",") !== code.join(",")) fail(`${where}: row ${r + 1} code ${code} is not canonical ${canonical}`);
  });
  const black = picture.join("").split("").filter((ch) => ch === "#").length;
  if (black === 0) fail(`${where}: picture is blank`);
  return `pixels ${width}x${picture.length} (${black} black)`;
}

function checkRoute(p, where) {
  const { network, from, to, optimalHops } = p;
  const ids = network.nodes.map((n) => n.id);
  if (new Set(ids).size !== ids.length) fail(`${where}: duplicate node ids`);
  for (const n of network.nodes) {
    checkLine(n.name, `${where} node ${n.id}`);
    if (!Number.isInteger(n.x) || !Number.isInteger(n.y)) fail(`${where}: node ${n.id} has non-integer position`);
    if (n.x < 40 || n.x > NETWORK_VIEW.width - 40 || n.y < 40 || n.y > NETWORK_VIEW.height - 40) {
      fail(`${where}: node ${n.id} too close to the edge`);
    }
  }
  for (let i = 0; i < network.nodes.length; i++) {
    for (let j = i + 1; j < network.nodes.length; j++) {
      const a = network.nodes[i];
      const b = network.nodes[j];
      if (Math.hypot(a.x - b.x, a.y - b.y) < MIN_NODE_GAP) fail(`${where}: nodes ${a.id} and ${b.id} too close`);
    }
  }
  const key = (a, b) => [a, b].sort().join("|");
  const linkKeys = network.links.map(([a, b]) => key(a, b));
  if (new Set(linkKeys).size !== linkKeys.length) fail(`${where}: duplicate cable`);
  for (const [a, b] of network.links) {
    if (!ids.includes(a) || !ids.includes(b) || a === b) fail(`${where}: bad cable ${a}-${b}`);
  }
  for (const [a, b] of network.broken ?? []) {
    if (!linkKeys.includes(key(a, b))) fail(`${where}: broken cable ${a}-${b} is not a cable`);
  }
  if (!ids.includes(from) || !ids.includes(to) || from === to) fail(`${where}: bad from/to`);
  const direct = linkKeys.includes(key(from, to)) && !(network.broken ?? []).some(([a, b]) => key(a, b) === key(from, to));
  if (direct) fail(`${where}: from and to are joined directly`);

  const hops = bfsHops(network, from, to, false);
  if (hops === Infinity) fail(`${where}: no working route from ${from} to ${to}`);
  if (hops !== optimalHops) fail(`${where}: optimalHops ${optimalHops} but BFS says ${hops}`);
  const gameRoute = shortestRoute(network, from, to);
  if (!gameRoute || gameRoute.length - 1 !== hops) fail(`${where}: game shortestRoute disagrees with BFS`);
  let extra = "";
  if ((network.broken ?? []).length) {
    const unbroken = bfsHops(network, from, to, true);
    if (!(unbroken < hops)) fail(`${where}: broken cable does not force a longer route (${unbroken} vs ${hops})`);
    extra = `, ${unbroken} if the cable were fixed`;
  }
  return `route ${from}→${to} ${hops} hops${extra}`;
}

function checkPackets(p, where) {
  const { words, arrival, binaryLabels } = p;
  const n = words.length;
  const sorted = [...arrival].sort((a, b) => a - b);
  if (arrival.length !== n || sorted.some((v, i) => v !== i)) fail(`${where}: arrival is not a permutation of 0..${n - 1}`);
  if (arrival.every((v, i) => v === i)) fail(`${where}: arrival is already in order`);
  if (arrival.every((v, i) => v === n - 1 - i)) fail(`${where}: arrival is just reversed`);
  const misplaced = arrival.filter((v, i) => v !== i).length;
  if (misplaced < Math.ceil(n / 2)) fail(`${where}: only ${misplaced} of ${n} packets out of place`);
  if (new Set(words).size !== n) fail(`${where}: duplicate words (keys must be unique)`);
  if (binaryLabels && n > 7) fail(`${where}: ${n} packets don't fit 3-bulb labels`);
  checkLine(p.message, `${where} message`);
  return `packets ${n} (${misplaced} out of place)`;
}

const seenIds = new Set();
let prevDifficulty = 0;
console.log("\n🛰️  Data & Network Island");
DATA_ISLAND.forEach((level, li) => {
  const before = failures;
  const where = level.id;
  if (seenIds.has(level.id)) fail(`${where}: duplicate id`);
  seenIds.add(level.id);
  if (level.difficulty < prevDifficulty) fail(`${where}: difficulty goes down`);
  prevDifficulty = level.difficulty;
  const isLast = li === DATA_ISLAND.length - 1;
  if (isLast && !(level.boss && level.difficulty === 5)) fail(`${where}: last level must be a difficulty-5 boss`);
  if (!isLast && level.boss) fail(`${where}: only the last level may be a boss`);
  for (const k of ["title", "intro", "detail", "win", "lesson"]) checkLine(level[k], `${where}.${k}`);
  if (level.hints.length !== 3) fail(`${where}: needs exactly 3 hints`);
  level.hints.forEach((h, i) => checkLine(h, `${where}.hints[${i}]`));
  const last = level.hints[level.hints.length - 1];
  if (!last.en.includes("{answer}") || !last.th.includes("{answer}")) fail(`${where}: last hint needs {answer}`);
  if (!level.phases.length) fail(`${where}: no phases`);

  const notes = level.phases.map((p, pi) => {
    const pw = `${where} task ${pi + 1}`;
    checkLine(p.prompt, `${pw}.prompt`);
    switch (p.kind) {
      case "make":
        return checkMake(p, pw);
      case "read":
        return checkRead(p, pw);
      case "pixels":
        return checkPixels(p, pw);
      case "route":
        return checkRoute(p, pw);
      case "packets":
        return checkPackets(p, pw);
      default:
        fail(`${pw}: unknown kind ${p.kind}`);
        return "?";
    }
  });
  if (level.boss && !level.phases.some((p) => p.kind === "route" && (p.network.broken ?? []).length)) {
    fail(`${where}: boss needs a route with a broken cable`);
  }
  const ok = failures === before;
  console.log(`${ok ? "ok  " : "FAIL"} ${level.id.padEnd(24)} diff ${level.difficulty}${level.boss ? " boss" : "     "}  ${notes.join(" · ")}`);
});

if (DATA_ISLAND.length !== 5) fail(`expected 5 levels, found ${DATA_ISLAND.length}`);

if (failures) {
  console.log("");
  for (const p of problems) console.log(`  ✗ ${p}`);
  console.log(`\n${failures} problem(s).`);
  process.exit(1);
}
console.log(`\nAll ${DATA_ISLAND.length} levels verified.`);
