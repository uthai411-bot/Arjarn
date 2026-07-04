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
  if (age <= 15) return "teen_a";
  if (age <= 18) return "teen_b";
  return "young_adult";
}

export const TIER_LABEL: Record<TierKey, { th: string; en: string }> = {
  explorer: { th: "นักสำรวจ", en: "Explorer" },
  discoverer: { th: "นักค้นพบ", en: "Discoverer" },
  builder_a: { th: "นักสร้างสรรค์", en: "Builder" },
  builder_b: { th: "นักสร้างสรรค์", en: "Builder" },
  teen_a: { th: "วัยรุ่นสายอาชีพ", en: "Teen" },
  teen_b: { th: "ว่าที่มืออาชีพ", en: "Teen" },
  young_adult: { th: "ว่าที่มืออาชีพระดับมหาวิทยาลัย", en: "Young Adult" },
};

/** Bilingual, kid-facing age range shown under each tier's journey-map header. */
export const TIER_AGE_RANGE_LABEL: Record<TierKey, { th: string; en: string }> = {
  explorer: { th: "อายุ 4-6 ปี", en: "Ages 4-6" },
  discoverer: { th: "อายุ 7-9 ปี", en: "Ages 7-9" },
  builder_a: { th: "อายุ 10-11 ปี", en: "Ages 10-11" },
  builder_b: { th: "อายุ 12 ปี", en: "Age 12" },
  teen_a: { th: "อายุ 13-15 ปี", en: "Ages 13-15" },
  teen_b: { th: "อายุ 16-18 ปี", en: "Ages 16-18" },
  young_adult: { th: "อายุ 19-22 ปี", en: "Ages 19-22" },
};
