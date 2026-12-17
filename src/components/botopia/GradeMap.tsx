"use client";

// The Grade Map: the whole curriculum on one scrolling page. Bands are sections, every grade is a card
// with its islands in play order (open, Side Trail, locked, coming soon or done) and a pulsing
// "You are here" on the island the child is on. Tapping an island shows its 5 levels with Play buttons.
// Opened from the Plaza (🗺️ button or a Grade Gate) as /botopia/map?grade=G4 (&island=3 opens that island).

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Modal, StarRow, gradeLabel, tagLabel, useBotopiaSave, useSoundScene } from "./ui";
import { tx, useGameLang, type Lang } from "@/lib/botopia/lang";
import { sfx } from "@/lib/botopia/sound";
import { BANDS, GRADES } from "@/lib/botopia/curriculum";
import { ISLANDS, islandReady } from "@/lib/botopia/world";
import type { IslandStateKind } from "@/lib/botopia/progress";
import { type BotopiaSave, continueLevel, islandStars, levelOpen, lockedHint, pathOf, planOf } from "@/lib/botopia/save";
import { useAccess } from "@/lib/account/access";
import { can } from "@/lib/account/membership";
import MembersLock from "@/components/account/MembersLock";

const STATE_TEXT: Record<IslandStateKind, { th: string; en: string }> = {
  done: { th: "เสร็จแล้ว ✓", en: "Done ✓" },
  open: { th: "เปิดแล้ว", en: "Open" },
  side: { th: "ทางแยก", en: "Side trail" },
  locked: { th: "ล็อกอยู่", en: "Locked" },
  soon: { th: "เร็วๆ นี้", en: "Coming soon" },
};
const stateText = (lang: Lang, k: IslandStateKind) => tx(lang, STATE_TEXT[k].th, STATE_TEXT[k].en);

