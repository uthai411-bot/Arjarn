// Family Schedule: which School level the "Brain break!" button opens. A weak spot first (a level
// tried in the last two weeks with under 70% right (below the 70% a learn block needs), the same list the AI teacher is told to revisit),
// else the next unfinished level in the child's grade, in the subjects the parent picked: one that is open
// (its real prerequisites have a star, see game.levelOpen) and, with membership on, in the family's plan.
import { levelsOpenAll } from "@/lib/school/open-levels";
import { FAMILY_ORDER, aiInThai, trackFor, coursesOf, courseHref, findCourse, topicHref, SCHOOL_HREF } from "@/lib/school/catalog";
import { allTopics, loadCourse, loadIndex } from "@/lib/school/content";
import { loadSchool, startGrade } from "@/lib/school/progress";
import { aiAllowed } from "@/lib/school/ai-switch";
import { loadProfiles } from "@/lib/storage";
import { band, missingNeeds, stars } from "@/lib/school/game";
import { loadMap, needsOf } from "@/lib/school/map";
import { type Access, can } from "@/lib/account/membership";

export interface Suggestion {
  href: string;
  /** "Mathematics: Adding to 20" */
  title: string;
  weak: boolean;
}

export async function suggestLevel(profileId: string, age: number, subjects: string[], access?: Access | null): Promise<Suggestion> {
  const rec = loadSchool(profileId);
  const prof = loadProfiles().find((p) => p.id === profileId);
  const aiOn = aiAllowed(prof);
  const openAll = levelsOpenAll(prof);
  const allowed = (family: string) => (family !== "ai" || aiOn) && (!subjects.length || subjects.includes(family));
  const index = await loadIndex();

  // weak spots: recent levels with a low best score
  const since = new Date(Date.now() - 14 * 86_400_000).toISOString();
  const weak = Object.entries(rec.topics)
    .flatMap(([course, topics]) => Object.entries(topics).map(([topic, r]) => ({ course, topic, r })))
    .filter(({ course, r }) => r.at >= since && r.best[0] / r.best[1] < 0.7 && allowed(findCourse(course)?.family ?? ""))
    .sort((a, b) => (a.r.at < b.r.at ? 1 : -1))[0];
  if (weak) {
    const c = await loadCourse(weak.course);
    const t = c ? allTopics(c).find((x) => x.id === weak.topic) : undefined;
    if (t) return { href: topicHref(weak.course, weak.topic), title: `${findCourse(weak.course)?.title ?? ""}: ${t.title}`, weak: true };
  }

  // the next unfinished level: the subject with the fewest levels done goes first
  const grade = startGrade(rec, age);
  const lang = prof?.language === "en" ? "en" : "th";
  const track = trackFor(grade, rec, lang);
  const courses = coursesOf(grade, track)
    // one edition of the AI subject, as on the School shelf (aiInThai)
    .filter((c) => allowed(c.family) && index.courses[c.id] && (c.family !== "ai" || c.id.endsWith("-ai-th") === aiInThai(grade, track, lang)))
    .sort((a, b) => done(a.id) - done(b.id) || FAMILY_ORDER.indexOf(a.family) - FAMILY_ORDER.indexOf(b.family));
  function done(id: string) {
    return Object.values(rec.topics[id] ?? {}).filter((r) => stars(r) > 0).length;
  }
  for (const course of courses) {
    const [c, map] = await Promise.all([loadCourse(course.id), loadMap(course.id)]);
    if (!c) continue;
    const results = rec.topics[course.id] ?? {};
    const b = band(course.grade);
    const t = allTopics(c).find(
      (x, i) =>
        stars(results[x.id]) === 0 &&
        !missingNeeds(b, x.id, results, needsOf(map, c, x.id), openAll).length &&
        can(access, { kind: "school", course: course.id, level: i }),
    );
    if (t) return { href: topicHref(course.id, t.id), title: `${course.title}: ${t.title}`, weak: false };
  }
  return courses[0] ? { href: courseHref(courses[0].id), title: courses[0].title, weak: false } : { href: SCHOOL_HREF, title: "Botopia School", weak: false };
}
