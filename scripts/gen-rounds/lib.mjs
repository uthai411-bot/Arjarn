// Shared helpers for the Round 2 / Round 3 practice generators (public/school/<course>.json, topic.levels).
// A generator makes questions whose answers are computed, so they are exact; the verifier re-checks every
// maths answer with Python. Usage: see gen-rounds/g1-math.mjs.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const ROOT = new URL("../..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

/** Small deterministic random numbers, so a re-run gives the same file. */
export function rng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r = {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle: (arr) => {
      const x = [...arr];
      for (let i = x.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [x[i], x[j]] = [x[j], x[i]];
      }
      return x;
    },
  };
  return r;
}

export const NAMES = ["Mali", "Ton", "Fah", "Krit", "Ana", "Leo", "Sam", "Mia", "Nok", "Ben", "Pim", "Jay", "Lina", "Arun", "Noi", "Dao"];

/** A typed-number question. `check` is a Python expression for the answer. */
export function num(stem, answer, check, hint, solution, extra = {}) {
  return { kind: "number", stem, answer: String(answer), check, value: String(answer), hint, solution, ...extra };
}

/** A multiple-choice question: `correct` plus `wrongs` (distinct), shuffled by `r`. */
export function choice(r, stem, correct, wrongs, hint, solution, extra = {}) {
  const uniq = [...new Set(wrongs.map(String))].filter((w) => w !== String(correct));
  const options = r.shuffle([String(correct), ...uniq.slice(0, 3)]);
  return { kind: "choice", stem, options, answer: options.indexOf(String(correct)), hint, solution, ...extra };
}

export function word(stem, answers, hint, solution, extra = {}) {
  return { kind: "word", stem, answers, hint, solution, ...extra };
}

/** Build `n` unique questions for one round from `make(r)`, skipping stems already used. */
export function build(topicId, round, n, make, r, used) {
  const out = [];
  let guard = 0;
  while (out.length < n && guard++ < 3000) {
    const q = make(r);
    if (!q) continue;
    const key = String(q.stem).trim().toLowerCase();
    if (used.has(key)) continue;
    used.add(key);
    out.push(q);
  }
  return out.map((q, i) => ({ id: `${topicId}-L${round}-p${i + 1}`, ...q }));
}

