// Read-aloud for Botopia School, using the browser's own voices (free, works offline).
// "streamer" reads like a friendly gaming YouTuber: the energy goes up and down line by line (hype on
// short shouts, suspense on "...", curious on questions, calmer narration). "calm" keeps it gentle.

import type { Mood } from "./types";

export type VoiceStyle = "streamer" | "calm";
type Tone = Mood | "normal" | "story";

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

const SPEED_KEY = "ajarn.school.voiceSpeed";
/** Phones (Android Chrome, iPhone Safari) speak noticeably faster than laptops at the same rate. */
const android = () => typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent);
const mobile = () => typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
export const SPEEDS = [0.7, 0.8, 0.9, 1, 1.1, 1.2];

/** The child's speed setting (1 = normal for this device). */
export function getSpeed(): number {
  try {
    const v = Number(window.localStorage.getItem(SPEED_KEY));
    return SPEEDS.includes(v) ? v : 1;
  } catch {
    return 1;
  }
}

export function setSpeed(v: number) {
  try {
    window.localStorage.setItem(SPEED_KEY, String(v));
  } catch {
    /* not saved */
  }
}

const cache: Record<string, SpeechSynthesisVoice | null> = {};

/** Most human-sounding voice on this device: natural/neural voices first (Edge "Online (Natural)", Google). */
function pick(lang: "en" | "th"): SpeechSynthesisVoice | null {
  if (lang in cache) return cache[lang];
  const all = window.speechSynthesis.getVoices();
  if (!all.length) return null;
  const want = lang === "th" ? ["th"] : ["en-US", "en-GB", "en"];
  const score = (v: SpeechSynthesisVoice) => {
    // Android lists voices as "en_US"; normalise before matching
    const i = want.findIndex((w) => v.lang.replace("_", "-").toLowerCase().startsWith(w.toLowerCase()));
    if (i < 0) return -1;
    let s = (want.length - i) * 10;
    if (/natural|neural|online/i.test(v.name)) s += 100;
    if (/google/i.test(v.name)) s += 60;
    if (/ana|jenny|aria|emma|guy|premwadee|niwat/i.test(v.name)) s += 15;
    return s;
  };
  const best = all.map((v) => [score(v), v] as const).filter(([s]) => s >= 0).sort((a, b) => b[0] - a[0])[0]?.[1] ?? null;
  cache[lang] = best;
  return best;
}

if (ok())
  window.speechSynthesis.addEventListener?.("voiceschanged", () => {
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

// [rate, pitch, volume] per tone. Small pitch moves keep it human; rate and volume carry the energy.
const TONES: Record<Tone, [number, number, number]> = {
  hype: [1.1, 1.16, 1],
  excited: [1.03, 1.1, 1],
  curious: [0.95, 1.08, 0.95],
  suspense: [0.82, 0.93, 0.8],
  calm: [0.9, 1, 0.9],
  sad: [0.86, 0.92, 0.85],
  story: [0.93, 0.99, 0.95],
  normal: [0.98, 1.03, 1],
};

/** Tone of one sentence when the writer didn't set one. */
function guess(p: string, narrator: boolean): Tone {
  const words = p.split(/\s+/).length;
  if (/\.\.\.|…/.test(p)) return "suspense";
  if (p.endsWith("!")) return words <= 5 || /[A-Z]{3,}/.test(p) ? "hype" : "excited";
  if (p.endsWith("?")) return "curious";
  return narrator ? "story" : "normal";
}

export interface SpeakLine {
  text: string;
  who?: string;
  mood?: Mood;
}

function utterances(line: SpeakLine, lang: "en" | "th", style: VoiceStyle): SpeechSynthesisUtterance[] {
  const clean = speakable(line.text);
  if (!clean) return [];
  const voice = pick(lang);
  const parts = clean.match(/[^.!?…]+[.!?…]*|[.!?…]+/g)?.map((p) => p.trim()).filter(Boolean) ?? [clean];
  return parts.map((p) => {
    const tone: Tone = line.mood ?? guess(p, line.who === "narrator");
    let [rate, pitch, volume] = TONES[tone];
    if (style === "calm") {
      // Same shape, a quarter of the swing, and slower.
      rate = 0.86 + (rate - 0.98) * 0.25;
      pitch = 1 + (pitch - 1) * 0.25;
      volume = 0.9 + (volume - 1) * 0.25;
    }
    if (lang === "th") rate *= 0.97;
    if (mobile()) {
      // Match the laptop: slower base rate, and phone voices react more to pitch, so halve the swing.
      rate *= 0.82;
      pitch = 1 + (pitch - 1) * 0.5;
    }
    rate *= getSpeed();
    const u = new SpeechSynthesisUtterance(p);
    u.lang = voice?.lang.replace("_", "-") ?? (lang === "th" ? "th-TH" : "en-US");
    // On Android, forcing a voice object often gives silence (network voices, missing data): let the
    // phone's speech engine pick its own voice for the language there.
    if (voice && !android()) u.voice = voice;
    u.rate = rate;
    u.pitch = pitch;
    u.volume = volume;
    return u;
  });
}

let gen = 0;

/**
 * Speaks several lines in a row (each with its own tone); onEnd runs once when all are done or stopped.
 * Utterances go to the engine one at a time (Android Chrome drops or errors on a long queue), and after a
 * cancel the first one waits a moment (Android Chrome swallows a speak() right after cancel()).
 */
export function speakLines(lines: SpeakLine[], lang: "en" | "th", onEnd?: () => void, style: VoiceStyle = getVoiceStyle()) {
  if (!ok()) return onEnd?.();
  const s = window.speechSynthesis;
  const busy = s.speaking || s.pending;
  s.cancel();
  const my = ++gen;
  const all = lines.flatMap((l) => utterances(l, lang, style));
  if (!all.length) return onEnd?.();
  let done = false;
  const finish = () => {
    if (!done) {
      done = true;
      onEnd?.();
    }
  };
  let k = 0;
  const next = () => {
    if (my !== gen) return finish(); // stopped or replaced
    if (k >= all.length) return finish();
    const u = all[k++];
    u.onend = next;
    u.onerror = (e) => (e.error === "interrupted" || e.error === "canceled" ? finish() : next());
    s.speak(u);
    if (s.paused) s.resume(); // some Android builds start paused
  };
  if (busy || android()) setTimeout(next, 120);
  else next();
}

/** Speaks one piece of text (tone worked out per sentence). */
export function speak(text: string, lang: "en" | "th", onEnd?: () => void, style: VoiceStyle = getVoiceStyle()) {
  speakLines([{ text }], lang, onEnd, style);
}

export function stopSpeaking() {
  gen++;
  if (ok()) window.speechSynthesis.cancel();
}

/** Fired when a video opens: every narrator (story, classroom, read-aloud) stops and waits for ▶. */
export const PAUSE_NARRATION = "school:pause-narration";
export function pauseNarration() {
  stopSpeaking();
  if (typeof window !== "undefined") window.dispatchEvent(new Event(PAUSE_NARRATION));
}
