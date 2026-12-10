import type { Metadata } from "next";
import { notFound } from "next/navigation";
import FamilyLevelScreen from "@/components/botopia/FamilyLevelScreen";

export const metadata: Metadata = { title: "Botopia Family Island — AJARN" };

const SAFE = /^[\w-]{1,40}$/;

export default async function FamilyLevelPage({ params }: { params: Promise<{ owner: string; id: string }> }) {
  const { owner, id } = await params;
  if (!SAFE.test(owner) || !SAFE.test(id)) notFound();
  return <FamilyLevelScreen key={`${owner}/${id}`} owner={owner} id={id} />;
}
