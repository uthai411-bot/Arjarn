import type { Metadata } from "next";
import { MiniGames } from "@/components/botopia/MiniGames";

export const metadata: Metadata = { title: "Botopia Mini-games" };

export default function BotopiaMiniGamesPage() {
  return <MiniGames />;
}
