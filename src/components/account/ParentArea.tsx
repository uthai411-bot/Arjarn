"use client";

// The parent area in real mode (/parent). Not signed in as a parent: the parent sign-in. Signed in:
// children (add, edit, reset password, hand the device over, remove), each child's progress and
// time rules (the existing parent cards, fed by the cloud saves), family switches, the room chat log,
// guardians, recovery sheet, devices, password, and deleting the family's data.

import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import type { Language, Profile } from "@/types";
import { api, clearLocalAccount, errorText, localAccount, makeKey, usernameProblem, wipeChildren, type Me, type MeChild } from "@/lib/account/client";
import { checkName, checkUsername, MIN_PARENT_PASSWORD } from "@/lib/account/rules";
import { refreshMe, signIn, signOut } from "@/lib/account/session";
import { CHATLOG_PREFIX, subscribeSync, syncNow, syncVersion } from "@/lib/account/sync";
import { loadProfiles, resetProfileProgress } from "@/lib/storage";
import { setMode } from "@/lib/mode";
import { ensureDemoDataSeeded } from "@/lib/demoData";
import type { ChatLogEntry } from "@/lib/together/client";
import { FamilyRanking } from "@/components/child/Points";
import ChildPanel from "@/components/parent/ChildPanel";
import { ChildPicker, Fold } from "@/components/parent/parts";
import { Big, Check, ErrorNote, Field, LangSwitch, Modal, PasswordField, passwordProblem, Small, tx, useLang } from "./ui";
import { useRecheck } from "./Recheck";
import { ChildForm, ResetChildPassword } from "./ChildForm";
import RecoveryCodeCard from "./RecoveryCodeCard";
import RecoverySheet from "./RecoverySheet";
import MembershipCard, { dateText } from "./MembershipCard";

export default function ParentArea() {
  const [lang, setLang] = useLang();
  const [me, setMe] = useState<Me | null | undefined>(undefined);

  useEffect(() => {
    const m = localAccount();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMe(m);
    if (m?.role === "parent") void refreshMe().then((r) => r && setMe(r));
  }, []);

  if (me === undefined) return <div className="min-h-screen bg-background" />;
  if (!me || me.role !== "parent") return <ParentGate lang={lang} setLang={setLang} child={me?.role === "child" ? me : null} />;
  return <Family lang={lang} setLang={setLang} me={me} setMe={setMe} />;
}

function ParentGate({ lang, setLang, child }: { lang: Language; setLang: (l: Language) => void; child: Me | null }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [stay, setStay] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const r = await signIn(username, password, stay);
    if (!r.ok) {
      setErr(errorText(r, lang));
      setBusy(false);
    } else if (r.role !== "parent") {
      setErr(tx(lang, "นี่คือบัญชีเด็ก หน้านี้สำหรับผู้ปกครองเท่านั้น", "That's a child's account. This page is for parents only."));
      setBusy(false);
    }
  };
  return (
    <div className="flex min-h-screen flex-col items-center bg-background px-4 py-8">
      <div className="mb-4 flex w-full max-w-md items-center justify-between">
        <Link href={child ? "/home" : "/"} className="flex h-11 w-11 items-center justify-center rounded-full bg-soft text-xl" aria-label={tx(lang, "กลับ", "Back")}>
          ←
        </Link>
        <LangSwitch lang={lang} setLang={setLang} />
      </div>
      <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-4 rounded-3xl bg-white p-6 shadow">
        <h1 className="text-2xl font-extrabold text-navy">🔒 {tx(lang, "สำหรับผู้ปกครองเท่านั้น", "Grown-ups only")}</h1>
        {child && (
          <p className="rounded-2xl bg-soft p-3 text-sm text-navy">
            {tx(lang, `ตอนนี้ ${child.user.name} ใช้เครื่องนี้อยู่ ถ้าผู้ปกครองเข้าสู่ระบบ ${child.user.name} จะออกจากระบบ (ส่งเครื่องคืนได้จากหน้าผู้ปกครอง)`, `${child.user.name} is using this device. Signing in as a parent signs ${child.user.name} out (you can hand the device back from the parent page).`)}
          </p>
        )}
        <Field label={tx(lang, "ชื่อผู้ใช้ผู้ปกครอง", "Parent username")} value={username} onChange={setUsername} autoComplete="username" lower maxLength={20} />
        <PasswordField label={tx(lang, "รหัสผ่าน", "Password")} value={password} onChange={setPassword} lang={lang} />
        <Check checked={stay} onChange={setStay}>
          {tx(lang, "อยู่ในระบบต่อ (เฉพาะโทรศัพท์ของคุณเอง)", "Stay signed in (only on your own phone)")}
        </Check>
        <ErrorNote text={err} />
        <Big busy={busy}>{tx(lang, "เข้าสู่ระบบ", "Sign in")}</Big>
        <Link href="/" className="text-center text-base font-bold text-purple">
          {tx(lang, "ลืมรหัสผ่าน หรือยังไม่มีบัญชี?", "Forgot your password, or no account yet?")}
        </Link>
      </form>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-sm">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-muted">{title}</h2>
      {children}
    </section>
  );
}

