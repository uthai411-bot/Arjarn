"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Profile } from "@/types";
import { TEACHERS, findCourse, teacherName } from "@/lib/school/catalog";
import type { Band } from "@/lib/school/game";
import type { SchoolTutorContext } from "@/lib/school/tutor-prompt";
import type { Beat, CastMember, Mood, RichText, StoryLine } from "@/lib/school/types";
import { soloLearner } from "@/lib/mode";
import { pastBreak } from "@/lib/session-break";
import {
  SPEEDS,
  getSpeed,
  setSpeed,
  speak as say,
  speakLines,
  prefetchLines,
  canSpeakLang,
  speakable,
  stopSpeaking,
  PAUSE_NARRATION,
} from "@/lib/school/voice";
import {
  appendTranscriptMessage,
  createTranscriptSession,
} from "@/lib/transcripts";
import { Rich } from "./shared";
import { order } from "./WatchTalk";

// A question whose words point at an option by its place ("the last option", "ข้อแรก") keeps its written order.
const POSITIONAL = /\b(first|second|third|fourth|last|top|bottom|middle) (option|one|answer|choice|button)\b|ข้อแรก|ข้อสุดท้าย|ข้อที่(หนึ่ง|สอง|สาม|สี่)|ตัวเลือก(แรก|สุดท้าย|ที่)/i;
import Scene from "./Scene";
import { VOICE_KEY } from "./Episode";
import { readPos, savePos } from "@/lib/school/resume";

type Ask = Extract<Beat, { ask: RichText }>;
type Msg = { role: "user" | "assistant"; content: string };

function beatText(b: Beat): string {
  if ("part" in b) return `— ${b.part} —`;
  if ("ask" in b) return `${b.who}: ${b.ask}`;
  return `${b.who}: ${b.text}`;
}

/**
 * The cartoon class ("Level up" pages). The teacher (left) and a student (right) talk on a stage, one line
 * at a time, playing by itself like the story. It stops at quick check-in questions (never graded) and at
 * the end of each page, where the child taps to go on or asks for it another way. "Ask the teacher" is
 * always there (answers come from the AI teacher and are logged for parents).
 */
