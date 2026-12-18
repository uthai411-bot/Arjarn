// Read-aloud for Botopia School. Thai: the neural voice th-TH-NiwatNeural from /api/tts (server-voice.ts),
// falling back to the browser's own voices; English: the browser's own voices (free, works offline).
// "streamer" reads like a friendly gaming YouTuber: the energy goes up and down line by line (hype on
// short shouts, suspense on "...", curious on questions, calmer narration). "calm" keeps it gentle.

import type { Mood } from "./types";
import { pieces, playClips, serverVoiceUsable, stopServerVoice, type Clip } from "./server-voice";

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

// Grade 1–4 science, English, maths and computing are read in English by server voices, one per speaker (parent's choice, 2026-12-17):
// the teacher and narrator are a young woman, a girl and a boy in the cast get their own voices, other
// cast members (the snail) a small one. TopicView turns this on per course with setVoiceCast().
const KIDS_VOICE_COURSES = ["g1", "g2", "g3", "g4"].flatMap((g) => ["science", "english", "math", "computing"].map((subject) => `${g}-${subject}`));
type Voice = [name: string, rate: number, pitch: number];
const V_TEACHER: Voice = ["en-US-EmmaMultilingualNeural", 0, 5];
const V_NARRATOR: Voice = ["en-US-EmmaMultilingualNeural", -6, -2];
const V_GIRL: Voice = ["en-US-AvaMultilingualNeural", 2, 14];
const V_BOY: Voice = ["en-US-AndrewNeural", 2, 12];
const V_SMALL: Voice = ["en-US-AnaNeural", -6, -2];
let castVoices: Map<string, Voice> | null = null;

/** Picks the cast voices for a course (null = none: the device voice reads English). */
export function setVoiceCast(courseId: string | null, cast: { name: string; emoji: string }[] = []) {
  if (!courseId || !KIDS_VOICE_COURSES.includes(courseId)) {
    castVoices = null;
    return;
  }
  castVoices = new Map(cast.map((c) => [c.name, /[👧👩]/u.test(c.emoji) ? V_GIRL : /[👦👨]/u.test(c.emoji) ? V_BOY : V_SMALL]));
}

// [rate %, pitch Hz] added to the speaker's own values: the story rises and falls with the mood.
const EN_MOOD: Record<Tone, [number, number]> = {
  hype: [8, 6],
  excited: [4, 4],
  curious: [-2, 3],
  suspense: [-14, -5],
  calm: [-5, -2],
  sad: [-8, -4],
  story: [-3, 0],
  normal: [0, 0],
};

/** Speech only (the words on screen stay): very short openers join the next sentence so it flows like talk. */
const flow = (t: string) => t.replace(/^(Yes|Hmm|Ooh|Whoa|Wait)[.!] /, "$1, ");

const sign = (n: number, unit: string) => `${n < 0 ? "-" : "+"}${Math.abs(n)}${unit}`;

