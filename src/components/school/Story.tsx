"use client";

import { useState } from "react";
import type { Profile } from "@/types";
import { soloLearner, storageKey } from "@/lib/mode";
import { TEACHERS, findCourse, teacherName } from "@/lib/school/catalog";
import { type Band, playful, themeById } from "@/lib/school/game";
import type { CastMember, StoryLine } from "@/lib/school/types";
import { appendTranscriptMessage, createTranscriptSession } from "@/lib/transcripts";
import { Rich } from "./shared";

const RETELL_KEY = "ajarn.school.retell.v1";

function readCache(): Record<string, string> {
  try {
    return JSON.parse(window.localStorage.getItem(storageKey(RETELL_KEY)) ?? "{}") as Record<string, string>;
  } catch {
    return {};
  }
}

function writeCache(key: string, text: string) {
  try {
    const all = readCache();
    all[key] = text;
    // Keep the cache small: the 60 newest retellings.
    const keys = Object.keys(all);
    for (const k of keys.slice(0, Math.max(0, keys.length - 60))) delete all[k];
    window.localStorage.setItem(storageKey(RETELL_KEY), JSON.stringify(all));
  } catch {
    /* storage full: retelling just isn't kept */
  }
}

/** Face and display name for a story speaker. */
function speaker(who: string, courseId: string, cast: CastMember[]) {
  const t = TEACHERS[findCourse(courseId)!.family];
  if (who === "teacher") return { face: t.emoji, name: t.name, teacher: true };
  if (who === "narrator") return { face: "📖", name: "", teacher: false };
  const c = cast.find((x) => x.name === who);
  return { face: c?.emoji ?? "🙂", name: who, teacher: false };
}

/**
 * A level's story (hook or ending). Younger bands get comic speech bubbles that pop in one by one;
 * older bands get a plain "case file" card.
 */
