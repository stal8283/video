import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { signInHref, useSession } from "@/lib/store";
import { browserClient } from "@/lib/supabase.browser";

export const Route = createFileRoute("/nouveau-mot-de-passe")({
  head: () => ({ meta: [{ title: "Nouveau mot de passe — TCFreussi" }] }),
  component: NewPasswordPage,
});

function NewPasswordPage() {
  const { status, user } = useSession();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) return setError("Les deux mots de passe ne correspondent pas.");
    setState("busy");
    setError("");
    const sb = await browserClient();
    const res = await sb?.auth.updateUser({ password });
    if (!sb || res?.error) {
      setState("idle");
      return setError(
        res?.error?.code === "weak_password"
          ? "Mot de passe trop faible : au moins 8 caractères."
          : res?.error?.code === "same_password"
            ? "Choisissez un mot de passe différent de l'ancien."
            : "Impossible de changer le mot de passe. Reconnectez-vous puis réessayez.",
      );
    }
    setState("done");
  }

  return (
    <section className="hero-glow grid min-h-[70vh] place-items-center px-4 py-16">
      <div className="card-cream w-full max-w-md space-y-5 p-8 sm:p-10">
        <h1 className="text-3xl font-semibold">Nouveau mot de passe</h1>
        {status === "loading" ? (
          <p className="text-dim">Chargement…</p>
        ) : !user ? (
          <p className="text-dim">
            Ce lien a expiré. <Link to="/mot-de-passe-oublie" className="underline">Demandez-en un nouveau</Link> ou{" "}
            <a href={signInHref("/nouveau-mot-de-passe")} className="underline">connectez-vous</a>.
          </p>
        ) : state === "done" ? (
          <>
            <p className="text-dim">C&apos;est fait : votre mot de passe a été changé.</p>
            <Link to="/tableau-de-bord" className="btn btn-coral w-full">
              Aller au tableau de bord
            </Link>
          </>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <p className="text-dim">Compte : <strong>@{user.username}</strong></p>
            <input type="password" required minLength={8} maxLength={72} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-full border border-ink/15 bg-white px-5 py-3 outline-none focus:border-coral" placeholder="Nouveau mot de passe" aria-label="Nouveau mot de passe" />
            <input type="password" required minLength={8} maxLength={72} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="w-full rounded-full border border-ink/15 bg-white px-5 py-3 outline-none focus:border-coral" placeholder="Confirmer" aria-label="Confirmer le mot de passe" />
            {error && <p role="alert" className="text-sm text-coral-dark">{error}</p>}
            <button disabled={state === "busy"} className="btn btn-coral w-full">
              Enregistrer
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
