// g5-math: NEW topics t15-t24 (gap closing: BRIEF3). Run: node scripts/gen-rounds/g5-math-new.mjs
// ONLY=t15,t16 limits the run to some topic modules (units that have no module yet are skipped).
import { existsSync } from "node:fs";
import { addUnit, applyRounds, addMap, rng } from "./lib.mjs";
import { gen, existingStems } from "./g5-math-new-lib.mjs";

const N = { 2: 25, 3: 25, 4: 25 };
const UNITS = [
  { title: "Decimals and powers of ten", intro: "Use powers of 10 and exponents, then add, subtract, multiply and divide decimals with confidence.", keys: ["t15", "t16", "t17"] },
  { title: "Fractions, expressions and fluency", intro: "See a fraction as a division, divide with unit fractions, read expressions without calculating, and calculate quickly in your head.", keys: ["t18", "t19", "t20"] },
  { title: "Patterns, shapes and data", intro: "Graph number patterns as ordered pairs, unfold 3-D shapes into nets, find angles in polygons, and read line plots with fractions.", keys: ["t21", "t22", "t23", "t24"] },
];
const MAP = {
  units: { u6: { land: "river", icon: "🔟" }, u7: { land: "lab", icon: "🧮" }, u8: { land: "castle", icon: "📐" } },
  topics: {
    t15: { icon: "🔟", label: "Powers of ten", labelTh: "เลขยกกำลังสิบ", needs: ["t07"] },
    t16: { icon: "➕", label: "Add and take decimals", labelTh: "บวกลบทศนิยม", needs: ["t15"] },
    t17: { icon: "✖️", label: "Decimals × and ÷", labelTh: "คูณหารทศนิยม", needs: ["t16"] },
    t18: { icon: "🍕", label: "Fractions as division", labelTh: "เศษส่วนคือการหาร", needs: ["t06"] },
    t19: { icon: "🧁", label: "Dividing by unit fractions", labelTh: "หารด้วยเศษส่วนหนึ่งส่วน", needs: ["t18"] },
    t20: { icon: "⚡", label: "Expressions, fast maths", labelTh: "นิพจน์และคิดเร็ว", needs: ["t04"] },
    t21: { icon: "📈", label: "Patterns and graphs", labelTh: "แบบรูปและกราฟ", needs: ["t09", "t13"] },
    t22: { icon: "🎁", label: "Nets and 3-D shapes", labelTh: "รูปคลี่และทรงสามมิติ", needs: ["t10"] },
    t23: { icon: "🔺", label: "Polygon angles", labelTh: "มุมของรูปหลายเหลี่ยม", needs: ["t12"] },
    t24: { icon: "📊", label: "Line plots, data", labelTh: "แผนภาพจุดและข้อมูล", needs: ["t14"] },
  },
};

const only = process.env.ONLY ? process.env.ONLY.split(",") : null;
const mods = {};
for (const u of UNITS) for (const k of u.keys) {
  if (only && !only.includes(k)) continue;
  const f = new URL(`./g5-math-new-${k}.mjs`, import.meta.url);
  if (existsSync(f)) mods[k] = await import(f.href);
}
const used = existingStems();
const have = UNITS.flatMap((u) => u.keys).filter((k) => mods[k]);
for (const k of have) for (const q of [...mods[k].topic.practice, ...mods[k].topic.check]) {
  const key = String(q.stem).trim().toLowerCase();
  if (used.has(key)) console.log(`COLLISION ${k}: ${q.stem}`);
  used.add(key);
}

const banks = {};
const mapTopics = {};
for (const u of UNITS) {
  const keys = u.keys.filter((k) => mods[k]);
  if (!keys.length) continue;
  if (keys.length !== u.keys.length) console.log(`NOTE: unit "${u.title}" has only ${keys.join(",")} so far`);
  const ids = addUnit("g5-math", { title: u.title, intro: u.intro, topics: keys.map((k) => mods[k].topic) });
  keys.forEach((k, i) => {
    const seed = Number(k.slice(1)) * 1000;
    banks[ids[i]] = { 2: gen(mods[k].r2, N[2], rng(seed + 2), used), 3: gen(mods[k].r3, N[3], rng(seed + 3), used), 4: gen(mods[k].r4, N[4], rng(seed + 4), used) };
    if (ids[i] !== k) console.log(`NOTE: module ${k} got id ${ids[i]}`);
    mapTopics[ids[i]] = { ...MAP.topics[k] };
  });
}
applyRounds("g5-math", banks);
const unitMap = {};
for (const u of UNITS) if (u.keys.some((k) => mods[k])) unitMap[`u${6 + UNITS.indexOf(u)}`] = MAP.units[`u${6 + UNITS.indexOf(u)}`];
addMap("g5-math", { units: unitMap, topics: mapTopics });
