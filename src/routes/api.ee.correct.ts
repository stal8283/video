import { createFileRoute } from "@tanstack/react-router";
import Anthropic from "@anthropic-ai/sdk";
import { activeGrant, requireUser } from "@/lib/account.server";
import { correctWriting, findWritingTask } from "@/lib/ee.server";
import { hasClaude } from "@/lib/eo/claude.server";
import { json } from "@/lib/eo/validate.server";
import { examPassUser, MOCK_EE } from "@/lib/exam.server";
import { FREE_EE, PAID_EE_PER_DAY } from "@/lib/plans";
import { db } from "@/lib/supabase.server";

/**
 * Corrects one writing task /20 and saves it to the student's history.
 * Free accounts get FREE_EE corrections; an active plan allows PAID_EE_PER_DAY per 24 hours.
 */
export const Route = createFileRoute("/api/ee/correct")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!hasClaude()) return json({ error: "ai_not_configured" }, 503);
        const me = await requireUser();
        if (me instanceof Response) return me;
        const b = (await request.json().catch(() => null)) as { taskId?: unknown; text?: unknown; combination?: unknown; mock?: unknown } | null;
        const mock = b?.mock === true;
        const task = typeof b?.taskId === "string" ? findWritingTask(b.taskId) : undefined;
        const text = typeof b?.text === "string" ? b.text.trim() : "";
        const combination = typeof b?.combination === "string" ? b.combination.slice(0, 40) : "";
        if (!task || !text || text.length > 6000) return json({ error: "bad_request" }, 400);

        const grant = await activeGrant(me.userId);
        let refund: (() => Promise<unknown>) | null = null;
        if (mock) {
          // Inside a full mock: the exam pass covers its 3 writing tasks.
          const pass = await examPassUser();
          if (pass instanceof Response) return pass;
          if (pass.kind !== "mock" || pass.eeUsed >= MOCK_EE) return json({ error: "no_exam" }, 403);
          const spent = await db().from("profiles").update({ exam_ee_used: pass.eeUsed + 1 }).eq("id", me.userId).eq("exam_ee_used", pass.eeUsed).select("id");
          if (spent.error) return json({ error: "server_error" }, 502);
          if (!spent.data?.length) return json({ error: "busy" }, 409);
          refund = async () => {
            await db().from("profiles").update({ exam_ee_used: pass.eeUsed }).eq("id", me.userId).eq("exam_ee_used", pass.eeUsed + 1);
          };
        } else if (grant) {
          const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
          const { count } = await db().from("attempts").select("id", { count: "exact", head: true }).eq("user_id", me.userId).eq("skill", "ee").gte("created_at", since);
          if ((count ?? 0) >= PAID_EE_PER_DAY) return json({ error: "daily_limit" }, 429);
        } else {
          const used = me.profile.ee_free_used ?? 0;
          if (used >= FREE_EE) return json({ error: "plan_required" }, 402);
          // Compare-and-set so two tabs can't spend the same free correction.
          const spent = await db().from("profiles").update({ ee_free_used: used + 1 }).eq("id", me.userId).eq("ee_free_used", used).select("id");
          if (spent.error) return json({ error: "server_error" }, 502);
          if (!spent.data?.length) return json({ error: "busy" }, 409);
          refund = async () => {
            await db().from("profiles").update({ ee_free_used: used }).eq("id", me.userId).eq("ee_free_used", used + 1);
          };
        }

        try {
          const result = await correctWriting(task, text);
          const { error } = await db().from("attempts").insert({
            user_id: me.userId,
            skill: "ee",
            epreuve: "expression-ecrite",
            series: (combination || task.id).slice(0, 40),
            series_title: task.title.slice(0, 80),
            score: result.score,
            correct: result.score,
            total: 20,
            duration_sec: 0,
            answers: [],
            detail: { taskId: task.id, text, correction: result, mode: mock ? "simulation" : "entrainement" },
          });
          if (error) console.error("save writing attempt failed", error.message);
          return json({ ...result, saved: !error });
        } catch (err) {
          await refund?.().catch(() => {});
          if (err instanceof Anthropic.RateLimitError) return json({ error: "rate_limited" }, 429);
          console.error("writing correction failed", err instanceof Anthropic.APIError ? `${err.status} ${err.message}` : err);
          return json({ error: "ai_error" }, 502);
        }
      },
    },
  },
});
