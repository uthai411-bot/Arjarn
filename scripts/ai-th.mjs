// Thai edition of the AI subject: split an English AI course into strings to translate, and build g<N>-ai-th.json from the translations.
//   node scripts/ai-th.mjs extract g7-ai [t02,t03]   writes content-review/ai-th/g7-ai/_course.src.json and tNN.src.json
//   node scripts/ai-th.mjs merge g7-ai               reads tNN.th.json, checks them, writes public/school/g7-ai-th.json
//   node scripts/ai-th.mjs check g7-ai               like merge but writes nothing
// A .src.json is [{ "p": "lecture/3/text", "s": "English text" }]; the translator writes a .th.json: a JSON array of the Thai strings, same order, same count.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const [mode, id, only] = process.argv.slice(2);
const KEEP = new Set(["id", "kind", "type", "who", "mood", "look", "unit", "land", "icon", "emoji", "check", "value", "lang", "name"]);
const NUMERIC = /^[\s\d.,:/%+\-−×÷=^()]*$/;
const dir = join(ROOT, "content-review", "ai-th", id ?? "");

/** Every translatable string of a value: [path, text]. */
function strings(v, path, out) {
  if (typeof v === "string") {
    if (v.trim() && !NUMERIC.test(v)) out.push({ p: path.join("/"), s: v });
  } else if (Array.isArray(v)) v.forEach((x, i) => strings(x, [...path, i], out));
  else if (v && typeof v === "object")
    for (const [k, x] of Object.entries(v)) {
      if (KEEP.has(k) && typeof x === "string") continue;
      if (k === "answer" && typeof x === "number") continue;
      strings(x, [...path, k], out);
    }
  return out;
}
function setAt(root, p, val) {
  const keys = p.split("/");
  let o = root;
  for (let i = 0; i < keys.length - 1; i++) o = o[keys[i]];
  o[keys[keys.length - 1]] = val;
}
const nums = (t) => (t.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(",", ".")).sort().join("|");
const hasThai = (t) => /[\u0E00-\u0E7F]/.test(t);
// A source with ≥ 3 ASCII letters that is not code should come back with Thai in it.
const needsThai = (s) => /[A-Za-z]{3,}/.test(s) && !/^[\w\s.,()[\]{}"'=+\-*/<>:;#%!?&|\\^~_`]*$/.test(s.replace(/\*\*/g, "")) ? true : (s.match(/[A-Za-z]+/g) ?? []).join(" ").split(" ").length >= 3;

const course = JSON.parse(readFileSync(join(ROOT, "public", "school", `${id}.json`), "utf8"));

if (mode === "extract") {
  mkdirSync(dir, { recursive: true });
  const { units, ...head } = course;
  const meta = strings({ intro: head.intro, cast: head.cast, units: units.map((u) => ({ title: u.title, intro: u.intro })), topics: Object.fromEntries(units.flatMap((u) => u.topics).map((t) => [t.id, { title: t.title }])) }, [], []);
  writeFileSync(join(dir, "_course.src.json"), JSON.stringify(meta, null, 1));
  for (const t of units.flatMap((u) => u.topics)) {
    if (only && !only.split(",").includes(t.id)) continue;
    const { id: _i, title: _t, ...rest } = t;
    const list = strings(rest, [], []);
    writeFileSync(join(dir, `${t.id}.src.json`), JSON.stringify(list, null, 1));
    console.log(t.id, list.length, "strings", list.reduce((n, x) => n + x.s.length, 0), "chars");
  }
} else if (mode === "merge" || mode === "check") {
  const errs = [];
  const warns = [];
  const out = JSON.parse(JSON.stringify(course));
  out.id = `${id}-th`;
  out.lang = "th";
  const load = (name) => {
    const src = JSON.parse(readFileSync(join(dir, `${name}.src.json`), "utf8"));
    const f = join(dir, `${name}.th.json`);
    if (!existsSync(f)) return errs.push(`${name}: no .th.json`), null;
    const th = JSON.parse(readFileSync(f, "utf8")).map((y, i) => (typeof y === "string" ? { p: src[i]?.p, s: y } : y));
    if (th.length !== src.length) return errs.push(`${name}: ${th.length} strings, expected ${src.length}`), null;
    src.forEach((x, i) => {
      const y = th[i];
      if (y.p !== x.p) errs.push(`${name}[${i}]: path ${y.p} != ${x.p}`);
      else if (typeof y.s !== "string" || !y.s.trim()) errs.push(`${name} ${x.p}: empty`);
      else {
        if (nums(x.s) !== nums(y.s)) warns.push(`${name} ${x.p}: numbers differ (${nums(x.s)} vs ${nums(y.s)})`);
        if (needsThai(x.s) && !hasThai(y.s)) warns.push(`${name} ${x.p}: no Thai in "${y.s.slice(0, 40)}"`);
        if (/(^|\/)quest$/.test(x.p) && y.s.length > 40) errs.push(`${name} quest too long (${y.s.length} > 40): ${y.s}`);
        if ((x.s.match(/\*\*/g) ?? []).length !== (y.s.match(/\*\*/g) ?? []).length) warns.push(`${name} ${x.p}: ** marks differ`);
        if (/\n/.test(x.s) !== /\n/.test(y.s) && /[={}()]/.test(x.s)) warns.push(`${name} ${x.p}: code line breaks differ`);
      }
    });
    return th;
  };
  const meta = load("_course");
  if (meta) {
    const head = { intro: out.intro, cast: out.cast, units: out.units, topics: Object.fromEntries(out.units.flatMap((u) => u.topics).map((t) => [t.id, t])) };
    for (const x of meta) setAt(head, x.p, x.s);
    out.intro = head.intro;
    out.cast = head.cast;
  }
  for (const t of out.units.flatMap((u) => u.topics)) {
    const th = load(t.id);
    if (!th) continue;
    for (const x of th) setAt(t, x.p, x.s);
  }
  if (meta) {
    const byId = Object.fromEntries(out.units.flatMap((u) => u.topics).map((t) => [t.id, t]));
    for (const x of meta) {
      const m = /^units\/(\d+)\/(title|intro)$/.exec(x.p);
      if (m) out.units[+m[1]][m[2]] = x.s;
      const n = /^topics\/(t\d+)\/title$/.exec(x.p);
      if (n) byId[n[1]].title = x.s;
    }
  }
  // values a reviewer set only in the Thai edition (units, titles, extra accepted answers): { t, p, v }
  const ovr = join(dir, "_overrides.json");
  if (existsSync(ovr))
    for (const o of JSON.parse(readFileSync(ovr, "utf8"))) {
      const t = out.units.flatMap((u) => u.topics).find((x) => x.id === o.t);
      if (t) setAt(t, o.p, o.v);
    }
  console.log(`${id}: ${errs.length} errors, ${warns.length} warnings`);
  errs.slice(0, 30).forEach((e) => console.log("ERR ", e));
  warns.slice(0, Number(process.env.WARN ?? 12)).forEach((e) => console.log("warn", e));
  if (mode === "merge" && !errs.length) {
    writeFileSync(join(ROOT, "public", "school", `${id}-th.json`), JSON.stringify(out, null, 2));
    console.log("wrote", `${id}-th.json`);
    // the level map is the same: copy the overlay under the Thai edition's id
    const ov = JSON.parse(readFileSync(join(ROOT, "public", "school", "map", `${id}.json`), "utf8"));
    ov.course = `${id}-th`;
    writeFileSync(join(ROOT, "public", "school", "map", `${id}-th.json`), JSON.stringify(ov, null, 2));
  }
  process.exitCode = errs.length ? 1 : 0;
}
