// Play together — what the browser and the home server say to each other. Shared by both sides.
//
// Safety by design: children talk with PHRASES and STICKERS (sent as a number) and with short typed
// chat. Chat is checked on both sides by checkChat(): links, emails, app IDs, phone numbers, home
// addresses and passwords are refused, and rude words become ★★★. Every chat message that reaches a
// tablet is kept in that tablet's chat log on the parent page. A name and an emoji come from the
// child's AJARN profile, and everything is cut to size and checked on the server.

// the look's style ids live in one place, shared with the game (relative: wrangler and Node load this)
import { cleanLook, DEFAULT_LOOK, type Look } from "../botopia/looks.ts";
import type { ShowView } from "./show.ts";
// the Build Lab part of a room (team build, live race, Show & Vote) lives in build-room.ts
import type { BuildEvent, BuildOp } from "./build-room.ts";

export const PHRASES = [
  "Hi!",
  "Follow me!",
  "Let's play Team Island!",
  "Help me?",
  "Wait for me!",
  "Ready!",
  "Nice!",
  "Good job!",
  "Oops!",
  "Thank you!",
  "Bye!",
] as const;
export const STICKERS = ["👋", "😄", "🎉", "⭐", "🤖", "❤️", "👍", "🤔"] as const;
/** say ids: 0..PHRASES-1 are phrases, then stickers */
export const SAY_COUNT = PHRASES.length + STICKERS.length;
export const sayText = (i: number): string => (i < PHRASES.length ? PHRASES[i] : (STICKERS[i - PHRASES.length] ?? ""));

export const MAX_PLAYERS = 4;
export const MAX_CHAT = 120;
/** chat messages a room keeps, so a child who arrives (or changes page) sees the conversation */
export const CHAT_KEEP = 30;
export const MAX_PROGRAM = 2000;
/** Room codes: 6 letters and digits without look-alikes (no 0/O, 1/I/L). */
export const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const CODE_LEN = 6;
/** What a child typed, as a room code: capitals, no spaces or dashes. */
export const normCode = (s: string): string => s.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, CODE_LEN);
/** longest SDP / ICE candidate a client may relay (audio-only offers are a few KB) */
export const MAX_SDP = 12000;
export const MAX_CANDIDATE = 800;

export interface Player {
  id: string;
  name: string;
  emoji: string;
  look: Look;
}

export interface Pose {
  x: number;
  y: number;
  z: number;
  yaw: number;
}

export interface TeamView {
  /** the Team Island level the room is playing, or null */
  level: number | null;
  /** who drives Nano (0) and Bolt (1); the same id twice = one child drives both */
  seats: [string | null, string | null];
  /** both programs as Python text */
  progs: [string, string];
  ready: [boolean, boolean];
  /** counts runs, so a client can tell a new run from one it has already played */
  runId: number;
  /** who picked the level */
  by: string | null;
}

export interface ChatMsg {
  /** counts up in each room */
  mid: number;
  id: string;
  name: string;
  emoji: string;
  text: string;
  at: number;
}

export interface RoomView {
  code: string;
  host: string;
  players: Player[];
  team: TeamView;
  /** live talk: who joined it, who is talking right now (id -> since, ms), who the owner muted */
  voice: string[];
  talking: Record<string, number>;
  muted: string[];
  /** the Fashion Show, when one is on (see show.ts; missing from older servers) */
  show?: ShowView | null;
}

/** WebRTC signalling relayed between two players in live talk (audio only, peer to peer). */
export type Signal =
  | { kind: "offer" | "answer"; sdp: string }
  | { kind: "ice"; candidate: string; sdpMid: string | null; sdpMLineIndex: number | null };

export type ServerEvent =
  | { type: "room"; room: RoomView }
  | { type: "poses"; poses: Record<string, Pose> }
  | { type: "say"; id: string; say: number }
  | { type: "chat"; msg: ChatMsg }
  | { type: "chatlog"; msgs: ChatMsg[] }
  | { type: "run"; runId: number; level: number; progs: [string, string] }
  | { type: "signal"; from: string; data: Signal }
  | { type: "closed"; reason: string; kicked?: boolean }
  | BuildEvent;

