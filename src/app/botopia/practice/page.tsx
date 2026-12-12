import type { Metadata } from "next";
import PracticeHome from "@/components/botopia/PracticeHome";

export const metadata: Metadata = { title: "Botopia Practice" };

export default function BotopiaPracticePage() {
  return <PracticeHome />;
}
