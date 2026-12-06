import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import Examiner from "@/components/eo/Examiner";

export const Route = createFileRoute("/expression-orale")({
  head: () => ({ meta: [{ title: "Expression orale · Examinatrice IA | TCFreussi" }] }),
  component: ExpressionOrale,
});

function ExpressionOrale() {
  return (
    <section className="hero-glow min-h-[80vh]">
      <ClientOnly fallback={<div className="min-h-[80vh]" />}>
        <Examiner />
      </ClientOnly>
    </section>
  );
}
