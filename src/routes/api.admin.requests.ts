import { createFileRoute } from "@tanstack/react-router";
import { json } from "@/lib/eo/validate.server";
import { PLANS } from "@/lib/plans";
import { ACCOUNT_ID, currentUser, isAdmin, whopApi } from "@/lib/whop.server";

interface Entry {
  id: string;
  status: string;
  product_id: string;
  created_at: string;
  approval_failure_reason: string | null;
  custom_field_responses: { question: string; answer: string }[];
  user: { id: string; username: string; name: string | null } | null;
}

async function guard(): Promise<Response | null> {
  const user = await currentUser();
  if (!user) return json({ error: "signed_out" }, 401);
  if (!(await isAdmin(user.sub))) return json({ error: "forbidden" }, 403);
  return null;
}

/** Owner-only: payment requests (Whop waitlist signups) to check against the CCP statement. */
export const Route = createFileRoute("/api/admin/requests")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const denied = await guard();
        if (denied) return denied;
        const status = new URL(request.url).searchParams.get("status") === "approved" ? "approved" : "pending";
        const q = new URLSearchParams({ account_id: ACCOUNT_ID(), status, first: "100" });
        for (const p of PLANS) q.append("product_ids", p.productId);
        const { data } = await whopApi<{ data: Entry[] }>(`/waitlist_entries?${q}`);
        return json({
          requests: data.map((e) => {
            const plan = PLANS.find((p) => p.productId === e.product_id);
            return {
              id: e.id,
              status: e.status,
              plan: plan?.id ?? null,
              priceDzd: plan?.priceDzd ?? null,
              date: e.created_at,
              failure: e.approval_failure_reason,
              user: e.user ? { name: e.user.name || e.user.username, username: e.user.username } : null,
              answers: e.custom_field_responses ?? [],
            };
          }),
        });
      },
      POST: async ({ request }) => {
        const denied = await guard();
        if (denied) return denied;
        const body = (await request.json().catch(() => null)) as { id?: unknown; action?: unknown } | null;
        const id = typeof body?.id === "string" && /^entry_[A-Za-z0-9]+$/.test(body.id) ? body.id : null;
        const action = body?.action === "approve" || body?.action === "deny" ? body.action : null;
        if (!id || !action) return json({ error: "bad_request" }, 400);
        const entry = await whopApi<Entry>(`/waitlist_entries/${id}`);
        if (!PLANS.some((p) => p.productId === entry.product_id)) return json({ error: "not_found" }, 404);
        const result = await whopApi<Entry>(`/waitlist_entries/${id}/${action}`, { method: "POST" });
        return json({ id, status: result.status });
      },
    },
  },
});
