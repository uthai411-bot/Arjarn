// Cloud saves, browser side. The app keeps writing localStorage exactly as before (it is the offline
// cache); this file notices every change to a real-mode "ajarn.*" value and, 8 seconds later,
// sends the signed-in child's changed values to the cloud. On load and when the tab comes back it
// pulls what other devices saved.
//
// What belongs to a child (sent as separate values, so two devices rarely touch the same one):
//  - every app key that carries the child's id: Botopia save (looks, wardrobe, Build Lab, levels...),
//    drafts, screen-time logs, activity minutes, voice-typing language;
//  - the child's part of the shared stores: tutor transcripts, School progress, practice results;
//  - the child's profile fields that the app changes: journey progress, screen-time rules, language, career.
// Not synced: Style Studio photos (they stay on the device, as the album promises), device settings
// (sound, camera, voices), demo-mode data. The room chat log of a child's device is sent too, so the
// parent can read it on their own phone.

import { isItemKey, MAX_ITEM } from "./rules";
import { api, clearLocalAccount, fingerprint, localAccount, readMeta, SYNC_PREFIX, writeMeta } from "./client";
import type { Profile } from "@/types";

export type SyncStatus = "off" | "saving" | "saved" | "offline" | "error";

const SHARED_STORES = ["ajarn.transcripts", "ajarn.school.v1", "ajarn.prep.v1"];
// "schedule" (Family Schedule rules) and "scheduleControl" (+15 min, homework, pause) are set by a parent
// "lessonVideos" (Botopia School's "Videos in lessons" switch) and "aiSubject" and "promptLab" (the AI subject and Prompt Lab switches) are parent-only too
const PROFILE_FIELDS = ["progress", "screenTime", "language", "career", "schedule", "scheduleControl", "lessonVideos", "aiSubject", "promptLab", "openLevels", "english"] as const;
const NEVER = [/^ajarn\.botopia\.album\./, /^ajarn\.account/, /^ajarn\.sessionStart\./, /^ajarn\.schedule\.local\./];
// daily records (old screen-time logs, Family Schedule days): the last 14 days sync
const SCREEN_LOG = /^ajarn\.(?:screentime|schedule)\.[a-z0-9]+\.(\d{4}-\d{2}-\d{2})$/;
const BATCH_BYTES = 900_000;
/** On a parent's device: each child's room chat log (see "@chatlog"). */
export const CHATLOG_PREFIX = "ajarn.account.chatlog.";

let status: SyncStatus = "off";
let version = 0; // bumps whenever pulled data changed this device
const listeners = new Set<() => void>();
function setStatus(s: SyncStatus) {
  if (s === status) return;
  status = s;
  listeners.forEach((l) => l());
}
export const subscribeSync = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
export const syncStatus = () => status;
export const syncVersion = () => version;

/** Values another device changed in the last sync run (so a page can tell a schedule tick from new progress). */
let changedKeys: string[] = [];
export const lastChangedKeys = () => changedKeys;
/** Family Schedule values: they change every minute or so and never need the page to reload. */
export const isQuietKey = (k: string) => k === "@profile.schedule" || k === "@profile.scheduleControl" || /^ajarn\.schedule\./.test(k);

const real = (k: string) => k.startsWith("ajarn.") && !k.endsWith(".demo");

// ------------------------------------------------------------------ reading and writing a child's values

/** Everything on this device that belongs to this child, as cloud values. */
export function collect(childId: string): Map<string, string> {
  const ls = window.localStorage;
  const out = new Map<string, string>();
  const oldest = new Date(Date.now() - 14 * 86_400_000).toISOString().slice(0, 10);
  for (let i = 0; i < ls.length; i++) {
    const k = ls.key(i);
    if (!k || !real(k) || NEVER.some((r) => r.test(k)) || !isItemKey(k, childId)) continue;
    const day = SCREEN_LOG.exec(k)?.[1];
    if (day && day < oldest) continue; // old daily screen-time logs stay local
    const v = ls.getItem(k);
    if (v !== null && v.length <= MAX_ITEM) out.set(k, v);
  }
  for (const base of SHARED_STORES) {
    try {
      const store = JSON.parse(ls.getItem(base) ?? "null");
      if (store && typeof store === "object" && store[childId] !== undefined) out.set(`@store:${base}`, JSON.stringify(store[childId]));
    } catch {
      /* unreadable store: skip */
    }
  }
  // the room chat log this child's device saw, so the parent can read it on their own phone
  const me = localAccount();
  const log = ls.getItem("ajarn.chatlog");
  if (me?.role === "child" && me.user.id === childId && log && log.length <= MAX_ITEM) out.set("@chatlog", log);
  try {
    const p = (JSON.parse(ls.getItem("ajarn.profiles") ?? "[]") as Profile[]).find((x) => x.id === childId);
    if (p) for (const f of PROFILE_FIELDS) if (p[f] !== undefined) out.set(`@profile.${f}`, JSON.stringify(p[f]));
  } catch {
    /* ignore */
  }
  return out;
}

