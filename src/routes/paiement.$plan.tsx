import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { formatDzd, getPlan, PLAN_LABEL, type Plan } from "@/lib/plans";
import { refreshUser, signInHref, useSession } from "@/lib/store";

export const Route = createFileRoute("/paiement/$plan")({
  loader: ({ params }) => {
    const plan = getPlan(params.plan);
    if (!plan) throw notFound();
    return plan;
  },
  head: ({ loaderData }) => ({ meta: [{ title: `Forfait ${loaderData?.name ?? ""} — Paiement — TCFreussi` }] }),
  component: PaymentPage,
});

type PayConfig = { holder: string | null; ccp: string | null; rip: string | null };

function Copy({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="shrink-0 rounded-full border border-ink/15 px-3 py-1 text-xs font-bold uppercase hover:border-coral"
      onClick={() => navigator.clipboard?.writeText(value.replace(/\s+/g, "")).then(() => setDone(true))}
    >
      {done ? "Copié" : "Copier"}
    </button>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3">
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wide text-dim">{label}</p>
        <p className="break-all font-head text-lg font-semibold">{value}</p>
      </div>
      <Copy value={value} />
    </div>
  );
}

const fieldCls = "w-full rounded-full border border-ink/15 bg-white px-5 py-3 outline-none focus:border-coral";
const labelCls = "mb-2 block text-sm font-bold uppercase tracking-wide text-dim";

const ERRORS: Record<string, string> = {
  duplicate_reference: "Cette référence a déjà été déclarée. Vérifiez-la ou contactez-nous.",
  too_many_pending: "Vous avez déjà 3 paiements en attente de vérification.",
  upload_failed: "Le reçu n'a pas pu être envoyé. Réessayez, ou envoyez sans reçu.",
  invalid: "Vérifiez les champs du formulaire.",
};

function DeclareForm({ plan }: { plan: Plan }) {
  const today = new Date().toISOString().slice(0, 10);
  const [method, setMethod] = useState<"baridimob" | "ccp">("baridimob");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    form.set("plan", plan.id);
    form.set("method", method);
    const file = form.get("receipt");
    if (file instanceof File && file.size > 5 * 1024 * 1024) return setError("Le reçu doit faire moins de 5 Mo.");
    setState("busy");
    setError("");
    const r = await fetch("/api/payments", { method: "POST", body: form }).catch(() => null);
    if (!r?.ok) {
      const code = (await r?.json().catch(() => null))?.error as string | undefined;
      setState("idle");
      return setError(ERRORS[code ?? ""] ?? "L'envoi n'a pas abouti. Réessayez dans un instant.");
    }
    setState("done");
    void refreshUser();
  }

  if (state === "done") {
    return (
      <p className="rounded-2xl bg-ok/15 px-4 py-3 text-ink">
        ✓ Paiement déclaré. Nous le vérifions sur notre relevé et activons votre forfait, en général sous 24 h. Vous pouvez suivre l&apos;état depuis votre tableau de bord.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div role="radiogroup" aria-label="Moyen de paiement" className="grid grid-cols-2 gap-2">
        {(["baridimob", "ccp"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={method === m}
            onClick={() => setMethod(m)}
            className={`rounded-2xl border px-4 py-3 text-left text-sm font-semibold ${method === m ? "border-coral bg-coral/10" : "border-ink/15 bg-white"}`}
          >
            {m === "baridimob" ? "BaridiMob" : "Versement CCP"}
          </button>
        ))}
      </div>
      <label className="block">
        <span className={labelCls}>Référence de la transaction</span>
        <input name="reference" required minLength={4} maxLength={64} className={fieldCls} placeholder={method === "baridimob" ? "N° de transaction BaridiMob" : "N° du reçu de versement"} />
      </label>
      <label className="block">
        <span className={labelCls}>Nom du titulaire qui a payé</span>
        <input name="payer_name" required minLength={2} maxLength={80} autoComplete="name" className={fieldCls} placeholder="Amina Benali" />
      </label>
      <label className="block">
        <span className={labelCls}>Date du paiement</span>
        <input name="paid_on" type="date" required max={today} defaultValue={today} className={fieldCls} />
      </label>
      <label className="block">
        <span className={labelCls}>Reçu ou capture d&apos;écran (facultatif)</span>
        <input name="receipt" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="block w-full text-sm text-dim file:mr-3 file:rounded-full file:border-0 file:bg-ink file:px-4 file:py-2 file:text-sm file:font-semibold file:text-cream" />
        <span className="mt-1 block px-2 text-xs text-dim">JPG, PNG, WebP ou PDF, 5 Mo maximum. Accélère la vérification.</span>
      </label>
      {error && (
        <p role="alert" className="rounded-2xl bg-coral/10 px-4 py-3 text-sm text-coral-dark">
          {error}
        </p>
      )}
      <button disabled={state === "busy"} className="btn btn-coral w-full sm:w-auto">
        {state === "busy" ? "Envoi…" : `J'ai payé ${formatDzd(plan.priceDzd)} — envoyer`}
      </button>
    </form>
  );
}

