// Cloud accounts, browser side: calls to /api/account/*, the signed-in account remembered on this
// device (ajarn.account, used offline), and turning the family into the app's local profiles.
// Real mode only: demo mode (ajarn.mode = "demo") never touches any of this.

import type { Language, Profile } from "@/types";
import { clientKey } from "./crypto";
import type { FamilySettings } from "./service";
import type { Source, Status } from "./membership";
import type { PlanId } from "./plans";

export interface MeChild {
  id: string;
  name: string;
  avatar: string;
  age: number | null;
  username?: string;
  selfManaged?: boolean;
}
export interface Me {
  role: "parent" | "child";
  familyId: string;
  independent: boolean;
  selfManaged: boolean;
  user: { id: string; username: string; name: string; avatar: string; age: number | null; hasRecovery: boolean };
  children: MeChild[];
  guardians: { id: string; username: string; name: string; me: boolean }[];
  settings: FamilySettings;
  features: { independent: boolean; minAge: number; membership?: boolean };
  /** membership (docs/membership.md); missing (older cache) or enabled:false = everything allowed */
  membership?: MeMembership;
}

/** Children get only { enabled, plan }; guardians also get the status and dates. Never prices. */
export interface MeMembership {
  enabled: boolean;
  plan: PlanId;
  status?: Status;
  subscribedPlan?: PlanId;
  periodEnd?: number | null;
  trialEnd?: number | null;
  cancelAtEnd?: boolean;
  source?: Source | null;
  maxChildren?: number | null;
  trialEndsSoon?: boolean;
}

export type ApiResult<T> = ({ ok: true } & T) | { ok: false; status: number; error: string; wait?: number; problem?: string; offline?: boolean };

const ACCOUNT_KEY = "ajarn.account";
/** fired on this tab when the signed-in account (and so its membership) was refreshed */
export const ACCOUNT_EVENT = "ajarn:account";
const RECENT_KEY = "ajarn.account.recent";
export const SYNC_PREFIX = "ajarn.account.sync.";

export async function api<T = Record<string, unknown>>(method: string, path: string, body?: unknown, opts: { keepalive?: boolean; timeout?: number } = {}): Promise<ApiResult<T>> {
  try {
    const r = await fetch(`/api/account/${path}`, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: "same-origin",
      cache: "no-store",
      keepalive: opts.keepalive,
      signal: AbortSignal.timeout(opts.timeout ?? 20_000),
    });
    let data: Record<string, unknown> = {};
    try {
      data = await r.json();
    } catch {
      // every good answer carries JSON: a cut-off one (the page was closing, bad Wi-Fi) counts as offline, never as an
      // empty account, which would sign the child out and clear their data from this device
      if (r.ok) return { ok: false, status: 0, error: "offline", offline: true };
    }
    if (r.ok) return { ok: true, ...(data as T) };
    return { ok: false, status: r.status, error: String(data.error ?? "server"), wait: typeof data.wait === "number" ? data.wait : undefined, problem: typeof data.problem === "string" ? data.problem : undefined };
  } catch {
    return { ok: false, status: 0, error: "offline", offline: true };
  }
}

/** The password is stretched in the browser (crypto.ts); only this key is sent. */
export const makeKey = (username: string, password: string): Promise<string> => clientKey(username, password);

// ------------------------------------------------------------------ the account on this device

export function localAccount(): Me | null {
  if (typeof window === "undefined") return null;
  try {
    const v = JSON.parse(window.localStorage.getItem(ACCOUNT_KEY) ?? "null");
    return v && typeof v === "object" && v.familyId && v.user ? (v as Me) : null;
  } catch {
    return null;
  }
}

export interface RecentKid {
  username: string;
  name: string;
  avatar: string;
}

/** Children who signed in on this device, so a young child only has to type their password. */
export function recentKids(): RecentKid[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((k) => k && typeof k.username === "string").slice(0, 6) : [];
  } catch {
    return [];
  }
}

