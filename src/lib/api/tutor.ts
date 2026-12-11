import Anthropic from "@anthropic-ai/sdk";
import { getCareer } from "@/lib/careers";
import { buildTutorSystemPrompt, TutorContext, TutorProfileInfo } from "@/lib/tutor-prompt";
import { CareerId } from "@/types";

interface TutorRequestBody {
  profile: TutorProfileInfo & { career: CareerId };
  context: TutorContext;
  messages: Array<{ role: "user" | "assistant"; content: string }>;
}

/** POST /api/tutor. Used by the Next.js route (home computer) and by worker.ts (Cloudflare). */
export async function handleTutor(req: Request, apiKey: string | undefined): Promise<Response> {
  if (!apiKey) {
    return Response.json(
      { error: "missing_api_key" },
      { status: 500 }
    );
  }

  const body = (await req.json()) as TutorRequestBody;
  const career = getCareer(body.profile.career);
  if (!career) {
    return Response.json({ error: "unknown_career" }, { status: 400 });
  }

  const systemPrompt = buildTutorSystemPrompt(body.profile, career, body.context);

  const client = new Anthropic({ apiKey });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const anthropicStream = client.messages.stream({
          model: "claude-sonnet-4-6",
          max_tokens: 500,
          system: systemPrompt,
          messages: body.messages,
        });
        anthropicStream.on("text", (text) => {
          controller.enqueue(encoder.encode(text));
        });
        await anthropicStream.finalMessage();
        controller.close();
      } catch (err) {
        console.error("tutor stream error", err);
        controller.error(err);
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
