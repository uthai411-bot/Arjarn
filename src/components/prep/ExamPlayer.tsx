"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PrepQuestion, PrepSet, PrepTopic, Subject } from "@/lib/prep/types";
import {
  type Response,
  LEVEL_LABEL,
  findSubject,
  isCorrect,
  lessonHref,
  loadSet,
  loadTopics,
  setHref,
  setId as makeSetId,
  subjectHref,
} from "@/lib/prep/subjects";
import { type Attempt, type Draft, clearDraft, loadDraft, saveAttempt, saveDraft } from "@/lib/prep/progress";
import { PrepFigure, PrepTableView, RichText } from "./RichText";

type Phase = "loading" | "missing" | "intro" | "exam" | "result";

const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function ExamPlayer({ subject, number }: { subject: Subject; number: number }) {
  const info = findSubject(subject)!;
  const id = makeSetId(subject, number);
  const [phase, setPhase] = useState<Phase>("loading");
  const [set, setSet] = useState<PrepSet | null>(null);
  const [topics, setTopics] = useState<Record<string, PrepTopic>>({});
  const [timed, setTimed] = useState(true);
  const [responses, setResponses] = useState<Response[]>([]);
  const [flags, setFlags] = useState<boolean[]>([]);
  const [current, setCurrent] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [result, setResult] = useState<Attempt | null>(null);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const submitted = useRef(false);

  useEffect(() => {
    let alive = true;
    Promise.all([loadSet(subject, number), loadTopics(subject)]).then(([s, tps]) => {
      if (!alive) return;
      if (!s) {
        setPhase("missing");
        return;
      }
      setSet(s);
      setTopics(Object.fromEntries((tps ?? []).map((t) => [t.id, t])));
      setDraft(loadDraft(id));
      setPhase("intro");
    });
    return () => {
      alive = false;
    };
  }, [subject, number, id]);

  const begin = (resume: boolean) => {
    if (!set) return;
    const n = set.questions.length;
    submitted.current = false;
    if (resume && draft) {
      setResponses(draft.responses);
      setFlags(draft.flags);
      setSecondsLeft(draft.secondsLeft);
      setTimed(draft.secondsLeft !== null);
    } else {
      setResponses(Array(n).fill(null));
      setFlags(Array(n).fill(false));
      setSecondsLeft(timed ? set.timeMinutes * 60 : null);
      clearDraft(id);
    }
    setElapsed(0);
    setCurrent(0);
    setTimeUp(false);
    setConfirmSubmit(false);
    setPhase("exam");
  };

  const submit = useCallback(() => {
    if (!set || submitted.current) return;
    submitted.current = true;
    const stats: Record<string, [number, number]> = {};
    let score = 0;
    set.questions.forEach((q, i) => {
      const ok = isCorrect(q, responses[i] ?? null);
      if (ok) score++;
      const cur = stats[q.topic] ?? [0, 0];
      stats[q.topic] = [cur[0] + (ok ? 1 : 0), cur[1] + 1];
    });
    const attempt: Attempt = {
      at: new Date().toISOString(),
      score,
      total: set.questions.length,
      seconds: elapsed,
      timed: secondsLeft !== null,
      responses,
      topics: stats,
    };
    saveAttempt(id, attempt);
    setResult(attempt);
    setPhase("result");
    window.scrollTo({ top: 0 });
  }, [set, responses, elapsed, secondsLeft, id]);

  // Each question starts at the top of the page.
  useEffect(() => {
    if (phase === "exam") window.scrollTo({ top: 0 });
  }, [phase, current]);

  // One-second clock while the exam runs.
  useEffect(() => {
    if (phase !== "exam") return;
    const t = window.setInterval(() => {
      setElapsed((e) => e + 1);
      setSecondsLeft((s) => (s === null ? null : Math.max(0, s - 1)));
    }, 1000);
    return () => window.clearInterval(t);
  }, [phase]);

  // Time up: hand the paper in, like a real exam.
  useEffect(() => {
    if (phase === "exam" && secondsLeft === 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reacting to the clock reaching zero
      setTimeUp(true);
      submit();
    }
  }, [phase, secondsLeft, submit]);

  // Save a draft every few seconds so a closed tab doesn't lose answers.
  useEffect(() => {
    if (phase !== "exam") return;
    if (elapsed % 5 !== 0) return;
    saveDraft(id, { startedAt: Date.now(), secondsLeft, responses, flags });
  }, [phase, elapsed, id, secondsLeft, responses, flags]);

  const answeredCount = responses.filter((r) => r !== null && r !== "").length;

  if (phase === "loading") {
    return <Shell info={info} subject={subject} title={`ชุดที่ ${number}`}><p className="p-8 text-center text-muted">กำลังโหลดข้อสอบ…</p></Shell>;
  }
  if (phase === "missing" || !set) {
    return (
      <Shell info={info} subject={subject} title={`ชุดที่ ${number}`}>
        <div className="rounded-3xl bg-white p-8 text-center shadow-sm">
          <p className="text-lg font-bold text-navy">ชุดนี้ยังไม่พร้อม</p>
          <p className="mt-1 text-muted">ข้อสอบชุดนี้กำลังจัดทำอยู่ ลองชุดอื่นก่อนนะ</p>
          <Link href={subjectHref(subject)} className="mt-4 inline-block rounded-full px-6 py-3 font-bold text-white" style={{ background: info.color }}>
            กลับไปเลือกชุด
          </Link>
        </div>
      </Shell>
    );
  }

  if (phase === "intro") {
    const lvl = LEVEL_LABEL[set.level];
    return (
      <Shell info={info} subject={subject} title={`ชุดที่ ${number}`}>
        <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
          <span className="rounded-full px-3 py-1 text-xs font-bold text-white" style={{ background: lvl.color }}>
            {lvl.th}
          </span>
          <h2 className="mt-3 text-2xl font-extrabold text-navy">
            {info.title.th} · ชุดที่ {number}
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 text-center">
            <li className="rounded-2xl bg-soft p-4">
              <span className="block text-3xl font-extrabold text-navy">{set.questions.length}</span>
              <span className="text-sm text-muted">ข้อ</span>
            </li>
            <li className="rounded-2xl bg-soft p-4">
              <span className="block text-3xl font-extrabold text-navy">{set.timeMinutes}</span>
              <span className="text-sm text-muted">นาที</span>
            </li>
          </ul>
          <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-navy/80">
            <li>เลือกคำตอบที่ถูกที่สุดเพียงข้อเดียว ข้อเติมคำตอบให้พิมพ์เป็นตัวเลข</li>
            <li>ทำข้อไหนก่อนก็ได้ กด 🚩 เพื่อทำเครื่องหมายข้อที่จะกลับมาดู</li>
            <li>ห้ามใช้เครื่องคิดเลข เตรียมกระดาษทดไว้ข้าง ๆ เหมือนสอบจริง</li>
            <li>ส่งแล้วจะเห็นคะแนนและเฉลยวิธีทำทุกข้อ</li>
          </ul>
          <label className="mt-5 flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl bg-soft px-4">
            <input type="checkbox" checked={timed} onChange={(e) => setTimed(e.target.checked)} className="h-5 w-5" />
            <span className="font-semibold text-navy">จับเวลาเหมือนสอบจริง</span>
          </label>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            {draft && (
              <button type="button" onClick={() => begin(true)} className="min-h-14 flex-1 rounded-2xl border-2 px-6 font-bold" style={{ borderColor: info.color, color: info.color }}>
                ทำต่อจากที่ค้างไว้ ({draft.responses.filter((r) => r !== null && r !== "").length} ข้อ)
              </button>
            )}
            <button type="button" onClick={() => begin(false)} className="min-h-14 flex-1 rounded-2xl px-6 text-lg font-extrabold text-white shadow" style={{ background: info.color }}>
              {draft ? "เริ่มใหม่" : "เริ่มทำข้อสอบ"} ▶
            </button>
          </div>
        </div>
      </Shell>
    );
  }

  if (phase === "result" && result) {
    return (
      <Shell info={info} subject={subject} title={`ชุดที่ ${number} · ผลสอบ`}>
        <ResultView set={set} attempt={result} topics={topics} timeUp={timeUp} onRetry={() => setPhase("intro")} />
      </Shell>
    );
  }

  // ---------- exam ----------
  const q = set.questions[current];
  const passage = q.passage ? set.passages?.find((p) => p.id === q.passage) : undefined;
  const setResponse = (r: Response) =>
    setResponses((prev) => {
      const next = [...prev];
      next[current] = r;
      return next;
    });

  return (
    <div className="min-h-screen bg-soft pb-40">
      <header className="sticky top-0 z-30 border-b border-navy/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold" style={{ color: info.color }}>
              {info.title.th} · ชุดที่ {number}
            </p>
            <p className="text-sm font-semibold text-navy">
              ข้อ {current + 1} / {set.questions.length} · ตอบแล้ว {answeredCount}
            </p>
          </div>
          {secondsLeft !== null ? (
            <span
              className="rounded-full px-4 py-1.5 font-mono text-lg font-bold"
              style={secondsLeft <= 300 ? { background: "#FEE2E2", color: "#B91C1C" } : { background: "var(--soft)", color: "var(--navy)" }}
              role="timer"
              aria-label={`เหลือเวลา ${fmtTime(secondsLeft)}`}
            >
              ⏱ {fmtTime(secondsLeft)}
            </span>
          ) : (
            <span className="rounded-full bg-soft px-4 py-1.5 text-sm font-bold text-muted">ไม่จับเวลา · {fmtTime(elapsed)}</span>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-4">
        <div className={passage ? "grid gap-4 lg:grid-cols-2" : ""}>
          {passage && (
            <section className="rounded-3xl bg-white p-5 shadow-sm lg:sticky lg:top-20 lg:max-h-[70vh] lg:overflow-y-auto">
              {passage.title && (
                <h3 className="mb-2 font-extrabold text-navy">
                  <RichText text={passage.title} />
                </h3>
              )}
              <p className="leading-relaxed text-navy">
                <RichText text={passage.text} />
              </p>
            </section>
          )}

          <section className="rounded-3xl bg-white p-5 shadow-sm sm:p-6" aria-live="polite">
            <div className="flex items-start justify-between gap-3">
              <p className="text-lg font-semibold leading-relaxed text-navy">
                <span className="mr-2 font-extrabold" style={{ color: info.color }}>
                  {current + 1}.
                </span>
                <RichText text={q.stem} />
              </p>
              <button
                type="button"
                onClick={() =>
                  setFlags((prev) => {
                    const next = [...prev];
                    next[current] = !next[current];
                    return next;
                  })
                }
                aria-pressed={flags[current]}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl"
                style={{ background: flags[current] ? "#FEF3C7" : "var(--soft)" }}
                title="ทำเครื่องหมายไว้กลับมาดู"
              >
                🚩
              </button>
            </div>
            {q.table && <PrepTableView table={q.table} />}
            {q.figure && <PrepFigure svg={q.figure} alt={q.figureAlt} />}

            {q.kind === "choice" ? (
              <div className="mt-4 flex flex-col gap-2.5">
                {q.options.map((opt, i) => {
                  const chosen = responses[current] === i;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setResponse(chosen ? null : i)}
                      aria-pressed={chosen}
                      className="flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 py-2 text-left text-base transition"
                      style={chosen ? { borderColor: info.color, background: info.tint } : { borderColor: "rgba(30,39,97,0.12)", background: "white" }}
                    >
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-bold"
                        style={chosen ? { background: info.color, color: "white" } : { background: "var(--soft)", color: "var(--navy)" }}
                      >
                        {info.labels[i]}
                      </span>
                      <span className="text-navy">
                        <RichText text={opt} />
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <label className="mt-4 flex items-center gap-3">
                <span className="font-semibold text-navy">ตอบ:</span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={typeof responses[current] === "string" ? (responses[current] as string) : ""}
                  onChange={(e) => setResponse(e.target.value)}
                  placeholder="พิมพ์ตัวเลข เช่น 36, 2.5 หรือ 3/4"
                  className="min-h-14 w-full max-w-xs rounded-2xl border-2 border-navy/15 px-4 text-lg text-navy focus:border-purple focus:outline-none"
                />
                {q.unit && <span className="text-navy">{q.unit}</span>}
              </label>
            )}
          </section>
        </div>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-navy/10 bg-white/95 backdrop-blur" aria-label="กระดาษคำตอบ">
        <div className="mx-auto max-w-5xl px-4 py-2">
          <div className="flex gap-1.5 overflow-x-auto pb-2">
            {set.questions.map((_, i) => {
              const done = responses[i] !== null && responses[i] !== "";
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrent(i)}
                  aria-label={`ข้อ ${i + 1}${done ? " ตอบแล้ว" : ""}${flags[i] ? " ทำเครื่องหมายไว้" : ""}`}
                  aria-current={i === current}
                  className="relative h-10 min-w-10 shrink-0 rounded-xl text-sm font-bold"
                  style={
                    i === current
                      ? { background: "var(--navy)", color: "white" }
                      : done
                        ? { background: info.tint, color: info.color }
                        : { background: "var(--soft)", color: "var(--muted)" }
                  }
                >
                  {i + 1}
                  {flags[i] && <span className="absolute -right-0.5 -top-1 text-[10px]">🚩</span>}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <button type="button" disabled={current === 0} onClick={() => setCurrent((c) => c - 1)} className="min-h-12 flex-1 rounded-2xl bg-soft font-bold text-navy disabled:opacity-40">
              ◀ ก่อนหน้า
            </button>
            {current < set.questions.length - 1 ? (
              <button type="button" onClick={() => setCurrent((c) => c + 1)} className="min-h-12 flex-1 rounded-2xl font-bold text-white" style={{ background: info.color }}>
                ถัดไป ▶
              </button>
            ) : (
              <button type="button" onClick={() => setConfirmSubmit(true)} className="min-h-12 flex-1 rounded-2xl bg-[#16A34A] font-bold text-white">
                ส่งคำตอบ ✓
              </button>
            )}
            {current < set.questions.length - 1 && (
              <button type="button" onClick={() => setConfirmSubmit(true)} className="min-h-12 rounded-2xl border-2 border-[#16A34A] px-4 font-bold text-[#16A34A]">
                ส่ง
              </button>
            )}
          </div>
        </div>
      </nav>

      {confirmSubmit && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-navy/40 p-4" role="dialog" aria-modal="true" aria-label="ยืนยันการส่งคำตอบ">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl">
            <p className="text-lg font-extrabold text-navy">ส่งคำตอบเลยไหม?</p>
            <p className="mt-1 text-muted">
              ตอบแล้ว {answeredCount} จาก {set.questions.length} ข้อ
              {answeredCount < set.questions.length && ` · ยังไม่ได้ตอบ ${set.questions.length - answeredCount} ข้อ`}
            </p>
            <div className="mt-5 flex gap-2">
              <button type="button" onClick={() => setConfirmSubmit(false)} className="min-h-12 flex-1 rounded-2xl bg-soft font-bold text-navy">
                กลับไปทำต่อ
              </button>
              <button type="button" onClick={submit} className="min-h-12 flex-1 rounded-2xl bg-[#16A34A] font-bold text-white">
                ส่งเลย
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Shell({ info, subject, title, children }: { info: NonNullable<ReturnType<typeof findSubject>>; subject: Subject; title: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen pb-12" style={{ background: `linear-gradient(to bottom, ${info.tint}, #FFF7E6)` }}>
      <header className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-5 sm:px-6">
        <Link href={subjectHref(subject)} aria-label="กลับไปเลือกชุดข้อสอบ" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-xl shadow-sm">
          ←
        </Link>
        <span className="text-3xl" aria-hidden>
          {info.emoji}
        </span>
        <h1 className="text-xl font-extrabold text-navy">
          {info.title.th} · {title}
        </h1>
      </header>
      <main className="mx-auto max-w-4xl px-4 sm:px-6">{children}</main>
    </div>
  );
}

function ResultView({
  set,
  attempt,
  topics,
  timeUp,
  onRetry,
}: {
  set: PrepSet;
  attempt: Attempt;
  topics: Record<string, PrepTopic>;
  timeUp: boolean;
  onRetry: () => void;
}) {
  const info = findSubject(set.subject)!;
  const pct = Math.round((attempt.score / attempt.total) * 100);
  const [filter, setFilter] = useState<"wrong" | "all">("wrong");
  const [open, setOpen] = useState<Record<number, boolean>>({});

  const topicRows = useMemo(
    () =>
      Object.entries(attempt.topics)
        .map(([id, [c, n]]) => ({ id, c, n, pct: Math.round((c / n) * 100) }))
        .sort((a, b) => a.pct - b.pct),
    [attempt.topics],
  );

  const message =
    pct >= 80 ? "เยี่ยมมาก! พร้อมสอบจริงแล้ว 🎉" : pct >= 60 ? "ดีมาก! ทบทวนหัวข้อที่พลาดอีกนิดนะ 💪" : pct >= 40 ? "มาถูกทางแล้ว ลองอ่านเฉลยแล้วทำชุดถัดไป 📘" : "ไม่เป็นไรนะ ทุกข้อที่ผิดคือสิ่งที่ได้เรียนรู้ ลองอ่านบทสรุปก่อน 🌱";

  const shown = set.questions.map((q, i) => ({ q, i })).filter(({ q, i }) => filter === "all" || !isCorrect(q, attempt.responses[i] ?? null));

  return (
    <div className="flex flex-col gap-5">
      <section className="rounded-3xl bg-white p-6 text-center shadow-sm">
        {timeUp && <p className="mb-2 rounded-full bg-[#FEF3C7] px-3 py-1 text-sm font-bold text-[#92400E]">หมดเวลาแล้ว ระบบส่งคำตอบให้อัตโนมัติ</p>}
        <p className="text-6xl font-extrabold" style={{ color: info.color }}>
          {attempt.score}
          <span className="text-2xl text-muted"> / {attempt.total}</span>
        </p>
        <p className="mt-1 text-lg font-bold text-navy">{pct}% · ใช้เวลา {fmtTime(attempt.seconds)}</p>
        <p className="mt-2 text-navy/80">{message}</p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <button type="button" onClick={onRetry} className="min-h-12 rounded-2xl bg-soft px-6 font-bold text-navy">
            ↺ ทำชุดนี้อีกครั้ง
          </button>
          {set.number < 100 && (
            <Link href={setHref(set.subject, set.number + 1)} className="flex min-h-12 items-center justify-center rounded-2xl px-6 font-bold text-white" style={{ background: info.color }}>
              ชุดถัดไป ▶
            </Link>
          )}
        </div>
      </section>

      <section className="rounded-3xl bg-white p-5 shadow-sm">
        <h3 className="mb-3 font-extrabold text-navy">คะแนนตามหัวข้อ</h3>
        <ul className="flex flex-col gap-2">
          {topicRows.map((t) => (
            <li key={t.id} className="flex items-center gap-3">
              <Link href={lessonHref(set.subject, t.id)} className="w-40 shrink-0 truncate text-sm font-semibold text-navy underline-offset-2 hover:underline sm:w-56">
                {topics[t.id]?.title.th ?? t.id}
              </Link>
              <span className="h-3 flex-1 overflow-hidden rounded-full bg-soft">
                <span className="block h-full rounded-full" style={{ width: `${t.pct}%`, background: t.pct >= 80 ? "#16A34A" : t.pct >= 50 ? "#D97706" : "#DC2626" }} />
              </span>
              <span className="w-12 text-right text-sm font-bold text-navy">
                {t.c}/{t.n}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted">กดชื่อหัวข้อเพื่ออ่านบทสรุปเนื้อหา</p>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="font-extrabold text-navy">เฉลยวิธีทำ</h3>
          <div className="flex gap-1 rounded-full bg-white p-1 shadow-sm">
            {(
              [
                ["wrong", "เฉพาะข้อที่พลาด"],
                ["all", "ทุกข้อ"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                aria-pressed={filter === id}
                className="min-h-10 rounded-full px-4 text-sm font-bold"
                style={filter === id ? { background: info.color, color: "white" } : { color: "var(--navy)" }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {shown.length === 0 && <p className="rounded-3xl bg-white p-6 text-center font-bold text-[#16A34A]">ถูกทุกข้อเลย! 🎉</p>}
        <ol className="flex flex-col gap-3">
          {shown.map(({ q, i }) => (
            <ReviewCard
              key={q.id}
              q={q}
              index={i}
              response={attempt.responses[i] ?? null}
              set={set}
              topicTitle={topics[q.topic]?.title.th}
              open={open[i] ?? filter === "wrong"}
              onToggle={() => setOpen((o) => ({ ...o, [i]: !(o[i] ?? filter === "wrong") }))}
            />
          ))}
        </ol>
      </section>
    </div>
  );
}

function ReviewCard({
  q,
  index,
  response,
  set,
  topicTitle,
  open,
  onToggle,
}: {
  q: PrepQuestion;
  index: number;
  response: Response;
  set: PrepSet;
  topicTitle?: string;
  open: boolean;
  onToggle: () => void;
}) {
  const info = findSubject(set.subject)!;
  const ok = isCorrect(q, response);
  const passage = q.passage ? set.passages?.find((p) => p.id === q.passage) : undefined;
  const yours =
    response === null || response === ""
      ? "ไม่ได้ตอบ"
      : q.kind === "choice"
        ? `${info.labels[response as number]}`
        : String(response);
  const correct = q.kind === "choice" ? `${info.labels[q.answer]}` : q.answer + (q.unit ? ` ${q.unit}` : "");

  return (
    <li className="rounded-3xl bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white" style={{ background: ok ? "#16A34A" : "#DC2626" }} aria-label={ok ? "ถูก" : "ผิด"}>
          {ok ? "✓" : "✗"}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold leading-relaxed text-navy">
            <span className="mr-1 font-extrabold">{index + 1}.</span>
            <RichText text={q.stem} />
          </p>
          {topicTitle && <p className="mt-1 text-xs font-semibold text-muted">หัวข้อ: {topicTitle}</p>}
        </div>
      </div>

      {passage && (
        <details className="mt-3 rounded-2xl bg-soft p-3 text-sm">
          <summary className="cursor-pointer font-bold text-navy">ดูบทอ่าน</summary>
          <p className="mt-2 leading-relaxed text-navy">
            <RichText text={passage.text} />
          </p>
        </details>
      )}
      {q.table && <PrepTableView table={q.table} />}
      {q.figure && <PrepFigure svg={q.figure} alt={q.figureAlt} />}

      {q.kind === "choice" && (
        <ul className="mt-3 flex flex-col gap-1.5">
          {q.options.map((opt, i) => {
            const isAns = i === q.answer;
            const isMine = response === i;
            return (
              <li
                key={i}
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm"
                style={isAns ? { background: "#DCFCE7" } : isMine ? { background: "#FEE2E2" } : { background: "var(--soft)" }}
              >
                <span className="font-bold text-navy">{info.labels[i]}.</span>
                <span className="flex-1 text-navy">
                  <RichText text={opt} />
                </span>
                {isAns && <span className="text-xs font-bold text-[#15803D]">คำตอบที่ถูก</span>}
                {isMine && !isAns && <span className="text-xs font-bold text-[#B91C1C]">ที่เลือก</span>}
              </li>
            );
          })}
        </ul>
      )}
      {q.kind === "number" && (
        <p className="mt-3 text-sm text-navy">
          คำตอบของเรา: <strong>{yours}</strong> · คำตอบที่ถูก: <strong className="text-[#15803D]">{correct}</strong>
        </p>
      )}

      <button type="button" onClick={onToggle} aria-expanded={open} className="mt-3 min-h-10 rounded-full px-4 text-sm font-bold" style={{ background: info.tint, color: info.color }}>
        {open ? "ซ่อนวิธีทำ ▲" : "ดูวิธีทำ ▼"}
      </button>
      {open && (
        <div className="mt-3 rounded-2xl border-l-4 bg-soft p-4" style={{ borderColor: info.color }}>
          <ol className="list-decimal space-y-1.5 pl-5 text-navy">
            {q.solution.map((step, i) => (
              <li key={i} className="leading-relaxed">
                <RichText text={step} />
              </li>
            ))}
          </ol>
          {q.trap && (
            <p className="mt-3 rounded-xl bg-[#FEF3C7] px-3 py-2 text-sm text-[#92400E]">
              ⚠️ <strong>กับดักที่พบบ่อย:</strong> <RichText text={q.trap} />
            </p>
          )}
          {!ok && (
            <p className="mt-2 text-sm text-muted">
              ตอบ {yours} · ที่ถูกคือ {correct}
            </p>
          )}
        </div>
      )}
    </li>
  );
}
