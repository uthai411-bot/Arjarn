// Play together — what the browser and the home server say to each other. Shared by both sides.
//
// Safety by design: there is no free text anywhere. Children talk with PHRASES and STICKERS, sent as
// a number. A name and an emoji come from the child's AJARN profile, and everything is cut to size
// and checked on the server. Rooms live only in the home computer's memory.

import type { Look } from "@/lib/botopia/save";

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
export const MAX_PROGRAM = 2000;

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

export interface RoomView {
  code: string;
  host: string;
  players: Player[];
  team: TeamView;
}

export type ServerEvent =
  | { type: "room"; room: RoomView }
  | { type: "poses"; poses: Record<string, Pose> }
  | { type: "say"; id: string; say: number }
  | { type: "run"; runId: number; level: number; progs: [string, string] }
  | { type: "closed"; reason: string };

export type ClientOp =
  | { op: "create"; player: Player }
  | { op: "join"; code: string; player: Player }
  | { op: "leave"; code: string; id: string }
  | { op: "pose"; code: string; id: string; pose: Pose }
  | { op: "say"; code: string; id: string; say: number }
  | { op: "level"; code: string; id: string; level: number | null }
  | { op: "seat"; code: string; id: string; seat: 0 | 1; take: boolean }
  | { op: "prog"; code: string; id: string; seat: 0 | 1; prog: string }
  | { op: "ready"; code: string; id: string; ready: boolean };

// ---------------------------------------------------------------- checks (server side)

const HEX = /^#[0-9a-f]{6}$/i;
const HATS = ["none", "helmet", "cap", "phones", "antenna", "visor", "crown"];

const clip = (v: unknown, n: number) => (typeof v === "string" ? [...v].slice(0, n).join("") : "");

/** A player as the server will store it: anything odd is replaced by a safe default. */
export function cleanPlayer(p: unknown): Player | null {
  if (!p || typeof p !== "object") return null;
  const o = p as Record<string, unknown>;
  const id = clip(o.id, 24);
  if (!/^[a-z0-9]{8,24}$/i.test(id)) return null;
  const name = clip(o.name, 16).replace(/[\u0000-\u001f<>]/g, "").trim() || "Player";
  const emoji = clip(o.emoji, 2) || "🙂";
  const l = (o.look ?? {}) as Record<string, unknown>;
  const col = (v: unknown, d: string) => (typeof v === "string" && HEX.test(v) ? v : d);
  const look: Look = {
    skin: col(l.skin, "#f1c27d"),
    hair: col(l.hair, "#3b2a20"),
    shirt: col(l.shirt, "#ff8a1f"),
    pants: col(l.pants, "#2f5fb8"),
    hat: (typeof l.hat === "string" && HATS.includes(l.hat) ? l.hat : "none") as Look["hat"],
    nano: col(l.nano, "#d8e4ef"),
    eyes: col(l.eyes, "#26e6ff"),
  };
  return { id, name, emoji, look };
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

export const isCode = (c: unknown): c is string => typeof c === "string" && /^\d{4}$/.test(c);
