"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { TEACHERS, courseHref, courseTitle, findCourse, topicHref } from "@/lib/school/catalog";
import { tx } from "@/lib/i18n";
import { allTopics, loadCourse } from "@/lib/school/content";
import { PointsEarned } from "@/components/child/Points";
import { REVIEW_DAYS, addSeconds, courseOpen, dueTopics, reviewState, saveMix } from "@/lib/school/progress";
import type { SchoolRecord } from "@/lib/school/progress";
import type { CourseContent, Question, Topic } from "@/lib/school/types";
import { PracticeQuestion } from "./QuestionCard";
import { Bar, NoProfile, Page, Rich, useSchool } from "./shared";
import { TrickBook } from "./Tricks";

const shuffle = <T,>(a: T[]): T[] => {
  const x = [...a];
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
};

/** A topic's question pool: the ones the child missed last time first, then everything else in random order. */
function poolOf(t: Topic, missed: string[]): Question[] {
  const all = [...(t.levels?.flatMap((l) => l.practice) ?? []), ...t.practice, ...t.check];
  const m = shuffle(all.filter((q) => missed.includes(q.id)));
  return [...m, ...shuffle(all.filter((q) => !missed.includes(q.id)))];
}

interface Item {
  q: Question;
  topic: string;
}

/** Spread `total` questions over the topics, an equal share each (round-robin), no repeated stems. */
function build(topics: Topic[], rec: SchoolRecord, course: string, total: number): Item[] {
  const seen = new Set<string>();
  const lists = shuffle(topics).map((t) => ({ t, qs: poolOf(t, rec.topics[course]?.[t.id]?.missed ?? []) }));
  const out: Item[] = [];
  for (let guard = 0; out.length < total && guard < 100; guard++) {
    let any = false;
    for (const { t, qs } of lists) {
      if (out.length >= total) break;
      const q = qs.shift();
      if (!q) continue;
      any = true;
      const key = q.stem.trim().toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ q, topic: t.id });
    }
    if (!any) break;
  }
  // topics in a stable mixed order: keep the round-robin order so neighbouring questions rarely share a topic
  return out;
}

type Mode = { kind: "menu" } | { kind: "today" } | { kind: "r5"; unit: string } | { kind: "r6" };

function parseHash(h: string): Mode {
  if (h === "#today") return { kind: "today" };
  if (h === "#r6") return { kind: "r6" };
  const m = /^#r5-(u\d+)$/.exec(h);
  return m ? { kind: "r5", unit: m[1] } : { kind: "menu" };
}

/**
 * /school/<course>/review: spaced review of topics that are due, Round 5 (a mix of one unit) and Round 6 (a mix of
 * the whole course). Questions come from what the child has already learned (Rounds 2–4, practice and checks), so
 * nothing here is new content; it is the "come back later and try again" that makes learning stick.
 */
