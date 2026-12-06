import { createFileRoute } from "@tanstack/react-router";
import { requireUser } from "@/lib/account.server";
import { json } from "@/lib/eo/validate.server";
import { db } from "@/lib/supabase.server";

/**
 * The signed-in student's practice history. Attempts are written only by the server routes that
 * compute the score (/api/grade, /api/ee/correct, /api/eo/evaluate), never by the browser.
 */
export const Route = createFileRoute("/api/attempts")({
  server: {
    handlers: {
      GET: async () => {
        const me = await requireUser();
        if (me instanceof Response) return me;
        const { data, error } = await db()
          .from("attempts")
          .select("id, skill, epreuve, series, series_title, score, correct, total, duration_sec, answers, detail, created_at")
          .eq("user_id", me.userId)
          .order("created_at", { ascending: false })
          .limit(200);
        if (error) return json({ error: "server_error" }, 502);
        return json({ attempts: data });
      },
      POST: async () => json({ error: "method_not_allowed" }, 405),
    },
  },
});