export type ClientOp =
  | { op: "create"; player: Player }
  | { op: "join"; code: string; player: Player }
  | { op: "leave"; code: string; id: string }
  | { op: "pose"; code: string; id: string; pose: Pose }
  | { op: "look"; code: string; id: string; look: Look }
  | { op: "say"; code: string; id: string; say: number }
  | { op: "chat"; code: string; id: string; text: string }
  | { op: "level"; code: string; id: string; level: number | null }
  | { op: "seat"; code: string; id: string; seat: 0 | 1; take: boolean }
  | { op: "prog"; code: string; id: string; seat: 0 | 1; prog: string }
  | { op: "ready"; code: string; id: string; ready: boolean }
  | { op: "voice"; code: string; id: string; on: boolean }
  | { op: "talk"; code: string; id: string; on: boolean }
  | { op: "signal"; code: string; id: string; to: string; data: Signal }
  | { op: "mute"; code: string; id: string; target: string; muted: boolean }
  | { op: "kick"; code: string; id: string; target: string }
  | { op: "show"; code: string; id: string; act: "start" | "next" | "vote" | "end" | "close"; theme?: number; target?: string; stars?: number }
  | BuildOp;

// ---------------------------------------------------------------- checks (server side)

const clip = (v: unknown, n: number) => (typeof v === "string" ? [...v].slice(0, n).join("") : "");

/** A player as the server will store it: anything odd is replaced by a safe default. */
export function cleanPlayer(p: unknown): Player | null {
  if (!p || typeof p !== "object") return null;
  const o = p as Record<string, unknown>;
  const id = clip(o.id, 24);
  if (!/^[a-z0-9]{8,24}$/i.test(id)) return null;
  const name = clip(o.name, 16).replace(/[\u0000-\u001f<>]/g, "").trim() || "Player";
  const emoji = clip(o.emoji, 2) || "🙂";
  // colours must be #rrggbb and styles known ids; anything else becomes the default look's
  const look: Look = cleanLook(o.look);
  return { id, name, emoji, look };
}

/** Colour sets for children who never changed their look, so a room never shows twins. */
export const ROOM_COLOURS: ReadonlyArray<Pick<Look, "shirt" | "pants" | "nano">> = [
  { shirt: "#2ecc71", pants: "#1b5e3a", nano: "#b8f5c8" },
  { shirt: "#a259ff", pants: "#3d2a7a", nano: "#e3d2ff" },
  { shirt: "#ff4f8b", pants: "#5a2340", nano: "#ffd0e0" },
  { shirt: "#ffd23f", pants: "#6b4e00", nano: "#fff1b8" },
];

/**
 * How each player looks in a room (by id). A player's own Avatar Studio look is kept; players still in
 * the default look are told apart: the first keeps it, the next ones get ROOM_COLOURS (skipping a
 * shirt colour someone already wears). Pure and the same on every tablet, since players keep join order.
 */
export function roomLooks(players: Player[]): Record<string, Look> {
  const def = JSON.stringify(DEFAULT_LOOK);
  const looks = players.map((p) => cleanLook(p.look));
  const isDefault = looks.map((l) => JSON.stringify(l) === def);
  const taken = new Set(looks.filter((_, i) => !isDefault[i]).map((l) => l.shirt.toLowerCase()));
  const free = ROOM_COLOURS.filter((c) => !taken.has(c.shirt.toLowerCase()));
  const out: Record<string, Look> = {};
  let k = 0;
  players.forEach((p, i) => {
    if (!isDefault[i]) out[p.id] = looks[i];
    else {
      const c = k === 0 ? null : (free[(k - 1) % Math.max(free.length, 1)] ?? ROOM_COLOURS[(k - 1) % ROOM_COLOURS.length]);
      out[p.id] = c ? { ...looks[i], ...c } : looks[i];
      k++;
    }
  });
  return out;
}

export function cleanPose(p: unknown): Pose | null {
  if (!p || typeof p !== "object") return null;
  const o = p as Record<string, unknown>;
  const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && Math.abs(v) < 500 ? Math.round(v * 100) / 100 : null);
  const x = n(o.x),
    y = n(o.y),
    z = n(o.z),
    yaw = n(o.yaw);
  return x === null || y === null || z === null || yaw === null ? null : { x, y, z, yaw };
}

export const isCode = (c: unknown): c is string => typeof c === "string" && c.length === CODE_LEN && [...c].every((ch) => CODE_CHARS.includes(ch));

