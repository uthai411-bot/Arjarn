import type { Metadata } from "next";
import SchoolHome from "@/components/school/SchoolHome";

export const metadata: Metadata = { title: "My School — AJARN" };

export default function SchoolPage() {
  return <SchoolHome />;
}
