import { AgeTier, TierKey } from "@/types";

export function deriveAgeTier(age: number): AgeTier {
  if (age <= 6) return "explorer";
  if (age <= 9) return "discoverer";
  return "builder";
}

export function deriveTierKey(age: number): TierKey {
  if (age <= 6) return "explorer";
  if (age <= 9) return "discoverer";
  return age <= 11 ? "builder_a" : "builder_b";
}

export const TIER_LABEL: Record<TierKey, { th: string; en: string }> = {
  explorer: { th: "นักสำรวจ", en: "Explorer" },
  discoverer: { th: "นักค้นพบ", en: "Discoverer" },
  builder_a: { th: "นักสร้างสรรค์", en: "Builder" },
  builder_b: { th: "นักสร้างสรรค์", en: "Builder" },
};
