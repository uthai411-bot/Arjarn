"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Profile } from "@/types";
import {
  TEACHERS,
  checkHref,
  courseHref,
  courseTitle,
  familyName,
  findCourse,
  teacherName,
  thaiGrade,
  topicHref,
} from "@/lib/school/catalog";
import { tx } from "@/lib/i18n";
import GameBreak from "./GameBreak";
import { allTopics, findTopic, loadCourse } from "@/lib/school/content";
import {
  type Band,
  band as bandOf,
  chunkSize,
  missingNeeds,
  playful,
  praise,
  stars,
} from "@/lib/school/game";
import {
  type SchoolRecord,
  addSeconds,
  courseOpen,
  saveLevel,
  saveTopic,
} from "@/lib/school/progress";
import type {
  CourseContent,
  LessonBlock,
  RichText,
  Topic,
} from "@/lib/school/types";
import { type CourseMap, loadMap, needsOf } from "@/lib/school/map";
import { PracticeQuestion, expectedOf } from "./QuestionCard";
import BoardPanel from "@/components/board/BoardPanel";
import { questionText } from "@/lib/board/question";
import Classroom from "./Classroom";
import Episode from "./Episode";
import { prefetchLines, setVoiceCast } from "@/lib/school/voice";
import { RetellButtons, StoryPanel } from "./Story";
import PretestGate from "./PretestGate";
import TeacherChat from "./TeacherChat";
import WatchTalk from "./WatchTalk";
import { ExamCard, TrickButton, TrickCard } from "./Tricks";
import { classBeats, examText, tricksText } from "@/lib/school/tricks";
import LessonMedia, { MediaButton } from "./LessonMedia";
import { videosAllowed } from "@/lib/school/media";
import PromptLab from "./PromptLab";
import { levelsOpenAll } from "@/lib/school/open-levels";
import { bandFor, micAllowed, setMicDevice, thaiHelpFor } from "@/lib/school/english";
import { getMode, soloLearner } from "@/lib/mode";
import { loadSave, saveKey, writeSave } from "@/lib/botopia/save";
import { touchChain } from "@/lib/botopia/motivation";
import { LadderContext } from "./QuestionCard";
import CodeLab from "./CodeLab";
import { labFor } from "@/lib/school/lab-core";
import { codeLabFor } from "@/lib/school/codelab-core";
import { useAccess } from "@/lib/account/access";
import { can } from "@/lib/account/membership";
import MembersLock from "@/components/account/MembersLock";
import { clearPos, readPos, savePos } from "@/lib/school/resume";
import {
  NoProfile,
  Page,
  ReadAloud,
  Rich,
  ThaiHelpScope,
  lessonText,
  useSchool,
} from "./shared";

