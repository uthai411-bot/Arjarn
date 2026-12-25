// Expert review of School courses: one topic per file, reviewers hand back a list of exact edits.
//   node scripts/expert-review.mjs extract            writes content-review/expert-review/<course>/<tid>.json + batches.json
//   node scripts/expert-review.mjs check <course> <tid>   validates <tid>.fix.json against the topic (reviewers run this)
//   node scripts/expert-review.mjs apply <course> [...]   applies every valid fix to public/school (and the lecture source)
//   node scripts/expert-review.mjs status             topics with / without a fix file
// A fix file: { "edits": [{ "path": "practice/3/solution/1", "old": <current value>, "new": <new value>, "kind": "...", "why": "..." }], "notes": ["..."] }
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "content-review", "expert-review");
const FAMILIES = ["math", "science", "english", "computing", "ai"];
const COURSES = [];
for (let g = 1; g <= 9; g++) for (const f of FAMILIES) if (existsSync(join(ROOT, "public", "school", `g${g}-${f}.json`))) COURSES.push(`g${g}-${f}`);
// REVIEW_SET=ep2: every other English-medium course (Social, G10-12 UK/US/IB and AI, the Sky Bus English ladder).
const SET = process.env.REVIEW_SET ?? "";
if (SET === "ep2") {
  const first = new Set(COURSES);
  COURSES.length = 0;
  for (const f of readdirSync(join(ROOT, "public", "school")).filter((f) => f.endsWith(".json")).sort()) {
    const id = f.slice(0, -5);
    if (first.has(id) || id === "index" || id === "en-placement") continue;
    const c = JSON.parse(readFileSync(join(ROOT, "public", "school", f), "utf8"));
    if (c.units && c.lang !== "th") COURSES.push(id);
  }
}
// REVIEW_SET=th: the Thai-medium courses never reviewed (Thai G1-12, Thai-programme maths and sciences, Thai AI G10-12).
if (SET === "th") {
  COURSES.length = 0;
  for (let g = 1; g <= 12; g++) COURSES.push(`g${g}-thai`);
  for (const g of [10, 11, 12]) COURSES.push(...["math", "physics", "chemistry", "biology"].map((f) => `g${g}-th-${f}`), `g${g}-ai-th`);
}

// REVIEW_SET=th-ai: the Thai edition of the AI courses G3-9 (translated from the reviewed English).
if (SET === "th-ai") {
  COURSES.length = 0;
  for (let g = 3; g <= 9; g++) COURSES.push(`g${g}-ai-th`);
}

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const FIX = process.env.FIX_EXT ?? "fix"; // FIX_EXT=fix2 for a second round
const LOCKED = new Set(["id", "kind", "figure", "who", "mood", "look", "icon", "land"]);

function at(obj, path) {
  let cur = obj;
  const segs = path.split("/");
  for (let i = 0; i < segs.length - 1; i++) {
    cur = cur?.[segs[i]];
    if (cur === undefined || cur === null) return null;
  }
  return { parent: cur, key: segs[segs.length - 1] };
}

function checkFix(topic, fix) {
  const errs = [];
  if (!fix || !Array.isArray(fix.edits)) return ["fix file needs an `edits` array"];
  const seen = new Set();
  fix.edits.forEach((e, i) => {
    const w = `edit ${i} (${e.path})`;
    if (typeof e.path !== "string" || !("old" in e) || !("new" in e)) return errs.push(`${w}: needs path, old, new`);
    if (seen.has(e.path)) errs.push(`${w}: path edited twice`);
    seen.add(e.path);
    if (!e.why) errs.push(`${w}: needs a short why`);
    const key = e.path.split("/").pop();
    if (LOCKED.has(key)) errs.push(`${w}: "${key}" must not change`);
    const ref = at(topic, e.path);
    if (!ref || !(ref.key in Object(ref.parent))) return errs.push(`${w}: path not found`);
    const cur = ref.parent[ref.key];
    if (!same(cur, e.old)) errs.push(`${w}: old does not match the current value`);
    if (same(e.old, e.new)) errs.push(`${w}: new equals old`);
    if (typeof cur !== typeof e.new || Array.isArray(cur) !== Array.isArray(e.new)) errs.push(`${w}: new must be the same type as old`);
    if (typeof e.new === "string" && !e.new.trim()) errs.push(`${w}: empty text`);
    if (key === "options" && Array.isArray(e.new) && e.new.length !== cur.length) errs.push(`${w}: keep the same number of options`);
  });
  // answer index still inside the options after all edits
  const copy = JSON.parse(JSON.stringify(topic));
  for (const e of fix.edits) {
    const ref = at(copy, e.path);
    if (ref && ref.key in Object(ref.parent)) ref.parent[ref.key] = e.new;
  }
  const walk = (o, p) => {
    if (!o || typeof o !== "object") return;
    if (o.kind === "choice" && Array.isArray(o.options)) {
      if (!Number.isInteger(o.answer) || o.answer < 0 || o.answer >= o.options.length) errs.push(`${p}: answer index outside the options`);
      if (new Set(o.options.map((x) => JSON.stringify(x))).size !== o.options.length) errs.push(`${p}: two options are the same`);
    }
    if (o.kind === "word" && (!Array.isArray(o.answers) || !o.answers.length || o.answers.some((a) => typeof a !== "string" || !a.trim()))) errs.push(`${p}: word question needs answers`);
    for (const [k, v] of Object.entries(o)) walk(v, p ? `${p}/${k}` : k);
  };
  walk(copy, "");
  return errs;
}