function PaymentPage() {
  const plan = Route.useLoaderData();
  const { status, user } = useSession();
  const [pay, setPay] = useState<PayConfig | null>(null);

  useEffect(() => {
    fetch("/api/pay/config")
      .then((r) => r.json())
      .then(setPay)
      .catch(() => setPay({ holder: null, ccp: null, rip: null }));
  }, []);

  const pending = user?.payments.find((p) => p.plan === plan.id && p.status === "pending");
  const configured = pay && (pay.ccp || pay.rip);

  return (
    <section className="hero-glow px-4 py-14 sm:px-10 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <Link to="/tarifs" className="text-sm font-semibold text-muted hover:text-coral">
          ← Tous les forfaits
        </Link>
        <p className="eyebrow mt-6">Forfait {plan.name}</p>
        <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">
          {formatDzd(plan.priceDzd)} <span className="text-2xl text-muted">· {plan.days} jours</span>
        </h1>
        <p className="mt-4 max-w-xl text-muted">
          Paiement par BaridiMob ou par versement CCP. Votre accès est activé dès que nous avons vérifié la réception, en général sous 24 h.
        </p>

        {status === "loading" ? (
          <div className="card mt-10 p-8 text-muted">Chargement…</div>
        ) : !user ? (
          <div className="card mt-10 space-y-4 p-8">
            <h2 className="text-2xl font-semibold">Étape 1 — Connectez-vous</h2>
            <p className="text-muted">Le forfait est rattaché à votre compte : connectez-vous avant de payer.</p>
            <a href={signInHref(`/paiement/${plan.id}`)} className="btn btn-coral">
              Se connecter ou créer un compte
            </a>
          </div>
        ) : (
          <ol className="mt-10 space-y-6">
            {user.plan !== "gratuit" && (
              <li className="rounded-[20px] border border-ok/40 bg-ok/10 p-5 text-sm">
                Forfait actif : <strong>{PLAN_LABEL[user.plan]}</strong>
                {user.planExpires && <> jusqu&apos;au {new Date(user.planExpires).toLocaleDateString("fr-FR")}</>}. Un nouveau paiement ajoute un forfait à partir de sa validation.
              </li>
            )}
            {pending && (
              <li className="rounded-[20px] border border-coral/40 bg-coral/10 p-5 text-sm">
                Paiement déclaré le {new Date(pending.created_at).toLocaleDateString("fr-FR")} (réf. {pending.reference}) : <strong>en cours de vérification</strong>. Votre forfait s&apos;active dès la validation.
              </li>
            )}

            <li className="card-cream space-y-4 p-6 sm:p-8">
              <h2 className="text-2xl font-semibold">1. Envoyez {formatDzd(plan.priceDzd)}</h2>
              {!pay ? (
                <p className="text-dim">Chargement des coordonnées…</p>
              ) : !configured ? (
                <p className="text-dim">Les coordonnées de paiement seront affichées ici très bientôt. Revenez un peu plus tard.</p>
              ) : (
                <div className="space-y-3">
                  {pay.holder && <Field label="Titulaire" value={pay.holder} />}
                  {pay.rip && <Field label="RIP — BaridiMob / virement" value={pay.rip} />}
                  {pay.ccp && <Field label="CCP — versement au bureau de poste" value={pay.ccp} />}
                  <Field label="Montant exact" value={`${plan.priceDzd} DA`} />
                </div>
              )}
              <ul className="space-y-1 text-sm text-dim">
                <li>• <strong>BaridiMob</strong> : Transfert → vers un compte CCP / RIP, collez le RIP ci-dessus.</li>
                <li>• <strong>Bureau de poste</strong> : versement sur le compte CCP indiqué. Gardez le reçu.</li>
              </ul>
            </li>

            <li className="card-cream space-y-4 p-6 sm:p-8">
              <h2 className="text-2xl font-semibold">2. Déclarez votre paiement</h2>
              <DeclareForm plan={plan} />
            </li>

            <li className="card space-y-2 p-6 sm:p-8">
              <h2 className="text-2xl font-semibold">3. Activation</h2>
              <p className="text-muted">
                Nous comparons votre référence avec le relevé CCP puis validons votre accès. Le forfait {plan.name} s&apos;active aussitôt pour {plan.days} jours, avec{" "}
                {plan.eo} simulations d&apos;expression orale.
              </p>
              <Link to="/tableau-de-bord" className="btn btn-ghost mt-2">
                Voir mon tableau de bord
              </Link>
            </li>
          </ol>
        )}
      </div>
    </section>
  );
}
