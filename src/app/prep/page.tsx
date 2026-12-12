import type { Metadata } from "next";
import SubjectPicker from "@/components/prep/SubjectPicker";

export const metadata: Metadata = { title: "ฝึกสอบเข้า ม.1 สาธิต — Botopia" };

export default function PrepPage() {
  return <SubjectPicker />;
}
