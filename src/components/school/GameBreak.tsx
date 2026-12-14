"use client";

// "Take a break in Botopia": shown after a computing level that has a matching game island.
// Links to the island when it is open for this child, else to matching practice, else to the game.

import Link from "next/link";
import { ISLANDS, gradeName, islandReady } from "@/lib/botopia/world";
import { islandOpen, loadSave, practiceOpen } from "@/lib/botopia/save";
import { topicById } from "@/lib/botopia/practice-topics";
import { GAME_LINKS } from "@/lib/school/game-links";
import { tx } from "@/lib/i18n";

export default function GameBreak({ courseId, topicId, ui }: { courseId: string; topicId: string; ui: "th" | "en" }) {
  const link = GAME_LINKS[courseId]?.[topicId];
  const island = link ? ISLANDS[link.island - 1] : undefined;
  if (!link || !island || !islandReady(island.id)) return null;

  const save = loadSave();
  const practice = link.practice ? topicById(link.practice) : undefined;
  const target = islandOpen(save, island.id)
    ? { href: `/botopia/map?grade=${island.gradeId}&island=${island.id}`, label: tx(ui, `ไปเกาะ ${island.name}`, `Go to ${island.name}`) }
    : practice && practiceOpen(save, practice)
      ? { href: `/botopia/practice/${practice.id}`, label: tx(ui, `ฝึกเกม ${practice.name}`, `Practise ${practice.name}`) }
      : { href: "/botopia", label: tx(ui, "ไปเล่น Botopia", "Play Botopia") };

  return (
    <section className="mt-4 rounded-3xl bg-gradient-to-r from-[#6C5CE7] to-[#5B4FCF] p-5 text-center text-white shadow-sm">
      <p className="text-xl font-extrabold">🤖 {tx(ui, "พักสมอง แล้วลองใช้จริง!", "Take a break and use it!")}</p>
      <p className="mt-1 font-bold">{tx(ui, link.th, link.en)}</p>
      {!islandOpen(save, island.id) && (
        <p className="mt-1 text-sm">
          {tx(ui, `เกาะ ${island.name} (${gradeName(island.gradeId)}) จะเปิดเมื่อเล่นเกมไปถึง`, `${island.name} (${gradeName(island.gradeId)}) opens as you play on.`)}
        </p>
      )}
      <Link href={target.href} className="mt-3 inline-flex min-h-14 items-center rounded-2xl bg-white px-6 font-extrabold text-[#4a3fc0]">
        {target.label} →
      </Link>
    </section>
  );
}
