// English voice narration for the prototype, using the browser's built-in speech
// engine. Production will swap this for pre-generated audio files (made once per
// lesson by the content factory) so every device sounds the same.

export function speakEnglish(text: string, muted: boolean): void {
  if (muted || typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = 0.92;
  utterance.pitch = 1.15;
  const voices = synth.getVoices();
  const preferred =
    voices.find((v) => v.lang === "en-US" && /samantha|google us english|aria|jenny|zira/i.test(v.name)) ??
    voices.find((v) => v.lang.startsWith("en"));
  if (preferred) utterance.voice = preferred;
  synth.speak(utterance);
}

export function stopSpeaking(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
