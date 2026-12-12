import Anthropic from "@anthropic-ai/sdk";
import { type OnUsage, costUsd } from "./usage";

interface QuizGenerationRequest {
  careerName_th: string;
  careerName_en: string;
  tierLabel: string;
  missionTitle_th: string;
  missionTitle_en: string;
  lessonSummary_th: string;
  lessonSummary_en: string;
  count: number;
}

const QUIZ_SCHEMA = {
  type: "object",
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          question_th: { type: "string" },
          question_en: { type: "string" },
          choices: {
            type: "array",
            items: {
              type: "object",
              properties: {
                th: { type: "string" },
                en: { type: "string" },
              },
              required: ["th", "en"],
              additionalProperties: false,
            },
          },
          answerIndex: { type: "integer" },
          explain_th: { type: "string" },
          explain_en: { type: "string" },
        },
        required: ["question_th", "question_en", "choices", "answerIndex", "explain_th", "explain_en"],
        additionalProperties: false,
      },
    },
  },
  required: ["items"],
  additionalProperties: false,
};

function buildQuizSystemPrompt(body: QuizGenerationRequest): string {
  return `You are AJARN, writing a multiple-choice quiz for a children's/teen's career-education app.

CONTEXT: The learner dreams of becoming a ${body.careerName_en} (${body.careerName_th} in Thai),
is in age tier "${body.tierLabel}", and just finished a lesson called
"${body.missionTitle_en}" (${body.missionTitle_th}) about: ${body.lessonSummary_en} (${body.lessonSummary_th})

TASK: Write exactly ${body.count} multiple-choice quiz questions that check understanding of
that lesson and build real, accurate knowledge toward actually becoming a ${body.careerName_en}
one day. Questions should get slightly more specific/advanced than the lesson to stretch the
learner, while staying answerable from the lesson plus common sense.

RULES (strict):
- Every question needs exactly 4 answer choices with exactly one correct answer.
- Write every field in BOTH Thai (natural, kid/teen-friendly Thai, not a stiff translation)
  and English.
- explain_th/explain_en must kindly explain why the correct answer is right, in under 30 words.
- Content must be factually accurate, age-appropriate, and safe: never give real medical
  diagnosis or treatment advice, never present first-aid content without implying an adult
  should be involved for anything real, never include graphic/violent/frightening detail,
  never ask about or reference the learner's personal information.
- Vary question difficulty slightly across the set; do not just rephrase the same fact ${body.count} times.
- Output ONLY the structured JSON — no extra commentary.`;
}

/** POST /api/quiz. Used by the Next.js route (home computer) and by worker.ts (Cloudflare). */
export async function handleQuiz(req: Request, apiKey: string | undefined, onUsage?: OnUsage): Promise<Response> {
  if (!apiKey) {
    return Response.json({ error: "missing_api_key" }, { status: 500 });
  }

  const body = (await req.json()) as QuizGenerationRequest;
  // A page can't ask for a huge quiz.
  body.count = Math.min(Math.max(Math.round(Number(body.count) || 5), 1), 10);
  const client = new Anthropic({ apiKey });

  try {
    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 2000,
      system: buildQuizSystemPrompt(body),
      messages: [
        {
          role: "user",
          content: `Write ${body.count} quiz questions now, following all the rules.`,
        },
      ],
      output_config: {
        format: { type: "json_schema", schema: QUIZ_SCHEMA },
      },
    });

    await Promise.resolve(onUsage?.(costUsd(response.usage))).catch((e) => console.error("usage record failed", e));
    const textBlock = response.content.find((block) => block.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("no_text_block");
    }
    const parsed = JSON.parse(textBlock.text) as {
      items: Array<{
        question_th: string;
        question_en: string;
        choices: Array<{ th: string; en: string }>;
        answerIndex: number;
        explain_th: string;
        explain_en: string;
      }>;
    };

    const items = parsed.items.slice(0, body.count).map((item, i) => ({
      id: `dynamic-${Date.now()}-${i}`,
      question_th: item.question_th,
      question_en: item.question_en,
      choices: item.choices.slice(0, 4),
      answerIndex: Math.min(Math.max(item.answerIndex, 0), item.choices.length - 1),
      explain_th: item.explain_th,
      explain_en: item.explain_en,
    }));

    return Response.json({ items });
  } catch (err) {
    console.error("quiz generation error", err);
    return Response.json({ error: "generation_failed" }, { status: 500 });
  }
}
