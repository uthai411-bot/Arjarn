// English voice narration for the game. The same neural "teacher" voice as the lessons (Emma, BANK_E in
// src/lib/school/voice.ts) comes from /api/tts for signed-in members; when the server can't answer (signed out,
// demo mode, service down, the browser blocks autoplay) the browser's built-in speech engine reads instead.
// The voice follows the story like the lessons do: every sentence gets a mood (hype, excited, curious,
// suspense, calm ...) that moves rate and pitch a little around the base (tables in school/mood.ts).

import { pieces, playClips, serverVoiceUsable, stopServerVoice, type Clip } from "../school/server-voice.ts";
import { EN_MOOD, TONES, guess, type Tone } from "../school/mood.ts";

export type { Tone };

/** Same voice, rate (%) and pitch (Hz) as the lessons' teacher in BANK_E. */
export const GAME_EN_VOICE = "en-US-EmmaMultilingualNeural";
export const GAME_EN_RATE = "+0%";
export const GAME_EN_PITCH = "+5Hz";

/** A child's ears: the mood never moves the voice further than this from its base. */
export const MOOD_RATE_RANGE = [-15, 10] as const;
export const MOOD_PITCH_RANGE = [-6, 10] as const;
const clamp = (n: number, [lo, hi]: readonly [number, number]) => Math.max(lo, Math.min(hi, n));

/** [rate %, pitch Hz] to add to the base voice for a tone (English: the lessons' table; Thai: the lessons' Thai tones). */
export function moodDelta(tone: Tone, lang: "en" | "th"): [number, number] {
  let r: number;
  let h: number;
  if (lang === "th") {
    // the lessons' Thai server clips use TONES as (rate - 1) * 100 % and (pitch - 1) * 50 Hz; here relative to "normal"
    r = (TONES[tone][0] - TONES.normal[0]) * 100;
    h = (TONES[tone][1] - TONES.normal[1]) * 50;
  } else [r, h] = EN_MOOD[tone];
  return [clamp(Math.round(r), MOOD_RATE_RANGE), clamp(Math.round(h), MOOD_PITCH_RANGE)];
}

const SUSPENSE = {
  en: /\b(dark|shadows?|storm|danger|careful|uh-?oh|creak(?:s|ing)?|strange noise|something is wrong|glitch)\b/i,
  th: /ระวัง|มืด|อันตราย|เงา|พายุ|เสียงแปลก|เสียงประหลาด|มีบางอย่างผิด/,
};
const CALM = {
  en: /\b(hints?|try again|almost|bugs?|mistake|let's look|take your time|it's okay|no worries)\b/i,
  th: /ลองใหม่|ใกล้แล้ว|ไม่เป็นไร|บั๊ก|คำใบ้|ค่อยๆ|มาดูด้วยกัน/,
};
const HYPE = {
  en: /\b(yay|ta-da|hooray|wow|you did it|well done|great job|level up|power up|rank up|new badge|perfect)\b/i,
  th: /เย้|ตะ-ดา|เก่งมาก|ว้าว|เลื่อนระดับ|ได้เหรียญ|สมบูรณ์แบบ|ทำได้แล้ว/,
};

/** The mood of one sentence: words first (scary beat, kind hint, cheer), then ... ! ? as in the lessons. */
export function gameTone(sentence: string, lang: "en" | "th"): Tone {
  const t = sentence.trim();
  if (SUSPENSE[lang].test(t) || /\.\.\.|…/.test(t)) return "suspense";
  if (CALM[lang].test(t)) return "calm";
  if (HYPE[lang].test(t)) return "hype";
  const g = guess(t, false);
  // Thai has few spaces: judge a shout by its length
  if (lang === "th" && t.endsWith("!")) return t.length <= 24 ? "hype" : "excited";
  return g;
}

export interface MoodPart {
  text: string;
  tone: Tone;
}

/** Splits at sentence ends (not inside 3.5), gives every sentence a mood (or the caller's), joins neighbours with the same mood. */
export function moodParts(text: string, lang: "en" | "th", forced?: Tone): MoodPart[] {
  const out: MoodPart[] = [];
  for (const sentence of text.split(/(?<=[.!?…])\s+/).map((x) => x.trim()).filter(Boolean)) {
    const tone = forced ?? gameTone(sentence, lang);
    const last = out[out.length - 1];
    if (last && last.tone === tone) last.text += ` ${sentence}`;
    else out.push({ text: sentence, tone });
  }
  return out.flatMap((p) => pieces(p.text).map((t) => ({ text: t, tone: p.tone })));
}

const sign = (n: number, unit: string) => `${n < 0 ? "-" : "+"}${Math.abs(n)}${unit}`;

/** Server clips for the parts: base rate (%) and pitch (Hz) plus each part's mood. English names the Emma voice; Thai leaves it out (Niwat). */
export function partClips(parts: MoodPart[], lang: "en" | "th", base: { rate: number; pitch: number } = { rate: 0, pitch: 5 }): Clip[] {
  return parts.map(({ text, tone }) => {
    const [r, h] = moodDelta(tone, lang);
    const rate = clamp(Math.round(base.rate + r), [-50, 50]);
    const pitch = clamp(Math.round(base.pitch + h), [-40, 40]);
    const clip: Clip = { text, rate: sign(rate, "%"), pitch: sign(pitch, "Hz") };
    if (lang === "en") clip.voice = GAME_EN_VOICE;
    return clip;
  });
}

/** Device-voice rate and pitch (SpeechSynthesis units) for a tone, moved by the same deltas. */
export function deviceMood(tone: Tone, lang: "en" | "th", rate: number, pitch: number): [number, number] {
  const [r, h] = moodDelta(tone, lang);
  return [Math.max(0.5, rate * (1 + r / 100)), Math.max(0.5, Math.min(2, pitch + h / 50))];
}

const hasDevice = () => typeof window !== "undefined" && "speechSynthesis" in window;

function speakDeviceEnglish(parts: MoodPart[]): void {
  if (!hasDevice() || !parts.length) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const voices = synth.getVoices();
  const preferred =
    voices.find((v) => v.lang === "en-US" && /samantha|google us english|aria|jenny|zira/i.test(v.name)) ??
    voices.find((v) => v.lang.startsWith("en"));
  for (const p of parts) {
    const utterance = new SpeechSynthesisUtterance(p.text);
    utterance.lang = "en-US";
    [utterance.rate, utterance.pitch] = deviceMood(p.tone, "en", 0.92, 1.15);
    if (preferred) utterance.voice = preferred;
    synth.speak(utterance);
  }
}

/** Reads English with the server voice; on any failure the rest is read by the device voice. */
export function speakEnglishNeural(text: string, tone?: Tone): void {
  const parts = moodParts(text, "en", tone);
  if (!parts.length) return;
  stopServerVoice();
  if (hasDevice()) window.speechSynthesis.cancel();
  void playClips(partClips(parts, "en")).then((r) => {
    if (typeof r === "object") speakDeviceEnglish(parts.slice(r.failedAt));
  });
}

/** tone: the caller's mood for the whole text when it knows it; otherwise each sentence's mood is read from its words. */
export function speakEnglish(text: string, muted: boolean, tone?: Tone): void {
  if (muted || typeof window === "undefined") return;
  if (serverVoiceUsable()) return speakEnglishNeural(text, tone);
  speakDeviceEnglish(moodParts(text, "en", tone));
}

export function stopSpeaking(): void {
  if (typeof window === "undefined") return;
  stopServerVoice();
  if (hasDevice()) window.speechSynthesis.cancel();
}
