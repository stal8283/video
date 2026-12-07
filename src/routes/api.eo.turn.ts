import { createFileRoute } from "@tanstack/react-router";
import { requireExamPass } from "@/lib/exam.server";
import Anthropic from "@anthropic-ai/sdk";
import { examinerTurn, hasClaude } from "@/lib/eo/claude.server";
import { scriptedTurn } from "@/lib/eo/scripted.server";
import { json, parseTranscript } from "@/lib/eo/validate.server";

/**
 * Next examiner utterance for a task conversation. Without a Claude key, the scripted examiner
 * answers (free, so no exam pass needed); if a Claude call fails, it takes over for that turn.
 */
export const Route = createFileRoute("/api/eo/turn")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!hasClaude()) {
          const t = parseTranscript(await request.json().catch(() => null));
          return t ? json({ text: scriptedTurn(t), scripted: true }) : json({ error: "bad_request" }, 400);
        }
        const denied = await requireExamPass().catch(() => json({ error: "server_error" }, 502));
        if (denied) return denied;
        const transcript = parseTranscript(await request.json().catch(() => null));
        if (!transcript) return json({ error: "bad_request" }, 400);
        try {
          return json({ text: await examinerTurn(transcript) });
        } catch (err) {
          // Keep the conversation going rather than leaving the candidate in silence.
          if (err instanceof Anthropic.APIError) console.error("examiner turn failed", err.status, err.message);
          else console.error("examiner turn failed", err);
          return json({ text: scriptedTurn(transcript), scripted: true });
        }
      },
    },
  },
});
