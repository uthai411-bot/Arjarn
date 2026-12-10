import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GameScreen from "@/components/botopia/GameScreen";

export const metadata: Metadata = { title: "Botopia Family Game — AJARN" };

const SAFE = /^[\w-]{1,40}$/;

export default async function FamilyGamePage({ params }: { params: Promise<{ owner: string; id: string }> }) {
  const { owner, id } = await params;
  if (!SAFE.test(owner) || !SAFE.test(id)) notFound();
  return <GameScreen key={`${owner}/${id}`} owner={owner} gameId={id} />;
}
