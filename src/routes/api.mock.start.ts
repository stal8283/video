import { createFileRoute } from "@tanstack/react-router";
import { requireUser } from "@/lib/account.server";
import { hasClaude } from "@/lib/eo/claude.server";
import { json } from "@/lib/eo/validate.server";
import { startExam } from "@/lib/exam.server";

/**
 * Starts a full mock exam. With the AI examiner on, this spends one speaking simulation and opens a
 * 4-hour exam pass that also covers the 3 writing corrections of the mock.
 */
export const Route = createFileRoute("/api/mock/start")({
  server: {
    handlers: {
      POST: async () => {
        try {
          if (!hasClaude()) {
            const me = await requireUser();
            if (me instanceof Response) return me;
            return json({ ok: true, demo: true });
          }
          return await startExam("mock");
        } catch (err) {
          console.error("[mock] start failed", err);
          return json({ error: "server_error" }, 502);
        }
      },
    },
  },
});