/** Writes rounds into a course file. `gens[topicId] = { 2: make, 3: make }`; `n` questions per round. */
export function writeRounds(courseId, gens, n = 20) {
  const file = join(ROOT, "public", "school", `${courseId}.json`);
  const raw = readFileSync(file, "utf8");
  const crlf = raw.includes("\r\n");
  const course = JSON.parse(raw);
  const used = new Set();
  for (const u of course.units)
    for (const t of u.topics) for (const q of [...t.practice, ...t.check]) used.add(String(q.stem).trim().toLowerCase());
  let total = 0;
  const short = [];
  for (const u of course.units)
    for (const t of u.topics) {
      const g = gens[t.id];
      if (!g) continue;
      const seed = [...(courseId + t.id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
      const levels = [2, 3].map((round) => {
        const r = rng(seed + round);
        const practice = build(t.id, round, n, g[round], r, used);
        if (practice.length < n) short.push(`${t.id} round ${round}: ${practice.length}/${n}`);
        return { practice };
      });
      t.levels = levels;
      total += levels.reduce((a, l) => a + l.practice.length, 0);
    }
  let out = JSON.stringify(course, null, 2) + "\n";
  if (crlf) out = out.replace(/\n/g, "\r\n");
  writeFileSync(file, out);
  console.log(`${courseId}: ${total} round questions written`, short.length ? `SHORT: ${short.join(", ")}` : "");
}

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
export function words(n) {
  if (n < 20) return ONES[n];
  if (n === 100) return "one hundred";
  return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : "");
}

/**
 * For hand-written banks: `banks[topicId] = { 2: [question, ...], 3: [question, ...] }` (questions without ids).
 * Assigns ids (tNN-L2-pK), drops questions whose stem is already used in the course, writes topic.levels, and
 * prints a per-topic report (topics under 15 questions in a round are listed so they can be topped up).
 */
export function applyRounds(courseId, banks) {
  const file = join(ROOT, "public", "school", `${courseId}.json`);
  const raw = readFileSync(file, "utf8");
  const crlf = raw.includes("\r\n");
  const course = JSON.parse(raw);
  const used = new Set();
  for (const u of course.units)
    for (const t of u.topics) for (const q of [...t.practice, ...t.check]) used.add(String(q.stem).trim().toLowerCase());
  // stems of rounds that stay as they are (not in this bank) are taken too
  for (const u of course.units)
    for (const t of u.topics)
      (t.levels ?? []).forEach((l, i) => {
        if (!banks[t.id]?.[i + 2]) for (const q of l.practice) used.add(String(q.stem).trim().toLowerCase());
      });
  const missing = [];
  let total = 0;
  for (const u of course.units)
    for (const t of u.topics) {
      const b = banks[t.id];
      if (!b) {
        missing.push(`${t.id} (no bank)`);
        continue;
      }
      // only the rounds present in the bank are written; other rounds already in the file are kept
      const levels = t.levels ?? [];
      for (const round of [2, 3, 4]) {
        if (!b[round]) continue;
        const out = [];
        let dropped = 0;
        for (const q of b[round]) {
          const key = String(q.stem).trim().toLowerCase();
          if (used.has(key)) {
            dropped++;
            continue;
          }
          used.add(key);
          out.push(q);
        }
        if (out.length < 15 || dropped) missing.push(`${t.id} round ${round}: ${out.length} kept, ${dropped} duplicate stems dropped`);
        const practice = out.slice(0, 30).map((q, i) => ({ id: `${t.id}-L${round}-p${i + 1}`, ...q }));
        total += practice.length;
        levels[round - 2] = { practice };
      }
      t.levels = levels;
    }
  let out = JSON.stringify(course, null, 2) + "\n";
  if (crlf) out = out.replace(/\n/g, "\r\n");
  writeFileSync(file, out);
  console.log(`${courseId}: ${total} round questions written`);
  if (missing.length) console.log("NOTES:\n  " + missing.join("\n  "));
}

/**
 * Adds teaching blocks to topics: `extra[topicId] = [lessonBlock, ...]` (same block types as the lesson:
 * text, example, terms, tip, table, figure, think). New blocks go before the topic's final `think` block when
 * it has one, otherwise at the end. Existing blocks are never changed. Re-running adds nothing twice: a block
 * whose text/title is already in the lesson is skipped. Max 20 blocks per lesson.
 */
export function deepen(courseId, extra) {
  const file = join(ROOT, "public", "school", `${courseId}.json`);
  const raw = readFileSync(file, "utf8");
  const crlf = raw.includes("\r\n");
  const course = JSON.parse(raw);
  const sig = (b) => String(b.text ?? b.title ?? JSON.stringify(b.terms ?? b.table ?? b.alt ?? "")).trim();
  let added = 0;
  const notes = [];
  for (const u of course.units)
    for (const t of u.topics) {
      const add = extra[t.id];
      if (!add) {
        notes.push(`${t.id}: no extra blocks`);
        continue;
      }
      const have = new Set(t.lesson.map(sig));
      const fresh = add.filter((b) => !have.has(sig(b)));
      const room = 20 - t.lesson.length;
      const take = fresh.slice(0, Math.max(0, room));
      if (take.length < fresh.length) notes.push(`${t.id}: only ${take.length} of ${fresh.length} fit (20-block limit)`);
      const last = t.lesson[t.lesson.length - 1];
      if (last?.type === "think") t.lesson.splice(t.lesson.length - 1, 0, ...take);
      else t.lesson.push(...take);
      added += take.length;
    }
  let out = JSON.stringify(course, null, 2) + "\n";
  if (crlf) out = out.replace(/\n/g, "\r\n");
  writeFileSync(file, out);
  console.log(`${courseId}: ${added} lesson blocks added`);
  if (notes.length) console.log("NOTES:\n  " + notes.join("\n  "));
}

/**
 * Append a new unit of topics to the END of a course (existing topic ids never change).
 * unit = { title, intro?, optional?, topics: [{ title, goals, standard, lesson, practice, check, quest, story, facts }] }
 * Topic ids (tNN) and question ids (tNN-pK, tNN-cK) are assigned here. Re-running with the same unit title
 * replaces that unit's topics but keeps their ids, rounds (`levels`) and everything else from the first run.
 * Returns the topic ids, in order. Then call applyRounds for them, and addMap for the map.
 */
export function addUnit(courseId, unit) {
  const file = join(ROOT, "public", "school", `${courseId}.json`);
  const raw = readFileSync(file, "utf8");
  const crlf = raw.includes("\r\n");
  const course = JSON.parse(raw);
  let maxT = 0;
  for (const u of course.units) for (const t of u.topics) maxT = Math.max(maxT, Number(t.id.slice(1)));
  const same = course.units.find((u) => u.title === unit.title);
  let target = same;
  if (!target) {
    const maxU = Math.max(...course.units.map((u) => Number(u.id.slice(1))));
    target = { id: `u${maxU + 1}`, title: unit.title, topics: [] };
    course.units.push(target);
  }
  if (unit.intro) target.intro = unit.intro;
  if (unit.optional) target.optional = true;
  const ids = [];
  unit.topics.forEach((t, i) => {
    const old = target.topics[i];
    const id = old?.id ?? `t${String(++maxT).padStart(2, "0")}`;
    const fixIds = (qs, tag) => qs.map((q, k) => ({ ...q, id: `${id}-${tag}${k + 1}` }));
    const topic = { id, ...t, practice: fixIds(t.practice, "p"), check: fixIds(t.check, "c") };
    if (old?.levels && !t.levels) topic.levels = old.levels;
    target.topics[i] = topic;
    ids.push(id);
  });
  let out = JSON.stringify(course, null, 2) + "\n";
  if (crlf) out = out.replace(/\n/g, "\r\n");
  writeFileSync(file, out);
  console.log(`${courseId}: unit "${unit.title}" (${target.id}) topics ${ids.join(", ")}`);
  return ids;
}

/**
 * Merge entries into the course's map overlay (public/school/map/<course>.json).
 * spec = { units: { u8: { land, icon } }, topics: { t27: { icon, label (<=22 chars), labelTh?, needs?: ["t05"] } } }
 */
export function addMap(courseId, spec) {
  const file = join(ROOT, "public", "school", "map", `${courseId}.json`);
  const raw = existsSync(file) ? readFileSync(file, "utf8") : "";
  const crlf = raw.includes("\r\n");
  const map = raw ? JSON.parse(raw) : { course: courseId, units: {}, topics: {} };
  map.units = { ...(map.units ?? {}), ...(spec.units ?? {}) };
  map.topics = { ...(map.topics ?? {}), ...(spec.topics ?? {}) };
  let out = JSON.stringify(map, null, 2) + "\n";
  if (crlf) out = out.replace(/\n/g, "\r\n");
  writeFileSync(file, out);
  console.log(`${courseId}: map updated (${Object.keys(spec.topics ?? {}).length} topics)`);
}
