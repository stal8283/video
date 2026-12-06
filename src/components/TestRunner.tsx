import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Epreuve, GradeResult, PublicItem, PublicSeries } from "@/lib/content";
import { MAX_SCORE, nclcLabel } from "@/lib/scoring";
import { attemptSaved, signInHref, useUser } from "@/lib/store";

type Phase = "intro" | "running" | "grading" | "done";
const LETTERS = ["A", "B", "C", "D"];

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// ── Listening documents, read aloud by the browser until recorded audio is hosted ──

const FEMALE = /am[ée]lie|audrey|aur[ée]lie|julie|marie|c[ée]line|l[ée]a\b|denise|hortense|sylvie|virginie|chantal|sabina|female|femme|vivienne|eloise|jos[ée]phine|brigitte/i;
const MALE = /thomas|daniel|henri|paul|nicolas|claude|antoine|jean|mathieu|guillaume|r[ée]my|alain|male\b|homme|f[ée]lix|gerard|g[ée]rard/i;

function frenchVoices() {
  const all = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("fr"));
  const female = all.find((v) => FEMALE.test(v.name));
  const male = all.find((v) => MALE.test(v.name) && v !== female);
  return { female: female ?? all[0], male: male ?? all.find((v) => v !== female) ?? all[0], distinct: Boolean(female && male) };
}

/** Splits a dialogue ("— … — …") into turns and alternates two voices, starting with `firstVoice`. */
function speakDocument(item: PublicItem, onEnd: () => void) {
  const synth = window.speechSynthesis;
  const text = item.speech ?? "";
  const turns = text.includes("— ") ? text.split(/\s*—\s+/).map((t) => t.trim()).filter(Boolean) : [text];
  const twoVoices = turns.length > 1;
  const { female, male, distinct } = frenchVoices();
  let womanSpeaks = item.firstVoice !== "homme";
  synth.cancel();
  turns.forEach((t, i) => {
    const u = new SpeechSynthesisUtterance(t);
    u.lang = "fr-FR";
    u.rate = 0.95;
    const voice = twoVoices ? (womanSpeaks ? female : male) : female;
    if (voice) u.voice = voice;
    // Same engine voice for both speakers: change the pitch so the two people stay distinct.
    if (twoVoices && !distinct) u.pitch = womanSpeaks ? 1.2 : 0.8;
    if (i === turns.length - 1) {
      u.onend = onEnd;
      u.onerror = onEnd;
    }
    synth.speak(u);
    womanSpeaks = !womanSpeaks;
  });
}

/**
 * Reading / listening test. Inside the full mock (`mock`) it starts at once, without the intro,
 * and hands the graded result back instead of showing it.
 */
