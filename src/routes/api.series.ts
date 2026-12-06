import { createFileRoute } from "@tanstack/react-router";
import { viewer } from "@/lib/bank/access.server";
import { findSeries, publicSeries, seriesList, type ObjSkill } from "@/lib/bank/public.server";
import { json } from "@/lib/eo/validate.server";

const skillOf = (v: string | null): ObjSkill | null => (v === "ce" || v === "co" ? v : null);

/**
 * GET /api/series?skill=co            → the dated series and whether each is unlocked
 * GET /api/series?skill=co&id=<id>    → one series, without its answers
 */
export const Route = createFileRoute("/api/series")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const skill = skillOf(url.searchParams.get("skill"));
        if (!skill) return json({ error: "bad_request" }, 400);
        const { paid } = await viewer();
        const id = url.searchParams.get("id");
        if (!id) return json({ series: seriesList(skill, paid) });
        const s = findSeries(skill, id);
        if (!s) return json({ error: "not_found" }, 404);
        if (seriesList(skill, paid).find((x) => x.id === id)?.locked) return json({ error: "plan_required" }, 402);
        return json({ series: publicSeries(skill, s) });
      },
    },
  },
});
