import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TeamScreen from "@/components/botopia/TeamScreen";
import { TEAM_COUNT } from "@/lib/botopia/team-levels";

export const dynamicParams = false;
export function generateStaticParams() {
  return Array.from({ length: TEAM_COUNT }, (_, i) => ({ n: String(i + 1) }));
}

export const metadata: Metadata = { title: "Botopia Team Island — AJARN" };

export default async function BotopiaTeamPage({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const num = Number(n);
  if (!Number.isInteger(num) || num < 1 || num > TEAM_COUNT) notFound();
  return <TeamScreen key={num} id={num} />;
}