/** The level id from the URL hash (#t03). */
function useHashTopic(): string | null {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    const read = () =>
      setId(/^#(t\d{2})$/.exec(window.location.hash)?.[1] ?? "");
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  return id;
}

/** /school/<course>/play#tNN — one level: story, short lesson steps, practice, then the story's ending. */
export default function TopicView({ courseId }: { courseId: string }) {
  const course = findCourse(courseId)!;
  const { profile, rec, ready, reload, lang: ui } = useSchool();
  const [content, setContent] = useState<CourseContent | null | undefined>(
    undefined,
  );
  const hashId = useHashTopic();
  const access = useAccess();
  // Grade 1–2 science: English read-aloud in the cast voices (set while rendering so the children see it)
  setVoiceCast(courseId, content?.cast);
  useEffect(() => () => setVoiceCast(null), []);
  // the map overlay (pictures + real prerequisites); null = none, all open
  const [map, setMap] = useState<CourseMap | null | undefined>(undefined);
  useEffect(() => {
    loadCourse(courseId).then(setContent);
    loadMap(courseId).then(setMap);
  }, [courseId]);

  // No level in the URL: go to the first open level without a star.
  useEffect(() => {
    if (hashId === "" && content && map !== undefined) {
      const results = rec.topics[courseId] ?? {};
      const b = bandFor(course, profile?.age ?? 8);
      const first =
        allTopics(content).find((x) => stars(results[x.id]) === 0 && !missingNeeds(b, x.id, results, needsOf(map, content, x.id), levelsOpenAll(profile)).length) ??
        allTopics(content)[0];
      if (first) window.location.replace(`#${first.id}`);
    }
  }, [hashId, content, map, rec, courseId, course, profile]);

  if (!ready || hashId === null || map === undefined) return null;
  if (!profile) return <NoProfile />;
  const back = courseHref(courseId);
  const found = content && hashId ? findTopic(content, hashId) : null;
  const results = rec.topics[courseId] ?? {};
  const b = bandFor(course, profile.age);
  // a level that truly builds on another: "Try ➕ Addition first" with a way there
  const missing = found && content ? missingNeeds(b, found.topic.id, results, needsOf(map, content, found.topic.id), levelsOpenAll(profile)) : [];
  const locked = missing.length > 0;

  if (
    !courseOpen(rec, profile.age, courseId) ||
    content === null ||
    (content && hashId && !found) ||
    locked
  )
    return (
      <Page back={back} backLabel={tx(ui, "กลับไปที่แผนที่", "Back to the map")} title={courseTitle(course, ui)}>
        <p className="rounded-3xl bg-white p-6 text-center font-bold text-navy shadow-sm">
          {!courseOpen(rec, profile.age, courseId)
            ? tx(
                ui,
                `ผ่านแบบทดสอบวิชา${familyName(course.family, "th")} ชั้น ${thaiGrade(course.grade - 1)} เพื่อเปิดวิชานี้`,
                `Pass the Grade ${course.grade - 1} ${familyName(course.family, "en")} check to open this course.`,
              )
            : locked
              ? tx(ui, "ด่านนี้ต่อยอดจากด่านอื่น ลองด่านนี้ก่อนนะ", "This level builds on another one. Try this first:")
              : tx(ui, "ด่านนี้ยังไม่พร้อมนะ", "This level isn't ready yet.")}
          {locked && content && (
            <span className="mt-4 flex flex-wrap justify-center gap-2">
              {missing.map((n) => {
                const need = findTopic(content, n);
                return (
                  <Link key={n} href={topicHref(courseId, n)} className="inline-flex min-h-12 items-center gap-2 rounded-2xl px-5 font-extrabold text-white shadow-sm" style={{ background: TEACHERS[course.family].color }}>
                    <span aria-hidden>{map?.topics[n]?.icon ?? "⭐"}</span>
                    {map?.topics[n]?.label ?? need?.topic.title ?? n}
                  </Link>
                );
              })}
            </span>
          )}
        </p>
      </Page>
    );
  if (!content || !found) return null;
  // membership on and this level isn't in the family's plan: the gentle members card (off: no change)
  if (!can(access, { kind: "school", course: courseId, level: found.index }))
    return (
      <Page back={back} backLabel={tx(ui, "กลับไปที่แผนที่", "Back to the map")} title={courseTitle(course, ui)}>
        <MembersLock what={tx(ui, "ด่านนี้", "This level")} lang={ui} />
      </Page>
    );
  return (
    <Level
      key={found.topic.id}
      courseId={courseId}
      content={content}
      topicId={found.topic.id}
      profile={profile}
      rec={rec}
      band={b}
      onSaved={reload}
    />
  );
}

type Step =
  | { kind: "episode" }
  | { kind: "story" }
  | { kind: "watch" }
  | { kind: "class" }
  | {
      kind: "learn";
      blocks: LessonBlock[];
      first: boolean;
      fact?: RichText;
      notes?: boolean;
    }
  | { kind: "practice" }
  | { kind: "end" };

/** Deepened levels (Grade 3 up: 10–15 practice questions) play the whole set. */
const deep = (topic: Topic) => topic.practice.length >= 10;

/** The quiz for episode levels: 10 questions (practice, then Round 2), easiest first. */
function quizOf(topic: Topic) {
  const p = topic.practice;
  if (!topic.episode?.length || p.length <= 5 || deep(topic)) return p;
  // 10 questions: the whole practice set, topped up with the first Round 2 questions
  return [...p, ...(topic.levels?.[0]?.practice ?? [])].slice(0, 10);
}

function buildSteps(topic: Topic, b: Band, courseId: string): Step[] {
  // A topic with a Prompt Lab or Code Lab always gets the notes page, because that is where the lab sits.
  const notesPage = deep(topic) || !!labFor(courseId, topic.id) || !!codeLabFor(courseId, topic.id);
  // Episode levels: story episode → level-up pages → 5-question quiz → ending.
  if (topic.episode?.length && topic.teach?.length)
    return [
      { kind: "episode" },
      ...(topic.watch ? [{ kind: "watch" as const }] : []),
      { kind: "class" },
      // deepened levels: the worked examples live in the written lesson, so show it as notes
      ...(notesPage ? [{ kind: "learn" as const, blocks: topic.lesson, first: false, fact: topic.facts?.[0], notes: true }] : []),
      { kind: "practice" },
      { kind: "end" },
    ];
  const story: Step[] = topic.story ? [{ kind: "story" }] : [];
  // With a cartoon class, the written lesson becomes one page of notes after it.
  if (topic.teach?.length)
    return [
      ...story,
      { kind: "class" },
      {
        kind: "learn",
        blocks: topic.lesson,
        first: false,
        fact: topic.facts?.[0],
        notes: true,
      },
      { kind: "practice" },
      { kind: "end" },
    ];
  const size = chunkSize(b);
  const chunks: LessonBlock[][] = [];
  for (let i = 0; i < topic.lesson.length; i += size)
    chunks.push(topic.lesson.slice(i, i + size));
  const facts = topic.facts ?? [];
  // "Did you know?" cards sit between lesson steps (curiosity breaks); any left over go on the last step.
  const learn: Step[] = chunks.map((blocks, i) => ({
    kind: "learn",
    blocks,
    first: i === 0,
    fact: i < chunks.length - 1 ? facts[i] : undefined,
  }));
  const used = Math.max(0, chunks.length - 1);
  if (facts.length > used && learn.length)
    (learn[learn.length - 1] as Extract<Step, { kind: "learn" }>).fact =
      facts[used];
  return [
    ...(topic.story ? [{ kind: "story" } as Step] : []),
    ...learn,
    { kind: "practice" },
    { kind: "end" },
  ];
}

function Level({
  courseId,
  content,
  topicId,
  profile,
  rec,
  band,
  onSaved,
}: {
  courseId: string;
  content: CourseContent;
  topicId: string;
  profile: Profile;
  rec: SchoolRecord;
  band: Band;
  onSaved: () => void;
}) {
  const course = findCourse(courseId)!;
  const t = TEACHERS[course.family];
  // chrome follows the child (ui/th); lesson text, stories and questions keep the course language
  const ui = profile.language === "en" ? "en" : "th";
  const th = ui === "th";
  const lang = content.lang;
  const { topic, unit, next, index, count } = findTopic(content, topicId)!;
  const steps = useMemo(() => buildSteps(topic, band, courseId), [topic, band, courseId]);
  // lv 1 = the topic's own practice; 2 and 3 = the extra levels (topic.levels[0], [1])
  const [lv, setLv] = useState(1);
  const quiz = useMemo(
    () => (lv > 1 && topic.levels?.[lv - 2] ? topic.levels[lv - 2].practice : quizOf(topic)),
    [topic, lv],
  );
  const posId = `${courseId}.${topic.id}.step`;
  const [si, setSi] = useState(() => {
    if (typeof window === "undefined") return 0;
    const p = readPos(posId);
    // never resume on the last (finished) page or past the end
    return p !== null && p < steps.length - 1 ? p : 0;
  });
  // a level the child has not touched yet starts with the choice: pre-test or lesson
  const [gate, setGate] = useState(() => !rec.topics[courseId]?.[topic.id] && !rec.pre?.[courseId]?.[topic.id] && (typeof window === "undefined" || readPos(posId) === null));
  const [qi, setQi] = useState(0);
  const [right, setRight] = useState(0);
  const [missed, setMissed] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);
  const [xp, setXp] = useState(0);
  const [stuckOn, setStuckOn] = useState<string | undefined>(undefined);
  const [earned, setEarned] = useState(0);
  const results = rec.topics[courseId] ?? {};
  const topics = allTopics(content);
  const step = steps[si];
  const cast = content.cast ?? [];
  const beats = useMemo(() => classBeats(topic, lang), [topic, lang]);
  const fun = playful(band);

  const chatContext = {
    courseId,
    unit: unit.title,
    topic: topic.title,
    goals: topic.goals,
    standard: topic.standard,
    lesson: lessonText(topic.lesson) + tricksText(topic.tricks) + examText(topic.exam),
    done: topics.filter((x) => stars(results[x.id]) > 0).map((x) => x.title),
    hard: topics
      .filter((x) => results[x.id] && stars(results[x.id]) === 0)
      .map((x) => x.title),
    question: step.kind === "practice" ? stuckOn : undefined,
  };

  // Warm the first lines of the class while the child is still on the story / video, so the class starts the moment it opens.
  useEffect(() => {
    const beats = topic.lecture?.length ? topic.lecture : topic.teach;
    if (!beats?.length) return;
    const first = beats
      .flatMap((b) => ("part" in b ? [] : [{ text: "ask" in b ? b.ask : b.text, who: b.who, mood: b.mood }]))
      .slice(0, 3);
    prefetchLines(first, content.lang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic.id]);

  // Real time on task: seconds since the last step, counted only while the page is visible, at most 5 minutes per step.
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

  const go = (n: number) => {
    flush();
    setSi(n);
    if (n >= steps.length - 1) {
      clearPos(posId);
      clearPos(`${courseId}.${topic.id}.cls`);
    } else savePos(posId, n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const startPractice = (level = 1) => {
    setLv(level);
    setQi(0);
    setRight(0);
    setMissed([]);
    setStreak(0);
    setXp(0);
    go(steps.findIndex((s) => s.kind === "practice"));
  };

  const q = quiz[qi];
  const finishQuestion = (ok: boolean) => {
    const r = right + (ok ? 1 : 0);
    const m = ok ? missed : [...missed, q.id];
    setRight(r);
    setMissed(m);
    setStreak(ok ? streak + 1 : 0);
    setXp(xp + (ok ? 10 : 4));
    setStuckOn(undefined);
    if (qi + 1 < quiz.length) {
      setQi(qi + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      if (lv > 1) saveLevel(courseId, topic.id, lv, r, quiz.length, m);
      else saveTopic(courseId, topic.id, r, quiz.length, m);
      if (course.ladder && getMode() !== "guest") {
        // E8: a finished ladder level counts as a day when the parent switched the days-in-a-row hooks on (off = nothing happens)
        try {
          const sv = loadSave();
          if (touchChain(sv)) writeSave(sv, saveKey());
        } catch {
          /* the hook is optional */
        }
      }
      setEarned(stars({ best: [r, quiz.length], at: "", missed: [] }));
      onSaved();
      go(steps.length - 1);
    }
  };

  const nextBtn = (label: string) => (
    <button
      type="button"
      onClick={() => go(si + 1)}
      className="min-h-14 rounded-2xl px-7 text-lg font-extrabold text-white shadow-md active:scale-[0.98]"
      style={{ background: t.color }}
    >
      {label}
    </button>
  );

  const [micOn, setMicOn] = useState(() => micAllowed(profile));
  const wrap = (page: React.ReactNode) =>
    course.ladder ? (
      <ThaiHelpScope mode={thaiHelpFor(profile, rec, courseId)}>
        <LadderContext.Provider value={{ ui, mic: micOn, micOff: () => { setMicDevice(false); setMicOn(false); } }}>{page}</LadderContext.Provider>
      </ThaiHelpScope>
    ) : (
      page
    );
  return wrap(
    <Page
      back={courseHref(courseId)}
      backLabel={tx(ui, "กลับไปที่แผนที่", "Back to the map")}
      color={t.color}
      kicker={`${fun ? (th ? "ด่าน" : "Level") : th ? "บท" : "Topic"} ${index + 1}/${count} · ${courseTitle(course, ui)}`}
      action={<MediaButton courseId={courseId} topicId={topic.id} ui={ui} color={t.color} videos={videosAllowed(profile)} />}
      title={
        topic.quest && fun ? (
          topic.quest
        ) : (
          <Rich text={topic.title} lang={lang} />
        )
      }
    >
      {gate && (
        <PretestGate
          href={`/school/${courseId}/testout#${topic.id}`}
          color={t.color}
          ui={ui}
          onStart={() => {
            savePos(posId, 0);
            setGate(false);
          }}
        />
      )}
      {!gate && (
        <>
      {/* step progress */}
      <div
        className="mb-4 flex gap-1.5"
        aria-label={tx(ui, `ขั้นที่ ${si + 1} จาก ${steps.length}`, `Step ${si + 1} of ${steps.length}`)}
      >
        {steps.map((s, i) => (
          <span
            key={i}
            className="h-2.5 flex-1 rounded-full transition-colors"
            style={{
              background:
                i < si ? t.color : i === si ? `${t.color}99` : "#e3e6ee",
            }}
          />
        ))}
      </div>

      {step.kind === "episode" && topic.episode && (
        <Episode
          lines={topic.episode}
          courseId={courseId}
          cast={cast}
          lang={lang}
          ui={ui}
          onDone={() => go(si + 1)}
        />
      )}

      {step.kind === "story" && topic.story && (
        <>
          <StoryPanel
            lines={topic.story.hook}
            courseId={courseId}
            cast={cast}
            lang={lang}
            band={band}
            title={
              fun
                ? th
                  ? "📖 เรื่องเล่า"
                  : "📖 Story time"
                : th
                  ? "สถานการณ์"
                  : "The problem"
            }
          />
          {fun && (
            <RetellButtons
              profile={profile}
              themes={rec.themes ?? []}
              courseId={courseId}
              topicId={topic.id}
              topicTitle={topic.title}
              hook={topic.story.hook}
              lang={lang}
            />
          )}
          <div className="mt-5">
            {nextBtn(
              fun
                ? th
                  ? "ไปหาคำตอบกัน! →"
                  : "Let's find out! →"
                : th
                  ? "เริ่มเรียน →"
                  : "Start →",
            )}
          </div>
        </>
      )}

      {step.kind === "watch" && topic.watch && (
        <WatchTalk
          watch={topic.watch}
          courseId={courseId}
          topicId={topic.id}
          lang={lang}
          ui={ui}
          color={t.color}
          videos={videosAllowed(profile)}
          onDone={() => go(si + 1)}
        />
      )}

      {step.kind === "class" && topic.teach && (
        <>
          <section className="mb-4 rounded-3xl bg-white p-5 shadow-sm">
            <p className="font-extrabold text-navy">
              {th ? "วันนี้เราจะเรียน:" : "Today you will learn to:"}
            </p>
            <ul className="mt-1 space-y-1">
              {topic.goals.map((g, i) => (
                <li key={i} className="flex gap-2 text-[15px] text-navy">
                  <span style={{ color: t.color }}>✓</span>
                  <Rich text={g} lang={lang} />
                </li>
              ))}
            </ul>
          </section>
          <LessonMedia courseId={courseId} topicId={topic.id} ui={ui} color={t.color} videos={!topic.watch && videosAllowed(profile)} />
          <Classroom
            beats={beats}
            courseId={courseId}
            cast={topic.lecture?.length ? [] : cast}
            sticky={!!topic.lecture?.length}
            posId={`${courseId}.${topic.id}.cls`}
            lang={lang}
            band={band}
            profile={profile}
            context={chatContext}
            onDone={() => go(si + 1)}
          />
        </>
      )}

      {step.kind === "learn" && (
        <>
          {step.notes && (
            <h2 className="mb-3 text-lg font-extrabold text-navy">
              📒 {th ? "สรุปบทเรียน" : "Class notes"}
            </h2>
          )}
          {step.first && (
            <section className="mb-4 rounded-3xl bg-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">
                <Rich text={unit.title} lang={lang} /> ·{" "}
                <Rich text={topic.title} lang={lang} />
              </p>
              <p className="mt-2 font-extrabold text-navy">
                {th ? "เป้าหมายของด่านนี้" : "In this level you will:"}
              </p>
              <ul className="mt-1 space-y-1">
                {topic.goals.map((g, i) => (
                  <li key={i} className="flex gap-2 text-[15px] text-navy">
                    <span style={{ color: t.color }}>✓</span>
                    <Rich text={g} lang={lang} />
                  </li>
                ))}
              </ul>
            </section>
          )}
          {step.first && <LessonMedia courseId={courseId} topicId={topic.id} ui={ui} color={t.color} videos={videosAllowed(profile)} />}
          <div className="mb-3">
            <ReadAloud text={lessonText(step.blocks)} lang={lang} ui={ui} />
          </div>
          <div className="space-y-4">
            {step.blocks.map((blk, i) => (
              <Block
                key={i}
                b={blk}
                lang={lang}
                ui={ui}
                color={t.color}
                teacher={`${t.emoji} ${teacherName(t, ui)}`}
              />
            ))}
            {(step.notes || steps[si + 1]?.kind === "practice") && topic.tricks?.map((k) => <TrickCard key={k.name} k={k} lang={lang} ui={ui} />)}
            {(step.notes || steps[si + 1]?.kind === "practice") && topic.exam && <ExamCard exam={topic.exam} lang={lang} ui={ui} />}
          </div>
          {step.notes && <CodeLab courseId={courseId} topicId={topic.id} profile={profile} color={t.color} />}
          {step.notes && <PromptLab courseId={courseId} topicId={topic.id} topicTitle={topic.title} profile={profile} color={t.color} />}
          {step.fact && (
            <div
              className="school-anim mt-4 rounded-3xl border-2 border-dashed p-5"
              style={{
                borderColor: `${t.color}66`,
                background: `${t.color}0d`,
                animation: "story-in 0.5s ease-out 0.2s both",
              }}
            >
              <p className="font-extrabold" style={{ color: t.color }}>
                💡 {th ? "รู้หรือไม่?" : "Did you know?"}
              </p>
              <p className="mt-1 text-[16px] leading-relaxed text-navy">
                <Rich text={step.fact} lang={lang} />
              </p>
            </div>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {si > 0 && (
              <button
                type="button"
                onClick={() => go(si - 1)}
                className="min-h-14 rounded-2xl bg-white px-5 font-extrabold text-navy shadow-sm"
              >
                ←
              </button>
            )}
            {steps[si + 1]?.kind === "practice" ? (
              <button
                type="button"
                onClick={() => startPractice(lv)}
                className="min-h-14 rounded-2xl px-7 text-lg font-extrabold text-white shadow-md"
                style={{ background: t.color }}
              >
                {fun
                  ? th
                    ? "รับภารกิจ! ✏️"
                    : "Take the challenge! ✏️"
                  : th
                    ? "ฝึกทำโจทย์ ✏️"
                    : "Practise ✏️"}
              </button>
            ) : (
              nextBtn(th ? "ต่อไป →" : "Next →")
            )}
          </div>
        </>
      )}

      {step.kind === "practice" && q && (
        <section className="rounded-3xl bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-muted">
            <span>
              {lv > 1 ? `${th ? "รอบ" : "Round"} ${lv} · ` : ""}
              {th ? "ข้อ" : "Challenge"} {qi + 1}/{quiz.length}
            </span>
            {fun && (
              <span className="flex gap-2">
                {streak >= 2 && (
                  <span className="rounded-full bg-[#fff1d6] px-3 py-1 text-[#8a5200]">
                    🔥 {streak} {th ? "ข้อติด" : "in a row"}
                  </span>
                )}
                <span className="rounded-full bg-[#eaf7ef] px-3 py-1 text-[#1c7a43]">
                  ⭐ {xp} XP
                </span>
              </span>
            )}
            <button
              type="button"
              onClick={() =>
                go(
                  steps.some((s) => s.kind === "learn")
                    ? steps.findIndex((s) => s.kind === "learn")
                    : steps.findIndex((s) => s.kind === "class"),
                )
              }
              className="min-h-11 rounded-full bg-soft px-4 text-navy"
            >
              📖 {th ? "กลับไปอ่าน" : "Back to the lesson"}
            </button>
          </div>
          <PracticeQuestion
            key={q.id}
            q={q}
            lang={lang}
            ui={ui}
            onDone={finishQuestion}
            onStuck={() => setStuckOn(q.stem)}
            board={course.ladder ? undefined : (answer) => (
              <BoardPanel
                boardKey={`school:${courseId}:${q.id}`}
                ui={ui}
                typedBox={course.grade >= 5}
                title={<Rich text={q.stem} lang={lang} />}
                check={{
                  profile,
                  persona: { school: { ...chatContext, question: undefined } },
                  teacher: { name: teacherName(t, ui), emoji: t.emoji, color: t.color },
                  target: { qid: `${courseId}:${q.id}`, question: questionText(q), answer, expected: expectedOf(q), solution: q.solution },
                  topicLabel: `${course.title} · ${topic.title}`,
                }}
              />
            )}
          />
          {!!topic.tricks?.length && <TrickButton tricks={topic.tricks} exam={topic.exam} lang={lang} ui={ui} />}
        </section>
      )}

      {step.kind === "end" && (
        <>
          <section className="rounded-3xl bg-white p-6 text-center shadow-sm">
            <div
              className="flex justify-center gap-2 text-5xl"
              aria-label={tx(ui, `${earned} จาก 3 ดาว`, `${earned} of 3 stars`)}
            >
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="school-anim"
                  style={{
                    animation: `star-pop 0.5s ease-out ${0.2 + i * 0.35}s both`,
                    filter:
                      i < earned ? undefined : "grayscale(1) opacity(0.3)",
                  }}
                >
                  ⭐
                </span>
              ))}
            </div>
            <p className="mt-3 text-2xl font-extrabold text-navy">
              {right}/{quiz.length} {th ? "ถูกตั้งแต่ครั้งแรก" : "right first time"}
            </p>
            <p className="mt-1 text-muted">{praise(right / quiz.length, th)}</p>
          </section>
          {topic.story && earned > 0 && lv === 1 && topic.episode && (
            <div className="mt-4">
              <Episode
                lines={topic.story.ending}
                courseId={courseId}
                cast={cast}
                lang={lang}
                ui={ui}
                autoStart
                title={th ? "🎉 ตอนจบ" : "🎉 How it ends"}
              />
            </div>
          )}
          {topic.story && earned > 0 && lv === 1 && !topic.episode && (
            <div className="mt-4">
              <StoryPanel
                lines={topic.story.ending}
                courseId={courseId}
                cast={cast}
                lang={lang}
                band={band}
                title={
                  fun
                    ? th
                      ? "🎉 ตอนจบ"
                      : "🎉 How it ends"
                    : th
                      ? "คำตอบของสถานการณ์"
                      : "Solving the problem"
                }
              />
            </div>
          )}
          {earned > 0 && <GameBreak courseId={courseId} topicId={topic.id} ui={ui} />}
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => startPractice(lv)}
              className="min-h-14 rounded-2xl bg-white px-6 font-extrabold text-navy shadow-sm ring-2 ring-[#e2e5ee]"
            >
              {th ? "เล่นอีกครั้ง" : "Play again"}
            </button>
            {earned > 0 &&
              (topic.levels ?? []).map((_, i) => {
                const n = i + 2;
                if (n === lv) return null;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => startPractice(n)}
                    className="min-h-14 rounded-2xl px-6 font-extrabold text-white shadow-md"
                    style={{ background: n === lv + 1 ? t.color : "#6b7280" }}
                  >
                    🚀 {th ? `รอบ ${n}` : `Round ${n}`} · {n === 2 ? (th ? "ฝึกต่อ" : "Core") : n === 3 ? (th ? "ท้าทาย" : "Challenge") : th ? "แบบข้อสอบ" : "Exam style"}
                  </button>
                );
              })}
            {next && (earned > 0 || !fun) ? (
              <a
                href={`#${next.id}`}
                className="flex min-h-14 items-center rounded-2xl px-6 font-extrabold text-white"
                style={{ background: t.color }}
              >
                {fun
                  ? th
                    ? "ด่านต่อไป"
                    : "Next level"
                  : th
                    ? "บทต่อไป"
                    : "Next topic"}{" "}
                →
              </a>
            ) : !next ? (
              <Link
                href={checkHref(courseId)}
                className="flex min-h-14 items-center rounded-2xl px-6 font-extrabold text-white"
                style={{ background: t.color }}
              >
                {fun
                  ? th
                    ? "👾 สู้บอส!"
                    : "👾 Face the boss!"
                  : th
                    ? "แบบทดสอบประจำชั้น"
                    : "Grade check"}{" "}
                →
              </Link>
            ) : (
              <button
                type="button"
                onClick={() =>
                  go(
                    steps.findIndex(
                      (s) => s.kind === "learn" || s.kind === "class",
                    ),
                  )
                }
                className="min-h-14 rounded-2xl px-6 font-extrabold text-white"
                style={{ background: t.color }}
              >
                📖 {th ? "อ่านอีกรอบ" : "Read the lesson again"}
              </button>
            )}
            <Link
              href={courseHref(courseId)}
              className="flex min-h-14 items-center rounded-2xl bg-white px-6 font-extrabold text-navy shadow-sm"
            >
              🗺️ {th ? "แผนที่" : "Map"}
            </Link>
          </div>
        </>
      )}

      {/* The class has its own "Ask" button, so the floating chat waits until class is over. */}
      {step.kind !== "class" && !soloLearner() && (
        <TeacherChat
          profile={profile}
          context={chatContext}
          starters={
            step.kind === "practice" && stuckOn
              ? th
                ? ["ข้อนี้ติดค่ะ/ครับ ช่วยใบ้หน่อย", "ช่วยอธิบายบทนี้อีกแบบ"]
                : [
                    "I'm stuck on this question. Can you give me a hint?",
                    "Can you explain this topic another way?",
                  ]
              : th
                ? [
                    "ช่วยอธิบายบทนี้ง่าย ๆ หน่อย",
                    "ขอตัวอย่างเพิ่มอีกข้อ",
                    "เรื่องนี้ใช้ในชีวิตจริงยังไง",
                  ]
                : [
                    "Explain this topic in a simpler way",
                    "Can I have another example?",
                    "Where is this used in real life?",
                  ]
          }
        />
      )}
        </>
      )}
    </Page>,
  );
}

