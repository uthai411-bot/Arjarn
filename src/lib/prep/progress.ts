// Practice-exam results, kept in this browser per child profile (same pattern as the rest
// of the app: localStorage, suffixed in demo mode).
import { storageKey } from "@/lib/mode";
import type { Response } from "./subjects";

const KEY = "ajarn.prep.v1";
const MAX_ATTEMPTS = 5;

export interface Attempt {
  /** ISO time the attempt was submitted. */
  at: string;
  score: number;
  total: number;
  /** Weighted sets (level 4): marks earned and available. */
  earned?: number;
  possible?: number;
  seconds: number;
  timed: boolean;
  responses: Response[];
  /** topic id → [correct, asked], so lessons can show weak topics without reloading sets. */
  topics: Record<string, [number, number]>;
}

/** Correct / asked per topic over each set's latest attempt. */
export function topicTotals(attempts: Record<string, Attempt[]>, prefix: string): Record<string, [number, number]> {
  const out: Record<string, [number, number]> = {};
  for (const [id, list] of Object.entries(attempts)) {
    if (!id.startsWith(prefix) || !list[0]) continue;
    for (const [topic, [c, n]] of Object.entries(list[0].topics ?? {})) {
      const cur = out[topic] ?? [0, 0];
      out[topic] = [cur[0] + c, cur[1] + n];
    }
  }
  return out;
}

/** An exam in progress, so leaving the page doesn't lose answers. */
export interface Draft {
  startedAt: number;
  /** Seconds left when the draft was saved (null = untimed practice). */
  secondsLeft: number | null;
  responses: Response[];
  flags: boolean[];
}

interface ProfileRecord {
  attempts: Record<string, Attempt[]>;
  drafts: Record<string, Draft>;
}

type Store = Record<string, ProfileRecord>;

function profileKey(): string {
  try {
    return window.localStorage.getItem(storageKey("ajarn.activeProfileId")) ?? "guest";
  } catch {
    return "guest";
  }
}

function readStore(): Store {
  try {
    const raw = window.localStorage.getItem(storageKey(KEY));
    return raw ? (JSON.parse(raw) as Store) : {};
  } catch {
    return {};
  }
}

function writeStore(store: Store): void {
  try {
    window.localStorage.setItem(storageKey(KEY), JSON.stringify(store));
  } catch {
    // Storage can be full or unavailable; practice still works without saving.
  }
}

function readProfile(): ProfileRecord {
  const rec = readStore()[profileKey()];
  return { attempts: rec?.attempts ?? {}, drafts: rec?.drafts ?? {} };
}

function updateProfile(fn: (rec: ProfileRecord) => void): void {
  const store = readStore();
  const key = profileKey();
  const rec: ProfileRecord = { attempts: store[key]?.attempts ?? {}, drafts: store[key]?.drafts ?? {} };
  fn(rec);
  store[key] = rec;
  writeStore(store);
}

export function loadAttempts(): Record<string, Attempt[]> {
  return readProfile().attempts;
}

/** For the parent dashboard: one child's results. */
export function loadAttemptsFor(profileId: string): Record<string, Attempt[]> {
  return readStore()[profileId]?.attempts ?? {};
}

export function bestScore(attempts: Attempt[] | undefined): Attempt | null {
  if (!attempts?.length) return null;
  return attempts.reduce((best, a) => (a.score / a.total > best.score / best.total ? a : best));
}

export function saveAttempt(setId: string, attempt: Attempt): void {
  updateProfile((rec) => {
    const list = [attempt, ...(rec.attempts[setId] ?? [])].slice(0, MAX_ATTEMPTS);
    rec.attempts[setId] = list;
    delete rec.drafts[setId];
  });
}

export function loadDraft(setId: string): Draft | null {
  return readProfile().drafts[setId] ?? null;
}

export function saveDraft(setId: string, draft: Draft): void {
  updateProfile((rec) => {
    rec.drafts[setId] = draft;
  });
}

export function clearDraft(setId: string): void {
  updateProfile((rec) => {
    delete rec.drafts[setId];
  });
}
