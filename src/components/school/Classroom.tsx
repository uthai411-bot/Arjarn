"use client";

import { useEffect, useRef, useState } from "react";
import type { Profile } from "@/types";
import { TEACHERS, findCourse } from "@/lib/school/catalog";
import type { Band } from "@/lib/school/game";
import type { SchoolTutorContext } from "@/lib/school/tutor-prompt";
import type { Beat, CastMember, RichText } from "@/lib/school/types";
import { getSessionMinutesElapsed } from "@/lib/storage";
import { type VoiceStyle, getVoiceStyle, setVoiceStyle, speak as say, speakLines, stopSpeaking } from "@/lib/school/voice";
import { appendTranscriptMessage, createTranscriptSession } from "@/lib/transcripts";
import { Rich } from "./shared";
import Visual from "./Visual";

type Ask = Extract<Beat, { ask: RichText }>;
type Line = Extract<Beat, { text: RichText }>;
type Msg = { role: "user" | "assistant"; content: string };
/** Extra lines the child added by talking to the teacher, shown after beat `after`. */
type Extra = Msg & { after: number };

function beatText(b: Beat): string {
  if ("part" in b) return `— ${b.part} —`;
  if ("ask" in b) return `${b.who}: ${b.ask}`;
  return `${b.who}: ${b.text}`;
}

/**
 * The cartoon class. The teacher and the cast teach the topic as a conversation the child steps through
 * one line at a time. Quick check-in questions are never graded. After each part the child can ask for it
 * another way, and "Ask the teacher" is always there (answers come from the AI teacher, logged for parents).
 */
