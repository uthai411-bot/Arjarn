import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LevelScreen from "@/components/botopia/LevelScreen";
import { ALL_LEVELS, getLevel } from "@/lib/botopia/world";

// Built ahead of time (one page per level), so the Cloudflare site serves plain files.
export const dynamicParams = false;
export function generateStaticParams() {
  return ALL_LEVELS.map((l) => ({ n: String(l.n) }));
}

export const metadata: Metadata = { title: "Botopia — AJARN" };

export default async function BotopiaLevelPage({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const num = Number(n);
  // getLevel only knows levels of playable islands, so "Coming soon" islands 404 too
  if (!Number.isInteger(num) || !getLevel(num)) notFound();
  return <LevelScreen key={num} n={num} />;
}
