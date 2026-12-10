import type { Metadata } from "next";
import CreatorScreen from "@/components/botopia/CreatorScreen";

export const metadata: Metadata = { title: "Botopia Creator — AJARN" };

export default function BotopiaCreatePage() {
  return <CreatorScreen />;
}
