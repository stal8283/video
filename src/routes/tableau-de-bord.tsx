import { createFileRoute, Link } from "@tanstack/react-router";
import { EPREUVES, type Epreuve } from "@/lib/content";
import { cefrLevel, nclc, nclcLabel, SKILL_LABELS, SKILL_MAX, type Skill } from "@/lib/scoring";
import { PLAN_LABEL } from "@/lib/plans";
import { eoRemaining, signInHref, useAttempts, useHydrated, useSession } from "@/lib/store";

/** CEFR band for any skill (speaking is scored /20). */
function level(skill: Skill, score: number) {
  if (skill === "ee" || skill === "eo") return score >= 16 ? "C2" : score >= 14 ? "C1" : score >= 10 ? "B2" : score >= 6 ? "B1" : score >= 4 ? "A2" : "A1";
  return cefrLevel(score);
}

export const Route = createFileRoute("/tableau-de-bord")({ component: Dashboard });

function Dashboard() {
  const hydrated = useHydrated();
  const { status, user } = useSession();
  const attempts = useAttempts();

  if (!hydrated || status === "loading") return <div className="min-h-[60vh]" />;

  if (!user) {
    return (
      <section className="hero-glow grid min-h-[60vh] place-items-center px-4 text-center">
        <div>
          <h1 className="text-4xl font-semibold">Votre tableau de bord</h1>
          <p className="mt-4 text-muted">Connectez-vous pour enregistrer vos résultats et suivre votre progression.</p>
          <a href={signInHref()} className="btn btn-coral mt-8">
            Se connecter
          </a>
        </div>
      </section>
    );
  }

  const expires = user.planExpires ? new Date(user.planExpires) : null;
  const active = expires && expires > new Date();

  return (
    <>
      <section className="hero-glow">
        <div className="mx-auto flex max-w-[1500px] flex-col justify-between gap-6 px-4 py-16 sm:px-10 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Tableau de bord</p>
            <h1 className="mt-3 text-[40px] font-semibold sm:text-[54px]">Bonjour {user.name} 👋</h1>
          </div>
          <div className="card px-6 py-4">
            <p className="text-sm text-muted">Forfait</p>
            <p className="font-head text-xl font-semibold">
              {PLAN_LABEL[user.plan]}
              {active && <span className="ml-2 text-sm font-normal text-muted">jusqu&apos;au {expires!.toLocaleDateString("fr-FR")}</span>}
            </p>
            {user.pending.length > 0 && <p className="text-sm text-coral">Paiement en cours de vérification</p>}
            {user.admin && (
              <Link to="/admin" className="mt-1 block text-sm font-semibold text-coral underline">
                Paiements à valider →
              </Link>
            )}
            {!active && user.pending.length === 0 && (
              <Link to="/tarifs" className="text-sm font-semibold text-coral underline">
                Débloquer toutes les séries
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1500px] px-4 py-14 sm:px-10">
        <div className="grid gap-5 md:grid-cols-2">
          {(Object.keys(EPREUVES) as Epreuve[]).map((ep) => {
            const info = EPREUVES[ep];
            const mine = attempts.filter((a) => a.skill === info.skill);
            const best = mine.length ? Math.max(...mine.map((a) => a.score)) : null;
            const last = mine[0];
            const recent = mine.slice(0, 8).reverse();
            return (
              <div key={ep} className="card p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-muted">{SKILL_LABELS[info.skill]}</p>
                    <p className="mt-2 font-head text-5xl font-semibold">
                      {best ?? "0"}
                      <span className="text-xl text-muted">/699</span>
                    </p>
                    <p className="mt-1 text-sm text-muted">Meilleur score</p>
                  </div>
                  {best !== null && (
                    <div className="flex flex-col items-end gap-2">
                      <span className="rounded-full bg-coral px-3 py-1 text-sm font-bold text-white">{nclcLabel(nclc(info.skill, best))}</span>
                      <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold">{cefrLevel(best)}</span>
                    </div>
                  )}
                </div>
                {recent.length > 1 && (
                  <div className="mt-6 flex h-24 items-end gap-2" aria-label="Évolution des derniers scores">
                    {recent.map((a) => (
                      <div key={a.id} className="flex-1 rounded-t-md bg-coral/80" style={{ height: `${Math.max(4, (a.score / 699) * 100)}%` }} title={`${a.score}/699`} />
                    ))}
                  </div>
                )}
                <p className="mt-6 text-sm text-muted">
                  {mine.length} tentative{mine.length > 1 ? "s" : ""}
                  {last && ` · dernière : ${last.score}/699 (${last.seriesTitle})`}
                </p>
                <Link to="/entrainement/$epreuve" params={{ epreuve: ep }} className="btn btn-ghost mt-6">
                  {mine.length ? "Continuer" : "Commencer"}
                </Link>
              </div>
            );
          })}
          {(() => {
            const mine = attempts.filter((a) => a.skill === "eo");
            const best = mine.length ? Math.max(...mine.map((a) => a.score)) : null;
            const left = Math.max(0, eoRemaining(user));
            return (
              <div className="card p-8 md:col-span-2">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-muted">{SKILL_LABELS.eo} · examinatrice IA</p>
                    <p className="mt-2 font-head text-5xl font-semibold">
                      {best ?? "0"}
                      <span className="text-xl text-muted">/20</span>
                    </p>
                    <p className="mt-1 text-sm text-muted">Meilleure note · {left} simulation(s) restante(s)</p>
                  </div>
                  {best !== null && (
                    <div className="flex flex-col items-end gap-2">
                      <span className="rounded-full bg-coral px-3 py-1 text-sm font-bold text-white">{nclcLabel(nclc("eo", best))}</span>
                      <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold">{level("eo", best)}</span>
                    </div>
                  )}
                </div>
                <Link to="/expression-orale" className="btn btn-coral mt-6">
                  {mine.length ? "Nouvelle simulation" : "Passer l'oral"}
                </Link>
              </div>
            );
          })()}
        </div>

        <h2 className="mt-16 text-3xl font-semibold">Historique</h2>
        {attempts.length === 0 ? (
          <p className="mt-4 text-muted">
            Aucune tentative pour l&apos;instant.{" "}
            <Link to="/entrainement/$epreuve/$serie" params={{ epreuve: "comprehension-ecrite", serie: "serie-1" }} className="text-coral underline">
              Faites votre première série
            </Link>
            .
          </p>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead className="text-sm text-muted">
                <tr className="border-b border-white/10">
                  <th className="py-3 font-semibold">Date</th>
                  <th className="font-semibold">Épreuve</th>
                  <th className="font-semibold">Série</th>
                  <th className="font-semibold">Score</th>
                  <th className="font-semibold">Niveau</th>
                  <th className="font-semibold">Bonnes réponses</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((a) => (
                  <tr key={a.id} className="border-b border-white/5">
                    <td className="py-3">{new Date(a.date).toLocaleDateString("fr-FR")}</td>
                    <td>{SKILL_LABELS[a.skill]}</td>
                    <td>{a.seriesTitle}</td>
                    <td className="font-semibold">
                      {a.score}
                      <span className="text-muted">/{SKILL_MAX[a.skill]}</span>
                    </td>
                    <td>
                      {level(a.skill, a.score)} · {nclcLabel(nclc(a.skill, a.score))}
                    </td>
                    <td>{a.skill === "eo" ? "—" : `${a.correct}/${a.total}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
