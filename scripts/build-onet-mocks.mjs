// Builds the O-NET ป.6 mock papers (level 5, sets 201-203) from questions already in the Thai-programme banks.
//   node scripts/build-onet-mocks.mjs        (rewrites public/prep/<subject>/set-201..203.json)
// The paper shape follows the NIETS ป.6 paper (see content-review/m1-exams/analysis-ONET-*.md):
//   math    15 items, 60 min: items 1-11 choice at 6.5 marks, items 12-15 fill-in at 7.125 (part-2 format is a guess)
//   science 20 items, 60 min: 5 marks each (the 2 "complex true/false" items are approximated by data/process questions)
//   english 32 items, 60 min: 3.125 marks each, one reading passage
// Then run: node scripts/verify-prep.mjs
// Questions are copied with new ids; their source ids go to content-review/prep/onet-mock-sources.json.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PREP = join(ROOT, "public", "prep");
const pad = (n) => String(n).padStart(3, "0");

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const shuffle = (arr, r) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function load(subject) {
  const topics = JSON.parse(readFileSync(join(PREP, subject, "topics.json"), "utf8"));
  const grade = Object.fromEntries((Array.isArray(topics) ? topics : topics.topics).map((t) => [t.id, t.grade]));
  const pool = [];
  for (let n = 1; n <= 100; n++) {
    const f = join(PREP, subject, `set-${pad(n)}.json`);
    if (!existsSync(f)) continue;
    const set = JSON.parse(readFileSync(f, "utf8"));
    const passages = Object.fromEntries((set.passages ?? []).map((p) => [p.id, p]));
    for (const q of set.questions) pool.push({ q, grade: grade[q.topic], set: n, passages });
  }
  return pool;
}

/** Pick `count` items from `cands`, at most `perTopic` per topic, none already used, wanted difficulty mix. */
function pick(cands, count, r, { diffs, perTopic = 2, used, topicCount }) {
  const out = [];
  const byDiff = (d) => shuffle(cands.filter((c) => c.q.difficulty === d && !used.has(c.q.id)), r);
  const lists = { 1: byDiff(1), 2: byDiff(2), 3: byDiff(3) };
  for (const d of diffs) {
    const list = lists[d];
    while (list.length) {
      const c = list.shift();
      if ((topicCount[c.q.topic] ?? 0) >= perTopic) continue;
      // Skip near-twins already in this paper (same leading words of the stem).
      const key = c.q.stem.slice(0, 18);
      if (out.some((o) => o.q.stem.slice(0, 18) === key)) continue;
      topicCount[c.q.topic] = (topicCount[c.q.topic] ?? 0) + 1;
      used.add(c.q.id);
      out.push(c);
      break;
    }
  }
  return out;
}

const plain = (c) => c.q.kind === "choice" && !c.q.passage;

function balanced(qs) {
  const ch = qs.filter((q) => q.kind === "choice").map((q) => q.answer);
  if (ch.length < 8) return true;
  for (let k = 0; k < 4; k++) {
    const s = ch.filter((a) => a === k).length / ch.length;
    if (s < 0.12 || s > 0.38) return false;
  }
  let run = 1;
  for (let k = 1; k < ch.length; k++) {
    run = ch[k] === ch[k - 1] ? run + 1 : 1;
    if (run >= 3) return false;
  }
  return true;
}

function buildMath(pool, seed, used) {
  for (let attempt = 0; attempt < 400; attempt++) {
    const r = rng(seed * 1000 + attempt);
    const u = new Set(used);
    const tc = {};
    const base = pool.filter((c) => !c.q.figure === false || true);
    const choice = base.filter((c) => c.q.kind === "choice" && c.grade >= 5);
    const num = base.filter((c) => c.q.kind === "number" && c.grade >= 5);
    // Easy to hard, like the paper: 4 x d1, 6 x d2, 1 x d3 (choice); 4 fill-in at d2/d2/d2/d3.
    const part1 = pick(choice, 11, r, { diffs: [1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 3], used: u, topicCount: tc });
    const part2 = pick(num, 4, r, { diffs: [1, 2, 2, 3], used: u, topicCount: tc, perTopic: 2 });
    if (part1.length < 11 || part2.length < 4) continue;
    const all = [...part1, ...part2].map((c, i) => ({ ...c, marks: i < 11 ? 6.5 : 7.125 }));
    if (!balanced(all.map((c) => c.q))) continue;
    all.forEach((c) => used.add(c.q.id));
    return all;
  }
  throw new Error("math: could not build a balanced paper");
}

