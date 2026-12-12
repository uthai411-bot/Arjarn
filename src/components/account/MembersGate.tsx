"use client";

// Wraps gated content: with membership off (the default) or a plan that includes it, the content shows
// exactly as before; otherwise the gentle MembersLock card does. Data-driven: the rules are can() in
// src/lib/account/membership.ts and FREE_TIER in plans.ts.

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAccess } from "@/lib/account/access";
import { can, type Feature } from "@/lib/account/membership";
import MembersLock from "./MembersLock";

export default function MembersGate({ feature, what, backHref, backLabel, lang = "en", children }: {
  feature: Feature;
  what: string;
  backHref: string;
  backLabel?: string;
  lang?: "th" | "en";
  children: ReactNode;
}) {
  const access = useAccess();
  const router = useRouter();
  if (can(access, feature)) return <>{children}</>;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-gradient-to-b from-[#8fd3ff] to-[#d9f1ff] p-4">
      <MembersLock what={what} lang={lang} backLabel={backLabel} onBack={() => router.push(backHref)} />
    </div>
  );
}
