// Sky Bus English checks (the English ladder: en-pre, en-a1, en-a2, en-b1, en-b2).
//   node scripts/verify-english.mjs                 every ladder course file that exists + the placement bank
//   node scripts/verify-english.mjs en-pre          one course
//   node scripts/verify-english.mjs en-pre --unit u3   only unit u3 of that course (for authors)
//   node scripts/verify-english.mjs --file path.json   a unit file {id,title,topics:[...]} (needs --course en-pre)
// What it checks, on top of verify:school (which checks the general lesson/question rules):
//  1. LEXICAL GATE: every English word in a level (episode, class, notes, practice, check, story) is in the word list
//     of that unit or an earlier one (content-review/english-course/wordlists/<course>/base.txt + uN.txt, one word per
//     line, lower case, contractions as written). Facts are exempt. This keeps a level from being harder than its stage.
//  2. Thai help rule: Thai letters appear ONLY inside {{th: ...}} (so the learner can hide it and the voice never reads it).
//  3. Per level: >= 4 listening items (with audio) in practice, >= 1 write item, >= 1 tip block, 4-14 terms, a story.
//  4. Placement bank public/school/en-placement.json: >= 12 items per band 0-9, skills mix, shapes, start table.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const PUB = join(ROOT, "public", "school");
const WL = join(ROOT, "content-review", "english-course", "wordlists");
const COURSES = ["en-pre", "en-a1", "en-a2", "en-b1", "en-b2"];

