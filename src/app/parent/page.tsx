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
import ScheduleCard from "@/components/parent/ScheduleCard";
import PrepResultsCard from "@/components/parent/PrepResultsCard";
import BotopiaParentCard from "@/components/parent/BotopiaParentCard";
import JobsParentCard from "@/components/parent/JobsParentCard";
import SchoolParentCard from "@/components/parent/SchoolParentCard";
import LearningReportCard from "@/components/parent/LearningReportCard";
import { type ChatLogEntry, clearChatLog, readChatLog, setTogetherAllowed, togetherAllowed } from "@/lib/together/client";
import { setVoiceOn, voiceOn } from "@/lib/botopia/voice";
import { liveVoiceAllowed, setLiveVoiceAllowed } from "@/lib/together/voice";
import ParentArea from "@/components/account/ParentArea";
import { useLang } from "@/components/account/ui";

/**
 * Real mode: the cloud-account parent area. Demo mode: the local page below, behind the PIN.
 * Language: both follow the parent's own TH/EN choice (useLang, "ajarn.account.lang", this browser),
 * never a child's profile language, so every tab and card in the parent area is in one language.
 */
export default function ParentPage() {
  const [realMode, setRealMode] = useState<boolean | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRealMode(getMode() === "real");
  }, []);
  if (realMode === null) return <div className="min-h-screen bg-background" />;
  return realMode ? <ParentArea /> : <DemoParentPage />;
}

function DemoParentPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [language, setLanguage] = useLang();
  const [mode, setModeState] = useState<AppMode>("real");
  const [together, setTogether] = useState(true);
  const [readAloud, setReadAloud] = useState(true);
  const [liveTalk, setLiveTalk] = useState(false);
  const [chatLog, setChatLog] = useState<ChatLogEntry[]>([]);
  const [chatAll, setChatAll] = useState(false);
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
    setReadAloud(voiceOn());
    setLiveTalk(liveVoiceAllowed());
    setChatLog(readChatLog());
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
            <Link href="/" className="flex h-10 w-10 items-center justify-center rounded-full bg-soft text-xl" aria-label={language === "th" ? "กลับ" : "Back"}>
              ←
            </Link>
            <h1 className="text-xl font-extrabold text-navy sm:text-2xl">
              {t("parentDashboardTitle", language)}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setLanguage(language === "th" ? "en" : "th")}
            className="rounded-full bg-soft px-3 py-2 text-sm font-bold text-navy"
            aria-label={language === "th" ? "Switch to English" : "เปลี่ยนเป็นภาษาไทย"}
          >
            {language === "th" ? "EN" : "ไทย"}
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
              aria-label={t("demoMode", language)}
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
                  ? "เด็กๆ ในบ้านเข้าห้องเดียวกันด้วยรหัส 6 ตัว (ตัวอักษรและตัวเลข) แล้วเล่น Team Island คนละหุ่น ถ้าเล่นผ่านคอมที่บ้าน ต้องต่อ Wi-Fi บ้านและเปิดคอมไว้ ถ้าเล่นผ่านเว็บ Cloudflare เล่นได้ทุกที่ คุยกันได้ทั้งพิมพ์แชต ประโยคสำเร็จรูป และสติกเกอร์ เกมจะไม่ยอมส่งเบอร์โทร ที่อยู่ ลิงก์ และคำหยาบ ผู้ปกครองอ่านแชตย้อนหลังได้ด้านล่าง ตั้งค่านี้ใช้กับเครื่องนี้เท่านั้น"
                  : "Children at home join one room with a 6-character code (letters and numbers) and play Team Island, one robot each. On the home computer this needs the home Wi-Fi with the computer on; on the Cloudflare site it works anywhere. They can type chat messages, phrases and stickers; the game blocks phone numbers, addresses, links and rude words, and you can read the chat log below. This setting is for this device."}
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

          <div className="mt-3 flex items-center justify-between gap-4 rounded-2xl bg-soft p-4">
            <div>
              <p className="font-bold text-navy">{language === "th" ? "🎙️ คุยด้วยเสียงสดในห้องเล่นด้วยกัน" : "🎙️ Live talk in play-together rooms"}</p>
              <p className="text-xs text-muted">
                {language === "th"
                  ? "ปิดไว้เป็นค่าเริ่มต้น ถ้าเปิด เด็กๆ ในห้องเดียวกันคุยกันด้วยเสียงได้ โดยต้องกดปุ่มค้างไว้ตอนพูดเท่านั้น (ไมค์เปิดเฉพาะตอนกดค้าง) ทุกคนในห้องเห็นสัญลักษณ์ 🔴 เมื่อมีคนพูด เจ้าของห้องปิดเสียงหรือเชิญคนออกจากห้องได้ และทุกคนปิดเสียงคนอื่นในเครื่องตัวเองได้ เสียงส่งตรงระหว่างเครื่อง ไม่มีการอัดหรือเก็บเสียงไว้ที่ไหนเลย บันทึกแชตด้านล่างเก็บแค่ว่าใครพูดเมื่อไหร่และนานเท่าไร ขณะปิดอยู่ เกมจะไม่ขอใช้ไมโครโฟนเลย ตั้งค่านี้ใช้กับเครื่องนี้เท่านั้น"
                  : "Off by default. When on, children in the same room can talk by voice, only while they hold the talk button down (the microphone is open only while it is held). Everyone in the room sees 🔴 while someone talks; the room owner can mute or remove a player, and anyone can mute others on their own device. Audio goes straight between the devices and is NOT recorded anywhere; the chat log below keeps only who talked, when and for how long. While this is off, the game never asks for the microphone. This setting is for this device."}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={liveTalk}
              aria-label={language === "th" ? "คุยด้วยเสียงสด" : "Live talk"}
              onClick={() => {
                setLiveVoiceAllowed(!liveTalk);
                setLiveTalk(!liveTalk);
              }}
              className={`relative h-8 w-14 shrink-0 rounded-full transition ${liveTalk ? "bg-purple" : "bg-white"}`}
            >
              <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition ${liveTalk ? "left-7 bg-white" : "left-1 bg-navy/30"}`} />
            </button>
          </div>

          <div className="mt-3 flex items-center justify-between gap-4 rounded-2xl bg-soft p-4">
            <div>
              <p className="font-bold text-navy">{language === "th" ? "🔊 อ่านออกเสียงใน Little Bots" : "🔊 Read-aloud in Little Bots"}</p>
              <p className="text-xs text-muted">
                {language === "th"
                  ? "ด่าน Little Bots (ป.1-ป.3) อ่านภารกิจ คำใบ้ และการ์ด AI ออกเสียงเป็นภาษาอังกฤษด้วยเสียงของเบราว์เซอร์ ตั้งค่านี้ใช้กับเครื่องนี้เท่านั้น"
                  : "Little Bots levels (Grades 1-3) read the mission, hints and AI card aloud in English with the browser's voice. This setting is for this device."}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={readAloud}
              aria-label={language === "th" ? "อ่านออกเสียง" : "Read aloud"}
              onClick={() => {
                setVoiceOn(!readAloud);
                setReadAloud(!readAloud);
              }}
              className={`relative h-8 w-14 shrink-0 rounded-full transition ${readAloud ? "bg-purple" : "bg-white"}`}
            >
              <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition ${readAloud ? "left-7 bg-white" : "left-1 bg-navy/30"}`} />
            </button>
          </div>

          <div className="mt-3 rounded-2xl bg-soft p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold text-navy">{language === "th" ? "💬 บันทึกแชต Botopia (เครื่องนี้)" : "💬 Botopia chat log (this device)"}</p>
              {chatLog.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (!window.confirm(language === "th" ? "ลบบันทึกแชตทั้งหมดในเครื่องนี้?" : "Delete the whole chat log on this device?")) return;
                    clearChatLog();
                    setChatLog([]);
                  }}
                  className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-navy"
                >
                  {language === "th" ? "ลบบันทึก" : "Clear log"}
                </button>
              )}
            </div>
            <p className="text-xs text-muted">
              {language === "th"
                ? "ทุกข้อความที่เด็กๆ คุยกันในห้องเล่นด้วยกัน ที่มาถึงเครื่องนี้ (เก็บ 30 วัน) รวมข้อความที่เกมไม่ยอมส่ง เช่น เบอร์โทร ที่อยู่ หรือลิงก์ ส่วนการคุยด้วยเสียงสดจะบันทึกแค่ว่าใครพูดเมื่อไหร่ (🎙️) ไม่ได้อัดเสียงไว้"
                : "Every room message that reached this device (kept 30 days), including messages the game refused to send, such as phone numbers, addresses or links. Live talk shows who talked and when (🎙️); the audio itself is not recorded."}
            </p>
            {chatLog.length === 0 ? (
              <p className="mt-2 text-sm text-muted">{language === "th" ? "ยังไม่มีข้อความ" : "No messages yet."}</p>
            ) : (
              <ul className="mt-2 max-h-80 space-y-1 overflow-y-auto">
                {[...chatLog]
                  .reverse()
                  .slice(0, chatAll ? undefined : 60)
                  .map((e, i) => (
                    <li key={`${e.room}-${e.mid ?? "x"}-${e.at}-${i}`} className={`rounded-xl px-3 py-1.5 text-sm ${e.blocked ? "bg-[#fff0f0]" : e.voice ? "bg-[#f1ecff]" : "bg-white"}`}>
                      <span className="text-xs text-muted">
                        {new Date(e.at).toLocaleString(language === "th" ? "th-TH" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · {language === "th" ? "ห้อง" : "Room"} {e.room}
                      </span>
                      <br />
                      <span className="font-bold text-navy">
                        {e.emoji} {e.name}:
                      </span>{" "}
                      <span className="text-navy">{e.text}</span>
                      {e.blocked && (
                        <span className="ml-1 rounded-lg bg-[#e5383b] px-1.5 py-0.5 text-[11px] font-bold text-white">
                          {language === "th" ? "ไม่ได้ส่ง" : "not sent"}
                        </span>
                      )}
                    </li>
                  ))}
              </ul>
            )}
            {chatLog.length > 60 && !chatAll && (
              <button type="button" onClick={() => setChatAll(true)} className="mt-2 text-xs font-bold text-purple">
                {language === "th" ? `ดูทั้งหมด (${chatLog.length})` : `Show all (${chatLog.length})`}
              </button>
            )}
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
                : language === "th" ? "🎮📚 ตารางเล่น-เรียน" : "🎮📚 Family Schedule"}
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
                <LearningReportCard profileId={profile.id} name={profile.name} language={language} />
                <ChildDashboardCard
                  profile={profile}
                  language={language}
                  onResetProgress={handleResetProgress}
                />
                <SchoolParentCard profileId={profile.id} name={profile.name} age={profile.age} language={language} />
                <PrepResultsCard profileId={profile.id} name={profile.name} language={language} />
                <BotopiaParentCard profileId={profile.id} name={profile.name} language={language} />
                <JobsParentCard profileId={profile.id} language={language} name={profile.name} career={profile.career} onCareerSet={() => setProfiles(loadProfiles())} />
              </div>
            ))}
          </section>
        )}

        {activeTab === "screentime" && (
          <section className="flex flex-col gap-4">
            <h2 className="text-sm font-bold uppercase tracking-wide text-muted">
              {language === "th" ? "ตารางเล่น-เรียนของแต่ละคน" : "Family Schedule per child"}
            </h2>
            {profiles.map((profile) => (
              <ScheduleCard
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
