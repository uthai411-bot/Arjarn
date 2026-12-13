import type { Metadata } from "next";
import LevelRoute from "@/components/botopia/LevelRoute";

// One prebuilt page ("_") for all ~900 levels: out/_redirects serves it for every /botopia/level/<n>
// (and its prefetch files), and LevelRoute reads the number from the address in the browser. A page
// per level cost ~4 files each against Cloudflare's 20,000-file limit (docs/cloudflare.md).
export function generateStaticParams() {
  return [{ n: "_" }];
}

export const metadata: Metadata = { title: "Botopia" };

export default function BotopiaLevelPage() {
  return <LevelRoute />;
}