function Toggle({ on, label, desc, onChange }: { on: boolean; label: string; desc: string; onChange: (v: boolean) => void }) {
  return (
    <div className="mt-3 flex items-center justify-between gap-4 rounded-2xl bg-soft p-4">
      <div>
        <p className="font-bold text-navy">{label}</p>
        <p className="text-xs text-muted">{desc}</p>
      </div>
      <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`relative h-8 w-14 shrink-0 rounded-full transition ${on ? "bg-purple" : "bg-white"}`}>
        <span className={`absolute top-1 h-6 w-6 rounded-full shadow transition ${on ? "left-7 bg-white" : "left-1 bg-navy/30"}`} />
      </button>
    </div>
  );
}

function Family({ lang, setLang, me, setMe }: { lang: Language; setLang: (l: Language) => void; me: Me; setMe: (m: Me) => void }) {
  const recheck = useRecheck(me.user.username, lang);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  // back from a checkout page (membership on): open the Account tab where the membership card is
  const [tab, setTab] = useState<"children" | "family" | "account">(() =>
    me.membership?.enabled && typeof window !== "undefined" && new URLSearchParams(window.location.search).has("fake_checkout") ? "account" : "children",
  );
  const [edit, setEdit] = useState<MeChild | "new" | null>(null);
  const [reset, setReset] = useState<MeChild | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [sheet, setSheet] = useState<string | null>(null);
  const [, setTick] = useState(0);

  const reload = useCallback(() => {
    const m = localAccount();
    if (m) setMe(m);
    setProfiles(loadProfiles());
    setTick((t) => t + 1);
  }, [setMe]);

  useEffect(() => {
    // localStorage only exists in the browser; then pull every child's cloud save
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reload();
    void syncNow().then(reload);
    let v = syncVersion();
    return subscribeSync(() => {
      if (syncVersion() !== v) {
        v = syncVersion();
        reload();
      }
    });
  }, [reload]);

  const fail = (r: { error: string; wait?: number }) => setErr(errorText(r, lang));

  const handOver = async (c: MeChild) => {
    if (!window.confirm(tx(lang, `ส่งเครื่องนี้ให้ ${c.name}? คุณจะออกจากระบบผู้ปกครองบนเครื่องนี้`, `Hand this device to ${c.name}? You'll be signed out as a parent here.`))) return;
    await syncNow();
    const r = await api("POST", "switch", { childId: c.id });
    if (!r.ok) return fail(r);
    clearLocalAccount();
    const m = await refreshMe();
    window.location.replace(m ? "/home" : "/");
  };

  const removeChild = async (c: MeChild) => {
    if (!window.confirm(tx(lang, `ลบ ${c.name} และความคืบหน้าทั้งหมดบนคลาวด์ถาวร?`, `Remove ${c.name} and all their cloud progress for good?`))) return;
    const key = await recheck.ask(tx(lang, `ลบโปรไฟล์ ${c.name}`, `Remove ${c.name}'s profile.`));
    if (!key) return;
    const r = await api("DELETE", `children/${c.id}`, { parentKey: key });
    if (!r.ok) return fail(r);
    wipeChildren([c.id]);
    await refreshMe();
    reload();
  };

  const setSetting = async (k: keyof Me["settings"], v: boolean) => {
    const r = await api<{ settings: Me["settings"] }>("PUT", "settings", { [k]: v });
    if (!r.ok) return fail(r);
    await refreshMe();
    reload();
  };

  const maxChildren = Math.min(8, me.membership?.enabled && me.membership.maxChildren ? me.membership.maxChildren : 8);
  const child = me.children.find((c) => c.id === picked) ?? me.children[0];
  const childProfile = child && profiles.find((x) => x.id === child.id);
  const tabs = [
    ["children", tx(lang, "👧 ลูกๆ", "👧 Children")],
    ["family", tx(lang, "🏠 ครอบครัว", "🏠 Family")],
    ["account", tx(lang, "🔑 บัญชี", "🔑 Account")],
  ] as const;

  return (
    <div className="min-h-screen bg-background px-4 py-6 sm:px-8 sm:py-10">
      {recheck.node}
      <div className="mx-auto flex max-w-3xl flex-col gap-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-extrabold text-navy">{tx(lang, "หน้าผู้ปกครอง", "Parent area")}</h1>
            <p className="text-sm text-muted">
              {me.user.name} · @{me.user.username}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={busy}
              aria-label={tx(lang, "โหลดข้อมูลล่าสุดของลูก", "Load the children's latest data")}
              title={tx(lang, "โหลดข้อมูลล่าสุดของลูก", "Load the children's latest data")}
              onClick={() => {
                setBusy(true);
                void syncNow()
                  .catch(() => false)
                  .then(() => {
                    reload();
                    setBusy(false);
                  });
              }}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-soft text-lg disabled:opacity-60"
            >
              <span aria-hidden className={busy ? "animate-spin" : ""}>
                🔄
              </span>
            </button>
            <LangSwitch lang={lang} setLang={setLang} />
            <Small onClick={() => void signOut()}>{tx(lang, "ออกจากระบบ", "Sign out")}</Small>
          </div>
        </div>

        <div role="tablist" className="flex gap-2 rounded-2xl bg-soft p-1">
          {tabs.map(([id, label]) => (
            <button key={id} role="tab" type="button" aria-selected={tab === id} onClick={() => setTab(id)} className={`min-h-11 flex-1 rounded-xl text-sm font-bold ${tab === id ? "bg-white text-navy shadow-sm" : "text-muted"}`}>
              {label}
            </button>
          ))}
        </div>
        <ErrorNote text={err} />
        {me.membership?.enabled && me.membership.trialEndsSoon && tab !== "account" && (
          <p className="rounded-2xl bg-[#fff8e1] px-4 py-3 text-sm text-[#5c4300]">
            {tx(lang, `ช่วงทดลองใช้ฟรีจะจบวันที่ ${dateText(me.membership.trialEnd, lang)} ดูหรือยกเลิกได้ที่แท็บบัญชี`, `Your free trial ends on ${dateText(me.membership.trialEnd, lang)}. You can look at it or cancel in the Account tab.`)}
          </p>
        )}

        {tab === "children" && (
          <>
            {me.children.length === 0 && (
              <div className="rounded-3xl bg-white p-6 text-center shadow-sm">
                <p className="text-4xl">👋</p>
                <p className="mt-2 text-lg font-bold text-navy">{tx(lang, "เพิ่มโปรไฟล์ลูกคนแรกกันเลย", "Add your first child")}</p>
                <p className="text-sm text-muted">{tx(lang, "แต่ละคนมีชื่อผู้ใช้และรหัสผ่านของตัวเอง", "Each child gets their own username and password.")}</p>
              </div>
            )}
            {me.children.length > 0 && <ChildPicker items={me.children} value={child?.id ?? null} onPick={setPicked} onAdd={me.children.length < maxChildren ? () => setEdit("new") : undefined} lang={lang} />}
            {child && childProfile && (
              <ChildPanel
                key={child.id}
                profile={childProfile}
                language={lang}
                onChange={() => reload()}
                onResetProgress={(id) => {
                  resetProfileProgress(id);
                  reload();
                }}
                account={
                  <Fold title={`🔑 ${tx(lang, "บัญชีและเครื่องของลูก", "Account and device")}`} hint={`@${child.username} · ${tx(lang, `${child.age} ปี`, `age ${child.age}`)}${child.selfManaged ? ` · ${tx(lang, "ดูแลตัวเอง", "self-managed")}` : ""}`}>
                    <div className="flex flex-wrap gap-2">
                      <Small onClick={() => setEdit(child)}>✏️ {tx(lang, "แก้ไขชื่อ อายุ รูป", "Edit name, age, picture")}</Small>
                      <Small onClick={() => setReset(child)}>🔑 {tx(lang, "ตั้งรหัสผ่านใหม่", "Reset password")}</Small>
                      <Small onClick={() => void handOver(child)}>📲 {tx(lang, `ส่งเครื่องให้ ${child.name}`, `Hand device to ${child.name}`)}</Small>
                      <Small tone="red" onClick={() => void removeChild(child)}>
                        🗑️ {tx(lang, "ลบโปรไฟล์", "Remove profile")}
                      </Small>
                    </div>
                    <div className="mt-3">
                      <Backups lang={lang} child={child} onRestored={() => void syncNow().then(reload)} />
                    </div>
                  </Fold>
                }
              />
            )}
            {me.children.length === 0 && (
              <Big type="button" onClick={() => setEdit("new")}>
                ➕ {tx(lang, "เพิ่มโปรไฟล์ลูก", "Add a child")}
              </Big>
            )}
          </>
        )}

        {tab === "family" && (
          <>
            <Section title={tx(lang, "ตั้งค่าครอบครัว (ทุกเครื่องของครอบครัว)", "Family settings (every family device)")}>
              <Toggle
                on={me.settings.together}
                onChange={(v) => void setSetting("together", v)}
                label={tx(lang, "🤝 เล่นด้วยกันใน Botopia", "🤝 Play together in Botopia")}
                desc={tx(
                  lang,
                  "เด็กๆ ในครอบครัวเข้าห้องเดียวกันด้วยรหัส 6 ตัว ห้องเปิดเฉพาะคนในครอบครัวที่เข้าสู่ระบบแล้ว เกมไม่ยอมส่งเบอร์โทร ที่อยู่ ลิงก์ และคำหยาบ อ่านแชตย้อนหลังได้ด้านล่าง",
                  "Children in your family join one room with a 6-character code. Rooms are only for your signed-in family. The game blocks phone numbers, addresses, links and rude words; read the chat log below.",
                )}
              />
              <Toggle
                on={me.settings.liveVoice}
                onChange={(v) => void setSetting("liveVoice", v)}
                label={tx(lang, "🎙️ คุยด้วยเสียงสดในห้องเล่นด้วยกัน", "🎙️ Live talk in play-together rooms")}
                desc={tx(lang, "ปิดไว้เป็นค่าเริ่มต้น กดค้างเพื่อพูดเท่านั้น ไม่มีการอัดเสียง บันทึกแค่ว่าใครพูดเมื่อไหร่", "Off by default. Hold-to-talk only; audio is never recorded; the log keeps who talked and when.")}
              />
              <Toggle
                on={me.settings.readAloud}
                onChange={(v) => void setSetting("readAloud", v)}
                label={tx(lang, "🔊 อ่านออกเสียงใน Little Bots", "🔊 Read-aloud in Little Bots")}
                desc={tx(lang, "ด่าน ป.1-ป.3 อ่านภารกิจและคำใบ้ออกเสียง", "Grade 1-3 levels read the mission and hints aloud.")}
              />
              <Toggle
                on={me.settings.ranking !== false}
                onChange={(v) => void setSetting("ranking", v)}
                label={tx(lang, "🏅 อันดับในบ้าน", "🏅 Family ranking")}
                desc={tx(lang, "ลูกๆ เห็นแต้มสะสมของกันและกัน เริ่มนับใหม่ทุกวันจันทร์ เห็นเฉพาะแต้ม ไม่เห็นคะแนนหรือข้อที่ผิด ถ้าปิด แต่ละคนยังสะสมแต้มของตัวเองได้", "Your children see each other's points, counted again from every Monday. Only points, never scores or mistakes. When off, each child still collects their own points.")}
              />
            </Section>
            <FamilyRanking key={String(me.settings.ranking)} lang={lang} />
            <ChatLogs lang={lang} me={me} />
            <Section title={tx(lang, "ผู้ปกครอง", "Guardians")}>
              <Guardians lang={lang} me={me} askKey={recheck.ask} onChanged={() => void refreshMe().then(reload)} onError={fail} />
            </Section>
          </>
        )}

        {tab === "account" && (
          <>
            {me.membership?.enabled && (
              <Section title={tx(lang, "⭐ สมาชิก", "⭐ Membership")}>
                <MembershipCard lang={lang} askKey={recheck.ask} onChanged={reload} />
              </Section>
            )}
            <Section title={tx(lang, "กู้คืนบัญชี", "Account recovery")}>
              <p className="mb-3 text-sm text-muted">
                {tx(
                  lang,
                  "ถ้าลืมรหัสผ่าน: ใช้รหัสกู้คืน หรือให้ผู้ปกครองอีกคนตั้งรหัสผ่านใหม่ให้ (เพิ่มได้ในแท็บครอบครัว) ถ้าไม่มีทั้งสองอย่าง เจ้าของเว็บออกรหัสกู้คืนใหม่ให้ได้",
                  "Forgot your password? Use your recovery code, or have another guardian reset it (add one in the Family tab). If both are lost, the site owner can issue a new recovery code.",
                )}
              </p>
              <Small
                onClick={async () => {
                  const key = await recheck.ask(tx(lang, "จะสร้างรหัสกู้คืนใหม่สำหรับแผ่นกู้คืน รหัสเก่าจะใช้ไม่ได้", "This makes a new recovery code for the sheet; the old code stops working."));
                  if (!key) return;
                  const r = await api<{ recoveryCode: string }>("POST", "recovery-code", { key });
                  if (r.ok) setSheet(r.recoveryCode);
                  else fail(r);
                }}
              >
                🖨️ {tx(lang, "พิมพ์/บันทึกแผ่นกู้คืน", "Print/save recovery sheet")}
              </Small>
            </Section>
            <Section title={tx(lang, "อุปกรณ์ที่เข้าสู่ระบบ", "Signed-in devices")}>
              <Devices lang={lang} askKey={recheck.ask} onError={fail} />
            </Section>
            <Section title={tx(lang, "เปลี่ยนรหัสผ่านของฉัน", "Change my password")}>
              <OwnPassword lang={lang} me={me} onError={fail} />
            </Section>
            <Section title={tx(lang, "โหมดสาธิต", "Demo mode")}>
              <p className="mb-3 text-sm text-muted">{tx(lang, "ลองแอปด้วยเด็กตัวอย่างบนเครื่องนี้ ข้อมูลไม่ไปที่คลาวด์ และไม่ปนกับข้อมูลจริง", "Try the app with sample children on this device. Nothing goes to the cloud or mixes with real data.")}</p>
              <Small
                onClick={() => {
                  setMode("demo");
                  ensureDemoDataSeeded();
                  window.location.replace("/");
                }}
              >
                🧪 {tx(lang, "เปิดโหมดสาธิตบนเครื่องนี้", "Turn on demo mode on this device")}
              </Small>
            </Section>
            <Section title={tx(lang, "ลบข้อมูลครอบครัวของฉัน", "Delete my family's data")}>
              <p className="mb-3 text-sm text-muted">
                {tx(lang, "ลบบัญชีผู้ปกครองทุกคน โปรไฟล์ลูกทุกคน ความคืบหน้าบนคลาวด์ สำเนาสำรอง และการเข้าสู่ระบบทุกเครื่อง ถาวร ย้อนกลับไม่ได้", "Deletes every guardian, every child profile, all cloud progress, backups and every signed-in device, for good. This can't be undone.")}
              </p>
              <Small
                tone="red"
                onClick={async () => {
                  if (window.prompt(tx(lang, "พิมพ์ DELETE เพื่อลบข้อมูลครอบครัวทั้งหมดถาวร", "Type DELETE to delete all your family's data for good.")) !== "DELETE") return;
                  const key = await recheck.ask(tx(lang, "ลบข้อมูลครอบครัวทั้งหมดถาวร", "Delete all family data for good."));
                  if (!key) return;
                  const r = await api("POST", "delete-family", { key, confirm: "DELETE" });
                  if (!r.ok) return fail(r);
                  wipeChildren(me.children.map((c) => c.id));
                  clearLocalAccount();
                  window.localStorage.removeItem("ajarn.account.recent");
                  window.location.replace("/");
                }}
              >
                🗑️ {tx(lang, "ลบข้อมูลครอบครัวของฉัน", "Delete my family's data")}
              </Small>
            </Section>
          </>
        )}
      </div>
      {edit && (
        <ChildForm
          lang={lang}
          child={edit === "new" ? undefined : edit}
          profile={edit === "new" ? undefined : profiles.find((p) => p.id === edit.id)}
          onClose={(changed) => {
            setEdit(null);
            if (changed) reload();
          }}
        />
      )}
      {reset && <ResetChildPassword lang={lang} child={reset} askKey={recheck.ask} onClose={() => setReset(null)} />}
      {sheet && <RecoverySheet me={me} code={sheet} lang={lang} onClose={() => setSheet(null)} />}
    </div>
  );
}

