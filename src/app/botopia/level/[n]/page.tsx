import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LevelScreen from "@/components/botopia/LevelScreen";
import { ALL_LEVELS, fullLevel } from "@/lib/botopia/world-full";
import { py2Maps } from "@/lib/botopia/py2";
import { predictMaps } from "@/lib/botopia/predict";

// Built ahead of time (one page per level), so the Cloudflare site serves plain files.
export const dynamicParams = false;
export function generateStaticParams() {
  return ALL_LEVELS.map((l) => ({ n: String(l.n) }));
}

export const metadata: Metadata = { title: "Botopia — AJARN" };

export default async function BotopiaLevelPage({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const num = Number(n);
  // only levels of playable islands exist, so "Coming soon" islands 404 too
  const level = Number.isInteger(num) ? fullLevel(num) : null;
  if (!level) notFound();
  // the full level is read here on the server and sent with this page only
  // maps that need the Python / Predict code are worked out here, so the level page doesn't load it
  const py2Specs = level.kind === "code" && level.py2 ? py2Maps(level) : undefined;
  const predict = level.kind === "predict" ? predictMaps(level) : undefined;
  return <LevelScreen key={num} n={num} level={level} py2Specs={py2Specs} predictMaps={predict} />;
}
