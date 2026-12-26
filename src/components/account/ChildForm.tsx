"use client";

// Parent area: add or edit a child profile, and reset a child's password.

import { useState, type FormEvent } from "react";
import type { Language, Profile } from "@/types";
import { api, errorText, makeKey, usernameProblem, type MeChild } from "@/lib/account/client";
import { checkName, checkUsername, MIN_CHILD_PASSWORD } from "@/lib/account/rules";
import { refreshMe } from "@/lib/account/session";
import { loadProfiles, saveProfile } from "@/lib/storage";
import { listCareers } from "@/lib/careers";
import { t } from "@/lib/i18n";
import { AgePicker, AvatarPicker, Big, Check, ErrorNote, Field, Modal, PasswordField, tx, AccountRules } from "./ui";

/** Career and language live in the child's cloud save (the child can change them in the app too). */
function setLocalFields(id: string, career: string, language: Language) {
  const p = loadProfiles().find((x) => x.id === id);
  if (p && (p.career !== career || p.language !== language)) saveProfile({ ...p, career, language });
}

export function ChildForm({ lang, child, profile, onClose }: { lang: Language; child?: MeChild; profile?: Profile; onClose: (changed: boolean) => void }) {
  const isNew = !child;
  const [name, setName] = useState(child?.name ?? "");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [age, setAge] = useState(child?.age ?? 7);
  const [avatar, setAvatar] = useState(child?.avatar ?? "🦁");
  const [career, setCareer] = useState(profile?.career ?? listCareers()[0]?.id ?? "");
  const [language, setLanguage] = useState<Language>(profile?.language ?? "th");
  const [selfManaged, setSelfManaged] = useState(child?.selfManaged ?? false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!checkName(name)) return setErr(errorText({ error: "bad_name" }, lang));
    setErr(null);
    if (isNew) {
      const u = checkUsername(username);
      if (!u.ok) return setErr(usernameProblem(u.problem, lang));
      if (password.length < MIN_CHILD_PASSWORD) return setErr(tx(lang, `รหัสผ่านต้องยาวอย่างน้อย ${MIN_CHILD_PASSWORD} ตัว`, `The password needs at least ${MIN_CHILD_PASSWORD} characters.`));
      setBusy(true);
      const r = await api<{ child: MeChild }>("POST", "children", { name, username: u.username, key: await makeKey(u.username, password), age, avatar });
      if (!r.ok) {
        setBusy(false);
        return setErr(errorText(r, lang));
      }
      await refreshMe();
      setLocalFields(r.child.id, career, language);
    } else {
      setBusy(true);
      const r = await api("PATCH", `children/${child.id}`, { name, age, avatar, selfManaged });
      if (!r.ok) {
        setBusy(false);
        return setErr(errorText(r, lang));
      }
      await refreshMe();
      setLocalFields(child.id, career, language);
    }
    onClose(true);
  };

  return (
    <Modal onClose={() => onClose(false)}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <h2 className="text-2xl font-extrabold text-navy">{isNew ? tx(lang, "เพิ่มโปรไฟล์ลูก", "Add a child") : tx(lang, `แก้ไข ${child.name}`, `Edit ${child.name}`)}</h2>
        <div className="flex justify-center text-6xl">{avatar}</div>
        <Field label={tx(lang, "ชื่อเล่นที่แสดง", "Nickname shown in the app")} value={name} onChange={setName} maxLength={20} hint={tx(lang, "ใช้ชื่อเล่น ไม่ใช่ชื่อจริงเต็ม", "Use a nickname, not the full real name.")} />
        {isNew && (
          <>
            <Field
              label={tx(lang, "ชื่อผู้ใช้สำหรับเข้าสู่ระบบ", "Username for signing in")}
              value={username}
              onChange={setUsername}
              lower
              maxLength={20}
              placeholder="beam.robot"
              hint={tx(lang, "3-20 ตัว a-z 0-9 . _ -  ใช้ชื่อเล่นหรือชื่อสนุกๆ ไม่ใช่ชื่อจริง ไม่ใส่ปีเกิด", "3-20 characters a-z 0-9 . _ -  A nickname or fun name, not the real name, no birth year.")}
            />
            <AccountRules lang={lang} who="child" />
            <PasswordField
              label={tx(lang, `รหัสผ่าน (อย่างน้อย ${MIN_CHILD_PASSWORD} ตัว)`, `Password (at least ${MIN_CHILD_PASSWORD} characters)`)}
              value={password}
              onChange={setPassword}
              lang={lang}
              autoComplete="new-password"
              hint={tx(lang, "เลือกคำที่เด็กจำได้ง่าย เปลี่ยนใหม่ได้ทุกเมื่อในหน้านี้", "Pick something easy for the child to remember. You can reset it here any time.")}
            />
          </>
        )}
        <AgePicker value={age} onChange={setAge} lang={lang} max={Math.max(22, child?.age ?? 0)} />
        <div>
          <p className="mb-1 text-base font-bold text-navy">{tx(lang, "รูปประจำตัว", "Picture")}</p>
          <AvatarPicker value={avatar} onChange={setAvatar} />
        </div>
        <div>
          <p className="mb-1 text-base font-bold text-navy">{t("career", lang)}</p>
          <div className="grid grid-cols-2 gap-2">
            {listCareers().map((c) => (
              <button key={c.id} type="button" onClick={() => setCareer(c.id)} aria-pressed={career === c.id} className={`min-h-12 rounded-xl px-3 text-sm font-bold ${career === c.id ? "bg-purple text-white" : "bg-soft text-navy"}`}>
                {c.emoji} {lang === "th" ? c.name_th : c.name_en}
              </button>
            ))}
          </div>
          <p className="mt-1 text-sm text-muted">{t("careerHint", lang)}</p>
        </div>
        <div>
          <p className="mb-1 text-base font-bold text-navy">{tx(lang, "ภาษาของเมนู", "Menu language")}</p>
          <div className="grid grid-cols-2 gap-2">
            {(["th", "en"] as Language[]).map((l) => (
              <button key={l} type="button" onClick={() => setLanguage(l)} aria-pressed={language === l} className={`min-h-12 rounded-xl text-sm font-bold ${language === l ? "bg-purple text-white" : "bg-soft text-navy"}`}>
                {l === "th" ? "ไทย" : "English"}
              </button>
            ))}
          </div>
          <p className="mt-1 text-sm text-muted">{tx(lang, "วิชา AI ของ ป.3–ม.3 เปลี่ยนตามปุ่มนี้ด้วย วิชาอื่นสอนเป็นภาษาตามป้ายบนการ์ดวิชา", "The AI subject in Grades 3–9 follows it too. Other subjects are taught in the language on their card.")}</p>
        </div>
        {!isNew && (
          <Check checked={selfManaged} onChange={setSelfManaged}>
            {tx(lang, "ให้ดูแลตัวเอง: เด็กเปลี่ยนชื่อเล่น รูป รหัสผ่าน และกติกาเวลาเองได้ (คุณยังเห็นกิจกรรมทั้งหมด ปิดได้ทุกเมื่อ)", "Self-managed: the child changes their own nickname, picture, password and time rules (you still see all activity; switch off any time)")}
          </Check>
        )}
        <ErrorNote text={err} />
        <Big busy={busy}>{isNew ? tx(lang, "เพิ่ม", "Add") : tx(lang, "บันทึก", "Save")}</Big>
      </form>
    </Modal>
  );
}

