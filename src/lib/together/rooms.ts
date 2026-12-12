// Play together — rooms on the home computer (server only). Everything lives in memory: a room
// disappears when the last child leaves or the dev server restarts. Kept on globalThis so editing
// code (hot reload) doesn't throw everyone out.

import {
  MAX_PLAYERS,
  MAX_PROGRAM,
  SAY_COUNT,
  CHAT_KEEP,
  CODE_CHARS,
  CODE_LEN,
  checkChat,
  cleanSignal,
  cleanPlayer,
  cleanPose,
  isCode,
  type ChatMsg,
  type ClientOp,
  type Player,
  type Pose,
  type RoomView,
  type ServerEvent,
  type TeamView,
} from "./protocol";
import { showAct, showLeave, showView, type ShowState } from "./show";
import { buildLeft, buildOp, buildView, newBuildRoom, type BuildRoom } from "./build-room";

type Send = (e: ServerEvent) => void;

interface Member {
  player: Player;
  pose: Pose | null;
  /** open event streams (a child can have the Plaza and a level open one after the other) */
  streams: Set<Send>;
  /** when the last stream closed; a member with no stream for a while is removed */
  goneAt: number | null;
  lastSay: number;
  lastChat: number;
  /** signalling messages relayed in the current 10-second window */
  sigCount: number;
  sigWindow: number;
}

interface Room {
  code: string;
  host: string;
  members: Map<string, Member>;
  team: TeamView;
  poseDirty: boolean;
  touched: number;
  chat: ChatMsg[];
  mid: number;
  /** live talk: who joined it, who is talking (id -> since), who the owner muted, who was removed */
  voice: Set<string>;
  talking: Map<string, number>;
  muted: Set<string>;
  banned: Set<string>;
  /** the Fashion Show (rooms made before it existed may lack it) */
  show?: ShowState | null;
  /** the Build Lab part (made when first used) */
  build?: BuildRoom;
}

const GRACE_MS = 20_000; // time to move between pages without losing your place
const IDLE_MS = 2 * 60 * 60_000;
const MAX_ROOMS = 20;
/** a held talk button longer than this is let go (a tablet that crashed while talking) */
const MAX_TALK_MS = 2 * 60_000;
const SIG_PER_10S = 120;

interface Store {
  rooms: Map<string, Room>;
  timer: ReturnType<typeof setInterval> | null;
}
const g = globalThis as unknown as { __botopiaRooms?: Store };
const store: Store = (g.__botopiaRooms ??= { rooms: new Map(), timer: null });

const blankTeam = (): TeamView => ({ level: null, seats: [null, null], progs: ["", ""], ready: [false, false], runId: 0, by: null });

function view(r: Room): RoomView {
  return {
    code: r.code,
    host: r.host,
    players: [...r.members.values()].map((m) => m.player),
    team: r.team,
    voice: [...r.voice],
    talking: Object.fromEntries(r.talking),
    muted: [...r.muted],
    show: showView(r.show),
  };
}

function broadcast(r: Room, e: ServerEvent) {
  for (const m of r.members.values()) for (const s of m.streams) s(e);
}

const roomChanged = (r: Room) => broadcast(r, { type: "room", room: view(r) });

function removeMember(r: Room, id: string) {
  const m = r.members.get(id);
  if (!m) return;
  r.members.delete(id);
  r.voice.delete(id);
  r.talking.delete(id);
  r.muted.delete(id);
  r.show = showLeave(r.show, id, [...r.members.keys()]);
  if (r.build) {
    buildLeft(r.build, id);
    broadcast(r, { type: "build", build: buildView(r.build) });
  }
  for (const i of [0, 1] as const) if (r.team.seats[i] === id) freeSeat(r, i);
  if (!r.members.size) {
    store.rooms.delete(r.code);
    return;
  }
  if (r.host === id) r.host = r.members.keys().next().value as string;
  roomChanged(r);
}

function freeSeat(r: Room, i: 0 | 1) {
  r.team.seats[i] = null;
  r.team.ready = [false, false];
}

/** Every few seconds: send moved avatars, drop children who left, close idle rooms. */
function sweep() {
  const now = Date.now();
  for (const r of [...store.rooms.values()]) {
    for (const [id, m] of [...r.members]) if (m.goneAt !== null && now - m.goneAt > GRACE_MS) removeMember(r, id);
    // live talk: a child with no open page, or a button held too long, stops talking
    let talkChanged = false;
    for (const [id, since] of [...r.talking])
      if (now - since > MAX_TALK_MS || r.members.get(id)?.goneAt != null) {
        r.talking.delete(id);
        talkChanged = true;
      }
    if (talkChanged && store.rooms.has(r.code)) roomChanged(r);
    if (store.rooms.has(r.code) && now - r.touched > IDLE_MS) {
      broadcast(r, { type: "closed", reason: "The room closed after a long break." });
      store.rooms.delete(r.code);
    }
  }
  if (!store.rooms.size && store.timer) {
    clearInterval(store.timer);
    store.timer = null;
  }
}

