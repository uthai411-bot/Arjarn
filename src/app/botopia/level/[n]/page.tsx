import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LevelScreen from "@/components/botopia/LevelScreen";
import { ISLAND1 } from "@/lib/botopia/levels";

export const metadata: Metadata = { title: "Botopia — AJARN" };

export default async function BotopiaLevelPage({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const num = Number(n);
  if (!Number.isInteger(num) || num < 1 || num > ISLAND1.length) notFound();
  return <LevelScreen key={num} n={num} />;
}