let applying = false;

/** Writes one cloud value into this device's storage (null = remove it). */
export function applyItem(childId: string, k: string, v: string | null) {
  if (!isItemKey(k, childId)) return;
  changedKeys.push(k);
  const ls = window.localStorage;
  applying = true;
  try {
    if (k === "@chatlog") {
      // a child's own device keeps its own log; a parent's device files it under the child
      if (localAccount()?.role === "parent") {
        if (v === null) ls.removeItem(`${CHATLOG_PREFIX}${childId}`);
        else ls.setItem(`${CHATLOG_PREFIX}${childId}`, v);
      }
    } else if (k.startsWith("@store:")) {
      const base = k.slice(7);
      if (!SHARED_STORES.includes(base)) return;
      let store: Record<string, unknown> = {};
      try {
        store = JSON.parse(ls.getItem(base) ?? "{}") ?? {};
      } catch {
        store = {};
      }
      if (v === null) delete store[childId];
      else store[childId] = JSON.parse(v);
      ls.setItem(base, JSON.stringify(store));
    } else if (k.startsWith("@profile.")) {
      const f = k.slice(9) as (typeof PROFILE_FIELDS)[number];
      if (!PROFILE_FIELDS.includes(f)) return;
      const list = JSON.parse(ls.getItem("ajarn.profiles") ?? "[]") as Profile[];
      const p = list.find((x) => x.id === childId) as unknown as Record<string, unknown> | undefined;
      if (!p) return;
      if (v === null) delete p[f];
      else p[f] = JSON.parse(v);
      ls.setItem("ajarn.profiles", JSON.stringify(list));
    } else if (real(k) && !NEVER.some((r) => r.test(k))) {
      if (v === null) ls.removeItem(k);
      else ls.setItem(k, v);
    }
  } catch {
    /* storage full or a bad value: skip it */
  } finally {
    applying = false;
  }
}

// ------------------------------------------------------------------ one child

type Outcome = "ok" | "offline" | "signed_out" | "error";

async function pull(childId: string): Promise<{ outcome: Outcome; changed: boolean }> {
  const meta = readMeta(childId);
  const r = await api<{ ver: number; items: { k: string; v: string | null; ver: number }[] }>("GET", `save/${childId}?since=${meta.since}`);
  if (!r.ok) return { outcome: r.offline ? "offline" : r.status === 401 ? "signed_out" : "error", changed: false };
  let changed = false;
  const here = collect(childId);
  for (const it of r.items) {
    const cur = here.get(it.k) ?? null;
    const known = meta.items[it.k];
    const readOnly = it.k === "@chatlog" && localAccount()?.role === "parent";
    const dirty = !readOnly && fingerprint(cur) !== (known?.h ?? "-");
    if (dirty && cur !== it.v) continue; // changed here too: the push sorts it out (newest wins, other kept as backup)
    if (cur !== it.v || readOnly) {
      applyItem(childId, it.k, it.v);
      changed = true;
    }
    meta.items[it.k] = { ver: it.ver, h: fingerprint(it.v) };
  }
  meta.since = r.ver;
  writeMeta(childId, meta);
  return { outcome: "ok", changed };
}

async function push(childId: string, keepalive = false): Promise<{ outcome: Outcome; changed: boolean }> {
  const meta = readMeta(childId);
  const here = collect(childId);
  const at = lastChange || Date.now();
  const changes: { k: string; v: string | null; base: number; at: number }[] = [];
  for (const [k, v] of here) if (fingerprint(v) !== (meta.items[k]?.h ?? "-")) changes.push({ k, v, base: meta.items[k]?.ver ?? 0, at });
  for (const [k, m] of Object.entries(meta.items)) if (m.h !== "-" && !here.has(k) && m.ver > 0 && k !== "@chatlog") changes.push({ k, v: null, base: m.ver, at });
  if (!changes.length) return { outcome: "ok", changed: false };
  let changed = false;
  // send in batches that stay under the server's body cap
  while (changes.length) {
    const batch: typeof changes = [];
    let bytes = 0;
    while (changes.length && batch.length < 200 && (batch.length === 0 || bytes + (changes[0].v?.length ?? 0) < BATCH_BYTES)) {
      const c = changes.shift()!;
      bytes += (c.v?.length ?? 0) + c.k.length + 40;
      batch.push(c);
    }
    const r = await api<{ ver: number; results: { k: string; ver: number; result: string; v?: string | null }[] }>("PUT", `save/${childId}`, { items: batch }, { keepalive: keepalive && bytes < 60_000 });
    if (!r.ok) return { outcome: r.offline ? "offline" : r.status === 401 ? "signed_out" : "error", changed };
    for (const res of r.results) {
      const sent = batch.find((b) => b.k === res.k);
      if (res.result === "kept") {
        // another device saved a newer copy: take it (ours is kept as a cloud backup)
        applyItem(childId, res.k, res.v ?? null);
        meta.items[res.k] = { ver: res.ver, h: fingerprint(res.v ?? null) };
        changed = true;
      } else if (sent) meta.items[res.k] = { ver: res.ver, h: fingerprint(sent.v) };
    }
    writeMeta(childId, meta);
  }
  return { outcome: "ok", changed };
}

