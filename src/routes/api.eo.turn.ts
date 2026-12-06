import { createFileRoute } from "@tanstack/react-router";
import { requireExamPass } from "@/lib/exam.server";
import Anthropic from "@anthropic-ai/sdk";
import { examinerTurn, hasClaude } from "@/lib/eo/claude.server";
import { json, parseTranscript } from "@/lib/eo/validate.server";

/** Next examiner utterance for a task conversation. */
export const Route = createFileRoute("/api/eo/turn")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!hasClaude()) return json({ error: "ai_not_configured" }, 503);
        const denied = await requireExamPass().catch(() => json({ error: "server_error" }, 502));
        if (denied) return denied;
        const transcript = parseTranscript(await request.json().catch(() => null));
        if (!transcript) return json({ error: "bad_request" }, 400);
        try {
          return json({ text: await examinerTurn(transcript) });
        } catch (err) {
          if (err instanceof Anthropic.RateLimitError) return json({ error: "rate_limited" }, 429);
          if (err instanceof Anthropic.APIError) {
            console.error("examiner turn failed", err.status, err.message);
            return json({ error: "ai_error" }, 502);
          }
          console.error("examiner turn failed", err);
          return json({ error: "server_error" }, 500);
        }
      },
    },
  },
});