export default function Classroom({ beats, courseId, cast, lang, profile, context, onDone }: {
  beats: Beat[];
  courseId: string;
  cast: CastMember[];
  lang: "en" | "th";
  band: Band;
  profile: Profile;
  context: SchoolTutorContext;
  onDone: () => void;
}) {
  const course = findCourse(courseId)!;
  const t = TEACHERS[course.family];
  const th = lang === "th";
  /** Beats on screen after revealing from k: up to and including the next question, or to the end of the part. */
  const upTo = (k: number) => {
    for (let j = k; j < beats.length; j++) {
      if (j > k && "part" in beats[j]) return j;
      if ("ask" in beats[j]) return j + 1;
    }
    return beats.length;
  };
  const [shown, setShown] = useState(() => upTo(0));
  const [picked, setPicked] = useState<Record<number, number[]>>({});
  const [extras, setExtras] = useState<Extra[]>([]);
  const [chat, setChat] = useState<Msg[]>([]);
  const [asking, setAsking] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [voice, setVoice] = useState(false);
  const [okParts, setOkParts] = useState<Record<number, boolean>>({});
  const session = useRef<string | null>(null);
  const end = useRef<HTMLDivElement>(null);

  const last = shown - 1;
  const cur = beats[last];
  const isAsk = (b: Beat): b is Ask => "ask" in b;
  const solved = (i: number) => isAsk(beats[i]) && (picked[i] ?? []).includes((beats[i] as Ask).answer);
  const waitingAnswer = isAsk(cur) && !solved(last);
  // End of a part: the next beat starts a new part, or the class is over.
  const partEnd = !waitingAnswer && (shown === beats.length || "part" in beats[shown]);
  const finished = shown === beats.length;

  // Only rendered in the browser (the level page waits for the profile), so localStorage is safe here.
  const [style, setStyle] = useState<VoiceStyle>(() => (typeof window === "undefined" ? "streamer" : getVoiceStyle()));
  const speak = (text: string) => say(text, lang, undefined, style);

  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [shown, extras.length, picked, asking]);
  const spoken = useRef(0);
  useEffect(() => {
    if (!voice) {
      spoken.current = shown;
      return;
    }
    const fresh = beats.slice(Math.min(spoken.current, shown - 1), shown).filter((b): b is Line | Ask => !("part" in b));
    spoken.current = shown;
    speakLines(
      fresh.map((b) => ("ask" in b ? { text: b.ask, who: b.who, mood: b.mood ?? "curious" } : { text: b.text, who: b.who, mood: b.mood })),
      lang,
      undefined,
      style,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, voice]);

  const next = () => setShown((n) => upTo(n));

  const choose = (i: number, opt: number) => {
    const b = beats[i] as Ask;
    setPicked((p) => ({ ...p, [i]: [...(p[i] ?? []), opt] }));
    const right = opt === b.answer;
    if (voice) say(right ? b.yes : b.no, lang, undefined, style);
    // Right answer: carry on with the page (unless the part ends here).
    if (right && i === shown - 1 && i + 1 < beats.length && !("part" in beats[i + 1])) setTimeout(() => setShown(upTo(i + 1)), 700);
  };

  /** Sends a message to the AI teacher; the reply streams in as a new bubble after the current beat. */
  const talk = async (content: string, shownText?: string) => {
    const after = last;
    const nextChat: Msg[] = [...chat, { role: "user", content }];
    setChat(nextChat);
    setExtras((e) => [...e, { after, role: "user", content: shownText ?? content }, { after, role: "assistant", content: "" }]);
    setBusy(true);
    if (!session.current) session.current = createTranscriptSession(profile.id, `School class · ${course.title} · ${context.topic}`).id;
    appendTranscriptMessage(profile.id, session.current, { role: "user", content, timestamp: new Date().toISOString() });
    let reply = "";
    const put = (text: string) =>
      setExtras((e) => {
        const copy = e.slice();
        copy[copy.length - 1] = { after, role: "assistant", content: text };
        return copy;
      });
    try {
      const lesson = beats.slice(0, shown).map(beatText).join("\n");
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ school: { ...context, lesson }, profile: { age: profile.age, language: profile.language }, context: {}, messages: nextChat }),
      });
      if (!res.ok || !res.body) throw new Error("tutor failed");
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += dec.decode(value, { stream: true });
        put(reply);
      }
      setChat((c) => [...c, { role: "assistant", content: reply }]);
      appendTranscriptMessage(profile.id, session.current, { role: "assistant", content: reply, timestamp: new Date().toISOString() });
      if (voice) speak(reply);
    } catch {
      put(reply || (th ? `${t.name}ยังตอบไม่ได้ตอนนี้ ลองใหม่อีกครั้งนะ` : `${t.name} can't answer right now. Try again in a moment.`));
    } finally {
      setBusy(false);
    }
  };

  const explainAgain = (partStart: number) => {
    const partTitle = "part" in beats[partStart] ? (beats[partStart] as { part: string }).part : context.topic ?? "";
    talk(
      th
        ? `ยังงงอยู่ ช่วยอธิบายเรื่อง "${partTitle}" อีกแบบหนึ่ง ง่าย ๆ ด้วยตัวอย่างใหม่ แล้วถามให้หนูลองตอบ 1 ข้อ`
        : `I'm still a bit stuck. Please explain "${partTitle}" another way, simply, with a new example, then ask me one question to try.`,
      th ? "🤔 อธิบายอีกแบบได้ไหม?" : "🤔 Can you explain it another way?",
    );
  };

  const partStartOf = (i: number) => {
    for (let k = i; k >= 0; k--) if ("part" in beats[k]) return k;
    return 0;
  };

  const face = (who: string) => {
    if (who === "teacher") return { e: t.emoji, n: t.name, me: true };
    if (who === "narrator") return { e: "📖", n: "", me: false };
    const c = cast.find((x) => x.name === who);
    return { e: c?.emoji ?? "🙂", n: who, me: false };
  };

  const bubble = (who: string, text: string, i: number, show?: Line["show"]) => {
    const f = face(who);
    if (who === "narrator")
      return (
        <div key={i} className="school-anim mx-auto max-w-[90%] rounded-2xl bg-[#fff6dd] px-4 py-2.5 text-center text-[16px] italic text-[#5c4300]" style={{ animation: "story-in 0.35s ease-out both" }}>
          <Rich text={text} lang={lang} />
          {show && <Visual v={show} lang={lang} color={t.color} />}
        </div>
      );
    return (
      <div key={i} className="school-anim flex items-start gap-2.5" style={{ animation: "story-in 0.35s ease-out both" }}>
        <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-2xl" style={{ background: f.me ? `${t.color}22` : "#f1f3f9" }} aria-hidden>
          {f.e}
        </span>
        <div className="min-w-0 flex-1">
          <div className="inline-block max-w-full rounded-3xl rounded-tl-md px-4 py-2.5 text-[17px] leading-snug text-navy" style={{ background: f.me ? `${t.color}14` : "#f4f5fa" }}>
            <p className="text-xs font-extrabold" style={{ color: f.me ? t.color : "#6b7280" }}>
              {f.n}
            </p>
            <Rich text={text} lang={lang} />
          </div>
          {show && <Visual v={show} lang={lang} color={t.color} />}
        </div>
      </div>
    );
  };

  const childBubble = (text: string, key: string) => (
    <div key={key} className="flex justify-end">
      <div className="max-w-[80%] rounded-3xl rounded-tr-md px-4 py-2.5 text-[16px] font-bold text-white" style={{ background: t.color }}>
        {text}
      </div>
    </div>
  );

  const teacherReply = (text: string, key: string) => (
    <div key={key} className="flex items-start gap-2.5">
      <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-2xl" style={{ background: `${t.color}22` }} aria-hidden>
        {t.emoji}
      </span>
      <div className="max-w-[85%] whitespace-pre-wrap rounded-3xl rounded-tl-md px-4 py-2.5 text-[16px] leading-snug text-navy" style={{ background: `${t.color}14` }}>
        <p className="text-xs font-extrabold" style={{ color: t.color }}>
          {t.name}
        </p>
        {text.replace(/\*\*/g, "").replace(/^\s*([-*_]\s*){3,}$/gm, "") || "…"}
      </div>
    </div>
  );

  const parts = beats.filter((b) => "part" in b).length;
  const partNo = beats.slice(0, shown).filter((b) => "part" in b).length;

  return (
    <section className="rounded-3xl bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-extrabold uppercase tracking-wide" style={{ color: t.color }}>
          ⚡ {th ? "เก็บพลังความรู้" : "Level up"}
          {parts > 0 && ` · ${Math.max(partNo, 1)}/${parts}`}
        </p>
        {typeof window !== "undefined" && "speechSynthesis" in window && (
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (voice) stopSpeaking();
                setVoice(!voice);
              }}
              aria-pressed={voice}
              className="min-h-10 rounded-full px-4 text-sm font-bold"
              style={voice ? { background: t.color, color: "white" } : { background: "#eef0f6", color: "#1f2a44" }}
            >
              🔊 {voice ? (th ? "อ่านให้ฟังอยู่" : "Reading aloud") : th ? "อ่านให้ฟัง" : "Read to me"}
            </button>
            <button
              type="button"
              onClick={() => {
                const n: VoiceStyle = style === "streamer" ? "calm" : "streamer";
                setStyle(n);
                setVoiceStyle(n);
                say(n === "streamer" ? (th ? "เย้! มาเรียนกันแบบมันส์ ๆ เลย!" : "Yo! Let's goooo! Learning time!") : th ? "อ่านแบบสบาย ๆ นะ" : "Okay, nice and calm.", lang, undefined, n);
              }}
              aria-label={style === "streamer" ? "Voice: streamer. Tap for calm" : "Voice: calm. Tap for streamer"}
              className="min-h-10 rounded-full bg-[#eef0f6] px-3 text-sm font-bold text-navy"
            >
              {style === "streamer" ? "🎮" : "😌"}
            </button>
          </div>
        )}
      </div>

      <div className="space-y-3">
        {beats.slice(0, shown).map((b, i) => {
          const out = [];
          if ("part" in b)
            out.push(
              <p key={i} className="school-anim pt-2 text-center text-sm font-extrabold uppercase tracking-wide" style={{ color: t.color, animation: "story-in 0.35s ease-out both" }}>
                <Rich text={b.part} lang={lang} />
              </p>,
            );
          else if ("ask" in b) {
            const tries = picked[i] ?? [];
            const ok = tries.includes(b.answer);
            out.push(bubble(b.who, b.ask, i, b.show));
            out.push(
              <div key={`${i}o`} className="flex flex-wrap justify-end gap-2 pl-12">
                {b.options.map((o, k) => {
                  const tried = tries.includes(k);
                  const right = k === b.answer;
                  return (
                    <button
                      key={k}
                      type="button"
                      disabled={ok || tried}
                      onClick={() => choose(i, k)}
                      className="min-h-12 rounded-2xl px-5 text-[17px] font-extrabold shadow-sm ring-2 transition active:scale-95"
                      style={
                        tried && right
                          ? { background: "#1c9a55", color: "white", ["--tw-ring-color" as string]: "#1c9a55" }
                          : tried
                            ? { background: "#f3f4f7", color: "#a3a9b6", ["--tw-ring-color" as string]: "#e5e7eb", textDecoration: "line-through" }
                            : { background: "white", color: "#1f2a44", ["--tw-ring-color" as string]: `${t.color}55`, opacity: ok ? 0.5 : 1 }
                      }
                    >
                      <Rich text={o} lang={lang} />
                    </button>
                  );
                })}
              </div>,
            );
            for (const k of tries) out.push(teacherReply(k === b.answer ? `✅ ${b.yes}` : `💭 ${b.no}`, `${i}r${k}`));
          } else out.push(bubble(b.who, b.text, i, b.show));
          for (const [k, x] of extras.entries()) if (x.after === i) out.push(x.role === "user" ? childBubble(x.content, `x${k}`) : teacherReply(x.content, `x${k}`));
          return out;
        })}
      </div>

      {/* controls */}
      <div className="mt-4 space-y-2">
        {asking && (
          <form
            className="flex gap-2 rounded-2xl bg-white p-2 shadow-lg ring-2"
            style={{ ["--tw-ring-color" as string]: `${t.color}44` }}
            onSubmit={(e) => {
              e.preventDefault();
              const q = input.trim();
              if (!q || busy) return;
              if (getSessionMinutesElapsed(profile.id) >= 20) {
                setExtras((x) => [...x, { after: last, role: "assistant", content: th ? "เรียนมานานแล้ว พักสักหน่อยนะ ดื่มน้ำ ยืดเส้นยืดสาย แล้วค่อยกลับมาเรียนต่อ 😊" : "You've been learning for a while. This is a good stopping point! Have a stretch and some water, then come back. 😊" }]);
              }
              setInput("");
              talk(q);
            }}
          >
            <input
              autoFocus
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={300}
              placeholder={th ? `พิมพ์คำถามถึง${t.name}...` : `Type your question for ${t.name}...`}
              className="min-h-12 min-w-0 flex-1 rounded-xl bg-soft px-3 text-[16px] text-navy outline-none"
            />
            <button type="submit" disabled={busy || !input.trim()} className="min-h-12 rounded-xl px-4 font-extrabold text-white disabled:opacity-50" style={{ background: t.color }}>
              {busy ? "…" : th ? "ถาม" : "Ask"}
            </button>
          </form>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {partEnd && !okParts[partStartOf(last)] ? (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setOkParts((p) => ({ ...p, [partStartOf(last)]: true }));
                  if (finished) onDone();
                  else next();
                }}
                className="min-h-14 rounded-2xl px-6 text-lg font-extrabold text-white shadow-md active:scale-[0.98]"
                style={{ background: t.color }}
              >
                {finished ? (th ? "เข้าใจแล้ว! ไปทำควิซกัน →" : "Got it! Quiz time →") : th ? "เข้าใจแล้ว หน้าต่อไป ▶" : "Got it! Next page ▶"}
              </button>
              <button type="button" disabled={busy} onClick={() => explainAgain(partStartOf(last))} className="min-h-12 rounded-2xl bg-white px-4 text-[15px] font-extrabold text-navy shadow-sm ring-2 ring-[#e2e5ee]">
                {th ? "🤔 อธิบายอีกแบบ" : "🤔 Explain another way"}
              </button>
            </>
          ) : finished ? (
            <button type="button" onClick={onDone} className="min-h-14 rounded-2xl px-6 text-lg font-extrabold text-white shadow-md" style={{ background: t.color }}>
              {th ? "ไปทำควิซกัน →" : "Quiz time →"}
            </button>
          ) : (
            <button
              type="button"
              disabled={waitingAnswer || busy}
              onClick={next}
              className="min-h-14 min-w-32 rounded-2xl px-7 text-lg font-extrabold text-white shadow-md transition active:scale-[0.98] disabled:opacity-40"
              style={{ background: t.color }}
            >
              {waitingAnswer ? (th ? "เลือกคำตอบก่อน ☝️" : "Pick an answer ☝️") : th ? "ต่อ ▶" : "Next ▶"}
            </button>
          )}
          <button
            type="button"
            onClick={() => setAsking(!asking)}
            aria-expanded={asking}
            className="min-h-12 rounded-2xl bg-white px-4 text-[15px] font-extrabold text-navy shadow-sm ring-2 ring-[#e2e5ee]"
          >
            ✋ {th ? `ถาม${t.name}` : `Ask ${t.name}`}
          </button>
        </div>
      </div>
      <div ref={end} />
    </section>
  );
}
