import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArenaScreen from "@/components/botopia/ArenaScreen";
import { ARENA_COUNT } from "@/lib/botopia/arena";

export const dynamicParams = false;
export function generateStaticParams() {
  return Array.from({ length: ARENA_COUNT }, (_, i) => ({ id: String(i + 1) }));
}

export const metadata: Metadata = { title: "Botopia Arena — AJARN" };

export default async function BotopiaArenaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const num = Number(id);
  if (!Number.isInteger(num) || num < 1 || num > ARENA_COUNT) notFound();
  return <ArenaScreen key={num} id={num} />;
}
