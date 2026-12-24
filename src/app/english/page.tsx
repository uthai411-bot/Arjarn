import type { Metadata } from "next";
import EnglishHome from "@/components/school/EnglishHome";

export const metadata: Metadata = {
  title: "English from zero — Botopia",
  description: "Sky Bus English: learn English from the very first word, free, at your own pace. No sign-up needed.",
};

export default function Page() {
  return <EnglishHome />;
}
