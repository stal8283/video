import { createFileRoute } from "@tanstack/react-router";
import { viewer } from "@/lib/bank/access.server";
import { findSeries, grade, seriesList, type ObjSkill } from "@/lib/bank/public.server";
import { EPREUVES } from "@/lib/content";
import { json } from "@/lib/eo/validate.server";
import { db } from "@/lib/supabase.server";

/**
 * Grades a reading/listening series on the server (the answers never leave it) and, for a signed-in
 * student, saves the attempt to their history.
 */
export const Route = createFileRoute("/api/grade")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const b = (await request.json().catch(() => null)) as Record<string, unknown> | null;
        const skill: ObjSkill | null = b?.skill === "ce" || b?.skill === "co" ? b.skill : null;
        const id = typeof b?.seriesId === "string" ? b.seriesId : "";
        const s = skill ? findSeries(skill, id) : undefined;
        if (!skill || !s) return json({ error: "bad_request" }, 400);
        const raw = b?.answers;
        if (!Array.isArray(raw) || raw.length !== s.items.length || !raw.every((x) => x === null || (Number.isInteger(x) && x >= 0 && x <= 3))) {
          return json({ error: "bad_request" }, 400);
        }
        const answers = raw as (number | null)[];
        const duration = typeof b?.durationSec === "number" && Number.isFinite(b.durationSec) ? Math.max(0, Math.min(24 * 3600, Math.round(b.durationSec))) : 0;

        const me = await viewer();
        if (seriesList(skill, me.paid).find((x) => x.id === id)?.locked) return json({ error: "plan_required" }, 402);

        const result = grade(skill, s, answers);
        let saved = false;
        if (me.userId) {
          const epreuve = skill === "ce" ? "comprehension-ecrite" : "comprehension-orale";
          const { error } = await db().from("attempts").insert({
            user_id: me.userId,
            skill,
            epreuve: EPREUVES[epreuve] ? epreuve : skill,
            series: s.id,
            series_title: s.label.slice(0, 80),
            score: result.score,
            correct: result.correct,
            total: result.total,
            duration_sec: duration,
            answers,
            detail: { mode: b?.mock === true ? "simulation" : "entrainement" },
          });
          if (error) console.error("save attempt failed", error.message);
          saved = !error;
        }
        return json({ ...result, saved });
      },
    },
  },
});
