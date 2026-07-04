import { QuizItem } from "@/types";

export interface QuizGenerationParams {
  careerName_th: string;
  careerName_en: string;
  tierLabel: string;
  missionTitle_th: string;
  missionTitle_en: string;
  lessonSummary_th: string;
  lessonSummary_en: string;
  count?: number;
}

export async function fetchDynamicQuizItems(params: QuizGenerationParams): Promise<QuizItem[]> {
  const response = await fetch("/api/quiz", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ count: 4, ...params }),
  });

  if (!response.ok) {
    throw new Error("quiz_generation_failed");
  }

  const data = (await response.json()) as { items: QuizItem[] };
  if (!data.items || data.items.length === 0) {
    throw new Error("quiz_generation_empty");
  }
  return data.items;
}
