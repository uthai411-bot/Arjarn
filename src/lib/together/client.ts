"use client";

// Play together — the browser side. One shared connection per tab (the Plaza and a Team Island level
// use the same one), remembered in sessionStorage so moving between pages keeps your place.

import { useSyncExternalStore } from "react";
import { getActiveProfileId, loadProfiles } from "@/lib/storage";
import { loadSave } from "@/lib/botopia/save";
import { storageKey } from "@/lib/mode";
import { checkChat, normCode, type ChatMsg, type ClientOp, type Player, type Pose, type RoomView, type ServerEvent, type Signal } from "./protocol";
import { SHOW_THEMES } from "./show";
import { canUse } from "@/lib/account/access";

const SESSION_KEY = "botopia.together.v1";
/** Parent switch on /parent. Playing together is on unless a parent turned it off. */
export const TOGETHER_KEY = "ajarn.together";

export function togetherAllowed(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(TOGETHER_KEY) !== "off";
}

export function setTogetherAllowed(on: boolean) {
  if (on) window.localStorage.removeItem(TOGETHER_KEY);
  else window.localStorage.setItem(TOGETHER_KEY, "off");
  if (!on) void leaveRoom();
}

interface State {
  room: RoomView | null;
  poses: Record<string, Pose>;
  me: string | null;
  /** shown to the child when something went wrong (not their fault) */
  error: string | null;
  status: "off" | "joining" | "live" | "reconnecting";
  /** the room's recent chat, oldest first */
  chat: ChatMsg[];
}

let state: State = { room: null, poses: {}, me: null, error: null, status: "off", chat: [] };
const listeners = new Set<() => void>();
const sayListeners = new Set<(id: string, say: number) => void>();
const runListeners = new Set<(e: Extract<ServerEvent, { type: "run" }>) => void>();
let es: EventSource | null = null;

function set(p: Partial<State>) {
  state = { ...state, ...p };
  listeners.forEach((l) => l());
}

const SERVER_STATE: State = { room: null, poses: {}, me: null, error: null, status: "off", chat: [] };
const chatListeners = new Set<(m: ChatMsg) => void>();

