import type { Beat, Topic, Trick } from "./types";

/** The class with its "Trick time" page: just before the recap, or at the end when the class has no recap page. */
export function classBeats(topic: Topic, lang: "en" | "th"): Beat[] {
  const beats = (topic.lecture?.length ? topic.lecture : topic.teach) ?? [];
  if (!topic.tricks?.length || !beats.length) return beats;
  const page: Beat[] = [{ part: lang === "th" ? "🪄 เวลาเคล็ดลับ" : "🪄 Trick time" }, ...topic.tricks.flatMap((k) => k.class)];
  const recap = beats.findLastIndex((b) => "part" in b && /recap|สรุป|ทบทวน/i.test(b.part));
  return recap > 0 ? [...beats.slice(0, recap), ...page, ...beats.slice(recap)] : [...beats, ...page];
}

/** The tricks as plain text for the AI teacher, so its hints use the same ones the class taught. */
export function tricksText(tricks: Trick[] | undefined): string {
  if (!tricks?.length) return "";
  return `\n\nTricks taught in this topic (remind the child of these when they fit):\n${tricks.map((k) => `- ${k.name}: "${k.say}" ${k.steps.join(" ")} Use when ${k.when}`).join("\n")}`;
}
