"use client";

// The parent's learning report: what a child did in Botopia School, the scores and how far they are.
// Everything comes from the saved School record (lib/school/report.ts), which the cloud sync keeps up to date.
import { useCallback, useEffect, useState } from "react";
import { subscribeSync } from "@/lib/account/sync";
import { tx } from "@/lib/i18n";
import { TEACHERS, aiInThai, courseTitle, coursesOf, findCourse, trackFor, tracksAt } from "@/lib/school/catalog";
import { allTopics, loadCourse, loadIndex, type SchoolIndex } from "@/lib/school/content";
import { stars } from "@/lib/school/game";
import { type CourseMap, loadMap } from "@/lib/school/map";
import { type SchoolRecord, loadSchool, startGrade } from "@/lib/school/progress";
import { type Activity, type CourseReport, activity, courseReports, daySeconds, isDone, pct } from "@/lib/school/report";
import type { CourseContent, Question } from "@/lib/school/types";
import { expectedOf } from "@/components/school/QuestionCard";
import { Rich } from "@/components/school/shared";
import { aiAllowed } from "@/lib/school/ai-switch";
import type { Language, Profile } from "@/types";

export const minutes = (secs: number, lang: Language) => {
  const m = Math.round(secs / 60);
  if (m < 60) return tx(lang, `${m} นาที`, `${m} min`);
  return tx(lang, `${Math.floor(m / 60)} ชม. ${m % 60} นาที`, `${Math.floor(m / 60)} h ${m % 60} min`);
};
export const dateText = (at: string, lang: Language) => new Date(at).toLocaleDateString(lang === "th" ? "th-TH" : "en-GB", { day: "numeric", month: "short" });
const timeText = (at: string, lang: Language) =>
  new Date(at).toLocaleString(lang === "th" ? "th-TH" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** The child's School record, read again whenever the cloud brings something new. */
export function useRecord(profileId: string) {
  const [rec, setRec] = useState<SchoolRecord | null>(null);
  const read = useCallback(() => setRec(loadSchool(profileId)), [profileId]);
  useEffect(() => {
    // localStorage only exists in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    read();
    return subscribeSync(read);
  }, [read]);
  return { rec, read };
}

/** Topic names of these courses in the parent's language, and the words for one finished try. */
export function useNames(ids: string[], language: Language) {
  const [index, setIndex] = useState<SchoolIndex | null>(null);
  const [maps, setMaps] = useState<Record<string, CourseMap | null>>({});
  useEffect(() => {
    void loadIndex().then(setIndex);
  }, []);
  const key = ids.join(",");
  useEffect(() => {
    for (const id of key ? key.split(",") : []) void loadMap(id).then((m) => setMaps((old) => (id in old ? old : { ...old, [id]: m })));
  }, [key]);
  const topicName = (course: string, id: string) => {
    const a = maps[course]?.topics[id];
    return (language === "th" ? a?.labelTh : undefined) ?? a?.label ?? tx(language, `บท ${Number(id.slice(1))}`, `Topic ${Number(id.slice(1))}`);
  };
  const what = (e: Activity) => {
    const level = /^(t\d+)-L(\d)$/.exec(e.k);
    if (level) return `${topicName(e.c, level[1])} · ${tx(language, `ฝึกเพิ่ม ชุด ${level[2]}`, `extra practice ${level[2]}`)}`;
    if (e.k.startsWith("pre:")) {
      const scope = e.k.slice(4);
      const of = scope === "all" ? tx(language, "ทั้งวิชา", "whole subject") : scope[0] === "u" ? tx(language, `หน่วย ${scope.slice(1)}`, `unit ${scope.slice(1)}`) : topicName(e.c, scope);
      return `${tx(language, "ข้อสอบก่อนเรียน", "Pre-test")} · ${of}`;
    }
    if (e.k === "check") return tx(language, "แบบทดสอบประจำชั้น", "Grade check");
    if (e.k.startsWith("mix:")) return tx(language, "ทบทวนรวม", "Mixed review");
    if (e.k.startsWith("out:")) return tx(language, `ผ่านข้อสอบก่อนเรียน ข้ามได้ ${e.k.slice(4).split(",").length} บท`, `Passed the pre-test, skipped ${e.k.slice(4).split(",").length} topics`);
    return topicName(e.c, e.k);
  };
  return { index, maps, topicName, what };
}

/** The Subjects tab: every score. The week at a glance is in ChildOverview. */
export default function LearningReportCard({ profile, language, first = null }: { profile: Profile; language: Language; /** the course to open at the start */ first?: string | null }) {
  const { id: profileId, name } = profile;
  const { rec } = useRecord(profileId);
  const [open, setOpen] = useState<string | null>(first);
  const [all, setAll] = useState(false);
  const acts = rec ? activity(rec) : [];
  const courses = rec ? courseReports(rec) : [];
  const { index, maps, what } = useNames(courses.map((c) => c.id), language);
  if (!rec) return null;
  // the same shelf the child sees, AI included, so a subject not opened yet is on the list too
  const grade = rec.viewing ?? startGrade(rec, profile.age);
  const track = tracksAt(grade).length ? trackFor(grade, rec, profile.language) : undefined;
  const aiThai = aiInThai(grade, track, profile.language);
  const waiting = coursesOf(grade, track).filter((c) => (c.family !== "ai" || (aiAllowed(profile) && c.id.endsWith("-ai-th") === aiThai)) && !courses.some((x) => x.id === c.id));
  const total = Object.values(rec.secs ?? {}).reduce((a, b) => a + b, 0);

  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm" aria-label={tx(language, `ผลการเรียนของ ${name}`, `${name}'s learning report`)}>
      <h3 className="text-lg font-extrabold text-navy">{tx(language, "คะแนนแต่ละวิชา", "Scores by subject")}</h3>
      {acts.length === 0 && total === 0 ? (
        <>
        <p className="mt-3 rounded-2xl bg-soft p-4 text-sm text-navy">
          {tx(
            language,
            `${name} ยังไม่ได้เริ่มเรียนใน Botopia School เมื่อเรียนจบบทแรก คะแนนและความคืบหน้าจะแสดงที่นี่`,
            `${name} has not started Botopia School yet. After the first topic, scores and progress appear here.`,
          )}
        </p>
        <Waiting list={waiting.map((c) => c.id)} language={language} />
        </>
      ) : (
        <>
          <p className="text-xs text-muted">{tx(language, "แตะวิชาเพื่อดูคะแนนทุกบทและข้อที่ตอบผิด", "Tap a subject for the score of every topic and the questions missed.")}</p>
          <ul className="mt-2 space-y-2">
            {courses.map((c) => (
              <CourseRow key={c.id} c={c} total={index?.courses[c.id]?.topics} open={open === c.id} onToggle={() => setOpen(open === c.id ? null : c.id)} rec={rec} map={maps[c.id]} language={language} />
            ))}
          </ul>

          <Waiting list={waiting.map((c) => c.id)} language={language} />

          <DayChart rec={rec} language={language} />
          {total > 0 && <p className="mt-2 text-sm text-navy">{tx(language, "เวลาเรียนรวมทั้งหมด", "Total study time")}: <b>{minutes(total, language)}</b></p>}

          {acts.length > 0 && (
            <>
              <h4 className="mt-5 font-extrabold text-navy">{tx(language, "กิจกรรมล่าสุด", "Latest activity")}</h4>
              <ul className="mt-1 divide-y divide-soft">
                {acts.slice(0, all ? 60 : 6).map((e) => (
                  <li key={e.c + e.k + e.at} className="flex items-center justify-between gap-3 py-2">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-navy">
                        <span aria-hidden>{emojiOf(e.c)}</span> {what(e)}
                      </p>
                      <p className="text-xs text-muted">
                        {titleOf(e.c, language)} · {timeText(e.at, language)}
                      </p>
                    </div>
                    <Score s={e.s} pre={e.k.startsWith("pre:")} note={e.exact ? undefined : tx(language, "ดีที่สุด", "best")} />
                  </li>
                ))}
              </ul>
              {acts.length > 6 && (
                <button type="button" onClick={() => setAll(!all)} className="min-h-11 text-sm font-bold text-purple underline underline-offset-4">
                  {all ? tx(language, "ย่อ", "Show less") : tx(language, `ดูเพิ่ม (${Math.min(acts.length, 60)})`, `Show more (${Math.min(acts.length, 60)})`)}
                </button>
              )}
            </>
          )}
        </>
      )}
      <p className="mt-3 text-xs text-muted">
        {tx(
          language,
          "คะแนนนับข้อที่ตอบถูกตั้งแต่ครั้งแรก ข้อมูลมาจากเครื่องของลูกเมื่อต่ออินเทอร์เน็ต",
          "Scores count questions answered right on the first try. The data arrives from the child's device when it is online.",
        )}
      </p>
    </section>
  );
}

