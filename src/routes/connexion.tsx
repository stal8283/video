import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { refreshUser, useSession } from "@/lib/store";
import { browserClient, callbackUrl } from "@/lib/supabase.browser";

type Mode = "login" | "signup";

export const Route = createFileRoute("/connexion")({
  validateSearch: (search: Record<string, unknown>): { next?: string; erreur?: string; mode?: Mode } => ({
    next: typeof search.next === "string" ? search.next : undefined,
    erreur: typeof search.erreur === "string" ? search.erreur : undefined,
    mode: search.mode === "signup" ? "signup" : undefined,
  }),
  head: () => ({ meta: [{ title: "Connexion — TCFreussi" }] }),
  component: ConnexionPage,
});

const MESSAGES: Record<string, string> = {
  invalid_credentials: "Identifiant ou mot de passe incorrect.",
  email_not_confirmed: "Confirmez d'abord votre adresse e-mail : ouvrez le lien que nous vous avons envoyé.",
  user_already_exists: "Un compte existe déjà avec cette adresse. Connectez-vous.",
  email_exists: "Un compte existe déjà avec cette adresse. Connectez-vous.",
  weak_password: "Mot de passe trop faible : au moins 8 caractères, en mélangeant lettres et chiffres.",
  rate_limited: "Trop de tentatives. Patientez quelques minutes.",
  over_email_send_rate_limit: "Trop d'e-mails envoyés. Patientez quelques minutes.",
  over_request_rate_limit: "Trop de tentatives. Patientez quelques minutes.",
  username_taken: "Ce nom d'utilisateur est déjà pris.",
  lien: "Ce lien a expiré ou a déjà été utilisé. Reconnectez-vous ou demandez un nouveau lien.",
  not_configured: "La connexion n'est pas encore activée sur ce site.",
};
const message = (code?: string) => (code ? (MESSAGES[code] ?? "Une erreur est survenue. Réessayez.") : "");

const input = "w-full rounded-full border border-ink/15 bg-white px-5 py-3 outline-none focus:border-coral";
const label = "mb-2 block text-sm font-bold uppercase tracking-wide text-dim";

function safeNext(next?: string) {
  return next && /^\/(?![/\\])/.test(next) ? next : "/tableau-de-bord";
}

function GoogleButton({ next }: { next: string }) {
  const [busy, setBusy] = useState(false);
  async function go() {
    setBusy(true);
    const sb = await browserClient();
    if (!sb) return setBusy(false);
    const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: callbackUrl(next) } });
    if (error) setBusy(false);
  }
  return (
    <button type="button" onClick={go} disabled={busy} className="btn w-full whitespace-nowrap border border-ink/15 bg-white !text-sm text-ink hover:border-coral sm:!text-base">
      <svg aria-hidden viewBox="0 0 24 24" className="mr-2 h-5 w-5">
        <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z" />
        <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
        <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z" />
        <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
      </svg>
      {busy ? "Redirection…" : "Continuer avec Google"}
    </button>
  );
}

function LoginForm({ next }: { next: string }) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const id = identifier.trim();
    let code: string | undefined;
    if (id.includes("@")) {
      const sb = await browserClient();
      if (!sb) code = "not_configured";
      else {
        const { error: err } = await sb.auth.signInWithPassword({ email: id, password });
        code = err ? (err.code ?? "invalid_credentials") : undefined;
      }
    } else {
      const r = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ username: id, password }),
      }).catch(() => null);
      code = r?.ok ? undefined : ((await r?.json().catch(() => null))?.error ?? "server_error");
    }
    if (code) {
      setBusy(false);
      return setError(message(code));
    }
    await refreshUser();
    window.location.href = next;
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block">
        <span className={label}>E-mail ou nom d&apos;utilisateur</span>
        <input className={input} required autoComplete="username" value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="vous@exemple.com" />
      </label>
      <label className="block">
        <span className={label}>Mot de passe</span>
        <input className={input} type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error && (
        <p role="alert" className="rounded-2xl bg-coral/10 px-4 py-3 text-sm text-coral-dark">
          {error}
        </p>
      )}
      <button disabled={busy} className="btn btn-coral w-full">
        {busy ? "Connexion…" : "Se connecter"}
      </button>
      <p className="text-center text-sm">
        <Link to="/mot-de-passe-oublie" className="text-dim underline hover:text-coral">
          Mot de passe oublié ?
        </Link>
      </p>
    </form>
  );
}

