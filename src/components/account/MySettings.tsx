"use client";

// Settings a child manages themselves: shown only to self-managed children (a parent switched this
// on) and to independent accounts. Nickname, avatar, password and their own time rules; independent
// accounts also get "Link a parent", the recovery sheet and deleting their account.

import { useState, type FormEvent } from "react";
import type { Language, Profile } from "@/types";
import { api, errorText, makeKey, usernameProblem, wipeChildren, clearLocalAccount, type Me } from "@/lib/account/client";
import { checkName, checkUsername, MIN_CHILD_PASSWORD, MIN_PARENT_PASSWORD } from "@/lib/account/rules";
import { refreshMe } from "@/lib/account/session";
import ScheduleCard from "@/components/parent/ScheduleCard";
import { refresh as refreshSchedule } from "@/lib/schedule/engine";
import { AvatarPicker, Big, ErrorNote, Field, PasswordField, passwordProblem, Small, tx } from "./ui";
import { useRecheck } from "./Recheck";
import RecoveryCodeCard from "./RecoveryCodeCard";
import RecoverySheet from "./RecoverySheet";

export default function MySettings({ me, profile, lang, onChanged }: { me: Me; profile: Profile; lang: Language; onChanged: (p: Profile) => void }) {
  const recheck = useRecheck(me.user.username, lang);
  const [name, setName] = useState(profile.name);
  const [avatar, setAvatar] = useState(profile.avatarEmoji);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [sheet, setSheet] = useState<string | null>(null);
  const minPw = me.independent ? MIN_PARENT_PASSWORD : MIN_CHILD_PASSWORD;

  const saveLook = async () => {
    setErr(null);
    if (!checkName(name)) return setErr(errorText({ error: "bad_name" }, lang));
    const r = await api("PATCH", `children/${me.user.id}`, { name, avatar });
    if (!r.ok) return setErr(errorText(r, lang));
    await refreshMe();
    onChanged({ ...profile, name, avatarEmoji: avatar });
    setMsg(tx(lang, "บันทึกแล้ว ✅", "Saved ✅"));
  };

  return (
    <section className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow">
      {recheck.node}
      <h2 className="text-2xl font-extrabold text-navy">⚙️ {tx(lang, "ตั้งค่าของฉัน", "My settings")}</h2>
      {!me.independent && <p className="text-sm text-muted">{tx(lang, "ผู้ปกครองให้คุณดูแลการตั้งค่าเอง ผู้ปกครองยังเห็นสิ่งที่คุณทำได้", "Your parent lets you manage your own settings. They can still see your activity.")}</p>}

      <div className="flex flex-col gap-3 rounded-2xl bg-soft p-4">
        <Field label={tx(lang, "ชื่อเล่น (ไม่ใช่ชื่อจริง)", "Nickname (not your real name)")} value={name} onChange={setName} maxLength={20} />
        <AvatarPicker value={avatar} onChange={setAvatar} />
        <Small tone="purple" onClick={() => void saveLook()}>
          {tx(lang, "บันทึกชื่อและรูป", "Save name and picture")}
        </Small>
      </div>

      <ChangePassword me={me} lang={lang} min={minPw} />

      {/* an own account only has the English ladder: the subject and Botopia schedule does not apply */}
      {!me.independent && <ScheduleCard
        profile={profile}
        language={lang}
        self
        onChange={(p) => {
          onChanged(p);
          refreshSchedule();
        }}
      />}

      {me.independent && <LinkParent me={me} lang={lang} />}

      {me.independent && (
        <div className="flex flex-col gap-2 rounded-2xl bg-soft p-4">
          <p className="font-bold text-navy">{tx(lang, "กู้คืนบัญชีและอุปกรณ์", "Recovery and devices")}</p>
          <div className="flex flex-wrap gap-2">
            <Small
              onClick={async () => {
                const key = await recheck.ask(tx(lang, "จะสร้างรหัสกู้คืนใหม่ รหัสเก่าจะใช้ไม่ได้", "This makes a new recovery code; the old one stops working."));
                if (!key) return;
                const r = await api<{ recoveryCode: string }>("POST", "recovery-code", { key });
                if (r.ok) setSheet(r.recoveryCode);
                else setErr(errorText(r, lang));
              }}
            >
              🔑 {tx(lang, "พิมพ์/บันทึกแผ่นกู้คืน", "Print/save recovery sheet")}
            </Small>
            <Small
              onClick={async () => {
                const key = await recheck.ask(tx(lang, "ออกจากระบบทุกเครื่อง รวมเครื่องนี้", "Sign out on every device, including this one."));
                if (!key) return;
                const r = await api("POST", "sessions/revoke-all", { key, scope: "me" });
                if (r.ok) {
                  clearLocalAccount();
                  window.location.replace("/");
                } else setErr(errorText(r, lang));
              }}
            >
              📱 {tx(lang, "ออกจากระบบทุกเครื่อง", "Sign out all my devices")}
            </Small>
            <Small
              tone="red"
              onClick={async () => {
                if (window.prompt(tx(lang, 'ลบบัญชีและความคืบหน้าทั้งหมดถาวร พิมพ์ DELETE เพื่อยืนยัน', 'Delete your account and all progress for good. Type DELETE to confirm.')) !== "DELETE") return;
                const key = await recheck.ask(tx(lang, "ลบบัญชีถาวร ย้อนกลับไม่ได้", "Delete the account for good. This can't be undone."));
                if (!key) return;
                const r = await api("POST", "delete-family", { key, confirm: "DELETE" });
                if (r.ok) {
                  wipeChildren([me.user.id]);
                  clearLocalAccount();
                  window.location.replace("/");
                } else setErr(errorText(r, lang));
              }}
            >
              🗑️ {tx(lang, "ลบบัญชีของฉัน", "Delete my account")}
            </Small>
          </div>
        </div>
      )}
      {sheet && <RecoverySheet me={me} code={sheet} lang={lang} onClose={() => setSheet(null)} />}
      <ErrorNote text={err} />
      {msg && <p className="text-base font-bold text-[#00967A]">{msg}</p>}
    </section>
  );
}

