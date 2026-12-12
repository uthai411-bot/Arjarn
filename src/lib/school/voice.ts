// Read-aloud for AJARN School, using the browser's own voices (free, works offline).
// "streamer" is upbeat like a friendly gaming YouTuber: a natural voice at a relaxed pace, with a small
// lift on "!" and "?". "calm" is slower and even, for bedtime-style reading.

export type VoiceStyle = "streamer" | "calm";

const STYLE_KEY = "ajarn.school.voice";
const ok = () => typeof window !== "undefined" && "speechSynthesis" in window;

export function getVoiceStyle(): VoiceStyle {
  try {
    return window.localStorage.getItem(STYLE_KEY) === "calm" ? "calm" : "streamer";
  } catch {
    return "streamer";
  }
}

export function setVoiceStyle(s: VoiceStyle) {
  try {
    window.localStorage.setItem(STYLE_KEY, s);
  } catch {
    /* not saved */
  }
}

const cache: Record<string, SpeechSynthesisVoice | null> = {};

/** Most lively voice on this device: natural/neural voices first (Edge "Online (Natural)", Google). */
function pick(lang: "en" | "th"): SpeechSynthesisVoice | null {
  if (lang in cache) return cache[lang];
  const all = window.speechSynthesis.getVoices();
  if (!all.length) return null;
  const want = lang === "th" ? ["th"] : ["en-US", "en-GB", "en"];
  const score = (v: SpeechSynthesisVoice) => {
    let s = 0;
    const i = want.findIndex((w) => v.lang.toLowerCase().startsWith(w.toLowerCase()));
    if (i < 0) return -1;
    s += (want.length - i) * 10;
    if (/natural|neural|online/i.test(v.name)) s += 100;
    if (/google/i.test(v.name)) s += 60;
    // Younger, brighter voices suit the streamer feel.
    if (/ana|jenny|aria|emma|guy|premwadee|niwat|kanya/i.test(v.name)) s += 15;
    return s;
  };
  const best = all.map((v) => [score(v), v] as const).filter(([s]) => s >= 0).sort((a, b) => b[0] - a[0])[0]?.[1] ?? null;
  cache[lang] = best;
  return best;
}

if (ok()) window.speechSynthesis.addEventListener?.("voiceschanged", () => {
  delete cache.en;
  delete cache.th;
});

/** Plain words for speaking: fractions as "3 over 4", no markdown, emoji dropped. */
export function speakable(s: string): string {
  return s
    .replace(/\[\[(-?\d+ )?([\w.-]+)\/([\w.]+)\]\]/g, (_, w, n, d) => `${w ?? ""}${n} over ${d}`)
    .replace(/\*\*|__/g, "")
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Speaks text; calls onEnd when finished or stopped. Stops anything already speaking. */
export function speak(text: string, lang: "en" | "th", onEnd?: () => void, style: VoiceStyle = getVoiceStyle()) {
  if (!ok()) return;
  const s = window.speechSynthesis;
  s.cancel();
  const clean = speakable(text);
  if (!clean) return onEnd?.();
  const hype = style === "streamer";
  // Thai has no full stops; split on spaces after ! ? or on line breaks / runs of spaces.
  const parts = clean.match(/[^.!?]+[.!?]*|[.!?]+/g)?.map((p) => p.trim()).filter(Boolean) ?? [clean];
  const voice = pick(lang);
  parts.forEach((p, i) => {
    const u = new SpeechSynthesisUtterance(p);
    u.lang = voice?.lang ?? (lang === "th" ? "th-TH" : "en-US");
    if (voice) u.voice = voice;
    // Small changes only: a big pitch shift is what makes speech sound robotic or chipmunk-like.
    const lift = p.endsWith("!") ? 0.06 : p.endsWith("?") ? 0.04 : 0;
    u.pitch = hype ? 1.04 + lift : 1;
    u.rate = hype ? (lang === "th" ? 0.95 : 0.98) : 0.85;
    u.volume = 1;
    if (i === parts.length - 1) {
      u.onend = () => onEnd?.();
      u.onerror = () => onEnd?.();
    }
    s.speak(u);
  });
}

export function stopSpeaking() {
  if (ok()) window.speechSynthesis.cancel();
}
