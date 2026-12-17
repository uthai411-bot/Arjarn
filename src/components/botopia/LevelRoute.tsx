"use client";

// /botopia/level/<n>: one prebuilt page for every level (src/app/botopia/level/[n], built once as "_"
// and served for every number by out/_redirects), so the site stays far below Cloudflare's file limit.
// The level comes from its island's own small file (loadLevel), the same file the Grade Map uses.

import { notFound } from "next/navigation";
import { useEffect, useState } from "react";
import { tx, useGameLang } from "@/lib/botopia/lang";
import LevelScreen from "./LevelScreen";
import { LoadingCover } from "./ReadyCover";
import MembersGate from "@/components/account/MembersGate";
import type { BotLevel, CodeLevel, MapSpec, ParsedLevel } from "@/lib/botopia/levels";
import { getLevel, islandOf, loadLevel } from "@/lib/botopia/world";
import { usePathMatch } from "@/hooks/usePathMatch";

interface Ready {
  n: number;
  level: BotLevel;
  py2Specs?: MapSpec[];
  predict?: ParsedLevel[];
}

/** Everything LevelScreen needs for level n (null: not a playable level). */
async function prepare(n: number): Promise<Ready | null> {
  const level = await loadLevel(n);
  if (!level) return null;
  if (level.kind === "code" && (level as CodeLevel).py2) {
    // same maps as py2Maps() in py2.ts, without loading the Python code for it
    const lv = level as CodeLevel;
    return { n, level, py2Specs: [{ heights: lv.heights, objects: lv.objects, out: lv.out, vars: lv.vars }, ...(lv.tests ?? [])] };
  }
  if (level.kind === "predict") {
    const { predictMaps } = await import("@/lib/botopia/predict");
    return { n, level, predict: predictMaps(level) };
  }
  return { n, level };
}

export default function LevelRoute() {
  const lang = useGameLang();
  const m = usePathMatch(/^\/botopia\/level\/(\d{1,5})\/?$/);
  const n = m ? Number(m[1]) : NaN;
  // only levels of playable islands exist, so "Coming soon" islands are not found too
  const known = Number.isInteger(n) && getLevel(n) !== null;
  const [ready, setReady] = useState<Ready | null>(null);
  const [failed, setFailed] = useState<number | null>(null);
  const [tries, setTries] = useState(0);

  useEffect(() => {
    if (!known) return;
    let live = true;
    prepare(n).then(
      (r) => live && (r ? setReady(r) : setFailed(n)),
      () => live && setFailed(n),
    );
    return () => {
      live = false;
    };
  }, [n, known, tries]);

  if (m === undefined) return <LoadingCover />;
  if (!known) notFound();
  if (failed === n) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[#8fd3ff] p-6 text-center">
        <p className="text-xl font-bold text-[#1d2a36]">{tx(lang, "ด่านนี้โหลดไม่ขึ้น ลองเช็กอินเทอร์เน็ตแล้วลองอีกครั้งนะ", "This level didn't load. Check the internet and try again.")}</p>
        <button
          type="button"
          onClick={() => {
            setFailed(null);
            setTries((t) => t + 1);
          }}
          className="min-h-12 rounded-2xl bg-[#2f6fe0] px-6 font-bold text-white"
        >
          {tx(lang, "ลองอีกครั้ง", "Try again")}
        </button>
      </main>
    );
  }
  if (!ready || ready.n !== n) return <LoadingCover />;
  const island = islandOf(n);
  // membership on and the family's plan doesn't include this island: the gentle members card (off: no change)
  return (
    <MembersGate feature={{ kind: "island", id: island.id }} what={island.name} backHref={`/botopia/map?grade=${island.gradeId}`} backLabel={tx(lang, "← แผนที่ชั้น", "← Grade Map")}>
      <LevelScreen key={n} n={n} level={ready.level} py2Specs={ready.py2Specs} predictMaps={ready.predict} />
    </MembersGate>
  );
}
