import type { Metadata } from "next";
import PictureCredits from "@/components/school/PictureCredits";

export const metadata: Metadata = { title: "Picture credits · Botopia School" };

export default function CreditsPage() {
  return <PictureCredits />;
}
