"use client";

// Mounted once in the root layout. Real mode only (demo mode is untouched):
// - nobody signed in on this device: every page except the sign-in page and /parent goes to "/";
// - signed in: refreshes the account, keeps the cloud save in sync (sync.ts) and shows a small
//   "Saved ☁️ / Offline, will save later" note.

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { getMode, ownAccount } from "@/lib/mode";
import { useLang } from "./ui";
import { api, applyMe, clearLocalAccount, localAccount, type Me } from "@/lib/account/client";
import { flush, isQuietKey, lastChangedKeys, subscribeSync, syncNow, syncStatus, watchStorage, whenSignedOut, type SyncStatus } from "@/lib/account/sync";

// pages a local-only guest or an own account may use: the English front door, the placement test and the ladder courses
const GUEST_OK = (p: string) => p === "/english" || p.startsWith("/english/") || p === "/school/english-placement" || /^\/school\/en-(pre|a1|a2|b1|b2)(\/|$)/.test(p);
const OPEN = (p: string) => p === "/" || p === "/english" || p === "/check" || p === "/parent" || p.startsWith("/parent/");
// A level, class, practice set or game in progress: its state lives only in the page, so a reload would throw the child back to the start.
// The pulled values are already in localStorage, so the next page the child opens shows them.
const IN_PROGRESS = (p: string) =>
  /^\/(school\/[^/]+\/(play|check|review|testout)|prep\/[^/]+\/(lesson|set)|botopia\/(level|practice|team|arena|play|game|build|create|minigames|story))(\/|$)/.test(p);

export default function AccountSync() {
  const path = usePathname() ?? "/";
  const [on, setOn] = useState(false);
  // a child's device follows the child's profile language; a parent's follows the parent's choice
  const [childLang, setLang] = useState<"th" | "en" | null>(null);
  const [parentLang] = useLang();
  const status = useSyncExternalStore(subscribeSync, syncStatus, () => "off" as SyncStatus);
  // "Saved" shows for a moment and then gets out of the way (it sat over buttons at the bottom);
  // offline / not-saved notes stay until they clear.
  const [savedHidden, setSavedHidden] = useState(false);
  useEffect(() => {
    // callbacks only (no setState in the effect body): hide "Saved" after a moment, re-arm otherwise
    const id = window.setTimeout(() => setSavedHidden(status === "saved"), status === "saved" ? 2500 : 0);
    return () => window.clearTimeout(id);
  }, [status]);

  // route guard
  useEffect(() => {
    const m = getMode();
    if (m === "guest") {
      // a guest only sees the free English ladder (nothing else works without an account)
      if (!GUEST_OK(path)) window.location.replace("/english");
      return;
    }
    if (m === "demo") return;
    if (!localAccount() && !OPEN(path)) window.location.replace("/");
    // an own account (no family) is for the free English ladder: its home page and the ladder, nothing else
    else if (ownAccount() && path !== "/" && path !== "/check" && path !== "/home" && !GUEST_OK(path)) window.location.replace("/english");
  }, [path]);

  useEffect(() => {
    if (getMode() !== "real") return;
    watchStorage();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOn(true);
    whenSignedOut(() => {
      if (!OPEN(window.location.pathname)) window.location.replace("/");
    });
    let last = 0;
    const run = async (first: boolean) => {
      if (!localAccount()) return;
      last = Date.now();
      if (first) {
        const r = await api<Me>("GET", "me");
        if (r.ok) {
          const { ok: _ok, ...me } = r;
          void _ok;
          applyMe(me as Me);
          setLang(me.role === "child" ? readLang(me.user.id) : null);
        } else if (r.status === 401) {
          // the session ended (signed out elsewhere, expired, password reset): back to the sign-in page
          clearLocalAccount();
          if (!OPEN(window.location.pathname)) window.location.replace("/");
          return;
        }
      }
      const changed = await syncNow({ siblings: first });
      // another device saved newer progress: reload so this page shows it (and never writes old data back).
      // Family Schedule values alone (today's minutes, the parent's +15 / pause) never reload the page:
      // the schedule engine reads them by itself, so a level in progress is not interrupted.
      if (changed && !lastChangedKeys().every(isQuietKey) && !OPEN(window.location.pathname) && !IN_PROGRESS(window.location.pathname)) {
        const k = "ajarn.account.reloadedAt";
        const prev = Number(window.sessionStorage.getItem(k) ?? 0);
        if (Date.now() - prev > 15_000) {
          window.sessionStorage.setItem(k, String(Date.now()));
          window.location.reload();
        }
      }
    };
    void run(true);
    const onVis = () => {
      if (document.visibilityState === "hidden") void flush(true);
      else if (Date.now() - last > 30_000) void run(false);
    };
    const onHide = () => void flush(true);
    const tick = window.setInterval(() => {
      if (document.visibilityState === "visible") void run(false);
    }, 60_000);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", onHide);
      window.clearInterval(tick);
    };
  }, []);

  if (!on || status === "off" || path === "/") return null;
  if (status === "saved" && savedHidden) return null;
  const th = (childLang ?? parentLang) === "th";
  const text: Record<Exclude<SyncStatus, "off">, string> = {
    saved: th ? "บันทึกแล้ว ☁️" : "Saved ☁️",
    saving: th ? "กำลังบันทึก… ☁️" : "Saving… ☁️",
    offline: th ? "ออฟไลน์ จะบันทึกทีหลัง" : "Offline, will save later",
    error: th ? "ยังบันทึกไม่ได้ จะลองใหม่" : "Not saved yet, will retry",
  };
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="sync-status"
      className={`pointer-events-none fixed bottom-[max(0.5rem,env(safe-area-inset-bottom))] left-3 z-[60] rounded-full px-3 py-1 text-xs font-bold shadow-sm print:hidden ${
        status === "offline" || status === "error" ? "bg-[#FFF4D6] text-[#8A5A00]" : "bg-white/85 text-navy"
      }`}
    >
      {status === "offline" ? "📴 " : ""}
      {text[status]}
    </div>
  );
}

function readLang(id: string): "th" | "en" {
  try {
    const p = (JSON.parse(window.localStorage.getItem("ajarn.profiles") ?? "[]") as { id: string; language?: string }[]).find((x) => x.id === id);
    return p?.language === "en" ? "en" : "th";
  } catch {
    return "th";
  }
}
