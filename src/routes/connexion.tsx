import { createFileRoute } from "@tanstack/react-router";
import { signInHref } from "@/lib/store";

export const Route = createFileRoute("/connexion")({
  validateSearch: (search: Record<string, unknown>): { next?: string; erreur?: string } => ({
    next: typeof search.next === "string" ? search.next : undefined,
    erreur: typeof search.erreur === "string" || typeof search.erreur === "number" ? String(search.erreur) : undefined,
  }),
  head: () => ({ meta: [{ title: "Connexion — TCFreussi" }] }),
  component: ConnexionPage,
});

function ConnexionPage() {
  const { next, erreur } = Route.useSearch();
  const safeNext = next && /^\/(?![/\\])/.test(next) ? next : "/tableau-de-bord";
  return (
    <section className="hero-glow grid min-h-[70vh] place-items-center px-4 py-20">
      <div className="card-cream w-full max-w-md space-y-5 p-8 sm:p-10">
        <h1 className="text-3xl font-semibold">Accéder à mon espace</h1>
        <p className="text-dim">
          La connexion passe par Whop : créez un compte gratuit avec votre e-mail, ou connectez-vous si vous en avez déjà un.
        </p>
        {erreur && (
          <p role="alert" className="rounded-2xl bg-coral/10 px-4 py-3 text-sm text-coral-dark">
            La connexion n&apos;a pas abouti. Réessayez.
          </p>
        )}
        <a href={signInHref(safeNext)} className="btn btn-coral w-full">
          Continuer avec Whop
        </a>
        <ul className="space-y-2 text-sm text-dim">
          <li>• Vos résultats et votre forfait vous suivent sur tous vos appareils.</li>
          <li>• Une simulation d&apos;expression orale offerte à l&apos;inscription.</li>
        </ul>
      </div>
    </section>
  );
}
