import { createFileRoute, Link } from "@tanstack/react-router";
import NclcCalculator from "@/components/NclcCalculator";
import PricingCards from "@/components/PricingCards";

const EPREUVES = [
  { title: "Compréhension écrite", meta: "39 questions · 60 min", href: "/entrainement/comprehension-ecrite", ready: true },
  { title: "Compréhension orale", meta: "39 questions · 35 min", href: "/entrainement/comprehension-orale", ready: true },
  { title: "Expression écrite", meta: "3 tâches · 60 min · correction IA", href: "/expression-ecrite", ready: true },
  { title: "Expression orale", meta: "3 tâches · 12 min · examinateur IA", href: "/expression-orale", ready: true },
];

const FEATURES = [
  { t: "Conditions réelles", d: "Durées officielles (35 min à l'écoute, 60 min en lecture et à l'écrit, 12 min à l'oral) et une seule écoute par document." },
  { t: "Niveau CECR d'abord", d: "Votre niveau CECR selon la grille de France Éducation international, avec un score estimé sur 699." },
  { t: "Conversion NCLC", d: "Voyez instantanément où vous situe votre score pour Entrée express et l'immigration." },
  { t: "Corrections expliquées", d: "Chaque réponse est justifiée à partir du document, pour comprendre vos erreurs." },
  { t: "Suivi de progression", d: "Historique de vos tentatives, meilleur score et niveau par compétence." },
  { t: "Pensé pour l'Algérie", d: "Les 5 centres de l'Institut français, l'inscription IFAL, les tarifs en dinars et les arnaques à éviter." },
];

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <>
      {/* Hero */}
      <section className="hero-glow">
        <div className="mx-auto grid max-w-[1500px] items-center gap-12 px-4 py-20 sm:px-10 lg:grid-cols-2 lg:py-32">
          <div>
            <p className="eyebrow mb-6">TCF Canada · TCF Québec</p>
            <h1 className="text-[40px] font-semibold leading-[1.05] sm:text-[63px]">
              Votre NCLC se joue
              <br />
              le jour de l&apos;examen.
              <br />
              <span className="text-coral">Préparez-le ici.</span>
            </h1>
            <p className="mt-8 max-w-xl text-lg text-cream/90 sm:text-[22px] sm:leading-[1.35]">
              Des séries chronométrées dans les conditions de l&apos;examen, un score calculé sur 699 et sa conversion NCLC
              immédiate. Sachez exactement où vous en êtes avant le vrai test.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-6">
              <Link to="/examen-blanc" className="btn btn-coral !px-10 !py-5">
                Passer l&apos;examen blanc complet <span aria-hidden>↗</span>
              </Link>
              <Link to="/entrainement/$epreuve/$serie" params={{ epreuve: "comprehension-ecrite", serie: "septembre-2026" }} className="font-semibold underline underline-offset-4 hover:text-coral">
                Faire une série gratuite
              </Link>
              <Link to="/" hash="nclc" className="font-semibold underline underline-offset-4 hover:text-coral">
                Calculer mon niveau NCLC
              </Link>
            </div>
          </div>
          <div className="card-cream p-8 sm:p-12">
            <p className="eyebrow">Exemple de résultat</p>
            <p className="mt-4 font-head text-[72px] font-semibold leading-none">
              512<span className="text-3xl text-dim">/699</span>
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <span className="rounded-full bg-ink px-4 py-2 text-sm font-bold text-cream">C1</span>
              <span className="rounded-full bg-coral px-4 py-2 text-sm font-bold text-white">NCLC 8</span>
            </div>
            <div className="mt-8 space-y-3">
              {[
                ["A1–A2", 100],
                ["B1", 89],
                ["B2", 70],
                ["C1", 50],
                ["C2", 25],
              ].map(([lvl, pct]) => (
                <div key={lvl} className="flex items-center gap-4">
                  <span className="w-14 text-sm font-bold text-dim">{lvl}</span>
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-ink/10">
                    <div className="h-full rounded-full bg-ink" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-10 text-right text-sm font-semibold">{pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="stripe-band py-4 text-center text-[15px] font-bold uppercase tracking-wide">
        La Série 1 est gratuite, sans carte de crédit
      </div>

      {/* Épreuves */}
      <section className="bg-cream text-ink">
        <div className="mx-auto max-w-[1500px] px-4 py-24 sm:px-10">
          <Link to="/examen-blanc" className="mb-12 flex flex-col justify-between gap-6 rounded-[24px] bg-ink p-8 text-cream hover:ring-2 hover:ring-coral sm:flex-row sm:items-center sm:p-10">
            <div>
              <p className="eyebrow">Examen blanc · 2 h 47</p>
              <h2 className="mt-3 text-[30px] font-semibold leading-tight sm:text-[40px]">Les 4 épreuves enchaînées, comme le jour J</h2>
              <p className="mt-3 max-w-2xl text-muted">Convocation, préparation, entrée en salle, consignes du surveillant, puis écoute, lecture, écrit et oral avec l&apos;examinatrice. Verdict CECR et NCLC à la fin.</p>
            </div>
            <span className="btn btn-coral shrink-0">Commencer ↗</span>
          </Link>
          <p className="eyebrow">Ou s&apos;entraîner épreuve par épreuve</p>
          <h2 className="mt-4 max-w-3xl text-[40px] font-semibold leading-[1.05] sm:text-[54px]">
            Entraînez chaque compétence évaluée
          </h2>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {EPREUVES.map((e) => (
              <a
                key={e.title}
                href={e.href}
                className={`group flex min-h-[220px] flex-col justify-between rounded-[20px] bg-ink p-7 text-cream ${e.ready ? "hover:ring-2 hover:ring-coral" : "pointer-events-none opacity-60"}`}
              >
                <span className="text-sm text-muted">{e.meta}</span>
                <div>
                  <h3 className="text-2xl font-semibold">{e.title}</h3>
                  <span className="mt-3 inline-block text-sm font-bold uppercase text-coral">
                    {e.ready ? "Commencer ↗" : "Bientôt disponible"}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section>
        <div className="mx-auto max-w-[1500px] px-4 py-24 sm:px-10">
          <p className="eyebrow">Pourquoi TCFreussi</p>
          <h2 className="mt-4 max-w-3xl text-[40px] font-semibold leading-[1.05] sm:text-[54px]">
            Pas de surprise le jour J
          </h2>
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <div key={f.t} className="card p-8">
                <span className="font-head text-coral">0{i + 1}</span>
                <h3 className="mt-4 text-2xl font-semibold">{f.t}</h3>
                <p className="mt-3 text-muted">{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NCLC */}
      <section id="nclc" className="scroll-mt-24 bg-raised">
        <div className="mx-auto grid max-w-[1500px] gap-12 px-4 py-24 sm:px-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow">Calculateur</p>
            <h2 className="mt-4 text-[40px] font-semibold leading-[1.05] sm:text-[54px]">Quel est votre niveau NCLC ?</h2>
            <p className="mt-6 text-lg text-muted">
              Entrez vos scores du TCF Canada (ou ceux d&apos;une série d&apos;entraînement) pour obtenir votre équivalence NCLC
              selon le barème d&apos;IRCC. Les épreuves d&apos;expression sont notées sur 20.
            </p>
          </div>
          <NclcCalculator />
        </div>
      </section>

      {/* Pricing */}
      <section id="tarifs">
        <div className="mx-auto max-w-[1500px] px-4 py-24 sm:px-10">
          <p className="eyebrow">Tarifs</p>
          <h2 className="mb-12 mt-4 text-[40px] font-semibold leading-[1.05] sm:text-[54px]">Un forfait selon votre date d&apos;examen</h2>
          <PricingCards />
        </div>
      </section>
    </>
  );
}
