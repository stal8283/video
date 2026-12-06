import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type { WritingCombination, WritingCorrection, WritingTask } from "@/lib/content";
import { countWords, nclcLabel } from "@/lib/scoring";
import { attemptSaved, refreshUser, signInHref, useSession } from "@/lib/store";

export const Route = createFileRoute("/expression-ecrite/$combo")({
  head: () => ({ meta: [{ title: "Expression écrite — TCFreussi" }] }),
  component: WritingSession,
});

const TOTAL_SEC = 60 * 60;

function fmt(sec: number) {
  const s = Math.max(0, sec);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function lengthState(t: WritingTask, words: number): "short" | "ok" | "long" {
  return words < t.minWords ? "short" : words > t.maxWords ? "long" : "ok";
}

const ERRORS: Record<string, string> = {
  plan_required: "Votre correction gratuite est utilisée. Choisissez un forfait pour faire corriger d'autres textes.",
  daily_limit: "Vous avez atteint la limite de corrections pour aujourd'hui. Réessayez demain.",
  ai_not_configured: "La correction par l'IA n'est pas encore activée sur ce site.",
  rate_limited: "Le correcteur est très sollicité. Réessayez dans une minute.",
  busy: "Une autre correction est en cours. Réessayez dans un instant.",
};

function readDraft(key: string): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "{}") as Record<string, string>;
  } catch {
    return {};
  }
}

