// Career Journey content check (src/content/careers.json): schema, all 7 tiers, unique ids,
// lesson -> activity -> quiz per mission, valid activity data, valid quiz answers, Thai and English
// text everywhere, and that every Dream Jobs -> journey career link points to a real career.
// Careers are configuration, never code: a new career only needs to pass this.
// Run: npm run -s verify:careers

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const TIERS = ["explorer", "discoverer", "builder_a", "builder_b", "teen_a", "teen_b", "young_adult"];
const ACTIVITY_TYPES = ["sort", "sequence", "match", "tap_parts", "code_challenge"];

const str = (v) => typeof v === "string" && v.trim().length > 0;

/** Problems with one career (empty list = fine). */
export function checkCareer(id, c) {
  const out = [];
  const bad = (where, msg) => out.push(`${id}${where ? " " + where : ""}: ${msg}`);
  const both = (o, key, where) => {
    if (!str(o?.[key + "_th"])) bad(where, `missing ${key}_th`);
    if (!str(o?.[key + "_en"])) bad(where, `missing ${key}_en`);
  };
  if (!c || typeof c !== "object") return [`${id}: not an object`];
  if (c.id !== id) bad("", `id "${c.id}" does not match its key`);
  both(c, "name", "");
  both(c, "tagline", "");
  if (!str(c.emoji)) bad("", "missing emoji");
  if (!/^#[0-9a-fA-F]{6}$/.test(c.color ?? "")) bad("", `color "${c.color}" is not #RRGGBB`);
  if (!Array.isArray(c.futurePath) || c.futurePath.length === 0) bad("", "futurePath is empty");
  else
    c.futurePath.forEach((f, i) => {
      both(f, "label", `futurePath[${i}]`);
      if (!str(f.emoji)) bad(`futurePath[${i}]`, "missing emoji");
      if (str(f.note_th) !== str(f.note_en)) bad(`futurePath[${i}]`, "note in only one language");
    });

  const ids = new Set();
  const uniq = (v, where) => {
    if (!str(v)) return bad(where, "missing id");
    if (ids.has(v)) bad(where, `duplicate id "${v}"`);
    ids.add(v);
  };
  for (const t of TIERS) {
    const tier = c.tiers?.[t];
    if (!tier || !Array.isArray(tier.stages) || tier.stages.length === 0) {
      bad(t, "tier missing or has no stages");
      continue;
    }
    tier.stages.forEach((s, si) => {
      const sw = `${t} stage ${si + 1}`;
      uniq(s.id, sw);
      both(s, "title", sw);
      if (!str(s.emoji)) bad(sw, "missing emoji");
      if (!Array.isArray(s.missions) || s.missions.length === 0) return bad(sw, "no missions");
      s.missions.forEach((m, mi) => {
        const mw = `${sw} (${s.id}) mission ${mi + 1} (${m.id})`;
        uniq(m.id, mw);
        both(m, "title", mw);
        both(m, "summary", mw);
        const [l, a, q] = m.blocks ?? [];
        if (!Array.isArray(m.blocks) || m.blocks.length !== 3 || l?.kind !== "lesson" || a?.kind !== "activity" || q?.kind !== "quiz") {
          return bad(mw, "blocks must be [lesson, activity, quiz]");
        }
        if (!Array.isArray(l.scenes) || l.scenes.length === 0) bad(mw, "lesson has no scenes");
        else l.scenes.forEach((sc, i) => (both(sc, "text", `${mw} scene ${i + 1}`), str(sc.emoji) || bad(mw, `scene ${i + 1} missing emoji`)));
        checkActivity(a, mw, bad, both);
        if (!Array.isArray(q.items)) return bad(mw, "quiz items missing");
        if (!q.dynamic && q.items.length === 0) bad(mw, "quiz has no items (and is not dynamic)");
        const qids = new Set();
        q.items.forEach((it, i) => {
          const qw = `${mw} quiz ${i + 1}`;
          if (!str(it.id) || qids.has(it.id)) bad(qw, "missing or duplicate quiz id");
          qids.add(it.id);
          both(it, "question", qw);
          both(it, "explain", qw);
          if (!Array.isArray(it.choices) || it.choices.length < 2) return bad(qw, "needs at least 2 choices");
          it.choices.forEach((ch, k) => (str(ch.th) && str(ch.en)) || bad(qw, `choice ${k + 1} missing th/en`));
          const seen = new Set(it.choices.map((ch) => ch.en.trim().toLowerCase()));
          if (seen.size !== it.choices.length) bad(qw, "two choices are the same");
          if (!Number.isInteger(it.answerIndex) || it.answerIndex < 0 || it.answerIndex >= it.choices.length) bad(qw, `answerIndex ${it.answerIndex} out of range`);
        });
      });
    });
  }
  return out;
}

function checkActivity(a, mw, bad, both) {
  if (!ACTIVITY_TYPES.includes(a.activityType)) return bad(mw, `unknown activityType "${a.activityType}"`);
  both(a, "instructions", mw);
  const d = a.data ?? {};
  const labels = (arr, what) =>
    arr.forEach((x, i) => {
      if (!str(x.id)) bad(mw, `${what} ${i + 1} missing id`);
      both(x, "label", `${mw} ${what} ${i + 1}`);
      if (!str(x.emoji)) bad(mw, `${what} ${i + 1} missing emoji`);
    });
  const uniqIds = (arr, what) => new Set(arr.map((x) => x.id)).size === arr.length || bad(mw, `duplicate ${what} ids`);
  switch (a.activityType) {
    case "sort": {
      if (!Array.isArray(d.categories) || d.categories.length !== 2) return bad(mw, "sort needs exactly 2 categories");
      if (!Array.isArray(d.items) || d.items.length < 2) return bad(mw, "sort needs at least 2 items");
      labels(d.categories, "category");
      labels(d.items, "item");
      uniqIds(d.items, "item");
      const cats = d.categories.map((x) => x.id);
      d.items.forEach((x) => cats.includes(x.categoryId) || bad(mw, `item "${x.id}" has unknown category "${x.categoryId}"`));
      cats.forEach((cid) => d.items.some((x) => x.categoryId === cid) || bad(mw, `category "${cid}" has no items`));
      break;
    }
    case "sequence":
      if (!Array.isArray(d.items) || d.items.length < 2) return bad(mw, "sequence needs at least 2 items");
      labels(d.items, "item");
      uniqIds(d.items, "item");
      break;
    case "match":
      if (!Array.isArray(d.pairs) || d.pairs.length < 2) return bad(mw, "match needs at least 2 pairs");
      uniqIds(d.pairs, "pair");
      d.pairs.forEach((p, i) => {
        both(p, "left", `${mw} pair ${i + 1}`);
        both(p, "right", `${mw} pair ${i + 1}`);
        if (!str(p.leftEmoji) || !str(p.rightEmoji)) bad(mw, `pair ${i + 1} missing emoji`);
      });
      break;
    case "tap_parts":
      both(d, "prompt", mw);
      if (!Array.isArray(d.options) || d.options.length < 2) return bad(mw, "tap_parts needs at least 2 options");
      labels(d.options, "option");
      uniqIds(d.options, "option");
      if (!d.options.some((o) => o.correct === true)) bad(mw, "tap_parts has no correct option");
      if (!d.options.some((o) => o.correct === false)) bad(mw, "tap_parts has no wrong option");
      break;
    case "code_challenge":
      if (!str(d.starterCode) || !str(d.functionName)) bad(mw, "code_challenge needs starterCode and functionName");
      if (!Array.isArray(d.testCases) || d.testCases.length === 0) bad(mw, "code_challenge has no testCases");
      if (!Array.isArray(d.hints_th) || !Array.isArray(d.hints_en)) bad(mw, "code_challenge hints missing");
      break;
  }
}

/** Dream Jobs job id -> journey career id, read from src/lib/careers.ts (data only). */
function jobLinks(root) {
  const src = readFileSync(new URL("src/lib/careers.ts", root), "utf8");
  const block = src.match(/JOB_TO_JOURNEY_CAREER[^{]*\{([\s\S]*?)\}/);
  if (!block) return null;
  return [...block[1].matchAll(/(\w+)\s*:\s*"([^"]+)"/g)].map((m) => [m[1], m[2]]);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const root = new URL("../", import.meta.url);
  const careers = JSON.parse(readFileSync(new URL("src/content/careers.json", root), "utf8"));
  const problems = [];
  for (const [id, c] of Object.entries(careers)) problems.push(...checkCareer(id, c));
  const links = jobLinks(root);
  if (!links) problems.push("src/lib/careers.ts: JOB_TO_JOURNEY_CAREER not found");
  else for (const [job, career] of links) if (!careers[career]) problems.push(`JOB_TO_JOURNEY_CAREER: ${job} -> "${career}" is not a career in careers.json`);
  if (problems.length) {
    console.error(problems.slice(0, 60).join("\n"));
    if (problems.length > 60) console.error(`...and ${problems.length - 60} more`);
    console.error(`✗ careers: ${problems.length} problem(s)`);
    process.exit(1);
  }
  for (const [id, c] of Object.entries(careers)) {
    const per = TIERS.map((t) => `${t} ${c.tiers[t].stages.length}/${c.tiers[t].stages.reduce((n, s) => n + s.missions.length, 0)}`);
    console.log(`✓ ${id}: ${per.join(", ")} (stages/missions)`);
  }
}
