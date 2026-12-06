import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { EPREUVES, isEpreuve, type SeriesSummary } from "@/lib/content";
import { useAttempts, useSession } from "@/lib/store";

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
  const { status, user } = useSession();
  const attempts = useAttempts();
  const [series, setSeries] = useState<SeriesSummary[] | null>(null);

  useEffect(() => {
    if (status === "loading") return;
    fetch(`/api/series?skill=${info.skill}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { series: SeriesSummary[] }) => setSeries(d.series))
      .catch(() => setSeries([]));
  }, [info.skill, status, user?.id]);

  // Suggest a different series from the last one taken, so practice never repeats itself.
  const last = attempts.find((a) => a.skill === info.skill)?.series;
  const open = series?.filter((s) => !s.locked) ?? [];
  const next = open.find((s) => s.id !== last) ?? open[0];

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
          <h2 className="text-3xl font-semibold">Séries d&apos;entraînement datées</h2>
          <p className="mt-2 max-w-3xl text-dim">
            Trois séries complètes de 39 questions, regroupées par mois de publication. Ce sont des documents d&apos;entraînement « type examen » rédigés
            pour TCFreussi : les vrais sujets du TCF sont confidentiels.
          </p>
          {!series ? (
            <p className="mt-8 text-dim">Chargement…</p>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {series.map((s) =>
                s.locked ? (
                  <Link key={s.id} to="/tarifs" className="flex min-h-[180px] flex-col justify-between rounded-[20px] border border-ink/10 bg-white/60 p-7 hover:border-coral">
                    <span className="text-sm text-dim">
                      {s.count} questions · {info.durationMin} min · accès forfait
                    </span>
                    <div>
                      <h3 className="text-2xl font-semibold">{s.label}</h3>
                      <span className="mt-2 inline-block text-sm font-bold uppercase text-coral">🔒 Débloquer</span>
                    </div>
                  </Link>
                ) : (
                  <Link
                    key={s.id}
                    to="/entrainement/$epreuve/$serie"
                    params={{ epreuve, serie: s.id }}
                    className={`flex min-h-[180px] flex-col justify-between rounded-[20px] bg-ink p-7 text-cream hover:ring-2 hover:ring-coral ${next?.id === s.id ? "ring-2 ring-coral" : ""}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm text-muted">
                        {s.count} questions · {info.durationMin} min
                      </span>
                      {s.free ? (
                        <span className="rounded-full bg-coral px-3 py-1 text-xs font-bold uppercase text-white">Gratuit</span>
                      ) : next?.id === s.id ? (
                        <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase">Suggérée</span>
                      ) : null}
                    </div>
                    <div>
                      <h3 className="text-2xl font-semibold">{s.label}</h3>
                      <span className="mt-2 inline-block text-sm font-bold uppercase text-coral">Commencer ↗</span>
                    </div>
                  </Link>
                ),
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
