import { createFileRoute } from "@tanstack/react-router";
import Anthropic from "@anthropic-ai/sdk";
import { closeExamPass, examPassUser } from "@/lib/exam.server";
import { evaluate, hasClaude, topicOf } from "@/lib/eo/claude.server";
import { json, parseTranscript } from "@/lib/eo/validate.server";
import { db } from "@/lib/supabase.server";

/** Scores a full speaking session (3 task transcripts) out of 20 and saves it to the history. */
export const Route = createFileRoute("/api/eo/evaluate")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!hasClaude()) return json({ error: "ai_not_configured" }, 503);
        const me = await examPassUser().catch(() => json({ error: "server_error" }, 502));
        if (me instanceof Response) return me;
        const body = (await request.json().catch(() => null)) as { transcripts?: unknown; durationSec?: unknown } | null;
        if (!body || !Array.isArray(body.transcripts) || body.transcripts.length === 0 || body.transcripts.length > 3) {
          return json({ error: "bad_request" }, 400);
        }
        const transcripts = body.transcripts.map(parseTranscript);
        if (transcripts.some((t) => !t)) return json({ error: "bad_request" }, 400);
        const parsed = transcripts.map((t) => t!);
        try {
          const ev = await evaluate(parsed);
          const t3 = parsed.find((t) => t.task === 3);
          const duration = typeof body.durationSec === "number" && Number.isFinite(body.durationSec) ? Math.max(0, Math.min(3 * 3600, Math.round(body.durationSec))) : 0;
          const { error } = await db().from("attempts").insert({
            user_id: me.userId,
            skill: "eo",
            epreuve: "expression-orale",
            series: (t3?.ref || "simulation").slice(0, 40),
            series_title: (t3 ? topicOf(t3.ref) || "Simulation IA" : "Simulation IA").slice(0, 80),
            score: ev.note_globale,
            correct: ev.note_globale,
            total: 20,
            duration_sec: duration,
            answers: [],
            detail: { mode: me.kind === "mock" ? "simulation" : "entrainement", evaluation: ev, transcripts: parsed.map(({ task, ref, lines }) => ({ task, ref, lines: lines.slice(0, 80) })) },
          });
          if (error) console.error("save speaking attempt failed", error.message);
          await closeExamPass(me.userId).catch(() => {});
          return json({ ...ev, saved: !error });
        } catch (err) {
          if (err instanceof Anthropic.RateLimitError) return json({ error: "rate_limited" }, 429);
          console.error("evaluation failed", err instanceof Anthropic.APIError ? `${err.status} ${err.message}` : err);
          return json({ error: "ai_error" }, 502);
        }
      },
    },
  },
});
