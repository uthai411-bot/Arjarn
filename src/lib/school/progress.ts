// Botopia School progress, kept in this browser per child profile (localStorage, suffixed in demo mode
// like the rest of the app).
import { storageKey } from "@/lib/mode";
import { COURSES, PASS, ageGrade, findCourse } from "./catalog";
import type { Family, Track } from "./types";
import { type PointLine, type Points, type SetKind, addPoints, pointsOf, pretestPoints, setPoints, sum } from "./points";
import { reportDone } from "@/lib/schedule/events";

const KEY = "ajarn.school.v1";

export interface TopicResult {
  /** Best practice score as [correct, total]. */
  best: [number, number];
  at: string;
  /** Question ids missed on the latest try — shared with the teacher as things to revisit. */
  missed: string[];
  /** Set when the child tested out of the topic's unit, or the English placement test put them past it (0 stars, counts as done). */
  via?: "testout" | "placement";
}

export interface CheckResult {
  best: [number, number];
  passed: boolean;
  at: string;
}

export interface SchoolRecord {
  topics: Record<string, Record<string, TopicResult>>;
  checks: Record<string, CheckResult>;
  /** Grade 10–12 system the child follows. */
  track?: Exclude<Track, "core">;
  /** Starting grade set by a parent; defaults to the age grade. */
  grade?: number;
  /** Last grade the child looked at, so /school reopens there. */
  viewing?: number;
  /** Extra practice levels: course → topic → "2" | "3" → best result. */
  levels?: Record<string, Record<string, Record<string, TopicResult>>>;
  /** Real time spent learning, in seconds: course → seconds (capped per step, only while the page is visible). */
  secs?: Record<string, number>;
  /** Spaced review: course → topic → Leitner box (0–5) and the date it is next due (YYYY-MM-DD, local). */
  rev?: Record<string, Record<string, { box: number; due: string }>>;
  /** Best result of the mixed rounds: course → "r5:u1" (Round 5, one unit) | "r6" (Round 6, whole course) | "today". */
  mix?: Record<string, Record<string, TopicResult>>;
  /** Pre-tests taken: course → "all" | "u2" | "t05" → the latest score. */
  pre?: Record<string, Record<string, { s: [number, number]; at: string }>>;
  /** Learning points (points.ts); missing until the first set after points were added. */
  pts?: Points;
  /** Every finished try, oldest first (the last LOG_MAX), for the parent's learning report. */
  log?: LogEntry[];
  /** Learning seconds per local day (YYYY-MM-DD) and course, the last DAYS_KEPT days. */
  days?: Record<string, Record<string, number>>;
  /** English ladder: the placement test result and where the learner starts. */
  placement?: { band: number; at: string; version: number; seen: string[]; start: { course: string; topic: string }; self?: string; thaiAll?: boolean };
}

/** One finished try. `k`: "t03" | "t03-L2" | "check" | "mix:r5:u1" | "out:t01,t02" (skipped by a pre-test) | "pre:t05" (a pre-test below the pass mark). */
export interface LogEntry {
  at: string;
  c: string;
  k: string;
  s: [number, number];
}
const LOG_MAX = 300;
const DAYS_KEPT = 60;
function log(r: SchoolRecord, at: string, c: string, k: string, correct: number, total: number) {
  r.log = [...(r.log ?? []), { at, c, k, s: [correct, total] as [number, number] }].slice(-LOG_MAX);
}

// ---- learning points: call before the new result is written, so "best before" and "done today" are still the old ones
let award: { at: number; lines: PointLine[] } = { at: 0, lines: [] };
/** The points of the set saved a moment ago, for its result page. */
export const lastAward = (): PointLine[] => (Date.now() - award.at < 10_000 ? award.lines : []);

const isToday = (at: string | undefined) => !!at && ymd(new Date(at)) === ymd(new Date());
function give(r: SchoolRecord, lines: PointLine[]) {
  award = { at: Date.now(), lines };
  r.pts = addPoints(pointsOf(r), ymd(new Date()), sum(lines));
}
const firstToday = (r: SchoolRecord) => !(pointsOf(r).days[ymd(new Date())] > 0);
function givePoints(r: SchoolRecord, kind: SetKind, course: string, k: string, score: [number, number], prev: [number, number] | null, passedNow = false) {
  const doneToday = (r.log ?? []).some((e) => e.c === course && e.k === k && isToday(e.at));
  give(r, setPoints({ kind, score, prev, doneToday, firstToday: firstToday(r), passedNow }));
}

type Store = Record<string, SchoolRecord>;

const empty = (): SchoolRecord => ({ topics: {}, checks: {} });

