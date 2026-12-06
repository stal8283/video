import { createFileRoute } from "@tanstack/react-router";
import { requireExamPass } from "@/lib/exam.server";
import { hasElevenLabs, synthesize } from "@/lib/eo/voice.server";
import { json } from "@/lib/eo/validate.server";

/** Examiner voice as MP3 (ElevenLabs). 503 tells the client to use the browser voice. */
export const Route = createFileRoute("/api/eo/tts")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!hasElevenLabs()) return json({ error: "voice_not_configured" }, 503);
        const denied = await requireExamPass().catch(() => json({ error: "server_error" }, 502));
        if (denied) return denied;
        const body = (await request.json().catch(() => null)) as { text?: unknown } | null;
        const text = typeof body?.text === "string" ? body.text.trim().slice(0, 600) : "";
        if (!text) return json({ error: "bad_request" }, 400);
        const res = await synthesize(text);
        if (!res.ok || !res.body) {
          console.error("tts failed", res.status, await res.text().catch(() => ""));
          return json({ error: "voice_error" }, 502);
        }
        return new Response(res.body, { headers: { "content-type": "audio/mpeg", "cache-control": "no-store" } });
      },
    },
  },
});
