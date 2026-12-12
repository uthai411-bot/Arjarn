import Anthropic from "@anthropic-ai/sdk";
import { getCareer } from "@/lib/careers";
import { buildTutorSystemPrompt, TutorContext, TutorProfileInfo } from "@/lib/tutor-prompt";
import { CareerId } from "@/types";
import { type OnUsage, costUsd } from "./usage";
import { buildRetellPrompt, buildSchoolPrompt, cleanContext } from "@/lib/school/tutor-prompt";

interface TutorRequestBody {
  /** Botopia School subject teacher instead of the career tutor. */
  school?: unknown;
  profile: TutorProfileInfo & { career: CareerId };
  context: TutorContext;
  messages: Array<{ role: "user" | "assistant"; content: string }>;
}

function emptyReply(language: unknown): string {
  return language === "th"
    ? "เรื่องนี้ครูตอบไม่ได้นะ ลองถามคุณพ่อคุณแม่ดูนะ 😊 กลับมาเรียนต่อกันไหม มีอะไรในบทนี้อยากรู้อีกบ้าง?"
    : "That's not something I can help with. It's a good one to ask a grown-up about. 😊 Shall we get back to learning? What would you like to know about this lesson?";
}

/** POST /api/tutor. Used by the Next.js route (home computer) and by worker.ts (Cloudflare). */
export async function handleTutor(req: Request, apiKey: string | undefined, onUsage?: OnUsage): Promise<Response> {
  if (!apiKey) {
    return Response.json(
      { error: "missing_api_key" },
      { status: 500 }
    );
  }

  const body = (await req.json()) as TutorRequestBody;
  // Only user/assistant turns with text, newest 30, each capped, so a page can't send a huge history.
  const messages = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content)
    .slice(-30)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
  if (!messages.length || messages[0].role !== "user") {
    return Response.json({ error: "bad_messages" }, { status: 400 });
  }

  let systemPrompt: string;
  let maxTokens = 500;
  let turns = messages;
  if (body.school !== undefined) {
    const ctx = cleanContext(body.school);
    if (!ctx) return Response.json({ error: "unknown_course" }, { status: 400 });
    if (ctx.retell) {
      // One short creative reply; no chat history needed.
      systemPrompt = buildRetellPrompt(ctx);
      maxTokens = 450;
      turns = [{ role: "user", content: "Tell the story now." }];
    } else {
      systemPrompt = buildSchoolPrompt(ctx);
      maxTokens = 900;
    }
  } else {
    const career = getCareer(body.profile?.career);
    if (!career) {
      return Response.json({ error: "unknown_career" }, { status: 400 });
    }
    systemPrompt = buildTutorSystemPrompt(body.profile, career, body.context);
  }

  const client = new Anthropic({ apiKey });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const anthropicStream = client.messages.stream({
          model: "claude-sonnet-4-6",
          max_tokens: maxTokens,
          // Cached: the same lesson prompt is resent with every chat message, so later turns cost ~1/10 for it.
          system: [{ type: "text", text: systemPrompt, cache_control: { type: "ephemeral" } }],
          messages: turns,
        });
        let sent = false;
        anthropicStream.on("text", (text) => {
          if (text) sent = true;
          controller.enqueue(encoder.encode(text));
        });
        const final = await anthropicStream.finalMessage();
        if (!sent) {
          // The model declined (e.g. an unsafe question) and wrote nothing: never leave the child with a blank bubble.
          console.warn("tutor: empty reply", final.stop_reason);
          controller.enqueue(encoder.encode(emptyReply(body.profile?.language)));
        }
        try {
          await onUsage?.(costUsd(final.usage));
        } catch (e) {
          console.error("usage record failed", e);
        }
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
