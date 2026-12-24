import Anthropic from "@anthropic-ai/sdk";
import { getCareer } from "@/lib/careers";
import { aiBase } from "@/lib/school/ai-base";
import { buildTutorSystemPrompt, TutorContext, TutorProfileInfo } from "@/lib/tutor-prompt";
import { CareerId } from "@/types";
import { type OnUsage, costUsd } from "./usage";
import { buildRetellPrompt, buildSchoolPrompt, cleanContext } from "@/lib/school/tutor-prompt";
import { findCourse } from "@/lib/school/catalog";
import { LABS, labMaxChars, labMaxTokens, labSystem, looksPersonal } from "@/lib/school/lab-core";
import { type ImageGate, MAX_TUTOR_BODY, buildCheckRules, buildPrepPersona, checkUserText, cleanPrep, prepareCheck } from "./board-check";

type Block = { type: "text"; text: string } | { type: "image"; source: { type: "base64"; media_type: "image/jpeg" | "image/png" | "image/webp"; data: string } };
type Turn = { role: "user" | "assistant"; content: string | Block[] };

interface TutorRequestBody {
  /** Botopia School subject teacher instead of the career tutor. */
  school?: unknown;
  /** Working-board check (board-check.ts): the question, the child's answer and ONE picture of the board. */
  check?: unknown;
  /** Prompt Lab: one short prompt from the child, one short model reply: { courseId, topicId, prompt }. */
  lab?: unknown;
  /** A prep (M.1 entrance) paper's teacher instead of a School course: { subject, lang }. */
  prep?: unknown;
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
export async function handleTutor(
  req: Request,
  apiKey: string | undefined,
  onUsage?: OnUsage,
  opts: { imageGate?: ImageGate } = {},
): Promise<Response> {
  if (!apiKey) {
    return Response.json(
      { error: "missing_api_key" },
      { status: 500 }
    );
  }

  // Read with a cap: a working-board picture makes these bodies bigger than chat, but never huge.
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_TUTOR_BODY) return Response.json({ error: "too_big" }, { status: 413 });
  const text = await req.text();
  if (text.length > MAX_TUTOR_BODY) return Response.json({ error: "too_big" }, { status: 413 });
  let body: TutorRequestBody;
  try {
    body = JSON.parse(text) as TutorRequestBody;
  } catch {
    return Response.json({ error: "bad_json" }, { status: 400 });
  }
  if (!body || typeof body !== "object") return Response.json({ error: "bad_json" }, { status: 400 });

  if (body.lab !== undefined) return handleLab(body, apiKey, onUsage);
  if (body.check !== undefined) return handleCheck(body, apiKey, onUsage, opts.imageGate);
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

  return streamReply(apiKey, systemPrompt, maxTokens, turns, body.profile?.language, onUsage);
}

/** Prompt Lab: only levels listed in lab.ts, one prompt of at most labMaxChars(), no history, a short locked reply. */
async function handleLab(body: TutorRequestBody, apiKey: string, onUsage: OnUsage | undefined): Promise<Response> {
  const lab = body.lab as { courseId?: unknown; topicId?: unknown; prompt?: unknown } | null;
  if (!lab || typeof lab !== "object" || typeof lab.courseId !== "string" || typeof lab.topicId !== "string" || !LABS[`${aiBase(lab.courseId)}/${lab.topicId}`]) {
    return Response.json({ error: "unknown_lab" }, { status: 400 });
  }
  const prompt = typeof lab.prompt === "string" ? lab.prompt.trim() : "";
  if (!prompt || prompt.length > labMaxChars(lab.courseId)) return Response.json({ error: "bad_prompt" }, { status: 400 });
  if (looksPersonal(prompt)) return Response.json({ error: "personal" }, { status: 422 });
  return streamReply(apiKey, labSystem(lab.courseId), labMaxTokens(lab.courseId), [{ role: "user", content: prompt }], body.profile?.language, onUsage);
}

/** "Ask the teacher to check my working": the subject teacher's prompt plus the checking rules, one picture. */
async function handleCheck(body: TutorRequestBody, apiKey: string, onUsage: OnUsage | undefined, gate: ImageGate | undefined): Promise<Response> {
  const lang = body.profile?.language === "en" ? "en" : "th";
  let persona: string;
  let grade: number;
  if (body.prep !== undefined) {
    const p = cleanPrep(body.prep);
    if (!p) return Response.json({ error: "unknown_subject" }, { status: 400 });
    persona = buildPrepPersona(p);
    grade = 6;
  } else {
    const ctx = cleanContext(body.school);
    if (!ctx) return Response.json({ error: "unknown_course" }, { status: 400 });
    persona = buildSchoolPrompt({ ...ctx, question: undefined, retell: undefined });
    grade = findCourse(ctx.courseId)!.grade;
  }
  const prep = await prepareCheck(body as unknown as Record<string, unknown>, gate);
  if (!prep.ok) return prep.res;
  const { check, history } = prep;
  const last: Block[] = [];
  if (check.image) last.push({ type: "image", source: { type: "base64", media_type: check.image.media_type, data: check.image.data } });
  last.push({ type: "text", text: checkUserText(check) });
  const turns: Turn[] = [...history, { role: "user", content: last }];
  return streamReply(apiKey, persona + buildCheckRules(check, grade, lang), 700, turns, lang, onUsage);
}

function streamReply(apiKey: string, systemPrompt: string, maxTokens: number, turns: Turn[], language: unknown, onUsage?: OnUsage): Response {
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
          controller.enqueue(encoder.encode(emptyReply(language)));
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
