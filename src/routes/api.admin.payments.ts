import { createFileRoute } from "@tanstack/react-router";
import { requireAdmin } from "@/lib/account.server";
import { json } from "@/lib/eo/validate.server";
import { getPlan } from "@/lib/plans";
import { db } from "@/lib/supabase.server";

interface Row {
  id: string;
  user_id: string;
  plan: string;
  amount_dzd: number;
  method: string;
  reference: string;
  payer_name: string;
  paid_on: string;
  receipt_path: string | null;
  status: string;
  admin_note: string | null;
  created_at: string;
  reviewed_at: string | null;
  profiles: { username: string; full_name: string | null } | null;
}

/** Admin only: payment requests to check against the CCP / BaridiMob statement. */
export const Route = createFileRoute("/api/admin/payments")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const admin = await requireAdmin();
        if (admin instanceof Response) return admin;
        const s = new URL(request.url).searchParams.get("status");
        const status = s === "approved" || s === "rejected" ? s : "pending";
        const { data, error } = await db()
          .from("payment_requests")
          .select("id, user_id, plan, amount_dzd, method, reference, payer_name, paid_on, receipt_path, status, admin_note, created_at, reviewed_at, profiles!payment_requests_user_id_fkey(username, full_name)")
          .eq("status", status)
          .order("created_at", { ascending: status === "pending" })
          .limit(100);
        if (error) {
          console.error("[admin] list failed", error.message);
          return json({ error: "server_error" }, 502);
        }
        const rows = (data ?? []) as unknown as Row[];
        const paths = rows.map((r) => r.receipt_path).filter((p): p is string => !!p);
        const signed = paths.length ? (await db().storage.from("receipts").createSignedUrls(paths, 600)).data ?? [] : [];
        const urlFor = new Map(signed.map((x) => [x.path, x.signedUrl]));
        return json({
          payments: rows.map((r) => ({
            id: r.id,
            plan: r.plan,
            amountDzd: r.amount_dzd,
            method: r.method,
            reference: r.reference,
            payerName: r.payer_name,
            paidOn: r.paid_on,
            receiptUrl: r.receipt_path ? (urlFor.get(r.receipt_path) ?? null) : null,
            status: r.status,
            note: r.admin_note,
            createdAt: r.created_at,
            reviewedAt: r.reviewed_at,
            student: r.profiles ? { username: r.profiles.username, name: r.profiles.full_name } : null,
          })),
        });
      },
      POST: async ({ request }) => {
        const admin = await requireAdmin();
        if (admin instanceof Response) return admin;
        const b = (await request.json().catch(() => null)) as { id?: unknown; action?: unknown; note?: unknown } | null;
        const id = typeof b?.id === "string" && /^[0-9a-f-]{36}$/.test(b.id) ? b.id : null;
        const action = b?.action === "approve" || b?.action === "reject" ? b.action : null;
        const note = typeof b?.note === "string" ? b.note.trim().slice(0, 300) || null : null;
        if (!id || !action) return json({ error: "bad_request" }, 400);

        // Only a pending request can change; the conditional update makes double clicks harmless.
        const { data: updated, error } = await db()
          .from("payment_requests")
          .update({ status: action === "approve" ? "approved" : "rejected", admin_note: note, reviewed_by: admin.userId, reviewed_at: new Date().toISOString() })
          .eq("id", id)
          .eq("status", "pending")
          .select("id, user_id, plan")
          .maybeSingle();
        if (error) return json({ error: "server_error" }, 502);
        if (!updated) return json({ error: "already_reviewed" }, 409);

        if (action === "approve") {
          const plan = getPlan(updated.plan)!;
          const { error: grantError } = await db()
            .from("plan_grants")
            .insert({ user_id: updated.user_id, plan: plan.id, expires_at: new Date(Date.now() + plan.days * 86400000).toISOString(), payment_id: updated.id });
          if (grantError && grantError.code !== "23505") {
            // Put the request back so it can be approved again.
            await db().from("payment_requests").update({ status: "pending", reviewed_by: null, reviewed_at: null }).eq("id", id);
            console.error("[admin] grant failed", grantError.message);
            return json({ error: "server_error" }, 502);
          }
        }
        return json({ ok: true, id, status: action === "approve" ? "approved" : "rejected" });
      },
    },
  },
});
