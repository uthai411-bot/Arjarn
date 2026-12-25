"use client";

// The front door in real mode ("/"): sign in as a child or a parent, create a family account, or
// reset a forgotten parent password with the recovery code. Independent (no-parent) sign-up only
// shows when the owner switched it on (ALLOW_INDEPENDENT_ACCOUNTS).

import { useEffect, useState, type FormEvent } from "react";
import { api, errorText, forgetRecentKid, localAccount, makeKey, recentKids, usernameProblem, type RecentKid } from "@/lib/account/client";
import { checkName, checkUsername, MAX_OWN_AGE, MIN_PARENT_PASSWORD } from "@/lib/account/rules";
import { afterSignIn, signIn } from "@/lib/account/session";
import { setMode } from "@/lib/mode";
import { guestHasProgress, moveGuestProgress, setOwnLanguage } from "@/lib/school/guest";
import { ensureDemoDataSeeded } from "@/lib/demoData";
import type { Language } from "@/types";
import { AgePicker, AvatarPicker, Big, Check, ErrorNote, Field, LangSwitch, PasswordField, passwordProblem, tx, useLang, AccountRules } from "./ui";
import RecoveryCodeCard from "./RecoveryCodeCard";

type View = "child" | "parent" | "signup" | "recover" | "independent" | { code: string; next: "parent" | "home" };

export default function AccountEntry() {
  const [lang, setLang] = useLang();
  const [view, setView] = useState<View>("child");
  const [features, setFeatures] = useState<{ independent: boolean; minAge: number }>({ independent: false, minAge: 13 });

  useEffect(() => {
    const me = localAccount();
    if (me) {
      window.location.replace(me.role === "child" ? "/home" : "/parent");
      return;
    }
    void api<{ independent: boolean; minAge: number }>("GET", "features").then((r) => {
      if (!r.ok) return;
      setFeatures({ independent: r.independent, minAge: r.minAge });
      // links from the English page open the own-account form directly
      if (r.independent && new URLSearchParams(window.location.search).has("own")) setView("independent");
    });
  }, []);

  return (
    <div className="flex min-h-screen flex-col items-center bg-gradient-to-b from-[#EEF2FF] to-[#FFF7E6] px-4 py-8 sm:py-12">
      <div className="mb-4 flex w-full max-w-md justify-end">
        <LangSwitch lang={lang} setLang={setLang} />
      </div>
      <div className="mb-6 text-center">
        <div className="text-6xl" aria-hidden>
          🤖
        </div>
        <h1 className="mt-2 text-3xl font-extrabold text-navy sm:text-4xl">{tx(lang, "ยินดีต้อนรับ!", "Welcome!")}</h1>
      </div>

      <div className="w-full max-w-md rounded-3xl bg-white p-5 shadow-lg sm:p-7">
        {typeof view === "object" ? (
          <RecoveryCodeCard lang={lang} code={view.code} onDone={() => window.location.replace(view.next === "home" ? "/home" : "/parent")} />
        ) : view === "child" || view === "parent" ? (
          <>
            <div role="tablist" className="mb-5 grid grid-cols-2 gap-2 rounded-2xl bg-soft p-1">
              {(["child", "parent"] as const).map((t) => (
                <button
                  key={t}
                  role="tab"
                  type="button"
                  aria-selected={view === t}
                  onClick={() => setView(t)}
                  className={`min-h-12 rounded-xl text-lg font-extrabold transition ${view === t ? "bg-white text-navy shadow" : "text-muted"}`}
                >
                  {t === "child" ? tx(lang, "🧒 เด็ก", "🧒 Kids") : tx(lang, "🧑 ผู้ปกครอง", "🧑 Parents")}
                </button>
              ))}
            </div>
            {view === "child" ? <ChildSignIn lang={lang} /> : <ParentSignIn lang={lang} onForgot={() => setView("recover")} />}
          </>
        ) : view === "signup" ? (
          <SignUp lang={lang} onDone={(code) => setView({ code, next: "parent" })} />
        ) : view === "recover" ? (
          <Recover lang={lang} onDone={(code, role) => setView({ code, next: role === "child" ? "home" : "parent" })} />
        ) : (
          <IndependentSignUp lang={lang} minAge={features.minAge} onDone={(code) => setView({ code, next: "home" })} />
        )}
      </div>

      <div className="mt-6 flex w-full max-w-md flex-col gap-3">
        {view !== "signup" && typeof view !== "object" && (
          <Big type="button" tone="soft" onClick={() => setView("signup")}>
            👨‍👩‍👧‍👦 {tx(lang, "สร้างบัญชีครอบครัว", "Create a family account")}
          </Big>
        )}
        {view !== "child" && view !== "parent" && typeof view !== "object" && (
          <button type="button" onClick={() => setView("child")} className="min-h-12 text-lg font-bold text-purple">
            ← {tx(lang, "กลับไปหน้าเข้าสู่ระบบ", "Back to sign in")}
          </button>
        )}
        {features.independent && view !== "independent" && typeof view !== "object" && (
          <button type="button" onClick={() => setView("independent")} className="min-h-12 text-base font-bold text-navy underline">
            {tx(lang, `อายุ ${features.minAge} ปีขึ้นไป? สร้างบัญชีของตัวเอง เรียนอังกฤษฟรี`, `${features.minAge} or older? Make your own account and learn English free`)}
          </button>
        )}
        {features.independent && view === "child" && (
          <button type="button" onClick={() => setView("recover")} className="min-h-11 text-sm font-semibold text-muted underline">
            {tx(lang, "บัญชีของตัวเอง: ลืมรหัสผ่าน ใช้รหัสกู้คืน", "Own account: forgot the password? Use the recovery code")}
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            setMode("demo");
            ensureDemoDataSeeded();
            window.location.replace("/");
          }}
          className="min-h-11 text-sm font-semibold text-muted underline"
        >
          {tx(lang, "ลองเล่นโหมดสาธิต (ไม่ต้องมีบัญชี ข้อมูลอยู่ในเครื่องนี้เท่านั้น)", "Try the demo (no account; data stays on this device)")}
        </button>
      </div>
    </div>
  );
}

