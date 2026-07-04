export type Language = "th" | "en";

export type AgeTier = "explorer" | "discoverer" | "builder" | "teen";

/**
 * Tier key as used in careers.json. Builder splits into two difficulty
 * bands (A ~10y, B ~12y) because their content differs, not just gets harder.
 * Teen extends the roadmap toward the real career (A ~13-15, B ~16-18) so
 * the journey map can show the whole path, not just ages 4-12. young_adult
 * (19-22) covers real university-level subject matter — the last playable
 * tier before whatever the real profession legally requires next (see
 * Career.futurePath).
 */
export type TierKey =
  | "explorer"
  | "discoverer"
  | "builder_a"
  | "builder_b"
  | "teen_a"
  | "teen_b"
  | "young_adult";

/** Tiers in roadmap order — used to build the full journey path. */
export const TIER_ORDER: TierKey[] = [
  "explorer",
  "discoverer",
  "builder_a",
  "builder_b",
  "teen_a",
  "teen_b",
  "young_adult",
];

/**
 * Careers are configuration, never code — a career id is just whatever
 * key exists in careers.json. Do not hardcode a union of known careers.
 */
export type CareerId = string;

export interface LessonScene {
  text_th: string;
  text_en: string;
  emoji: string;
}

export interface LessonBlock {
  kind: "lesson";
  scenes: LessonScene[];
}

export interface SortItem {
  id: string;
  label_th: string;
  label_en: string;
  emoji: string;
  categoryId: string;
}

export interface SortCategory {
  id: string;
  label_th: string;
  label_en: string;
  emoji: string;
}

export interface SortActivityData {
  categories: [SortCategory, SortCategory];
  items: SortItem[];
}

export interface SequenceItem {
  id: string;
  label_th: string;
  label_en: string;
  emoji: string;
}

export interface SequenceActivityData {
  /** Correct order is the array order; the UI shuffles for display. */
  items: SequenceItem[];
}

export interface MatchPair {
  id: string;
  left_th: string;
  left_en: string;
  leftEmoji: string;
  right_th: string;
  right_en: string;
  rightEmoji: string;
}

export interface MatchActivityData {
  pairs: MatchPair[];
}

export interface TapPartsOption {
  id: string;
  label_th: string;
  label_en: string;
  emoji: string;
  correct: boolean;
}

export interface TapPartsActivityData {
  prompt_th: string;
  prompt_en: string;
  options: TapPartsOption[];
}

export type ActivityData =
  | SortActivityData
  | SequenceActivityData
  | MatchActivityData
  | TapPartsActivityData;

export interface ActivityBlock {
  kind: "activity";
  activityType: "sort" | "sequence" | "match" | "tap_parts";
  instructions_th: string;
  instructions_en: string;
  data: ActivityData;
}

export interface QuizChoice {
  th: string;
  en: string;
  emoji?: string;
}

export interface QuizItem {
  id: string;
  question_th: string;
  question_en: string;
  choices: QuizChoice[];
  answerIndex: number;
  explain_th: string;
  explain_en: string;
}

export interface QuizBlock {
  kind: "quiz";
  items: QuizItem[];
  /** When true, items starts empty and is generated on demand by /api/quiz. */
  dynamic?: boolean;
}

export type MissionBlock = LessonBlock | ActivityBlock | QuizBlock;

export interface Mission {
  id: string;
  title_th: string;
  title_en: string;
  /** Short 1-2 sentence recap used only as context for dynamic quiz generation. */
  summary_th: string;
  summary_en: string;
  blocks: [LessonBlock, ActivityBlock, QuizBlock];
}

export interface Stage {
  id: string;
  title_th: string;
  title_en: string;
  emoji: string;
  missions: Mission[];
}

export interface TierContent {
  stages: Stage[];
}

export interface FutureMilestone {
  emoji: string;
  label_th: string;
  label_en: string;
  /** Optional short clarifier, e.g. noting a milestone requires formal accreditation/licensing this app cannot provide. */
  note_th?: string;
  note_en?: string;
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
  /** Locked preview of the path beyond the last playable tier (e.g. med school, residency). */
  futurePath: FutureMilestone[];
}

export type CareersContent = Record<string, Career>;

export interface MissionProgress {
  completed: boolean;
  stars: number;
  /** ISO date (YYYY-MM-DD) the mission was first completed, used for streaks. */
  completedAt: string;
}

/** progress[careerId][stageId][missionId] */
export type Progress = Record<string, Record<string, Record<string, MissionProgress>>>;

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
