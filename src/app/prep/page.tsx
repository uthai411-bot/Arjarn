import type { Metadata } from "next";
import SubjectPicker from "@/components/prep/SubjectPicker";

// The tab title follows the child's language at runtime (SubjectPicker → useDocTitle).
export const metadata: Metadata = { title: "Satit M.1 Entrance Prep — Botopia" };

export default function PrepPage() {
  return <SubjectPicker />;
}
