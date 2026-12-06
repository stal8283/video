import { createFileRoute } from "@tanstack/react-router";
import { activeGrant, allowanceOf, profileOf } from "@/lib/account.server";
import { json } from "@/lib/eo/validate.server";
import { FREE_EE } from "@/lib/plans";
import { currentUser, db, hasSupabase } from "@/lib/supabase.server";

/** The signed-in student: profile, active plan, speaking allowance and payment requests. */
export const Route = createFileRoute("/api/me")({
  server: {
    handlers: {
      GET: async () => {
        if (!hasSupabase()) return json({ user: null, configured: false });
        try {
          const user = await currentUser();
          if (!user) return json({ user: null, configured: true });
          const [profile, grant, payments] = await Promise.all([
            profileOf(user.id),
            activeGrant(user.id),
            db()
              .from("payment_requests")
              .select("id, plan, amount_dzd, method, reference, status, admin_note, created_at, reviewed_at")
              .eq("user_id", user.id)
              .order("created_at", { ascending: false })
              .limit(20),
          ]);
          if (!profile) return json({ user: null, configured: true });
          const a = allowanceOf(profile, grant);
          return json({
            configured: true,
            user: {
              id: user.id,
              username: profile.username,
              name: profile.full_name || profile.username,
              email: user.email ?? null,
              provider: user.app_metadata?.provider ?? "email",
              plan: a.plan,
              planExpires: a.expiresAt,
              eo: { used: a.used, allowance: a.allowance },
              // Free writing corrections left (null = covered by the active plan).
              eeFreeLeft: grant ? null : Math.max(0, FREE_EE - (profile.ee_free_used ?? 0)),
              payments: payments.data ?? [],
              admin: profile.role === "admin",
              createdAt: profile.created_at,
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
