import type { Metadata } from "next";
import { notFound } from "next/navigation";
import WorldMap from "@/components/game/WorldMap";
import { GRADES, findGrade } from "@/lib/game/grades";

export function generateStaticParams() {
  return GRADES.map((g) => ({ gradeId: g.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ gradeId: string }> }): Promise<Metadata> {
  const { gradeId } = await params;
  const grade = findGrade(gradeId);
  return { title: grade ? `Grade ${grade.number}: ${grade.title.en} — Prototype` : "Grade — Prototype" };
}

export default async function GradeWorldPage({ params }: { params: Promise<{ gradeId: string }> }) {
  const { gradeId } = await params;
  if (!findGrade(gradeId)) notFound();
  return <WorldMap gradeId={gradeId} />;
}