/** Subjects of the child's grade with nothing done yet. */
function Waiting({ list, language }: { list: string[]; language: Language }) {
  if (!list.length) return null;
  return (
    <div className="mt-3">
      <p className="text-sm font-bold text-navy">{tx(language, "ยังไม่ได้เริ่ม", "Not started yet")}</p>
      <ul className="mt-1 flex flex-wrap gap-2">
        {list.map((id) => (
          <li key={id} className="rounded-full bg-soft px-3 py-1.5 text-sm text-navy">
            <span aria-hidden>{emojiOf(id)}</span> {titleOf(id, language)}
          </li>
        ))}
      </ul>
    </div>
  );
}

export const titleOf = (id: string, language: Language) => {
  const c = findCourse(id);
  return c ? courseTitle(c, language) : id;
};
export const emojiOf = (id: string) => {
  const c = findCourse(id);
  return c ? TEACHERS[c.family].emoji : "📘";
};

export function Tile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-soft px-3 py-2">
      <p className="text-xs text-muted">{label}</p>
      <p className="text-lg font-extrabold text-navy">{value}</p>
    </div>
  );
}

export function Score({ s, note, pre }: { s: [number, number]; note?: string; /** a pre-test: no praise and no worry sign */ pre?: boolean }) {
  const ok = s[1] > 0 && s[0] / s[1] >= 0.6;
  return (
    <p className="shrink-0 text-right text-sm font-extrabold text-navy">
      <span aria-hidden>{pre ? "📝" : ok ? "✅" : "💪"}</span> {s[0]}/{s[1]}
      <span className="block text-xs font-normal text-muted">
        {pct(s)}%{note ? ` · ${note}` : ""}
      </span>
    </p>
  );
}