/** The other children's Botopia saves, read-only, for team stars and family levels on a child's device. */
async function pullSiblings(selfId: string) {
  const r = await api<{ members: { childId: string; k: string; v: string | null; ver: number }[] }>("GET", "family/botopia");
  if (!r.ok) return;
  for (const m of r.members) {
    if (m.childId === selfId || m.v === null) continue;
    const meta = readMeta(m.childId);
    const cur = window.localStorage.getItem(m.k);
    if (meta.items[m.k] && fingerprint(cur) !== meta.items[m.k].h) continue; // their unsynced play on this device
    if (cur !== m.v) applyItem(m.childId, m.k, m.v);
    meta.items[m.k] = { ver: m.ver, h: fingerprint(m.v) };
    writeMeta(m.childId, meta);
  }
}

// ------------------------------------------------------------------ the whole device

/** Children this device keeps in sync: the signed-in child, or every child for a parent. */
export function targets(): string[] {
  const me = localAccount();
  if (!me) return [];
  return me.role === "child" ? [me.user.id] : me.children.map((c) => c.id);
}

let running: Promise<boolean> | null = null;
let again = false;
let lastChange = 0;
let onSignedOut: (() => void) | null = null;
export const whenSignedOut = (f: () => void) => {
  onSignedOut = f;
};

/** Pulls, then pushes, for every target. Resolves true if pulled data changed this device. */
export function syncNow(opts: { siblings?: boolean; keepalive?: boolean } = {}): Promise<boolean> {
  if (running) {
    again = true;
    return running;
  }
  running = (async () => {
    let changed = false;
    changedKeys = [];
    const ids = targets();
    if (!ids.length) {
      setStatus("off");
      return false;
    }
    setStatus("saving");
    let worst: Outcome = "ok";
    for (const id of ids) {
      const a = opts.keepalive ? { outcome: "ok" as Outcome, changed: false } : await pull(id);
      const b = a.outcome === "ok" ? await push(id, opts.keepalive) : a;
      changed ||= a.changed || b.changed;
      if (b.outcome !== "ok") worst = b.outcome;
      if (worst === "signed_out") break;
    }
    if (worst === "ok" && opts.siblings) {
      const me = localAccount();
      if (me?.role === "child") await pullSiblings(me.user.id);
    }
    if (worst === "signed_out") {
      clearLocalAccount();
      setStatus("off");
      onSignedOut?.();
    } else setStatus(worst === "ok" ? "saved" : worst === "offline" ? "offline" : "error");
    if (changed) {
      version++;
      listeners.forEach((l) => l());
    }
    return changed;
  })().finally(() => {
    running = null;
    if (again) {
      again = false;
      schedule(500);
    }
  });
  return running;
}

let timer: ReturnType<typeof setTimeout> | null = null;
export function schedule(ms = 8000) {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    void syncNow();
  }, ms);
}

/** Sends pending changes right away (sign-out, leaving the page). */
export async function flush(keepalive = false): Promise<void> {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  await syncNow({ keepalive });
}

let hooked = false;
/** Notices every change the app makes to a real-mode value (the app itself is unchanged). */
export function watchStorage() {
  if (hooked || typeof window === "undefined") return;
  hooked = true;
  const proto = Storage.prototype;
  const set = proto.setItem;
  const remove = proto.removeItem;
  const changed = (store: Storage, k: string) => {
    if (applying || store !== window.localStorage || !real(k) || k.startsWith(SYNC_PREFIX) || k.startsWith("ajarn.account")) return;
    lastChange = Date.now();
    schedule();
  };
  proto.setItem = function (this: Storage, k: string, v: string) {
    set.call(this, k, v);
    changed(this, k);
  };
  proto.removeItem = function (this: Storage, k: string) {
    remove.call(this, k);
    changed(this, k);
  };
}
