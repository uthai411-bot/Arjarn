"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Language, Profile } from "@/types";
import { loadProfiles, resetProfileProgress } from "@/lib/storage";
import { getMode, setMode, AppMode } from "@/lib/mode";
import { ensureDemoDataSeeded } from "@/lib/demoData";
import { exportFamilyData, importFamilyData } from "@/lib/familyExport";
import { setPin, verifyPin } from "@/lib/pin";
import { t } from "@/lib/i18n";
import PinGate from "@/components/parent/PinGate";
import ChildDashboardCard from "@/components/parent/ChildDashboardCard";
import ScreenTimeSettingsCard from "@/components/parent/ScreenTimeSettingsCard";
import PrepResultsCard from "@/components/parent/PrepResultsCard";
import BotopiaParentCard from "@/components/parent/BotopiaParentCard";
import { setTogetherAllowed, togetherAllowed } from "@/lib/together/client";

export default function ParentPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [language, setLanguage] = useState<Language>("th");
  const [mode, setModeState] = useState<AppMode>("real");
  const [together, setTogether] = useState(true);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activeTab, setActiveTab] = useState<"overview" | "screentime">("overview");
  const [showChangePin, setShowChangePin] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!unlocked) return;
    // localStorage isn't available during SSR, so this loads post-mount / post-unlock.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setModeState(getMode());
    setTogether(togetherAllowed());
    setProfiles(loadProfiles());
  }, [unlocked]);

  const handleToggleDemo = (checked: boolean) => {
    const nextMode: AppMode = checked ? "demo" : "real";
    setMode(nextMode);
    if (checked) ensureDemoDataSeeded();
    setModeState(nextMode);
    setProfiles(loadProfiles());
  };

  const handleResetProgress = (profileId: string) => {
    resetProfileProgress(profileId);
    setProfiles(loadProfiles());
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    importFamilyData(file)
      .then(() => {
        setProfiles(loadProfiles());
      })
      .catch(() => {
        alert(language === "th" ? "ไฟล์ไม่ถูกต้อง" : "Invalid file");
      })
      .finally(() => {
        if (fileInputRef.current) fileInputRef.current.value = "";
      });
  };

  if (!unlocked) {
    return <PinGate language={language} onUnlocked={() => setUnlocked(true)} />;
  }

  return (
    <div className="min-h-screen bg-background px-4 py-6 sm:px-8 sm:py-10">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex h-10 w-10 items-center justify-center rounded-full bg-soft text-xl">
              ←
            </Link>
            <h1 className="text-xl font-extrabold text-navy sm:text-2xl">
              {t("parentDashboardTitle", language)}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setLanguage((l) => (l === "th" ? "en" : "th"))}
            className="rounded-full bg-soft px-3 py-2 text-sm font-bold text-navy"
          >
            {language === "th" ? "TH" : "EN"}
          </button>
        </div>

        <section className="rounded-3xl bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-muted">
            {t("settings", language)}
          </h2>

          <div className="flex items-center justify-between gap-4 rounded-2xl bg-soft p-4">
            <div>
              <p className="font-bold text-navy">{t("demoMode", language)}</p>
              <p className="text-xs text-muted">{t("demoModeDescription", language)}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={mode === "demo"}
              onClick={() => handleToggleDemo(mode !== "demo")}
              className={`relative h-8 w-14 shrink-0 rounded-full transition ${
                mode === "demo" ? "bg-purple" : "bg-white"
              }`}
            >
              <span
                className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition ${
                  mode === "demo" ? "left-7 bg-white" : "left-1 bg-navy/30"
                }`}
              />
            </button>
          </div>

          <div className="mt-3 flex items-center justify-between gap-4 rounded-2xl bg-soft p-4">
            <div>
              <p className="font-bold text-navy">{language === "th" ? "🤝 เล่นด้วยกันใน Botopia" : "🤝 Play together in Botopia"}</p>
              <p className="text-xs text-muted">
                {language === "th"
                  ? "เด็กๆ ในบ้านเข้าห้องเดียวกันด้วยรหัส 4 หลัก แล้วเล่น Team Island คนละหุ่น ใช้ได้เฉพาะ Wi-Fi บ้าน (คอมเครื่องนี้ต้องเปิดอยู่) คุยกันได้แค่ประโยคสำเร็จรูปและสติกเกอร์ พิมพ์ข้อความเองไม่ได้ ตั้งค่านี้ใช้กับเครื่องนี้เท่านั้น"
                  : "Children at home join one room with a 4-digit code and play Team Island, one robot each. Home Wi-Fi only (this computer must be on). They talk only with ready-made phrases and stickers; nobody can type messages. This setting is for this device."}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={together}
              aria-label={language === "th" ? "เล่นด้วยกัน" : "Play together"}
              onClick={() => {
                setTogetherAllowed(!together);
                setTogether(!together);
              }}
              className={`relative h-8 w-14 shrink-0 rounded-full transition ${together ? "bg-purple" : "bg-white"}`}
            >
              <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition ${together ? "left-7 bg-white" : "left-1 bg-navy/30"}`} />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportFamilyData}
              className="rounded-full bg-soft px-4 py-2 text-sm font-bold text-navy"
            >
              ⬇️ {t("exportData", language)}
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-full bg-soft px-4 py-2 text-sm font-bold text-navy"
            >
              ⬆️ {t("importData", language)}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImport}
            />
            <button
              type="button"
              onClick={() => setShowChangePin((v) => !v)}
              className="rounded-full bg-soft px-4 py-2 text-sm font-bold text-navy"
            >
              🔑 {t("changePin", language)}
            </button>
          </div>

          {showChangePin && <ChangePinForm language={language} onDone={() => setShowChangePin(false)} />}
        </section>

        {/* Tab switcher */}
        <div className="flex gap-2 rounded-2xl bg-soft p-1">
          {(["overview", "screentime"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`flex-1 rounded-xl py-2 text-sm font-bold transition ${
                activeTab === tab ? "bg-white text-navy shadow-sm" : "text-muted"
              }`}
            >
              {tab === "overview"
                ? language === "th" ? "📊 ภาพรวม" : "📊 Overview"
                : language === "th" ? "⏰ ควบคุมเวลา" : "⏰ Screen Time"}
            </button>
          ))}
        </div>

        {activeTab === "overview" && (
          <section className="flex flex-col gap-4">
            <h2 className="text-sm font-bold uppercase tracking-wide text-muted">
              {t("perChild", language)}
            </h2>
            {profiles.map((profile) => (
              <div key={profile.id} className="flex flex-col gap-2">
                <ChildDashboardCard
                  profile={profile}
                  language={language}
                  onResetProgress={handleResetProgress}
                />
                <PrepResultsCard profileId={profile.id} name={profile.name} language={language} />
                <BotopiaParentCard profileId={profile.id} name={profile.name} language={language} />
              </div>
            ))}
          </section>
        )}

        {activeTab === "screentime" && (
          <section className="flex flex-col gap-4">
            <h2 className="text-sm font-bold uppercase tracking-wide text-muted">
              {language === "th" ? "ตั้งค่าเวลาอิสระแต่ละคน" : "Screen time per child"}
            </h2>
            {profiles.map((profile) => (
              <ScreenTimeSettingsCard
                key={profile.id}
                profile={profile}
                language={language}
                onChange={(updated) =>
                  setProfiles((prev) =>
                    prev.map((p) => (p.id === updated.id ? updated : p))
                  )
                }
              />
            ))}
          </section>
        )}
      </div>
    </div>
  );
}

