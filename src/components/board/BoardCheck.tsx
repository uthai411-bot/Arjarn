"use client";

// "Ask the teacher to check my working": sends the board (one small picture) and the question to the
// subject teacher, shows the reply, and saves both in the child's transcript for the parent, with a
// thumbnail of the board. The expected answer travels only to the server's system prompt.

import { useState } from "react";
import type { Profile } from "@/types";
import type { SchoolTutorContext } from "@/lib/school/tutor-prompt";
import { CHECKS_PER_QUESTION, IMAGE_CHECKS_PER_CHILD_DAY } from "@/lib/api/board-check";
import { type CheckLog, type CheckTurn, checkLog, hasWork, loadBoard, setCheckLog } from "@/lib/board/store";
import { boardPicture } from "@/lib/board/render";
import { checksToday, countCheck, saveThumb } from "@/lib/board/thumbs";
import { appendTranscriptMessage, createTranscriptSession } from "@/lib/transcripts";
import { ChatText } from "@/components/school/TeacherChat";

export interface CheckTarget {
  /** Question id sent to the server (per-question limit). */
  qid: string;
  question: string;
  /** The child's answer as text ("" if none yet). */
  answer: string;
  /** For the teacher's system prompt only. */
  expected: string;
  solution: string[];
}

export type CheckPersona = { school: SchoolTutorContext } | { prep: { subject: string; lang: "th" | "en" } };

const L = {
  en: {
    ask: (n: string) => `Ask ${n} to check my working`,
    left: (k: number) => `${k} check${k === 1 ? "" : "s"} left`,
    sent: "My working (board picture sent)",
    sentTyped: "My typed working",
    myAnswer: "My answer",
    empty: "Write your working on the board first, then I can check it! ✏️",
    perQuestion: `That's all ${CHECKS_PER_QUESTION} teacher checks for this question. Have one more go yourself; you can do it!`,
    perDay: "That's all the teacher checks for today. Great effort! More tomorrow. 🌙",
    resting: "The teacher is resting right now. Try again later, or ask a grown-up to help.",
    tooBig: "Your board is too big to send. Try clearing the extra drawing and send again.",
    failed: (n: string) => `${n} can't check right now. Try again in a moment, or ask a grown-up.`,
    checking: "Checking…",
    privacy: "Your board is sent to the teacher only when you press the button. Your grown-ups can see the check.",
    topic: "Working check",
  },
  th: {
    ask: (n: string) => `ให้ ${n} ตรวจวิธีทำ`,
    left: (k: number) => `ตรวจได้อีก ${k} ครั้ง`,
    sent: "วิธีทำของหนู (ส่งรูปกระดานแล้ว)",
    sentTyped: "วิธีทำที่พิมพ์",
    myAnswer: "คำตอบ",
    empty: "เขียนวิธีทำบนกระดานก่อนนะ แล้วครูจะช่วยตรวจให้ ✏️",
    perQuestion: `ข้อนี้ให้ครูตรวจครบ ${CHECKS_PER_QUESTION} ครั้งแล้ว ลองทำเองอีกครั้งนะ ทำได้แน่นอน!`,
    perDay: "วันนี้ให้ครูตรวจครบแล้ว เก่งมาก! พรุ่งนี้มาตรวจกันใหม่นะ 🌙",
    resting: "ตอนนี้ครูพักอยู่ ลองใหม่ทีหลังนะ หรือขอให้ผู้ใหญ่ช่วยก่อนก็ได้",
    tooBig: "กระดานใหญ่เกินกว่าจะส่งได้ ลองลบส่วนที่ไม่ใช้แล้วส่งใหม่นะ",
    failed: (n: string) => `${n} ยังตรวจไม่ได้ตอนนี้ ลองใหม่อีกครั้งนะ หรือถามผู้ใหญ่ก่อนก็ได้`,
    checking: "กำลังตรวจ…",
    privacy: "รูปกระดานจะส่งให้ครูก็ต่อเมื่อกดปุ่มนี้เท่านั้น และผู้ปกครองดูการตรวจนี้ได้",
    topic: "ตรวจวิธีทำ",
  },
};

