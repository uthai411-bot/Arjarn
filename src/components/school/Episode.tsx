"use client";

import { useEffect, useRef, useState } from "react";
import { TEACHERS, findCourse } from "@/lib/school/catalog";
import type { CastMember, StoryLine } from "@/lib/school/types";
import { speakLines, speakable, stopSpeaking } from "@/lib/school/voice";
import { Rich } from "./shared";
import Visual from "./Visual";

const VOICE_KEY = "ajarn.school.episodeVoice";

/**
 * The story episode that opens a level: a 2–3 minute game-world adventure told by the cast. It plays by
 * itself like a game cutscene (read aloud, or timed when the voice is off); the child can pause, tap to
 * go faster, or skip to the end.
 */
export default function Episode({ lines, courseId, cast, lang, onDone }: {
  lines: StoryLine[];
  courseId: string;
  cast: CastMember[];
  lang: "en" | "th";
  onDone: () => void;
}) {
  const t = TEACHERS[findCourse(courseId)!.family];
  const th = lang === "th";
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;
  const [started, setStarted] = useState(false);
  // `cur` is the line being played; lines 0..cur are on screen.
  const [cur, setCur] = useState(0);
  const [finished, setFinished] = useState(false);
  const [playingRaw, setPlaying] = useState(false);
  const [voice, setVoice] = useState(() => canSpeak && (typeof window === "undefined" || window.localStorage.getItem(VOICE_KEY) !== "off"));
  const token = useRef(0);
  const end = useRef<HTMLDivElement>(null);
  const done = finished;
  const playing = playingRaw && !done;
  const step = () => (cur >= lines.length - 1 ? setFinished(true) : setCur(cur + 1));

  // Play the next line: speak it (or wait a reading time), then reveal the one after.
  useEffect(() => {
    if (!playing || done) return;
    const my = ++token.current;
    const line = lines[cur];
    const last = cur >= lines.length - 1;
    let moved = false;
    const advance = () => {
      if (moved || token.current !== my) return;
      moved = true;
      if (last) setFinished(true);
      else setCur((n) => n + 1);
    };
    const ms = Math.min(6000, Math.max(1800, speakable(line.text).length * 55));
    if (voice) {
      speakLines([{ text: line.text, who: line.who, mood: line.mood }], lang, () => setTimeout(advance, 350));
      // Some devices never report the end of speech: never let the story freeze.
      const safety = setTimeout(advance, ms * 2.5 + 2000);
      return () => {
        clearTimeout(safety);
        token.current++;
      };
    }
    const id = setTimeout(advance, ms);
    return () => clearTimeout(id);
  }, [playing, cur, voice, done, lines, lang]);

  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [cur, finished]);

  const visible = started ? lines.slice(0, cur + 1) : [];

  const face = (who: string) => {
    if (who === "teacher") return { e: t.emoji, n: t.name, me: true };
    const c = cast.find((x) => x.name === who);
    return { e: c?.emoji ?? "🙂", n: who, me: false };
  };

  const toggleVoice = () => {
    const v = !voice;
    setVoice(v);
    window.localStorage.setItem(VOICE_KEY, v ? "on" : "off");
    if (!v) stopSpeaking();
  };

  if (!started)
    return (
      <section className="rounded-3xl p-6 text-center text-white shadow-md" style={{ background: `linear-gradient(135deg, ${t.color}, #1f2a44)` }}>
        <p className="text-5xl" aria-hidden>
          🎬
        </p>
        <p className="mt-2 text-2xl font-extrabold">{th ? "ตอนใหม่มาแล้ว!" : "New episode!"}</p>
        <p className="mt-1 text-white/85">{th ? `ฟังเรื่องราวประมาณ ${Math.max(2, Math.round(lines.length / 11))} นาที` : `About ${Math.max(2, Math.round(lines.length / 11))} minutes of story`}</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              setStarted(true);
              setPlaying(true);
            }}
            className="min-h-14 rounded-2xl bg-white px-8 text-lg font-extrabold shadow-md active:scale-95"
            style={{ color: t.color }}
          >
            ▶ {th ? "เริ่มเลย!" : "Play!"}
          </button>
          {canSpeak && (
            <button type="button" onClick={toggleVoice} aria-pressed={voice} className="min-h-14 rounded-2xl bg-white/15 px-5 font-extrabold text-white ring-2 ring-white/40">
              {voice ? (th ? "🔊 มีเสียง" : "🔊 Sound on") : th ? "🔇 ไม่มีเสียง" : "🔇 Sound off"}
            </button>
          )}
        </div>
      </section>
    );

  return (
    <section className="rounded-3xl bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-xs font-extrabold uppercase tracking-wide" style={{ color: t.color }}>
          🎬 {th ? "เรื่องราว" : "Episode"} · {cur + 1}/{lines.length}
        </p>
        <div className="flex gap-1.5">
          {canSpeak && (
            <button type="button" onClick={toggleVoice} aria-pressed={voice} aria-label={voice ? "Sound off" : "Sound on"} className="min-h-10 rounded-full bg-[#eef0f6] px-3 text-sm font-bold text-navy">
              {voice ? "🔊" : "🔇"}
            </button>
          )}
          {!done && (
            <>
              <button
                type="button"
                onClick={() => {
                  if (playing) {
                    token.current++;
                    stopSpeaking();
                  }
                  setPlaying(!playing);
                }}
                className="min-h-10 rounded-full px-4 text-sm font-bold text-white"
                style={{ background: t.color }}
              >
                {playing ? (th ? "⏸ พัก" : "⏸ Pause") : th ? "▶ เล่นต่อ" : "▶ Play"}
              </button>
              <button
                type="button"
                onClick={() => {
                  token.current++;
                  stopSpeaking();
                  setPlaying(false);
                  setCur(lines.length - 1);
                  setFinished(true);
                }}
                className="min-h-10 rounded-full bg-[#eef0f6] px-3 text-sm font-bold text-navy"
              >
                ⏭ {th ? "ข้าม" : "Skip"}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Tap the story to jump to the next line */}
      <div
        className="space-y-3"
        onClick={() => {
          if (!done && playing) {
            token.current++;
            stopSpeaking();
            step();
          }
        }}
      >
        {visible.map((l, i) => {
          const current = playing && i === visible.length - 1;
          if (l.who === "narrator")
            return (
              <div key={i} className="school-anim mx-auto max-w-[92%] rounded-2xl bg-[#1f2a44] px-4 py-3 text-center text-[16px] italic text-white" style={{ animation: "story-in 0.4s ease-out both", opacity: current || !playing ? 1 : 0.85 }}>
                <Rich text={l.text} lang={lang} />
                {l.show && <Visual v={l.show} lang={lang} color={t.color} />}
              </div>
            );
          const f = face(l.who);
          return (
            <div key={i} className="school-anim flex items-start gap-2.5" style={{ animation: "story-in 0.4s ease-out both" }}>
              <span
                className={`mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-[28px] transition-transform ${current ? "scale-110" : ""}`}
                style={{ background: f.me ? `${t.color}22` : "#f1f3f9", boxShadow: current ? `0 0 0 3px ${t.color}` : undefined }}
                aria-hidden
              >
                {f.e}
              </span>
              <div className="min-w-0 flex-1">
                <div className="inline-block max-w-full rounded-3xl rounded-tl-md px-4 py-2.5 text-[17px] leading-snug text-navy" style={{ background: f.me ? `${t.color}14` : "#f4f5fa" }}>
                  <p className="text-xs font-extrabold" style={{ color: f.me ? t.color : "#6b7280" }}>
                    {f.n}
                  </p>
                  <Rich text={l.text} lang={lang} />
                </div>
                {l.show && <Visual v={l.show} lang={lang} color={t.color} />}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4">
        {done && (
          <button type="button" onClick={onDone} className="school-anim min-h-14 rounded-2xl px-7 text-lg font-extrabold text-white shadow-md" style={{ background: t.color, animation: "story-in 0.4s ease-out both" }}>
            {th ? "ไปเก็บพลังความรู้กัน! ⚡" : "Power up your brain! ⚡"}
          </button>
        )}
        {!done && !playing && (
          <button type="button" onClick={step} className="min-h-12 rounded-2xl bg-[#eef0f6] px-5 font-extrabold text-navy">
            {th ? "ประโยคต่อไป ▶" : "Next line ▶"}
          </button>
        )}
      </div>
      <div ref={end} />
    </section>
  );
}