function ChatLogs({ lang, me }: { lang: Language; me: Me }) {
  const [all, setAll] = useState(false);
  let log: (ChatLogEntry & { child: string })[] = [];
  if (typeof window !== "undefined") {
    for (const c of me.children) {
      try {
        const v = JSON.parse(window.localStorage.getItem(CHATLOG_PREFIX + c.id) ?? "[]");
        if (Array.isArray(v)) log.push(...v.map((e: ChatLogEntry) => ({ ...e, child: c.name })));
      } catch {
        /* skip */
      }
    }
  }
  const seen = new Set<string>();
  log = log.filter((e) => (e.mid === null ? true : !seen.has(`${e.room}:${e.mid}`) && !!seen.add(`${e.room}:${e.mid}`))).sort((a, b) => b.at - a.at);
  return (
    <Section title={tx(lang, "💬 บันทึกแชตห้องเล่นด้วยกัน", "💬 Play-together chat log")}>
      <p className="text-xs text-muted">
        {tx(lang, "ข้อความในห้องที่มาถึงเครื่องของลูกๆ (เก็บ 30 วัน) รวมข้อความที่เกมไม่ยอมส่ง อัปเดตเมื่อเครื่องของลูกออนไลน์", "Room messages that reached your children's devices (kept 30 days), including ones the game refused to send. Updates when their devices are online.")}
      </p>
      {log.length === 0 ? (
        <p className="mt-2 text-sm text-muted">{tx(lang, "ยังไม่มีข้อความ", "No messages yet.")}</p>
      ) : (
        <ul className="mt-2 max-h-80 space-y-1 overflow-y-auto">
          {log.slice(0, all ? undefined : 60).map((e, i) => (
            <li key={`${e.room}-${e.mid ?? "x"}-${e.at}-${i}`} className={`rounded-xl px-3 py-1.5 text-sm ${e.blocked ? "bg-[#fff0f0]" : e.voice ? "bg-[#f1ecff]" : "bg-soft"}`}>
              <span className="text-xs text-muted">
                {new Date(e.at).toLocaleString(lang === "th" ? "th-TH" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · {tx(lang, "ห้อง", "Room")} {e.room} · {tx(lang, "เครื่องของ", "on")} {e.child}
              </span>
              <br />
              <span className="font-bold text-navy">
                {e.emoji} {e.name}:
              </span>{" "}
              <span className="text-navy">{e.text}</span>
              {e.blocked && <span className="ml-1 rounded-lg bg-[#e5383b] px-1.5 py-0.5 text-[11px] font-bold text-white">{tx(lang, "ไม่ได้ส่ง", "not sent")}</span>}
            </li>
          ))}
        </ul>
      )}
      {log.length > 60 && !all && (
        <button type="button" onClick={() => setAll(true)} className="mt-2 text-xs font-bold text-purple">
          {tx(lang, `ดูทั้งหมด (${log.length})`, `Show all (${log.length})`)}
        </button>
      )}
    </Section>
  );
}

function Backups({ lang, child, onRestored }: { lang: Language; child: MeChild; onRestored: () => void }) {
  const [list, setList] = useState<{ id: number; k: string; at: number; saved: number; why: string; size: number }[] | null>(null);
  if (!list)
    return (
      <button type="button" onClick={async () => {
        const r = await api<{ backups: NonNullable<typeof list> }>("GET", `backups/${child.id}`);
        setList(r.ok ? r.backups : []);
      }} className="self-start text-xs font-bold text-purple">
        🗂️ {tx(lang, "สำเนาสำรองบนคลาวด์ (เมื่อสองเครื่องบันทึกพร้อมกัน)", "Cloud backups (when two devices saved at once)")}
      </button>
    );
  return (
    <div className="rounded-2xl bg-white p-4 text-sm shadow-sm">
      <p className="font-bold text-navy">🗂️ {tx(lang, `สำเนาสำรองของ ${child.name}`, `${child.name}'s backups`)}</p>
      {list.length === 0 ? (
        <p className="text-muted">{tx(lang, "ยังไม่มี", "None yet.")}</p>
      ) : (
        <ul className="mt-2 space-y-1">
          {list.map((b) => (
            <li key={b.id} className="flex items-center justify-between gap-2 rounded-xl bg-soft px-3 py-2">
              <span>
                <b>{b.k.replace(/^@(store:|profile\.)?/, "").replace(/\.c[a-z0-9]{12}/, "")}</b> · {new Date(b.at).toLocaleString(lang === "th" ? "th-TH" : "en-GB")} · {Math.ceil(b.size / 1024)} KB
              </span>
              <Small
                onClick={async () => {
                  if (!window.confirm(tx(lang, "ใช้สำเนานี้แทนของตอนนี้? (ของตอนนี้จะถูกเก็บเป็นสำเนาสำรอง)", "Use this copy instead of the current one? (The current one is kept as a backup.)"))) return;
                  const r = await api("POST", `backups/${child.id}/restore`, { id: b.id });
                  if (r.ok) onRestored();
                }}
              >
                ↩️ {tx(lang, "กู้คืน", "Restore")}
              </Small>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Guardians({ lang, me, askKey, onChanged, onError }: { lang: Language; me: Me; askKey: (why: string) => Promise<string | null>; onChanged: () => void; onError: (r: { error: string }) => void }) {
  const [adding, setAdding] = useState(false);
  const [resetFor, setResetFor] = useState<{ id: string; username: string; name: string } | null>(null);
  const [code, setCode] = useState<{ code: string; who: string } | null>(null);
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-muted">
        {tx(lang, "เพิ่มผู้ปกครองอีกคน (เช่น แม่หรือพ่อ) ที่มีชื่อผู้ใช้และรหัสผ่านของตัวเอง ผู้ปกครองแต่ละคนตั้งรหัสผ่านใหม่ให้กันได้ ถ้าใครลืม", "Add another guardian (e.g. the other parent) with their own username and password. Guardians can reset each other's password if one forgets.")}
      </p>
      {me.guardians.map((g) => (
        <div key={g.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-soft p-3">
          <span className="font-bold text-navy">
            🧑 {g.name} <span className="font-mono text-sm font-normal text-muted">@{g.username}</span> {g.me && <span className="text-xs text-muted">({tx(lang, "คุณ", "you")})</span>}
          </span>
          {!g.me && (
            <div className="flex gap-2">
              <Small onClick={() => setResetFor(g)}>🔑 {tx(lang, "ตั้งรหัสผ่านใหม่", "Reset password")}</Small>
              <Small
                tone="red"
                onClick={async () => {
                  const key = await askKey(tx(lang, `ลบผู้ปกครอง ${g.name}`, `Remove guardian ${g.name}.`));
                  if (!key) return;
                  const r = await api("DELETE", `guardians/${g.id}`, { parentKey: key });
                  if (r.ok) onChanged();
                  else onError(r);
                }}
              >
                {tx(lang, "ลบ", "Remove")}
              </Small>
            </div>
          )}
        </div>
      ))}
      {me.guardians.length < 4 && !adding && <Small onClick={() => setAdding(true)}>➕ {tx(lang, "เพิ่มผู้ปกครองอีกคน", "Add a second guardian")}</Small>}
      {adding && (
        <NewLogin
          lang={lang}
          title={tx(lang, "ผู้ปกครองคนใหม่", "New guardian")}
          withName
          onCancel={() => setAdding(false)}
          onSubmit={async (username, password, name) => {
            const key = await askKey(tx(lang, "เพิ่มผู้ปกครองอีกคน", "Add another guardian."));
            if (!key) return null;
            const r = await api<{ recoveryCode: string }>("POST", "guardians", { username, key: await makeKey(username, password), name, parentKey: key });
            if (!r.ok) return r;
            setAdding(false);
            setCode({ code: r.recoveryCode, who: `@${username}` });
            onChanged();
            return null;
          }}
        />
      )}
      {resetFor && (
        <Modal onClose={() => setResetFor(null)}>
          <NewLogin
            lang={lang}
            title={tx(lang, `รหัสผ่านใหม่ของ ${resetFor.name}`, `New password for ${resetFor.name}`)}
            fixedUsername={resetFor.username}
            onCancel={() => setResetFor(null)}
            onSubmit={async (username, password) => {
              const key = await askKey(tx(lang, `ตั้งรหัสผ่านใหม่ให้ ${resetFor.name} (เขาจะออกจากระบบทุกเครื่อง)`, `Set a new password for ${resetFor.name} (they'll be signed out everywhere).`));
              if (!key) return null;
              const r = await api("POST", `guardians/${resetFor.id}/password`, { key: await makeKey(username, password), parentKey: key });
              if (!r.ok) return r;
              setResetFor(null);
              window.alert(tx(lang, "ตั้งรหัสผ่านใหม่แล้ว บอกรหัสผ่านใหม่ให้เขาทราบ", "Done. Tell them their new password."));
              return null;
            }}
          />
        </Modal>
      )}
      {code && (
        <Modal onClose={() => setCode(null)}>
          <p className="mb-3 text-sm text-muted">{tx(lang, "ให้รหัสกู้คืนนี้กับผู้ปกครองคนใหม่", "Give this recovery code to the new guardian.")}</p>
          <RecoveryCodeCard lang={lang} code={code.code} who={code.who} onDone={() => setCode(null)} />
        </Modal>
      )}
    </div>
  );
}

/** Username + password (+ nickname) form for a guardian. */
function NewLogin({ lang, title, withName, fixedUsername, onSubmit, onCancel }: { lang: Language; title: string; withName?: boolean; fixedUsername?: string; onSubmit: (u: string, p: string, name?: string) => Promise<{ error: string; wait?: number } | null>; onCancel: () => void }) {
  const [username, setUsername] = useState(fixedUsername ?? "");
  const [name, setName] = useState("");
  const [pw, setPw] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const u = checkUsername(username);
    if (!u.ok) return setErr(usernameProblem(u.problem, lang));
    if (withName && name && !checkName(name)) return setErr(errorText({ error: "bad_name" }, lang));
    const p = passwordProblem(pw, again, MIN_PARENT_PASSWORD, lang);
    if (p) return setErr(p);
    setBusy(true);
    setErr(null);
    const r = await onSubmit(u.username, pw, name || undefined);
    setBusy(false);
    if (r) setErr(errorText(r, lang));
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-3 rounded-2xl bg-soft p-4">
      <p className="text-lg font-extrabold text-navy">{title}</p>
      {!fixedUsername && <Field label={tx(lang, "ชื่อผู้ใช้", "Username")} value={username} onChange={setUsername} lower maxLength={20} />}
      {withName && <Field label={tx(lang, "ชื่อที่เด็กๆ เห็น (ไม่บังคับ)", "Name the kids see (optional)")} value={name} onChange={setName} maxLength={20} />}
      <PasswordField label={tx(lang, `รหัสผ่าน (อย่างน้อย ${MIN_PARENT_PASSWORD} ตัว)`, `Password (at least ${MIN_PARENT_PASSWORD} characters)`)} value={pw} onChange={setPw} lang={lang} autoComplete="new-password" />
      <PasswordField label={tx(lang, "พิมพ์อีกครั้ง", "Again")} value={again} onChange={setAgain} lang={lang} autoComplete="new-password" />
      <ErrorNote text={err} />
      <div className="grid grid-cols-2 gap-2">
        <Big busy={busy}>{tx(lang, "บันทึก", "Save")}</Big>
        <Big type="button" tone="soft" onClick={onCancel}>
          {tx(lang, "ยกเลิก", "Cancel")}
        </Big>
      </div>
    </form>
  );
}

function Devices({ lang, askKey, onError }: { lang: Language; askKey: (why: string) => Promise<string | null>; onError: (r: { error: string }) => void }) {
  const [list, setList] = useState<{ id: string; who: string; kind: string; label: string; lastSeen: number; current: boolean }[]>([]);
  const load = useCallback(async () => {
    const r = await api<{ sessions: typeof list }>("GET", "sessions");
    if (r.ok) setList(r.sessions);
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);
  const out = async (scope: "me" | "family") => {
    const key = await askKey(scope === "family" ? tx(lang, "ออกจากระบบทุกเครื่องในครอบครัว รวมเครื่องของลูกๆ และเครื่องนี้", "Sign out every device in the family, including the children's and this one.") : tx(lang, "ออกจากระบบทุกเครื่องของคุณ รวมเครื่องนี้", "Sign out all your devices, including this one."));
    if (!key) return;
    const r = await api("POST", "sessions/revoke-all", { key, scope });
    if (!r.ok) return onError(r);
    clearLocalAccount();
    window.location.replace("/");
  };
  return (
    <div className="flex flex-col gap-2">
      {list.map((s) => (
        <div key={s.id} className="flex items-center justify-between gap-2 rounded-2xl bg-soft p-3 text-sm">
          <span>
            <b className="text-navy">{s.who}</b> · {s.label}
            {s.current && <b className="text-purple"> · {tx(lang, "เครื่องนี้", "this device")}</b>}
            <br />
            <span className="text-xs text-muted">
              {tx(lang, "ใช้ล่าสุด", "last used")} {new Date(s.lastSeen).toLocaleDateString(lang === "th" ? "th-TH" : "en-GB", { day: "numeric", month: "short" })}
            </span>
          </span>
          <Small
            onClick={async () => {
              const r = await api<{ signedOut: boolean }>("DELETE", `sessions/${s.id}`);
              if (!r.ok) return onError(r);
              if (r.signedOut) {
                clearLocalAccount();
                window.location.replace("/");
              } else void load();
            }}
          >
            {tx(lang, "ออกจากระบบ", "Sign out")}
          </Small>
        </div>
      ))}
      <div className="mt-2 flex flex-wrap gap-2">
        <Small onClick={() => void out("me")}>📱 {tx(lang, "ออกจากระบบทุกเครื่องของฉัน", "Sign out all my devices")}</Small>
        <Small tone="red" onClick={() => void out("family")}>
          🏠 {tx(lang, "ออกจากระบบทุกเครื่องในครอบครัว", "Sign out every family device")}
        </Small>
      </div>
    </div>
  );
}

function OwnPassword({ lang, me, onError }: { lang: Language; me: Me; onError: (r: { error: string }) => void }) {
  const [cur, setCur] = useState("");
  const [pw, setPw] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const p = passwordProblem(pw, again, MIN_PARENT_PASSWORD, lang);
    if (p) return setMsg(p);
    setBusy(true);
    const r = await api("POST", "password", { key: await makeKey(me.user.username, cur), newKey: await makeKey(me.user.username, pw) });
    setBusy(false);
    if (!r.ok) return onError(r);
    setMsg(tx(lang, "เปลี่ยนรหัสผ่านแล้ว ✅", "Password changed ✅"));
    setCur("");
    setPw("");
    setAgain("");
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <PasswordField label={tx(lang, "รหัสผ่านตอนนี้", "Current password")} value={cur} onChange={setCur} lang={lang} />
      <PasswordField label={tx(lang, "รหัสผ่านใหม่", "New password")} value={pw} onChange={setPw} lang={lang} autoComplete="new-password" />
      <PasswordField label={tx(lang, "พิมพ์รหัสผ่านใหม่อีกครั้ง", "New password again")} value={again} onChange={setAgain} lang={lang} autoComplete="new-password" />
      {msg && <p className="text-sm font-bold text-navy">{msg}</p>}
      <Big busy={busy}>{tx(lang, "เปลี่ยนรหัสผ่าน", "Change password")}</Big>
    </form>
  );
}
