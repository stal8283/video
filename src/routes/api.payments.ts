import { createFileRoute } from "@tanstack/react-router";
import { requireUser } from "@/lib/account.server";
import { json } from "@/lib/eo/validate.server";
import { getPlan } from "@/lib/plans";
import { db } from "@/lib/supabase.server";

const RECEIPT_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" };
const MAX_RECEIPT = 5 * 1024 * 1024;

const text = (v: FormDataEntryValue | null, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** A student declares a BaridiMob / CCP transfer for a plan; an admin checks and approves it. */
export const Route = createFileRoute("/api/payments")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const me = await requireUser();
        if (me instanceof Response) return me;
        const form = await request.formData().catch(() => null);
        if (!form) return json({ error: "bad_request" }, 400);

        const plan = getPlan(text(form.get("plan"), 20));
        const method = text(form.get("method"), 20);
        const reference = text(form.get("reference"), 64).replace(/\s+/g, "");
        const payerName = text(form.get("payer_name"), 80);
        const paidOn = text(form.get("paid_on"), 10);
        const receipt = form.get("receipt");
        const errors: string[] = [];
        if (!plan) errors.push("plan");
        if (method !== "baridimob" && method !== "ccp") errors.push("method");
        if (reference.length < 4) errors.push("reference");
        if (payerName.length < 2) errors.push("payer_name");
        const day = /^\d{4}-\d{2}-\d{2}$/.test(paidOn) ? Date.parse(paidOn) : NaN;
        if (!(day <= Date.now() && day > Date.now() - 60 * 86400000)) errors.push("paid_on");
        if (receipt instanceof File && receipt.size > 0 && (!RECEIPT_TYPES[receipt.type] || receipt.size > MAX_RECEIPT)) errors.push("receipt");
        if (errors.length) return json({ error: "invalid", fields: errors }, 400);

        const { count } = await db()
          .from("payment_requests")
          .select("id", { count: "exact", head: true })
          .eq("user_id", me.userId)
          .eq("status", "pending");
        if ((count ?? 0) >= 3) return json({ error: "too_many_pending" }, 429);

        let receiptPath: string | null = null;
        if (receipt instanceof File && receipt.size > 0) {
          receiptPath = `${me.userId}/${crypto.randomUUID()}.${RECEIPT_TYPES[receipt.type]}`;
          const up = await db().storage.from("receipts").upload(receiptPath, receipt, { contentType: receipt.type });
          if (up.error) {
            console.error("[payments] receipt upload failed", up.error.message);
            return json({ error: "upload_failed" }, 502);
          }
        }

        const { data, error } = await db()
          .from("payment_requests")
          .insert({
            user_id: me.userId,
            plan: plan!.id,
            amount_dzd: plan!.priceDzd,
            method,
            reference,
            payer_name: payerName,
            paid_on: paidOn,
            receipt_path: receiptPath,
          })
          .select("id, status, created_at")
          .single();
        if (error) {
          if (receiptPath) await db().storage.from("receipts").remove([receiptPath]);
          if (error.code === "23505") return json({ error: "duplicate_reference" }, 409);
          console.error("[payments] insert failed", error.message);
          return json({ error: "server_error" }, 502);
        }
        return json({ ok: true, payment: data });
      },
    },
  },
});
