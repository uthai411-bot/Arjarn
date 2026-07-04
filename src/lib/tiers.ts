import { AgeTier, TierKey } from "@/types";

export function deriveAgeTier(age: number): AgeTier {
  if (age <= 6) return "explorer";
  if (age <= 9) return "discoverer";
  if (age <= 12) return "builder";
  return "teen";
}

export function deriveTierKey(age: number): TierKey {
  if (age <= 6) return "explorer";
  if (age <= 9) return "discoverer";
  if (age <= 11) return "builder_a";
  if (age <= 12) return "builder_b";
  return age <= 15 ? "teen_a" : "teen_b";
}

export const TIER_LABEL: Record<TierKey, { th: string; en: string }> = {
  explorer: { th: "นักสำรวจ", en: "Explorer" },
  discoverer: { th: "นักค้นพบ", en: "Discoverer" },
  builder_a: { th: "นักสร้างสรรค์", en: "Builder" },
  builder_b: { th: "นักสร้างสรรค์", en: "Builder" },
  teen_a: { th: "วัยรุ่นสายอาชีพ", en: "Teen" },
  teen_b: { th: "ว่าที่มืออาชีพ", en: "Teen" },
};
