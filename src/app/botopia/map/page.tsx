import type { Metadata } from "next";
import { Suspense } from "react";
import { GradeMapRoute } from "@/components/botopia/UrlRoutes";

export const metadata: Metadata = { title: "Botopia Grade Map — AJARN" };

// ?grade= and ?island= are read in the browser, so this page can be built ahead of time.
export default function BotopiaMapPage() {
  return (
    <Suspense>
      <GradeMapRoute />
    </Suspense>
  );
}
