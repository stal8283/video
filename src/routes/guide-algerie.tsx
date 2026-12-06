import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/guide-algerie")({
  head: () => ({
    meta: [
      { title: "Passer le TCF Canada en Algérie — TCFreussi" },
      { name: "description", content: "Centres de l'Institut français, inscription IFAL, droits d'examen en dinars, arnaques à éviter et déroulé du jour J." },
    ],
  }),
  component: Guide,
});

function Guide() {
  return (
    <>
      <section className="hero-glow">
        <div className="mx-auto max-w-[1100px] px-4 py-20 sm:px-10">
          <p className="eyebrow">Guide gratuit</p>
          <h1 className="mt-4 text-[40px] font-semibold leading-[1.05] sm:text-[58px]">Passer le TCF Canada en Algérie</h1>
          <p className="mt-6 max-w-2xl text-lg text-cream/90">
            Ce qu&apos;il faut savoir avant de réserver votre session. Informations à revérifier auprès de l&apos;Institut français d&apos;Algérie avant toute
            démarche.
          </p>
        </div>
      </section>
      <section className="bg-cream text-ink">
        <div className="mx-auto max-w-[1100px] space-y-5 px-4 py-16 leading-relaxed sm:px-10">
          <article className="rounded-[20px] border border-ink/10 bg-white p-7">
            <h2 className="text-2xl font-semibold">Où passer l&apos;examen</h2>
            <p className="mt-2">
              En Algérie, le TCF est organisé par l&apos;Institut français d&apos;Algérie, dans cinq centres :{" "}
              <strong>Alger, Oran, Constantine, Annaba et Tlemcen</strong>. Aucune école privée n&apos;est habilitée à faire passer le TCF Canada.
            </p>
          </article>
          <article className="rounded-[20px] border border-ink/10 bg-white p-7">
            <h2 className="text-2xl font-semibold">Comment s&apos;inscrire</h2>
            <p className="mt-2">
              L&apos;inscription se fait <strong>uniquement en ligne</strong>, sur la plateforme IFAL de VFS Global (forms.vfsglobal.com.dz/IFAL), accessible depuis
              le site officiel <strong>if-algerie.com</strong>. La réservation en ligne est gratuite ; les droits d&apos;examen se paient au centre, en dinars. Les
              sessions ouvrent par vagues, sans calendrier annuel fixe, et les places partent en quelques heures : surveillez la plateforme et les pages
              officielles de l&apos;Institut français.
            </p>
            <p className="mt-3">
              Les guides 2026 situent les droits d&apos;examen du TCF Canada entre <strong>35 000 et 40 000 DA</strong> selon le centre. Confirmez le tarif exact
              auprès de votre centre avant de vous déplacer.
            </p>
          </article>
          <article className="rounded-[20px] border-2 border-coral bg-white p-7">
            <h2 className="text-2xl font-semibold text-coral-dark">Attention aux arnaques</h2>
            <p className="mt-2">
              <strong>Une place au TCF se réserve, elle ne s&apos;achète pas.</strong> Personne — ni intermédiaire, ni page Facebook, ni « agent » — ne peut vous
              vendre une place en dehors de la plateforme IFAL. Méfiez-vous aussi des sites qui imitent l&apos;Institut français : l&apos;adresse officielle est{" "}
              <strong>if-algerie.com</strong> (le site if-algerie.fr a été signalé comme frauduleux).
            </p>
          </article>
          <article className="rounded-[20px] border border-ink/10 bg-white p-7">
            <h2 className="text-2xl font-semibold">Le jour J, à quoi s&apos;attendre</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>Les quatre épreuves le même jour : 2 h 47 au total, dans l&apos;ordre écoute, lecture, écrit, oral.</li>
              <li>Compréhension orale : 39 questions en 35 minutes, chaque document diffusé une seule fois.</li>
              <li>Compréhension écrite : 39 questions en 60 minutes. Expression écrite : 3 tâches en 60 minutes.</li>
              <li>
                Expression orale : 12 minutes en face à face avec un examinateur, seul dans la salle, enregistrée — tâche 1 (2 min), tâche 2 (2 min de
                préparation puis 3 min 30), tâche 3 (4 min 30).
              </li>
              <li>Résultats sous environ 15 jours ouvrables, attestation valable 2 ans.</li>
              <li>
                Depuis les sessions de septembre 2026, la recorrection des épreuves d&apos;expression est suspendue pour environ un an : la note obtenue est
                définitive. Raison de plus pour arriver entraîné.
              </li>
            </ul>
          </article>
          <article className="rounded-[20px] border border-ink/10 bg-white p-7">
            <h2 className="text-2xl font-semibold">Niveau CECR et NCLC</h2>
            <p className="mt-2">
              Les résultats du TCF sont donnés en niveaux CECR (grille de France Éducation international). Pour l&apos;immigration (Entrée express), IRCC les convertit
              en NCLC. Attention : <strong>B2 ne veut pas dire NCLC 7</strong>. En compréhension orale par exemple, B2 couvre les NCLC 6 et 7 : seul le score
              exact (458 et plus à l&apos;écoute, 453 et plus en lecture, 10/20 et plus à l&apos;écrit et à l&apos;oral) prouve le NCLC 7.
            </p>
            <Link to="/" hash="nclc" className="mt-4 inline-block font-semibold text-coral underline">
              Calculer mon NCLC
            </Link>
          </article>
        </div>
      </section>
    </>
  );
}