function ChildSignIn({ lang }: { lang: Language }) {
  const [recent, setRecent] = useState<RecentKid[]>([]);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [stay, setStay] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [picked, setPicked] = useState<RecentKid | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRecent(recentKids());
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!username || !password) return setErr(tx(lang, "ใส่ชื่อผู้ใช้และรหัสผ่านนะ", "Type your username and password."));
    setBusy(true);
    setErr(null);
    const r = await signIn(username, password, stay);
    if (!r.ok) {
      setErr(errorText(r, lang));
      setPassword("");
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {recent.length > 0 && !picked && (
        <div>
          <p className="mb-2 text-base font-bold text-navy">{tx(lang, "ใครจะเล่น?", "Who's playing?")}</p>
          <div className="grid grid-cols-3 gap-2">
            {recent.map((k) => (
              <button
                key={k.username}
                type="button"
                onClick={() => {
                  setPicked(k);
                  setUsername(k.username);
                  setErr(null);
                }}
                className="flex min-h-24 flex-col items-center justify-center rounded-2xl bg-soft p-2 text-navy active:scale-95"
              >
                <span className="text-4xl">{k.avatar}</span>
                <span className="mt-1 line-clamp-1 text-sm font-bold">{k.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      {picked ? (
        <div className="flex items-center gap-3 rounded-2xl bg-soft p-3">
          <span className="text-4xl">{picked.avatar}</span>
          <div className="flex-1">
            <p className="text-lg font-extrabold text-navy">{picked.name}</p>
            <p className="text-sm text-muted">@{picked.username}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setPicked(null);
              setUsername("");
              setPassword("");
            }}
            className="min-h-11 rounded-xl bg-white px-3 text-sm font-bold text-navy"
          >
            {tx(lang, "ไม่ใช่ฉัน", "Not me")}
          </button>
        </div>
      ) : (
        <Field label={tx(lang, "ชื่อผู้ใช้", "Username")} value={username} onChange={setUsername} autoComplete="username" lower maxLength={20} />
      )}
      <PasswordField label={tx(lang, "รหัสผ่าน", "Password")} value={password} onChange={setPassword} lang={lang} autoFocus={!!picked} />
      <Check checked={stay} onChange={setStay}>
        {tx(lang, "จำฉันไว้ในเครื่องนี้", "Keep me signed in on this device")}
      </Check>
      <ErrorNote text={err} />
      <Big busy={busy}>{tx(lang, "ไปกันเลย! 🚀", "Let's go! 🚀")}</Big>
      <p className="text-center text-sm text-muted">{tx(lang, "ลืมรหัสผ่าน? ขอให้ผู้ปกครองตั้งใหม่ให้นะ", "Forgot your password? Ask your parent to reset it.")}</p>
      {picked && (
        <button
          type="button"
          onClick={() => {
            forgetRecentKid(picked.username);
            setRecent(recentKids());
            setPicked(null);
            setUsername("");
          }}
          className="text-xs text-muted underline"
        >
          {tx(lang, "ลบชื่อนี้ออกจากเครื่องนี้", "Remove this name from this device")}
        </button>
      )}
    </form>
  );
}

function ParentSignIn({ lang, onForgot }: { lang: Language; onForgot: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [stay, setStay] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!username || !password) return setErr(tx(lang, "ใส่ชื่อผู้ใช้และรหัสผ่าน", "Type your username and password."));
    setBusy(true);
    setErr(null);
    const r = await signIn(username, password, stay);
    if (!r.ok) {
      setErr(errorText(r, lang));
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Field label={tx(lang, "ชื่อผู้ใช้ผู้ปกครอง", "Parent username")} value={username} onChange={setUsername} autoComplete="username" lower maxLength={20} />
      <PasswordField label={tx(lang, "รหัสผ่าน", "Password")} value={password} onChange={setPassword} lang={lang} />
      <Check checked={stay} onChange={setStay}>
        {tx(lang, "อยู่ในระบบต่อ (เฉพาะโทรศัพท์ของคุณเอง ไม่ใช่เครื่องที่เด็กใช้)", "Stay signed in (only on your own phone, not a shared tablet)")}
      </Check>
      <ErrorNote text={err} />
      {err && (
        <p className="-mt-2 text-base text-muted">
          {tx(lang, "ยังไม่มีบัญชี? กด \"สร้างบัญชีครอบครัว\" ด้านล่างก่อน แล้วค่อยเข้าสู่ระบบ", "No account yet? Tap \"Create a family account\" below first.")}
        </p>
      )}
      <Big busy={busy}>{tx(lang, "เข้าสู่ระบบ", "Sign in")}</Big>
      <AccountRules lang={lang} who="parent" />
      <button type="button" onClick={onForgot} className="min-h-11 text-base font-bold text-purple">
        {tx(lang, "ลืมรหัสผ่าน? ใช้รหัสกู้คืน", "Forgot your password? Use your recovery code")}
      </button>
    </form>
  );
}

function SignUp({ lang, onDone }: { lang: Language; onDone: (code: string) => void }) {
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [stay, setStay] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const u = checkUsername(username);
    if (!u.ok) return setErr(usernameProblem(u.problem, lang));
    if (name && !checkName(name)) return setErr(errorText({ error: "bad_name" }, lang));
    const p = passwordProblem(password, again, MIN_PARENT_PASSWORD, lang);
    if (p) return setErr(p);
    setBusy(true);
    setErr(null);
    const key = await makeKey(u.username, password);
    const r = await api<{ recoveryCode: string }>("POST", "signup", { username: u.username, key, name: name || undefined, stay });
    if (!r.ok) {
      setErr(errorText(r, lang));
      setBusy(false);
      return;
    }
    await afterSignIn(false);
    onDone(r.recoveryCode);
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <h2 className="text-2xl font-extrabold text-navy">{tx(lang, "สร้างบัญชีครอบครัว", "Create a family account")}</h2>
      <p className="text-base text-muted">
        {tx(lang, "บัญชีนี้เป็นของผู้ปกครอง หลังจากนี้คุณเพิ่มโปรไฟล์ลูกๆ ได้ ไม่ต้องใช้อีเมล", "This is the parent's account. After this you add your children. No email needed.")}
      </p>
      <AccountRules lang={lang} who="parent" open />
      <Field
        label={tx(lang, "ชื่อผู้ใช้ของคุณ", "Your username")}
        value={username}
        onChange={setUsername}
        autoComplete="username"
        lower
        maxLength={20}
        placeholder="dad.home"
        hint={tx(lang, "3-20 ตัว: a-z 0-9 . _ -  ไม่ต้องใช้ชื่อจริงหรืออีเมล", "3-20 characters: a-z 0-9 . _ -  No real name or email needed.")}
      />
      <Field label={tx(lang, "ชื่อที่เด็กๆ เห็น (ไม่บังคับ)", "Name the kids see (optional)")} value={name} onChange={setName} maxLength={20} placeholder={tx(lang, "พ่อ", "Dad")} />
      <PasswordField label={tx(lang, `รหัสผ่าน (อย่างน้อย ${MIN_PARENT_PASSWORD} ตัว)`, `Password (at least ${MIN_PARENT_PASSWORD} characters)`)} value={password} onChange={setPassword} lang={lang} autoComplete="new-password" />
      <PasswordField label={tx(lang, "พิมพ์รหัสผ่านอีกครั้ง", "Type the password again")} value={again} onChange={setAgain} lang={lang} autoComplete="new-password" />
      <Check checked={stay} onChange={setStay}>
        {tx(lang, "อยู่ในระบบต่อในเครื่องนี้ (เฉพาะโทรศัพท์ของคุณเอง)", "Stay signed in on this device (only your own phone)")}
      </Check>
      <ErrorNote text={err} />
      <Big busy={busy}>{tx(lang, "สร้างบัญชี", "Create account")}</Big>
    </form>
  );
}

function Recover({ lang, onDone }: { lang: Language; onDone: (code: string, role: string) => void }) {
  const [username, setUsername] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const u = checkUsername(username);
    if (!u.ok) return setErr(usernameProblem(u.problem, lang));
    const p = passwordProblem(password, again, MIN_PARENT_PASSWORD, lang);
    if (p) return setErr(p);
    setBusy(true);
    setErr(null);
    const r = await api<{ recoveryCode: string; role: string }>("POST", "recover", { username: u.username, code, key: await makeKey(u.username, password) });
    if (!r.ok) {
      setErr(errorText(r, lang));
      setBusy(false);
      return;
    }
    await afterSignIn(false);
    onDone(r.recoveryCode, r.role);
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <h2 className="text-2xl font-extrabold text-navy">{tx(lang, "ตั้งรหัสผ่านใหม่", "Set a new password")}</h2>
      <p className="text-base text-muted">
        {tx(
          lang,
          "ใช้รหัสกู้คืนที่ได้ตอนสร้างบัญชี (หรือจากแผ่นกู้คืนที่พิมพ์ไว้) ถ้าไม่มี ผู้ปกครองอีกคนในครอบครัวตั้งรหัสผ่านใหม่ให้ได้ หรือติดต่อเจ้าของเว็บ",
          "Use the recovery code you got when you made the account (or from your printed recovery sheet). No code? Another guardian in your family can reset your password, or contact the site owner.",
        )}
      </p>
      <Field label={tx(lang, "ชื่อผู้ใช้", "Username")} value={username} onChange={setUsername} autoComplete="username" lower maxLength={20} />
      <Field label={tx(lang, "รหัสกู้คืน", "Recovery code")} value={code} onChange={(v) => setCode(v.toUpperCase())} placeholder="ABCD-EFGH-JKMN-PQRS" maxLength={24} />
      <PasswordField label={tx(lang, `รหัสผ่านใหม่ (อย่างน้อย ${MIN_PARENT_PASSWORD} ตัว)`, `New password (at least ${MIN_PARENT_PASSWORD} characters)`)} value={password} onChange={setPassword} lang={lang} autoComplete="new-password" />
      <PasswordField label={tx(lang, "พิมพ์รหัสผ่านใหม่อีกครั้ง", "Type the new password again")} value={again} onChange={setAgain} lang={lang} autoComplete="new-password" />
      <ErrorNote text={err} />
      <Big busy={busy}>{tx(lang, "ตั้งรหัสผ่านใหม่", "Set new password")}</Big>
    </form>
  );
}

/** Own account, no parent (docs/accounts.md): free English ladder with cloud saving. Hidden when the owner switches it off. */
function IndependentSignUp({ lang, minAge, onDone }: { lang: Language; minAge: number; onDone: (code: string) => void }) {
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("🐧");
  const [age, setAge] = useState(0);
  const [bring, setBring] = useState(true);
  const [hasGuest, setHasGuest] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHasGuest(guestHasProgress());
  }, []);
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const u = checkUsername(username);
    if (!u.ok) return setErr(usernameProblem(u.problem, lang));
    if (!checkName(name)) return setErr(errorText({ error: "bad_name" }, lang));
    if (age < minAge) return setErr(errorText({ error: "bad_age" }, lang));
    const p = passwordProblem(password, again, MIN_PARENT_PASSWORD, lang);
    if (p) return setErr(p);
    setBusy(true);
    setErr(null);
    const r = await api<{ recoveryCode: string }>("POST", "signup-independent", { username: u.username, name, avatar, age, key: await makeKey(u.username, password), stay: true });
    if (!r.ok) {
      setErr(errorText(r, lang));
      setBusy(false);
      return;
    }
    await afterSignIn(false);
    setOwnLanguage(lang);
    if (hasGuest && bring) moveGuestProgress();
    onDone(r.recoveryCode);
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <h2 className="text-2xl font-extrabold text-navy">{tx(lang, "บัญชีของฉันเอง", "My own account")}</h2>
      <p className="text-base text-muted">{tx(lang, `สำหรับอายุ ${minAge} ปีขึ้นไป ใช้ชื่อเล่น ไม่ใช่ชื่อจริง และอย่าบอกข้อมูลส่วนตัวกับใคร`, `For ages ${minAge} and up. Use a nickname, not your real name, and never share personal info.`)}</p>
      <p className="text-base text-muted">{tx(lang, "เรียน Sky Bus English ฟรี และเรียนต่อได้ทุกเครื่อง บัญชีนี้ไม่มีครู AI", "Learn Sky Bus English free and carry on from any device. This account has no AI teacher.")}</p>
      <p className="rounded-2xl bg-[#FFF4D6] p-3 text-base font-bold text-[#8A5A00]">{tx(lang, "ถ้าอายุต่ำกว่า 20 ปี บอกผู้ปกครองก่อนสมัครนะ", "Under 20? Tell a parent or guardian before you sign up.")}</p>
      <Field label={tx(lang, "ชื่อผู้ใช้", "Username")} value={username} onChange={setUsername} autoComplete="username" lower maxLength={20} hint={tx(lang, "ใช้ชื่อเล่น ไม่ใช่ชื่อจริง", "Use a nickname, not your real name.")} />
      <Field label={tx(lang, "ชื่อเล่นที่แสดง", "Display nickname")} value={name} onChange={setName} maxLength={20} />
      <AvatarPicker value={avatar} onChange={setAvatar} />
      <AgePicker value={age} onChange={setAge} lang={lang} min={minAge} max={MAX_OWN_AGE} />
      {hasGuest && (
        <Check checked={bring} onChange={setBring}>
          {tx(lang, "ย้ายความก้าวหน้าที่เรียนไว้ในเครื่องนี้มาด้วย", "Bring the English progress saved on this device")}
        </Check>
      )}
      <PasswordField label={tx(lang, `รหัสผ่าน (อย่างน้อย ${MIN_PARENT_PASSWORD} ตัว)`, `Password (at least ${MIN_PARENT_PASSWORD} characters)`)} value={password} onChange={setPassword} lang={lang} autoComplete="new-password" />
      <PasswordField label={tx(lang, "พิมพ์รหัสผ่านอีกครั้ง", "Type the password again")} value={again} onChange={setAgain} lang={lang} autoComplete="new-password" />
      <ErrorNote text={err} />
      <Big busy={busy}>{tx(lang, "สร้างบัญชี", "Create account")}</Big>
    </form>
  );
}