// ---- chat log for parents: every message this tablet sees, and messages it refused to send
const LOG_KEY = "ajarn.chatlog";
const LOG_MAX = 500;
const LOG_DAYS = 30;
export interface ChatLogEntry {
  room: string;
  mid: number | null;
  name: string;
  emoji: string;
  text: string;
  at: number;
  /** why the game refused to send it (only for this tablet's own attempts) */
  blocked?: string;
  /** a live-talk entry (who talked and when; the audio itself is never recorded) */
  voice?: boolean;
}
export function readChatLog(): ChatLogEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const v = JSON.parse(window.localStorage.getItem(storageKey(LOG_KEY)) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
export function clearChatLog() {
  window.localStorage.removeItem(storageKey(LOG_KEY));
}
function logChat(entries: ChatLogEntry[]) {
  const log = readChatLog();
  const seen = new Set(log.map((e) => `${e.room}:${e.mid}`));
  const fresh = entries.filter((e) => e.mid === null || !seen.has(`${e.room}:${e.mid}`));
  if (!fresh.length) return;
  const cut = Date.now() - LOG_DAYS * 86_400_000;
  const next = [...log, ...fresh].filter((e) => e.at > cut).slice(-LOG_MAX);
  try {
    window.localStorage.setItem(storageKey(LOG_KEY), JSON.stringify(next));
  } catch {
    /* storage full: the game goes on */
  }
}
const asLog = (room: string, m: ChatMsg): ChatLogEntry => ({ room, mid: m.mid, name: m.name, emoji: m.emoji, text: m.text, at: m.at });

/** Live talk for the parent log: who started and stopped talking, and for how long (no audio). */
function logTalk(code: string, before: RoomView | null, after: RoomView) {
  const was = before?.code === code ? before.talking : {};
  const now = after.talking ?? {};
  const who = (id: string) => after.players.find((p) => p.id === id) ?? before?.players.find((p) => p.id === id);
  const out: ChatLogEntry[] = [];
  for (const [id, since] of Object.entries(now))
    if (!(id in was)) out.push({ room: code, mid: null, name: who(id)?.name ?? "Player", emoji: who(id)?.emoji ?? "🙂", text: "🎙️ started talking (live talk)", at: since, voice: true });
  for (const [id, since] of Object.entries(was))
    if (!(id in now)) {
      const sec = Math.max(1, Math.round((Date.now() - since) / 1000));
      out.push({ room: code, mid: null, name: who(id)?.name ?? "Player", emoji: who(id)?.emoji ?? "🙂", text: `🎙️ stopped talking · ${sec} s`, at: Date.now(), voice: true });
    }
  if (out.length) logChat(out);
}

/** The Fashion Show for the parent log: when one starts and who got how many stars (by name). */
function logShow(code: string, before: RoomView | null, after: RoomView) {
  const was = before?.code === code ? before.show : null;
  const now = after.show;
  if (!now || (was?.at === now.at && was.phase === now.phase)) return;
  const name = (id: string) => after.players.find((p) => p.id === id)?.name ?? before?.players.find((p) => p.id === id)?.name ?? "Player";
  const out: ChatLogEntry[] = [];
  if (was?.at !== now.at) out.push({ room: code, mid: null, name: "Fashion Show", emoji: "👗", text: `started: ${SHOW_THEMES[now.theme]?.name ?? "Anything goes"} (${now.order.map(name).join(", ")})`, at: now.at });
  if (now.phase === "done") {
    const stars = now.order.map((id) => `${name(id)} ★${now.stars[id] ?? 0}`).join(", ");
    const won = now.winners.length ? `${now.winners.map(name).join(" and ")} won` : "no stars given";
    out.push({ room: code, mid: null, name: "Fashion Show", emoji: "👗", text: `${won}. Stars: ${stars}`, at: Date.now() });
  }
  logChat(out);
}

// ---- rooms this device was removed from (the server refuses them too)
const BANNED_KEY = "ajarn.together.banned";
function bannedCodes(): string[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(BANNED_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
function banCode(code: string) {
  try {
    window.localStorage.setItem(BANNED_KEY, JSON.stringify([...bannedCodes().filter((c) => c !== code), code].slice(-20)));
  } catch {
    /* storage full: the server still refuses */
  }
}

export function onChat(fn: (m: ChatMsg) => void) {
  chatListeners.add(fn);
  return () => void chatListeners.delete(fn);
}

export function useTogether(): State {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => SERVER_STATE,
  );
}

/** For the live-talk module: the current state and every change to it. */
export const getTogether = (): State => state;
export function subscribeTogether(fn: () => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

const signalListeners = new Set<(from: string, data: Signal) => void>();
export function onSignal(fn: (from: string, data: Signal) => void) {
  signalListeners.add(fn);
  return () => void signalListeners.delete(fn);
}

export function onSay(fn: (id: string, say: number) => void) {
  sayListeners.add(fn);
  return () => void sayListeners.delete(fn);
}

export function onRun(fn: (e: Extract<ServerEvent, { type: "run" }>) => void) {
  runListeners.add(fn);
  return () => void runListeners.delete(fn);
}

// ---- other parts of the game listen to room events and send their own ops (the Build Lab)
const roomEventListeners = new Set<(e: ServerEvent) => void>();
export function onRoomEvent(fn: (e: ServerEvent) => void) {
  roomEventListeners.add(fn);
  return () => void roomEventListeners.delete(fn);
}
/** A Build Lab op ("b"); the room code and player id are filled in. Returns an error text or null. */
export async function sendBuildOp(a: string, data: Record<string, unknown> = {}): Promise<string | null> {
  const c = ctx();
  if (!c) return "Join a room first.";
  const r = await post({ ...data, op: "b", a, code: c.code, id: c.id });
  return r.ok ? null : (r.error ?? "Try again.");
}
/** A line for the parent page's chat log (contest results and build names shown in a room). */
export function logRoomNote(text: string) {
  const c = ctx();
  if (c) logChat([{ room: c.code, mid: null, name: "Build Lab", emoji: "🔧", text: text.slice(0, 200), at: Date.now() }]);
}

function myId(): string {
  const saved = readSession();
  if (saved) return saved.id;
  const a = new Uint8Array(8);
  crypto.getRandomValues(a);
  return [...a].map((b) => b.toString(36).padStart(2, "0")).join("").slice(0, 14);
}

function readSession(): { code: string; id: string } | null {
  try {
    const v = JSON.parse(window.sessionStorage.getItem(SESSION_KEY) ?? "null");
    return v && typeof v.code === "string" && typeof v.id === "string" ? v : null;
  } catch {
    return null;
  }
}

/** This child, as other players see them: first name and emoji from the AJARN profile, and the
 *  avatar's look from the Botopia save. */
export function mePlayer(id: string): Player {
  const pid = getActiveProfileId();
  const prof = loadProfiles().find((p) => p.id === pid);
  return { id, name: prof?.name ?? "Player", emoji: prof?.avatarEmoji ?? "🙂", look: loadSave().look };
}

async function post(op: ClientOp): Promise<{ ok: boolean; error?: string; room?: RoomView }> {
  try {
    // never wait for ever: a stuck request on weak Wi-Fi used to leave the button doing nothing
    const r = await fetch("/api/together", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(op),
      signal: AbortSignal.timeout(10_000),
    });
    return await r.json();
  } catch (err) {
    if (err instanceof DOMException && err.name === "TimeoutError")
      return { ok: false, error: "The game server is slow to answer. Press again in a moment." };
    return { ok: false, error: "Can't reach the game server. Check the Wi-Fi or internet (at home, the computer must be on)." };
  }
}

function listen(code: string, id: string) {
  es?.close();
  es = new EventSource(`/api/together/events?code=${code}&id=${id}`);
  es.onopen = () => set({ status: "live", error: null });
  es.onerror = () => {
    if (state.room) set({ status: "reconnecting" });
  };
  es.onmessage = (m) => {
    let e: ServerEvent;
    try {
      e = JSON.parse(m.data);
    } catch {
      return;
    }
    roomEventListeners.forEach((f) => f(e));
    if (e.type === "room") {
      logTalk(code, state.room, e.room);
      logShow(code, state.room, e.room);
      set({ room: e.room });
    } else if (e.type === "signal") signalListeners.forEach((f) => f(e.from, e.data));
    else if (e.type === "poses") set({ poses: e.poses });
    else if (e.type === "say") sayListeners.forEach((f) => f(e.id, e.say));
    else if (e.type === "chat") {
      if (!state.chat.some((x) => x.mid === e.msg.mid)) set({ chat: [...state.chat, e.msg].slice(-30) });
      logChat([asLog(code, e.msg)]);
      chatListeners.forEach((f) => f(e.msg));
    } else if (e.type === "chatlog") {
      set({ chat: e.msgs });
      logChat(e.msgs.map((x) => asLog(code, x)));
    }
    else if (e.type === "run") runListeners.forEach((f) => f(e));
    else if (e.type === "closed") {
      if (e.kicked) banCode(code);
      if (state.room) logTalk(code, state.room, { ...state.room, talking: {} });
      drop();
      set({ error: e.reason });
    }
  };
}

function drop() {
  es?.close();
  es = null;
  window.sessionStorage.removeItem(SESSION_KEY);
  set({ room: null, poses: {}, me: null, status: "off", chat: [] });
}

async function enter(op: "create" | "join", code?: string): Promise<boolean> {
  if (!togetherAllowed()) return false;
  // membership on and the plan has no rooms (the server says the same); off: always true
  if (!canUse({ kind: "live_rooms" })) return false;
  if (op === "join" && code && bannedCodes().includes(code)) {
    set({ error: "The room owner removed you from this room." });
    return false;
  }
  const id = myId();
  set({ status: "joining", error: null });
  const r = op === "create" ? await post({ op, player: mePlayer(id) }) : await post({ op, code: code ?? "", player: mePlayer(id) });
  if (!r.ok || !r.room) {
    set({ status: state.room ? state.status : "off", error: r.error ?? "Try again." });
    return false;
  }
  window.sessionStorage.setItem(SESSION_KEY, JSON.stringify({ code: r.room.code, id }));
  set({ room: r.room, me: id, status: "joining", chat: state.room?.code === r.room.code ? state.chat : [] });
  listen(r.room.code, id);
  return true;
}

export const createRoom = () => enter("create");
export const joinRoom = (code: string) => enter("join", normCode(code));

/** After a page change: pick the room back up (the server keeps your place for 20 seconds). */
export async function resumeRoom(): Promise<void> {
  if (state.room || !togetherAllowed()) return;
  const s = readSession();
  if (!s) return;
  const ok = await enter("join", s.code);
  if (!ok) {
    window.sessionStorage.removeItem(SESSION_KEY);
    set({ error: null });
  }
}

export async function leaveRoom() {
  if (state.room) logTalk(state.room.code, state.room, { ...state.room, talking: {} });
  const s = readSession();
  if (s) await post({ op: "leave", code: s.code, id: s.id });
  drop();
}

function ctx(): { code: string; id: string } | null {
  return state.room && state.me ? { code: state.room.code, id: state.me } : null;
}

export function sendPose(pose: Pose) {
  const c = ctx();
  if (c) void post({ op: "pose", ...c, pose });
}
/** New clothes from the Avatar Studio: everyone in the room sees them. */
export function sendLook(look: Player["look"]) {
  const c = ctx();
  if (c) void post({ op: "look", ...c, look });
}
export function sendSay(say: number) {
  const c = ctx();
  if (c) void post({ op: "say", ...c, say });
}
/** Sends a chat message; resolves to an error to show the child, or null when it was sent. */
export async function sendChat(text: string): Promise<string | null> {
  const c = ctx();
  if (!c) return "You are not in a room.";
  const check = checkChat(text);
  if (!check.ok) {
    const me = state.room?.players.find((p) => p.id === c.id);
    logChat([{ room: c.code, mid: null, name: me?.name ?? "Player", emoji: me?.emoji ?? "🙂", text: text.slice(0, 120), at: Date.now(), blocked: check.error }]);
    return check.error;
  }
  const r = await post({ op: "chat", ...c, text: check.text });
  return r.ok ? null : (r.error ?? "Try again.");
}
export function sendLevel(level: number | null) {
  const c = ctx();
  if (c) void post({ op: "level", ...c, level });
}
export async function sendSeat(seat: 0 | 1, take: boolean) {
  const c = ctx();
  if (!c) return;
  const r = await post({ op: "seat", ...c, seat, take });
  if (!r.ok) set({ error: r.error ?? null });
}
export function sendProg(seat: 0 | 1, prog: string) {
  const c = ctx();
  if (c) void post({ op: "prog", ...c, seat, prog });
}
export function sendReady(ready: boolean) {
  const c = ctx();
  if (c) void post({ op: "ready", ...c, ready });
}
// ---- live talk (see voice.ts)
export async function sendVoice(on: boolean): Promise<string | null> {
  const c = ctx();
  if (!c) return null;
  const r = await post({ op: "voice", ...c, on });
  return r.ok ? null : (r.error ?? "Try again.");
}
export async function sendTalk(on: boolean): Promise<string | null> {
  const c = ctx();
  if (!c) return null;
  const r = await post({ op: "talk", ...c, on });
  return r.ok ? null : (r.error ?? "Try again.");
}
export function sendSignal(to: string, data: Signal) {
  const c = ctx();
  if (c) void post({ op: "signal", ...c, to, data });
}
/** Room owner: mute a player for everyone (they can still listen) or let them talk again. */
export async function sendMute(target: string, muted: boolean) {
  const c = ctx();
  if (!c) return;
  const r = await post({ op: "mute", ...c, target, muted });
  if (!r.ok) set({ error: r.error ?? null });
}
/** Room owner: remove a player; they can't come back into this room. */
export async function sendKick(target: string) {
  const c = ctx();
  if (!c) return;
  const r = await post({ op: "kick", ...c, target });
  if (!r.ok) set({ error: r.error ?? null });
}
/** Fashion Show: start one, walk on, give stars, end it or close it. Resolves to an error to show, or null. */
export async function sendShow(act: "start" | "next" | "vote" | "end" | "close", extra: { theme?: number; target?: string; stars?: number } = {}): Promise<string | null> {
  const c = ctx();
  if (!c) return "You are not in a room.";
  const r = await post({ op: "show", ...c, act, ...extra });
  if (r.ok && act === "vote" && extra.target) {
    const me = state.room?.players.find((p) => p.id === c.id);
    const to = state.room?.players.find((p) => p.id === extra.target);
    logChat([{ room: c.code, mid: null, name: me?.name ?? "Player", emoji: "👗", text: `gave ${to?.name ?? "a player"} ★${extra.stars ?? 0} in the Fashion Show`, at: Date.now() }]);
  }
  return r.ok ? null : (r.error ?? "Try again.");
}
/** A page closing: tell the room right away that this child stopped talking and left live talk. */
export function beaconVoiceOff() {
  const c = ctx();
  if (!c || typeof navigator.sendBeacon !== "function") return;
  navigator.sendBeacon("/api/together", JSON.stringify({ op: "voice", ...c, on: false } satisfies ClientOp));
}
export const clearError = () => set({ error: null });