export default function GradeMap({ grade, island }: { grade?: string; island?: number }) {
  const router = useRouter();
  const lang = useGameLang();
  const { save } = useBotopiaSave();
  const access = useAccess();
  useSoundScene("hub", "hub", false, save);
  const [sheet, setSheet] = useState<number | null>(island && ISLANDS[island - 1] ? island : null);
  const loaded = save !== null;

  // jump to the grade asked for (a Grade Gate), else to the grade the child is in now
  useEffect(() => {
    if (!loaded || !save) return;
    const cur = pathOf(save).current;
    const g = GRADES.some((x) => x.id === grade) ? grade : cur ? ISLANDS[cur - 1].gradeId : planOf(save).startGrade;
    document.getElementById(`grade-${g}`)?.scrollIntoView({ block: "start" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  if (!save) return <div className="fixed inset-0 bg-[#8fd3ff]" />;
  const path = pathOf(save);
  const plan = planOf(save);
  const next = continueLevel(save);

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-[#8fd3ff] to-[#d9f1ff]" lang={lang}>
      <main className="absolute inset-0 overflow-y-auto p-3 pb-16 sm:p-6">
        <div className="mx-auto max-w-5xl">
          <div className="sticky top-0 z-10 -mx-3 flex flex-wrap items-center gap-2 bg-[#8fd3ff]/90 px-3 py-2 backdrop-blur sm:-mx-6 sm:px-6">
            <Link href="/botopia" className="flex min-h-12 items-center rounded-2xl bg-white/95 px-4 text-sm font-extrabold text-[#1d2a36] shadow-lg">
              {tx(lang, "← ลานกลาง", "← Plaza")}
            </Link>
            <h1 className="mr-auto text-2xl font-extrabold text-[#1d2a36] sm:text-3xl">🗺️ {tx(lang, "แผนที่ชั้น", "Grade Map")}</h1>
            {next && (
              <button
                type="button"
                onClick={() => {
                  sfx("portal");
                  router.push(`/botopia/level/${next.n}`);
                }}
                className="min-h-12 rounded-2xl bg-[#43c463] px-5 text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45] active:translate-y-0.5"
              >
                {tx(lang, "▶ เล่นต่อ", "▶ Continue")}
              </button>
            )}
          </div>
          <nav className="mt-2 flex flex-wrap gap-1.5" aria-label={tx(lang, "ไปที่ชั้นเรียน", "Jump to a grade")}>
            {GRADES.map((g) => (
              <a
                key={g.id}
                href={`#grade-${g.id}`}
                className={`flex min-h-11 min-w-11 items-center justify-center rounded-xl px-2 text-sm font-extrabold shadow ${g.id === plan.startGrade ? "bg-[#ff8a1f] text-white" : "bg-white/90 text-[#1d2a36]"}`}
              >
                {g.id}
              </a>
            ))}
          </nav>
          <p className="mt-2 rounded-2xl bg-white/80 p-3 text-sm font-bold text-[#1d2a36]">
            {tx(lang, "เกาะจะเปิดทีละเกาะ ชนะบอสของเกาะหนึ่งเพื่อเปิดเกาะต่อไป ", "Islands open one after another: beat an island's boss to open the next one. ")}
            <span className="text-[#b8860b]">{tx(lang, "ทางแยก", "Side trails")}</span>
            {tx(lang, " คือเกาะเสริมจากชั้นก่อนๆ จะเล่นทบทวนเมื่อไหร่ก็ได้ หรือข้ามไปก็ได้ ไม่มีอะไรหายไปเลย", " are optional islands from earlier grades. Play them any time for review, or skip them. Nothing is ever lost.")}
          </p>

          {BANDS.map((b) => (
            <section key={b.id} className="mt-6" aria-label={b.name}>
              <h2 className="text-2xl font-extrabold" style={{ color: b.color }}>
                {b.name}
              </h2>
              {GRADES.filter((g) => b.grades.includes(g.id)).map((g) => {
                const cleared = g.islands.filter((id) => path.islands[id].done).length;
                const ready = g.islands.filter(islandReady).length;
                return (
                  <div key={g.id} id={`grade-${g.id}`} className="mt-3 scroll-mt-20 rounded-3xl bg-white/95 p-4 shadow-lg">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="text-xl font-extrabold text-[#1d2a36]">{gradeLabel(lang, g.id)}</h3>
                      <span className="text-sm font-bold text-[#6b7a88]">{g.title.replace(/^[^:]*:\s*/, "")}</span>
                      <span className="rounded-lg bg-[#eef2f6] px-2 py-0.5 text-xs font-extrabold text-[#1d2a36]">{tx(lang, "อายุ", "Age")} {g.age}</span>
                      {g.id === plan.startGrade && <span className="rounded-lg bg-[#ff8a1f] px-2 py-0.5 text-xs font-extrabold text-white">⭐ {tx(lang, "ชั้นที่เริ่ม", "Your start grade")}</span>}
                      {plan.maxGrade === g.id && <span className="rounded-lg bg-[#6b7a88] px-2 py-0.5 text-xs font-extrabold text-white">{tx(lang, "ชั้นสูงสุดที่เล่นได้", "Grade limit")}</span>}
                      <span className="ml-auto text-sm font-extrabold text-[#2c8c45]">
                        {tx(lang, `เคลียร์แล้ว ${cleared}/${g.islands.length} เกาะ${ready < g.islands.length ? ` · เร็วๆ นี้ ${g.islands.length - ready} เกาะ` : ""}`, `${cleared}/${g.islands.length} islands cleared${ready < g.islands.length ? ` · ${g.islands.length - ready} coming soon` : ""}`)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[#4a5966]">{g.blurb}</p>
                    <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {g.islands.map((id, k) => (
                        <li key={id}>
                          <IslandCard save={save} id={id} step={k + 1} kind={path.islands[id].kind} here={path.current === id} members={!can(access, { kind: "island", id })} onOpen={() => setSheet(id)} />
                        </li>
                      ))}
                    </ol>
                  </div>
                );
              })}
            </section>
          ))}
        </div>
      </main>
      {sheet !== null && <IslandSheet save={save} id={sheet} members={!can(access, { kind: "island", id: sheet })} onClose={() => setSheet(null)} />}
    </div>
  );
}

function IslandCard({ save, id, step, kind, here, members, onOpen }: { save: BotopiaSave; id: number; step: number; kind: IslandStateKind; here: boolean; members: boolean; onOpen: () => void }) {
  const lang = useGameLang();
  const isl = ISLANDS[id - 1];
  const playable = kind === "open" || kind === "side" || kind === "done";
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${isl.name}: ${stateText(lang, kind)}${here ? tx(lang, " เธออยู่ที่นี่", ", you are here") : ""}`}
      className={`relative flex min-h-24 w-full items-start gap-3 rounded-2xl border-2 p-3 text-left transition active:scale-[0.98] ${
        here ? "border-[#ff8a1f] bg-[#fff6e5] ring-4 ring-[#ff8a1f]/40" : kind === "side" ? "border-dashed border-[#e0b44c] bg-white" : playable ? "border-[#e3e9ef] bg-white hover:-translate-y-0.5" : "border-dashed border-[#d5dde5] bg-[#f4f6f8]"
      } ${kind === "soon" ? "opacity-60" : ""}`}
    >
      <span
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg font-extrabold text-white"
        style={{ background: playable ? isl.color : kind === "soon" ? "#c9d3dc" : "#9aa7b6" }}
        aria-hidden
      >
        {kind === "done" ? "✓" : kind === "locked" ? "🔒" : kind === "soon" ? "🚧" : step}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-extrabold text-[#1d2a36]">{isl.name}</span>
        <span className="line-clamp-2 block text-xs font-bold text-[#6b7a88]">{isl.cs}</span>
        <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
          {kind !== "soon" && <span className="text-[#d4a017]">★ {islandStars(save, id)}/15</span>}
          <span className={`rounded-md px-1.5 py-0.5 ${kind === "side" ? "bg-[#fff1c9] text-[#8a6100]" : kind === "done" ? "bg-[#e7f7ea] text-[#2c8c45]" : kind === "open" ? "bg-[#e6f0ff] text-[#2f6fe0]" : "bg-[#eef2f6] text-[#6b7a88]"}`}>
            {stateText(lang, kind)}
          </span>
          {members && kind !== "soon" && <span className="rounded-md bg-[#fff6d6] px-1.5 py-0.5 text-[#8a6100]">⭐ {tx(lang, "สมาชิก", "Members")}</span>}
        </span>
      </span>
      {here && (
        <span className="absolute -top-3 right-2 animate-pulse rounded-full bg-[#ff8a1f] px-2.5 py-0.5 text-xs font-extrabold text-white shadow" aria-hidden>
          📍 {tx(lang, "เธออยู่ที่นี่", "You are here")}
        </span>
      )}
    </button>
  );
}

/** One island's 5 levels with Play buttons (or why it is not open yet). */
function IslandSheet({ save, id, members, onClose }: { save: BotopiaSave; id: number; members: boolean; onClose: () => void }) {
  const router = useRouter();
  const lang = useGameLang();
  const isl = ISLANDS[id - 1];
  const st = pathOf(save).islands[id];
  return (
    <Modal label={tx(lang, `ด่านของ ${isl.name}`, `${isl.name} levels`)} onClose={onClose} wide>
      <div className="flex flex-wrap items-baseline gap-2 pr-12">
        <h2 className="text-2xl font-extrabold text-[#1d2a36]">{isl.name}</h2>
        <span className="rounded-lg bg-[#eef2f6] px-2 py-0.5 text-xs font-extrabold text-[#1d2a36]">
          {gradeLabel(lang, isl.gradeId)} · {tx(lang, `เกาะที่ ${isl.order}`, `island ${isl.order}`)}
        </span>
        {st.side && <span className="rounded-lg bg-[#fff1c9] px-2 py-0.5 text-xs font-extrabold text-[#8a6100]">{tx(lang, "ทางแยก", "Side trail")}</span>}
        {st.ready && (
          <span className="ml-auto rounded-xl px-2.5 py-1 text-sm font-extrabold text-white" style={{ background: isl.color }}>
            ★ {islandStars(save, id)}/15
          </span>
        )}
      </div>
      <p className="mt-1 text-sm font-bold text-[#6b7a88]">
        {isl.cs} · {tx(lang, "ไอเดีย AI", "AI idea")}: {isl.ai}
      </p>
      {st.side && <p className="mt-2 rounded-2xl bg-[#fff8e1] p-2 text-sm font-bold text-[#8a6100]">{tx(lang, "นี่คือทางแยก เป็นเกาะเสริมไว้ทบทวน อยากเล่นก็เล่นได้ หรือจะเดินต่อบนเส้นทางหลักก็ได้", "This is a Side trail: an optional island for review. Play it if you like, or keep going on your main path.")}</p>}
      {members && st.ready ? (
        <div className="mt-4">
          <MembersLock what={isl.name} compact />
        </div>
      ) : st.open ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {isl.levels.map((l) => {
            const rec = save.levels[l.n];
            const ok = levelOpen(save, l.n);
            return (
              <button
                key={l.n}
                type="button"
                disabled={!ok}
                onClick={() => {
                  sfx("portal");
                  router.push(`/botopia/level/${l.n}`);
                }}
                className={`flex min-h-16 items-center gap-3 rounded-2xl border-2 p-3 text-left transition ${ok ? "border-[#e3e9ef] bg-white hover:-translate-y-0.5 hover:border-[#ff8a1f]" : "border-dashed border-[#d5dde5] bg-[#f4f6f8] opacity-70"}`}
              >
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl font-extrabold text-white ${l.tag === "Boss" ? "bg-[#e5383b]" : "bg-[#43c463]"}`}>{ok ? "▶" : "🔒"}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-extrabold uppercase text-[#6b7a88]">
                    {l.idx}. {tagLabel(lang, l.tag)}
                  </span>
                  <span className="block font-extrabold text-[#1d2a36]">{l.title}</span>
                  <StarRow n={rec?.stars ?? 0} size={16} />
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <>
          <p className="mt-4 rounded-2xl bg-[#f4f6f8] p-3 font-bold text-[#1d2a36]">{st.ready ? "🔒" : "🚧"} {lockedHint(save, id)}</p>
          <h3 className="mt-3 text-sm font-extrabold uppercase text-[#7c4dff]">{tx(lang, "บนเกาะนี้เธอจะได้", "On this island you will")}</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm font-bold text-[#1d2a36]">
            {isl.objectives.map((o) => (
              <li key={o}>{o.replace(/^can /, "")}</li>
            ))}
          </ul>
        </>
      )}
    </Modal>
  );
}