const args = process.argv.slice(2);
const flag = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : null);
const only = args.filter((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--")));
const unitOnly = flag("--unit");
const fileArg = flag("--file");
const courseArg = flag("--course");

let errors = 0;
const err = (m) => {
  errors++;
  console.log(`   ✗ ${m}`);
};
const warn = (m) => console.log(`   ⚠ ${m}`);

function readList(p) {
  return existsSync(p)
    ? readFileSync(p, "utf8")
        .split(/\r?\n/)
        .map((s) => s.replace(/#.*/, "").trim().toLowerCase())
        .filter(Boolean)
    : [];
}

/** All words allowed in units up to and including `unitIndex` (0-based). */
function allowedFor(course, unitIds, unitIndex) {
  const set = new Set(readList(join(WL, course, "base.txt")));
  for (let i = 0; i <= unitIndex; i++) for (const w of readList(join(WL, course, `${unitIds[i]}.txt`))) set.add(w);
  // earlier courses stay known
  const ci = COURSES.indexOf(course);
  for (let c = 0; c < ci; c++) {
    const dir = join(WL, COURSES[c]);
    if (existsSync(dir)) for (const f of readdirSync(dir)) if (f.endsWith(".txt")) for (const w of readList(join(dir, f))) set.add(w);
  }
  return set;
}

const THAI = /[\u0E00-\u0E7F]/;
const stripMarks = (s) =>
  String(s)
    .replace(/\{\{(?:th|pic):[^}]*\}\}/g, " ")
    .replace(/\[\[[^\]]*\]\]/g, " ")
    .replace(/\*\*|__/g, " ")
    .replace(/_{3,}/g, " ");
const wordsOf = (s) => stripMarks(s).match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g) ?? [];
const ok = (set, w) => {
  const x = w.toLowerCase().replace(/’/g, "'");
  if (set.has(x)) return true;
  if (x.endsWith("'s") && set.has(x.slice(0, -2))) return true; // Bo's
  if (x.endsWith("s") && set.has(x.slice(0, -1))) return true; // plural / 3rd person
  if (x.endsWith("es") && set.has(x.slice(0, -2))) return true;
  if (x.endsWith("ies") && set.has(x.slice(0, -3) + "y")) return true;
  return false;
};

/** Every text string of a topic with a label, facts excluded. */
function* texts(t, w) {
  const q = function* (x, at) {
    for (const f of ["stem", "hint", "model", "audio", "say"]) if (x[f]) yield [`${at}/${f}`, x[f]];
    for (const [i, s] of (x.solution ?? []).entries()) yield [`${at}/solution${i + 1}`, s];
    for (const [i, s] of (x.options ?? []).entries()) yield [`${at}/option${i + 1}`, s];
    // only the first answer is shown to a learner; the others are extra typed forms the marker accepts
    for (const [i, s] of (x.answers ?? []).slice(0, 1).entries()) yield [`${at}/answer${i + 1}`, s];
    for (const [i, s] of (x.checklist ?? []).entries()) yield [`${at}/check${i + 1}`, s];
    if (x.table) for (const [i, r] of [x.table.header, ...x.table.rows].entries()) for (const c of r) yield [`${at}/table${i}`, c];
  };
  yield [`${w}/title`, t.title];
  for (const [i, g] of (t.goals ?? []).entries()) yield [`${w}/goal${i + 1}`, g];
  for (const [i, b] of (t.lesson ?? []).entries()) {
    const at = `${w}/lesson${i + 1}`;
    if (b.text) yield [at, b.text];
    if (b.title) yield [`${at}/title`, b.title];
    for (const s of b.steps ?? []) yield [`${at}/step`, s];
    for (const x of b.terms ?? []) {
      yield [`${at}/term`, x.term];
      yield [`${at}/meaning`, x.meaning];
    }
    if (b.table) for (const r of [b.table.header, ...b.table.rows]) for (const c of r) yield [`${at}/table`, c];
  }
  for (const [i, l] of (t.episode ?? []).entries()) yield [`${w}/episode${i + 1}`, l.text];
  for (const [i, b] of (t.teach ?? []).entries()) {
    const at = `${w}/class${i + 1}`;
    for (const f of ["part", "text", "ask", "yes", "no"]) if (b[f]) yield [at, b[f]];
    for (const o of b.options ?? []) yield [at, o];
    if (b.show?.text) yield [at, b.show.text];
    if (b.show?.label) yield [at, b.show.label];
    if (b.show?.table) for (const r of [b.show.table.header, ...b.show.table.rows]) for (const c of r) yield [at, c];
  }
  for (const part of ["hook", "ending"]) for (const [i, l] of (t.story?.[part] ?? []).entries()) yield [`${w}/story/${part}${i + 1}`, l.text];
  if (t.quest) yield [`${w}/quest`, t.quest];
  for (const [i, x] of (t.practice ?? []).entries()) yield* q(x, `${w}/p${i + 1}`);
  for (const [i, x] of (t.check ?? []).entries()) yield* q(x, `${w}/c${i + 1}`);
  for (const [li, lv] of (t.levels ?? []).entries()) for (const [i, x] of (lv.practice ?? []).entries()) yield* q(x, `${w}/L${li + 2}-p${i + 1}`);
}

function checkUnits(course, units, label) {
  const unitIds = units.map((u) => u.id);
  let allWords = 0;
  for (const [ui, u] of units.entries()) {
    if (unitOnly && u.id !== unitOnly) continue;
    const allowed = allowedFor(course, unitIds, ui);
    if (allowed.size < 20) warn(`${course}/${u.id}: the word list is almost empty (${allowed.size} words): wordlists/${course}/base.txt and ${u.id}.txt`);
    for (const t of u.topics) {
      const w = `${course}/${t.id}`;
      const bad = new Map();
      for (const [at, s] of texts(t, w)) {
        if (typeof s !== "string") continue;
        // Thai letters only inside {{th: ...}}
        if (THAI.test(s.replace(/\{\{th:[^}]*\}\}/g, ""))) err(`${at}: Thai text outside {{th: ...}}`);
        for (const x of wordsOf(s)) {
          allWords++;
          if (!ok(allowed, x)) (bad.get(x.toLowerCase()) ?? bad.set(x.toLowerCase(), []).get(x.toLowerCase())).push(at);
        }
      }
      if (bad.size) err(`${w}: ${bad.size} word(s) not in the word list up to ${u.id}: ${[...bad.entries()].slice(0, 25).map(([k, v]) => `${k} (${v[0].replace(w + "/", "")})`).join(", ")}${bad.size > 25 ? ", …" : ""}`);
      // per-level counts
      const listen = (t.practice ?? []).filter((x) => x.audio).length;
      if (listen < 4) err(`${w}: needs at least 4 listening items (with audio) in practice, has ${listen}`);
      if (!(t.practice ?? []).some((x) => x.kind === "write")) err(`${w}: practice needs a write item`);
      if (!(t.lesson ?? []).some((b) => b.type === "tip")) err(`${w}: lesson needs a tip block (the Thai-speaker trap)`);
      const terms = (t.lesson ?? []).filter((b) => b.type === "terms").reduce((n, b) => n + b.terms.length, 0);
      if (terms < 4 || terms > 14) warn(`${w}: ${terms} terms (aim 4-12 new words per level)`);
      if (!t.story || !t.episode || !t.teach) err(`${w}: needs episode, class (teach) and story`);
      if (!(t.teach ?? []).some((b) => b.show)) warn(`${w}: class has no pictures (show)`);
    }
  }
  console.log(`   ${label}: ${units.length} units checked (${allWords} words scanned)`);
}

