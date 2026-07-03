export type Language = "th" | "en";

export type AgeTier = "explorer" | "discoverer" | "builder";

/**
 * Tier key as used in careers.json. Builder splits into two difficulty
 * bands (A ~10y, B ~12y) because their content differs, not just gets harder.
 */
export type TierKey = "explorer" | "discoverer" | "builder_a" | "builder_b";

export type CareerId = "doctor" | "it_engineer";

export type MissionType = "lesson" | "activity" | "quiz";

export interface MissionStub {
  id: string;
  title_th: string;
  title_en: string;
  type: MissionType;
}

export interface Stage {
  id: string;
  title_th: string;
  title_en: string;
  emoji: string;
  missions: MissionStub[];
}

export interface TierContent {
  stages: Stage[];
}

export interface Career {
  id: CareerId;
  name_th: string;
  name_en: string;
  tagline_th: string;
  tagline_en: string;
  emoji: string;
  color: string;
  tiers: Record<TierKey, TierContent>;
}

export type CareersContent = Record<string, Career>;

export interface StageProgress {
  completed: boolean;
  stars: number;
}

/** progress[careerId][stageId] */
export type Progress = Record<string, Record<string, StageProgress>>;

export interface Profile {
  id: string;
  name: string;
  avatarEmoji: string;
  age: number;
  career: CareerId;
  language: Language;
  progress: Progress;
  createdAt: string;
}
