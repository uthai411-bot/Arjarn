"use client";

// Building blocks for the account screens: big, touch-friendly fields (password with a show/hide
// eye), buttons, and the TH/EN switch. Kid-friendly sizes: 56 px tall fields, 20 px text.

import { useEffect, useId, useState, type ReactNode } from "react";
import type { Language } from "@/types";
import { tx } from "@/lib/i18n";

export const LANG_KEY = "ajarn.account.lang";
const LANG_EVENT = "ajarn:account-lang";

export function useLang(): [Language, (l: Language) => void] {
  const [lang, setLang] = useState<Language>("th");
  useEffect(() => {
    // the choice lives in this browser only; every useLang on the page follows a switch
    const read = () => setLang(window.localStorage.getItem(LANG_KEY) === "en" ? "en" : "th");
    read();
    window.addEventListener(LANG_EVENT, read);
    return () => window.removeEventListener(LANG_EVENT, read);
  }, []);
  return [
    lang,
    (l: Language) => {
      window.localStorage.setItem(LANG_KEY, l);
      setLang(l);
      window.dispatchEvent(new Event(LANG_EVENT));
    },
  ];
}

export { tx };

export function LangSwitch({ lang, setLang }: { lang: Language; setLang: (l: Language) => void }) {
  return (
    <button
      type="button"
      onClick={() => setLang(lang === "th" ? "en" : "th")}
      className="min-h-11 rounded-full bg-soft px-4 py-2 text-sm font-bold text-navy"
      aria-label={lang === "th" ? "Switch to English" : "เปลี่ยนเป็นภาษาไทย"}
    >
      {lang === "th" ? "EN" : "ไทย"}
    </button>
  );
}

export function Field({
  label,
  hint,
  value,
  onChange,
  autoComplete,
  placeholder,
  maxLength,
  inputMode,
  autoFocus,
  lower,
}: {
  label: string;
  hint?: ReactNode;
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
  placeholder?: string;
  maxLength?: number;
  inputMode?: "text" | "numeric";
  autoFocus?: boolean;
  /** usernames: no capitals, no spaces */
  lower?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-base font-bold text-navy">
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(lower ? e.target.value.toLowerCase().replace(/\s/g, "") : e.target.value)}
        autoComplete={autoComplete}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        placeholder={placeholder}
        maxLength={maxLength}
        inputMode={inputMode}
        autoFocus={autoFocus}
        className="h-14 w-full rounded-2xl border-2 border-soft bg-white px-4 text-xl text-navy outline-none focus:border-purple"
      />
      {hint && <p className="text-sm text-muted">{hint}</p>}
    </div>
  );
}

export function PasswordField({
  label,
  value,
  onChange,
  autoComplete = "current-password",
  lang,
  hint,
  autoFocus,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
  lang: Language;
  hint?: ReactNode;
  autoFocus?: boolean;
}) {
  const id = useId();
  const [show, setShow] = useState(false);
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-base font-bold text-navy">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          maxLength={128}
          autoFocus={autoFocus}
          className="h-14 w-full rounded-2xl border-2 border-soft bg-white pl-4 pr-16 text-xl text-navy outline-none focus:border-purple"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? tx(lang, "ซ่อนรหัสผ่าน", "Hide password") : tx(lang, "แสดงรหัสผ่าน", "Show password")}
          aria-pressed={show}
          className="absolute right-1 top-1 flex h-12 w-14 items-center justify-center rounded-xl text-2xl"
        >
          {show ? "🙈" : "👁️"}
        </button>
      </div>
      {hint && <p className="text-sm text-muted">{hint}</p>}
    </div>
  );
}

export function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl bg-soft px-4 py-2 text-base font-semibold text-navy">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-6 w-6 shrink-0 accent-purple" />
      <span>{children}</span>
    </label>
  );
}

export function Big({ children, busy, disabled, onClick, type = "submit", tone = "purple" }: { children: ReactNode; busy?: boolean; disabled?: boolean; onClick?: () => void; type?: "submit" | "button"; tone?: "purple" | "soft" | "red" }) {
  const colors = tone === "purple" ? "bg-purple text-white" : tone === "red" ? "bg-[#e5383b] text-white" : "bg-soft text-navy";
  return (
    <button type={type} onClick={onClick} disabled={busy || disabled} className={`min-h-14 w-full rounded-2xl px-6 py-3 text-xl font-extrabold shadow-sm transition active:scale-[0.98] disabled:opacity-60 ${colors}`}>
      {busy ? "⏳" : children}
    </button>
  );
}

export function Small({ children, onClick, tone = "soft", disabled }: { children: ReactNode; onClick: () => void; tone?: "soft" | "red" | "purple"; disabled?: boolean }) {
  const colors = tone === "red" ? "bg-[#fff0f0] text-[#c0262a]" : tone === "purple" ? "bg-purple text-white" : "bg-soft text-navy";
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`min-h-11 rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-60 ${colors}`}>
      {children}
    </button>
  );
}

export function ErrorNote({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <p role="alert" className="rounded-2xl bg-[#fff0f0] px-4 py-3 text-base font-semibold text-[#c0262a]">
      {text}
    </p>
  );
}

