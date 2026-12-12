import type { Metadata } from "next";
import BuildLabScreen from "@/components/botopia/build/BuildLabScreen";

export const metadata: Metadata = { title: "Botopia Build Lab — AJARN" };

export default function BotopiaBuildPage() {
  return <BuildLabScreen />;
}