function ChangePinForm({ language, onDone }: { language: Language; onDone: () => void }) {
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await verifyPin(currentPin);
    if (!ok) {
      setMessage(t("wrongPin", language));
      return;
    }
    if (newPin.length !== 4 || newPin !== confirmPin) {
      setMessage(t("pinMismatch", language));
      return;
    }
    await setPin(newPin);
    setMessage(t("pinUpdated", language));
    setCurrentPin("");
    setNewPin("");
    setConfirmPin("");
    setTimeout(onDone, 1200);
  };

  return (
    <form onSubmit={submit} className="mt-4 flex flex-col gap-2 rounded-2xl bg-soft p-4">
      <input
        type="password"
        inputMode="numeric"
        maxLength={4}
        placeholder={t("currentPin", language)}
        value={currentPin}
        onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, ""))}
        className="rounded-xl border border-white bg-white px-3 py-2 text-sm"
      />
      <input
        type="password"
        inputMode="numeric"
        maxLength={4}
        placeholder={t("newPin", language)}
        value={newPin}
        onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))}
        className="rounded-xl border border-white bg-white px-3 py-2 text-sm"
      />
      <input
        type="password"
        inputMode="numeric"
        maxLength={4}
        placeholder={t("confirmPin", language)}
        value={confirmPin}
        onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
        className="rounded-xl border border-white bg-white px-3 py-2 text-sm"
      />
      {message && <p className="text-xs font-semibold text-purple">{message}</p>}
      <button type="submit" className="rounded-full bg-purple px-4 py-2 text-sm font-bold text-white">
        {t("save", language)}
      </button>
    </form>
  );
}
