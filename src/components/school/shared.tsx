"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { Profile } from "@/types";
import { getActiveProfile } from "@/lib/storage";
import { type SchoolRecord, loadSchool } from "@/lib/school/progress";
import { RichText as PrepRichText, PrepLangContext } from "@/components/prep/RichText";
import type { LessonBlock, RichText as RT } from "@/lib/school/types";

/** The active child profile and their School record, loaded after mount (localStorage). */
export function useSchool() {
  const [state, setState] = useState<{ profile: Profile | null; rec: SchoolRecord; ready: boolean }>({
    profile: null,
    rec: { topics: {}, checks: {} },
    ready: false,
  });
  const reload = useCallback(() => {
    const profile = getActiveProfile();
    setState({ profile, rec: loadSchool(profile?.id), ready: true });
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reload();
  }, [reload]);
  return { ...state, reload };
}

export function Page({ back, backLabel, kicker, title, children, color = "#5B4FCF" }: {
  back: string;
  backLabel: string;
  kicker?: ReactNode;
  title: ReactNode;
  children: ReactNode;
  color?: string;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#EEF2FF] to-[#FFF7E6] pb-28">
      <header className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-5 sm:px-6">
        <Link href={back} aria-label={backLabel} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-xl shadow-sm">
          ←
        </Link>
        <div className="min-w-0">
          {kicker && (
            <p className="truncate text-xs font-bold uppercase tracking-wide" style={{ color }}>
              {kicker}
            </p>
          )}
          <h1 className="text-2xl font-extrabold leading-tight text-navy">{title}</h1>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 sm:px-6">{children}</main>
    </div>
  );
}

export function NoProfile() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-5xl">🏫</p>
      <p className="text-lg font-bold text-navy">Pick who is learning first.</p>
      <Link href="/" className="min-h-12 rounded-2xl bg-purple px-6 py-3 font-extrabold text-white">
        Choose a profile
      </Link>
    </div>
  );
}

export function Rich({ text, lang, className }: { text: RT; lang: "en" | "th"; className?: string }) {
  return (
    <PrepLangContext.Provider value={lang}>
      <PrepRichText text={text} className={className} />
    </PrepLangContext.Provider>
  );
}

export function Bar({ value, color }: { value: number; color: string }) {
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#e8ebf2]" role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full transition-[width]" style={{ width: `${Math.round(value * 100)}%`, background: color }} />
    </div>
  );
}

/** Plain text of lesson blocks, for read-aloud and for the teacher's context. */
export function lessonText(blocks: LessonBlock[]): string {
  const strip = (s: string) => s.replace(/\[\[(-?\d+ )?([\w.-]+)\/([\w.]+)\]\]/g, (_, w, n, d) => `${w ?? ""}${n}/${d}`).replace(/\*\*|__/g, "").replace(/_{3,}/g, "___");
  return blocks
    .map((b) => {
      switch (b.type) {
        case "text":
        case "tip":
        case "think":
          return strip(b.text);
        case "example":
          return `${strip(b.title)}\n${b.steps.map(strip).join("\n")}`;
        case "terms":
          return b.terms.map((t) => `${strip(t.term)}: ${strip(t.meaning)}`).join("\n");
        case "table":
          return [b.table.header, ...b.table.rows].map((r) => r.map(strip).join(" | ")).join("\n");
        case "figure":
          return b.alt;
      }
    })
    .join("\n\n");
}

/** Read text aloud with the browser's speech voice (no network). */
export function ReadAloud({ text, lang }: { text: string; lang: "en" | "th" }) {
  const [on, setOn] = useState(false);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  if (typeof window !== "undefined" && !("speechSynthesis" in window)) return null;
  return (
    <button
      type="button"
      onClick={() => {
        const s = window.speechSynthesis;
        if (on) {
          s.cancel();
          setOn(false);
          return;
        }
        s.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = lang === "th" ? "th-TH" : "en-GB";
        u.rate = 0.92;
        u.onend = () => setOn(false);
        u.onerror = () => setOn(false);
        s.speak(u);
        setOn(true);
      }}
      className="flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-bold text-navy shadow-sm"
    >
      <span aria-hidden>{on ? "⏹" : "🔊"}</span>
      {on ? (lang === "th" ? "หยุดอ่าน" : "Stop") : lang === "th" ? "อ่านให้ฟัง" : "Read to me"}
    </button>
  );
}
