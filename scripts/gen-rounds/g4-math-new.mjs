// g4-math: NEW topics t15-t25 (gap closing: BRIEF3). Run: node scripts/gen-rounds/g4-math-new.mjs
// ONLY=t15,t16 limits the run to some topic modules (units that have no module yet are skipped).
import { existsSync, readFileSync } from "node:fs";
import { addUnit, applyRounds, addMap, rng } from "./lib.mjs";
import { gen, existingStems } from "./g4-math-new-lib.mjs";

const N = { 2: 25, 3: 25, 4: 25 };
const UNITS = [
  { title: "Decimals in action", intro: "Read decimals as fractions, then add, subtract, multiply and divide them, including by 10, 100 and 1000.", keys: ["t15", "t16", "t17"] },
  { title: "Problems, patterns and rates", intro: "Compare amounts with 'times as many', calculate big numbers in your head, follow pattern rules, and scale things up and down.", keys: ["t18", "t19", "t20"] },
  { title: "Units and volume", intro: "Meet inches, pounds and pints, then measure how much space a solid takes up and how much a container holds.", keys: ["t21", "t22"] },
  { title: "Shapes and data", intro: "Build solids from drawings, sort polygons and lines, use rectangle rules to find missing sizes, and draw line plots with fractions.", keys: ["t23", "t24", "t25"] },
];
const MAP = {
  units: { u6: { land: "river", icon: "🔟" }, u7: { land: "city", icon: "🧩" }, u8: { land: "desert", icon: "⚖️" }, u9: { land: "sky", icon: "🧊" } },
  topics: {
    t15: { icon: "💯", label: "Decimals as fractions", labelTh: "ทศนิยมเป็นเศษส่วน", needs: ["t09"] },
    t16: { icon: "➕", label: "Add and take decimals", labelTh: "บวกลบทศนิยม", needs: ["t15"] },
    t17: { icon: "✖️", label: "Decimals × and ÷", labelTh: "คูณหารทศนิยม", needs: ["t16"] },
    t18: { icon: "🔁", label: "Times as many", labelTh: "กี่เท่าของ", needs: ["t05"] },
    t19: { icon: "🔢", label: "Patterns from a rule", labelTh: "แบบรูปจากกฎ", needs: ["t18"] },
    t20: { icon: "🔍", label: "Scaling and rates", labelTh: "การย่อขยายและอัตรา", needs: ["t18"] },
    t21: { icon: "📏", label: "Inches and pounds", labelTh: "นิ้วและปอนด์", needs: ["t09"] },
    t22: { icon: "🧊", label: "Volume and capacity", labelTh: "ปริมาตรและความจุ", needs: ["t11", "t21"] },
    t23: { icon: "🏗️", label: "Solids from drawings", labelTh: "รูปทรงจากภาพวาด", needs: ["t22"] },
    t24: { icon: "🔷", label: "Polygons and lines", labelTh: "รูปหลายเหลี่ยมและเส้น", needs: ["t12"] },
    t25: { icon: "📊", label: "Line plots", labelTh: "แผนภาพจุด", needs: ["t08", "t14"] },
  },
};

const only = process.env.ONLY ? process.env.ONLY.split(",") : null;
const mods = {};
for (const u of UNITS) for (const k of u.keys) {
  if (only && !only.includes(k)) continue;
  const f = new URL(`./g4-math-new-${k}.mjs`, import.meta.url);
  if (existsSync(f)) mods[k] = await import(f.href);
}
const used = existingStems("g4-math");
const have = UNITS.flatMap((u) => u.keys).filter((k) => mods[k]);
for (const k of have) for (const q of [...mods[k].topic.practice, ...mods[k].topic.check]) {
  const key = String(q.stem).trim().toLowerCase();
  if (used.has(key)) console.log(`COLLISION ${k}: ${q.stem}`);
  used.add(key);
}

const banks = {};
const idOf = {};
for (const u of UNITS) {
  const keys = u.keys.filter((k) => mods[k]);
  if (!keys.length) continue;
  if (keys.length !== u.keys.length) console.log(`NOTE: unit "${u.title}" has only ${keys.join(",")} so far`);
  const ids = addUnit("g4-math", { title: u.title, intro: u.intro, topics: keys.map((k) => mods[k].topic) });
  keys.forEach((k, i) => {
    idOf[k] = ids[i];
    const seed = Number(k.slice(1)) * 1000;
    banks[ids[i]] = { 2: gen(mods[k].r2, N[2], rng(seed + 2), used), 3: gen(mods[k].r3, N[3], rng(seed + 3), used), 4: gen(mods[k].r4, N[4], rng(seed + 4), used) };
    if (ids[i] !== k) console.log(`NOTE: module ${k} got id ${ids[i]}`);
  });
}
applyRounds("g4-math", banks);
const map = { units: {}, topics: {} };
for (const k of have) map.topics[idOf[k]] = { ...MAP.topics[k], needs: (MAP.topics[k].needs ?? []).map((n) => idOf[n] ?? n) };
const course = JSON.parse(readFileSync("D:/AI/Code/ajarn-demo/public/school/g4-math.json", "utf8"));
for (const u of course.units) if (MAP.units[u.id]) map.units[u.id] = MAP.units[u.id];
addMap("g4-math", map);
