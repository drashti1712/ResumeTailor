import { streamObject, NoObjectGeneratedError, RetryError } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { z } from "zod";
import { MatchAnalysisSchema, TailoringStyle } from "@/lib/ai/schemas";
import { analyzeSystemPrompt, analyzeUserPrompt } from "@/lib/ai/prompts";
import { buildMockAnalysis, streamMockAnalysis } from "@/lib/ai/mock";
import { rateLimit, clientKey } from "@/lib/rate-limit";
import { log } from "@/lib/logger";

export const runtime = "nodejs";
export const maxDuration = 60;

const RequestSchema = z.object({
  resumeText: z.string().min(50, "resume too short — paste at least 50 characters").max(50_000, "resume is too long"),
  jdText: z.string().min(50, "job description too short — paste at least 50 characters").max(20_000, "job description is too long"),
  style: TailoringStyle.default("faang"),
});

function jsonError(status: number, error: string, extra: Record<string, unknown> = {}) {
  return Response.json({ error, ...extra }, { status });
}

export async function POST(req: Request) {
  const ip = clientKey(req);

  const limit = rateLimit(`analyze:${ip}`);
  if (!limit.ok) {
    log.warn("rate_limited", { ip, retry_after: limit.retryAfterSec });
    return jsonError(429, `Too many requests. Try again in ${limit.retryAfterSec}s.`, {
      retryAfterSec: limit.retryAfterSec,
    });
  }

  let body: z.infer<typeof RequestSchema>;
  try {
    const raw = await req.json();
    body = RequestSchema.parse(raw);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return jsonError(400, err.issues[0]?.message ?? "invalid input");
    }
    return jsonError(400, "Could not parse request body as JSON.");
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey || apiKey.length < 8) {
    log.info("demo_mode_response", { ip, style: body.style });
    const mock = buildMockAnalysis(body.style, body.resumeText, body.jdText);
    return streamMockAnalysis(mock);
  }

  try {
    const result = streamObject({
      model: anthropic("claude-sonnet-4-6"),
      schema: MatchAnalysisSchema,
      system: analyzeSystemPrompt(body.style),
      prompt: analyzeUserPrompt(body.resumeText, body.jdText),
      temperature: 0.2,
      onError: ({ error }) => {
        log.error("stream_object_error", {
          ip,
          message: error instanceof Error ? error.message : String(error),
        });
      },
    });

    return result.toTextStreamResponse({
      headers: {
        "X-Demo-Mode": "0",
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    log.error("analyze_failed", {
      ip,
      message: err instanceof Error ? err.message : String(err),
      kind:
        err instanceof NoObjectGeneratedError
          ? "no_object"
          : err instanceof RetryError
            ? "retry_exhausted"
            : "unknown",
    });
    return jsonError(502, "The AI service failed to respond. Please retry in a moment.");
  }
}
