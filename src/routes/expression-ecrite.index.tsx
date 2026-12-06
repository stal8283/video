import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { WritingCombination } from "@/lib/content";

export const Route = createFileRoute("/expression-ecrite/")({
  head: () => ({ meta: [{ title: "Expression écrite — TCFreussi" }] }),
  component: WritingHome,
});

function WritingHome() {
  const [combos, setCombos] = useState<WritingCombination[] | null>(null);
  useEffect(() => {
    fetch("/api/ee/combinations")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { combinations: WritingCombination[] }) => setCombos(d.combinations))
      .catch(() => setCombos([]));
  }, []);

  const months = combos ? [...new Set(combos.map((c) => c.monthLabel))] : [];

  return (
    <>
      <section className="hero-glow">
        <div className="mx-auto max-w-[1500px] px-4 py-20 sm:px-10">
          <p className="eyebrow">TCF Canada · 3 tâches · 60 min · /20</p>
          <h1 className="mt-4 text-[40px] font-semibold leading-[1.05] sm:text-[63px]">Expression écrite</h1>
          <p className="mt-6 max-w-2xl text-lg text-cream/90 sm:text-[22px]">
            Chaque mois, des combinaisons complètes, comme le jour J : un message (60 à 120 mots), un récit ou commentaire (120 à 150 mots) et un texte argumenté
            (120 à 180 mots). Correction par critère, note /20 et version corrigée.
          </p>
        </div>
      </section>
      <section className="bg-cream text-ink">
        <div className="mx-auto max-w-[1500px] px-4 py-16 sm:px-10">
          {!combos ? (
            <p className="text-dim">Chargement…</p>
          ) : (
            months.map((m) => (
              <div key={m} className="mb-12">
                <h2 className="text-3xl font-semibold">{m}</h2>
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {combos
                    .filter((c) => c.monthLabel === m)
                    .map((c) => (
                      <Link
                        key={c.id}
                        to="/expression-ecrite/$combo"
                        params={{ combo: c.id }}
                        className="flex min-h-[200px] flex-col justify-between rounded-[20px] bg-ink p-7 text-cream hover:ring-2 hover:ring-coral"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm text-muted">3 tâches · 60 min</span>
                          {c.isNew && <span className="rounded-full bg-coral px-3 py-1 text-xs font-bold uppercase text-white">Nouveau</span>}
                        </div>
                        <div>
                          <h3 className="text-2xl font-semibold">{c.label}</h3>
                          <p className="mt-2 line-clamp-2 text-sm text-muted">{c.tasks[0]?.consigne}</p>
                          <span className="mt-3 inline-block text-sm font-bold uppercase text-coral">Commencer ↗</span>
                        </div>
                      </Link>
                    ))}
                </div>
              </div>
            ))
          )}
          <p className="text-sm text-dim">
            Les combinaisons de septembre à décembre 2026 sont des sujets d&apos;entraînement originaux « type examen ». La combinaison de juillet 2026 reprend
            des sujets rapportés par des candidats : ce ne sont pas des sujets officiels.
          </p>
        </div>
      </section>
    </>
  );
}
