"use client";

// "Type your password again" before anything sensitive (resetting a password, adding a guardian,
// the recovery sheet, signing out every device, deleting the family). This replaces the old parent
// PIN in real mode: a child holding a tablet a parent forgot to sign out still can't change anything.

import { useCallback, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { Language } from "@/types";
import { recheckKey } from "@/lib/account/session";
import { Big, Modal, PasswordField, tx } from "./ui";

export function useRecheck(username: string, lang: Language): { node: ReactNode; ask: (why: string) => Promise<string | null> } {
  const [why, setWhy] = useState<string | null>(null);
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const done = useRef<((k: string | null) => void) | null>(null);

  const ask = useCallback((reason: string) => {
    setPw("");
    setBusy(false);
    setWhy(reason);
    return new Promise<string | null>((resolve) => {
      done.current = resolve;
    });
  }, []);

  const close = (k: string | null) => {
    setWhy(null);
    done.current?.(k);
    done.current = null;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!pw) return;
    setBusy(true);
    close(await recheckKey(username, pw));
  };

  const node = why ? (
    <Modal onClose={() => close(null)}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <h2 className="text-xl font-extrabold text-navy">🔒 {tx(lang, "ยืนยันรหัสผ่านของคุณ", "Confirm your password")}</h2>
        <p className="text-base text-muted">{why}</p>
        <PasswordField label={tx(lang, `รหัสผ่านของ @${username}`, `Password for @${username}`)} value={pw} onChange={setPw} lang={lang} autoFocus />
        <Big busy={busy}>{tx(lang, "ยืนยัน", "Confirm")}</Big>
        <button type="button" onClick={() => close(null)} className="min-h-11 text-base font-bold text-muted">
          {tx(lang, "ยกเลิก", "Cancel")}
        </button>
      </form>
    </Modal>
  ) : null;
  return { node, ask };
}
