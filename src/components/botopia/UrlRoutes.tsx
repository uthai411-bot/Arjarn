"use client";

// Pages that read their address in the browser, so the Cloudflare site can serve one ready-made
// file for them (it cannot build a page for every family game or every ?grade= link ahead of time).

import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import { tx, useGameLang } from "@/lib/botopia/lang";
import GradeMap from "./GradeMap";
import { LoadingCover } from "./ReadyCover";

// the 3D screens load only on their own routes, so the Grade Map (also here) stays light
const FamilyLevelScreen = dynamic(() => import("./FamilyLevelScreen"), { ssr: false, loading: () => <LoadingCover /> });
const GameScreen = dynamic(() => import("./GameScreen"), { ssr: false, loading: () => <LoadingCover /> });

const noSubscribe = () => () => {};
/** The page's path in the browser; null while the page is built ahead of time. */
const usePath = () => useSyncExternalStore(noSubscribe, () => window.location.pathname, () => null);

const SEG = "([\\w-]{1,40})";

function NotFound() {
  const lang = useGameLang();
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-xl font-bold text-navy">{tx(lang, "ไม่เจอเกาะนี้เลย", "We couldn't find that island.")}</p>
      <Link href="/botopia" className="flex min-h-12 items-center rounded-2xl bg-purple px-6 font-bold text-white">
        {tx(lang, "กลับไป Botopia", "Back to Botopia")}
      </Link>
    </main>
  );
}

/** owner/id from the page's own params, or (on the ready-made "_" page) from the address. */
function useOwnerId(kind: "play" | "game", owner: string, id: string): { owner: string; id: string } | null | "missing" {
  const path = usePath();
  if (owner !== "_") return { owner, id };
  if (path === null) return null;
  const m = new RegExp(`^/botopia/${kind}/${SEG}/${SEG}/?$`).exec(path);
  return m && m[1] !== "_" ? { owner: m[1], id: m[2] } : "missing";
}

export function FamilyLevelRoute({ owner, id }: { owner: string; id: string }) {
  const p = useOwnerId("play", owner, id);
  if (p === null) return null;
  if (p === "missing") return <NotFound />;
  return <FamilyLevelScreen key={`${p.owner}/${p.id}`} owner={p.owner} id={p.id} />;
}

export function GameRoute({ owner, id }: { owner: string; id: string }) {
  const p = useOwnerId("game", owner, id);
  if (p === null) return null;
  if (p === "missing") return <NotFound />;
  return <GameScreen key={`${p.owner}/${p.id}`} owner={p.owner} gameId={p.id} />;
}

/** The Grade Map, opened at ?grade= and ?island= (wrap in <Suspense>). */
export function GradeMapRoute() {
  const sp = useSearchParams();
  return <GradeMap grade={sp.get("grade") ?? undefined} island={Number(sp.get("island")) || undefined} />;
}