export default function TestRunner({
  series,
  epreuve,
  mock,
}: {
  series: PublicSeries;
  epreuve: Epreuve;
  mock?: { onDone: (r: GradeResult) => void };
}) {
  const user = useUser();
  const isOral = series.skill === "co";
  const n = series.items.length;
  const [phase, setPhase] = useState<Phase>(mock ? "running" : "intro");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => Array(n).fill(null));
  const [remaining, setRemaining] = useState(series.durationMin * 60);
  const [played, setPlayed] = useState<boolean[]>(() => Array(n).fill(false));
  const [speaking, setSpeaking] = useState(false);
  const [result, setResult] = useState<GradeResult | null>(null);
  const [error, setError] = useState("");
  const startedAt = useRef(Date.now());
  const answersRef = useRef(answers);
  answersRef.current = answers;

  const finish = useCallback(async () => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
    setPhase("grading");
    setError("");
    const r = await fetch("/api/grade", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        skill: series.skill,
        seriesId: series.id,
        answers: answersRef.current,
        durationSec: Math.round((Date.now() - startedAt.current) / 1000),
        mock: Boolean(mock),
      }),
    }).catch(() => null);
    if (!r?.ok) {
      setError("La correction n'a pas pu être chargée. Vérifiez votre connexion puis réessayez.");
      return;
    }
    const data = (await r.json()) as GradeResult;
    if (data.saved) attemptSaved();
    if (mock) return mock.onDone(data);
    setResult(data);
    setPhase("done");
  }, [series, mock]);

  // Countdown
  useEffect(() => {
    if (phase !== "running") return;
    const id = setInterval(() => setRemaining((r) => (r > 0 ? r - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [phase]);
  useEffect(() => {
    if (phase === "running" && remaining === 0) void finish();
  }, [remaining, phase, finish]);

  // Warn before leaving mid-test
  useEffect(() => {
    if (phase !== "running") return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [phase]);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  useEffect(() => {
    // Some browsers load their voice list lazily.
    window.speechSynthesis?.getVoices();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [phase]);

  function play(i: number) {
    if (!window.speechSynthesis || played[i]) return;
    setSpeaking(true);
    setPlayed((p) => p.map((v, j) => (j === i ? true : v)));
    speakDocument(series.items[i], () => setSpeaking(false));
  }

  function choose(opt: number) {
    setAnswers((a) => a.map((v, j) => (j === current ? opt : v)));
  }

  function go(i: number) {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
    setCurrent(i);
    if (window.innerWidth < 1280) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const here = `/entrainement/${epreuve}/${series.id}`;

  // ── Intro ──
  if (phase === "intro") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-10">
        <p className="eyebrow">{isOral ? "Compréhension orale" : "Compréhension écrite"}</p>
        <h1 className="mt-3 text-[34px] font-semibold sm:text-[48px]">{series.label}</h1>
        <div className="card mt-8 space-y-4 p-8 text-lg">
          <p>
            <strong>{n} questions</strong> · <strong>{series.durationMin} minutes</strong> · score estimé sur {MAX_SCORE}
          </p>
          <ul className="list-disc space-y-2 pl-6 text-muted">
            <li>Une seule bonne réponse par question. Aucune pénalité pour les mauvaises réponses : répondez à tout.</li>
            {isOral ? (
              <li>Chaque document ne s&apos;écoute qu&apos;une seule fois, comme le jour de l&apos;examen. Activez le son.</li>
            ) : (
              <li>Vous pouvez naviguer librement entre les questions avant de terminer.</li>
            )}
            <li>Le test se termine automatiquement à la fin du chronomètre.</li>
            <li>Documents d&apos;entraînement « type examen » rédigés pour TCFreussi : les vrais sujets du TCF sont confidentiels.</li>
          </ul>
          {!user && (
            <p className="rounded-[14px] bg-deep/60 p-4 text-base">
              Vous n&apos;êtes pas connecté : votre résultat ne sera pas enregistré.{" "}
              <a href={signInHref(here)} className="font-semibold text-coral underline">
                Se connecter
              </a>
            </p>
          )}
        </div>
        <button
          className="btn btn-coral mt-8 !px-10 !py-5"
          onClick={() => {
            startedAt.current = Date.now();
            setPhase("running");
          }}
        >
          Commencer le test
        </button>
      </div>
    );
  }

  if (phase === "grading") {
    return (
      <div className="mx-auto grid min-h-[50vh] max-w-xl place-items-center px-4 text-center">
        {error ? (
          <div>
            <p role="alert" className="text-coral">
              {error}
            </p>
            <button className="btn btn-coral mt-6" onClick={() => void finish()}>
              Réessayer
            </button>
          </div>
        ) : (
          <p className="text-muted">Correction en cours…</p>
        )}
      </div>
    );
  }

  // ── Results ──
  if (phase === "done" && result) {
    return (
      <div className="mx-auto max-w-[1100px] px-4 py-16 sm:px-10">
        <p className="eyebrow">Résultat · {result.seriesLabel}</p>
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div className="card-cream p-8 sm:p-10">
            <p className="text-sm font-bold uppercase tracking-wide text-dim">Niveau CECR</p>
            <p className="font-head text-[72px] font-semibold leading-none">{result.cecr}</p>
            <p className="mt-4 font-head text-3xl font-semibold">
              {result.score}
              <span className="text-xl text-dim">/{MAX_SCORE} (estimation)</span>
            </p>
            <p className="mt-4 text-dim">
              {result.correct} bonnes réponses sur {result.total} · Équivalent immigration (Entrée express) : {nclcLabel(result.nclc)}
            </p>
            <p className="mt-3 text-sm text-dim">
              Le vrai score TCF est pondéré par la difficulté des questions : ce score est une estimation d&apos;entraînement. B2 ne garantit pas le NCLC 7 :
              seul le score exact le prouve.
            </p>
          </div>
          <div className="card p-8">
            <h2 className="text-xl font-semibold">Et maintenant ?</h2>
            <p className="mt-3 text-muted">
              {result.saved
                ? "Votre résultat est enregistré dans votre tableau de bord."
                : user
                  ? "Le résultat n'a pas pu être enregistré."
                  : "Connectez-vous pour garder vos résultats et suivre votre progression."}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/entrainement/$epreuve" params={{ epreuve }} className="btn btn-ghost">
                Autres séries
              </Link>
              <Link to="/tableau-de-bord" className="btn btn-coral">
                Tableau de bord
              </Link>
            </div>
          </div>
        </div>

        <h2 className="mt-16 text-3xl font-semibold">Correction détaillée</h2>
        <ol className="mt-6 space-y-4">
          {result.review.map((q, i) => (
            <li key={q.id} className="card p-6">
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="font-bold">Question {i + 1}</span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-muted">{q.title}</span>
                <span className={`rounded-full px-2.5 py-0.5 font-bold ${q.correct ? "bg-ok/20 text-ok" : "bg-coral/20 text-coral"}`}>
                  {q.correct ? "Correct" : q.chosen === null ? "Sans réponse" : "Incorrect"}
                </span>
              </div>
              <details className="mt-3">
                <summary className="cursor-pointer text-muted">{isOral ? "Voir la transcription" : "Voir le document"}</summary>
                <p className="mt-2 whitespace-pre-line text-cream/80">{q.transcript ?? q.text}</p>
              </details>
              <p className="mt-3 font-semibold">{q.question}</p>
              <p className="mt-2 text-muted">
                Bonne réponse : <span className="text-cream">{LETTERS[q.answer]}. {q.options[q.answer]}</span>
                {q.chosen !== null && !q.correct && (
                  <>
                    {" "}· Votre réponse : {LETTERS[q.chosen]}. {q.options[q.chosen]}
                  </>
                )}
              </p>
              <p className="mt-2 text-sm italic text-cream/80">{q.justification}</p>
              <p className="mt-2 text-sm text-muted">{q.explanation}</p>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  // ── Running ──
  const q = series.items[current];
  const answeredCount = answers.filter((a) => a !== null).length;
  const low = remaining <= 300;
  const confirmFinish = () => {
    if (confirm(`Terminer le test ? ${n - answeredCount} question(s) sans réponse.`)) void finish();
  };

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-8 sm:px-10">
      <div className="exam-sticky sticky top-[84px] z-30 -mx-4 mb-6 flex items-center justify-between gap-4 border-b border-white/10 bg-page/95 px-4 py-4 backdrop-blur sm:-mx-10 sm:px-10">
        <div className="min-w-0">
          <p className="truncate text-sm text-muted">{series.label}</p>
          <p className="font-head text-lg font-semibold">
            Question {current + 1} / {n}
          </p>
        </div>
        <div className={`rounded-full px-5 py-2 font-head text-xl font-semibold tabular-nums ${low ? "bg-coral text-white" : "bg-raised-2"}`} aria-live="polite">
          {fmt(remaining)}
        </div>
        <button className="btn btn-ghost hidden sm:inline-flex" onClick={confirmFinish}>
          {mock ? "Terminer l'épreuve" : "Terminer"}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-6 xl:grid-cols-2">
          <div className="card-cream p-6 sm:p-8">
            <p className="mb-4 text-sm font-bold uppercase tracking-wide text-dim">{q.title}</p>
            {isOral ? (
              <div className="flex min-h-[200px] flex-col items-center justify-center gap-4 text-center">
                <button
                  onClick={() => play(current)}
                  disabled={played[current]}
                  className="grid h-24 w-24 place-items-center rounded-full bg-coral text-3xl text-white disabled:bg-ink/20"
                  aria-label="Écouter le document"
                >
                  {speaking ? "◼︎" : "▶"}
                </button>
                <p className="text-dim">
                  {speaking ? "Écoute en cours…" : played[current] ? "Document déjà écouté — aucune réécoute possible" : "Écoute unique : appuyez pour lancer"}
                </p>
              </div>
            ) : (
              <p className="whitespace-pre-line text-lg leading-relaxed">{q.text}</p>
            )}
          </div>
          <div>
            <h2 className="text-2xl font-semibold">{q.question}</h2>
            <div className="mt-6 space-y-3" role="radiogroup">
              {q.options.map((opt, j) => {
                const sel = answers[current] === j;
                return (
                  <button
                    key={j}
                    role="radio"
                    aria-checked={sel}
                    onClick={() => choose(j)}
                    className={`flex w-full items-center gap-4 rounded-[16px] border p-4 text-left transition ${
                      sel ? "border-coral bg-coral/10" : "border-white/10 bg-raised-2 hover:border-white/30"
                    }`}
                  >
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full font-bold ${sel ? "bg-coral text-white" : "bg-white/10"}`}>
                      {LETTERS[j]}
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>
            <div className="mt-8 flex justify-between gap-3">
              <button className="btn btn-ghost" disabled={current === 0} onClick={() => go(current - 1)}>
                ← Précédente
              </button>
              {current < n - 1 ? (
                <button className="btn btn-coral" onClick={() => go(current + 1)}>
                  Suivante →
                </button>
              ) : (
                <button className="btn btn-coral" onClick={confirmFinish}>
                  {mock ? "Terminer l'épreuve" : "Voir mon score"}
                </button>
              )}
            </div>
          </div>
        </div>

        <aside className="card h-fit p-6">
          <p className="mb-4 text-sm text-muted">
            {answeredCount} / {n} répondues
          </p>
          <div className="grid grid-cols-8 gap-2 lg:grid-cols-6">
            {series.items.map((item, i) => (
              <button
                key={item.id}
                onClick={() => go(i)}
                className={`aspect-square rounded-lg text-sm font-semibold ${
                  i === current ? "bg-coral text-white" : answers[i] !== null ? "bg-cream text-ink" : "bg-white/10"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <button className="btn btn-ghost mt-6 w-full sm:hidden" onClick={confirmFinish}>
            Terminer
          </button>
        </aside>
      </div>
    </div>
  );
}
