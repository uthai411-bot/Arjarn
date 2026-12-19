// g3-math: NEW topics t15-t23 (gap closing: BRIEF3). Run: node scripts/gen-rounds/g3-math-new.mjs
import { existsSync } from "node:fs";
import { addUnit, applyRounds, addMap, rng } from "./lib.mjs";
import { gen, existingStems } from "./g3-math-new-lib.mjs";


// Plain fractions in text (3/4, 1 1/4) become stacked [[3/4]] / [[1 1/4]] in the fields the child reads.
const FRAC = /\[\[[^\]]*\]\]|(?<![\d/.])(?:\d+ )?\d+\/\d+(?![\d/])/g;
const rich = (t) => (typeof t === "string" ? t.replace(FRAC, (m) => (m.startsWith("[[") ? m : `[[${m}]]`)) : t);
const READ = new Set(["text", "title", "hint", "stem", "caption", "meaning", "term", "who_", "ask", "yes", "no"]);
function richify(x, key = "") {
  if (Array.isArray(x)) return x.map((v) => richify(v, key));
  if (x && typeof x === "object") {
    const o = {};
    for (const [k, v] of Object.entries(x)) {
      if (["svg", "figure", "figureAlt", "alt", "check", "value", "answer", "answers", "standard", "id", "kind", "unit", "who", "type"].includes(k)) o[k] = v;
      else o[k] = richify(v, k);
    }
    return o;
  }
  return typeof x === "string" ? rich(x) : x;
}

const N = { 2: 30, 3: 30, 4: 25 };
const UNITS = [
  { title: "Fast facts and multiplication problems", intro: "Make your times tables fast, solve problems where any number can be the unknown, and multiply by multiples of 10.", keys: ["t15", "t16", "t17"] },
  { title: "Area and money", intro: "Cover shapes with tiles to find area, split big shapes into easy ones, and handle baht and satang with a decimal point.", keys: ["t18", "t19", "t20"] },
  { title: "Fractions and data", intro: "Put fractions on a number line, compare them, go beyond one whole, and draw line plots with halves and quarters.", keys: ["t21", "t22", "t23"] },
];
const MAP = {
  units: { u7: { land: "castle", icon: "⚡" }, u8: { land: "farm", icon: "🟩" }, u9: { land: "sky", icon: "📏" } },
  topics: {
    t15: { icon: "🚪", label: "Fast times tables", labelTh: "สูตรคูณแบบเร็ว", needs: ["t05"] },
    t16: { icon: "🔍", label: "Find the unknown", labelTh: "หาจำนวนที่หายไป", needs: ["t07"] },
    t17: { icon: "🔟", label: "Multiples of 10", labelTh: "คูณพหุคูณของ 10", needs: ["t06"] },
    t18: { icon: "🧱", label: "Area by tiling", labelTh: "พื้นที่ด้วยการปูกระเบื้อง", needs: ["t11", "t15"] },
    t19: { icon: "✂️", label: "Split areas", labelTh: "แบ่งพื้นที่", needs: ["t18"] },
    t20: { icon: "🪙", label: "Baht with decimals", labelTh: "เงินบาทกับทศนิยม", needs: ["t09", "t10"] },
    t21: { icon: "🧭", label: "Fractions on a line", labelTh: "เศษส่วนบนเส้นจำนวน", needs: ["t08"] },
    t22: { icon: "⚖️", label: "Compare fractions", labelTh: "เปรียบเทียบเศษส่วน", needs: ["t21"] },
    t23: { icon: "📈", label: "Line plots", labelTh: "แผนภาพจุด", needs: ["t14", "t21"] },
  },
};

const only = process.env.ONLY ? process.env.ONLY.split(",") : null;
const mods = {};
for (const u of UNITS) for (const k of u.keys) {
  if (only && !only.includes(k)) continue;
  const f = new URL(`./g3-math-new-${k}.mjs`, import.meta.url);
  if (existsSync(f)) mods[k] = await import(f.href);
}
const used = existingStems("g3-math");
const have = UNITS.flatMap((u) => u.keys).filter((k) => mods[k]);
for (const k of have) for (const q of [...mods[k].topic.practice, ...mods[k].topic.check]) if (used.has(String(q.stem).trim().toLowerCase())) console.log(`COLLISION ${k}: ${q.stem}`);
for (const k of have) for (const q of [...mods[k].topic.practice, ...mods[k].topic.check]) used.add(String(q.stem).trim().toLowerCase());

const banks = {};
const idOf = {};
for (const u of UNITS) {
  const keys = u.keys.filter((k) => mods[k]);
  if (!keys.length) continue;
  const ids = addUnit("g3-math", { title: u.title, intro: u.intro, topics: keys.map((k) => richify(mods[k].topic)) });
  keys.forEach((k, i) => {
    idOf[k] = ids[i];
    const seed = Number(k.slice(1)) * 1000;
    banks[ids[i]] = richify({ 2: gen(mods[k].r2, N[2], rng(seed + 2), used), 3: gen(mods[k].r3, N[3], rng(seed + 3), used), 4: gen(mods[k].r4, N[4], rng(seed + 4), used) });
    if (ids[i] !== k) console.log(`NOTE: module ${k} got id ${ids[i]}`);
  });
}
applyRounds("g3-math", banks);
// map: only entries for topics that exist
const map = { units: {}, topics: {} };
for (const k of have) map.topics[idOf[k]] = MAP.topics[k];
if (!only) map.units = MAP.units;
else {
  const f = JSON.parse((await import("node:fs")).readFileSync("D:/AI/Code/ajarn-demo/public/school/g3-math.json", "utf8"));
  for (const u of f.units) if (MAP.units[u.id]) map.units[u.id] = MAP.units[u.id];
}
addMap("g3-math", map);
