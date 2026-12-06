import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Series } from "@/lib/content/types";
import { cefrLevel, MAX_SCORE, nclc, nclcLabel, questionLevel, scoreSeries } from "@/lib/scoring";
import { saveAttempt, useUser } from "@/lib/store";

type Phase = "intro" | "running" | "done";
const LETTERS = ["A", "B", "C", "D"];

function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Level band for any series length: maps position onto the 39-question difficulty curve. */
function levelAt(i: number, n: number) {
  return questionLevel(Math.floor((i / n) * 39));
}

export default function TestRunner({ series, epreuve }: { series: Series; epreuve: string }) {
  const user = useUser();
  const isOral = series.skill === "co";
  const n = series.questions.length;
  const [phase, setPhase] = useState<Phase>("intro");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => Array(n).fill(null));
  const [remaining, setRemaining] = useState(series.durationMin * 60);
  const [played, setPlayed] = useState<boolean[]>(() => Array(n).fill(false));
  const [speaking, setSpeaking] = useState(false);
  const startedAt = useRef(0);
  const [elapsed, setElapsed] = useState(0);

  const finish = useCallback(() => {
    window.speechSynthesis?.cancel();
    const secs = Math.round((Date.now() - startedAt.current) / 1000);
    setElapsed(secs);
    setPhase("done");
  }, []);

  // Countdown
  useEffect(() => {
    if (phase !== "running") return;
    const id = setInterval(() => setRemaining((r) => (r > 0 ? r - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [phase]);
  useEffect(() => {
    if (phase === "running" && remaining === 0) finish();
  }, [remaining, phase, finish]);

  // Warn before leaving mid-test
  useEffect(() => {
    if (phase !== "running") return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [phase]);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  // Start each phase at the top of the page
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [phase]);

  const correct = useMemo(() => series.questions.map((q, i) => answers[i] === q.answer), [answers, series]);
  const score = scoreSeries(correct);

  // Save once when finished
  const saved = useRef(false);
  useEffect(() => {
    if (phase !== "done" || saved.current || !user) return;
    saved.current = true;
    saveAttempt({
      id: crypto.randomUUID(),
      skill: series.skill,
      epreuve,
      series: series.slug,
      seriesTitle: series.title,
      score,
      correct: correct.filter(Boolean).length,
      total: n,
      durationSec: elapsed,
      date: new Date().toISOString(),
      answers,
    });
  }, [phase, user, series, epreuve, score, correct, n, elapsed, answers]);

  function play(i: number) {
    const synth = window.speechSynthesis;
    if (!synth || played[i]) return;
    const u = new SpeechSynthesisUtterance(series.questions[i].document);
    u.lang = "fr-CA";
    const voice = synth.getVoices().find((v) => v.lang.startsWith("fr"));
    if (voice) u.voice = voice;
    u.rate = 0.95;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    synth.cancel();
    setSpeaking(true);
    synth.speak(u);
    setPlayed((p) => p.map((v, j) => (j === i ? true : v)));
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

  // ── Intro ──
  if (phase === "intro") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-10">
        <p className="eyebrow">{isOral ? "Compréhension orale" : "Compréhension écrite"}</p>
        <h1 className="mt-3 text-[40px] font-semibold sm:text-[54px]">{series.title}</h1>
        <div className="card mt-8 space-y-4 p-8 text-lg">
          <p>
            <strong>{n} questions</strong> · <strong>{series.durationMin} minutes</strong> · score sur {MAX_SCORE}
          </p>
          <ul className="list-disc space-y-2 pl-6 text-muted">
            <li>Les questions sont classées par difficulté croissante, du A1 au C2.</li>
            <li>Une seule bonne réponse par question. Aucune pénalité pour les mauvaises réponses : répondez à tout.</li>
            {isOral ? (
              <li>Chaque enregistrement ne s&apos;écoute qu&apos;une seule fois, comme le jour de l&apos;examen. Activez le son.</li>
            ) : (
              <li>Vous pouvez naviguer librement entre les questions avant de terminer.</li>
            )}
            <li>Le test se termine automatiquement à la fin du chronomètre.</li>
          </ul>
          {!user && (
            <p className="rounded-[14px] bg-deep/60 p-4 text-base">
              Vous n&apos;êtes pas connecté : votre résultat ne sera pas enregistré.{" "}
              <Link to="/connexion" search={{ next: `/entrainement/${epreuve}/${series.slug}` }} className="font-semibold text-coral underline">
                Se connecter
              </Link>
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

  // ── Results ──
  if (phase === "done") {
    const level = nclc(series.skill, score);
    const bands = ["A1", "A2", "B1", "B2", "C1", "C2"].map((b) => {
      const idx = series.questions.map((_, i) => i).filter((i) => levelAt(i, n) === b);
      return { b, total: idx.length, ok: idx.filter((i) => correct[i]).length };
    });
    return (
      <div className="mx-auto max-w-[1100px] px-4 py-16 sm:px-10">
        <p className="eyebrow">Résultat · {series.title}</p>
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div className="card-cream p-8 sm:p-10">
            <p className="font-head text-[80px] font-semibold leading-none">
              {score}
              <span className="text-3xl text-dim">/{MAX_SCORE}</span>
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <span className="rounded-full bg-ink px-4 py-2 text-sm font-bold text-cream">{cefrLevel(score)}</span>
              <span className="rounded-full bg-coral px-4 py-2 text-sm font-bold text-white">{nclcLabel(level)}</span>
            </div>
            <p className="mt-6 text-dim">
              {correct.filter(Boolean).length} bonnes réponses sur {n} · durée {fmt(elapsed)}
            </p>
            {n !== 39 && <p className="mt-2 text-sm text-dim">Série courte : score ramené proportionnellement sur 699.</p>}
          </div>
          <div className="card p-8">
            <h2 className="text-xl font-semibold">Réussite par niveau</h2>
            <div className="mt-6 space-y-4">
              {bands
                .filter((x) => x.total > 0)
                .map((x) => (
                  <div key={x.b} className="flex items-center gap-4">
                    <span className="w-10 font-bold text-muted">{x.b}</span>
                    <div className="h-3 flex-1 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-coral" style={{ width: `${(x.ok / x.total) * 100}%` }} />
                    </div>
                    <span className="w-14 text-right text-sm font-semibold">
                      {x.ok}/{x.total}
                    </span>
                  </div>
                ))}
            </div>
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
          {series.questions.map((q, i) => (
            <li key={i} className="card p-6">
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="font-bold">Question {i + 1}</span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-muted">{levelAt(i, n)}</span>
                <span className={`rounded-full px-2.5 py-0.5 font-bold ${correct[i] ? "bg-ok/20 text-ok" : "bg-coral/20 text-coral"}`}>
                  {correct[i] ? "Correct" : answers[i] === null ? "Sans réponse" : "Incorrect"}
                </span>
              </div>
              <details className="mt-3">
                <summary className="cursor-pointer text-muted">{isOral ? "Voir la transcription" : "Voir le document"}</summary>
                <p className="mt-2 whitespace-pre-line text-cream/80">{q.document}</p>
              </details>
              <p className="mt-3 font-semibold">{q.prompt}</p>
              <p className="mt-2 text-muted">
                Bonne réponse : <span className="text-cream">{LETTERS[q.answer]}. {q.options[q.answer]}</span>
                {answers[i] !== null && !correct[i] && (
                  <>
                    {" "}· Votre réponse : {LETTERS[answers[i]!]}. {q.options[answers[i]!]}
                  </>
                )}
              </p>
              <p className="mt-2 text-sm text-muted">{q.explanation}</p>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  // ── Running ──
  const q = series.questions[current];
  const answeredCount = answers.filter((a) => a !== null).length;
  const low = remaining <= 300;

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-8 sm:px-10">
      <div className="sticky top-[84px] z-30 -mx-4 mb-6 flex items-center justify-between gap-4 border-b border-white/10 bg-page/95 px-4 py-4 backdrop-blur sm:-mx-10 sm:px-10">
        <div>
          <p className="text-sm text-muted">{series.title}</p>
          <p className="font-head text-lg font-semibold">
            Question {current + 1} / {n} <span className="ml-2 text-sm font-normal text-muted">{levelAt(current, n)}</span>
          </p>
        </div>
        <div className={`rounded-full px-5 py-2 font-head text-xl font-semibold tabular-nums ${low ? "bg-coral text-white" : "bg-raised-2"}`} aria-live="polite">
          {fmt(remaining)}
        </div>
        <button
          className="btn btn-ghost hidden sm:inline-flex"
          onClick={() => {
            if (confirm(`Terminer le test ? ${n - answeredCount} question(s) sans réponse.`)) finish();
          }}
        >
          Terminer
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-6 xl:grid-cols-2">
          <div className="card-cream p-6 sm:p-8">
            {isOral ? (
              <div className="flex h-full min-h-[200px] flex-col items-center justify-center gap-4 text-center">
                <button
                  onClick={() => play(current)}
                  disabled={played[current]}
                  className="grid h-24 w-24 place-items-center rounded-full bg-coral text-3xl text-white disabled:bg-ink/20"
                  aria-label="Écouter l'enregistrement"
                >
                  {speaking ? "◼︎" : "▶"}
                </button>
                <p className="text-dim">
                  {speaking ? "Écoute en cours…" : played[current] ? "Enregistrement déjà écouté" : "Écoute unique : appuyez pour lancer"}
                </p>
              </div>
            ) : (
              <p className="whitespace-pre-line text-lg leading-relaxed">{q.document}</p>
            )}
          </div>
          <div>
            <h2 className="text-2xl font-semibold">{q.prompt}</h2>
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
              <button className="btn btn-ghost" disabled={current === 0 || isOral} onClick={() => go(current - 1)}>
                ← Précédente
              </button>
              {current < n - 1 ? (
                <button className="btn btn-coral" onClick={() => go(current + 1)}>
                  Suivante →
                </button>
              ) : (
                <button className="btn btn-coral" onClick={finish}>
                  Voir mon score
                </button>
              )}
            </div>
          </div>
        </div>

        <aside className="card h-fit p-6">
          <p className="mb-4 text-sm text-muted">
            {answeredCount}/{n} répondues
          </p>
          <div className="grid grid-cols-8 gap-2 lg:grid-cols-6">
            {series.questions.map((_, i) => (
              <button
                key={i}
                onClick={() => go(i)}
                disabled={isOral && i < current}
                className={`aspect-square rounded-lg text-sm font-semibold ${
                  i === current ? "bg-coral text-white" : answers[i] !== null ? "bg-cream text-ink" : "bg-white/10"
                } disabled:opacity-40`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <button
            className="btn btn-ghost mt-6 w-full sm:hidden"
            onClick={() => {
              if (confirm(`Terminer le test ? ${n - answeredCount} question(s) sans réponse.`)) finish();
            }}
          >
            Terminer
          </button>
        </aside>
      </div>
    </div>
  );
}
