"use client";

// "Watch and talk": the video is the centre of the level. The child gets something to look for,
// watches, answers 2–4 quick questions (never graded), then gets up and moves for a moment.
// With videos switched off, offline, or with no video for the level, the mission and questions still play.

import { useEffect, useState } from "react";
import type { Watch } from "@/lib/school/types";
import { loadMedia, type MediaVideo } from "@/lib/school/media";
import { tx } from "@/lib/i18n";
import { VideoModal } from "./LessonMedia";
import { ReadAloud, Rich } from "./shared";

/** A fixed shuffle per question, so the right answer is not always in the same place. */
export function order(seed: string, n: number): number[] {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const out = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = (h >>> 16) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// The mission is framed differently from level to level, so it never feels like the same screen twice in a row.
const MISSIONS = [
  { icon: "🔎", th: "ภารกิจนักสืบ", en: "Detective mission" },
  { icon: "🚀", th: "ภารกิจนักบินอวกาศ", en: "Astronaut mission" },
  { icon: "🗺️", th: "ภารกิจล่าสมบัติ", en: "Treasure mission" },
  { icon: "🤖", th: "ช่วยหุ่นยนต์หน่อย", en: "Help the robot" },
  { icon: "👀", th: "ภารกิจตาเหยี่ยว", en: "Eagle-eye mission" },
  { icon: "🎤", th: "คุณคือนักข่าว", en: "You are the reporter" },
  { icon: "🧪", th: "ภารกิจนักทดลอง", en: "Scientist mission" },
];

export default function WatchTalk({
  watch,
  courseId,
  topicId,
  lang,
  ui,
  color,
  videos: videosOn,
  onDone,
}: {
  watch: Watch;
  courseId: string;
  topicId: string;
  lang: "th" | "en";
  ui: "th" | "en";
  color: string;
  videos: boolean;
  onDone: () => void;
}) {
  const [videos, setVideos] = useState<MediaVideo[]>([]);
  const [playing, setPlaying] = useState<MediaVideo | null>(null);
  const [seen, setSeen] = useState<string[]>([]);
  /** -1 = the mission page; then one page per question; then the move break. */
  const [at, setAt] = useState(-1);
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    let live = true;
    if (videosOn && navigator.onLine) loadMedia(courseId).then((m) => live && setVideos(m[topicId]?.videos ?? []));
    return () => {
      live = false;
    };
  }, [courseId, topicId, videosOn]);

  const next = () => {
    setPicked(null);
    setAt((n) => n + 1);
  };
  const big = "min-h-14 w-full rounded-2xl px-5 text-lg font-extrabold shadow-md active:scale-[0.98]";
  const q = at >= 0 ? watch.questions[at] : undefined;
  const frame = MISSIONS[(Number(topicId.replace(/\D/g, "")) || 0) % MISSIONS.length];

  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm">
      {at === -1 && (
        <div className="space-y-4 text-center">
          <p className="text-5xl" aria-hidden>
            {frame.icon}
          </p>
          <p className="font-extrabold" style={{ color }}>
            {tx(ui, frame.th, frame.en)}
          </p>
          <div className="text-lg font-bold text-navy">
            <Rich text={watch.mission} lang={lang} />
          </div>
          <ReadAloud text={String(watch.mission)} lang={lang} ui={ui} />
          {videos.map((v, i) => (
            <button key={v.id} type="button" className={`${big} py-2 text-white`} style={{ background: color }} onClick={() => setPlaying(v)}>
              {seen.includes(v.id) ? "✓" : "▶"} {tx(ui, "ดูวิดีโอ", "Watch video")}
              {videos.length > 1 ? ` ${i + 1}` : ""}
              <span className="block text-xs font-bold opacity-90">
                {v.title.split(" | ")[0]} · {v.channel}
                {v.minutes ? ` · ${Math.max(1, Math.round(v.minutes))} ${tx(ui, "นาที", "min")}` : ""}
              </span>
            </button>
          ))}
          <button type="button" className={`${big} bg-soft text-navy`} onClick={next}>
            {seen.length ? tx(ui, "ดูแล้ว! มาคุยกัน →", "I watched! Let's talk →") : videos.length ? tx(ui, "ข้ามวิดีโอ →", "Skip the video →") : tx(ui, "พร้อมแล้ว →", "Ready →")}
          </button>
        </div>
      )}

      {q && (
        <div className="space-y-3">
          <p className="text-sm font-extrabold" style={{ color }}>
            💬 {at + 1}/{watch.questions.length}
          </p>
          <div className="text-xl font-extrabold text-navy">
            <Rich text={q.ask} lang={lang} />
          </div>
          <ReadAloud text={String(q.ask)} lang={lang} ui={ui} />
          {order(`${courseId}${topicId}${q.ask}`, q.options.length).map((i) => (
            <button
              key={i}
              type="button"
              disabled={picked === q.answer}
              onClick={() => setPicked(i)}
              className={`${big} border-2 text-left text-navy ${
                picked === i ? (i === q.answer ? "border-[#2cc767] bg-[#e6f9ed]" : "border-[#f2a23a] bg-[#fff3e0]") : "border-transparent bg-soft"
              }`}
            >
              <Rich text={q.options[i]} lang={lang} />
            </button>
          ))}
          {picked !== null && (
            <div role="status" className="rounded-2xl bg-[#fff8e1] px-4 py-3 text-base font-bold text-navy">
              <Rich text={picked === q.answer ? q.yes : q.no} lang={lang} />
            </div>
          )}
          {picked === q.answer && (
            <button type="button" className={`${big} text-white`} style={{ background: color }} onClick={next}>
              {tx(ui, "ต่อไป →", "Next →")}
            </button>
          )}
        </div>
      )}

      {at === watch.questions.length && (
        <div className="space-y-4 text-center">
          <p className="animate-bounce text-5xl" aria-hidden>
            🤸
          </p>
          <p className="font-extrabold" style={{ color }}>
            {tx(ui, "ลุกขึ้นขยับตัวกัน!", "Get up and move!")}
          </p>
          <div className="text-lg font-bold text-navy">
            <Rich text={watch.move} lang={lang} />
          </div>
          <ReadAloud text={String(watch.move)} lang={lang} ui={ui} />
          <button type="button" className={`${big} text-white`} style={{ background: color }} onClick={onDone}>
            {tx(ui, "เสร็จแล้ว ไปต่อ! →", "Done, let's go! →")}
          </button>
        </div>
      )}

      {playing && (
        <VideoModal
          v={playing}
          ui={ui}
          onClose={() => {
            setSeen((x) => [...x, playing.id]);
            setPlaying(null);
          }}
        />
      )}
    </section>
  );
}