const cmd = process.argv[2];
if (cmd === "extract") {
  const batches = [];
  for (const id of COURSES) {
    const course = readJson(join(ROOT, "public", "school", `${id}.json`));
    const dir = join(OUT, id);
    mkdirSync(dir, { recursive: true });
    let cur = [], size = 0;
    const flush = () => { if (cur.length) batches.push({ course: id, topics: cur }); cur = []; size = 0; };
    for (const u of course.units)
      for (const t of u.topics) {
        const text = JSON.stringify({ unit: u.title, ...t }, null, 1);
        writeFileSync(join(dir, `${t.id}.json`), text);
        if (size + text.length > 210_000) flush();
        cur.push(t.id);
        size += text.length;
      }
    flush();
  }
  writeFileSync(join(OUT, SET ? `batches-${SET}.json` : "batches.json"), JSON.stringify(batches));
  console.log(`${COURSES.length} courses, ${batches.length} batches`);
} else if (cmd === "check") {
  const [course, tid] = process.argv.slice(3);
  const topic = readJson(join(OUT, course, `${tid}.json`));
  const errs = checkFix(topic, readJson(join(OUT, course, `${tid}.${FIX}.json`)));
  console.log(errs.length ? errs.join("\n") : "ok");
  process.exit(errs.length ? 1 : 0);
} else if (cmd === "status") {
  for (const id of COURSES) {
    const dir = join(OUT, id);
    const all = readdirSync(dir).filter((f) => /^t\d+\.json$/.test(f)).map((f) => f.slice(0, -5));
    const missing = all.filter((t) => !existsSync(join(dir, `${t}.${FIX}.json`)));
    console.log(`${id}: ${all.length - missing.length}/${all.length}${missing.length ? " missing " + missing.join(" ") : ""}`);
  }
} else if (cmd === "apply") {
  const ids = process.argv.slice(3).length ? process.argv.slice(3) : COURSES;
  for (const id of ids) {
    const file = join(ROOT, "public", "school", `${id}.json`);
    const raw = readFileSync(file, "utf8");
    const crlf = raw.includes("\r\n");
    const course = JSON.parse(raw);
    let applied = 0, skipped = 0, files = 0;
    const kinds = {};
    for (const u of course.units)
      for (const t of u.topics) {
        const fp = join(OUT, id, `${t.id}.${FIX}.json`);
        if (!existsSync(fp)) continue;
        let fix;
        try { fix = readJson(fp); } catch { console.log(`  ${id}/${t.id}: fix file is not JSON, skipped`); continue; }
        files++;
        const lecFile = join(ROOT, "content-review", "lecture", id, `${t.id}.json`);
        const lec = existsSync(lecFile) ? readJson(lecFile) : null;
        let lecChanged = false;
        for (const e of fix.edits ?? []) {
          // each edit stands alone: one that no longer matches is skipped, the rest still apply
          if (checkFix(t, { edits: [e] }).length) { skipped++; continue; }
          const ref = at(t, e.path);
          ref.parent[ref.key] = e.new;
          applied++;
          kinds[e.kind ?? "other"] = (kinds[e.kind ?? "other"] ?? 0) + 1;
          if (lec && e.path.startsWith("lecture/")) {
            const r2 = at(lec, e.path.slice(8));
            if (r2 && same(r2.parent[r2.key], e.old)) { r2.parent[r2.key] = e.new; lecChanged = true; }
          }
        }
        if (lecChanged) writeFileSync(lecFile, JSON.stringify(lec, null, 1));
      }
    let out = JSON.stringify(course, null, 2);
    if (crlf) out = out.replace(/\n/g, "\r\n");
    writeFileSync(file, out);
    console.log(`${id}: ${files} fix files, ${applied} edits applied, ${skipped} skipped ${JSON.stringify(kinds)}`);
  }
} else {
  console.log("usage: extract | check <course> <tid> | apply [course...] | status");
}
