import type { Metadata } from "next";
import HubScreen from "@/components/botopia/HubScreen";

export const metadata: Metadata = { title: "Botopia" };

export default function BotopiaPage() {
  return <HubScreen />;
}
