import { Link, useNavigate } from "@tanstack/react-router";
import { setPlan, useUser, type User } from "@/lib/store";

export const PLANS: {
  id: User["plan"];
  name: string;
  price: string;
  days: number;
  tagline: string;
  features: string[];
  highlight?: boolean;
}[] = [
  {
    id: "essentiel",
    name: "Essentiel",
    price: "14",
    days: 7,
    tagline: "Une révision ciblée juste avant l'examen.",
    features: ["Toutes les séries de compréhension écrite et orale", "Correction détaillée de chaque question", "Score /699 et conversion NCLC", "3 simulations orales avec l'examinatrice IA", "Accès 7 jours"],
  },
  {
    id: "intensif",
    name: "Intensif",
    price: "29",
    days: 30,
    tagline: "Le choix le plus populaire pour progresser.",
    features: ["Tout le pack Essentiel", "Examens blancs complets", "Suivi de progression par niveau", "10 simulations orales avec l'examinatrice IA", "Accès 30 jours"],
    highlight: true,
  },
  {
    id: "premium",
    name: "Premium",
    price: "49",
    days: 90,
    tagline: "Pour viser le NCLC 9 et plus sereinement.",
    features: ["Tout le pack Intensif", "Nouvelles séries chaque mois", "Statistiques avancées par type de question", "25 simulations orales avec l'examinatrice IA", "Accès 90 jours"],
  },
];

export default function PricingCards() {
  const user = useUser();
  const navigate = useNavigate();

  function choose(plan: (typeof PLANS)[number]) {
    if (!user) return navigate({ to: "/connexion", search: { next: "/tarifs" } });
    // Demo only: activates the plan locally. Replace with a Stripe Checkout session.
    setPlan(plan.id, plan.days);
    navigate({ to: "/tableau-de-bord" });
  }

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
            {p.price} $<span className={`ml-1 font-body text-base font-normal ${p.highlight ? "text-dim" : "text-muted"}`}>CAD</span>
          </p>
          <ul className="mt-6 flex-1 space-y-3">
            {p.features.map((f) => (
              <li key={f} className="flex gap-3">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-coral" />
                {f}
              </li>
            ))}
          </ul>
          <button onClick={() => choose(p)} className={`btn mt-8 ${p.highlight ? "btn-coral" : "btn-ghost"}`}>
            {user?.plan === p.id ? "Forfait actif" : "Choisir ce forfait"}
          </button>
        </div>
      ))}
      <p className="text-center text-sm text-muted lg:col-span-3">
        Pas encore prêt ? La Série 1 de chaque épreuve est <Link to="/entrainement/$epreuve" params={{ epreuve: "comprehension-ecrite" }} className="text-coral underline">gratuite</Link>.
      </p>
    </div>
  );
}
