// Build Lab — the house tests. Pure: the 3D storm (StormTest.tsx) only shows these numbers.
//
// Storm test: the wind and the rain grow for STORM_SECONDS. Every house stays standing (no child's
// house falls down); Strength keeps it still and safe, Cosy keeps it dry and warm inside.
// Open House: visitors tour the house and give hearts for Style and Cosy.

export const STORM_SECONDS = 18;
/** the storm's top wind and rain on the meters (1-10) */
export const STORM_MAX = 10;

export interface HouseStats {
  strength: number;
  cosy: number;
  style: number;
}

/** Wind (and rain) on the meter at time t: grows, peaks, then calms down at the end. */
export function windAt(t: number): number {
  const k = Math.max(0, Math.min(1, t / STORM_SECONDS));
  return Math.round(STORM_MAX * Math.sin(Math.min(1, k * 1.25) * Math.PI * 0.5) * (k > 0.85 ? 1 - (k - 0.85) * 4 : 1) * 10) / 10;
}

/** How much the house shakes at a wind level (0 = still): only wind stronger than the house shakes it. */
export function shakeAt(wind: number, strength: number): number {
  return Math.max(0, wind - strength) / STORM_MAX;
}

export interface StormResult {
  /** 0-100 */
  score: number;
  stars: number;
  /** how safe and how dry it stayed (0-100 each), for the result card */
  safe: number;
  dry: number;
}

export function stormResult(s: HouseStats): StormResult {
  const safe = Math.min(100, 30 + s.strength * 7);
  const dry = Math.min(100, 30 + s.cosy * 7);
  const score = Math.round(s.strength * 7 + s.cosy * 3);
  return { score, stars: score >= 70 ? 3 : score >= 45 ? 2 : 1, safe, dry };
}

/** Open House: hearts from the visitors (Style counts most) and how many come. */
export function openHouse(s: HouseStats): { hearts: number; visitors: number } {
  return { hearts: s.style * 2 + s.cosy, visitors: Math.min(6, 2 + Math.floor(s.style / 2)) };
}
