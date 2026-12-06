import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { EPREUVES, isEpreuve, LOCKED_COUNT, SERIES } from "@/lib/content";

export const Route = createFileRoute("/entrainement/$epreuve/")({
  loader: ({ params }) => {
    if (!isEpreuve(params.epreuve)) throw notFound();
    return { epreuve: params.epreuve };
  },
  component: EpreuvePage,
});

function EpreuvePage() {
  const { epreuve } = Route.useLoaderData();
  const info = EPREUVES[epreuve];
  const series = SERIES[epreuve];
  const firstLocked = series.length + 1;

  return (
    <>
      <section className="hero-glow">
        <div className="mx-auto max-w-[1500px] px-4 py-20 sm:px-10">
          <p className="eyebrow">TCF Canada · {info.format}</p>
          <h1 className="mt-4 text-[40px] font-semibold leading-[1.05] sm:text-[63px]">{info.title}</h1>
          <p className="mt-6 max-w-2xl text-lg text-cream/90 sm:text-[22px]">{info.blurb}</p>
        </div>
      </section>
      <section className="bg-cream text-ink">
        <div className="mx-auto max-w-[1500px] px-4 py-16 sm:px-10">
          <h2 className="text-3xl font-semibold">Séries d&apos;entraînement</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {series.map((s) => (
              <Link
                key={s.slug}
                to="/entrainement/$epreuve/$serie" params={{ epreuve, serie: s.slug }}
                className="flex min-h-[180px] flex-col justify-between rounded-[20px] bg-ink p-7 text-cream hover:ring-2 hover:ring-coral"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted">
                    {s.questions.length} questions · {s.durationMin} min
                  </span>
                  {s.free && <span className="rounded-full bg-coral px-3 py-1 text-xs font-bold uppercase text-white">Gratuit</span>}
                </div>
                <div>
                  <h3 className="text-2xl font-semibold">{s.title}</h3>
                  <span className="mt-2 inline-block text-sm font-bold uppercase text-coral">Commencer ↗</span>
                </div>
              </Link>
            ))}
            {Array.from({ length: LOCKED_COUNT[epreuve] }, (_, i) => (
              <Link
                key={i}
                to="/tarifs"
                className="flex min-h-[180px] flex-col justify-between rounded-[20px] border border-ink/10 bg-white/60 p-7 hover:border-coral"
              >
                <span className="text-sm text-dim">Accès forfait</span>
                <div>
                  <h3 className="text-2xl font-semibold">Série {firstLocked + i}</h3>
                  <span className="mt-2 inline-block text-sm font-bold uppercase text-coral">🔒 Débloquer</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
