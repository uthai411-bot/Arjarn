// Optional "hooks" the parent can switch on per child (save.motivation.hooks): a days-in-a-row chain and one daily
// treasure chest. Everything here does nothing when hooks are off. No timers, no pressure: a missed day just
// starts the chain again at 1 (the best stays), and rewards are small and the same for everyone on a given date.
// Pure functions (only type imports from save.ts) so scripts/verify-motivation.mjs can run them in node.

import type { BotopiaSave, Reward } from "./save";

export const CHAIN_BONUS: Record<number, number> = { 3: 15, 7: 40 };
/** cheap stickers a chest can hold (ids from the shop in looks.ts) */
export const CHEST_STICKERS: Array<[id: string, name: string]> = [
  ["sticker-plaster", "Cute plaster"],
  ["sticker-freckles", "Freckles"],
  ["sticker-flower", "Flower sticker"],
  ["sticker-hearts", "Heart stickers"],
  ["sticker-moon", "Moon and star"],
];

const fmt = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const todayStr = () => fmt(new Date());
const yesterdayOf = (day: string) => {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() - 1);
  return fmt(d);
};
const hooksOn = (s: BotopiaSave) => s.motivation?.hooks === true;

/** A small stable number from a date string (same date, same number). */
function dateHash(day: string): number {
  let h = 2166136261;
  for (let i = 0; i < day.length; i++) h = Math.imul(h ^ day.charCodeAt(i), 16777619);
  return (h >>> 0) % 1000;
}

/** The chain the child sees (0 when hooks are off, or when it lapsed so the next play starts it again). */
export function chainDays(s: BotopiaSave, day = todayStr()): number {
  if (!hooksOn(s) || !s.chain) return 0;
  return s.chain.last === day || s.chain.last === yesterdayOf(day) ? s.chain.days : 0;
}

/**
 * Count today as a day with play. Returns true when the save changed. A missed day restarts quietly at 1 (best is
 * kept). Reaching day 3 or 7 adds bonus Bits (reported in `out`).
 */
export function touchChain(s: BotopiaSave, out: Reward[] = [], day = todayStr()): boolean {
  if (!hooksOn(s)) return false;
  const c = s.chain;
  if (c && c.last === day) return false;
  const days = c && c.last === yesterdayOf(day) ? c.days + 1 : 1;
  s.chain = { last: day, days, best: Math.max(c?.best ?? 0, days) };
  const bonus = CHAIN_BONUS[days];
  if (bonus) {
    s.bits += bonus;
    out.push({ kind: "bits", text: `+${bonus} Bits`, amount: bonus });
  }
  return true;
}

export function chestReady(s: BotopiaSave, day = todayStr()): boolean {
  return hooksOn(s) && s.chest !== day;
}

/** Open today's chest once: Bits (10 to 25) and, now and then, a cheap sticker the child does not own yet. */
export function openChest(s: BotopiaSave, out: Reward[] = [], day = todayStr()): boolean {
  if (!chestReady(s, day)) return false;
  s.chest = day;
  const h = dateHash(day);
  const bits = 10 + (h % 16);
  s.bits += bits;
  out.push({ kind: "bits", text: `+${bits} Bits`, amount: bits });
  if (h % 3 === 0) {
    for (let i = 0; i < CHEST_STICKERS.length; i++) {
      const [id, name] = CHEST_STICKERS[(h + i) % CHEST_STICKERS.length];
      if (!s.owned.includes(id)) {
        s.owned.push(id);
        out.push({ kind: "badge", text: `🎁 ${name}` });
        break;
      }
    }
  }
  return true;
}

/** Mini-game Bits: a bit bigger when hooks are on (else unchanged). */
export const miniBits = (s: BotopiaSave, bits: number): number => (hooksOn(s) ? Math.ceil(bits * 1.5) : bits);
