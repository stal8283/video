import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import MockExam from "@/components/mock/MockExam";

export const Route = createFileRoute("/examen-blanc")({
  head: () => ({
    meta: [
      { title: "Examen blanc complet — TCFreussi" },
      { name: "description", content: "Le TCF Canada complet en conditions réelles : 2 h 47, les 4 épreuves enchaînées, de la convocation au verdict." },
    ],
  }),
  component: MockExamPage,
});

function MockExamPage() {
  return (
    <ClientOnly fallback={<div className="min-h-[80vh]" />}>
      <MockExam />
    </ClientOnly>
  );
}
