import type { Metadata } from "next";
import { notFound } from "next/navigation";
import IslandPlayer from "@/components/game/IslandPlayer";
import { WORLD, findIsland } from "@/lib/game/world";

export function generateStaticParams() {
  return WORLD.map((island) => ({ islandId: island.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ islandId: string }> }): Promise<Metadata> {
  const { islandId } = await params;
  const found = findIsland(islandId);
  return { title: found ? `${found.island.title.en} — Prototype` : "Island — Prototype" };
}

export default async function IslandPage({ params }: { params: Promise<{ islandId: string }> }) {
  const { islandId } = await params;
  if (!findIsland(islandId)) notFound();
  return <IslandPlayer islandId={islandId} />;
}
