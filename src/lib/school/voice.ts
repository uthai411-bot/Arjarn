// Read-aloud for Botopia School. Thai: the neural voice th-TH-NiwatNeural from /api/tts (server-voice.ts),
// falling back to the browser's own voices; English: the browser's own voices (free, works offline).
// "streamer" reads like a friendly gaming YouTuber: the energy goes up and down line by line (hype on
// short shouts, suspense on "...", curious on questions, calmer narration). "calm" keeps it gentle.

import type { Mood } from "./types";
import { EN_MOOD, TONES, guess, type Tone } from "./mood";
import { pieces, playClips, serverVoiceUsable, stopServerVoice, type Clip, unlockServerVoice, warmClips } from "./server-voice";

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

const SPEED_KEY = "ajarn.school.voiceSpeed";
let speedOverride = 0;
/** Phones (Android Chrome, iPhone Safari) speak noticeably faster than laptops at the same rate. */
const android = () => typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent);
const mobile = () => typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
export const SPEEDS = [0.7, 0.8, 0.9, 1, 1.1, 1.2];

/** The child's speed setting (1 = normal for this device). */
export function getSpeed(): number {
  if (speedOverride) return speedOverride;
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
    // English ladder: inline Thai help {{th: ...}} is for the eyes only (the English voice must not read Thai)
    .replace(/\{\{th:[^}]*\}\}/g, "")
    // small drawings {{pic: towel}} are silent, like emoji
    .replace(/\{\{pic:[^}]*\}\}/g, "")
    .replace(/\[\[(-?\d+ )?([\w.-]+)\/([\w.]+)\]\]/g, (_, w, n, d) => {
      const nice: Record<string, string> = { "1/2": "one half", "1/3": "one third", "2/3": "two thirds", "1/4": "one quarter", "3/4": "three quarters" };
      const f = nice[`${n}/${d}`] ?? `${n} over ${d}`;
      return w ? `${w}and ${f}` : f;
    })
    // clock times (09:40, 17:00, 3:30): spoken as "9 40", "17 hundred hours", "3 30" so a voice never reads a colon or a ratio
    .replace(/(?<![\d:.])(\d{1,2}):([0-5]\d)(?![\d:])/g, (m, h: string, mi: string) => {
      const hh = Number(h);
      if (hh > 24) return m;
      if (mi === "00") return h.length === 2 && (h[0] === "0" || hh > 12) ? `${hh} hundred hours` : `${hh} o'clock`;
      return `${hh} ${mi[0] === "0" ? `oh ${mi[1]}` : mi}`;
    })
    // blanks in fill-in questions, and unit symbols right after a number
    .replace(/_{3,}/g, " blank ")
    .replace(/(\d)\s?km\/h\b/g, "$1 kilometres per hour")
    .replace(/(\d)\s?m\/s\b/g, "$1 metres per second")
    .replace(/(\d)\s?°C\b/g, "$1 degrees Celsius")
    .replace(/(\d)\s?mL\b/g, "$1 millilitres")
    .replace(/(\d)\s?mm\b/g, "$1 millimetres")
    .replace(/(\d)\s?(N|J)(?![\w])/g, (_, d, u) => `${d} ${u === "N" ? "newtons" : "joules"}`)
    .replace(/\*\*|__/g, "")
    // maths and code signs that neural voices skip or mangle: say them as words (English lines only use these)
    .replace(/\|([^|\s][^|]{0,10}[^|\s]|[^|\s])\|/g, "the absolute value of $1")
    .replace(/\s*≤\s*/g, " is less than or equal to ")
    .replace(/\s*≥\s*/g, " is greater than or equal to ")
    .replace(/\s*≠\s*/g, " is not equal to ")
    .replace(/(\S)\s+>\s+(\S)/g, "$1 is greater than $2")
    .replace(/(\S)\s+<\s+(\S)/g, "$1 is less than $2")
    .replace(/(\d)\s*[<>]\s*(\d)/g, (m, a, b) => `${a} ${m.includes(">") ? "is greater than" : "is less than"} ${b}`)
    .replace(/(\d|\w)\s*×\s*(\d|\w)/g, "$1 times $2")
    .replace(/(\d|\w)\s*÷\s*(\d|\w)/g, "$1 divided by $2")
    .replace(/(^|[\s(])[−-](\d)/g, "$1negative $2")
    .replace(/(\d|\w)\s*[−]\s*(\d|\w)/g, "$1 minus $2")
    .replace(/\s=\s/g, " equals ")
    .replace(/\|/g, " bar ")
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

export interface SpeakLine {
  text: string;
  who?: string;
  mood?: Mood;
}

// Science, English, maths and computing of Grades 1–9 are read in English by server voices, one per speaker
// (parent's choices, 2026-12-17 and 2026-12-18): the teacher and narrator are a young woman, a girl and a boy in
// the cast get their own voices, other cast members (the snail) a small one. The voices get lower and calmer with
// the grade: G1–4 "E" (children), G5–6 "T1" (about age 11–12), G7–9 "T2" (about age 13–15).
// TopicView turns this on per course with setVoiceCast().
type Voice = [name: string, rate: number, pitch: number];
interface Bank {
  teacher: Voice;
  narrator: Voice;
  girl: Voice;
  boy: Voice;
  small: Voice;
  /** how much of the mood's rate/pitch swing is used (1 = full storyteller) */
  mood: number;
}
const EMMA = "en-US-EmmaMultilingualNeural";
const AVA = "en-US-AvaMultilingualNeural";
const ANDREW = "en-US-AndrewNeural";
const ANA = "en-US-AnaNeural";
export const BANK_E: Bank = { teacher: [EMMA, 0, 5], narrator: [EMMA, -6, -2], girl: [AVA, 2, 14], boy: [ANDREW, 2, 12], small: [ANA, -6, -2], mood: 1 };
export const BANK_T1: Bank = { teacher: [EMMA, -2, 2], narrator: [EMMA, -7, -4], girl: [AVA, 0, 7], boy: [ANDREW, 0, 5], small: [ANA, -6, -2], mood: 0.75 };
export const BANK_T2: Bank = { teacher: [EMMA, -4, -1], narrator: [EMMA, -8, -6], girl: [AVA, -2, 3], boy: [ANDREW, -2, 1], small: [ANA, -7, -3], mood: 0.55 };

/** The voice bank of a course ("g6-math" => T1), or null when its voices are not set up. */
export function bankOfCourse(courseId: string | null): Bank | null {
  // the English ladder (Sky Bus English): US voices everywhere; Pre-A1 uses the children's bank, later stages the calmer ones
  if (courseId === "en-pre") return BANK_E;
  if (courseId && /^en-(a1|a2|b1|b2)$/.test(courseId)) return BANK_T1;
  const m = courseId ? /^g(\d+)-(science|english|math|computing|ai)$/.exec(courseId) : null;
  if (!m) return null;
  const g = Number(m[1]);
  return g >= 1 && g <= 4 ? BANK_E : g <= 6 ? BANK_T1 : g <= 9 ? BANK_T2 : null;
}

let bank: Bank = BANK_E;
let castVoices: Map<string, Voice> | null = null;

/** Picks the cast voices for a course (null = none: the device voice reads English). */
export function setVoiceCast(courseId: string | null, cast: { name: string; emoji: string }[] = []) {
  const b = bankOfCourse(courseId);
  if (!b) {
    castVoices = null;
    return;
  }
  bank = b;
  castVoices = new Map(cast.map((c) => [c.name, /[👧👩]/u.test(c.emoji) ? b.girl : /[👦👨]/u.test(c.emoji) ? b.boy : b.small]));
}

/** Speech only (the words on screen stay): very short openers join the next sentence so it flows like talk. */
const flow = (t: string) => t.replace(/^(Yes|Hmm|Ooh|Whoa|Wait)[.!] /, "$1, ");

const sign = (n: number, unit: string) => `${n < 0 ? "-" : "+"}${Math.abs(n)}${unit}`;

function clipsOfEn(lines: SpeakLine[], style: VoiceStyle): { clips: Clip[]; from: SpeakLine[] } {
  const clips: Clip[] = [];
  const from: SpeakLine[] = [];
  for (const line of lines) {
    const clean = flow(speakable(line.text));
    if (!clean) continue;
    const [voice, br, bp] = line.who === "narrator" ? bank.narrator : (line.who && castVoices?.get(line.who)) || bank.teacher;
    const tone: Tone = line.mood ?? guess(clean, line.who === "narrator");
    let [r, h] = EN_MOOD[tone];
    r *= bank.mood;
    h *= bank.mood;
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

/** Gets the audio for lines that will be spoken soon, so each line starts the moment the one before it ends. */
export function prefetchLines(lines: SpeakLine[], lang: "en" | "th", style: VoiceStyle = getVoiceStyle()) {
  if ((lang !== "th" && !castVoices) || !serverVoiceUsable() || !lines.length) return;
  warmClips((lang === "th" ? clipsOf(lines, style) : clipsOfEn(lines, style)).clips);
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

/** Speaks a listening item: the words only, in English, optionally slowly (the 🐢 button, 0.7 speed). */
export function speakListen(text: string, slow: boolean, onEnd?: () => void) {
  speedOverride = slow ? 0.7 : 0;
  try {
    speakLines([{ text, mood: "calm" }], "en", onEnd, "calm");
  } finally {
    speedOverride = 0;
  }
}

/** Speaks one piece of text (tone worked out per sentence). */
export function speak(text: string, lang: "en" | "th", onEnd?: () => void, style: VoiceStyle = getVoiceStyle()) {
  speakLines([{ text }], lang, onEnd, style);
}

let primedDevice = false;
/**
 * iPhones only let sound start from a tap. A class or story plays line after line by itself, so on the first tap
 * of the page we unlock both the audio element (server voice) and the device voice (silent utterance); after that
 * a line that has to fall back to the device voice is still heard.
 */
export function primeVoice() {
  if (typeof window === "undefined") return;
  unlockServerVoice();
  if (primedDevice || !ok()) return;
  const s = window.speechSynthesis;
  if (s.speaking || s.pending) return;
  primedDevice = true;
  try {
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    s.speak(u);
  } catch {
    primedDevice = false;
  }
}
if (typeof window !== "undefined") {
  for (const ev of ["touchend", "click", "keydown"]) window.addEventListener(ev, primeVoice, { capture: true, passive: true });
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
