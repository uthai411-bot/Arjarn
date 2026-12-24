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

export interface CodeTestCase {
  /** Arguments passed to the starter function, as a JS expression string, e.g. "(2, 3)". */
  input: string;
  /** Expected return value, as a JS expression string, e.g. "5". */
  expectedOutput: string;
}

export interface CodeChallengeActivityData {
  /** Pre-filled code the child edits/completes, e.g. a function stub. */
  starterCode: string;
  /** Name of the function testCases call, e.g. "addNumbers". */
  functionName: string;
  testCases: CodeTestCase[];
  hints_th: string[];
  hints_en: string[];
}

export type ActivityData =
  | SortActivityData
  | SequenceActivityData
  | MatchActivityData
  | TapPartsActivityData
  | CodeChallengeActivityData;

export interface ActivityBlock {
  kind: "activity";
  activityType: "sort" | "sequence" | "match" | "tap_parts" | "code_challenge";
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

// ─── Screen Time / Parental Control ────────────────────────────────────────

export type PrerequisiteType = "ajarn_mission" | "timed_activity";

export interface Prerequisite {
  id: string;
  type: PrerequisiteType;
  label: string;
  emoji: string;
  /** ajarn_mission: number of AJARN missions required today */
  requiredCount?: number;
  /** timed_activity: how many minutes the child must sit and do the activity */
  durationMinutes?: number;
  /** timed_activity: optional name of the external app/course */
  appName?: string;
  /** timed_activity: optional URL/deep-link to open that app */
  appUrl?: string;
}

export interface ScreenTimeSettings {
  enabled: boolean;
  /** Minutes of free time granted after all prerequisites are done */
  dailyFreeMinutes: number;
  prerequisites: Prerequisite[];
}

export interface DailyScreenTimeLog {
  date: string; // "YYYY-MM-DD"
  completedPrerequisiteIds: string[];
  earnedMinutes: number;
  usedMinutes: number;
}

// ─── Profile ───────────────────────────────────────────────────────────────

export interface Profile {
  id: string;
  name: string;
  avatarEmoji: string;
  age: number;
  career: CareerId;
  language: Language;
  progress: Progress;
  createdAt: string;
  /** Old screen-time rules: read once to start a Family Schedule (src/lib/schedule/core.ts fromScreenTime). */
  screenTime?: ScreenTimeSettings;
  /** Family Schedule rules (play ⇄ learn blocks), set in the parent area. */
  schedule?: import("@/lib/schedule/core").ScheduleRules;
  /** Family Schedule extras set by a parent: +15 min, homework done, pause. */
  scheduleControl?: import("@/lib/schedule/core").ScheduleControl;
  /** "Videos in lessons" (Botopia School): false when a parent switched it off; missing = on. Parent-only. */
  lessonVideos?: boolean;
  /** "AI subject" (Botopia School, Grades 3–12): false when a parent switched it off; missing = on. Parent-only. */
  aiSubject?: boolean;
  /** "Prompt Lab" (a real model answers a short prompt, AI subject): false when a parent switched it off; missing = on. Parent-only. */
  promptLab?: boolean;
  /** "Open every level" (Botopia School): true when a parent lets the child open any level inside a course without finishing the one before it; missing = off. Parent-only. */
  openLevels?: boolean;
  /** Sky Bus English switches (Thai help, microphone, voice speed), set by a parent; missing = the automatic defaults. Parent-only. */
  english?: import("@/lib/school/english").EnglishSwitch;
}
