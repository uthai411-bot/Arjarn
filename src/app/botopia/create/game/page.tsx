import type { Metadata } from "next";
import GameMakerScreen from "@/components/botopia/GameMakerScreen";

export const metadata: Metadata = { title: "Botopia Game Maker" };

export default function BotopiaGameMakerPage() {
  return <GameMakerScreen />;
}
