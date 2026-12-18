import type { Metadata } from "next";
import StoryBook from "@/components/botopia/StoryBook";

export const metadata: Metadata = { title: "Botopia Story Book" };

export default function BotopiaStoryPage() {
  return <StoryBook />;
}
