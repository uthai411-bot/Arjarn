"use client";

// Play together — the browser side. One shared connection per tab (the Plaza and a Team Island level
// use the same one), remembered in sessionStorage so moving between pages keeps your place.

import { useSyncExternalStore } from "react";
import { getActiveProfileId, loadProfiles } from "@/lib/storage";
import { loadSave } from "@/lib/botopia/save";
import type { ClientOp, Player, Pose, RoomView, ServerEvent } from "./protocol";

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
}

let state: State = { room: null, poses: {}, me: null, error: null, status: "off" };
const listeners = new Set<() => void>();
const sayListeners = new Set<(id: string, say: number) => void>();
const runListeners = new Set<(e: Extract<ServerEvent, { type: "run" }>) => void>();
let es: EventSource | null = null;

function set(p: Partial<State>) {
  state = { ...state, ...p };
  listeners.forEach((l) => l());
}

const SERVER_STATE: State = { room: null, poses: {}, me: null, error: null, status: "off" };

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

export function onSay(fn: (id: string, say: number) => void) {
  sayListeners.add(fn);
  return () => void sayListeners.delete(fn);
}

export function onRun(fn: (e: Extract<ServerEvent, { type: "run" }>) => void) {
  runListeners.add(fn);
  return () => void runListeners.delete(fn);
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
    const r = await fetch("/api/together", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(op) });
    return await r.json();
  } catch {
    return { ok: false, error: "Can't reach the home computer. Is it on, and are you on the home Wi-Fi?" };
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
    if (e.type === "room") set({ room: e.room });
    else if (e.type === "poses") set({ poses: e.poses });
    else if (e.type === "say") sayListeners.forEach((f) => f(e.id, e.say));
    else if (e.type === "run") runListeners.forEach((f) => f(e));
    else if (e.type === "closed") {
      drop();
      set({ error: e.reason });
    }
  };
}

function drop() {
  es?.close();
  es = null;
  window.sessionStorage.removeItem(SESSION_KEY);
  set({ room: null, poses: {}, me: null, status: "off" });
}

async function enter(op: "create" | "join", code?: string): Promise<boolean> {
  if (!togetherAllowed()) return false;
  const id = myId();
  set({ status: "joining", error: null });
  const r = op === "create" ? await post({ op, player: mePlayer(id) }) : await post({ op, code: code ?? "", player: mePlayer(id) });
  if (!r.ok || !r.room) {
    set({ status: state.room ? state.status : "off", error: r.error ?? "Try again." });
    return false;
  }
  window.sessionStorage.setItem(SESSION_KEY, JSON.stringify({ code: r.room.code, id }));
  set({ room: r.room, me: id, status: "joining" });
  listen(r.room.code, id);
  return true;
}

export const createRoom = () => enter("create");
export const joinRoom = (code: string) => enter("join", code);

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
export function sendSay(say: number) {
  const c = ctx();
  if (c) void post({ op: "say", ...c, say });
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
export const clearError = () => set({ error: null });
