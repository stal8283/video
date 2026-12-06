import { createFileRoute, Link } from "@tanstack/react-router";
import { EPREUVES, type Epreuve } from "@/lib/content";
import { cefrLevel, levelFor, nclc, nclcLabel, SKILL_LABELS, SKILL_MAX } from "@/lib/scoring";
import { formatDzd, PLAN_LABEL } from "@/lib/plans";
import { eoRemaining, signInHref, useAttempts, useHydrated, useSession } from "@/lib/store";

const level = levelFor;

export const Route = createFileRoute("/tableau-de-bord")({
  head: () => ({ meta: [{ title: "Tableau de bord — TCFreussi" }] }),
  component: Dashboard,
});

const PAYMENT_STATUS = {
  pending: ["En vérification", "bg-coral/15 text-coral"],
  approved: ["Validé", "bg-ok/15 text-ok"],
  rejected: ["Refusé", "bg-white/10 text-muted"],
} as const;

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

  const pending = user.payments.filter((p) => p.status === "pending");
  const expires = user.planExpires ? new Date(user.planExpires) : null;
  const active = expires && expires > new Date();

  return (
    <>
      <section className="hero-glow">
        <div className="mx-auto flex max-w-[1500px] flex-col justify-between gap-6 px-4 py-16 sm:px-10 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Tableau de bord</p>
            <h1 className="mt-3 text-[40px] font-semibold sm:text-[54px]">Bonjour {user.name} 👋</h1>
            <p className="mt-2 text-muted">@{user.username}</p>
          </div>
          <div className="card px-6 py-4">
            <p className="text-sm text-muted">Forfait</p>
            <p className="font-head text-xl font-semibold">
              {PLAN_LABEL[user.plan]}
              {active && <span className="ml-2 text-sm font-normal text-muted">jusqu&apos;au {expires!.toLocaleDateString("fr-FR")}</span>}
            </p>
            {pending.length > 0 && <p className="text-sm text-coral">Paiement en cours de vérification</p>}
            {user.admin && (
              <Link to="/admin" className="mt-1 block text-sm font-semibold text-coral underline">
                Paiements à valider →
              </Link>
            )}
            {!active && pending.length === 0 && (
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
                    <p className="mt-1 text-sm text-muted">Meilleur score (estimation)</p>
                  </div>
                  {best !== null && (
                    <div className="flex flex-col items-end gap-2">
                      <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold">{cefrLevel(best)}</span>
                      <span className="rounded-full bg-coral px-3 py-1 text-sm font-bold text-white">{nclcLabel(nclc(info.skill, best))}</span>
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
          {(["ee", "eo"] as const).map((skill) => {
            const mine = attempts.filter((a) => a.skill === skill);
            const best = mine.length ? Math.max(...mine.map((a) => a.score)) : null;
            const left = eoRemaining(user);
            return (
              <div key={skill} className="card p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-muted">
                      {SKILL_LABELS[skill]} · {skill === "eo" ? "examinatrice IA" : "correction IA"}
                    </p>
                    <p className="mt-2 font-head text-5xl font-semibold">
                      {best ?? "0"}
                      <span className="text-xl text-muted">/20</span>
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      Meilleure note ·{" "}
                      {skill === "eo"
                        ? `${left} simulation(s) restante(s)`
                        : user.eeFreeLeft === null
                          ? "corrections incluses dans votre forfait"
                          : `${user.eeFreeLeft} correction(s) gratuite(s)`}
                    </p>
                  </div>
                  {best !== null && (
                    <div className="flex flex-col items-end gap-2">
                      <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold">{level(skill, best)}</span>
                      <span className="rounded-full bg-coral px-3 py-1 text-sm font-bold text-white">{nclcLabel(nclc(skill, best))}</span>
                    </div>
                  )}
                </div>
                <Link to={skill === "eo" ? "/expression-orale" : "/expression-ecrite"} className="btn btn-coral mt-6">
                  {skill === "eo" ? (mine.length ? "Nouvelle simulation" : "Passer l'oral") : mine.length ? "Nouvelle combinaison" : "Écrire un texte"}
                </Link>
              </div>
            );
          })}
        </div>

        <h2 className="mt-16 text-3xl font-semibold">Historique</h2>
        {attempts.length === 0 ? (
          <p className="mt-4 text-muted">
            Aucune tentative pour l&apos;instant.{" "}
            <Link to="/entrainement/$epreuve/$serie" params={{ epreuve: "comprehension-ecrite", serie: "septembre-2026" }} className="text-coral underline">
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
                    <td>{a.skill === "eo" || a.skill === "ee" ? "—" : `${a.correct}/${a.total}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-16 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="text-3xl font-semibold">Mes paiements</h2>
            {user.payments.length === 0 ? (
              <p className="mt-4 text-muted">
                Aucun paiement.{" "}
                <Link to="/tarifs" className="text-coral underline">
                  Voir les forfaits
                </Link>
              </p>
            ) : (
              <ul className="mt-6 space-y-3">
                {user.payments.map((p) => (
                  <li key={p.id} className="card flex flex-wrap items-center justify-between gap-3 px-6 py-4">
                    <div>
                      <p className="font-semibold">
                        {PLAN_LABEL[p.plan]} · {formatDzd(p.amount_dzd)}
                      </p>
                      <p className="text-sm text-muted">
                        {p.method === "baridimob" ? "BaridiMob" : "CCP"} · réf. {p.reference} · {new Date(p.created_at).toLocaleDateString("fr-FR")}
                      </p>
                      {p.status === "rejected" && p.admin_note && <p className="mt-1 text-sm text-coral">Motif : {p.admin_note}</p>}
                    </div>
                    <span className={`rounded-full px-3 py-1 text-sm font-bold ${PAYMENT_STATUS[p.status][1]}`}>{PAYMENT_STATUS[p.status][0]}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <h2 className="text-3xl font-semibold">Mon compte</h2>
            <dl className="card mt-6 space-y-3 p-6 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Nom d&apos;utilisateur</dt>
                <dd className="font-semibold">@{user.username}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">E-mail</dt>
                <dd className="break-all text-right font-semibold">{user.email}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Connexion</dt>
                <dd className="font-semibold">{user.provider === "google" ? "Google" : "E-mail et mot de passe"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Membre depuis</dt>
                <dd className="font-semibold">{new Date(user.createdAt).toLocaleDateString("fr-FR")}</dd>
              </div>
              <div className="pt-2">
                <Link to="/nouveau-mot-de-passe" className="font-semibold text-coral underline">
                  {user.provider === "google" ? "Ajouter un mot de passe" : "Changer mon mot de passe"}
                </Link>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
