"use client";

// Membership in the browser: the family's access from the signed-in account (/api/account/me, cached
// in ajarn.account so it works offline) and can(feature) for the screens. Demo mode, no account, an
// older cached account without membership, or membership switched off = everything allowed.

import { useEffect, useState } from "react";
import { getMode } from "@/lib/mode";
import { ACCOUNT_EVENT, localAccount } from "./client";
import { OPEN_ACCESS, can, type Access, type Feature } from "./membership";

export function familyAccess(): Access {
  if (typeof window === "undefined" || getMode() === "demo") return OPEN_ACCESS;
  const m = localAccount()?.membership;
  return m && m.enabled ? { enabled: true, plan: m.plan } : OPEN_ACCESS;
}

/** can() for the family signed in on this device (call from event handlers or effects, not render on the server). */
export const canUse = (f: Feature): boolean => can(familyAccess(), f);

/** The family's access, kept up to date when the account is refreshed (OPEN_ACCESS before mounting). */
export function useAccess(): Access {
  const [a, setA] = useState<Access>(OPEN_ACCESS);
  useEffect(() => {
    const read = () => setA((old) => {
      const n = familyAccess();
      return old.enabled === n.enabled && old.plan === n.plan ? old : n;
    });
    read();
    window.addEventListener(ACCOUNT_EVENT, read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener(ACCOUNT_EVENT, read);
      window.removeEventListener("storage", read);
    };
  }, []);
  return a;
}

/** The signed-in person is a guardian (they see plans and prices; children never do). */
export const isGuardian = (): boolean => typeof window !== "undefined" && getMode() !== "demo" && localAccount()?.role === "parent";
