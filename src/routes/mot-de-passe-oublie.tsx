import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { browserClient, callbackUrl } from "@/lib/supabase.browser";

export const Route = createFileRoute("/mot-de-passe-oublie")({
  head: () => ({ meta: [{ title: "Mot de passe oublié — TCFreussi" }] }),
  component: ForgotPage,
});

function ForgotPage() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "sent" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("busy");
    const sb = await browserClient();
    const res = await sb?.auth.resetPasswordForEmail(email.trim(), { redirectTo: callbackUrl("/nouveau-mot-de-passe") });
    // Same message whether or not the address has an account.
    setState(!sb || res?.error?.status === 429 ? "error" : "sent");
  }

  return (
    <section className="hero-glow grid min-h-[70vh] place-items-center px-4 py-16">
      <div className="card-cream w-full max-w-md space-y-5 p-8 sm:p-10">
        <h1 className="text-3xl font-semibold">Mot de passe oublié</h1>
        {state === "sent" ? (
          <p className="text-dim">
            Si un compte existe pour <strong>{email}</strong>, un lien pour choisir un nouveau mot de passe vient d&apos;être envoyé. Il est valable une heure.
          </p>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <p className="text-dim">Indiquez l&apos;adresse e-mail de votre compte : nous vous envoyons un lien de réinitialisation.</p>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-full border border-ink/15 bg-white px-5 py-3 outline-none focus:border-coral"
              placeholder="vous@exemple.com"
            />
            {state === "error" && <p className="text-sm text-coral-dark">Trop de demandes ou service indisponible. Réessayez dans quelques minutes.</p>}
            <button disabled={state === "busy"} className="btn btn-coral w-full">
              Envoyer le lien
            </button>
          </form>
        )}
        <Link to="/connexion" className="block text-center text-sm text-dim underline">
          Retour à la connexion
        </Link>
      </div>
    </section>
  );
}
