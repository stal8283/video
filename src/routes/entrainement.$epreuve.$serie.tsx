import { createFileRoute, notFound } from "@tanstack/react-router";
import TestRunner from "@/components/TestRunner";
import { getSeries } from "@/lib/content";

export const Route = createFileRoute("/entrainement/$epreuve/$serie")({
  loader: ({ params }) => {
    if (!getSeries(params.epreuve, params.serie)) throw notFound();
  },
  component: SeriePage,
});

function SeriePage() {
  const { epreuve, serie } = Route.useParams();
  const series = getSeries(epreuve, serie)!;
  return <TestRunner key={`${epreuve}/${serie}`} series={series} epreuve={epreuve} />;
}
