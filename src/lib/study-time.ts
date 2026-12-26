// The study clock's rules, without the browser (tested by scripts/verify-study-time.mjs). Used by session-break.ts.

export const IDLE_MS = 10 * 60_000;

export interface StudyState {
  /** time of the last tick */
  last: number;
  /** study time since the last break */
  ms: number;
  /** study time at which the child closed the note */
  closed?: number;
}

/** The saved state, or a fresh one when there is none, it is the old format, or the child has been away. */
export function currentStudy(raw: string | null, now: number): StudyState {
  try {
    const v = JSON.parse(raw ?? "null") as StudyState | null;
    if (v && typeof v === "object" && Number.isFinite(v.last) && Number.isFinite(v.ms) && now >= v.last && now - v.last < IDLE_MS) return v;
  } catch {
    /* unreadable: start again */
  }
  return { last: now, ms: 0 };
}

/** One tick of study. A gap longer than a minute (a sleeping tablet, a hidden tab) adds at most one minute. */
export function tickStudy(s: StudyState, now: number): StudyState {
  return { ...s, last: now, ms: s.ms + Math.min(60_000, Math.max(0, now - s.last)) };
}

/** Due at the limit, and after "close" again only when the child has studied that long once more. */
export const breakDue = (s: StudyState, limitMin: number) => s.ms - (s.closed ?? 0) >= limitMin * 60_000;
