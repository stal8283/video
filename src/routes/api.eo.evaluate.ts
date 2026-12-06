import { createFileRoute } from "@tanstack/react-router";
import { requireExamPass } from "@/lib/exam.server";
import Anthropic from "@anthropic-ai/sdk";
import { evaluate, hasClaude } from "@/lib/eo/claude.server";
import { json, parseTranscript } from "@/lib/eo/validate.server";

/** Scores a full speaking session (3 task transcripts) out of 20. */
export const Route = createFileRoute("/api/eo/evaluate")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!hasClaude()) return json({ error: "ai_not_configured" }, 503);
        const denied = await requireExamPass().catch(() => json({ error: "server_error" }, 502));
        if (denied) return denied;
        const body = (await request.json().catch(() => null)) as { transcripts?: unknown } | null;
        if (!body || !Array.isArray(body.transcripts) || body.transcripts.length === 0 || body.transcripts.length > 3) {
          return json({ error: "bad_request" }, 400);
        }
        const transcripts = body.transcripts.map(parseTranscript);
        if (transcripts.some((t) => !t)) return json({ error: "bad_request" }, 400);
        try {
          return json(await evaluate(transcripts.map((t) => t!)));
        } catch (err) {
          if (err instanceof Anthropic.RateLimitError) return json({ error: "rate_limited" }, 429);
          console.error("evaluation failed", err instanceof Anthropic.APIError ? `${err.status} ${err.message}` : err);
          return json({ error: "ai_error" }, 502);
        }
      },
    },
  },
});