function ChangePassword({ me, lang, min }: { me: Me; lang: Language; min: number }) {
  const [cur, setCur] = useState("");
  const [pw, setPw] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const p = passwordProblem(pw, again, min, lang);
    if (p) return setErr(p);
    setBusy(true);
    setErr(null);
    const r = await api("POST", "password", { key: await makeKey(me.user.username, cur), newKey: await makeKey(me.user.username, pw) });
    setBusy(false);
    if (!r.ok) return setErr(errorText(r, lang));
    setOk(true);
    setCur("");
    setPw("");
    setAgain("");
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-3 rounded-2xl bg-soft p-4">
      <p className="font-bold text-navy">🔒 {tx(lang, "เปลี่ยนรหัสผ่าน", "Change my password")}</p>
      <PasswordField label={tx(lang, "รหัสผ่านตอนนี้", "Current password")} value={cur} onChange={setCur} lang={lang} />
      <PasswordField label={tx(lang, `รหัสผ่านใหม่ (อย่างน้อย ${min} ตัว)`, `New password (at least ${min} characters)`)} value={pw} onChange={setPw} lang={lang} autoComplete="new-password" />
      <PasswordField label={tx(lang, "พิมพ์รหัสผ่านใหม่อีกครั้ง", "New password again")} value={again} onChange={setAgain} lang={lang} autoComplete="new-password" />
      <ErrorNote text={err} />
      {ok && <p className="font-bold text-[#00967A]">{tx(lang, "เปลี่ยนรหัสผ่านแล้ว ✅", "Password changed ✅")}</p>}
      <Big busy={busy}>{tx(lang, "เปลี่ยนรหัสผ่าน", "Change password")}</Big>
    </form>
  );
}

/** Independent account → normal family: the parent gets their own sign-in; progress stays. */
function LinkParent({ me, lang }: { me: Me; lang: Language }) {
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [pw, setPw] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [code, setCode] = useState<string | null>(null);
  if (code) return <RecoveryCodeCard lang={lang} code={code} who={`@${username}`} onDone={() => window.location.reload()} />;
  if (!open)
    return (
      <Small onClick={() => setOpen(true)}>
        👨‍👩‍👧 {tx(lang, "เชื่อมกับบัญชีผู้ปกครอง", "Link a parent")}
      </Small>
    );
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const u = checkUsername(username);
    if (!u.ok) return setErr(usernameProblem(u.problem, lang));
    const p = passwordProblem(pw, again, MIN_PARENT_PASSWORD, lang);
    if (p) return setErr(p);
    setBusy(true);
    const r = await api<{ recoveryCode: string }>("POST", "link-parent", { username: u.username, key: await makeKey(u.username, pw) });
    setBusy(false);
    if (!r.ok) return setErr(errorText(r, lang));
    await refreshMe();
    setCode(r.recoveryCode);
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-3 rounded-2xl bg-soft p-4">
      <p className="font-bold text-navy">👨‍👩‍👧 {tx(lang, "เชื่อมกับบัญชีผู้ปกครอง", "Link a parent")}</p>
      <p className="text-sm text-muted">
        {tx(lang, `ให้ผู้ปกครองตั้งชื่อผู้ใช้และรหัสผ่านของเขาเองตรงนี้ ความคืบหน้าของ ${me.user.name} ยังอยู่ครบ`, `Let your parent choose their own username and password here. ${me.user.name}'s progress stays.`)}
      </p>
      <Field label={tx(lang, "ชื่อผู้ใช้ผู้ปกครอง", "Parent username")} value={username} onChange={setUsername} lower maxLength={20} />
      <PasswordField label={tx(lang, "รหัสผ่านผู้ปกครอง", "Parent password")} value={pw} onChange={setPw} lang={lang} autoComplete="new-password" />
      <PasswordField label={tx(lang, "พิมพ์อีกครั้ง", "Again")} value={again} onChange={setAgain} lang={lang} autoComplete="new-password" />
      <ErrorNote text={err} />
      <Big busy={busy}>{tx(lang, "เชื่อมบัญชี", "Link")}</Big>
    </form>
  );
}
