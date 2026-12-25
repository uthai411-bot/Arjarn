// Thai read-aloud from /api/tts (the neural voice th-TH-NiwatNeural, see src/lib/tts/edge-tts.ts): the same
// voice on every device, also where the browser has no Thai voice of its own (Huawei Browser).
// Used by voice.ts for Thai; when the server can't answer (signed out / demo, service down, the browser
// blocks autoplay) it reports failure and voice.ts reads with the device's own voice instead.

import { getMode } from "../mode.ts";

export interface Clip {
  text: string;
  /** "+5%" */
  rate: string;
  /** "+3Hz" */
  pitch: string;
  /** Server voice name; left out for the Thai voice. */
  voice?: string;
}

const MAX = 500;
let downUntil = 0;
let player: HTMLAudioElement | null = null;
const urls = new Map<string, Promise<string>>();

// a local-only guest has no family session, so the server voice would only answer 401: use the device voice
export const serverVoiceUsable = () => typeof window !== "undefined" && getMode() !== "guest" && typeof Audio !== "undefined" && typeof fetch !== "undefined" && Date.now() >= downUntil;

/** Splits long text at spaces so every piece fits one request. */
export function pieces(text: string): string[] {
  const out: string[] = [];
  let rest = text.trim();
  while (rest.length > MAX) {
    const cut = rest.lastIndexOf(" ", MAX);
    const at = cut > MAX / 2 ? cut : MAX;
    out.push(rest.slice(0, at).trim());
    rest = rest.slice(at).trim();
  }
  if (rest) out.push(rest);
  return out;
}

let failStreak = 0;

/**
 * One request, tried up to 3 times: the speech service now and then answers 502 or drops a call, most often
 * when several lines are fetched at once. A single hiccup must not silence the class (on an iPhone the device
 * voice cannot start by itself, so a fallback there is silence). Only a signed-out answer (401/403) switches the
 * server voice off for a day; three clips in a row that fail even after the retries switch it off for 30 seconds.
 */
async function requestClip(c: Clip): Promise<string> {
  for (let attempt = 0; ; attempt++) {
    let auth = false;
    try {
      const r = await fetch("/api/tts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(c),
        credentials: "same-origin",
      });
      if (r.status === 401 || r.status === 403) {
        auth = true;
        downUntil = Date.now() + 24 * 3600_000;
        throw new Error(`tts ${r.status}`);
      }
      if (!r.ok) throw new Error(`tts ${r.status}`);
      const url = URL.createObjectURL(await r.blob());
      failStreak = 0;
      return url;
    } catch (e) {
      if (auth) throw e;
      if (attempt >= 2) {
        if (++failStreak >= 3) downUntil = Date.now() + 30_000;
        throw e;
      }
      await new Promise((ok) => setTimeout(ok, 500 * (attempt + 1)));
    }
  }
}

function fetchClip(c: Clip): Promise<string> {
  const key = `${c.voice ?? ""}|${c.rate}|${c.pitch}|${c.text}`;
  const had = urls.get(key);
  if (had) return had;
  const p = requestClip(c);
  p.catch(() => urls.delete(key));
  urls.set(key, p);
  if (urls.size > 80) {
    const first = urls.keys().next().value as string;
    const old = urls.get(first);
    urls.delete(first);
    old?.then((u) => URL.revokeObjectURL(u)).catch(() => undefined);
  }
  return p;
}

/** Fetches clips ahead of time (into the same cache playClips uses) so the next line starts with no gap. */
export function warmClips(clips: Clip[]) {
  if (!serverVoiceUsable()) return;
  for (const c of clips) fetchClip(c).catch(() => undefined);
}

let gen = 0;
let cancelPlay: (() => void) | null = null;

/**
 * Plays the clips in order. Resolves "done" when all played, "stopped" when stopServerVoice() or a newer
 * call took over, or { failedAt } (index of the first clip that could not play) so the caller can read the
 * rest with the device voice.
 */
export async function playClips(clips: Clip[]): Promise<"done" | "stopped" | { failedAt: number }> {
  const my = ++gen;
  player ??= new Audio();
  const a = player;
  for (let i = 0; i < clips.length; i++) {
    if (my !== gen) return "stopped";
    let url: string;
    try {
      url = await fetchClip(clips[i]);
      if (clips[i + 1]) fetchClip(clips[i + 1]).catch(() => undefined); // next one loads while this plays
    } catch {
      return my === gen ? { failedAt: i } : "stopped";
    }
    if (my !== gen) return "stopped";
    const ended = await new Promise<"ok" | "fail" | "stopped">((resolve) => {
      // Handlers are shared by every call (one audio element): a call may only remove its own. The play()
      // of a clip that was cut off a moment after it started rejects (AbortError) AFTER the next call has
      // installed its handlers; removing those left the new clip without an "ended" signal, so the class
      // waited for its slow safety timer (6–15 s) after the sound had already finished.
      const onended = () => (off(), resolve("ok"));
      const onerror = () => (off(), resolve("fail"));
      const onpause = () => {
        if (!a.ended && my !== gen) (off(), resolve("stopped"));
      };
      const off = () => {
        if (a.onended === onended) a.onended = a.onerror = a.onpause = null;
        if (cancelPlay === cancel) cancelPlay = null;
      };
      const cancel = () => (off(), resolve("stopped"));
      cancelPlay?.(); // a call that was replaced before its pause event arrived: let it finish as stopped
      cancelPlay = cancel;
      a.onended = onended;
      a.onerror = onerror;
      a.onpause = onpause;
      a.src = url;
      a.play().catch(() => {
        if (my === gen) (off(), resolve("fail"));
        else cancel();
      });
    });
    if (ended === "stopped" || my !== gen) return "stopped";
    if (ended === "fail") return { failedAt: i };
  }
  return "done";
}

// A silent empty clip: playing it once inside a tap unlocks the shared audio element on iOS Safari,
// which otherwise refuses to start sound that no tap started (lines are fetched first, so play() comes late).
const SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";
let unlocked = false;
export function unlockServerVoice() {
  if (unlocked || typeof Audio === "undefined") return;
  unlocked = true;
  player ??= new Audio();
  const a = player;
  if (!a.paused || a.src) return; // a real line is already loaded or playing
  a.src = SILENT;
  a.play().then(
    () => {
      if (a.src === SILENT) a.pause();
    },
    () => {
      unlocked = false; // not allowed here: try again on the next tap
    },
  );
}

export function stopServerVoice() {
  gen++;
  if (player && !player.paused) player.pause();
  cancelPlay?.();
}
