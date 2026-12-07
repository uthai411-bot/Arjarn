import type { Metadata } from "next";
import WorldMap from "@/components/game/WorldMap";

export const metadata: Metadata = {
  title: "Code Islands — Prototype",
};

export default function WorldPage() {
  return <WorldMap />;
}
