import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import TestRunner from "@/components/TestRunner";
import { EPREUVES, isEpreuve, type PublicSeries } from "@/lib/content";
import { signInHref, useSession } from "@/lib/store";

export const Route = createFileRoute("/entrainement/$epreuve/$serie")({
  loader: ({ params }) => {
    if (!isEpreuve(params.epreuve)) throw notFound();
    return { epreuve: params.epreuve };
  },
  component: SeriePage,
});

type Load = { state: "loading" } | { state: "ok"; series: PublicSeries } | { state: "locked" } | { state: "missing" } | { state: "error" };

function SeriePage() {
  const { epreuve } = Route.useLoaderData();
  const { serie } = Route.useParams();
  const { user, status } = useSession();
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const skill = EPREUVES[epreuve].skill;

  useEffect(() => {
    if (status === "loading") return;
    let live = true;
    fetch(`/api/series?skill=${skill}&id=${encodeURIComponent(serie)}`)
      .then(async (r) => {
        if (!live) return;
        if (r.status === 402) return setLoad({ state: "locked" });
        if (r.status === 404) return setLoad({ state: "missing" });
        if (!r.ok) return setLoad({ state: "error" });
        setLoad({ state: "ok", series: ((await r.json()) as { series: PublicSeries }).series });
      })
      .catch(() => live && setLoad({ state: "error" }));
    return () => {
      live = false;
    };
  }, [skill, serie, status, user?.id]);

  if (load.state === "ok") return <TestRunner key={`${epreuve}/${serie}`} series={load.series} epreuve={epreuve} />;

  return (
    <section className="grid min-h-[60vh] place-items-center px-4 text-center">
      <div className="max-w-lg">
        {load.state === "loading" && <p className="text-muted">Chargement de la série…</p>}
        {load.state === "locked" && (
          <>
            <h1 className="text-3xl font-semibold">Série réservée aux forfaits</h1>
            <p className="mt-4 text-muted">La première série est gratuite. Les séries suivantes s&apos;ouvrent avec un forfait actif.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {!user && (
                <a href={signInHref(`/entrainement/${epreuve}/${serie}`)} className="btn btn-ghost">
                  Se connecter
                </a>
              )}
              <Link to="/tarifs" className="btn btn-coral">
                Voir les forfaits
              </Link>
            </div>
          </>
        )}
        {load.state === "missing" && <p className="text-muted">Cette série n&apos;existe pas.</p>}
        {load.state === "error" && <p className="text-coral">La série n&apos;a pas pu être chargée. Réessayez dans un instant.</p>}
      </div>
    </section>
  );
}
