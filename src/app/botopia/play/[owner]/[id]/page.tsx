import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FamilyLevelRoute } from "@/components/botopia/UrlRoutes";

export const metadata: Metadata = { title: "Botopia Family Island — AJARN" };

const SAFE = /^[\w-]{1,40}$/;

// Family levels and games live on each tablet, so they can't be built ahead of time. The static
// build makes one page ("_/_"); the Cloudflare worker serves it for every /botopia/play/<owner>/<id>
// address, and the page reads the real owner and id from the address in the browser.
export function generateStaticParams() {
  return [{ owner: "_", id: "_" }];
}

export default async function FamilyLevelPage({ params }: { params: Promise<{ owner: string; id: string }> }) {
  const { owner, id } = await params;
  if (!SAFE.test(owner) || !SAFE.test(id)) notFound();
  return <FamilyLevelRoute owner={owner} id={id} />;
}