export default function Classroom({
  beats,
  courseId,
  cast,
  lang,
  profile,
  context,
  onDone,
  sticky = false,
  posId,
}: {
  beats: Beat[];
  courseId: string;
  cast: CastMember[];
  lang: "en" | "th";
  band: Band;
  profile: Profile;
  context: SchoolTutorContext;
  onDone: () => void;
  /** Teacher-led classes: the board (passage, table, working) stays up until the next board or the next page, so a question can point at it. */
  sticky?: boolean;
  /** Remember the line the class is on (this tab only), so a reload does not send the child back to the start. */
  posId?: string;
}) {
  const course = findCourse(courseId)!;
  const t = TEACHERS[course.family];
  // buttons and the child's own questions follow the child; the lesson lines keep `lang`
  const th = profile.language !== "en";
  const tn = teacherName(t, th ? "th" : "en");
  const canSpeak = typeof window !== "undefined" && canSpeakLang(lang);

  // The stage shows lines only; page titles become the header.
  const lines: StoryLine[] = useMemo(() => {
    let board: StoryLine["show"];
    return beats.map((b): StoryLine => {
      if ("part" in b) {
        board = undefined;
        return { who: "narrator", text: b.part };
      }
      if (b.show) board = b.show;
      const show = b.show ?? (sticky ? board : undefined);
      return "ask" in b
        ? { who: b.who, text: b.ask, mood: b.mood ?? "curious", show }
        : { who: b.who, text: b.text, mood: b.mood, show };
    });
  }, [beats, sticky]);
  const first = beats.findIndex((b) => !("part" in b));
  const [cur, setCur] = useState(() => {
    const start = Math.max(0, first);
    if (!posId || typeof window === "undefined") return start;
    const p = readPos(posId);
    return p !== null && p > start && p < beats.length - 1 && !("part" in beats[p]) ? p : start;
  });
  useEffect(() => {
    if (posId) savePos(posId, cur);
  }, [posId, cur]);
  const [playing, setPlaying] = useState(true);
  const [breakNote, setBreakNote] = useState(false);
  useEffect(() => {
    const stop = () => {
      token.current++;
      setPlaying(false);
    };
    window.addEventListener(PAUSE_NARRATION, stop);
    return () => window.removeEventListener(PAUSE_NARRATION, stop);
  }, []);
  const [picked, setPicked] = useState<Record<number, number[]>>({});
  const [feedback, setFeedback] = useState<{
    at: number;
    text: string;
    ok: boolean;
  } | null>(null);
  const [voice, setVoice] = useState(
    () => canSpeak && window.localStorage.getItem(VOICE_KEY) !== "off",
  );
  const [speed, setSpd] = useState(() =>
    typeof window === "undefined" ? 1 : getSpeed(),
  );
  const [chat, setChat] = useState<Msg[]>([]);
  const [talkView, setTalkView] = useState<{
    at: number;
    q: string;
    a: string;
  } | null>(null);
  const [asking, setAsking] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const session = useRef<string | null>(null);
  const token = useRef(0);

  const beat = beats[cur];
  const isAsk = (b: Beat): b is Ask => "ask" in b;
  const solved = isAsk(beat) && (picked[cur] ?? []).includes(beat.answer);
  const waiting = isAsk(beat) && !solved;
  const nextIsPart = cur + 1 >= beats.length || "part" in beats[cur + 1];
  const atPageEnd = nextIsPart && !waiting;
  const finished = cur + 1 >= beats.length && !waiting;
  let partStart = -1;
  for (let k = cur; k >= 0; k--)
    if ("part" in beats[k]) {
      partStart = k;
      break;
    }
  const parts = beats.filter((b) => "part" in b).length;
  const partNo = beats.slice(0, cur + 1).filter((b) => "part" in b).length;
  const partTitle =
    partStart >= 0 ? (beats[partStart] as { part: string }).part : "";

  /** Move to the next line; jump over a page title straight to its first line. */
  const forward = () => {
    token.current++;
    stopSpeaking();
    setFeedback(null);
    setTalkView(null);
    setCur((n) => {
      let k = n + 1;
      while (k < beats.length && "part" in beats[k]) k++;
      return Math.min(k, beats.length - 1);
    });
  };

  // Auto-play: speak (or wait a reading time), then go on until a question or the end of the page.
  useEffect(() => {
    if (!playing) return;
    const my = ++token.current;
    const line = lines[cur];
    let moved = false;
    const after = () => {
      if (moved || token.current !== my) return;
      moved = true;
      if ("ask" in beats[cur]) {
        setPlaying(false); // wait for an answer (a right answer moves on by itself)
        return;
      }
      if (cur + 1 >= beats.length || "part" in beats[cur + 1]) {
        setPlaying(false); // end of the page
        return;
      }
      forward();
    };
    const ms =
      Math.min(6500, Math.max(1800, speakable(line.text).length * 60)) / speed;
    if (voice) {
      speakLines(
        [{ text: line.text, who: line.who, mood: line.mood }],
        lang,
        () => setTimeout(after, 60),
      );
      // the next lines (and the answers to a question) are fetched while this one plays: no gap
      const ahead: { text: string; who?: string; mood?: Mood }[] = [1, 2].map((d) => lines[cur + d]).filter(Boolean).map((l) => ({ text: l.text, who: l.who, mood: l.mood }));
      const b0 = beats[cur];
      if ("ask" in b0) ahead.push({ text: b0.yes }, { text: b0.no });
      prefetchLines(ahead, lang);
      const safety = setTimeout(after, ms * 2.5 + 2000);
      return () => clearTimeout(safety);
    }
    const id = setTimeout(after, ms);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, cur, voice, speed]);

  useEffect(() => () => stopSpeaking(), []);

  const choose = (opt: number) => {
    const b = beat as Ask;
    const at = cur;
    setPicked((p) => ({ ...p, [at]: [...(p[at] ?? []), opt] }));
    const right = opt === b.answer;
    setFeedback({ at, text: right ? `✅ ${b.yes}` : `💭 ${b.no}`, ok: right });
    token.current++;
    stopSpeaking();
    if (!right) {
      if (voice) say(b.no, lang);
      return;
    }
    const my = token.current;
    const goOn = () => {
      if (token.current !== my) return;
      if (at + 1 >= beats.length || "part" in beats[at + 1]) setPlaying(false);
      else {
        forward();
        setPlaying(true);
      }
    };
    setPlaying(false);
    if (voice) {
      say(b.yes, lang, () => setTimeout(goOn, 60));
      setTimeout(goOn, 9000);
    } else setTimeout(goOn, Math.max(1800, b.yes.length * 55) / speed);
  };

  /** Sends a message to the AI teacher; the reply streams into a card under the stage. */
  const talk = async (content: string, shownText?: string) => {
    token.current++;
    stopSpeaking();
    setPlaying(false);
    const at = cur;
    const q = shownText ?? content;
    const nextChat: Msg[] = [...chat, { role: "user", content }];
    setChat(nextChat);
    setTalkView({ at, q, a: "" });
    setBusy(true);
    if (!session.current)
      session.current = createTranscriptSession(
        profile.id,
        `School class · ${course.title} · ${context.topic}`,
      ).id;
    appendTranscriptMessage(profile.id, session.current, {
      role: "user",
      content,
      timestamp: new Date().toISOString(),
    });
    let reply = "";
    const put = (a: string) => setTalkView({ at, q, a });
    try {
      const lesson = beats
        .slice(0, cur + 1)
        .map(beatText)
        .join("\n");
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          school: { ...context, lesson },
          profile: { age: profile.age, language: profile.language },
          context: {},
          messages: nextChat,
        }),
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
      appendTranscriptMessage(profile.id, session.current, {
        role: "assistant",
        content: reply,
        timestamp: new Date().toISOString(),
      });
      if (voice) say(reply.replace(/\*\*/g, ""), lang);
    } catch {
      put(
        reply ||
          (th
            ? `${tn} ยังตอบไม่ได้ตอนนี้ ลองใหม่อีกครั้งนะ`
            : `${t.name} can't answer right now. Try again in a moment.`),
      );
    } finally {
      setBusy(false);
    }
  };

  const explainAgain = () =>
    talk(
      th
        ? `ยังงงอยู่ ช่วยอธิบายเรื่อง "${partTitle}" อีกแบบหนึ่ง ง่าย ๆ ด้วยตัวอย่างใหม่ แล้วถามให้หนูลองตอบ 1 ข้อ`
        : `I'm still a bit stuck. Please explain "${partTitle}" another way, simply, with a new example, then ask me one question to try.`,
      th ? "🤔 อธิบายอีกแบบได้ไหม?" : "🤔 Can you explain it another way?",
    );

  const nextPage = () => {
    if (finished) {
      stopSpeaking();
      onDone();
      return;
    }
    forward();
    setPlaying(true);
  };

  const changeSpeed = (d: number) => {
    const i = SPEEDS.indexOf(speed);
    const v =
      SPEEDS[Math.min(SPEEDS.length - 1, Math.max(0, (i < 0 ? 3 : i) + d))];
    setSpd(v);
    setSpeed(v);
  };
  const toggleVoice = () => {
    const v = !voice;
    setVoice(v);
    window.localStorage.setItem(VOICE_KEY, v ? "on" : "off");
    if (!v) stopSpeaking();
  };

  // What the stage shows: the current line, or the teacher's reply to the child's answer.
  const stageLines: StoryLine[] =
    feedback && feedback.at === cur
      ? lines.map((l, i) =>
          i === cur
            ? {
                who: "teacher",
                text: feedback.text,
                mood: feedback.ok ? "excited" : "calm",
                show: l.show,
              }
            : l,
        )
      : lines;
  const tries = picked[cur] ?? [];
  const ring = (c: string) => ({ ["--tw-ring-color" as string]: c });

  return (
    <section className="rounded-3xl bg-white p-3 shadow-sm sm:p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p
            className="text-xs font-extrabold uppercase tracking-wide"
            style={{ color: t.color }}
          >
            ⚡ {th ? "เก็บพลังความรู้" : "Level up"}
            {parts > 0 && ` · ${Math.max(partNo, 1)}/${parts}`}
          </p>
          {partTitle && (
            <p className="text-sm font-extrabold text-navy">
              <Rich text={partTitle} lang={lang} />
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {canSpeak && voice && (
            <span className="flex items-center rounded-full bg-[#eef0f6] text-sm font-bold text-navy">
              <button
                type="button"
                onClick={() => changeSpeed(-1)}
                aria-label={th ? "ช้าลง" : "Slower"}
                className="min-h-10 px-2.5"
              >
                🐢
              </button>
              <span className="min-w-9 text-center text-xs">
                {speed.toFixed(1)}x
              </span>
              <button
                type="button"
                onClick={() => changeSpeed(1)}
                aria-label={th ? "เร็วขึ้น" : "Faster"}
                className="min-h-10 px-2.5"
              >
                🐇
              </button>
            </span>
          )}
          {canSpeak && (
            <button
              type="button"
              onClick={toggleVoice}
              aria-pressed={voice}
              aria-label={voice ? (th ? "ปิดเสียง" : "Sound off") : th ? "เปิดเสียง" : "Sound on"}
              className="min-h-10 rounded-full bg-[#eef0f6] px-3 text-sm font-bold text-navy"
            >
              {voice ? "🔊" : "🔇"}
            </button>
          )}
        </div>
      </div>

      <Scene
        lines={stageLines}
        cur={cur}
        talking={playing}
        courseId={courseId}
        cast={cast}
        lang={lang}
      />

      {/* Check-in question: answer buttons under the stage */}
      {isAsk(beat) && (
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {/* shown in a fixed shuffled order, so the right answer is not always the first button */}
          {(POSITIONAL.test(`${beat.ask} ${beat.yes ?? ""} ${beat.no ?? ""}`) ? beat.options.map((_, i) => i) : order(`${courseId}/${cur}/${beat.ask}`, beat.options.length)).map((k) => {
            const o = beat.options[k];
            const tried = tries.includes(k);
            const right = k === beat.answer;
            return (
              <button
                key={k}
                type="button"
                data-option
                disabled={solved || tried}
                onClick={() => choose(k)}
                className="min-h-14 min-w-20 rounded-2xl px-5 text-lg font-extrabold shadow-sm ring-2 transition active:scale-95"
                style={
                  tried && right
                    ? {
                        background: "#1c9a55",
                        color: "white",
                        ...ring("#1c9a55"),
                      }
                    : tried
                      ? {
                          background: "#f3f4f7",
                          color: "#a3a9b6",
                          textDecoration: "line-through",
                          ...ring("#e5e7eb"),
                        }
                      : {
                          background: "white",
                          color: "#1f2a44",
                          opacity: solved ? 0.5 : 1,
                          ...ring(`${t.color}55`),
                        }
                }
              >
                <Rich text={o} lang={lang} />
              </button>
            );
          })}
        </div>
      )}

      {/* The child's own question and the AI teacher's answer */}
      {talkView && talkView.at === cur && (
        <div className="mt-3 space-y-2">
          <div className="flex flex-col items-end">
            <p className="mb-1 mr-2 text-sm font-extrabold text-navy sm:text-base">
              🙋 {th ? `${profile.name} ถาม` : `${profile.name} asks`}
            </p>
            <div
              className="max-w-[85%] rounded-3xl rounded-tr-md px-4 py-2.5 text-[16px] font-bold text-white"
              style={{ background: t.color }}
            >
              {talkView.q}
            </div>
          </div>
          <div
            className="whitespace-pre-wrap rounded-3xl rounded-tl-md px-4 py-3 text-[16px] leading-snug text-navy"
            style={{ background: `${t.color}14` }}
          >
            <p className="text-sm font-extrabold sm:text-base" style={{ color: t.color }}>
              {tn}
            </p>
            {talkView.a
              .replace(/\*\*/g, "")
              .replace(/^\s*([-*_]\s*){3,}$/gm, "") || "…"}
          </div>
        </div>
      )}

      {breakNote && (
        <p className="mt-2 rounded-2xl bg-[#fff6dd] px-4 py-3 text-sm font-bold text-[#7a5a00]">
          {th ? "เรียนมานานแล้ว เป็นจุดพักที่ดีนะ ไปยืดเส้นยืดสาย ดื่มน้ำ แล้วค่อยกลับมาเรียนต่อ 😊" : "You've been learning for a while. This is a good stopping point! Have a stretch and some water, then come back. 😊"}
        </p>
      )}

      {asking && (
        <form
          className="mt-3 flex gap-2 rounded-2xl bg-white p-2 shadow-lg ring-2"
          style={ring(`${t.color}44`)}
          onSubmit={(e) => {
            e.preventDefault();
            const q = input.trim();
            if (!q || busy) return;
            setInput("");
            // a gentle suggestion only (the parent sets the time): the teacher still answers
            setBreakNote(pastBreak(profile.id));
            talk(q);
          }}
        >
          <input
            autoFocus
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={300}
            placeholder={
              th
                ? `พิมพ์คำถามถึง ${tn}...`
                : `Type your question for ${t.name}...`
            }
            className="min-h-12 min-w-0 flex-1 rounded-xl bg-soft px-3 text-[16px] text-navy outline-none"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="min-h-12 rounded-xl px-4 font-extrabold text-white disabled:opacity-50"
            style={{ background: t.color }}
          >
            {busy ? "…" : th ? "ถาม" : "Ask"}
          </button>
        </form>
      )}

      {/* controls */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {atPageEnd && !playing ? (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={nextPage}
              className="school-anim min-h-14 rounded-2xl px-6 text-lg font-extrabold text-white shadow-md active:scale-[0.98]"
              style={{
                background: t.color,
                animation: "story-in 0.35s ease-out both",
              }}
            >
              {finished
                ? th
                  ? "เข้าใจแล้ว! ไปทำควิซกัน →"
                  : "Got it! Quiz time →"
                : th
                  ? "เข้าใจแล้ว หน้าต่อไป ▶"
                  : "Got it! Next page ▶"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={explainAgain}
              className="min-h-12 rounded-2xl bg-white px-4 text-[15px] font-extrabold text-navy shadow-sm ring-2 ring-[#e2e5ee]"
            >
              {th ? "🤔 อธิบายอีกแบบ" : "🤔 Explain another way"}
            </button>
          </>
        ) : waiting ? (
          <p className="px-1 text-[15px] font-extrabold text-navy">
            {th ? "เลือกคำตอบก่อนนะ ☝️" : "Pick an answer ☝️"}
          </p>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                if (playing) {
                  token.current++;
                  stopSpeaking();
                  setPlaying(false);
                } else setPlaying(true);
              }}
              className="min-h-12 rounded-2xl px-5 font-extrabold text-white"
              style={{ background: t.color }}
            >
              {playing ? (th ? "⏸ พัก" : "⏸ Pause") : th ? "▶ เล่นต่อ" : "▶ Play"}
            </button>
            {!playing && !atPageEnd && (
              <button
                type="button"
                onClick={forward}
                className="min-h-12 rounded-2xl bg-[#eef0f6] px-4 font-extrabold text-navy"
              >
                {th ? "ถัดไป ▶" : "Next ▶"}
              </button>
            )}
          </>
        )}
        {!soloLearner() && <button
          type="button"
          onClick={() => setAsking(!asking)}
          aria-expanded={asking}
          className="ml-auto min-h-12 rounded-2xl bg-white px-4 text-[15px] font-extrabold text-navy shadow-sm ring-2 ring-[#e2e5ee]"
        >
          ✋ {th ? `ถาม ${tn}` : `Ask ${tn}`}
        </button>}
      </div>
    </section>
  );
}