export function StoryPanel({ lines, courseId, cast, lang, band, title }: {
  lines: StoryLine[];
  courseId: string;
  cast: CastMember[];
  lang: "en" | "th";
  band: Band;
  title: string;
}) {
  const color = TEACHERS[findCourse(courseId)!.family].color;
  if (!playful(band))
    return (
      <section className="rounded-3xl border-l-8 bg-white p-5 shadow-sm" style={{ borderColor: color }}>
        <p className="text-xs font-extrabold uppercase tracking-wide" style={{ color }}>
          {title}
        </p>
        <div className="mt-2 space-y-2 text-[16px] leading-relaxed text-navy">
          {lines.map((l, i) => {
            const s = speaker(l.who, courseId, cast);
            return (
              <p key={i}>
                {s.name && <span className="font-extrabold">{s.name}: </span>}
                <Rich text={l.text} lang={lang} />
              </p>
            );
          })}
        </div>
      </section>
    );
  const big = band === "little";
  return (
    <section className="rounded-3xl bg-white p-4 shadow-sm sm:p-5">
      <p className="text-xs font-extrabold uppercase tracking-wide" style={{ color }}>
        {title}
      </p>
      <div className="mt-3 space-y-3">
        {lines.map((l, i) => {
          const s = speaker(l.who, courseId, cast);
          const narrator = l.who === "narrator";
          return (
            <div
              key={i}
              className={`school-anim flex items-end gap-3 ${narrator ? "justify-center" : ""}`}
              style={{ animation: `story-in 0.45s ease-out ${i * 0.55}s both` }}
            >
              {!narrator && (
                <span
                  className={`flex shrink-0 items-center justify-center rounded-full ${big ? "h-14 w-14 text-3xl" : "h-11 w-11 text-2xl"}`}
                  style={{ background: s.teacher ? `${color}22` : "#f1f3f9" }}
                  aria-hidden
                >
                  {s.face}
                </span>
              )}
              <div
                className={`rounded-3xl px-4 py-3 leading-snug text-navy ${big ? "text-[19px]" : "text-[16px]"} ${narrator ? "bg-[#fff6dd] italic" : "rounded-bl-md"}`}
                style={narrator ? undefined : { background: s.teacher ? `${color}14` : "#f4f5fa" }}
              >
                {s.name && <p className="text-xs font-extrabold not-italic" style={{ color: s.teacher ? color : "#6b7280" }}>{s.name}</p>}
                <Rich text={l.text} lang={lang} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/**
 * Buttons that ask the subject teacher to retell the hook in one of the child's favourite themes.
 * Retellings are cached per level and theme, so replaying costs nothing; each one is saved to the
 * parent-visible transcripts like any other AI message.
 */
export function RetellButtons({ profile, themes, courseId, topicId, topicTitle, hook, lang }: {
  profile: Profile;
  themes: string[];
  courseId: string;
  topicId: string;
  topicTitle: string;
  hook: StoryLine[];
  lang: "en" | "th";
}) {
  const [text, setText] = useState<{ theme: string; body: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const th = profile.language !== "en"; // the buttons follow the child; the story keeps `lang`
  const picks = themes.map(themeById).filter(Boolean).slice(0, 3) as NonNullable<ReturnType<typeof themeById>>[];
  if (!picks.length) return null;
  const course = findCourse(courseId)!;
  const t = TEACHERS[course.family];

  const ask = async (themeId: string) => {
    const key = `${profile.id}|${courseId}|${topicId}|${themeId}`;
    const cached = readCache()[key];
    if (cached) return setText({ theme: themeId, body: cached });
    setBusy(themeId);
    setError(false);
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          school: { courseId, topic: topicTitle, retell: { theme: themeId, story: hook.map((l) => `${l.who}: ${l.text}`).join("\n") } },
          profile: { age: profile.age, language: profile.language },
          context: {},
          messages: [{ role: "user", content: th ? "เล่าเรื่องนี้ในธีมที่ฉันชอบหน่อย" : "Please tell this story in my favourite theme." }],
        }),
      });
      // The tutor route streams plain text.
      const body = (await res.text()).trim();
      if (!res.ok || !body) throw new Error("no reply");
      writeCache(key, body);
      const sid = createTranscriptSession(profile.id, `School story · ${course.title} · ${topicTitle}`).id;
      appendTranscriptMessage(profile.id, sid, { role: "user", content: `Retell the story with: ${themeById(themeId)?.en}`, timestamp: new Date().toISOString() });
      appendTranscriptMessage(profile.id, sid, { role: "assistant", content: body, timestamp: new Date().toISOString() });
      setText({ theme: themeId, body });
    } catch {
      setError(true);
    } finally {
      setBusy(null);
    }
  };

  // retelling uses the AI teacher, which needs a family account
  if (soloLearner()) return null;
  return (
    <div className="mt-3">
      <p className="text-sm font-bold text-muted">{th ? `ให้ ${teacherName(t, "th")} เล่าใหม่ในธีมที่ชอบ:` : `Ask ${teacherName(t, "en")} to tell it with your favourite things:`}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {picks.map((p) => (
          <button
            key={p.id}
            type="button"
            disabled={!!busy}
            onClick={() => ask(p.id)}
            className="flex min-h-12 items-center gap-2 rounded-full bg-white px-4 font-bold text-navy shadow-sm ring-2 ring-[#e2e5ee] disabled:opacity-60"
          >
            <span aria-hidden>{busy === p.id ? "⏳" : p.emoji}</span>
            {th ? p.th : p.en}
          </button>
        ))}
      </div>
      {error && <p className="mt-2 text-sm font-bold text-[#b42318]">{th ? "ตอนนี้เล่าไม่ได้ ลองใหม่อีกครั้งนะ" : `${teacherName(t, "en")} can't tell it right now. Try again in a moment.`}</p>}
      {text && (
        <div className="school-anim mt-3 rounded-3xl bg-[#fff6dd] p-4 text-[16px] leading-relaxed text-[#4a3700]" style={{ animation: "story-in 0.4s ease-out both" }}>
          <p className="mb-1 text-xs font-extrabold uppercase">
            {themeById(text.theme)?.emoji} {th ? themeById(text.theme)?.th : themeById(text.theme)?.en}
          </p>
          {text.body.split("\n").filter((l) => l.trim()).map((l, i) => {
            const m = /^\s*\**([^:*]{1,24})\**\s*:\s*(.+)$/.exec(l);
            const who = m?.[1].trim();
            const narr = !m || /^(narrator|ผู้เล่า|ผู้บรรยาย)$/i.test(who ?? "");
            const body = (m ? m[2] : l).replace(/\*\*/g, "");
            return (
              <p key={i} className={`mt-1 ${narr ? "italic" : ""}`}>
                {!narr && <span className="font-extrabold not-italic">{who}: </span>}
                {body}
              </p>
            );
          })}
        </div>
      )}
    </div>
  );
}
