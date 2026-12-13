"use client";

// For parents: every video used in Botopia School lessons (topic, title, channel, date checked), with
// a preview in the same in-app player the children see, so a parent can spot-check them.
import { useEffect, useState } from "react";
import { findCourse, courseTitle, gradeLabel } from "@/lib/school/catalog";
import { allTopics, loadCourse } from "@/lib/school/content";
import { loadMedia, loadMediaIndex, type MediaVideo } from "@/lib/school/media";
import { VideoModal } from "@/components/school/LessonMedia";
import { Rich } from "@/components/school/shared";

interface Row {
  courseId: string;
  topicId: string;
  topic: string;
  lang: "en" | "th";
  v: MediaVideo;
}

export default function VideoReviewList({ language }: { language: "th" | "en" }) {
  const th = language === "th";
  const [rows, setRows] = useState<Row[] | null>(null);
  const [playing, setPlaying] = useState<MediaVideo | null>(null);
  useEffect(() => {
    let live = true;
    (async () => {
      const idx = await loadMediaIndex();
      const ids = Object.keys(idx.courses).filter((id) => idx.courses[id].videos > 0);
      const out: Row[] = [];
      for (const id of ids) {
        const [media, course] = await Promise.all([loadMedia(id), loadCourse(id)]);
        const titles = new Map(course ? allTopics(course).map((t) => [t.id, t.title]) : []);
        for (const [topicId, m] of Object.entries(media))
          for (const v of m.videos ?? []) out.push({ courseId: id, topicId, topic: titles.get(topicId) ?? topicId, lang: course?.lang ?? "en", v });
      }
      if (live) setRows(out);
    })();
    return () => {
      live = false;
    };
  }, []);
  if (!rows) return <p className="text-sm text-muted">{th ? "กำลังโหลด…" : "Loading…"}</p>;
  if (!rows.length) return <p className="text-sm text-muted">{th ? "ยังไม่มีวิดีโอในบทเรียน" : "No lesson videos yet."}</p>;
  return (
    <div>
      <p className="text-xs text-muted">
        {th
          ? `วิดีโอ ${rows.length} รายการ จากช่องที่เชื่อถือได้เท่านั้น เล่นในแอปผ่าน youtube-nocookie.com (ไม่มีวิดีโอแนะนำจากช่องอื่น) ตรวจชื่อและช่องกับ YouTube แล้วตามวันที่ที่ระบุ แต่ยังไม่มีใครดูทุกคลิปจนจบ กด "ดู" เพื่อสุ่มตรวจได้`
          : `${rows.length} videos, from trusted channels only, played in the app through youtube-nocookie.com (no suggestions from other channels). Title and channel were checked with YouTube on the date shown, but nobody has watched every clip in full: tap "Preview" to spot-check.`}
      </p>
      <ul className="mt-3 space-y-2">
        {rows.map((r, i) => {
          const c = findCourse(r.courseId);
          const head = c && r.courseId !== rows[i - 1]?.courseId ? `${gradeLabel(c.grade, language)} · ${courseTitle(c, language)}` : null;
          return (
            <li key={`${r.courseId}-${r.topicId}-${r.v.id}`}>
              {head && <p className="mt-3 text-xs font-extrabold uppercase tracking-wide text-muted">{head}</p>}
              <div className="flex items-center gap-3 rounded-2xl bg-soft p-3">
                <div className="min-w-0 flex-1 text-sm text-navy">
                  <p className="font-bold">
                    <Rich text={r.topic} lang={r.lang} />
                  </p>
                  <p>
                    {r.v.title} <span className="text-muted">· {r.v.channel}</span>
                  </p>
                  <p className="text-xs text-muted">
                    {th ? "ตรวจเมื่อ" : "Checked"} {r.v.checked}
                    {r.v.minutes ? ` · ${r.v.minutes} ${th ? "นาที" : "min"}` : ""}
                  </p>
                </div>
                <button type="button" onClick={() => setPlaying(r.v)} className="min-h-11 shrink-0 rounded-full bg-white px-4 text-sm font-extrabold text-navy shadow-sm">
                  ▶ {th ? "ดู" : "Preview"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {playing && <VideoModal v={playing} ui={language} onClose={() => setPlaying(null)} />}
    </div>
  );
}
