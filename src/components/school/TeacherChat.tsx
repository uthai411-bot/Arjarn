"use client";

import { useEffect, useRef, useState } from "react";
import type { Profile } from "@/types";
import { TEACHERS, courseTitle, findCourse, teacherName } from "@/lib/school/catalog";
import type { SchoolTutorContext } from "@/lib/school/tutor-prompt";
import { getSessionMinutesElapsed } from "@/lib/storage";
import { appendTranscriptMessage, createTranscriptSession } from "@/lib/transcripts";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

const SOFT_END_MINUTES = 20;

/** Round "Ask Teacher X" button plus the chat sheet. Every chat is saved for the parent dashboard. */
export default function TeacherChat({
  profile,
  context,
  starters,
  label,
}: {
  profile: Profile;
  context: SchoolTutorContext;
  /** Suggested first messages. */
  starters: string[];
  /** Shown on the button. */
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const course = findCourse(context.courseId);
  if (!course) return null;
  const t = TEACHERS[course.family];
  const name = label ?? (profile.language !== "en" ? `ถาม ${teacherName(t, "th")}` : `Ask ${teacherName(t, "en")}`);
  return (
    <>
      {/* a round button, not a wide pill: it sits in the corner without covering the lesson or the mission cards
          (on a tablet in landscape it fits in the margin beside the page) */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={name}
        title={name}
        className="fixed bottom-4 right-4 z-40 flex h-16 w-16 items-center justify-center rounded-full border-[3px] border-white text-3xl shadow-xl active:scale-95"
        style={{ background: t.color }}
      >
        <span aria-hidden>{t.emoji}</span>
        <span aria-hidden className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-white text-sm shadow">
          💬
        </span>
      </button>
      {open && <Sheet profile={profile} context={context} starters={starters} onClose={() => setOpen(false)} />}
    </>
  );
}

function Sheet({
  profile,
  context,
  starters,
  onClose,
}: {
  profile: Profile;
  context: SchoolTutorContext;
  starters: string[];
  onClose: () => void;
}) {
  const course = findCourse(context.courseId)!;
  const t = TEACHERS[course.family];
  // the sheet's chrome follows the child; the teacher replies in whatever language the child writes
  const th = profile.language !== "en";
  const tn = teacherName(t, th ? "th" : "en");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [softEnd, setSoftEnd] = useState(false);
  const session = useRef<string | null>(null);
  const scroll = useRef<HTMLDivElement>(null);

  useEffect(() => {
    session.current = createTranscriptSession(profile.id, `School · ${course.title}${context.topic ? ` · ${context.topic}` : ""}`).id;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSoftEnd(getSessionMinutesElapsed(profile.id) >= SOFT_END_MINUTES);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scroll.current?.scrollTo({ top: scroll.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || busy) return;
    const next = [...messages, { role: "user" as const, content }];
    setMessages([...next, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    const sid = session.current;
    if (sid) appendTranscriptMessage(profile.id, sid, { role: "user", content, timestamp: new Date().toISOString() });
    if (getSessionMinutesElapsed(profile.id) >= SOFT_END_MINUTES) setSoftEnd(true);
    let reply = "";
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ school: context, profile: { age: profile.age, language: profile.language }, context: {}, messages: next }),
      });
      if (!res.ok || !res.body) throw new Error("tutor failed");
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += dec.decode(value, { stream: true });
        const snap = reply;
        setMessages((m) => [...m.slice(0, -1), { role: "assistant", content: snap }]);
      }
      if (sid && reply) appendTranscriptMessage(profile.id, sid, { role: "assistant", content: reply, timestamp: new Date().toISOString() });
    } catch {
      const msg = th
        ? `${tn} ยังตอบไม่ได้ตอนนี้ ลองใหม่อีกครั้งนะ หรือถามคุณพ่อคุณแม่ก่อนก็ได้`
        : `${tn} can't answer right now. Try again in a moment, or ask a grown-up.`;
      setMessages((m) => [...m.slice(0, -1), { role: "assistant", content: reply || msg }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/40 sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-label={tn}
        onClick={(e) => e.stopPropagation()}
        className="flex h-[88vh] w-full max-w-lg flex-col rounded-t-3xl bg-white shadow-2xl sm:h-[78vh] sm:rounded-3xl"
      >
        <header className="flex items-center justify-between border-b border-soft px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="flex h-11 w-11 items-center justify-center rounded-full text-2xl" style={{ background: `${t.color}22` }} aria-hidden>
              {t.emoji}
            </span>
            <div>
              <p className="font-extrabold text-navy">{tn}</p>
              <p className="text-xs text-muted">{context.topic || courseTitle(course, th ? "th" : "en")}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label={th ? "ปิด" : "Close"} className="flex h-11 w-11 items-center justify-center rounded-full bg-soft text-navy">
            ✕
          </button>
        </header>

        <div ref={scroll} className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          <Bubble role="assistant" color={t.color} name={tn}>
            {th
              ? `สวัสดีจ้ะ ${tn} เอง ${t.emoji} ติดตรงไหน ถามได้เลยนะ ครูจะช่วยคิดไปทีละขั้น`
              : `Hi! I'm ${tn} ${t.emoji}. Ask me anything about ${context.topic || "this course"}. I'll help you think it through, one step at a time.`}
          </Bubble>
          {messages.map((m, i) => (
            <Bubble key={i} role={m.role} color={t.color} name={m.role === "user" ? `🙋 ${profile.name}` : tn}>
              {m.role === "assistant" ? <ChatText text={m.content} /> : m.content || "…"}
            </Bubble>
          ))}
          {softEnd && (
            <p className="rounded-2xl bg-[#fff6dd] px-4 py-3 text-sm font-bold text-[#7a5a00]">
              {th ? "เรียนมาเยอะแล้ว เป็นจุดพักที่ดีนะ ไปยืดเส้นยืดสาย ดื่มน้ำ แล้วค่อยกลับมา" : "You've been learning for a while. This is a good stopping point! Stretch, drink some water, and come back later."}
            </p>
          )}
        </div>

        {messages.length === 0 && (
          <div className="flex flex-wrap gap-2 px-5 pb-2">
            {starters.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => send(s)}
                className="min-h-11 rounded-full border-2 px-4 text-sm font-bold text-navy"
                style={{ borderColor: `${t.color}66` }}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        <form
          className="flex gap-2 border-t border-soft p-3"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={1000}
            placeholder={th ? "พิมพ์คำถาม…" : "Type your question…"}
            className="min-h-12 flex-1 rounded-2xl border-2 border-soft px-4 text-base text-navy outline-none focus:border-purple"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="min-h-12 rounded-2xl px-5 font-extrabold text-white disabled:opacity-40"
            style={{ background: t.color }}
          >
            {th ? "ส่ง" : "Send"}
          </button>
        </form>
      </div>
    </div>
  );
}

/** Light formatting for teacher replies: **bold**, and no stray markdown lines (---, #, >). */
export function ChatText({ text }: { text: string }) {
  if (!text) return <>…</>;
  const lines = text
    .split("\n")
    .filter((l) => !/^\s*([-*_]\s*){3,}$/.test(l))
    .map((l) => l.replace(/^\s*#{1,6}\s+/, "").replace(/^\s*>\s?/, ""));
  return (
    <>
      {lines.join("\n").split(/(\*\*[^*\n]+\*\*)/g).map((part, i) =>
        /^\*\*[^*]+\*\*$/.test(part) ? <strong key={i}>{part.slice(2, -2)}</strong> : <span key={i}>{part}</span>,
      )}
    </>
  );
}

function Bubble({ role, color, name, children }: { role: "user" | "assistant"; color: string; name?: string; children: React.ReactNode }) {
  const mine = role === "user";
  return (
    <div className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
      {name && (
        <p className="mb-1 px-2 text-sm font-extrabold sm:text-base" style={{ color: mine ? "#1f2a44" : color }}>
          {name}
        </p>
      )}
      <div
        className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${mine ? "text-white" : "bg-soft text-navy"}`}
        style={mine ? { background: color } : undefined}
      >
        {children}
      </div>
    </div>
  );
}
