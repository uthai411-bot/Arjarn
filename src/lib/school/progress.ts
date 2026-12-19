// Botopia School progress, kept in this browser per child profile (localStorage, suffixed in demo mode
// like the rest of the app).
import { storageKey } from "@/lib/mode";
import { COURSES, PASS, ageGrade, findCourse } from "./catalog";
import type { Family, Track } from "./types";
import { reportDone } from "@/lib/schedule/events";

const KEY = "ajarn.school.v1";

export interface TopicResult {
  /** Best practice score as [correct, total]. */
  best: [number, number];
  at: string;
  /** Question ids missed on the latest try — shared with the teacher as things to revisit. */
  missed: string[];
  /** Set when the child tested out of the topic's unit instead of playing it. */
  via?: "testout";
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
  /** Favourite themes the child picked (ids from game.THEMES), for story retelling. */
  themes?: string[];
  /** Extra practice levels: course → topic → "2" | "3" → best result. */
  levels?: Record<string, Record<string, Record<string, TopicResult>>>;
  /** Real time spent learning, in seconds: course → seconds (capped per step, only while the page is visible). */
  secs?: Record<string, number>;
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
    byCourse[topic] = { best: better ? [correct, total] : prev.best, at: new Date().toISOString(), missed };
  });
}

/** Test-out of a unit: passing marks every topic of the unit done with the test score. */
export function saveTestOut(course: string, topics: string[], correct: number, total: number) {
  return updateSchool((r) => {
    const byCourse = (r.topics[course] ??= {});
    for (const id of topics) {
      const prev = byCourse[id];
      if (prev && prev.best[0] / prev.best[1] >= correct / total) continue;
      byCourse[id] = { best: [correct, total], at: new Date().toISOString(), missed: [], via: "testout" };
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
    byLevel[String(level)] = { best: better ? [correct, total] : prev.best, at: new Date().toISOString(), missed };
  });
}

/** Adds real learning time (seconds) to a course. Callers cap one step's time so an open tab left alone adds nothing. */
export function addSeconds(course: string, secs: number) {
  if (!(secs > 0)) return;
  updateSchool((r) => {
    const s = (r.secs ??= {});
    s[course] = Math.round((s[course] ?? 0) + secs);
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
    r.checks[course] = { best: better ? [correct, total] : prev.best, passed, at: new Date().toISOString() };
  });
}

/** Grade the child starts at: the parent's choice, else the age grade. */
export const startGrade = (rec: SchoolRecord, age: number) => rec.grade ?? ageGrade(age);

/** Has the child passed a check test in this family at this grade (any system)? */
export function passedFamily(rec: SchoolRecord, family: Family, grade: number): boolean {
  return COURSES.some((c) => c.grade === grade && c.family === family && rec.checks[c.id]?.passed);
}

/** How many grades above the start grade a child may choose freely (a 6-year-old in G1 can open up to G4). */
export const STRETCH = 3;

/**
 * Grade access: every grade up to STRETCH grades above the start grade is open. Beyond that, a grade in
 * a subject opens once the child passes that subject's check one grade below (any system).
 */
export function isOpen(rec: SchoolRecord, age: number, grade: number, family: Family): boolean {
  return grade <= startGrade(rec, age) + STRETCH || passedFamily(rec, family, grade - 1);
}

export function courseOpen(rec: SchoolRecord, age: number, courseId: string): boolean {
  const c = findCourse(courseId);
  return !!c && isOpen(rec, age, c.grade, c.family);
}

/** Topics done (practice tried with at least 60% right) in a course. */
export function topicsDone(rec: SchoolRecord, course: string): number {
  return Object.values(rec.topics[course] ?? {}).filter((t) => t.best[0] / t.best[1] >= 0.6).length;
}