export default function BoardCheck({
  boardKey,
  ui,
  profile,
  persona,
  teacher,
  target,
  topicLabel,
}: {
  boardKey: string;
  ui: "en" | "th";
  profile: Profile | null;
  persona: CheckPersona;
  teacher: { name: string; emoji: string; color: string };
  target: CheckTarget;
  /** For the transcript title, e.g. "Grade 6 Maths · Fractions". */
  topicLabel: string;
}) {
  const t = L[ui];
  const [log, setLog] = useState<CheckLog>(() => checkLog(boardKey));
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const put = (l: CheckLog) => {
    setCheckLog(boardKey, l);
    setLog(l);
  };

  const left = Math.max(0, CHECKS_PER_QUESTION - log.attempts);

  const run = async () => {
    if (busy) return;
    setNote(null);
    const b = loadBoard(boardKey);
    if (!hasWork(b)) return setNote(t.empty);
    if (log.attempts >= CHECKS_PER_QUESTION) return setNote(t.perQuestion);
    if (profile && checksToday(profile.id) >= IMAGE_CHECKS_PER_CHILD_DAY) return setNote(t.perDay);
    const pic = boardPicture(b.strokes);
    const typed = b.typed.trim();
    if (!pic && !typed) return setNote(t.empty);
    setBusy(true);

    const lines = [pic ? `✏️ ${t.sent}` : `⌨️ ${t.sentTyped}`];
    if (target.answer) lines.push(`${t.myAnswer}: ${target.answer}`);
    if (typed) lines.push(typed);
    const userText = lines.join("\n");
    const thumbId = pic && profile ? saveThumb(profile.id, pic.thumb) : "";
    let sid = log.sid;
    if (profile && !sid) sid = createTranscriptSession(profile.id, `${t.topic} · ${topicLabel}`).id;
    const now = () => new Date().toISOString();
    if (profile && sid) appendTranscriptMessage(profile.id, sid, { role: "user", content: userText, timestamp: now(), ...(thumbId ? { board: thumbId } : {}) });

    const history = log.turns.map((x) => ({ role: x.role, content: x.content }));
    const mine: CheckTurn = { role: "user", content: userText, ...(thumbId ? { board: thumbId } : {}), ...(pic ? { img: pic.thumb } : {}) };
    const attempt = log.attempts + 1;
    let turns: CheckTurn[] = [...log.turns, mine, { role: "assistant", content: "" }];
    put({ sid, turns, attempts: attempt });

    let reply = "";
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...persona,
          profile: profile ? { age: profile.age, language: profile.language } : { age: 11, language: ui },
          context: {},
          messages: history,
          check: { ...target, typed, attempt, image: pic?.full ?? null },
        }),
      });
      if (!res.ok || !res.body) {
        const why = ((await res.json().catch(() => ({}))) as { error?: string }).error ?? "";
        throw new Error(why || "failed");
      }
      if (profile) countCheck(profile.id);
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += dec.decode(value, { stream: true });
        turns = [...turns.slice(0, -1), { role: "assistant", content: reply }];
        put({ sid, turns, attempts: attempt });
      }
      if (profile && sid && reply) appendTranscriptMessage(profile.id, sid, { role: "assistant", content: reply, timestamp: now() });
    } catch (e) {
      const why = e instanceof Error ? e.message : "";
      const msg =
        why === "question_checks_used"
          ? t.perQuestion
          : why === "daily_checks_used"
            ? t.perDay
            : /daily_limit|monthly_budget|plan_daily_limit|limit/.test(why)
              ? t.resting
              : why === "image_too_big" || why === "too_big"
                ? t.tooBig
                : t.failed(teacher.name);
      // a refused check is not used up (unless the server says this question's checks are used)
      const used = why === "question_checks_used" ? CHECKS_PER_QUESTION : reply ? attempt : attempt - 1;
      turns = reply ? [...turns.slice(0, -1), { role: "assistant", content: reply }] : turns.slice(0, -2);
      put({ sid, turns, attempts: used });
      if (why === "daily_checks_used" && profile) for (let i = checksToday(profile.id); i < IMAGE_CHECKS_PER_CHILD_DAY; i++) countCheck(profile.id);
      if (!reply) setNote(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-3 rounded-2xl border-2 p-3" style={{ borderColor: `${teacher.color}55` }}>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={run}
          disabled={busy || left === 0}
          className="flex min-h-14 items-center gap-2 rounded-2xl px-5 text-base font-extrabold text-white shadow-md active:scale-[0.98] disabled:opacity-50"
          style={{ background: teacher.color }}
        >
          <span className="text-2xl" aria-hidden>
            {teacher.emoji}
          </span>
          {busy ? t.checking : t.ask(teacher.name)}
        </button>
        <span className="text-sm font-bold text-muted">{t.left(left)}</span>
      </div>
      <p className="mt-2 text-xs text-muted">{t.privacy}</p>
      {note && <p className="mt-3 rounded-2xl bg-[#fff6dd] px-4 py-3 text-[15px] font-bold text-[#6b4f00]">{note}</p>}
      {log.turns.length > 0 && (
        <div className="mt-3 flex flex-col gap-3" aria-live="polite">
          {log.turns.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="flex flex-col items-end gap-1">
                {m.img && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.img} alt={t.sent} className="max-h-40 rounded-xl border border-[#dfe3ec] bg-white" />
                )}
                <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2 text-[15px] text-white" style={{ background: teacher.color }}>
                  {m.content}
                </p>
              </div>
            ) : (
              <div key={i} className="flex flex-col items-start">
                <p className="mb-1 px-2 text-sm font-extrabold" style={{ color: teacher.color }}>
                  {teacher.emoji} {teacher.name}
                </p>
                <div className="max-w-[90%] whitespace-pre-wrap rounded-2xl bg-soft px-4 py-2.5 text-[15px] leading-relaxed text-navy">
                  <ChatText text={m.content} />
                </div>
              </div>
            ),
          )}
        </div>
      )}
    </div>
  );
}