/** A lesson block: text in the course language (`lang`), labels in the child's (`ui`). */
function Block({
  b,
  lang,
  ui,
  color,
  teacher,
}: {
  b: LessonBlock;
  lang: "en" | "th";
  ui: "en" | "th";
  color: string;
  teacher: string;
}) {
  switch (b.type) {
    case "text":
      return (
        <div className="rounded-3xl bg-white p-5 text-[16px] leading-relaxed text-navy shadow-sm">
          <Rich text={b.text} lang={lang} />
        </div>
      );
    case "example":
      return (
        <div
          className="rounded-3xl border-2 bg-white p-5 shadow-sm"
          style={{ borderColor: `${color}55` }}
        >
          <p className="font-extrabold" style={{ color }}>
            {ui === "th" ? "ตัวอย่าง" : "Example"}:{" "}
            <Rich text={b.title} lang={lang} />
          </p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-[15px] text-navy">
            {b.steps.map((s, i) => (
              <li key={i}>
                <Rich text={s} lang={lang} />
              </li>
            ))}
          </ol>
        </div>
      );
    case "terms":
      return (
        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <p className="font-extrabold text-navy">
            {ui === "th" ? "คำสำคัญ" : "Words to know"}
          </p>
          <dl className="mt-2 space-y-2">
            {b.terms.map((x, i) => (
              <div key={i} className="text-[15px]">
                <dt className="inline font-extrabold" style={{ color }}>
                  <Rich text={x.term} lang={lang} />
                </dt>
                <dd className="inline text-navy">
                  {" — "}
                  <Rich text={x.meaning} lang={lang} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      );
    case "tip":
      return (
        <div className="rounded-3xl bg-[#fff6dd] p-5 text-[15px] text-[#5c4300]">
          <span className="font-extrabold">💡 </span>
          <Rich text={b.text} lang={lang} />
        </div>
      );
    case "think":
      return (
        <div
          className="rounded-3xl p-5 text-[15px] text-navy"
          style={{ background: `${color}14` }}
        >
          <p className="font-extrabold" style={{ color }}>
            🤔 {ui === "th" ? "ลองคิดดู" : "Think about it"}
          </p>
          <Rich text={b.text} lang={lang} />
          <p className="mt-1 text-xs font-bold text-muted">
            {ui === "th"
              ? `คุยกับ ${teacher} ได้นะ`
              : `Talk it through with ${teacher}.`}
          </p>
        </div>
      );
    case "table":
      return (
        <div className="overflow-x-auto rounded-3xl bg-white p-4 shadow-sm">
          <table className="min-w-full border-collapse text-[15px]">
            <thead>
              <tr>
                {b.table.header.map((h, i) => (
                  <th
                    key={i}
                    className="border border-[#d9dde7] bg-[#f3f5fa] px-3 py-2 text-left text-navy"
                  >
                    <Rich text={h} lang={lang} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.table.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td
                      key={j}
                      className="border border-[#d9dde7] px-3 py-2 text-navy"
                    >
                      <Rich text={c} lang={lang} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {b.table.caption && (
            <p className="mt-2 text-sm text-muted">
              <Rich text={b.table.caption} lang={lang} />
            </p>
          )}
        </div>
      );
    case "figure":
      return (
        <figure className="rounded-3xl bg-white p-4 shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`data:image/svg+xml;utf8,${encodeURIComponent(b.svg)}`}
            alt={b.alt}
            className="mx-auto max-h-72"
          />
        </figure>
      );
  }
}
