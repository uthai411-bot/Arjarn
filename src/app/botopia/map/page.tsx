import type { Metadata } from "next";
import GradeMap from "@/components/botopia/GradeMap";

export const metadata: Metadata = { title: "Botopia Grade Map — AJARN" };

export default async function BotopiaMapPage({ searchParams }: { searchParams: Promise<{ grade?: string; island?: string }> }) {
  const { grade, island } = await searchParams;
  return <GradeMap grade={grade} island={Number(island) || undefined} />;
}
