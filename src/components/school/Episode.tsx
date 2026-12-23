"use client";

import { useEffect, useRef, useState } from "react";
import { TEACHERS, findCourse } from "@/lib/school/catalog";
import type { CastMember, StoryLine } from "@/lib/school/types";
import {
  SPEEDS,
  getSpeed,
  setSpeed,
  speakLines,
  prefetchLines,
  canSpeakLang,
  speakable,
  stopSpeaking,
  PAUSE_NARRATION,
} from "@/lib/school/voice";
import Scene from "./Scene";

export const VOICE_KEY = "ajarn.school.episodeVoice";

/**
 * The story episode that opens a level: a 2–3 minute game-world adventure told by the cast. It plays by
 * itself like a game cutscene (read aloud, or timed when the voice is off); the child can pause, tap to
 * go faster, or skip to the end.
 */
export default function Episode({
  lines,
  courseId,
  cast,
  lang,
  ui = lang,
  onDone,
  autoStart = false,
  doneLabel,
  title,
}: {
  lines: StoryLine[];
  courseId: string;
  cast: CastMember[];
  /** Language of the lines (and the voice). */
  lang: "en" | "th";
  /** The child's language, for the buttons. */
  ui?: "en" | "th";
  onDone?: () => void;
  /** Skip the "New episode!" card and start playing at once (used for the ending). */
  autoStart?: boolean;
  doneLabel?: string;
  title?: string;
}) {
  const t = TEACHERS[findCourse(courseId)!.family];
  const th = ui === "th";
  const canSpeak = typeof window !== "undefined" && canSpeakLang(lang);
  const [started, setStarted] = useState(autoStart);
  const [speed, setSpd] = useState(() =>
    typeof window === "undefined" ? 1 : getSpeed(),
  );
  // `cur` is the line being played; lines 0..cur are on screen.
  const [cur, setCur] = useState(0);
  const [finished, setFinished] = useState(false);
  const [playingRaw, setPlaying] = useState(autoStart);
  const [voice, setVoice] = useState(
    () =>
      canSpeak &&
      (typeof window === "undefined" ||
        window.localStorage.getItem(VOICE_KEY) !== "off"),
  );
  const token = useRef(0);
  // a video opened: stop talking and wait for ▶
  useEffect(() => {
    const stop = () => {
      token.current++;
      setPlaying(false);
    };
    window.addEventListener(PAUSE_NARRATION, stop);
    return () => window.removeEventListener(PAUSE_NARRATION, stop);
  }, []);
  const end = useRef<HTMLDivElement>(null);
  const done = finished;
  const playing = playingRaw && !done;
  const step = () =>
    cur >= lines.length - 1 ? setFinished(true) : setCur(cur + 1);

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
    const ms =
      Math.min(6500, Math.max(1800, speakable(line.text).length * 60)) / speed;
    if (voice) {
      speakLines(
        [{ text: line.text, who: line.who, mood: line.mood }],
        lang,
        () => setTimeout(advance, 60),
      );
      prefetchLines(
        [1, 2].map((d) => lines[cur + d]).filter(Boolean).map((l) => ({ text: l.text, who: l.who, mood: l.mood })),
        lang,
      );
      // Some devices never report the end of speech: never let the story freeze.
      const safety = setTimeout(advance, ms * 2.5 + 2000);
      return () => {
        clearTimeout(safety);
        token.current++;
      };
    }
    const id = setTimeout(advance, ms);
    return () => clearTimeout(id);
  }, [playing, cur, voice, done, lines, lang, speed]);

  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [cur, finished]);

  const toggleVoice = () => {
    const v = !voice;
    setVoice(v);
    window.localStorage.setItem(VOICE_KEY, v ? "on" : "off");
    if (!v) stopSpeaking();
  };

  if (!started)
    return (
      <section
        className="rounded-3xl p-6 text-center text-white shadow-md"
        style={{ background: `linear-gradient(135deg, ${t.color}, #1f2a44)` }}
      >
        <p className="text-5xl" aria-hidden>
          🎬
        </p>
        <p className="mt-2 text-2xl font-extrabold">
          {th ? "ตอนใหม่มาแล้ว!" : "New episode!"}
        </p>
        <p className="mt-1 text-white/85">
          {th
            ? `ฟังเรื่องราวประมาณ ${Math.max(2, Math.round(lines.length / 11))} นาที`
            : `About ${Math.max(2, Math.round(lines.length / 11))} minutes of story`}
        </p>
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
            <button
              type="button"
              onClick={toggleVoice}
              aria-pressed={voice}
              className="min-h-14 rounded-2xl bg-white/15 px-5 font-extrabold text-white ring-2 ring-white/40"
            >
              {voice
                ? th
                  ? "🔊 มีเสียง"
                  : "🔊 Sound on"
                : th
                  ? "🔇 ไม่มีเสียง"
                  : "🔇 Sound off"}
            </button>
          )}
        </div>
      </section>
    );

  const changeSpeed = (d: number) => {
    const i = SPEEDS.indexOf(speed);
    const v =
      SPEEDS[Math.min(SPEEDS.length - 1, Math.max(0, (i < 0 ? 3 : i) + d))];
    setSpd(v);
    setSpeed(v);
  };
  const pause = () => {
    token.current++;
    stopSpeaking();
    setPlaying(false);
  };

  return (
    <section className="rounded-3xl bg-white p-3 shadow-sm sm:p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p
          className="text-xs font-extrabold uppercase tracking-wide"
          style={{ color: t.color }}
        >
          {title ?? `🎬 ${th ? "เรื่องราว" : "Episode"}`} · {cur + 1}/
          {lines.length}
        </p>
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

      {/* Tap the stage to jump to the next line */}
      <div
        onClick={() => {
          if (!done && playing) {
            token.current++;
            stopSpeaking();
            step();
          }
        }}
      >
        <Scene
          lines={lines}
          cur={cur}
          talking={playing}
          courseId={courseId}
          cast={cast}
          lang={lang}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {!done && (
          <>
            <button
              type="button"
              disabled={cur === 0}
              onClick={() => {
                pause();
                setCur(cur - 1);
              }}
              aria-label={th ? "บรรทัดก่อนหน้า" : "Previous line"}
              className="min-h-12 rounded-2xl bg-[#eef0f6] px-4 font-extrabold text-navy disabled:opacity-40"
            >
              ◀
            </button>
            <button
              type="button"
              onClick={() => (playing ? pause() : setPlaying(true))}
              className="min-h-12 rounded-2xl px-5 font-extrabold text-white"
              style={{ background: t.color }}
            >
              {playing ? (th ? "⏸ พัก" : "⏸ Pause") : th ? "▶ เล่นต่อ" : "▶ Play"}
            </button>
            {!playing && (
              <button
                type="button"
                onClick={step}
                className="min-h-12 rounded-2xl bg-[#eef0f6] px-4 font-extrabold text-navy"
              >
                {th ? "ถัดไป ▶" : "Next ▶"}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                pause();
                setCur(lines.length - 1);
                setFinished(true);
              }}
              className="ml-auto min-h-12 rounded-2xl bg-[#eef0f6] px-4 text-sm font-extrabold text-navy"
            >
              ⏭ {th ? "ข้าม" : "Skip"}
            </button>
          </>
        )}
        {done && (
          <>
            <button
              type="button"
              onClick={() => {
                setFinished(false);
                setCur(0);
                setPlaying(true);
              }}
              className="min-h-12 rounded-2xl bg-[#eef0f6] px-4 font-extrabold text-navy"
            >
              ↺ {th ? "ดูอีกครั้ง" : "Replay"}
            </button>
            {onDone && (
              <button
                type="button"
                onClick={onDone}
                className="school-anim min-h-14 rounded-2xl px-7 text-lg font-extrabold text-white shadow-md"
                style={{
                  background: t.color,
                  animation: "story-in 0.4s ease-out both",
                }}
              >
                {doneLabel ??
                  (th ? "ไปเก็บพลังความรู้กัน! ⚡" : "Power up your brain! ⚡")}
              </button>
            )}
          </>
        )}
      </div>
      <div ref={end} />
    </section>
  );
}
