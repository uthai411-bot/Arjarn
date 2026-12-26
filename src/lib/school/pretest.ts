// Pre-tests: show what you already know before a subject, a unit or a single level. From 90% the lessons in it can be
// skipped. Always the child's choice, and a low score costs nothing. (Tested by scripts/verify-pretest.mjs.)
import type { CourseContent, Question, Topic } from "./types";

/** Share right needed to skip. */
export const SKIP_PASS = 0.9;
export const needToSkip = (total: number) => Math.ceil(SKIP_PASS * total - 1e-9);

/** Questions for one level or one unit. */
export const SHORT_TEST = 10;
/** A whole subject asks about every topic, and at least this many questions. */
const COURSE_MIN = 20;

/** "all" = the whole subject, "u2" = one unit, "t05" = one level. */
export type PreScope = "all" | `u${number}` | `t${string}`;
export const isScope = (s: string): s is PreScope => /^(all|u\d+|t\d+)$/.test(s);

export function scopeTopics(content: CourseContent, scope: string): Topic[] {
  if (scope === "all") return content.units.flatMap((u) => u.topics);
  if (scope[0] === "u") return content.units.find((u) => u.id === scope)?.topics ?? [];
  return content.units.flatMap((u) => u.topics).filter((t) => t.id === scope);
}

export const testSize = (scope: string, topics: number) => (scope === "all" ? Math.max(COURSE_MIN, topics) : SHORT_TEST);

export interface PreItem {
  q: Question;
  topic: Topic;
}

const shuffled = <T,>(a: T[], rnd: () => number): T[] => {
  const x = [...a];
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
};

/** One topic's questions with every difficulty taken in turn. Written answers are left out: the child marks those. */
function ladder(t: Topic, rnd: () => number): { q: Question; hard: number }[] {
  const groups = [t.practice, ...(t.levels ?? []).map((l) => l.practice), t.check].map((g) => shuffled(g.filter((q) => q.kind !== "write"), rnd));
  const out: { q: Question; hard: number }[] = [];
  for (let i = 0; groups.some((g) => g[i]); i++) groups.forEach((g, hard) => g[i] && out.push({ q: g[i], hard }));
  return out;
}

/** The questions of one pre-test: spread evenly over the topics, easier ones first. */
export function buildPretest(topics: Topic[], size: number, rnd: () => number = Math.random): PreItem[] {
  const lists = shuffled(topics, rnd).map((t) => ({ t, qs: ladder(t, rnd) }));
  const out: (PreItem & { hard: number })[] = [];
  for (let round = 0; out.length < size && lists.some((l) => l.qs[round]); round++)
    // different topics start at a different difficulty, so a one-question-per-topic test is not all easy ones
    lists.forEach(({ t, qs }, i) => {
      const x = topics.length > 1 ? qs[(round + (i % Math.min(3, qs.length))) % qs.length] : qs[round];
      if (x && out.length < size && !out.some((o) => o.topic === t && o.q === x.q)) out.push({ q: x.q, topic: t, hard: x.hard });
    });
  return out.sort((a, b) => a.hard - b.hard).map(({ q, topic }) => ({ q, topic }));
}
