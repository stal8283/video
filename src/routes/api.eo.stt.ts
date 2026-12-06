import { createFileRoute } from "@tanstack/react-router";
import { requireExamPass } from "@/lib/exam.server";
import { hasElevenLabs, transcribe } from "@/lib/eo/voice.server";
import { json } from "@/lib/eo/validate.server";

const MAX_BYTES = 8 * 1024 * 1024; // ~4 min of opus audio

/** Transcribes one recorded answer (ElevenLabs Scribe). */
export const Route = createFileRoute("/api/eo/stt")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!hasElevenLabs()) return json({ error: "voice_not_configured" }, 503);
        const denied = await requireExamPass().catch(() => json({ error: "server_error" }, 502));
        if (denied) return denied;
        const audio = await request.blob();
        if (audio.size === 0 || audio.size > MAX_BYTES) return json({ error: "bad_request" }, 400);
        try {
          return json({ text: await transcribe(audio) });
        } catch (err) {
          console.error("stt failed", err);
          return json({ error: "voice_error" }, 502);
        }
      },
    },
  },
});
