"use client";

// A signed-in child's home (real mode): big buttons to Botopia and School, their journey and trophies.
// Self-managed children and independent accounts also get "My settings" here.

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Profile } from "@/types";
import { getActiveProfile } from "@/lib/storage";
import { getMode } from "@/lib/mode";
import { localAccount, type Me } from "@/lib/account/client";
import { signOut } from "@/lib/account/session";
import { subscribeSync, syncVersion } from "@/lib/account/sync";
import MySettings from "@/components/account/MySettings";
import { tx } from "@/components/account/ui";
import { useDocTitle } from "@/hooks/useDocTitle";

export default function ChildHome() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [me, setMe] = useState<Me | null>(null);
  const [settings, setSettings] = useState(false);
  const [askOut, setAskOut] = useState(false);
  useDocTitle(profile ? tx(profile.language, "Botopia — เรียนรู้สู่ฝัน", "Botopia — learn toward your dream") : null);

  useEffect(() => {
    if (getMode() !== "real") {
      window.location.replace(getMode() === "guest" ? "/english" : "/");
      return;
    }
    const load = () => {
      const m = localAccount();
      if (!m) return;
      if (m.role === "parent") {
        window.location.replace("/parent");
        return;
      }
      setMe(m);
      setProfile(getActiveProfile());
    };
    // localStorage only exists in the browser
    load();
    let v = syncVersion();
    return subscribeSync(() => {
      if (syncVersion() !== v) {
        v = syncVersion();
        load();
      }
    });
  }, []);

  if (!me || !profile) return <div className="min-h-screen bg-background" />;
  const lang = profile.language;
  const allTiles = [
    { href: "/school", emoji: "🏫", label: tx(lang, "โรงเรียน", "School"), sub: tx(lang, "บทเรียนทุกวิชา", "Lessons for every subject"), color: "from-[#00B894] to-[#00967A]" },
    { href: "/botopia", emoji: "🤖", label: "Botopia", sub: tx(lang, "เกมเขียนโค้ดหุ่นยนต์", "Robot coding game"), color: "from-[#6C5CE7] to-[#5B4FCF]" },
    { href: "/journey/path", emoji: "🗺️", label: tx(lang, "อาชีพในฝัน", "My Dream Job"), sub: tx(lang, "ภารกิจพาไปให้ถึงฝัน", "Missions that take you there"), color: "from-[#C2410C] to-[#9A3412]" },
    { href: "/english", emoji: "🐦", label: tx(lang, "อังกฤษจากศูนย์", "English from zero"), sub: tx(lang, "Sky Bus English ทุกวัย", "Sky Bus English, every age"), color: "from-[#4f8ef7] to-[#2e6fd8]" },
  ];
  // an own account (no family) is for the free English ladder only
  const tiles = me.independent ? allTiles.filter((t) => t.href === "/english") : allTiles;
  // entrance practice is for Grades 4–6, the same ages as on /journey
  const prep = profile.age >= 9 && profile.age <= 12;
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#EEF2FF] to-[#FFF7E6] px-4 pb-16 pt-8">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <div className="flex items-center gap-4">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-5xl shadow">{profile.avatarEmoji}</span>
          <div className="flex-1">
            <p className="text-lg font-semibold text-muted">{tx(lang, "สวัสดี", "Hi")}</p>
            <h1 className="text-3xl font-extrabold text-navy">{profile.name}!</h1>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {tiles.map((t) => (
            <Link key={t.href} href={t.href} className={`flex min-h-40 flex-col justify-end rounded-3xl bg-gradient-to-br p-5 text-white shadow-lg transition active:scale-[0.98] ${t.color}`}>
              <span className="text-6xl">{t.emoji}</span>
              <span className="mt-2 text-3xl font-extrabold">{t.label}</span>
              <span className="text-base font-semibold opacity-90">{t.sub}</span>
            </Link>
          ))}
        </div>

        {!me.independent && <div className={`grid gap-3 ${prep ? "sm:grid-cols-2" : ""}`}>
          {prep && (
            <Link href="/prep" className="flex min-h-20 items-center gap-3 rounded-2xl bg-white p-4 text-lg font-extrabold text-navy shadow-sm">
              <span className="text-3xl">📝</span> {tx(lang, "ฝึกสอบเข้า ม.1 สาธิต", "Satit M.1 practice")}
            </Link>
          )}
          <Link href="/trophies" className="flex min-h-20 items-center gap-3 rounded-2xl bg-white p-4 text-lg font-extrabold text-navy shadow-sm">
            <span className="text-3xl">🏆</span> {tx(lang, "ถ้วยรางวัล", "Trophies")}
          </Link>
        </div>}

        <div className="flex flex-wrap gap-2">
          {(me.selfManaged || me.independent) && (
            <button type="button" onClick={() => setSettings((s) => !s)} className="min-h-12 rounded-2xl bg-white px-4 text-base font-bold text-navy shadow-sm">
              ⚙️ {tx(lang, "ตั้งค่าของฉัน", "My settings")}
            </button>
          )}
          {!me.independent && (
            <Link href="/parent" className="flex min-h-12 items-center rounded-2xl bg-white px-4 text-base font-bold text-navy shadow-sm">
              🧑 {tx(lang, "สำหรับผู้ปกครอง", "Grown-ups")}
            </Link>
          )}
          <button type="button" onClick={() => setAskOut(true)} className="min-h-12 rounded-2xl bg-white px-4 text-base font-bold text-navy shadow-sm">
            👋 {tx(lang, "ออกจากระบบ", "Sign out")}
          </button>
        </div>

        {askOut && (
          <div className="rounded-3xl bg-white p-5 shadow">
            <p className="text-lg font-bold text-navy">{tx(lang, "จะออกจากระบบไหม? ครั้งหน้าต้องใส่รหัสผ่านนะ", "Sign out? Next time you'll need your password.")}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => void signOut()} className="min-h-12 rounded-2xl bg-purple text-lg font-extrabold text-white">
                {tx(lang, "ออกจากระบบ", "Sign out")}
              </button>
              <button type="button" onClick={() => setAskOut(false)} className="min-h-12 rounded-2xl bg-soft text-lg font-bold text-navy">
                {tx(lang, "อยู่ต่อ", "Stay")}
              </button>
            </div>
          </div>
        )}

        {settings && <MySettings me={me} profile={profile} lang={lang} onChanged={(p) => setProfile(p)} />}
      </div>
    </div>
  );
}
