import { notFound } from "next/navigation";
import TestRunner from "@/components/TestRunner";
import { getSeries, SERIES, type Epreuve } from "@/lib/content";

export function generateStaticParams() {
  return (Object.keys(SERIES) as Epreuve[]).flatMap((epreuve) => SERIES[epreuve].map((s) => ({ epreuve, serie: s.slug })));
}

export default async function SeriePage({ params }: { params: Promise<{ epreuve: string; serie: string }> }) {
  const { epreuve, serie } = await params;
  const series = getSeries(epreuve, serie);
  if (!series) notFound();
  return <TestRunner series={series} epreuve={epreuve} />;
}