function checkCourse(course) {
  const f = join(PUB, `${course}.json`);
  if (!existsSync(f)) return console.log(`- ${course}: no file yet`);
  console.log(`● ${course}`);
  const data = JSON.parse(readFileSync(f, "utf8"));
  checkUnits(course, data.units, course);
}

function checkPlacement() {
  const f = join(PUB, "en-placement.json");
  if (!existsSync(f)) return console.log("- en-placement: no file yet");
  console.log("● en-placement");
  const b = JSON.parse(readFileSync(f, "utf8"));
  const items = b.items ?? [];
  const ids = new Set();
  const SK = new Set(["sound", "vocab", "grammar", "listen", "read"]);
  const per = Array.from({ length: 10 }, () => []);
  for (const it of items) {
    const q = it.q ?? {};
    if (ids.has(it.id)) err(`${it.id}: duplicate id`);
    ids.add(it.id);
    if (q.id !== it.id) err(`${it.id}: q.id must equal the item id`);
    if (!(it.band >= 0 && it.band <= 9)) err(`${it.id}: band must be 0-9`);
    else per[it.band].push(it);
    if (!SK.has(it.skill)) err(`${it.id}: unknown skill ${it.skill}`);
    if (it.skill === "listen" && !q.audio) err(`${it.id}: a listen item needs audio`);
    if (q.kind === "choice") {
      if (!Array.isArray(q.options) || q.options.length < 3 || q.options.length > 4 || !(q.answer >= 0 && q.answer < q.options.length)) err(`${it.id}: bad choice`);
    } else if (q.kind === "word") {
      if (!q.answers?.length) err(`${it.id}: word needs answers`);
    } else err(`${it.id}: placement items are choice or word only`);
    if (!q.hint || !Array.isArray(q.solution) || !q.solution.length) err(`${it.id}: needs hint and solution`);
    if (q.table || q.figure) warn(`${it.id}: avoid tables and figures in the bank`);
    if (q.options && new Set(q.options.map((o) => String(o).toLowerCase())).size !== q.options.length) err(`${it.id}: duplicate options`);
    const s = (q.stem ?? "") + (q.options ?? []).join(" ");
    if (THAI.test(s.replace(/\{\{th:[^}]*\}\}/g, ""))) err(`${it.id}: Thai outside {{th: ...}}`);
  }
  per.forEach((list, band) => {
    if (list.length < 12) err(`band ${band}: ${list.length} items (need at least 12)`);
    const skills = new Set(list.map((x) => x.skill));
    if (skills.size < 3) err(`band ${band}: only ${skills.size} skills (need 3 or more)`);
    const pos = list.filter((x) => x.q.kind === "choice").map((x) => x.q.answer);
    for (let a = 0; a < 3; a++) if (pos.length >= 8 && pos.filter((x) => x === a).length > pos.length * 0.6) warn(`band ${band}: answer position ${a + 1} is over 60%`);
  });
  if (items.length < 100) err(`only ${items.length} items (aim ~120)`);
  // start table
  for (let band = 0; band < 10; band++) {
    const s = b.start?.[String(band)];
    if (!s) {
      err(`start table: band ${band} missing`);
      continue;
    }
    const cf = join(PUB, `${s.course}.json`);
    if (!existsSync(cf)) continue; // that course is not written yet: the page clamps to what exists
    const cd = JSON.parse(readFileSync(cf, "utf8"));
    if (!cd.units.some((u) => u.topics.some((t) => t.id === s.topic))) err(`start table: band ${band} -> ${s.course}/${s.topic} does not exist`);
  }
  console.log(`   ${items.length} items, per band: ${per.map((l) => l.length).join(" ")}`);
}

if (fileArg) {
  const u = JSON.parse(readFileSync(fileArg, "utf8"));
  const course = courseArg ?? "en-pre";
  // check one unit file against the lists of its own unit and earlier ones (unit ids u1.. in order)
  const n = Number(/^u(\d+)$/.exec(u.id)?.[1] ?? 1);
  const fake = Array.from({ length: n }, (_, i) => ({ id: `u${i + 1}`, topics: [] }));
  fake[n - 1] = u;
  checkUnits(course, fake, `${course}/${u.id}`);
} else {
  for (const c of only.length ? only.filter((x) => COURSES.includes(x)) : COURSES) checkCourse(c);
  if (!only.length || only.includes("placement")) checkPlacement();
}
console.log(errors ? `✗ ${errors} problem(s)` : "✓ english checks passed");
process.exit(errors ? 1 : 0);
