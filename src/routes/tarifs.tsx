import { createFileRoute } from "@tanstack/react-router";
import PricingCards from "@/components/PricingCards";

export const Route = createFileRoute("/tarifs")({
  head: () => ({ meta: [{ title: "Tarifs | TCFreussi" }] }),
  component: TarifsPage,
});

function TarifsPage() {
  return (
    <section className="hero-glow">
      <div className="mx-auto max-w-[1500px] px-4 py-20 sm:px-10">
        <p className="eyebrow">Tarifs</p>
        <h1 className="mt-4 max-w-3xl text-[40px] font-semibold leading-[1.05] sm:text-[63px]">
          Choisissez votre forfait
        </h1>
        <p className="mb-14 mt-6 max-w-2xl text-lg text-muted">
          Paiement unique en dinars algériens, par BaridiMob ou CCP. Sans abonnement ni renouvellement automatique.
        </p>
        <PricingCards />
      </div>
    </section>
  );
}
