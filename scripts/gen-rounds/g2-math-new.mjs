// g2-math: NEW topics t15-t21 (gap closing: BRIEF3). Run: node scripts/gen-rounds/g2-math-new.mjs
import { existsSync } from "node:fs";
import { addUnit, applyRounds, addMap, rng } from "./lib.mjs";
import { gen, existingStems } from "./g2-math-new-lib.mjs";

const N = 30;
const UNITS = [
  { title: "Counting, arrays and times tables", intro: "Count in 5s, sort odd and even numbers, and build arrays. Then speed up your 3, 4 and 8 times tables.", keys: ["t15", "t16"] },
  { title: "Number lines, money and tenths", intro: "Jump along number lines, write baht with a decimal point, and cut numbers and lengths into tenths.", keys: ["t17", "t18", "t19", "t20"] },
  { title: "More data and graphs", intro: "Make line plots. Read scaled bar charts and pictograms to solve two-step questions.", keys: ["t21"] },
];
const MAP = {
  units: { u7: { land: "jungle", icon: "🔢" }, u8: { land: "beach", icon: "🏖️" }, u9: { land: "sky", icon: "📊" } },
  topics: {
    t15: { icon: "🥚", label: "Count in 5s and arrays", labelTh: "นับทีละ 5 และอาร์เรย์", needs: ["t02"] },
    t16: { icon: "🐙", label: "Fast times tables", labelTh: "สูตรคูณแบบเร็ว", needs: ["t06"] },
    t17: { icon: "🦘", label: "Number line jumps", labelTh: "กระโดดบนเส้นจำนวน", needs: ["t03"] },
    t18: { icon: "🪙", label: "Baht with a point", labelTh: "เงินบาทมีจุดทศนิยม", needs: ["t11"] },
    t19: { icon: "🧭", label: "Fractions on a line", labelTh: "เศษส่วนบนเส้นจำนวน", needs: ["t09"] },
    t20: { icon: "📏", label: "Tenths and millimetres", labelTh: "หนึ่งในสิบและมิลลิเมตร", needs: ["t08", "t10"] },
    t21: { icon: "📈", label: "Line plots and charts", labelTh: "แผนภาพจุดและแผนภูมิ", needs: ["t14"] },
  },
};

const mods = {};
for (const u of UNITS) for (const k of u.keys) {
  const f = new URL(`./g2-math-new-${k}.mjs`, import.meta.url);
  if (existsSync(f)) mods[k] = await import(f.href);
}
const used = existingStems();
const have = UNITS.flatMap((u) => u.keys).filter((k) => mods[k]);
for (const k of have) for (const q of [...mods[k].topic.practice, ...mods[k].topic.check]) used.add(String(q.stem).trim().toLowerCase());

const banks = {};
for (const u of UNITS) {
  const keys = u.keys.filter((k) => mods[k]);
  if (!keys.length) continue;
  const ids = addUnit("g2-math", { title: u.title, intro: u.intro, topics: keys.map((k) => mods[k].topic) });
  keys.forEach((k, i) => {
    const seed = Number(k.slice(1)) * 1000;
    banks[ids[i]] = { 2: gen(mods[k].r2, N, rng(seed + 2), used), 3: gen(mods[k].r3, N, rng(seed + 3), used), 4: gen(mods[k].r4, N, rng(seed + 4), used) };
    if (ids[i] !== k) console.log(`NOTE: module ${k} got id ${ids[i]}`);
  });
}
applyRounds("g2-math", banks);
addMap("g2-math", MAP);
