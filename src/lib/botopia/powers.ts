// Botopia — Code Powers: the avatar gets stronger from the code the child writes.
// Pure data code (Node-importable for scripts/verify-botopia.mjs), so imports use ".ts".
//
// Each power is charged by the levels that train a group of skills (skills.ts): loops make the
// avatar jump higher, if/else gives a double jump, functions give a dash, and so on. A level counts
// once per power. Powers only ever grow (finished levels stay finished), and they are never sold.

import type { SkillId } from "./skills.ts";
import { SKILLS, type LevelRecs } from "./skills.ts";

export type PowerId = "speed" | "jump" | "double" | "glide" | "dash" | "glow";

export interface PowerDef {
  id: PowerId;
  name: string;
  nameTh: string;
  icon: string;
  color: string;
  /** what the power does, for a child */
  does: string;
  doesTh: string;
  /** the code that charges it, for a child */
  fuel: string;
  fuelTh: string;
  skills: SkillId[];
}

export const POWERS: PowerDef[] = [
  { id: "speed", name: "Turbo Run", nameTh: "วิ่งเทอร์โบ", icon: "👟", color: "#3d6fe0", does: "Run faster", doesTh: "วิ่งเร็วขึ้น", fuel: "Putting steps in order, variables and fast algorithms", fuelTh: "เรียงขั้นตอน ตัวแปร และอัลกอริทึมที่เร็ว", skills: ["sequence", "variables", "algorithms", "complexity", "reading"] },
  { id: "jump", name: "Spring Jump", nameTh: "กระโดดสปริง", icon: "🦘", color: "#f0a020", does: "Jump higher", doesTh: "กระโดดสูงขึ้น", fuel: "Loops (Repeat blocks, for and while)", fuelTh: "ลูป (บล็อกทำซ้ำ, for และ while)", skills: ["loops", "structures", "dsa", "maths"] },
  { id: "double", name: "Double Jump", nameTh: "กระโดดสองชั้น", icon: "✨", color: "#16a2b8", does: "Jump again in the air", doesTh: "กระโดดซ้ำกลางอากาศ", fuel: "If / else and logic", fuelTh: "ถ้า / ไม่งั้น และตรรกะ", skills: ["conditions", "logic", "reasoning", "graphs", "bits"] },
  { id: "glide", name: "Glider", nameTh: "ร่อน", icon: "🪂", color: "#e5383b", does: "Hold Jump in the air to float down", doesTh: "กดกระโดดค้างในอากาศเพื่อลอยลง", fuel: "Debugging: finding and fixing mistakes", fuelTh: "ดีบัก: หาและแก้ข้อผิดพลาด", skills: ["debugging", "softeng", "safety", "security"] },
  { id: "dash", name: "Dash", nameTh: "พุ่ง", icon: "⚡", color: "#d6457a", does: "Zoom forward with the Dash button (or Shift)", doesTh: "พุ่งไปข้างหน้าด้วยปุ่มพุ่ง (หรือ Shift)", fuel: "Functions, My Blocks and classes", fuelTh: "ฟังก์ชัน ท่าของฉัน และคลาส", skills: ["functions", "oop", "compilers", "systems", "computers"] },
  { id: "glow", name: "Code Aura", nameTh: "ออร่าโค้ด", icon: "🌟", color: "#7c4dff", does: "A glowing trail behind you", doesTh: "มีแสงเรืองๆ ตามหลังเธอ", fuel: "Short code (2-star solutions) and AI levels", fuelTh: "โค้ดสั้น (ได้ 2 ดาว) และด่านเอไอ", skills: ["efficiency", "ai", "ml", "aieng", "mleng", "data", "networks", "databases", "design", "society"] },
];

/** Levels of charge needed for power level 1, 2, 3 ... (fast at first, then one step every few weeks). */
export const POWER_STEPS = [2, 6, 14, 30, 60, 100, 160, 240];
export const POWER_MAX = POWER_STEPS.length;

// par: the level only charges this power through "Short code", so it needs the 2-star (par) solution
const levelsFor = new Map<PowerId, Array<{ n: number; par: boolean }>>();
for (const p of POWERS) {
  const par = new Map<number, boolean>();
  for (const id of p.skills) {
    const sk = SKILLS.find((s) => s.id === id);
    for (const l of sk?.levels ?? []) par.set(l.n, (par.get(l.n) ?? true) && id === "efficiency");
  }
  levelsFor.set(p.id, [...par].map(([n, needsPar]) => ({ n, par: needsPar })));
}

export interface PowerState {
  def: PowerDef;
  /** levels that charged it */
  charge: number;
  /** 0 (locked) to POWER_MAX */
  level: number;
  /** charge needed for the next level (null at max) */
  next: number | null;
}

export function powerStates(levels: LevelRecs): PowerState[] {
  return POWERS.map((def) => {
    const charge = (levelsFor.get(def.id) ?? []).filter(({ n, par }) => (par ? levels[n]?.parStar : levels[n]?.done)).length;
    const level = POWER_STEPS.filter((t) => charge >= t).length;
    return { def, charge, level, next: level < POWER_MAX ? POWER_STEPS[level] : null };
  });
}

/** What the 3D avatar can do. */
export interface AvatarPowers {
  /** running speed multiplier */
  speed: number;
  /** jump take-off speed (blocks per second) */
  jump: number;
  doubleJump: boolean;
  glide: boolean;
  /** dash speed, 0 = no dash */
  dash: number;
  /** trail colour, null = no trail */
  glow: string | null;
}

export const BASE_POWERS: AvatarPowers = { speed: 1, jump: 8.7, doubleJump: false, glide: false, dash: 0, glow: null };

const GLOW = ["#7cf7ff", "#7cffb0", "#ffe066", "#ffb347", "#ff9ff3", "#c3a6ff", "#ff6b6b", "#ffffff"];

export function avatarPowers(levels: LevelRecs): AvatarPowers {
  const lv = Object.fromEntries(powerStates(levels).map((s) => [s.def.id, s.level])) as Record<PowerId, number>;
  return {
    speed: 1 + 0.05 * lv.speed,
    jump: 8.7 + 0.15 * lv.jump,
    doubleJump: lv.double > 0,
    glide: lv.glide > 0,
    dash: lv.dash > 0 ? 11 + 0.5 * lv.dash : 0,
    glow: lv.glow > 0 ? GLOW[lv.glow - 1] : null,
  };
}

/** Powers that went up between two saves, for the "Power up!" moment after a level. */
export function powerGains(before: LevelRecs, after: LevelRecs): Array<{ def: PowerDef; level: number; unlocked: boolean }> {
  const a = powerStates(before);
  return powerStates(after)
    .map((s, i) => ({ def: s.def, level: s.level, unlocked: a[i].level === 0 && s.level > 0, up: s.level > a[i].level }))
    .filter((g) => g.up)
    .map(({ def, level, unlocked }) => ({ def, level, unlocked }));
}
