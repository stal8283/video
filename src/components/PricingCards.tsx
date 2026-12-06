import { Link } from "@tanstack/react-router";
import { formatDzd, PLANS } from "@/lib/plans";
import { useUser } from "@/lib/store";

export default function PricingCards() {
  const user = useUser();

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {PLANS.map((p) => (
        <div
          key={p.id}
          className={`flex flex-col rounded-[20px] p-8 ${p.highlight ? "bg-cream text-ink ring-2 ring-coral" : "bg-raised-2"}`}
        >
          {p.highlight && <span className="mb-4 self-start rounded-full bg-coral px-3 py-1 text-xs font-bold uppercase text-white">Populaire</span>}
          <h3 className="text-2xl font-semibold">{p.name}</h3>
          <p className={`mt-2 ${p.highlight ? "text-dim" : "text-muted"}`}>{p.tagline}</p>
          <p className="mt-6 font-head text-5xl font-semibold">
            {p.priceDzd.toLocaleString("fr-DZ").replace(/ | /g, " ")}
            <span className={`ml-2 font-body text-base font-normal ${p.highlight ? "text-dim" : "text-muted"}`}>DA / {p.days} jours</span>
          </p>
          <ul className="mt-6 flex-1 space-y-3">
            {p.features.map((f) => (
              <li key={f} className="flex gap-3">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-coral" />
                {f}
              </li>
            ))}
          </ul>
          <Link to="/paiement/$plan" params={{ plan: p.id }} className={`btn mt-8 ${p.highlight ? "btn-coral" : "btn-ghost"}`}>
            {user?.plan === p.id ? "Forfait actif — prolonger" : "Choisir ce forfait"}
          </Link>
        </div>
      ))}
      <p className="text-center text-sm text-muted lg:col-span-3">
        Paiement par <strong className="text-cream">BaridiMob</strong> ou <strong className="text-cream">versement CCP</strong> — activation après vérification, en général sous 24 h.
        <br />
        Pas encore prêt ? La Série 1 de chaque épreuve est{" "}
        <Link to="/entrainement/$epreuve" params={{ epreuve: "comprehension-ecrite" }} className="text-coral underline">
          gratuite
        </Link>
        . Tarif le plus bas : {formatDzd(PLANS[0].priceDzd)}.
      </p>
    </div>
  );
}
