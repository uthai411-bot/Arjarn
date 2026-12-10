import type { Metadata } from "next";
import GameMakerScreen from "@/components/botopia/GameMakerScreen";

export const metadata: Metadata = { title: "Botopia Game Maker — AJARN" };

export default function BotopiaGameMakerPage() {
  return <GameMakerScreen />;
}
