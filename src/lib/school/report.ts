// What a parent sees about School: worked out from the saved record, nothing extra is stored here.
import { type LogEntry, type SchoolRecord, type TopicResult, addDays, ymd } from "./progress";

export interface Activity extends LogEntry {
  /** False for results saved before every try was logged: the date is the last try, the score the best one. */
  exact: boolean;
}

export const pct = (s: [number, number]) => (s[1] > 0 ? Math.round((s[0] / s[1]) * 100) : 0);
/** Same line as the app: a topic counts as done from 60%. */
export const isDone = (r: TopicResult | undefined) => !!r && r.best[0] / r.best[1] >= 0.6;

/** Every finished try we know of, newest first. */
export function activity(rec: SchoolRecord): Activity[] {
  const out: Activity[] = (rec.log ?? []).map((e) => ({ ...e, exact: true }));
  const logged = new Set(out.map((e) => `${e.c}|${e.at}`));
  const add = (e: LogEntry) => {
    if (!logged.has(`${e.c}|${e.at}`)) out.push({ ...e, exact: false });
  };
  for (const [c, topics] of Object.entries(rec.topics)) {
    const outs = new Map<string, { ids: string[]; s: [number, number] }>();
    for (const [id, r] of Object.entries(topics)) {
      if (r.via === "placement") continue;
      if (r.via === "testout") {
        const g = outs.get(r.at) ?? { ids: [], s: r.best };
        g.ids.push(id);
        outs.set(r.at, g);
      } else add({ at: r.at, c, k: id, s: r.best });
    }
    for (const [at, g] of outs) add({ at, c, k: `out:${g.ids.join(",")}`, s: g.s });
  }
  for (const [c, topics] of Object.entries(rec.levels ?? {}))
    for (const [id, levels] of Object.entries(topics)) for (const [n, r] of Object.entries(levels)) add({ at: r.at, c, k: `${id}-L${n}`, s: r.best });
  for (const [c, r] of Object.entries(rec.checks)) add({ at: r.at, c, k: "check", s: r.best });
  for (const [c, keys] of Object.entries(rec.mix ?? {})) for (const [k, r] of Object.entries(keys)) add({ at: r.at, c, k: `mix:${k}`, s: r.best });
  return out.sort((a, b) => b.at.localeCompare(a.at));
}

/** Share of right answers over a list of tries, in percent; null when there are none. */
export function average(list: { s: [number, number] }[]): number | null {
  const n = list.reduce((a, x) => a + x.s[1], 0);
  return n ? Math.round((list.reduce((a, x) => a + x.s[0], 0) / n) * 100) : null;
}

/** Learning seconds for each of the last `n` days, oldest first. */
export function daySeconds(rec: SchoolRecord, n: number, now = new Date()): { day: string; date: Date; secs: number }[] {
  return Array.from({ length: n }, (_, i) => {
    const date = addDays(now, i - n + 1);
    const day = ymd(date);
    return { day, date, secs: Object.values(rec.days?.[day] ?? {}).reduce((a, b) => a + b, 0) };
  });
}

/** The last 7 days, today included. */
export function weekSummary(rec: SchoolRecord, now = new Date()) {
  const days = daySeconds(rec, 7, now);
  const from = days[0].day;
  const list = activity(rec).filter((e) => ymd(new Date(e.at)) >= from);
  const active = new Set([...days.filter((d) => d.secs > 0).map((d) => d.day), ...list.map((e) => ymd(new Date(e.at)))]);
  // a pre-test is taken before the lesson: it is a day of study, but not practice and not part of the average
  const practice = list.filter((e) => !/^(pre|out):/.test(e.k));
  return { secs: days.reduce((a, d) => a + d.secs, 0), tries: practice.length, average: average(practice), activeDays: active.size };
}

export interface CourseReport {
  id: string;
  /** Topics done, by playing, by a test-out or by the placement test. */
  done: number;
  /** Topics the child practised. */
  tried: number;
  /** Share right over the best score of every topic practised; null when none. */
  average: number | null;
  /** Topics practised with less than 60% right. */
  weak: string[];
  secs: number;
  last: string | null;
  check: SchoolRecord["checks"][string] | undefined;
}

/** One line per course the child has opened, the latest first. */
export function courseReports(rec: SchoolRecord): CourseReport[] {
  const acts = activity(rec);
  const ids = new Set([...Object.keys(rec.topics), ...Object.keys(rec.checks), ...Object.keys(rec.secs ?? {}), ...Object.keys(rec.mix ?? {}), ...Object.keys(rec.levels ?? {})]);
  return [...ids]
    .map((id): CourseReport => {
      const all = Object.entries(rec.topics[id] ?? {});
      const played = all.filter(([, r]) => r.via !== "placement");
      return {
        id,
        done: all.filter(([, r]) => isDone(r)).length,
        tried: played.length,
        average: average(played.map(([, r]) => ({ s: r.best }))),
        weak: played.filter(([, r]) => !isDone(r)).map(([t]) => t),
        secs: rec.secs?.[id] ?? 0,
        last: acts.find((e) => e.c === id)?.at ?? null,
        check: rec.checks[id],
      };
    })
    .sort((a, b) => (b.last ?? "").localeCompare(a.last ?? "") || b.secs - a.secs);
}