export function ResetChildPassword({ lang, child, askKey, onClose }: { lang: Language; child: MeChild; askKey: (why: string) => Promise<string | null>; onClose: () => void }) {
  const [username, setUsername] = useState(child.username ?? "");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const u = checkUsername(username);
    if (!u.ok) return setErr(usernameProblem(u.problem, lang));
    if (password.length < MIN_CHILD_PASSWORD) return setErr(tx(lang, `รหัสผ่านต้องยาวอย่างน้อย ${MIN_CHILD_PASSWORD} ตัว`, `The password needs at least ${MIN_CHILD_PASSWORD} characters.`));
    const parentKey = await askKey(tx(lang, `ตั้งรหัสผ่านใหม่ให้ ${child.name}`, `Set a new password for ${child.name}.`));
    if (!parentKey) return;
    setBusy(true);
    const r = await api("POST", `children/${child.id}/password`, { username: u.username, key: await makeKey(u.username, password), parentKey });
    setBusy(false);
    if (!r.ok) return setErr(errorText(r, lang));
    await refreshMe();
    setDone(true);
  };
  return (
    <Modal onClose={onClose}>
      {done ? (
        <div className="flex flex-col gap-4">
          <p className="text-xl font-extrabold text-navy">✅ {tx(lang, `ตั้งรหัสผ่านใหม่ให้ ${child.name} แล้ว`, `${child.name}'s new password is set.`)}</p>
          <p className="text-base text-navy">
            {tx(lang, "ชื่อผู้ใช้", "Username")}: <b className="font-mono">@{username}</b>
          </p>
          <Big type="button" onClick={onClose}>
            {tx(lang, "เรียบร้อย", "Done")}
          </Big>
        </div>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-4">
          <h2 className="text-2xl font-extrabold text-navy">🔑 {tx(lang, `รหัสผ่านใหม่ของ ${child.name}`, `New password for ${child.name}`)}</h2>
          <Field label={tx(lang, "ชื่อผู้ใช้ (เปลี่ยนได้)", "Username (you can change it)")} value={username} onChange={setUsername} lower maxLength={20} />
          <PasswordField label={tx(lang, "รหัสผ่านใหม่", "New password")} value={password} onChange={setPassword} lang={lang} autoComplete="new-password" autoFocus />
          <ErrorNote text={err} />
          <Big busy={busy}>{tx(lang, "ตั้งรหัสผ่านใหม่", "Set new password")}</Big>
        </form>
      )}
    </Modal>
  );
}
