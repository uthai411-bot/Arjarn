export type Language = "th" | "en";

export type AgeTier = "explorer" | "discoverer" | "builder";

/**
 * Tier key as used in careers.json. Builder splits into two difficulty
 * bands (A ~10y, B ~12y) because their content differs, not just gets harder.
 */
export type TierKey = "explorer" | "discoverer" | "builder_a" | "builder_b";

/**
 * Careers are configuration, never code — a career id is just whatever
 * key exists in careers.json. Do not hardcode a union of known careers.
 */
export type CareerId = string;

export interface LessonBlock {
  kind: "lesson";
  body_th: string;
  body_en: string;
  emoji_visual: string;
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
}

export type MissionBlock = LessonBlock | ActivityBlock | QuizBlock;

export interface Mission {
  id: string;
  title_th: string;
  title_en: string;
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
