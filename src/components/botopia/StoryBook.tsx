"use client";

// The Story Book: every story as a cover with its progress, the card stickers collected so far (the rest are
// silhouettes with a hint) and a replay of the intros and endings of finished islands.

import Link from "next/link";
import { useState } from "react";
import { StoryDialog } from "./StoryDialog";
import { useBotopiaSave, useSoundScene } from "./ui";
import { ARCS, type Arc, type Line, type StoryCard, arcProgress, cleanStory } from "@/lib/botopia/story";
import { ISLANDS } from "@/lib/botopia/world";
import { tx, useGameLang } from "@/lib/botopia/lang";

export default function StoryBook() {
  const { save } = useBotopiaSave();
  const lang = useGameLang();
  useSoundScene("hub", "hub", false, save);
  const [open, setOpen] = useState<{ arc: Arc; card: StoryCard; have: boolean } | null>(null);
  const [play, setPlay] = useState<{ arc: Arc; lines: Line[] } | null>(null);
  if (!save) return <div className="fixed inset-0 bg-[#8fd3ff]" />;
  const st = cleanStory(save.story);
  const islandName = (id: number) => ISLANDS.find((i) => i.id === id)?.name ?? `#${id}`;

  return (
    <main className="fixed inset-0 overflow-y-auto bg-gradient-to-b from-[#ffe9b8] to-[#fff6e0] p-3 sm:p-6" lang={lang}>
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/botopia" className="flex min-h-11 items-center rounded-2xl bg-white/92 px-4 text-sm font-extrabold text-[#1d2a36] shadow-lg">
            {tx(lang, "← ลานกลาง", "← Plaza")}
          </Link>
          <h1 className="text-3xl font-extrabold text-[#1d2a36]">{tx(lang, "📖 หนังสือเรื่องราว", "📖 Story Book")}</h1>
        </div>
        {ARCS.length === 0 && <p className="mt-4 rounded-2xl bg-white/80 p-4 font-bold text-[#1d2a36]">{tx(lang, "เรื่องราวกำลังมาเร็ว ๆ นี้!", "Stories are coming soon!")}</p>}
        {ARCS.map((arc) => {
          const p = arcProgress(save, arc);
          const started = p.done > 0 || arc.islands.some((i) => st.seen.includes(i.island));
          return (
            <section key={arc.id} className={`mt-4 rounded-3xl bg-white p-4 shadow-lg ${started ? "" : "opacity-80"}`} style={{ borderLeft: `10px solid ${arc.color}` }}>
              <div className="flex items-center gap-3">
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-4xl" style={{ background: `${arc.color}22` }} aria-hidden>
                  {arc.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-xl font-extrabold text-[#1d2a36]">{tx(lang, arc.title.th, arc.title.en)}</h2>
                  <p className="text-sm font-bold text-[#4a5b6a]">{tx(lang, arc.pitch.th, arc.pitch.en)}</p>
                </div>
                <span className="shrink-0 rounded-xl px-3 py-1 text-sm font-extrabold text-white" style={{ background: arc.color }}>
                  {p.done}/{p.total} · 🃏 {p.cards}/{p.cardTotal}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
                {arc.cards.map((c) => {
                  const have = st.cards.includes(c.id);
                  const src = arc.islands.find((i) => i.card === c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setOpen({ arc, card: c, have })}
                      className="flex min-h-24 flex-col items-center justify-center rounded-2xl p-2 text-center"
                      style={{ background: have ? `${arc.color}22` : "#eef2f6", border: `3px solid ${have ? arc.color : "#d5dde5"}` }}
                    >
                      <span className="text-4xl" style={have ? undefined : { filter: "grayscale(1) brightness(0)", opacity: 0.35 }} aria-hidden>
                        {c.emoji}
                      </span>
                      <span className="mt-1 text-xs font-extrabold text-[#1d2a36]">{have ? tx(lang, c.name.th, c.name.en) : "???"}</span>
                      {!have && src && <span className="sr-only">{tx(lang, `ผ่านเกาะ ${islandName(src.island)}`, `Finish ${islandName(src.island)}`)}</span>}
                    </button>
                  );
                })}
              </div>
              {arc.islands.some((i) => st.seen.includes(i.island) || st.done.includes(i.island)) && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {arc.islands.map((i) => (
                    <div key={i.island} className="flex items-center gap-1 rounded-2xl bg-[#f4f7fb] p-1 pl-3 text-sm font-extrabold text-[#1d2a36]">
                      {islandName(i.island)}
                      {st.seen.includes(i.island) && (
                        <button type="button" onClick={() => setPlay({ arc, lines: i.intro })} className="min-h-11 rounded-xl bg-white px-3 shadow">
                          ▶ {tx(lang, "ต้นเรื่อง", "Intro")}
                        </button>
                      )}
                      {st.done.includes(i.island) && (
                        <button type="button" onClick={() => setPlay({ arc, lines: i.outro })} className="min-h-11 rounded-xl bg-white px-3 shadow">
                          ▶ {tx(lang, "ตอนจบ", "Ending")}
                        </button>
                      )}
                    </div>
                  ))}
                  {p.done === p.total && p.total > 0 && (
                    <button type="button" onClick={() => setPlay({ arc, lines: arc.finale })} className="min-h-11 rounded-2xl px-4 text-sm font-extrabold text-white" style={{ background: arc.color }}>
                      ▶ {tx(lang, "ตอนจบของเรื่อง", "The big finale")}
                    </button>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d1b2a]/55 p-3" role="dialog" aria-modal="true" onClick={() => setOpen(null)}>
          <div className="botopia-pop w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl" style={{ borderTop: `8px solid ${open.arc.color}` }} onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-3xl text-7xl" style={{ background: `${open.arc.color}22` }} aria-hidden>
              <span style={open.have ? undefined : { filter: "grayscale(1) brightness(0)", opacity: 0.35 }}>{open.card.emoji}</span>
            </div>
            <h2 className="mt-3 text-2xl font-extrabold text-[#1d2a36]">{open.have ? tx(lang, open.card.name.th, open.card.name.en) : "???"}</h2>
            <p className="mt-1 font-bold text-[#4a5b6a]">
              {open.have
                ? tx(lang, open.card.blurb.th, open.card.blurb.en)
                : (() => {
                    const src = open.arc.islands.find((i) => i.card === open.card.id);
                    return src ? tx(lang, `ผ่านเกาะ ${islandName(src.island)} เพื่อได้การ์ดนี้`, `Finish ${islandName(src.island)} to get this card`) : tx(lang, "ผ่านทุกเกาะของเรื่องนี้เพื่อได้การ์ดนี้", "Finish every island of this story to get this card");
                  })()}
            </p>
            <button type="button" onClick={() => setOpen(null)} className="mt-4 min-h-12 w-full rounded-2xl bg-[#1d2a36] text-lg font-extrabold text-white">
              {tx(lang, "ปิด", "Close")}
            </button>
          </div>
        </div>
      )}
      {play && <StoryDialog arc={play.arc} lines={play.lines} onDone={() => setPlay(null)} />}
    </main>
  );
}
