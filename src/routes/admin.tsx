import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { formatDzd, PLAN_LABEL, type PlanId } from "@/lib/plans";
import { signInHref, useSession } from "@/lib/store";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Paiements à valider — TCFreussi" }, { name: "robots", content: "noindex" }] }),
  component: AdminPage,
});

type Status = "pending" | "approved" | "rejected";

interface Payment {
  id: string;
  plan: PlanId;
  amountDzd: number;
  method: "baridimob" | "ccp";
  reference: string;
  payerName: string;
  paidOn: string;
  receiptUrl: string | null;
  status: Status;
  note: string | null;
  createdAt: string;
  reviewedAt: string | null;
  student: { username: string; name: string | null } | null;
}

const TABS: [Status, string][] = [
  ["pending", "En attente"],
  ["approved", "Validés"],
  ["rejected", "Refusés"],
];

function AdminPage() {
  const { status, user } = useSession();
  const [tab, setTab] = useState<Status>("pending");
  const [rows, setRows] = useState<Payment[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(() => {
    setRows(null);
    setError(null);
    fetch(`/api/admin/payments?status=${tab}`)
      .then(async (r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { payments: Payment[] }) => setRows(d.payments))
      .catch(() => setError("Impossible de charger les paiements."));
  }, [tab]);

  useEffect(() => {
    if (user?.admin) load();
  }, [user?.admin, load]);

  async function act(p: Payment, action: "approve" | "reject") {
    let note: string | null = null;
    if (action === "reject") {
      note = prompt("Motif du refus (visible par l'élève) :", "Référence introuvable sur le relevé.");
      if (note === null) return;
    }
    setBusy(p.id);
    const r = await fetch("/api/admin/payments", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: p.id, action, note }),
    }).catch(() => null);
    setBusy(null);
    if (!r?.ok) return setError(r?.status === 409 ? "Ce paiement a déjà été traité." : "L'action n'a pas abouti. Réessayez.");
    setRows((list) => list?.filter((x) => x.id !== p.id) ?? null);
  }

  if (status === "loading") return <Shell>Chargement…</Shell>;
  if (!user)
    return (
      <Shell>
        <a href={signInHref("/admin")} className="btn btn-coral">
          Se connecter
        </a>
      </Shell>
    );
  if (!user.admin) return <Shell>Cette page est réservée à l&apos;équipe TCFreussi.</Shell>;

  return (
    <section className="px-4 py-12 sm:px-10">
      <div className="mx-auto max-w-5xl">
        <p className="eyebrow">Administration</p>
        <h1 className="mt-3 text-4xl font-semibold">Paiements</h1>
        <p className="mt-3 max-w-2xl text-muted">
          Comparez chaque référence avec votre relevé CCP / BaridiMob avant de valider. La validation active le forfait de l&apos;élève immédiatement, pour la durée prévue.
        </p>
        <div className="mt-8 flex flex-wrap gap-2">
          {TABS.map(([t, label]) => (
            <button key={t} onClick={() => setTab(t)} className={`btn !py-2 ${tab === t ? "btn-coral" : "btn-ghost"}`}>
              {label}
            </button>
          ))}
          <button onClick={load} className="btn btn-ghost !py-2">
            Actualiser
          </button>
        </div>
        {error && (
          <p role="alert" className="mt-6 rounded-2xl bg-coral/15 px-4 py-3 text-coral">
            {error}
          </p>
        )}
        <div className="mt-6 space-y-4">
          {rows === null && !error && <p className="text-muted">Chargement…</p>}
          {rows?.length === 0 && <p className="card p-6 text-muted">Aucun paiement dans cette liste.</p>}
          {rows?.map((p) => (
            <article key={p.id} className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 space-y-2">
                <p className="font-head text-xl font-semibold">
                  {p.student?.name || p.student?.username} <span className="text-sm font-normal text-muted">@{p.student?.username}</span>
                </p>
                <p className="text-sm text-muted">
                  {PLAN_LABEL[p.plan]} · <strong className="text-cream">{formatDzd(p.amountDzd)}</strong> · {p.method === "baridimob" ? "BaridiMob" : "Versement CCP"} · déclaré le{" "}
                  {new Date(p.createdAt).toLocaleString("fr-FR")}
                </p>
                <dl className="grid gap-1 text-sm">
                  <div className="flex flex-wrap gap-x-2">
                    <dt className="text-dim">Référence :</dt>
                    <dd className="break-all font-head font-semibold">{p.reference}</dd>
                  </div>
                  <div className="flex flex-wrap gap-x-2">
                    <dt className="text-dim">Payé par :</dt>
                    <dd className="font-semibold">{p.payerName}</dd>
                  </div>
                  <div className="flex flex-wrap gap-x-2">
                    <dt className="text-dim">Date du paiement :</dt>
                    <dd className="font-semibold">{new Date(p.paidOn).toLocaleDateString("fr-FR")}</dd>
                  </div>
                  {p.note && (
                    <div className="flex flex-wrap gap-x-2">
                      <dt className="text-dim">Note :</dt>
                      <dd>{p.note}</dd>
                    </div>
                  )}
                </dl>
                {p.receiptUrl && (
                  <a href={p.receiptUrl} target="_blank" rel="noopener" className="inline-block text-sm font-semibold text-coral underline">
                    Voir le reçu
                  </a>
                )}
              </div>
              {p.status === "pending" && (
                <div className="flex shrink-0 gap-2">
                  <button disabled={busy === p.id} onClick={() => act(p, "approve")} className="btn btn-coral !py-2">
                    Valider
                  </button>
                  <button disabled={busy === p.id} onClick={() => act(p, "reject")} className="btn btn-ghost !py-2">
                    Refuser
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <section className="grid min-h-[50vh] place-items-center px-4 py-20 text-muted">{children}</section>;
}
