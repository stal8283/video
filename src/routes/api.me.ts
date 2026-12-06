import { createFileRoute } from "@tanstack/react-router";
import { json } from "@/lib/eo/validate.server";
import { PLANS } from "@/lib/plans";
import { account, ACCOUNT_ID, currentUser, isAdmin, whopApi } from "@/lib/whop.server";

interface Entry {
  status: string;
  user_id: string;
  product_id: string;
  created_at: string;
}

/** The signed-in student: profile, active plan, speaking allowance and pending payment requests. */
export const Route = createFileRoute("/api/me")({
  server: {
    handlers: {
      GET: async () => {
        const user = await currentUser();
        if (!user) return json({ user: null });
        try {
          const q = new URLSearchParams({ account_id: ACCOUNT_ID(), status: "pending", first: "100" });
          for (const p of PLANS) q.append("product_ids", p.productId);
          const [acc, admin, entries] = await Promise.all([
            account(user),
            isAdmin(user.sub),
            whopApi<{ data: Entry[] }>(`/waitlist_entries?${q}`).catch(() => ({ data: [] as Entry[] })),
          ]);
          const pending = entries.data
            .filter((e) => e.user_id === user.sub)
            .map((e) => ({ plan: PLANS.find((p) => p.productId === e.product_id)?.id, date: e.created_at }));
          return json({
            user: {
              id: user.sub,
              name: user.name || user.preferred_username || "Candidat",
              email: user.email ?? null,
              picture: user.picture ?? null,
              plan: acc.state.plan,
              planExpires: acc.state.expiresAt,
              eo: { used: acc.used, allowance: acc.allowance },
              pending,
              admin,
            },
          });
        } catch (err) {
          console.error("[me] lookup failed", err);
          return json({ error: "server_error" }, 502);
        }
      },
    },
  },
});
