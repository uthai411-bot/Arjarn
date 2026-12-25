// Cloud accounts: rules shared by the browser and the server (usernames, names, limits).
// Relative imports only: wrangler bundles this file for the Accounts Durable Object, and the
// verify script runs it directly with Node.

import { checkChat, RUDE_EN } from "../together/protocol.ts";

/** Body size caps (bytes). Every request is checked before it is parsed. */
export const MAX_BODY = 8_000;
export const MAX_SAVE_BODY = 1_000_000;
/** One synced value (e.g. a Botopia save or the tutor transcripts) and one child's whole cloud save. */
export const MAX_ITEM = 900_000;
export const MAX_CHILD_BYTES = 5_000_000;
export const MAX_ITEMS = 600;
export const MAX_CHILDREN = 8;
export const MAX_GUARDIANS = 4;
export const BACKUPS_KEPT = 20;

export const MIN_CHILD_PASSWORD = 4;
export const MIN_PARENT_PASSWORD = 8;
export const MAX_PASSWORD = 128;
export const MIN_AGE = 4;
export const MAX_AGE = 22;
/** People with their own account (no family) can be adults of any age. */
export const MAX_OWN_AGE = 99;

const RESERVED = new Set(["admin", "root", "botopia", "ajarn", "parent", "guest", "demo", "support", "system", "moderator", "owner", "help", "null", "undefined"]);
// words that never appear inside everyday words are matched anywhere in a username; short ones
// ("ass", "dick", "damn") only as a whole part between dots, dashes, underscores or digits
const RUDE_ANYWHERE = ["fuck", "shit", "bitch", "bastard", "asshole", "pussy", "cunt", "wtf", "stfu", "moron", "idiot", "stupid", "loser"];
const RUDE_PART = new Set(RUDE_EN.map((w) => w.replace(/\s+/g, "")));
const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "$": "s", "@": "a" };

export type UsernameProblem = "length" | "chars" | "rude" | "digits" | "reserved";
export type UsernameCheck = { ok: true; username: string } | { ok: false; problem: UsernameProblem };

/** Usernames: 3-20 letters, digits, dot, dash or underscore; case does not matter (stored lower case). */
export function checkUsername(raw: unknown): UsernameCheck {
  if (typeof raw !== "string") return { ok: false, problem: "length" };
  const u = raw.trim().toLowerCase();
  if (u.length < 3 || u.length > 20) return { ok: false, problem: "length" };
  if (!/^[a-z0-9._-]+$/.test(u)) return { ok: false, problem: "chars" };
  if (!/[a-z0-9]/.test(u)) return { ok: false, problem: "chars" };
  // long number runs look like phone numbers or birth years: keep those private
  if (/\d{5,}/.test(u)) return { ok: false, problem: "digits" };
  if (RESERVED.has(u.replace(/[._-]/g, ""))) return { ok: false, problem: "reserved" };
  const letters = [...u].map((c) => LEET[c] ?? c).join("");
  const squashed = letters.replace(/[._-]/g, "");
  if (RUDE_ANYWHERE.some((w) => squashed.includes(w))) return { ok: false, problem: "rude" };
  if (u.split(/[._\-0-9]+/).some((part) => part && RUDE_PART.has(part))) return { ok: false, problem: "rude" };
  return { ok: true, username: u };
}

/** A display nickname: 1-20 characters, no links, phone numbers, addresses or rude words. */
export function checkName(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const name = [...raw.replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim()].slice(0, 20).join("");
  if (!name) return null;
  const c = checkChat(name);
  if (!c.ok || c.text !== name) return null;
  return name;
}

export function checkAge(raw: unknown, max = MAX_AGE): number | null {
  return typeof raw === "number" && Number.isInteger(raw) && raw >= MIN_AGE && raw <= max ? raw : null;
}

/** An avatar is one emoji (or a short emoji sequence). */
export function checkAvatar(raw: unknown): string | null {
  if (typeof raw !== "string" || raw.length < 1 || raw.length > 16) return null;
  return /^[\p{Extended_Pictographic}\p{Emoji_Component}‍️]+$/u.test(raw) ? raw : null;
}

/** The password itself never leaves the browser: it sends a 32-byte key (see crypto.ts clientKey). */
export const isClientKey = (k: unknown): k is string => typeof k === "string" && /^[A-Za-z0-9_-]{43}$/.test(k);

/**
 * Which synced values may belong to a child: plain app keys that carry the child's id (Botopia save,
 * drafts, screen-time logs...), the child's part of a shared store ("@store:ajarn.school.v1"), or one
 * profile field ("@profile.progress"), or the play-together chat log of the child's device ("@chatlog",
 * so a parent can read it on their own phone). Device and family keys (mode, PIN, sound, chat log) never sync.
 */
export function isItemKey(k: unknown, childId: string): k is string {
  if (typeof k !== "string" || k.length > 160) return false;
  if (/^@store:ajarn\.[a-z0-9.]{1,60}$/i.test(k)) return true;
  if (/^@profile\.[a-zA-Z]{1,30}$/.test(k)) return true;
  if (k === "@chatlog") return true;
  if (!/^ajarn\.[\w.\-]{1,150}$/.test(k) || k.startsWith("ajarn.account")) return false;
  return k.split(".").includes(childId) || k.includes(`.${childId}.`) || k.endsWith(`.${childId}`);
}

/**
 * Family Schedule values a child's own device may not change: the rules (unless the parent made the
 * child self-managed) and the parent's extras (+15 min, homework done, pause), which only parents set.
 */
export function childMayWrite(k: string, selfManaged: boolean): boolean {
  if (k === "@profile.scheduleControl") return false;
  // Botopia School's "Videos in lessons" switch: only a parent turns it on or off
  if (k === "@profile.lessonVideos") return false;
  // the AI subject switch: only a parent turns it on or off
  if (k === "@profile.aiSubject") return false;
  // the Prompt Lab switch: only a parent turns it on or off
  if (k === "@profile.promptLab") return false;
  // the "open every level" switch: only a parent turns it on or off
  if (k === "@profile.openLevels") return false;
  // the English ladder switches (Thai help, microphone, speed): only a parent sets them
  if (k === "@profile.english") return false;
  if (k === "@profile.schedule") return selfManaged;
  return true;
}

export const isChildId = (id: unknown): id is string => typeof id === "string" && /^c[a-z0-9]{12}$/.test(id);