export function activeProfileId(): string {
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

export function loadSchool(profileId = activeProfileId()): SchoolRecord {
  return { ...empty(), ...readStore()[profileId] };
}

export function updateSchool(f: (r: SchoolRecord) => void, profileId = activeProfileId()): SchoolRecord {
  const store = readStore();
  const rec = { ...empty(), ...store[profileId] };
  f(rec);
  store[profileId] = rec;
  try {
    window.localStorage.setItem(storageKey(KEY), JSON.stringify(store));
  } catch {
    /* storage full or blocked: progress just isn't kept */
  }
  return rec;
}

/** Family Schedule: a finished level (at least 70% right, the owner's choice) counts in a learn block. */
function reportLevel(course: string, id: string, correct: number, total: number) {
  if (total > 0 && correct / total >= 0.7) reportDone({ kind: "school", id: `school:${course}/${id}`, family: findCourse(course)?.family });
}

export function saveTopic(course: string, topic: string, correct: number, total: number, missed: string[]) {
  reportLevel(course, topic, correct, total);
  return updateSchool((r) => {
    const byCourse = (r.topics[course] ??= {});
    const prev = byCourse[topic];
    const better = !prev || correct / total >= prev.best[0] / prev.best[1];
    givePoints(r, "lesson", course, topic, [correct, total], prev?.best ?? null);
    const at = new Date().toISOString();
    byCourse[topic] = { best: better ? [correct, total] : prev.best, at, missed };
    log(r, at, course, topic, correct, total);
  });
}

/** Test-out of a unit: passing marks every topic of the unit done with the test score. */
/** A finished pre-test. Passed: its topics count as done. Not passed: only the score is kept, nothing is lost. */
export function savePretest(course: string, scope: string, topics: string[], correct: number, total: number, passed: boolean) {
  updateSchool((r) => {
    const at = new Date().toISOString();
    const before = r.pre?.[course]?.[scope];
    give(r, pretestPoints({ scope, passed, passedBefore: topics.every((t) => r.topics[course]?.[t]), doneToday: isToday(before?.at), firstToday: firstToday(r) }));
    ((r.pre ??= {})[course] ??= {})[scope] = { s: [correct, total], at };
    if (!passed) log(r, at, course, `pre:${scope}`, correct, total);
  });
  if (passed) saveTestOut(course, topics, correct, total);
}

export function saveTestOut(course: string, topics: string[], correct: number, total: number) {
  return updateSchool((r) => {
    const byCourse = (r.topics[course] ??= {});
    const at = new Date().toISOString();
    log(r, at, course, `out:${topics.join(",")}`, correct, total);
    for (const id of topics) {
      const prev = byCourse[id];
      if (prev && prev.best[0] / prev.best[1] >= correct / total) continue;
      byCourse[id] = { best: [correct, total], at, missed: [], via: "testout" };
    }
  });
}

/**
 * English placement: saves the result and marks every level before the start level as done by placement.
 * Levels already played keep their own result (nothing is ever taken away). `skipped` = topic ids per course.
 */
export function savePlacement(result: NonNullable<SchoolRecord["placement"]>, skipped: Record<string, string[]>) {
  return updateSchool((r) => {
    const seen = new Set([...(r.placement?.seen ?? []), ...result.seen]);
    r.placement = { ...result, seen: [...seen] };
    for (const [course, topics] of Object.entries(skipped)) {
      const byCourse = (r.topics[course] ??= {});
      for (const id of topics) {
        if (byCourse[id]) continue;
        byCourse[id] = { best: [1, 1], at: new Date().toISOString(), missed: [], via: "placement" };
      }
    }
  });
}

export function saveLevel(course: string, topic: string, level: number, correct: number, total: number, missed: string[]) {
  reportLevel(course, `${topic}-L${level}`, correct, total);
  return updateSchool((r) => {
    const byTopic = ((r.levels ??= {})[course] ??= {});
    const byLevel = (byTopic[topic] ??= {});
    const prev = byLevel[String(level)];
    const better = !prev || correct / total >= prev.best[0] / prev.best[1];
    givePoints(r, "extra", course, `${topic}-L${level}`, [correct, total], prev?.best ?? null);
    const at = new Date().toISOString();
    byLevel[String(level)] = { best: better ? [correct, total] : prev.best, at, missed };
    log(r, at, course, `${topic}-L${level}`, correct, total);
  });
}

/** Adds real learning time (seconds) to a course. Callers cap one step's time so an open tab left alone adds nothing. */
export function addSeconds(course: string, secs: number) {
  if (!(secs > 0)) return;
  updateSchool((r) => {
    const s = (r.secs ??= {});
    s[course] = Math.round((s[course] ?? 0) + secs);
    const days = (r.days ??= {});
    const day = (days[ymd(new Date())] ??= {});
    day[course] = Math.round((day[course] ?? 0) + secs);
    const oldest = ymd(addDays(new Date(), -DAYS_KEPT));
    for (const d of Object.keys(days)) if (d < oldest) delete days[d];
  });
}

/** Hours of real learning time per course, and in total. */
export function hoursStudied(rec: SchoolRecord, course?: string): number {
  const s = rec.secs ?? {};
  const total = course ? (s[course] ?? 0) : Object.values(s).reduce((a, b) => a + b, 0);
  return total / 3600;
}

export function saveCheck(course: string, correct: number, total: number) {
  reportLevel(course, "check", correct, total);
  return updateSchool((r) => {
    const prev = r.checks[course];
    const passed = correct / total >= PASS || !!prev?.passed;
    const better = !prev || correct / total >= prev.best[0] / prev.best[1];
    const at = new Date().toISOString();
    givePoints(r, "check", course, "check", [correct, total], prev?.best ?? null, passed && !prev?.passed);
    r.checks[course] = { best: better ? [correct, total] : prev.best, passed, at };
    log(r, at, course, "check", correct, total);
  });
}

/** Grade the child starts at: the parent's choice, else the age grade. */
export const startGrade = (rec: SchoolRecord, age: number) => rec.grade ?? ageGrade(age);

/** Has the child passed a check test in this family at this grade (any system)? */
export function passedFamily(rec: SchoolRecord, family: Family, grade: number): boolean {
  return COURSES.some((c) => !c.ladder && c.grade === grade && c.family === family && rec.checks[c.id]?.passed);
}

/** How many grades above the start grade a child may choose freely (a 6-year-old in G1 can open up to G4). */
export const STRETCH = 3;

/**
 * Grade access: every grade of every subject is open (decision 2026-12-24: a child who is ahead should see
 * everything; what they learn decides how far they go). The start grade only picks where they land first and
 * what "Brain break" suggests. Levels inside a course still build on each other (see game.missingNeeds), and a
 * child can test out of a unit. The old rule (STRETCH grades above the start, then pass the check below) is gone.
 */
export function isOpen(rec: SchoolRecord, age: number, grade: number, family: Family): boolean {
  void rec;
  void age;
  void grade;
  void family;
  return true;
}

export function courseOpen(rec: SchoolRecord, age: number, courseId: string): boolean {
  const c = findCourse(courseId);
  return !!c && isOpen(rec, age, c.grade, c.family);
}

/** Topics done (practice tried with at least 60% right) in a course. */
export function topicsDone(rec: SchoolRecord, course: string): number {
  return Object.values(rec.topics[course] ?? {}).filter((t) => t.best[0] / t.best[1] >= 0.6).length;
}

// ---- Spaced review and mixed rounds (Round 5 = one unit, Round 6 = the whole course) ----

/** Days until a topic comes back for review, by Leitner box: right answers move it up, misses send it to tomorrow. */
export const REVIEW_DAYS = [1, 3, 7, 14, 30, 60];

export const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

/** A done topic's review state: stored, else box 0 due the day after it was last played. */
export function reviewState(rec: SchoolRecord, course: string, topic: string): { box: number; due: string } | null {
  const r = rec.topics[course]?.[topic];
  if (!r || r.best[0] / r.best[1] < 0.6) return null;
  return rec.rev?.[course]?.[topic] ?? { box: 0, due: ymd(addDays(new Date(r.at), REVIEW_DAYS[0])) };
}

/** Topics of a course that are due for review today (or earlier), most overdue first. */
export function dueTopics(rec: SchoolRecord, course: string, now = new Date()): string[] {
  const today = ymd(now);
  return Object.keys(rec.topics[course] ?? {})
    .map((id) => ({ id, s: reviewState(rec, course, id) }))
    .filter((x): x is { id: string; s: { box: number; due: string } } => !!x.s && x.s.due <= today)
    .sort((a, b) => a.s.due.localeCompare(b.s.due) || a.s.box - b.s.box)
    .map((x) => x.id);
}

/**
 * Saves a mixed-round or review session. `perTopic` maps each topic that was asked to [right, asked] (first try).
 * 70% or more moves the topic up a box; less sends it back to box 0 for tomorrow.
 */
export function saveMix(course: string, key: string, correct: number, total: number, perTopic: Record<string, [number, number]>) {
  reportLevel(course, `mix-${key}`, correct, total);
  return updateSchool((r) => {
    const now = new Date();
    const revs = ((r.rev ??= {})[course] ??= {});
    for (const [id, [c, n]] of Object.entries(perTopic)) {
      if (n === 0) continue;
      const cur = reviewState(r, course, id) ?? { box: 0, due: ymd(now) };
      const box = c / n >= 0.7 ? Math.min(REVIEW_DAYS.length - 1, cur.box + 1) : 0;
      revs[id] = { box, due: ymd(addDays(now, c / n >= 0.7 ? REVIEW_DAYS[box] : 1)) };
    }
    const m = ((r.mix ??= {})[course] ??= {});
    const prev = m[key];
    const better = !prev || correct / total >= prev.best[0] / prev.best[1];
    givePoints(r, "review", course, `mix:${key}`, [correct, total], prev?.best ?? null);
    m[key] = { best: better ? [correct, total] : prev.best, at: now.toISOString(), missed: [] };
    log(r, now.toISOString(), course, `mix:${key}`, correct, total);
  });
}