function clipsOfEn(lines: SpeakLine[], style: VoiceStyle): { clips: Clip[]; from: SpeakLine[] } {
  const clips: Clip[] = [];
  const from: SpeakLine[] = [];
  for (const line of lines) {
    const clean = flow(speakable(line.text));
    if (!clean) continue;
    const [voice, br, bp] = line.who === "narrator" ? V_NARRATOR : (line.who && castVoices?.get(line.who)) || V_TEACHER;
    const tone: Tone = line.mood ?? guess(clean, line.who === "narrator");
    let [r, h] = EN_MOOD[tone];
    if (style === "calm") {
      r = r * 0.4 - 4;
      h *= 0.4;
    }
    const rate = Math.max(-50, Math.min(60, Math.round(((1 + (br + r) / 100) * getSpeed() - 1) * 100)));
    const pitch = Math.max(-40, Math.min(40, Math.round(bp + h)));
    for (const text of pieces(clean)) {
      clips.push({ text, voice, rate: sign(rate, "%"), pitch: sign(pitch, "Hz") });
      from.push({ text, who: line.who, mood: tone === "normal" || tone === "story" ? line.mood : tone });
    }
  }
  return { clips, from };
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

/** Thai lines as server clips (Niwat voice): the same tones as the device voice, as prosody. */
function clipsOf(lines: SpeakLine[], style: VoiceStyle): { clips: Clip[]; from: SpeakLine[] } {
  const clips: Clip[] = [];
  const from: SpeakLine[] = [];
  for (const line of lines) {
    const clean = speakable(line.text);
    if (!clean) continue;
    const parts = clean.match(/[^.!?…]+[.!?…]*|[.!?…]+/g)?.map((p) => p.trim()).filter(Boolean) ?? [clean];
    for (const part of parts) {
      const tone: Tone = line.mood ?? guess(part, line.who === "narrator");
      let [rate, pitch] = TONES[tone];
      if (style === "calm") {
        rate = 0.9 + (rate - 0.98) * 0.25;
        pitch = 1 + (pitch - 1) * 0.25;
      }
      rate *= getSpeed();
      const pct = Math.max(-50, Math.min(60, Math.round((rate - 1) * 100)));
      const hz = Math.max(-12, Math.min(12, Math.round((pitch - 1) * 50)));
      for (const text of pieces(part)) {
        clips.push({ text, rate: `${pct < 0 ? "-" : "+"}${Math.abs(pct)}%`, pitch: `${hz < 0 ? "-" : "+"}${Math.abs(hz)}Hz` });
        from.push({ text, who: line.who, mood: tone === "normal" || tone === "story" ? line.mood : tone });
      }
    }
  }
  return { clips, from };
}

/**
 * Speaks several lines in a row (each with its own tone); onEnd runs once when all are done or stopped.
 * Thai uses the server's neural voice when it can (server-voice.ts) and the device voice otherwise.
 */
export function speakLines(lines: SpeakLine[], lang: "en" | "th", onEnd?: () => void, style: VoiceStyle = getVoiceStyle()) {
  stopServerVoice();
  if ((lang !== "th" && !castVoices) || !serverVoiceUsable()) return speakLinesDevice(lines, lang, onEnd, style);
  if (ok()) window.speechSynthesis.cancel();
  const my = ++gen;
  const { clips, from } = lang === "th" ? clipsOf(lines, style) : clipsOfEn(lines, style);
  if (!clips.length) return onEnd?.();
  void playClips(clips).then((r) => {
    if (r === "done" || r === "stopped" || my !== gen) return onEnd?.();
    speakLinesDevice(from.slice(r.failedAt), lang, onEnd, style);
  });
}

/**
 * The device's own voice (speechSynthesis).
 * Speaks several lines in a row (each with its own tone); onEnd runs once when all are done or stopped.
 * Utterances go to the engine one at a time (Android Chrome drops or errors on a long queue), and after a
 * cancel the first one waits a moment (Android Chrome swallows a speak() right after cancel()).
 */
function speakLinesDevice(lines: SpeakLine[], lang: "en" | "th", onEnd: (() => void) | undefined, style: VoiceStyle) {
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

/** Thai can be read on any device with sound (server voice); English needs the browser's speech engine. */
export const canSpeakLang = (lang: "en" | "th") => ok() || ((lang === "th" || !!castVoices) && serverVoiceUsable());

/** Speaks one piece of text (tone worked out per sentence). */
export function speak(text: string, lang: "en" | "th", onEnd?: () => void, style: VoiceStyle = getVoiceStyle()) {
  speakLines([{ text }], lang, onEnd, style);
}

export function stopSpeaking() {
  gen++;
  stopServerVoice();
  if (ok()) window.speechSynthesis.cancel();
}

/** Fired when a video opens: every narrator (story, classroom, read-aloud) stops and waits for ▶. */
export const PAUSE_NARRATION = "school:pause-narration";
export function pauseNarration() {
  stopSpeaking();
  if (typeof window !== "undefined") window.dispatchEvent(new Event(PAUSE_NARRATION));
}