export function Modal({ children, onClose, wide }: { children: ReactNode; onClose: () => void; wide?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy/50 p-3 sm:items-center print:hidden" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className={`max-h-[92vh] w-full overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-6 ${wide ? "max-w-2xl" : "max-w-md"}`}>
        {children}
      </div>
    </div>
  );
}

export const AVATARS = ["🦁", "🦊", "🐼", "🐯", "🐸", "🐵", "🦄", "🐧", "🐨", "🦉", "🐢", "🦋", "🐶", "🐱", "🐰", "🐻", "🐲", "🤖"];

export function AvatarPicker({ value, onChange }: { value: string; onChange: (a: string) => void }) {
  return (
    <div className="grid grid-cols-6 gap-2">
      {AVATARS.map((a) => (
        <button
          key={a}
          type="button"
          onClick={() => onChange(a)}
          aria-pressed={value === a}
          className={`flex h-12 items-center justify-center rounded-xl text-2xl ${value === a ? "bg-purple/20 ring-2 ring-purple" : "bg-soft"}`}
        >
          {a}
        </button>
      ))}
    </div>
  );
}

/** Ages as the app uses them (only the age band is stored, never a birthday). */
export function AgePicker({ value, onChange, lang, min = 4, max = 22 }: { value: number; onChange: (a: number) => void; lang: Language; min?: number; max?: number }) {
  const id = useId();
  const grade = (a: number) =>
    a <= 5 ? tx(lang, "อนุบาล", "Kindergarten") : a <= 11 ? tx(lang, `ป.${a - 5}`, `Grade ${a - 5}`) : a <= 17 ? tx(lang, `ม.${a - 11}`, `Grade ${a - 5}`) : a <= 22 ? tx(lang, "มหาวิทยาลัย", "university") : tx(lang, "ผู้ใหญ่", "adult");
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-base font-bold text-navy">
        {tx(lang, "อายุ (ใช้เลือกระดับบทเรียน)", "Age (picks the level)")}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-14 rounded-2xl border-2 border-soft bg-white px-4 text-xl text-navy">
        {value < min && <option value={value}>{tx(lang, "เลือกอายุ", "Pick your age")}</option>}
        {Array.from({ length: max + 1 - min }, (_, i) => i + min).map((a) => (
          <option key={a} value={a}>
            {tx(lang, `${a} ปี`, `${a} years`)} · {grade(a)}
          </option>
        ))}
      </select>
    </div>
  );
}

/** Same rules as the server; shown while typing. */
export function passwordProblem(pw: string, again: string, min: number, lang: Language): string | null {
  if (pw.length < min) return tx(lang, `รหัสผ่านต้องยาวอย่างน้อย ${min} ตัว`, `The password needs at least ${min} characters.`);
  if (again !== pw) return tx(lang, "รหัสผ่านสองช่องไม่ตรงกัน", "The two passwords don't match.");
  return null;
}

/** "How to choose a username and password": the rules the server checks, in plain words. */
export function AccountRules({ lang, who, open = false }: { lang: Language; who: "parent" | "child"; open?: boolean }) {
  const minPw = who === "parent" ? 8 : 4;
  const items: [string, string][] = [
    ["ชื่อผู้ใช้ยาว 3–20 ตัว ใช้ได้เฉพาะ a-z, 0-9 และ . _ - (ไม่มีช่องว่าง ไม่มีภาษาไทย)", "Username: 3–20 characters, only a-z, 0-9 and . _ - (no spaces)"],
    ["ตัวพิมพ์เล็กหรือใหญ่ถือเป็นชื่อเดียวกัน เช่น Dad.Home = dad.home", "Upper and lower case are the same: Dad.Home = dad.home"],
    ["ห้ามมีตัวเลขติดกัน 5 ตัวขึ้นไป (กันเบอร์โทรหรือปีเกิด)", "No 5 or more digits in a row (keeps phone numbers and birth years private)"],
    [
      who === "child" ? "ใช้ชื่อเล่น ไม่ใช่ชื่อจริง เช่น beam.robot" : "ไม่ต้องใช้อีเมล ตัวอย่าง: dad.home หรือ papa_bear",
      who === "child" ? "Use a nickname, not a real name, e.g. beam.robot" : "No email needed. Examples: dad.home, papa_bear",
    ],
    [`รหัสผ่านอย่างน้อย ${minPw} ตัว ใช้ตัวอักษร ตัวเลข หรือสัญลักษณ์อะไรก็ได้`, `Password: at least ${minPw} characters, any letters, numbers or symbols`],
    ["รหัสผ่านต้องพิมพ์ตรงทุกตัว (ตัวพิมพ์เล็ก/ใหญ่ต่างกัน) กด 👁️ เพื่อดูที่พิมพ์", "Passwords must match exactly (case matters). Tap 👁️ to see what you typed"],
  ];
  return (
    <details open={open} className="rounded-2xl bg-sky-50 px-4 py-3 text-base text-navy">
      <summary className="min-h-11 cursor-pointer select-none py-2 font-bold">
        {tx(lang, "📝 วิธีตั้งชื่อผู้ใช้และรหัสผ่าน", "📝 How to choose a username and password")}
      </summary>
      <ul className="mt-1 flex list-disc flex-col gap-1 pl-5 leading-snug">
        {items.map(([th, en]) => (
          <li key={en}>{tx(lang, th, en)}</li>
        ))}
      </ul>
    </details>
  );
}
