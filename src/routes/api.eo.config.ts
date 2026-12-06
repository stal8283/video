import { createFileRoute } from "@tanstack/react-router";
import { hasClaude } from "@/lib/eo/claude.server";
import { hasElevenLabs } from "@/lib/eo/voice.server";
import { json } from "@/lib/eo/validate.server";

/** Tells the client which server capabilities are configured. */
export const Route = createFileRoute("/api/eo/config")({
  server: {
    handlers: {
      GET: () => json({ ai: hasClaude(), voice: hasElevenLabs() }),
    },
  },
});
