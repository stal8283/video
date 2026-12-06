import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { signIn } from "@/lib/store";

export const Route = createFileRoute("/connexion")({
  validateSearch: (search: Record<string, unknown>): { next?: string } => ({
    next: typeof search.next === "string" ? search.next : undefined,
  }),
  component: ConnexionPage,
});

function LoginForm() {
  const navigate = useNavigate();
  const next = Route.useSearch().next || "/tableau-de-bord";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    // Demo sign-in: stores the profile locally. Replace with Clerk / Auth.js in production.
    signIn({ name: name.trim() || email.split("@")[0], email: email.trim(), plan: "gratuit" });
    navigate({ href: next.startsWith("/") && !next.startsWith("//") ? next : "/tableau-de-bord" });
  }

  return (
    <form onSubmit={submit} className="card-cream w-full max-w-md space-y-5 p-8 sm:p-10">
      <h1 className="text-3xl font-semibold">Créer mon espace</h1>
      <p className="text-dim">Entrez votre e-mail : nous créons votre compte ou vous reconnectons.</p>
      <label className="block">
        <span className="mb-2 block text-sm font-bold uppercase tracking-wide text-dim">Prénom</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-full border border-ink/15 bg-white px-5 py-3 outline-none focus:border-coral"
          placeholder="Amina"
        />
      </label>
      <label className="block">
        <span className="mb-2 block text-sm font-bold uppercase tracking-wide text-dim">Adresse e-mail</span>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-full border border-ink/15 bg-white px-5 py-3 outline-none focus:border-coral"
          placeholder="vous@exemple.com"
        />
      </label>
      <button className="btn btn-coral w-full">Continuer</button>
      <p className="text-center text-xs text-dim">Mode démo : aucune donnée n&apos;est envoyée, tout reste dans votre navigateur.</p>
    </form>
  );
}

function ConnexionPage() {
  return (
    <section className="hero-glow grid min-h-[70vh] place-items-center px-4 py-20">
      <LoginForm />
    </section>
  );
}