function flushPoses() {
  for (const r of store.rooms.values()) {
    if (!r.poseDirty) continue;
    r.poseDirty = false;
    const poses: Record<string, Pose> = {};
    for (const [id, m] of r.members) if (m.pose) poses[id] = m.pose;
    broadcast(r, { type: "poses", poses });
  }
}

function ensureTimer() {
  if (store.timer) return;
  let n = 0;
  store.timer = setInterval(() => {
    flushPoses();
    if (++n % 25 === 0) sweep(); // every 5 s
  }, 200);
}

function newCode(): string | null {
  for (let i = 0; i < 50; i++) {
    const c = Array.from({ length: CODE_LEN }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join("");
    if (!store.rooms.has(c)) return c;
  }
  return null;
}

export type OpResult = { ok: true; room?: RoomView } | { ok: false; error: string };

export function handle(raw: unknown): OpResult {
  const o = (raw ?? {}) as ClientOp & Record<string, unknown>;
  if (o.op === "create" || o.op === "join") {
    const player = cleanPlayer(o.player);
    if (!player) return { ok: false, error: "Something went wrong. Try again." };
    let r: Room | undefined;
    if (o.op === "create") {
      if (store.rooms.size >= MAX_ROOMS) return { ok: false, error: "Too many rooms are open right now." };
      const code = newCode();
      if (!code) return { ok: false, error: "Try again." };
      r = {
        code,
        host: player.id,
        members: new Map(),
        team: blankTeam(),
        poseDirty: false,
        touched: Date.now(),
        chat: [],
        mid: 0,
        voice: new Set(),
        talking: new Map(),
        muted: new Set(),
        banned: new Set(),
      };
      store.rooms.set(code, r);
    } else {
      if (!isCode(o.code)) return { ok: false, error: "A room code has 6 letters and numbers." };
      r = store.rooms.get(o.code);
      if (!r) return { ok: false, error: "No room has that code. Check the letters and numbers!" };
      if (r.banned.has(player.id)) return { ok: false, error: "The room owner removed you from this room." };
      if (!r.members.has(player.id) && r.members.size >= MAX_PLAYERS) return { ok: false, error: `That room is full (${MAX_PLAYERS} players).` };
    }
    const old = r.members.get(player.id);
    r.members.set(player.id, { player, pose: old?.pose ?? null, streams: old?.streams ?? new Set(), goneAt: old?.goneAt ?? Date.now(), lastSay: 0, lastChat: 0, sigCount: 0, sigWindow: 0 });
    r.touched = Date.now();
    ensureTimer();
    roomChanged(r);
    return { ok: true, room: view(r) };
  }

  if (!isCode(o.code) || typeof o.id !== "string") return { ok: false, error: "Bad request." };
  const r = store.rooms.get(o.code);
  const m = r?.members.get(o.id);
  if (!r || !m) return { ok: false, error: "You are not in that room any more." };
  r.touched = Date.now();
  const t = r.team;

  switch (o.op) {
    case "leave":
      removeMember(r, o.id);
      return { ok: true };
    case "pose": {
      const p = cleanPose(o.pose);
      if (!p) return { ok: false, error: "Bad pose." };
      m.pose = p;
      r.poseDirty = true;
      return { ok: true };
    }
    case "look": {
      // new clothes from the Avatar Studio: cleaned like a joining player's look
      const p = cleanPlayer({ ...m.player, look: o.look });
      if (!p) return { ok: false, error: "Bad look." };
      if (JSON.stringify(p.look) === JSON.stringify(m.player.look)) return { ok: true }; // nothing new
      m.player = p;
      roomChanged(r);
      return { ok: true };
    }
    case "say": {
      const now = Date.now();
      if (!Number.isInteger(o.say) || o.say < 0 || o.say >= SAY_COUNT) return { ok: false, error: "Bad phrase." };
      if (now - m.lastSay < 800) return { ok: true }; // no spamming
      m.lastSay = now;
      broadcast(r, { type: "say", id: o.id, say: o.say });
      return { ok: true };
    }
    case "chat": {
      const now = Date.now();
      if (now - m.lastChat < 1200) return { ok: false, error: "Slow down a little! 🙂" };
      const c = checkChat(o.text);
      if (!c.ok) return c;
      m.lastChat = now;
      const msg: ChatMsg = { mid: ++r.mid, id: o.id, name: m.player.name, emoji: m.player.emoji, text: c.text, at: now };
      r.chat = [...r.chat, msg].slice(-CHAT_KEEP);
      broadcast(r, { type: "chat", msg });
      return { ok: true };
    }
    case "voice": {
      if (o.on) r.voice.add(o.id);
      else {
        r.voice.delete(o.id);
        r.talking.delete(o.id);
      }
      roomChanged(r);
      return { ok: true };
    }
    case "talk": {
      if (o.on) {
        if (!r.voice.has(o.id)) return { ok: false, error: "Join live talk first." };
        if (r.muted.has(o.id)) return { ok: false, error: "The room owner muted you." };
        if (r.talking.has(o.id)) return { ok: true };
        r.talking.set(o.id, Date.now());
      } else if (!r.talking.delete(o.id)) return { ok: true };
      roomChanged(r);
      return { ok: true };
    }
    case "signal": {
      const data = cleanSignal(o.data);
      const to = typeof o.to === "string" ? r.members.get(o.to) : undefined;
      if (!data || !to || o.to === o.id || !r.voice.has(o.id) || !r.voice.has(o.to)) return { ok: false, error: "Bad signal." };
      const now = Date.now();
      if (now - m.sigWindow > 10_000) {
        m.sigWindow = now;
        m.sigCount = 0;
      }
      if (++m.sigCount > SIG_PER_10S) return { ok: false, error: "Slow down a little! 🙂" };
      for (const send of to.streams) send({ type: "signal", from: o.id, data });
      return { ok: true };
    }
    case "mute": {
      if (r.host !== o.id) return { ok: false, error: "Only the room owner can do that." };
      if (typeof o.target !== "string" || !r.members.has(o.target) || o.target === o.id) return { ok: false, error: "Bad player." };
      if (o.muted) {
        r.muted.add(o.target);
        r.talking.delete(o.target);
      } else r.muted.delete(o.target);
      roomChanged(r);
      return { ok: true };
    }
    case "kick": {
      if (r.host !== o.id) return { ok: false, error: "Only the room owner can do that." };
      const target = typeof o.target === "string" ? r.members.get(o.target) : undefined;
      if (!target || o.target === o.id) return { ok: false, error: "Bad player." };
      r.banned.add(o.target);
      for (const send of target.streams) send({ type: "closed", reason: "The room owner removed you from this room.", kicked: true });
      removeMember(r, o.target);
      return { ok: true };
    }
    case "show": {
      const res = showAct(r.show, [...r.members.keys()], r.host, o.id, o);
      if (!res.ok) return res;
      r.show = res.show;
      if (res.changed) roomChanged(r);
      return { ok: true };
    }
    case "level": {
      const lv = o.level;
      if (lv !== null && !(Number.isInteger(lv) && lv >= 1 && lv <= 50)) return { ok: false, error: "Bad level." };
      r.team = { ...blankTeam(), level: lv, runId: t.runId, by: lv === null ? null : o.id };
      roomChanged(r);
      return { ok: true };
    }
    case "seat": {
      if (o.seat !== 0 && o.seat !== 1) return { ok: false, error: "Bad seat." };
      if (o.take) {
        const holder = t.seats[o.seat];
        if (holder && holder !== o.id) return { ok: false, error: "Someone already drives that robot." };
        t.seats[o.seat] = o.id;
      } else if (t.seats[o.seat] === o.id) t.seats[o.seat] = null;
      t.ready = [false, false];
      roomChanged(r);
      return { ok: true };
    }
    case "prog": {
      if ((o.seat !== 0 && o.seat !== 1) || t.seats[o.seat] !== o.id) return { ok: false, error: "That is not your robot." };
      if (typeof o.prog !== "string" || o.prog.length > MAX_PROGRAM) return { ok: false, error: "That program is too long." };
      t.progs[o.seat] = o.prog;
      t.ready = [false, false];
      roomChanged(r);
      return { ok: true };
    }
    case "ready": {
      const mine = ([0, 1] as const).filter((i) => t.seats[i] === o.id);
      if (!mine.length || t.level === null) return { ok: false, error: "Pick a robot first." };
      for (const i of mine) t.ready[i] = !!o.ready;
      if (t.seats[0] && t.seats[1] && t.ready[0] && t.ready[1]) {
        t.runId++;
        t.ready = [false, false];
        broadcast(r, { type: "run", runId: t.runId, level: t.level, progs: [t.progs[0], t.progs[1]] });
      }
      roomChanged(r);
      return { ok: true };
    }
  }
  if (o.op === "b") {
    const res = buildOp((r.build ??= newBuildRoom()), { id: o.id, name: m.player.name, host: r.host, members: [...r.members.keys()], now: Date.now() }, o);
    if (!res.ok) return res;
    for (const e of res.events) broadcast(r, e);
    return { ok: true };
  }
  return { ok: false, error: "Unknown request." };
}

/** An event stream opened: returns a function to call when it closes. Null if not in the room. */
export function attach(code: string, id: string, send: Send): (() => void) | null {
  const r = store.rooms.get(code);
  const m = r?.members.get(id);
  if (!r || !m) return null;
  m.streams.add(send);
  m.goneAt = null;
  send({ type: "room", room: view(r) });
  const poses: Record<string, Pose> = {};
  for (const [pid, x] of r.members) if (x.pose) poses[pid] = x.pose;
  send({ type: "poses", poses });
  if (r.chat.length) send({ type: "chatlog", msgs: r.chat });
  if (r.build) send({ type: "build", build: buildView(r.build) });
  return () => {
    m.streams.delete(send);
    if (!m.streams.size) m.goneAt = Date.now();
  };
}
