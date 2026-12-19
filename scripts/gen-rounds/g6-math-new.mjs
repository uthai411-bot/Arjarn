// g6-math: NEW topics t19-t33 (gap closing: BRIEF3). Run: node scripts/gen-rounds/g6-math-new.mjs
// Modules are added in order; a prefix of topics (t19..tK) can be run while the rest are still being written.
import { existsSync } from "node:fs";
import { addUnit, applyRounds, addMap, rng } from "./lib.mjs";
import { gen, existingStems } from "./g6-math-new-lib.mjs";

const N = { 2: 25, 3: 25, 4: 25 };
const UNITS = [
  { title: "Number, algebra and graphs", intro: "Calculate with decimals and standard form, use inequalities and absolute value, then describe patterns with nth terms, graphs and rearranged formulae.", keys: ["t19", "t20", "t21", "t22", "t23", "t24"] },
  { title: "Rates, scale and solids", intro: "Work with unit rates, speed, density, inverse proportion and scale, then measure circles, prisms, cylinders and nets.", keys: ["t25", "t26", "t27", "t28"] },
  { title: "Angles, transformations and data", intro: "Find angles in parallel lines and polygons, rotate and enlarge shapes, use Pythagoras, and read and draw data displays, scatter graphs and Venn diagrams.", keys: ["t29", "t30", "t31", "t32", "t33"] },
];
const MAP = {
  units: { u7: { land: "volcano", icon: "📈" }, u8: { land: "sea", icon: "⭕" }, u9: { land: "space", icon: "🔄" } },
  topics: {
    t19: { icon: "🔢", label: "Decimal arithmetic", labelTh: "คำนวณทศนิยม", needs: ["t04"] },
    t20: { icon: "🔬", label: "Standard form", labelTh: "สัญกรณ์วิทยาศาสตร์", needs: ["t03"] },
    t21: { icon: "↔️", label: "Inequalities, |x|", labelTh: "อสมการและค่าสัมบูรณ์", needs: ["t09"] },
    t22: { icon: "🪜", label: "Sequences, nth term", labelTh: "ลำดับและพจน์ที่ n", needs: ["t08"] },
    t23: { icon: "📈", label: "Linear graphs", labelTh: "กราฟเส้นตรง", needs: ["t22", "t01"] },
    t24: { icon: "🔁", label: "Rearranging formulae", labelTh: "จัดรูปสูตร", needs: ["t09"] },
    t25: { icon: "🚗", label: "Rates and speed", labelTh: "อัตราและความเร็ว", needs: ["t07"] },
    t26: { icon: "🗺️", label: "Scale, inverse prop.", labelTh: "มาตราส่วนและแปรผกผัน", needs: ["t25"] },
    t27: { icon: "⭕", label: "Circles", labelTh: "วงกลม", needs: ["t10"] },
    t28: { icon: "🥫", label: "Volume, surface area", labelTh: "ปริมาตรและพื้นที่ผิว", needs: ["t27"] },
    t29: { icon: "🚂", label: "Parallel, polygon angles", labelTh: "มุมเส้นขนานและรูปหลายเหลี่ยม", needs: ["t11"] },
    t30: { icon: "🔄", label: "Rotation, enlargement", labelTh: "การหมุนและการขยาย", needs: ["t12"] },
    t31: { icon: "📏", label: "Pythagoras", labelTh: "พีทาโกรัส", needs: ["t03"] },
    t32: { icon: "📊", label: "Data displays, spread", labelTh: "แผนภาพข้อมูลและการกระจาย", needs: ["t13"] },
    t33: { icon: "🔵", label: "Scatter, Venn", labelTh: "แผนภาพการกระจายและเวนน์", needs: ["t32", "t14"] },
  },
};

const only = process.env.ONLY ? process.env.ONLY.split(",") : null;
const mods = {};
for (const u of UNITS) for (const k of u.keys) {
  if (only && !only.includes(k)) continue;
  const f = new URL(`./g6-math-new-${k}.mjs`, import.meta.url);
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
  const ids = addUnit("g6-math", { title: u.title, intro: u.intro, topics: keys.map((k) => mods[k].topic) });
  keys.forEach((k, i) => {
    const seed = Number(k.slice(1)) * 1000;
    banks[ids[i]] = { 2: gen(mods[k].r2, N[2], rng(seed + 2), used), 3: gen(mods[k].r3, N[3], rng(seed + 3), used), 4: gen(mods[k].r4, N[4], rng(seed + 4), used) };
    if (ids[i] !== k) console.log(`NOTE: module ${k} got id ${ids[i]}`);
    mapTopics[ids[i]] = { ...MAP.topics[k] };
  });
}
applyRounds("g6-math", banks);
const unitMap = {};
UNITS.forEach((u, i) => { if (u.keys.some((k) => mods[k])) unitMap[`u${7 + i}`] = MAP.units[`u${7 + i}`]; });
addMap("g6-math", { units: unitMap, topics: mapTopics });
for (const k of have) { const b = banks[k]; console.log(k, "R2/R3/R4:", b[2].length, b[3].length, b[4].length); }
