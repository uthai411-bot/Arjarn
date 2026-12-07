import type { Metadata } from "next";
import GradePicker from "@/components/game/GradePicker";

export const metadata: Metadata = {
  title: "Computer Science Grades — Prototype",
};

export default function GradesPage() {
  return <GradePicker />;
}
