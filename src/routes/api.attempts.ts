import { createFileRoute } from "@tanstack/react-router";
import { requireUser } from "@/lib/account.server";
import { json } from "@/lib/eo/validate.server";
import { db } from "@/lib/supabase.server";

const SKILLS = new Set(["ce", "co", "ee", "eo"]);
const int = (v: unknown, min: number, max: number) => (typeof v === "number" && Number.isInteger(v) && v >= min && v <= max ? v : null);
const str = (v: unknown, max: number) => (typeof v === "string" && v.length > 0 && v.length <= max ? v : null);

/** The signed-in student's practice history (GET) and saving a finished test (POST). */
export const Route = createFileRoute("/api/attempts")({
  server: {
    handlers: {
      GET: async () => {
        const me = await requireUser();
        if (me instanceof Response) return me;
        const { data, error } = await db()
          .from("attempts")
          .select("id, skill, epreuve, series, series_title, score, correct, total, duration_sec, answers, created_at")
          .eq("user_id", me.userId)
          .order("created_at", { ascending: false })
          .limit(200);
        if (error) return json({ error: "server_error" }, 502);
        return json({ attempts: data });
      },
      POST: async ({ request }) => {
        const me = await requireUser();
        if (me instanceof Response) return me;
        const b = (await request.json().catch(() => null)) as Record<string, unknown> | null;
        const skill = typeof b?.skill === "string" && SKILLS.has(b.skill) ? b.skill : null;
        const total = int(b?.total, 1, 1000);
        const row = {
          user_id: me.userId,
          skill,
          epreuve: str(b?.epreuve, 40),
          series: str(b?.series, 40),
          series_title: str(b?.seriesTitle, 80),
          score: int(b?.score, 0, skill === "eo" || skill === "ee" ? 20 : 699),
          correct: int(b?.correct, 0, total ?? 0),
          total,
          duration_sec: int(b?.durationSec, 0, 24 * 3600),
          answers: Array.isArray(b?.answers) && b.answers.length <= 100 && b.answers.every((x) => x === null || (Number.isInteger(x) && (x as number) >= 0 && (x as number) < 10)) ? b.answers : null,
        };
        if (Object.values(row).some((v) => v === null)) return json({ error: "bad_request" }, 400);
        const { data, error } = await db().from("attempts").insert(row).select("id, created_at").single();
        if (error) return json({ error: "server_error" }, 502);
        return json({ ok: true, attempt: data });
      },
    },
  },
});
