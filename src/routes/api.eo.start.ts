import { createFileRoute } from "@tanstack/react-router";
import { json } from "@/lib/eo/validate.server";
import { startExam } from "@/lib/exam.server";

/** Spends one speaking simulation from the student's allowance and opens an exam pass. */
export const Route = createFileRoute("/api/eo/start")({
  server: {
    handlers: {
      POST: async () => {
        try {
          return await startExam();
        } catch (err) {
          console.error("[eo] start failed", err);
          return json({ error: "server_error" }, 502);
        }
      },
    },
  },
});