function WritingSession() {
  const { combo } = Route.useParams();
  const { user, status } = useSession();
  const [data, setData] = useState<WritingCombination | null | undefined>(undefined);
  const [tab, setTab] = useState(0);
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [corrections, setCorrections] = useState<Record<string, WritingCorrection>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [started, setStarted] = useState(false);
  const [left, setLeft] = useState(TOTAL_SEC);
  const draftKey = `tcfreussi-ee-${combo}`;
  const loaded = useRef(false);

  useEffect(() => {
    fetch("/api/ee/combinations")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { combinations: WritingCombination[] }) => setData(d.combinations.find((c) => c.id === combo) ?? null))
      .catch(() => setData(null));
    setTexts(readDraft(draftKey));
    loaded.current = true;
  }, [combo, draftKey]);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(draftKey, JSON.stringify(texts));
    } catch {
      /* drafts are a convenience only */
    }
  }, [texts, draftKey]);

  useEffect(() => {
    if (!started) return;
    const id = setInterval(() => setLeft((l) => (l > 0 ? l - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [started]);

  if (data === undefined) return <p className="px-4 py-20 text-center text-muted">Chargement…</p>;
  if (data === null) {
    return (
      <p className="px-4 py-20 text-center text-muted">
        Combinaison introuvable.{" "}
        <Link to="/expression-ecrite" className="text-coral underline">
          Voir les combinaisons
        </Link>
      </p>
    );
  }

  const task = data.tasks[tab];
  const text = texts[task.id] ?? "";
  const words = countWords(text);
  const state = lengthState(task, words);
  const correction = corrections[task.id];
  const here = `/expression-ecrite/${combo}`;

  async function correct() {
    if (!user) {
      window.location.href = signInHref(here);
      return;
    }
    setBusy(task.id);
    setError("");
    const r = await fetch("/api/ee/correct", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ taskId: task.id, text, combination: combo }),
    }).catch(() => null);
    setBusy(null);
    if (!r?.ok) {
      const code = ((await r?.json().catch(() => null)) as { error?: string } | null)?.error ?? "";
      if (r?.status === 401) window.location.href = signInHref(here);
      setError(ERRORS[code] ?? "La correction n'a pas abouti. Réessayez dans un instant.");
      void refreshUser();
      return;
    }
    const c = (await r.json()) as WritingCorrection & { saved?: boolean };
    setCorrections((all) => ({ ...all, [task.id]: c }));
    if (c.saved) attemptSaved();
    void refreshUser();
  }

  const meter = { short: "bg-coral", ok: "bg-ok", long: "bg-coral" }[state];
  const pct = Math.min(100, (words / task.maxWords) * 100);

  return (
    <div className="mx-auto max-w-[1300px] px-4 py-8 sm:px-10">
      <div className="sticky top-[84px] z-30 -mx-4 mb-6 border-b border-white/10 bg-page/95 px-4 py-4 backdrop-blur sm:-mx-10 sm:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm text-muted">
              Expression écrite · {data.monthLabel} · {data.label}
            </p>
            <div className="mt-2 flex flex-wrap gap-2" role="tablist">
              {data.tasks.map((t, i) => {
                const w = countWords(texts[t.id] ?? "");
                const st = lengthState(t, w);
                return (
                  <button
                    key={t.id}
                    role="tab"
                    aria-selected={tab === i}
                    onClick={() => setTab(i)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === i ? "bg-coral text-white" : "bg-white/10 text-cream"}`}
                  >
                    Tâche {i + 1} · <span className={st === "ok" ? "" : "opacity-70"}>{w} mots</span>
                    {corrections[t.id] && <span className="ml-1">✓</span>}
                  </button>
                );
              })}
            </div>
          </div>
          {started ? (
            <div className={`rounded-full px-5 py-2 font-head text-xl font-semibold tabular-nums ${left <= 300 ? "bg-coral text-white" : "bg-raised-2"}`}>{fmt(left)}</div>
          ) : (
            <button className="btn btn-coral" onClick={() => setStarted(true)}>
              Lancer le chrono (60 min)
            </button>
          )}
        </div>
        {started && left === 0 && <p className="mt-2 text-sm text-coral">Temps écoulé : le jour J, la copie serait ramassée.</p>}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="card-cream h-fit p-6 sm:p-8">
          <p className="text-sm font-bold uppercase tracking-wide text-dim">{task.title}</p>
          <p className="mt-3 text-lg leading-relaxed">{task.consigne}</p>
          <p className="mt-4 text-sm font-semibold">
            {task.minWords} à {task.maxWords} mots
          </p>
          <p className="mt-2 text-xs text-dim">{task.origin}</p>
        </div>

        <div>
          <textarea
            value={text}
            onChange={(e) => setTexts((all) => ({ ...all, [task.id]: e.target.value }))}
            rows={14}
            maxLength={6000}
            spellCheck={false}
            lang="fr"
            aria-label={`Votre texte pour la ${task.title}`}
            placeholder="Écrivez votre texte ici…"
            className="w-full rounded-[16px] border border-white/15 bg-raised-2 p-5 text-lg leading-relaxed text-cream outline-none focus:border-coral"
          />
          <div className="mt-3 flex items-center gap-3">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
              <div className={`h-full rounded-full ${meter}`} style={{ width: `${pct}%` }} />
            </div>
            <span className="w-44 text-right text-sm text-muted">
              {words} mots · {state === "short" ? `encore ${task.minWords - words} minimum` : state === "long" ? "trop long" : "longueur correcte"}
            </span>
          </div>
          {error && (
            <p role="alert" className="mt-4 rounded-[14px] bg-coral/15 p-4 text-sm">
              {error}{" "}
              {error === ERRORS.plan_required && (
                <Link to="/tarifs" className="font-semibold text-coral underline">
                  Voir les forfaits
                </Link>
              )}
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <button className="btn btn-coral" disabled={!text.trim() || busy !== null || status === "loading"} onClick={correct}>
              {busy === task.id ? "Correction en cours…" : user ? "Corriger cette tâche" : "Se connecter pour corriger"}
            </button>
            {user && user.eeFreeLeft !== null && (
              <span className="text-sm text-muted">
                {user.eeFreeLeft > 0 ? `${user.eeFreeLeft} correction gratuite` : "Correction gratuite utilisée"} ·{" "}
                <Link to="/tarifs" className="text-coral underline">
                  forfaits
                </Link>
              </span>
            )}
          </div>
          <p className="mt-2 text-xs text-dim">Votre brouillon reste sur cet appareil jusqu&apos;à la correction.</p>
        </div>
      </div>

      {correction && (
        <section className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <div className="card-cream p-8">
            <p className="text-sm font-bold uppercase tracking-wide text-dim">Niveau CECR</p>
            <p className="font-head text-[64px] font-semibold leading-none">{correction.cecr}</p>
            <p className="mt-3 font-head text-3xl font-semibold">
              {correction.score}
              <span className="text-xl text-dim">/20</span>
            </p>
            <p className="mt-2 text-sm text-dim">
              {correction.wordCount} mots · Équivalent immigration : {nclcLabel(correction.nclc)}
            </p>
            <div className="mt-6 space-y-4">
              {correction.criteria.map((c) => (
                <div key={c.name}>
                  <div className="flex justify-between gap-3 text-sm font-semibold">
                    <span>{c.name}</span>
                    <span>
                      {c.score}/{c.max}
                    </span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-ink/10">
                    <div className="h-full rounded-full bg-ink" style={{ width: `${(c.score / c.max) * 100}%` }} />
                  </div>
                  <p className="mt-1 text-sm text-dim">{c.comment}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-5">
            <div className="card p-7">
              <h3 className="text-xl font-semibold">Points forts</h3>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-cream/90">
                {correction.strengths.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <h3 className="mt-6 text-xl font-semibold">À travailler en priorité</h3>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-cream/90">
                {correction.fixes.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
            <div className="card p-7">
              <h3 className="text-xl font-semibold">Version corrigée</h3>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-cream/90">{correction.correctedVersion}</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