/** Learning minutes for each of the last 14 days. Tap or point at a day for its number; the table is for screen readers. */
function DayChart({ rec, language }: { rec: SchoolRecord; language: Language }) {
  const days = daySeconds(rec, 14);
  const [at, setAt] = useState(13);
  const max = Math.max(...days.map((d) => d.secs));
  const label = (d: Date) => d.toLocaleDateString(language === "th" ? "th-TH" : "en-GB", { weekday: "short", day: "numeric", month: "short" });
  if (max === 0)
    return (
      <p className="mt-3 rounded-2xl bg-soft px-3 py-2 text-xs text-muted">
        {tx(language, "กราฟเวลาเรียนรายวันจะเริ่มแสดงหลังลูกเรียนครั้งต่อไป", "The chart of minutes per day starts with the next lesson.")}
      </p>
    );
  return (
    <figure className="mt-4">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
        <span className="font-extrabold text-navy">{tx(language, "เวลาเรียนรายวัน (14 วัน)", "Learning time per day (14 days)")}</span>
        <span className="text-navy" aria-live="polite">
          {label(days[at].date)}: <b>{minutes(days[at].secs, language)}</b>
        </span>
      </figcaption>
      <div className="mt-2 flex h-28 items-end gap-0.5 border-b border-[#c9d0e0]" aria-hidden>
        {days.map((d, i) => (
          <button key={d.day} type="button" tabIndex={-1} onClick={() => setAt(i)} onPointerEnter={() => setAt(i)} className="flex h-full flex-1 items-end justify-center">
            <span className={`w-full max-w-5 rounded-t bg-purple ${i === at ? "" : "opacity-60"}`} style={{ height: d.secs ? `${Math.max(4, (d.secs / max) * 100)}%` : 0 }} />
          </button>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-muted" aria-hidden>
        <span>{label(days[0].date)}</span>
        <span>{tx(language, "วันนี้", "Today")}</span>
      </div>
      <table className="sr-only">
        <tbody>
          {days.map((d) => (
            <tr key={d.day}>
              <th scope="row">{label(d.date)}</th>
              <td>{minutes(d.secs, language)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

export function CourseRow({
  c,
  total,
  open,
  onToggle,
  rec,
  map,
  language,
  action,
}: {
  c: CourseReport;
  total: number | undefined;
  open: boolean;
  onToggle: () => void;
  rec: SchoolRecord;
  map: CourseMap | null | undefined;
  language: Language;
  /** Shown above the topics when open (the child's "go on" button). */
  action?: React.ReactNode;
}) {
  const share = total ? Math.min(100, Math.round((c.done / total) * 100)) : 0;
  return (
    <li className="rounded-2xl bg-soft">
      <button type="button" aria-expanded={open} onClick={onToggle} className="w-full p-3 text-left">
        <span className="flex items-center justify-between gap-2">
          <span className="font-extrabold text-navy">
            <span aria-hidden>{emojiOf(c.id)}</span> {titleOf(c.id, language)}
          </span>
          <span aria-hidden className="text-muted">
            {open ? "▲" : "▼"}
          </span>
        </span>
        <span className="mt-2 block h-2.5 overflow-hidden rounded-full bg-white">
          <span className="block h-full rounded-full bg-purple" style={{ width: `${share}%` }} />
        </span>
        <span className="mt-1.5 block text-sm text-navy">
          {tx(language, `ผ่าน ${c.done}${total ? `/${total}` : ""} บท`, `${c.done}${total ? `/${total}` : ""} topics done`)}
          {c.average !== null && (
            <>
              {" · "}
              <b>{tx(language, `คะแนนเฉลี่ย ${c.average}%`, `average ${c.average}%`)}</b>
            </>
          )}
        </span>
        <span className="block text-xs text-muted">
          {[
            c.secs ? `⏱️ ${minutes(c.secs, language)}` : "",
            c.last ? tx(language, `ล่าสุด ${dateText(c.last, language)}`, `last ${dateText(c.last, language)}`) : "",
            c.check ? tx(language, `ทดสอบประจำชั้น ${c.check.best[0]}/${c.check.best[1]}${c.check.passed ? " ผ่าน" : ""}`, `grade check ${c.check.best[0]}/${c.check.best[1]}${c.check.passed ? " passed" : ""}`) : "",
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </button>
      {open && action && <div className="px-3 pb-2">{action}</div>}
      {open && <CourseDetail id={c.id} rec={rec} map={map} language={language} />}
    </li>
  );
}

/** Every topic of one course with its scores, and the questions missed on the latest try. */
function CourseDetail({ id, rec, map, language }: { id: string; rec: SchoolRecord; map: CourseMap | null | undefined; language: Language }) {
  const [content, setContent] = useState<CourseContent | null | undefined>(undefined);
  useEffect(() => {
    let on = true;
    void loadCourse(id).then((c) => on && setContent(c));
    return () => {
      on = false;
    };
  }, [id]);
  if (content === undefined) return <p className="px-3 pb-3 text-sm text-muted">{tx(language, "กำลังโหลด…", "Loading…")}</p>;
  if (!content) return <p className="px-3 pb-3 text-sm text-muted">{tx(language, "โหลดบทเรียนไม่ได้ ลองใหม่เมื่อต่ออินเทอร์เน็ต", "Could not load the lessons. Try again when online.")}</p>;
  const topics = allTopics(content);
  const results = rec.topics[id] ?? {};
  const seen = topics.filter((t) => results[t.id] || rec.levels?.[id]?.[t.id]);
  const left = topics.length - topics.filter((t) => isDone(results[t.id])).length;
  return (
    <div className="space-y-2 px-3 pb-3">
      {seen.length === 0 && <p className="text-sm text-muted">{tx(language, "เปิดบทเรียนแล้ว แต่ยังไม่ได้ทำแบบฝึกหัดจนจบ", "Lessons opened, but no practice finished yet.")}</p>}
      {seen.map((t) => {
        const r = results[t.id];
        const levels = Object.entries(rec.levels?.[id]?.[t.id] ?? {});
        const missed = [...(r?.missed ?? []), ...levels.flatMap(([, l]) => l.missed)];
        const pool: Question[] = [...t.practice, ...(t.levels ?? []).flatMap((l) => l.practice)];
        const wrong = [...new Set(missed)].map((q) => pool.find((x) => x.id === q)).filter((q): q is Question => !!q);
        const labelTh = language === "th" ? map?.topics[t.id]?.labelTh : undefined;
        return (
          <div key={t.id} className="rounded-2xl bg-white p-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-bold text-navy">
                  {topics.indexOf(t) + 1}. {labelTh ?? <Rich text={t.title} lang={content.lang} />}
                </p>
                <p className="text-xs text-muted">
                  {r?.via === "testout"
                    ? tx(language, "ผ่านข้อสอบก่อนเรียน", "Passed the pre-test")
                    : r?.via === "placement"
                      ? tx(language, "ข้ามตามผลวัดระดับ", "Skipped by the placement test")
                      : r
                        ? `${"⭐".repeat(stars(r)) || tx(language, "ควรฝึกอีกครั้ง", "Practise again")} · ${dateText(r.at, language)}`
                        : ""}
                </p>
                {levels.length > 0 && (
                  <p className="text-xs text-muted">
                    {tx(language, "ฝึกเพิ่ม", "Extra practice")}: {levels.map(([n, l]) => `${tx(language, "ชุด", "set")} ${n} ${l.best[0]}/${l.best[1]}`).join(" · ")}
                  </p>
                )}
              </div>
              {r && r.via !== "placement" && <Score s={r.best} />}
            </div>
            {wrong.length > 0 && (
              <details className="mt-1">
                <summary className="min-h-9 cursor-pointer py-1.5 text-sm font-bold text-purple">{tx(language, `ดูข้อที่ผิดครั้งล่าสุด (${wrong.length})`, `Questions missed last time (${wrong.length})`)}</summary>
                <ol className="mt-1 space-y-2">
                  {wrong.map((q) => (
                    <li key={q.id} className="rounded-xl bg-soft px-3 py-2 text-sm text-navy">
                      <Rich text={q.stem} lang={content.lang} />
                      {(q.figure || q.table) && <span className="text-xs text-muted"> {tx(language, "(มีรูปหรือตารางในบทเรียน)", "(has a picture or table in the lesson)")}</span>}
                      <span className="mt-1 block font-bold">
                        {tx(language, "คำตอบที่ถูก", "Right answer")}: <Rich text={expectedOf(q)} lang={content.lang} />
                      </span>
                    </li>
                  ))}
                </ol>
              </details>
            )}
          </div>
        );
      })}
      {left > 0 && <p className="text-xs text-muted">{tx(language, `เหลืออีก ${left} บท`, `${left} topics to go`)}</p>}
    </div>
  );
}