export default function ReviewView({ courseId }: { courseId: string }) {
  const course = findCourse(courseId)!;
  const t = TEACHERS[course.family];
  const { profile, rec, ready, reload, lang: ui } = useSchool();
  const th = ui === "th";
  const [content, setContent] = useState<CourseContent | null | undefined>(undefined);
  const [mode, setMode] = useState<Mode>({ kind: "menu" });
  useEffect(() => {
    loadCourse(courseId).then(setContent);
    const read = () => setMode(parseHash(window.location.hash));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [courseId]);

  // Real time on task, like the topic page: counted only while the page is visible, at most 5 minutes per step.
  const since = useRef<number | null>(null);
  const flush = () => {
    if (since.current !== null) addSeconds(courseId, Math.min(300, (Date.now() - since.current) / 1000));
    since.current = document.hidden ? null : Date.now();
  };
  useEffect(() => {
    since.current = document.hidden ? null : Date.now();
    document.addEventListener("visibilitychange", flush);
    return () => {
      document.removeEventListener("visibilitychange", flush);
      flush();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const back = courseHref(courseId);
  const backLabel = tx(ui, "กลับหน้าวิชา", "Back to the course");
  if (!ready) return null;
  if (!profile) return <NoProfile />;
  if (!courseOpen(rec, profile.age, courseId) || content === null)
    return (
      <Page back={back} backLabel={backLabel} title={courseTitle(course, ui)}>
        <p className="rounded-3xl bg-white p-6 text-center font-bold text-navy shadow-sm">{tx(ui, "ยังไม่เปิดนะ", "This isn't open yet.")}</p>
      </Page>
    );
  if (!content) return null;

  const topics = allTopics(content);
  const doneIds = topics.filter((x) => reviewState(rec, courseId, x.id)).map((x) => x.id);
  const due = dueTopics(rec, courseId);
  const title = `🔁 ${th ? "ทบทวน" : "Review"}`;

  if (mode.kind === "menu")
    return (
      <Page back={back} backLabel={backLabel} color={t.color} kicker={courseTitle(course, ui)} title={title}>
        <section className="rounded-3xl bg-white p-5 shadow-sm">
          <p className="text-lg font-extrabold text-navy">📅 {th ? "ทบทวนวันนี้" : "Today's review"}</p>
          <p className="mt-1 text-sm text-muted">
            {th
              ? `บทที่เรียนแล้วจะกลับมาให้ทบทวนหลัง ${REVIEW_DAYS.slice(0, 4).join(", ")} … วัน ทำถูกก็ห่างขึ้น ผิดก็กลับมาพรุ่งนี้`
              : `A topic you have learned comes back after ${REVIEW_DAYS.slice(0, 4).join(", ")} … days. Get it right and it waits longer; miss it and it returns tomorrow.`}
          </p>
          {due.length > 0 ? (
            <>
              <p className="mt-2 font-bold text-navy">{th ? `ถึงเวลาทบทวน ${due.length} บท` : `${due.length} topic${due.length > 1 ? "s" : ""} ready to review`}</p>
              <Link href="#today" className="mt-3 inline-flex min-h-12 items-center rounded-2xl px-5 font-extrabold text-white" style={{ background: t.color }}>
                {th ? "เริ่มทบทวน" : "Start reviewing"}
              </Link>
            </>
          ) : (
            <p className="mt-2 font-bold text-navy">{doneIds.length === 0 ? (th ? "เรียนบทแรกให้จบก่อน แล้วบทนั้นจะมาให้ทบทวนที่นี่" : "Finish a topic first and it will come back here.") : th ? "วันนี้ไม่มีบทค้างทบทวน เก่งมาก! 🎉" : "Nothing is due today. Well done! 🎉"}</p>
          )}
        </section>

        <section className="mt-4 rounded-3xl bg-white p-5 shadow-sm">
          <p className="text-lg font-extrabold text-navy">🧩 {th ? "รอบ 5 · ผสมทั้งหน่วย" : "Round 5 · Unit mix"}</p>
          <p className="mt-1 text-sm text-muted">{th ? "คำถามจากทุกบทที่เรียนแล้วในหน่วยเดียว สลับกันไปมา" : "Questions from every topic you have learned in one unit, all mixed up."}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {content.units.map((u) => {
              const n = u.topics.filter((x) => doneIds.includes(x.id)).length;
              const best = rec.mix?.[courseId]?.[`r5:${u.id}`]?.best;
              return n === 0 ? (
                <span key={u.id} className="min-h-11 rounded-full bg-[#eef0f6] px-4 py-2.5 text-sm font-bold text-muted">
                  <Rich text={u.title} lang={content.lang} />
                </span>
              ) : (
                <Link key={u.id} href={`#r5-${u.id}`} className="min-h-11 rounded-full bg-soft px-4 py-2.5 text-sm font-bold text-navy">
                  <Rich text={u.title} lang={content.lang} /> · {n}/{u.topics.length}
                  {best ? ` · ⭐ ${best[0]}/${best[1]}` : ""}
                </Link>
              );
            })}
          </div>
        </section>

        <section className="mt-4 rounded-3xl bg-white p-5 shadow-sm">
          <p className="text-lg font-extrabold text-navy">🌍 {th ? "รอบ 6 · ผสมทั้งวิชา" : "Round 6 · Course mix"}</p>
          <p className="mt-1 text-sm text-muted">{th ? "คำถามจากทุกบทที่เรียนแล้วทั้งปี ฝึกให้จำได้นาน" : "Questions from every topic you have learned this year, to help it stay in memory."}</p>
          {doneIds.length >= 2 ? (
            <Link href="#r6" className="mt-3 inline-flex min-h-12 items-center rounded-2xl px-5 font-extrabold text-white" style={{ background: t.color }}>
              {th ? "เริ่มรอบ 6" : "Start Round 6"}
              {rec.mix?.[courseId]?.r6 ? ` · ⭐ ${rec.mix[courseId].r6.best[0]}/${rec.mix[courseId].r6.best[1]}` : ""}
            </Link>
          ) : (
            <p className="mt-2 text-sm font-bold text-muted">{th ? "เรียนอย่างน้อย 2 บทก่อนนะ" : "Learn at least 2 topics first."}</p>
          )}
        </section>

        <TrickBook topics={topics} doneIds={doneIds} lang={content.lang} ui={ui} />
      </Page>
    );

  return <Session key={`${mode.kind}-${"unit" in mode ? mode.unit : ""}`} {...{ courseId, content, mode, rec, reload, ui, back, backLabel, colour: t.color, title, flush }} />;
}

function Session({ courseId, content, mode, rec, reload, ui, back, backLabel, colour, title, flush }: {
  courseId: string;
  content: CourseContent;
  mode: Exclude<Mode, { kind: "menu" }>;
  rec: SchoolRecord;
  reload: () => void;
  ui: "th" | "en";
  back: string;
  backLabel: string;
  colour: string;
  title: string;
  flush: () => void;
}) {
  const course = findCourse(courseId)!;
  const th = ui === "th";
  const little = course.grade <= 2;
  const items = useMemo(() => {
    const all = allTopics(content);
    const done = all.filter((x) => reviewState(rec, courseId, x.id));
    if (mode.kind === "today") {
      const ids = dueTopics(rec, courseId).slice(0, little ? 6 : 8);
      return build(all.filter((x) => ids.includes(x.id)), rec, courseId, Math.min(little ? 10 : 16, ids.length * 2));
    }
    if (mode.kind === "r5") {
      const u = content.units.find((x) => x.id === mode.unit);
      const ts = (u?.topics ?? []).filter((x) => done.some((d) => d.id === x.id));
      return build(ts, rec, courseId, Math.min(little ? 12 : 15, ts.length * 3));
    }
    return build(done, rec, courseId, Math.min(little ? 20 : 30, done.length * 3));
    // the session is fixed when it starts; progress saved at the end must not rebuild it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [i, setI] = useState(0);
  const [right, setRight] = useState<Record<string, [number, number]>>({});
  const [finished, setFinished] = useState(false);
  const lang = content.lang;
  const titleOf = (id: string) => allTopics(content).find((x) => x.id === id)?.title;
  const key = mode.kind === "today" ? "today" : mode.kind === "r6" ? "r6" : `r5:${mode.unit}`;
  const heading = mode.kind === "today" ? (th ? "📅 ทบทวนวันนี้" : "📅 Today's review") : mode.kind === "r6" ? (th ? "🌍 รอบ 6 · ผสมทั้งวิชา" : "🌍 Round 6 · Course mix") : th ? "🧩 รอบ 5 · ผสมทั้งหน่วย" : "🧩 Round 5 · Unit mix";

  if (items.length === 0)
    return (
      <Page back={back} backLabel={backLabel} color={colour} kicker={courseTitle(course, ui)} title={title}>
        <p className="rounded-3xl bg-white p-6 text-center font-bold text-navy shadow-sm">{th ? "ยังไม่มีบทให้ทบทวน เรียนบทต่างๆ ก่อนนะ" : "Nothing to review yet. Learn some topics first."}</p>
      </Page>
    );

  const onDone = (first: boolean) => {
    const topic = items[i].topic;
    const next = { ...right, [topic]: [(right[topic]?.[0] ?? 0) + (first ? 1 : 0), (right[topic]?.[1] ?? 0) + 1] as [number, number] };
    setRight(next);
    if (i + 1 < items.length) setI(i + 1);
    else {
      flush();
      const c = Object.values(next).reduce((a, b) => a + b[0], 0);
      saveMix(courseId, key, c, items.length, next);
      reload();
      setFinished(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (finished) {
    const score = Object.values(right).reduce((a, b) => a + b[0], 0);
    const weak = Object.entries(right).filter(([, [c, n]]) => c / n < 0.7).map(([id]) => id);
    return (
      <Page back={back} backLabel={backLabel} color={colour} kicker={courseTitle(course, ui)} title={heading}>
        <section className="rounded-3xl bg-white p-6 text-center shadow-sm">
          <p className="text-5xl">{score / items.length >= 0.8 ? "🏆" : "💪"}</p>
          <p className="mt-2 text-3xl font-extrabold text-navy">
            {score}/{items.length}
          </p>
          <p className="mt-1 font-bold text-muted">
            {weak.length === 0 ? (th ? "จำได้ดีมาก! ทุกบทจะกลับมาทบทวนห่างขึ้น" : "You remember it well! Every topic will wait longer before it comes back.") : th ? "บทที่ยังไม่แน่นจะกลับมาให้ลองใหม่พรุ่งนี้" : "Topics that are still shaky come back tomorrow."}
          </p>
        </section>
        <PointsEarned lang={ui} />
        {weak.length > 0 && (
          <section className="mt-4 rounded-3xl bg-white p-5 shadow-sm">
            <p className="font-extrabold text-navy">{th ? "ลองดูบทเหล่านี้อีกครั้ง" : "Look at these topics again"}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {weak.map((id) => (
                <Link key={id} href={topicHref(courseId, id)} className="min-h-11 rounded-full bg-soft px-4 py-2.5 text-sm font-bold text-navy">
                  <Rich text={titleOf(id) ?? id} lang={lang} />
                </Link>
              ))}
            </div>
          </section>
        )}
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => (window.location.hash = "")} className="flex min-h-14 items-center rounded-2xl bg-white px-6 font-extrabold text-navy ring-2 ring-[#e2e5ee]">
            {th ? "เมนูทบทวน" : "Review menu"}
          </button>
          <Link href={back} className="flex min-h-14 items-center rounded-2xl px-6 font-extrabold text-white" style={{ background: colour }}>
            {th ? "กลับหน้าวิชา" : "Back to the course"}
          </Link>
        </div>
      </Page>
    );
  }

  return (
    <Page back={back} backLabel={backLabel} color={colour} kicker={courseTitle(course, ui)} title={heading}>
      <section className="rounded-3xl bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between text-sm font-bold text-muted">
          <span>
            {th ? "ข้อ" : "Question"} {i + 1}/{items.length}
          </span>
          <span className="max-w-[60%] truncate">
            <Rich text={titleOf(items[i].topic) ?? ""} lang={lang} />
          </span>
        </div>
        <Bar value={i / items.length} color={colour} />
        <div className="mt-4">
          <PracticeQuestion key={`${i}-${items[i].q.id}`} q={items[i].q} lang={lang} ui={ui} onDone={onDone} />
        </div>
      </section>
    </Page>
  );
}
