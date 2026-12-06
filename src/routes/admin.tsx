import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { formatDzd, PLAN_LABEL, type PlanId } from "@/lib/plans";
import { signInHref, useSession } from "@/lib/store";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Paiements à valider — TCFreussi" }, { name: "robots", content: "noindex" }] }),
  component: AdminPage,
});

interface Request {
  id: string;
  status: string;
  plan: PlanId | null;
  priceDzd: number | null;
  date: string;
  failure: string | null;
  user: { name: string; username: string } | null;
  answers: { question: string; answer: string }[];
}

function AdminPage() {
  const { status, user } = useSession();
  const [tab, setTab] = useState<"pending" | "approved">("pending");
  const [rows, setRows] = useState<Request[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(() => {
    setRows(null);
    setError(null);
    fetch(`/api/admin/requests?status=${tab}`)
      .then(async (r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { requests: Request[] }) => setRows(d.requests))
      .catch(() => setError("Impossible de charger les demandes."));
  }, [tab]);

  useEffect(() => {
    if (user?.admin) load();
  }, [user?.admin, load]);

  async function act(id: string, action: "approve" | "deny") {
    if (action === "deny" && !confirm("Refuser cette demande ?")) return;
    setBusy(id);
    const r = await fetch("/api/admin/requests", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, action }),
    }).catch(() => null);
    setBusy(null);
    if (!r?.ok) return setError("L'action n'a pas abouti. Réessayez.");
    setRows((list) => list?.filter((x) => x.id !== id) ?? null);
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
        <h1 className="mt-3 text-4xl font-semibold">Paiements à valider</h1>
        <p className="mt-3 max-w-2xl text-muted">
          Vérifiez chaque référence sur votre relevé CCP / BaridiMob avant de valider. La validation crée l&apos;accès sur Whop pour la durée du forfait.
        </p>
        <div className="mt-8 flex gap-2">
          {(["pending", "approved"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`btn !py-2 ${tab === t ? "btn-coral" : "btn-ghost"}`}>
              {t === "pending" ? "En attente" : "Validés"}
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
          {rows?.length === 0 && <p className="card p-6 text-muted">Aucune demande {tab === "pending" ? "en attente" : "validée"}.</p>}
          {rows?.map((r) => (
            <article key={r.id} className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 space-y-2">
                <p className="font-head text-xl font-semibold">
                  {r.user?.name ?? "Utilisateur"} <span className="text-sm font-normal text-muted">@{r.user?.username}</span>
                </p>
                <p className="text-sm text-muted">
                  {r.plan ? PLAN_LABEL[r.plan] : "?"} · {r.priceDzd ? formatDzd(r.priceDzd) : "?"} · {new Date(r.date).toLocaleString("fr-FR")}
                </p>
                <dl className="grid gap-1 text-sm">
                  {r.answers.map((a) => (
                    <div key={a.question} className="flex flex-wrap gap-x-2">
                      <dt className="text-dim">{a.question} :</dt>
                      <dd className="break-all font-semibold">{a.answer}</dd>
                    </div>
                  ))}
                </dl>
                {r.failure && <p className="text-sm text-coral">Échec de la validation : {r.failure}</p>}
              </div>
              {tab === "pending" && (
                <div className="flex shrink-0 gap-2">
                  <button disabled={busy === r.id} onClick={() => act(r.id, "approve")} className="btn btn-coral !py-2">
                    Valider
                  </button>
                  <button disabled={busy === r.id} onClick={() => act(r.id, "deny")} className="btn btn-ghost !py-2">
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