export function forgetRecentKid(username: string) {
  window.localStorage.setItem(RECENT_KEY, JSON.stringify(recentKids().filter((k) => k.username !== username)));
}

function rememberKid(me: Me) {
  if (me.role !== "child") return;
  const k = { username: me.user.username, name: me.user.name, avatar: me.user.avatar };
  window.localStorage.setItem(RECENT_KEY, JSON.stringify([k, ...recentKids().filter((r) => r.username !== k.username)].slice(0, 6)));
}

// ------------------------------------------------------------------ sync bookkeeping (see sync.ts)

/** Per child on this device: the cloud version last seen, and per value the version and a hash of
 *  what this device last had in sync with the cloud (a different hash now = changed here). */
export interface SyncMeta {
  since: number;
  items: Record<string, { ver: number; h: string }>;
}

/** A short fingerprint of a value (null = no value). */
export function fingerprint(v: string | null): string {
  if (v === null) return "-";
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < v.length; i++) {
    const c = v.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(36)}${(h1 >>> 0).toString(36)}:${v.length}`;
}

export function readMeta(childId: string): SyncMeta {
  try {
    const v = JSON.parse(window.localStorage.getItem(SYNC_PREFIX + childId) ?? "null");
    if (v && typeof v.since === "number" && v.items && typeof v.items === "object") return v as SyncMeta;
  } catch {
    /* start over */
  }
  return { since: 0, items: {} };
}

export function writeMeta(childId: string, m: SyncMeta) {
  window.localStorage.setItem(SYNC_PREFIX + childId, JSON.stringify(m));
}

const isCloudId = (id: string) => /^c[a-z0-9]{12}$/.test(id);

/** Removes every value of these children from this device (their keys and their part of shared stores). */
export function wipeChildren(ids: string[]) {
  const ls = window.localStorage;
  const keys: string[] = [];
  for (let i = 0; i < ls.length; i++) {
    const k = ls.key(i);
    if (k && k.startsWith("ajarn.") && !k.endsWith(".demo") && ids.some((id) => k.split(".").includes(id))) keys.push(k);
  }
  for (const k of keys) ls.removeItem(k);
  for (const base of ["ajarn.transcripts", "ajarn.school.v1", "ajarn.prep.v1"]) {
    try {
      const store = JSON.parse(ls.getItem(base) ?? "null");
      if (store && typeof store === "object") {
        for (const id of ids) delete store[id];
        ls.setItem(base, JSON.stringify(store));
      }
    } catch {
      /* not ours */
    }
  }
  try {
    const profiles = JSON.parse(ls.getItem("ajarn.profiles") ?? "[]") as Profile[];
    if (Array.isArray(profiles)) ls.setItem("ajarn.profiles", JSON.stringify(profiles.filter((p) => !ids.includes(p.id))));
  } catch {
    /* ignore */
  }
}

/**
 * Makes this device match the signed-in account: remembers it, turns the family's children into the
 * app's profiles (keeping each child's local progress), applies the parent's family settings and
 * picks the active child. A different family than last time: the old family's data is removed first.
 */
export function applyMe(me: Me) {
  if (!me.familyId || !me.user || !Array.isArray(me.children)) return; // not a whole account: keep what is here
  const ls = window.localStorage;
  const before = localAccount();
  if (before && before.familyId !== me.familyId) {
    wipeChildren(before.children.map((c) => c.id));
    ls.removeItem(RECENT_KEY);
  } else if (before) {
    // children removed by a parent since last time
    const gone = before.children.filter((c) => !me.children.some((n) => n.id === c.id)).map((c) => c.id);
    if (gone.length) wipeChildren(gone);
  }
  ls.setItem(ACCOUNT_KEY, JSON.stringify(me));
  window.dispatchEvent(new Event(ACCOUNT_EVENT));

  let old: Profile[] = [];
  try {
    const raw = ls.getItem("ajarn.profiles");
    old = raw ? (JSON.parse(raw) as Profile[]) : [];
    if (!Array.isArray(old)) old = [];
    // profiles from before cloud accounts are kept aside once, never mixed in
    if (old.some((p) => !isCloudId(p.id)) && raw && !ls.getItem("ajarn.profiles.legacy")) ls.setItem("ajarn.profiles.legacy", raw);
  } catch {
    old = [];
  }
  const now = new Date().toISOString();
  const profiles: Profile[] = me.children.map((c) => {
    const p = old.find((o) => o.id === c.id);
    if (!p) {
      // placeholders until the cloud copy arrives: never count them as changes made on this device
      const m = readMeta(c.id);
      const defaults: Record<string, unknown> = { career: "doctor", language: "th", progress: {} };
      for (const [f, v] of Object.entries(defaults)) m.items[`@profile.${f}`] ??= { ver: 0, h: fingerprint(JSON.stringify(v)) };
      writeMeta(c.id, m);
    }
    return {
      // career and language come with the child's cloud save (@profile.career / @profile.language)
      career: "doctor",
      language: "th" as Language,
      progress: {},
      createdAt: now,
      ...p,
      id: c.id,
      name: c.name,
      avatarEmoji: c.avatar,
      age: c.age ?? p?.age ?? 10,
    };
  });
  ls.setItem("ajarn.profiles", JSON.stringify(profiles));

  // the parent's switches apply to every device of the family
  if (me.settings.together) ls.removeItem("ajarn.together");
  else ls.setItem("ajarn.together", "off");
  if (me.settings.liveVoice) ls.setItem("ajarn.liveVoice", "on");
  else ls.removeItem("ajarn.liveVoice");
  if (me.settings.readAloud) ls.removeItem("ajarn.botopia.voice");
  else ls.setItem("ajarn.botopia.voice", "off");

  if (me.role === "child") {
    if (ls.getItem("ajarn.activeProfileId") !== me.user.id) {
      ls.setItem("ajarn.activeProfileId", me.user.id);
      ls.setItem(`ajarn.sessionStart.${me.user.id}`, Date.now().toString());
    }
    rememberKid(me);
  } else ls.removeItem("ajarn.activeProfileId");
}

/** Signed out (or the session ended): forget who is signed in, keep the children's data as a cache. */
export function clearLocalAccount() {
  window.localStorage.removeItem(ACCOUNT_KEY);
  window.localStorage.removeItem("ajarn.activeProfileId");
}

// ------------------------------------------------------------------ friendly messages

/**
 * The words for a server error code, in the reader's language (both languages for every code; a code
 * not listed here, such as a malformed request, gets the bilingual "Something went wrong").
 */
export function errorText(r: { error: string; wait?: number; problem?: string }, lang: Language): string {
  const th = lang === "th";
  const mins = r.wait ? Math.max(1, Math.ceil(r.wait / 60)) : 0;
  const wait = r.wait ? (r.wait < 60 ? (th ? `${r.wait} วินาที` : `${r.wait} seconds`) : th ? `${mins} นาที` : `${mins} minute${mins > 1 ? "s" : ""}`) : "";
  switch (r.error) {
    case "browser":
      return th ? "เบราว์เซอร์นี้เก่าเกินไป ลองเปิดด้วย Chrome หรืออัปเดตเบราว์เซอร์นะ" : "This browser is too old. Try Chrome, or update the browser.";
    case "cookies":
      return th ? "เข้าสู่ระบบแล้ว แต่เบราว์เซอร์ไม่เก็บการเข้าสู่ระบบไว้ ลองปิดโหมดส่วนตัว (ไม่ระบุตัวตน) หรือเปิดด้วย Chrome นะ" : "Signed in, but this browser didn't keep it. Turn off private (incognito) mode, or try Chrome.";
    case "wrong":
      return wait
        ? th ? `ลองหลายครั้งแล้ว พักสักครู่นะ ลองใหม่ได้ใน ${wait}` : `Lots of tries! Take a little break and try again in ${wait}.`
        : th ? "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูก ลองอีกครั้งนะ" : "That username or password isn't right. Try again!";
    case "locked":
      return th ? `ลองหลายครั้งแล้ว พักสักครู่นะ ลองใหม่ได้ใน ${wait} (หรือขอให้ผู้ปกครองช่วย)` : `Lots of tries! Take a little break and try again in ${wait} (or ask a grown-up).`;
    case "wrong_code":
      return wait ? (th ? `ลองใหม่ได้ใน ${wait}` : `Try again in ${wait}.`) : th ? "ชื่อผู้ใช้หรือรหัสกู้คืนไม่ถูกต้อง" : "That username or recovery code isn't right.";
    case "wrong_password":
      return th ? "รหัสผ่านของคุณไม่ถูกต้อง" : "Your password isn't right.";
    case "username_taken":
      return th ? "ชื่อผู้ใช้นี้มีคนใช้แล้ว ลองชื่ออื่นนะ" : "Someone already has that username. Try another one.";
    case "bad_username":
      return usernameProblem(r.problem, lang);
    case "bad_name":
      return th ? "ชื่อเล่นใช้ไม่ได้ (1-20 ตัวอักษร ไม่มีเบอร์โทร ลิงก์ หรือคำไม่สุภาพ)" : "That nickname can't be used (1-20 characters, no phone numbers, links or rude words).";
    case "bad_age":
      return th ? "เลือกอายุก่อนนะ" : "Please pick an age.";
    case "too_young":
      return th ? "บัญชีส่วนตัวสำหรับคนที่อายุถึงเกณฑ์เท่านั้น ขอให้ผู้ปกครองสร้างบัญชีครอบครัวนะ" : "Your own account is only for older players. Ask a parent to create a family account.";
    case "too_many_children":
      return th ? "ครอบครัวหนึ่งมีโปรไฟล์เด็กได้สูงสุด 8 คน" : "A family can have up to 8 children.";
    case "too_many_guardians":
      return th ? "มีผู้ปกครองได้สูงสุด 4 คน" : "A family can have up to 4 guardians.";
    case "last_guardian":
      return th ? "ต้องมีผู้ปกครองอย่างน้อย 1 คน" : "A family needs at least one guardian.";
    case "signed_out":
      return th ? "ออกจากระบบแล้ว กรุณาเข้าสู่ระบบใหม่" : "You were signed out. Please sign in again.";
    case "offline":
      return th ? "ต่ออินเทอร์เน็ตไม่ได้ ลองใหม่อีกครั้งนะ" : "Can't reach the internet. Try again.";
    case "ask_parent":
      return th ? "ขอให้ผู้ปกครองเปลี่ยนให้นะ" : "Ask a parent to change it for you.";
    // membership (only ever seen when it is switched on)
    case "plan_children_limit":
      return th ? "แผนปัจจุบันเพิ่มโปรไฟล์เด็กได้เท่านี้ (เด็กที่มีอยู่แล้วยังอยู่ครบ)" : "Your current plan can't have more children (the children you have are kept).";
    case "billing_unavailable":
      return th ? "ยังสมัครสมาชิกออนไลน์ไม่ได้ในตอนนี้" : "Membership can't be bought online yet.";
    case "already_on_plan":
      return th ? "คุณใช้แผนนี้อยู่แล้ว" : "You're already on this plan.";
    case "nothing_to_cancel":
      return th ? "ไม่มีสมาชิกที่ต้องยกเลิก" : "There's no membership to cancel.";
    case "cancel_in_store":
      return th ? "สมาชิกนี้ซื้อผ่าน App Store / Google Play ยกเลิกได้ในการตั้งค่าการสมัครสมาชิกของอุปกรณ์" : "This membership was bought in the App Store or Google Play. Cancel it in your device's subscription settings.";
    case "provider_error":
      return th ? "ระบบชำระเงินไม่ตอบ ลองใหม่อีกครั้งนะ" : "The payment service didn't answer. Please try again.";
    case "already_paying":
      return th ? "ครอบครัวนี้มีสมาชิกแบบชำระเงินอยู่แล้ว" : "This family already has a paid membership.";
    case "no_checkout":
      return th ? "ไม่พบรายการชำระเงินนี้ ลองเริ่มใหม่อีกครั้งนะ" : "We couldn't find that checkout. Please start again.";
    case "plan_daily_limit":
      return th ? "วันนี้ใช้ครบตามแผนแล้ว พรุ่งนี้ใช้ได้อีกนะ" : "Today's limit for your plan is used up. It resets tomorrow.";
    case "members_only":
      return th ? "ส่วนนี้สำหรับสมาชิก" : "This part is for members.";
    // passwords and confirmations
    case "bad_password":
    case "password_needed":
      return th ? "กรุณาพิมพ์รหัสผ่านอีกครั้ง" : "Please type the password again.";
    case "confirm_needed":
      return th ? "พิมพ์ DELETE เพื่อยืนยันก่อนนะ" : "Type DELETE to confirm first.";
    // who and what
    case "parent_only":
    case "forbidden":
    case "not_yours":
      return th ? "ส่วนนี้สำหรับผู้ปกครองของครอบครัวนี้เท่านั้น" : "Only this family's grown-ups can do that.";
    case "not_independent":
      return th ? "ใช้ได้เฉพาะบัญชีส่วนตัวเท่านั้น" : "This only works for a personal account.";
    case "no_child":
      return th ? "ไม่พบโปรไฟล์เด็กคนนี้ในครอบครัว" : "That child isn't in this family.";
    case "no_guardian":
      return th ? "ไม่พบผู้ปกครองคนนี้ในครอบครัว" : "That guardian isn't in this family.";
    case "no_such_parent":
      return th ? "ไม่พบบัญชีผู้ปกครองชื่อนี้" : "There's no parent account with that username.";
    case "no_session":
      return th ? "ไม่พบเครื่องนี้แล้ว อาจออกจากระบบไปแล้ว" : "That device isn't signed in any more.";
    case "no_backup":
      return th ? "ไม่พบข้อมูลสำรองนี้" : "That backup wasn't found.";
    case "not_found":
      return th ? "ไม่พบข้อมูลนี้" : "That wasn't found.";
    case "bad_avatar":
      return th ? "เลือกอวตารจากรายการนะ" : "Please pick an avatar from the list.";
    case "save_too_big":
    case "too_big":
    case "item_too_big":
    case "too_many_items":
      return th ? "ข้อมูลใหญ่เกินไป บันทึกไม่ได้" : "That's too much to save at once.";
    case "server":
    case "timeout":
      return th ? "เซิร์ฟเวอร์ยังไม่ตอบ ลองใหม่อีกครั้งนะ" : "The server didn't answer. Please try again.";
    default:
      return th ? "มีบางอย่างผิดพลาด ลองใหม่อีกครั้งนะ" : "Something went wrong. Please try again.";
  }
}

export function usernameProblem(problem: string | undefined, lang: Language): string {
  const th = lang === "th";
  switch (problem) {
    case "length":
      return th ? "ชื่อผู้ใช้ต้องยาว 3-20 ตัว" : "A username needs 3-20 characters.";
    case "chars":
      return th ? "ใช้ได้แค่ a-z, 0-9 และ . _ -" : "Use only letters a-z, numbers and . _ -";
    case "digits":
      return th ? "อย่าใส่ตัวเลขยาวๆ (เช่น เบอร์โทรหรือปีเกิด)" : "No long numbers (like phone numbers or birth years).";
    case "rude":
      return th ? "ชื่อนี้ใช้ไม่ได้ ลองชื่ออื่นที่สุภาพนะ" : "That name can't be used. Try a kind one!";
    case "reserved":
      return th ? "ชื่อนี้สงวนไว้ ลองชื่ออื่นนะ" : "That name is reserved. Try another one.";
    default:
      return th ? "ชื่อผู้ใช้ใช้ไม่ได้" : "That username can't be used.";
  }
}