/** A signalling message as the server will relay it, or null if it is not one. */
export function cleanSignal(d: unknown): Signal | null {
  if (!d || typeof d !== "object") return null;
  const o = d as Record<string, unknown>;
  if (o.kind === "offer" || o.kind === "answer")
    return typeof o.sdp === "string" && o.sdp.length > 0 && o.sdp.length <= MAX_SDP ? { kind: o.kind, sdp: o.sdp } : null;
  if (o.kind === "ice") {
    if (typeof o.candidate !== "string" || o.candidate.length > MAX_CANDIDATE) return null;
    const sdpMid = typeof o.sdpMid === "string" && o.sdpMid.length <= 16 ? o.sdpMid : null;
    const sdpMLineIndex = Number.isInteger(o.sdpMLineIndex) && (o.sdpMLineIndex as number) >= 0 && (o.sdpMLineIndex as number) < 8 ? (o.sdpMLineIndex as number) : null;
    return { kind: "ice", candidate: o.candidate, sdpMid, sdpMLineIndex };
  }
  return null;
}

// ---------------------------------------------------------------- chat check (both sides)

// English words are matched as whole words; Thai has no spaces, so Thai words are matched anywhere
// (only words that don't hide inside everyday words).
export const RUDE_EN = ["fuck", "fucking", "shit", "bitch", "bastard", "asshole", "ass", "dick", "pussy", "cunt", "crap", "damn", "stupid", "idiot", "dumb", "loser", "moron", "shut up", "hate you", "wtf", "stfu"];
const RUDE_TH = ["เหี้ย", "เชี่ย", "สัส", "ไอ้สัตว์", "อีสัตว์", "ควาย", "ควย", "เย็ด", "แม่ง", "ชิบหาย", "ตอแหล", "อีดอก", "ส้นตีน", "พ่อมึง", "แม่มึง", "ไอ้บ้า", "อีบ้า", "โง่", "ไอ้เวร", "อีเวร"];
const RUDE = new RegExp(`\\b(?:${RUDE_EN.map((w) => w.replace(/ /g, "\\s+")).join("|")})\\b|${RUDE_TH.join("|")}`, "gi");
const LINK = /(https?:\/\/|www\.|\b[\w-]+\.(com|net|org|th|co|io|me|ly|gg|app|xyz)\b|[\w.-]+@[\w-]+|\bline\s*id\b|ไลน์|ไอดีไลน์|instagram|\big\s*:|facebook|\bfb\b|tiktok|discord|youtube\.)/i;
const PHONE = /[0-9๐-๙](?:[\s\-.()]*[0-9๐-๙]){5,}/;
// voice typing writes numbers and emails as words: "zero eight one ...", "ศูนย์แปดหนึ่ง...", "gmail dot com"
const DIGIT_WORD = "(?:[0-9๐-๙]|\\b(?:zero|oh|one|two|three|four|five|six|seven|eight|nine)\\b|ศูนย์|หนึ่ง|สอง|สาม|สี่|ห้า|หก|เจ็ด|แปด|เก้า)";
const PHONE_WORDS = new RegExp(`${DIGIT_WORD}(?:[\\s\\-.,()]*${DIGIT_WORD}){5,}`, "i");
const SPOKEN_LINK = /(\bdot\s+(com|net|org|co|th|io|me)\b|ดอท\s*(คอม|เน็ต|โค)|\bat\s+(gmail|hotmail|yahoo|outlook)\b|gmail|hotmail|จีเมล|ฮอตเมล|\be-?mail\b|อีเมล)/i;
const PRIVATE = /(my address|home address|i live (at|on|in)|\bpassword\b|\bpasscode\b|\bpin code\b|บ้านเลขที่|ที่อยู่|ซอย|หมู่บ้าน|ตำบล|อำเภอ|รหัสไปรษณีย์|รหัสผ่าน|เบอร์โทร|เบอร์มือถือ|เบอร์ฉัน|เบอร์เรา)/i;

export type ChatCheck = { ok: true; text: string } | { ok: false; error: string };

/** Checks a chat message and makes it safe to show. */
export function checkChat(raw: unknown): ChatCheck {
  if (typeof raw !== "string") return { ok: false, error: "Type a message first." };
  const text = [...raw.replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim()].slice(0, MAX_CHAT).join("");
  if (!text) return { ok: false, error: "Type a message first." };
  if (LINK.test(text)) return { ok: false, error: "Links, emails and app names like LINE or Facebook can't be sent here." };
  if (SPOKEN_LINK.test(text)) return { ok: false, error: "Links, emails and app names like LINE or Facebook can't be sent here." };
  if (PHONE.test(text) || PHONE_WORDS.test(text)) return { ok: false, error: "Long numbers like phone numbers stay private. 🙂" };
  if (PRIVATE.test(text)) return { ok: false, error: "Home addresses, phone numbers and passwords stay private. 🙂" };
  return { ok: true, text: text.replace(RUDE, "★★★") };
}
