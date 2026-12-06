import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { checkoutUrl, formatDzd, getPlan, PLAN_LABEL } from "@/lib/plans";
import { signInHref, useSession } from "@/lib/store";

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

  const pending = user?.pending.find((p) => p.plan === plan.id);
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
              Se connecter avec Whop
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
                Demande envoyée le {new Date(pending.date).toLocaleDateString("fr-FR")} : <strong>en cours de vérification</strong>. Vous recevrez l&apos;accès automatiquement après validation.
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
              <h2 className="text-2xl font-semibold">2. Envoyez la référence du paiement</h2>
              <p className="text-dim">
                Sur la page Whop, indiquez la <strong>référence de la transaction</strong> (affichée dans BaridiMob ou sur le reçu), le nom du titulaire qui a payé, la date et le montant. Utilisez le même compte Whop qu&apos;ici.
              </p>
              <a href={checkoutUrl(plan)} target="_blank" rel="noopener" className="btn btn-coral" aria-disabled={!configured}>
                J&apos;ai payé — envoyer la référence
              </a>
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