function buildScience(pool, seed, used) {
  for (let attempt = 0; attempt < 600; attempt++) {
    const r = rng(seed * 1000 + attempt);
    const u = new Set(used);
    const tc = {};
    const choice = pool.filter((c) => c.q.kind === "choice");
    // Grade mix about 40% ป.6, 35% ป.5, 25% ป.4; 7 x d1, 11 x d2, 2 x d3 (two data/process questions last).
    const g = (n) => choice.filter((c) => c.grade === n && !c.q.process);
    const body = [
      ...pick(g(6), 7, r, { diffs: [1, 1, 2, 2, 2, 2, 3], used: u, topicCount: tc }),
      ...pick(g(5), 7, r, { diffs: [1, 1, 1, 2, 2, 2, 2], used: u, topicCount: tc }),
      ...pick(g(4), 4, r, { diffs: [1, 1, 2, 2], used: u, topicCount: tc }),
    ];
    const proc = pick(choice.filter((c) => c.q.process && c.grade >= 5), 2, r, { diffs: [2, 2], used: u, topicCount: tc });
    if (body.length < 18 || proc.length < 2) continue;
    const sorted = body.sort((a, b) => a.q.difficulty - b.q.difficulty);
    const all = [...sorted, ...proc].map((c) => ({ ...c, marks: 5 }));
    if (!balanced(all.map((c) => c.q))) continue;
    all.forEach((c) => used.add(c.q.id));
    return all;
  }
  throw new Error("science: could not build a balanced paper");
}

function buildEnglish(pool, seed, used, usedPassages) {
  // One reading passage with 10 questions, then 22 grammar / vocabulary / conversation items.
  const groups = {};
  for (const c of pool) if (c.q.passage) (groups[`${c.set}|${c.q.passage}`] ??= []).push(c);
  const keys = Object.keys(groups).filter((k) => groups[k].length >= 4 && groups[k].length <= 6 && !usedPassages.has(k) && groups[k].every((c) => c.q.kind === "choice"));
  for (let attempt = 0; attempt < 600; attempt++) {
    const r = rng(seed * 1000 + attempt);
    const [k1, k2] = shuffle(keys, r);
    if (!k2 || groups[k1].length + groups[k2].length < 10 || groups[k1].length + groups[k2].length > 12) continue;
    const key = k1;
    const grp = [...groups[k1], ...groups[k2]];
    const u = new Set(used);
    const tc = {};
    const others = pool.filter((c) => plain(c) && !used.has(c.q.id) && c.grade >= 4);
    const body = [
      ...pick(others.filter((c) => c.grade === 6), 10, r, { diffs: [1, 1, 1, 2, 2, 2, 2, 2, 3, 3], used: u, topicCount: tc, perTopic: 4 }),
      ...pick(others.filter((c) => c.grade === 5), 7, r, { diffs: [1, 1, 1, 2, 2, 2, 2], used: u, topicCount: tc, perTopic: 4 }),
      ...pick(others.filter((c) => c.grade === 4), 5, r, { diffs: [1, 1, 1, 2, 2], used: u, topicCount: tc, perTopic: 4 }),
    ].sort((a, b) => a.q.difficulty - b.q.difficulty);
    if (body.length < 22) continue;
    const reading = grp.slice(0, Math.min(10, grp.length));
    const need = 32 - reading.length;
    if (body.length < need) continue;
    const all = [...body.slice(0, need), ...reading].map((c) => ({ ...c, marks: 3.125 }));
    if (!balanced(all.map((c) => c.q))) continue;
    all.forEach((c) => used.add(c.q.id));
    usedPassages.add(k1);
    usedPassages.add(k2);
    return all;
  }
  throw new Error("english: could not build a balanced paper");
}

const sources = {};
for (const subject of ["math", "science", "english"]) {
  const pool = load(subject);
  const used = new Set();
  const usedPassages = new Set();
  for (let m = 0; m < 3; m++) {
    const number = 201 + m;
    const picked = subject === "math" ? buildMath(pool, number, used) : subject === "science" ? buildScience(pool, number, used) : buildEnglish(pool, number, used, usedPassages);
    const sid = `${subject}-${pad(number)}`;
    const passages = [];
    const seen = [];
    const questions = picked.map((c, i) => {
      const q = JSON.parse(JSON.stringify(c.q));
      q.id = `${sid}-${String(i + 1).padStart(2, "0")}`;
      q.marks = c.marks;
      if (q.passage) {
        const pk = c.set + "|" + q.passage;
        let idx = seen.indexOf(pk);
        if (idx < 0) {
          seen.push(pk);
          idx = seen.length - 1;
          passages.push({ ...c.passages[q.passage], id: "p" + (idx + 1) });
        }
        q.passage = "p" + (idx + 1);
      }
      return q;
    });
    const set = { id: sid, subject, number, level: 5, grade: 6, timeMinutes: 60, ...(passages.length ? { passages } : {}), questions };
    writeFileSync(join(PREP, subject, `set-${pad(number)}.json`), JSON.stringify(set, null, 1) + "\n");
    sources[sid] = picked.map((c) => `${c.q.id}`);
    console.log(`${sid}: ${questions.length} questions`);
  }
}
writeFileSync(join(ROOT, "content-review", "prep", "onet-mock-sources.json"), JSON.stringify(sources, null, 1) + "\n");
