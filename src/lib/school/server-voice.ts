// Thai read-aloud from /api/tts (the neural voice th-TH-NiwatNeural, see src/lib/tts/edge-tts.ts): the same
// voice on every device, also where the browser has no Thai voice of its own (Huawei Browser).
// Used by voice.ts for Thai; when the server can't answer (signed out / demo, service down, the browser
// blocks autoplay) it reports failure and voice.ts reads with the device's own voice instead.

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

export const serverVoiceUsable = () => typeof window !== "undefined" && typeof Audio !== "undefined" && typeof fetch !== "undefined" && Date.now() >= downUntil;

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

function fetchClip(c: Clip): Promise<string> {
  const key = `${c.voice ?? ""}|${c.rate}|${c.pitch}|${c.text}`;
  const had = urls.get(key);
  if (had) return had;
  const p = fetch("/api/tts", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(c),
    credentials: "same-origin",
  }).then(async (r) => {
    if (!r.ok) {
      // signed out / demo: don't ask again this visit; service trouble: try again in a minute
      downUntil = Date.now() + (r.status === 401 || r.status === 403 ? 24 * 3600_000 : 60_000);
      throw new Error(`tts ${r.status}`);
    }
    return URL.createObjectURL(await r.blob());
  });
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
      const off = () => {
        a.onended = a.onerror = a.onpause = null;
      };
      a.onended = () => (off(), resolve("ok"));
      a.onerror = () => (off(), resolve("fail"));
      a.onpause = () => {
        if (!a.ended && my !== gen) (off(), resolve("stopped"));
      };
      a.src = url;
      a.play().catch(() => (off(), resolve(my === gen ? "fail" : "stopped")));
    });
    if (ended === "stopped" || my !== gen) return "stopped";
    if (ended === "fail") return { failedAt: i };
  }
  return "done";
}

export function stopServerVoice() {
  gen++;
  if (player && !player.paused) player.pause();
}
