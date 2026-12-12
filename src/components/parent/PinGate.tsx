"use client";

import { useState } from "react";
import { verifyPin } from "@/lib/pin";
import { t, tx } from "@/lib/i18n";
import { Language } from "@/types";

interface PinGateProps {
  language: Language;
  onUnlocked: () => void;
}

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "OK"];

export default function PinGate({ language, onUnlocked }: PinGateProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const [checking, setChecking] = useState(false);

  const submit = async (candidate: string) => {
    setChecking(true);
    const ok = await verifyPin(candidate);
    setChecking(false);
    if (ok) {
      onUnlocked();
    } else {
      setError(true);
      setPin("");
    }
  };

  const handleKey = (key: string) => {
    setError(false);
    if (key === "⌫") {
      setPin((p) => p.slice(0, -1));
      return;
    }
    if (key === "OK") {
      if (pin.length === 4) submit(pin);
      return;
    }
    if (pin.length < 4) {
      const next = pin + key;
      setPin(next);
      if (next.length === 4) submit(next);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-4">
      <div className="text-5xl">🔒</div>
      <h1 className="text-xl font-bold text-navy">{t("enterPin", language)}</h1>

      <div className="flex gap-3">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`flex h-12 w-12 items-center justify-center rounded-xl border-2 text-2xl font-bold ${
              error ? "border-red-400 text-red-400" : "border-soft text-navy"
            }`}
          >
            {pin[i] ? "•" : ""}
          </span>
        ))}
      </div>

      {error && <p className="text-sm font-semibold text-red-500">{t("wrongPin", language)}</p>}
      {checking && <p className="text-sm text-muted">…</p>}

      <div className="grid grid-cols-3 gap-3">
        {KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => handleKey(key)}
            className="flex h-16 w-16 items-center justify-center rounded-2xl bg-soft text-xl font-bold text-navy transition hover:bg-purple/20 active:scale-95"
          >
            {key}
          </button>
        ))}
      </div>

      <p className="text-xs text-muted">{tx(language, "รหัสเริ่มต้น: 0000", "Default PIN: 0000")}</p>
    </div>
  );
}