function SignupForm({ next }: { next: string }) {
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [available, setAvailable] = useState<boolean | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const u = username.trim().toLowerCase();
  const formatOk = /^[a-z0-9_.]{3,24}$/.test(u);

  useEffect(() => {
    setAvailable(null);
    if (!formatOk) return;
    const t = setTimeout(() => {
      fetch(`/api/auth/username?u=${encodeURIComponent(u)}`)
        .then((r) => r.json())
        .then((d: { available: boolean }) => setAvailable(d.available))
        .catch(() => {});
    }, 350);
    return () => clearTimeout(t);
  }, [u, formatOk]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!formatOk) return setError("Nom d'utilisateur : 3 à 24 caractères, lettres minuscules, chiffres, « . » ou « _ ».");
    if (available === false) return setError(message("username_taken"));
    setBusy(true);
    setError("");
    const sb = await browserClient();
    if (!sb) {
      setBusy(false);
      return setError(message("not_configured"));
    }
    const { data, error: err } = await sb.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { username: u, full_name: fullName.trim() }, emailRedirectTo: callbackUrl(next) },
    });
    setBusy(false);
    if (err) return setError(message(err.code ?? "server_error"));
    // With email confirmation on, Supabase returns no session (and, for privacy, the same answer
    // when the address is already registered).
    if (data.session) {
      await refreshUser();
      window.location.href = next;
    } else setSent(true);
  }

  if (sent) {
    return (
      <div className="space-y-3 text-center">
        <p className="text-4xl">📬</p>
        <h2 className="text-2xl font-semibold">Vérifiez votre boîte mail</h2>
        <p className="text-dim">
          Nous avons envoyé un lien de confirmation à <strong>{email}</strong>. Ouvrez-le pour activer votre compte (pensez aux spams).
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block">
        <span className={label}>Prénom et nom</span>
        <input className={input} autoComplete="name" value={fullName} maxLength={80} onChange={(e) => setFullName(e.target.value)} placeholder="Amina Benali" />
      </label>
      <label className="block">
        <span className={label}>Nom d&apos;utilisateur</span>
        <input
          className={input}
          required
          autoComplete="username"
          value={username}
          maxLength={24}
          onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ""))}
          placeholder="amina.b"
          aria-describedby="username-hint"
        />
        <span id="username-hint" className="mt-1 block px-2 text-xs text-dim">
          {!u ? "Lettres minuscules, chiffres, « . » ou « _ »." : !formatOk ? "3 à 24 caractères : a-z, 0-9, « . » ou « _ »." : available === null ? "Vérification…" : available ? "✓ Disponible" : "✗ Déjà pris"}
        </span>
      </label>
      <label className="block">
        <span className={label}>Adresse e-mail</span>
        <input className={input} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.com" />
      </label>
      <label className="block">
        <span className={label}>Mot de passe</span>
        <input className={input} type="password" required minLength={8} maxLength={72} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <span className="mt-1 block px-2 text-xs text-dim">8 caractères minimum.</span>
      </label>
      {error && (
        <p role="alert" className="rounded-2xl bg-coral/10 px-4 py-3 text-sm text-coral-dark">
          {error}
        </p>
      )}
      <button disabled={busy} className="btn btn-coral w-full">
        {busy ? "Création…" : "Créer mon compte"}
      </button>
    </form>
  );
}

function ConnexionPage() {
  const search = Route.useSearch();
  const next = safeNext(search.next);
  const [mode, setMode] = useState<Mode>(search.mode ?? "login");
  const { user, configured } = useSession();

  useEffect(() => {
    if (user) window.location.replace(next);
  }, [user, next]);

  return (
    <section className="hero-glow grid min-h-[70vh] place-items-center px-4 py-16">
      <div className="card-cream w-full max-w-md space-y-6 p-8 sm:p-10">
        <div className="grid grid-cols-2 rounded-full bg-ink/5 p-1" role="tablist">
          {(["login", "signup"] as const).map((m) => (
            <button
              key={m}
              role="tab"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              className={`rounded-full px-2 py-2.5 text-xs font-bold uppercase tracking-wide sm:text-sm ${mode === m ? "bg-coral text-white" : "text-dim"}`}
            >
              {m === "login" ? "Se connecter" : "Créer un compte"}
            </button>
          ))}
        </div>
        <h1 className="text-3xl font-semibold">{mode === "login" ? "Bon retour 👋" : "Votre espace de préparation"}</h1>
        {search.erreur && (
          <p role="alert" className="rounded-2xl bg-coral/10 px-4 py-3 text-sm text-coral-dark">
            {message(search.erreur)}
          </p>
        )}
        {!configured && <p className="rounded-2xl bg-coral/10 px-4 py-3 text-sm text-coral-dark">{message("not_configured")}</p>}
        <GoogleButton next={next} />
        <div className="flex items-center gap-3 text-xs font-bold uppercase text-dim">
          <span className="h-px flex-1 bg-ink/10" /> ou <span className="h-px flex-1 bg-ink/10" />
        </div>
        {mode === "login" ? <LoginForm next={next} /> : <SignupForm next={next} />}
      </div>
    </section>
  );
}
