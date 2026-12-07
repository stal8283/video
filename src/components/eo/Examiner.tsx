import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import Avatar, { type AvatarState } from "./Avatar";
import { closingLine, EXAMINER_NAME, openingLine, pick, TASKS, type Line, type TaskId } from "@/lib/eo/content";
import type { PublicTask2, PublicTask3 } from "@/lib/content";
import { browserSttAvailable, Listener, Speaker, unlockAudio, type ListenMode } from "@/lib/eo/voice.client";
import { nclc, nclcLabel } from "@/lib/scoring";
import { attemptSaved, eoRemaining, refreshUser, signInHref, useUser } from "@/lib/store";

type Phase = "setup" | "brief" | "live" | "evaluating" | "result" | "error";
type Live = "speaking" | "listening" | "thinking" | "typing";

interface Evaluation {
  note_globale: number;
  niveau_cecr: string;
  taches: { tache: number; note: number; commentaire: string }[];
  criteres: { critere: string; appreciation: string }[];
  points_forts: string[];
  axes_progres: string[];
  corrections: { original: string; correction: string; explication: string }[];
}

interface Transcript {
  task: TaskId;
  /** Task 2 situation id or task 3 topic id from the content bank. */
  ref: string;
  context: string;
  lines: Line[];
}

// Last-resort questions if the server can't be reached in demo mode.
const DEMO: Record<TaskId, string[]> = {
  1: [
    "Merci. Que faites-vous dans la vie ?",
    "Et qu'est-ce qui vous plaît dans ce que vous faites ?",
    "Parlez-moi de votre famille.",
    "Qu'aimez-vous faire pendant votre temps libre ?",
    "Pourquoi souhaitez-vous vous installer au Canada ?",
    "Quels sont vos projets pour les prochaines années ?",
  ],
  2: [
    "Oui, bien sûr. C'est une très bonne question. Avez-vous d'autres questions ?",
    "Alors, c'est assez flexible, il y a plusieurs possibilités. Que voulez-vous savoir d'autre ?",
    "Le prix dépend de l'option choisie, mais c'est raisonnable. Autre chose ?",
    "Oui, c'est possible. Je vous écoute.",
  ],
  3: [
    "Pouvez-vous me donner un exemple concret ?",
    "Certaines personnes pensent le contraire. Que leur répondriez-vous ?",
    "Et selon vous, quelle serait la solution ?",
    "Est-ce que votre avis serait le même dans votre pays d'origine ?",
  ],
};

const SILENCE_MS = 2500;
const SPEECH_THRESHOLD = 0.07;

function fmt(sec: number) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export interface ExaminerResult {
  note_globale: number;
  niveau_cecr: string;
  taches: { tache: number; note: number; commentaire: string }[];
  points_forts: string[];
  axes_progres: string[];
}

/**
 * The speaking test. Standalone (training) it spends a simulation itself; inside the full mock
 * (`mock`), the mock's exam pass is already open and the result goes back to the mock.
 */
export default function Examiner({ mock }: { mock?: { onDone: (ev: ExaminerResult | null) => void } } = {}) {
  const user = useUser();
  const remainingSessions = eoRemaining(user);

  const [phase, setPhase] = useState<Phase>("setup");
  const [taskIdx, setTaskIdx] = useState(0);
  const [live, setLive] = useState<Live>("speaking");
  const [caption, setCaption] = useState("");
  const [interim, setInterim] = useState("");
  const [typed, setTyped] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);
  const [prepLeft, setPrepLeft] = useState(0);
  const [config, setConfig] = useState<{ ai: boolean; voice: boolean } | null>(null);
  const [listenMode, setListenMode] = useState<ListenMode>("browser");
  const [showCaptions, setShowCaptions] = useState(true);
  const [transcripts, setTranscripts] = useState<Transcript[]>([]);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [error, setError] = useState("");

  const level = useRef(0);
  const micLevel = useRef(0);
  const speaker = useRef<Speaker | null>(null);
  const listener = useRef<Listener | null>(null);
  const alive = useRef(true);
  const deadline = useRef(0);
  const finishAnswer = useRef<((text?: string) => void) | null>(null);
  const prepDone = useRef<(() => void) | null>(null);
  const [topics, setTopics] = useState<{ task2: PublicTask2[]; task3: PublicTask3[] } | null>(null);
  const [choice2, setChoice2] = useState("");
  const [choice3, setChoice3] = useState("");
  const session = useRef<{ t2: PublicTask2 | null; t3: PublicTask3 | null }>({ t2: null, t3: null });
  const startedAt = useRef(0);

  // Task 2 situations and task 3 topics
  useEffect(() => {
    fetch("/api/eo/topics")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setTopics)
      .catch(() => setTopics({ task2: [], task3: [] }));
  }, []);

  // Capabilities
  useEffect(() => {
    fetch("/api/eo/config")
      .then((r) => r.json() as Promise<{ ai: boolean; voice: boolean }>)
      .then((c) => {
        c.voice = c.voice && c.ai;
        setConfig(c);
        setListenMode(c.voice ? "cloud" : browserSttAvailable() ? "browser" : "typed");
      })
      .catch(() => {
        setConfig({ ai: false, voice: false });
        setListenMode(browserSttAvailable() ? "browser" : "typed");
      });
  }, []);

  useEffect(
    () => () => {
      alive.current = false;
      speaker.current?.cancel();
      listener.current?.abort();
    },
    [],
  );

  // Countdown display
  useEffect(() => {
    if (phase !== "live") return;
    const id = setInterval(() => {
      const left = (deadline.current - Date.now()) / 1000;
      setTimeLeft(left);
      if (left <= 0) finishAnswer.current?.();
    }, 250);
    return () => clearInterval(id);
  }, [phase]);

  // Silence detection ends the candidate's turn naturally.
  useEffect(() => {
    if (phase !== "live" || live !== "listening") return;
    let spoke = false;
    let lastLoud = Date.now();
    const id = setInterval(() => {
      if (micLevel.current > SPEECH_THRESHOLD) {
        spoke = true;
        lastLoud = Date.now();
      } else if (spoke && Date.now() - lastLoud > SILENCE_MS) {
        finishAnswer.current?.();
      }
    }, 100);
    return () => clearInterval(id);
  }, [phase, live]);

  const timeUp = () => Date.now() >= deadline.current;

  const say = useCallback(async (text: string, lines: Line[]) => {
    lines.push({ speaker: "examinateur", text });
    setCaption(text);
    setInterim("");
    setLive("speaking");
    await speaker.current!.speak(text);
  }, []);

  /** Records one candidate answer; resolves on "J'ai terminé", silence or time-out. */
  const captureAnswer = useCallback(async (): Promise<string> => {
    setInterim("");
    if (listener.current!.mode === "typed") {
      setTyped("");
      setLive("typing");
      return new Promise((resolve) => {
        finishAnswer.current = (text?: string) => {
          finishAnswer.current = null;
          resolve(text ?? "");
        };
      });
    }
    setLive("listening");
    await listener.current!.start();
    await new Promise<void>((resolve) => {
      finishAnswer.current = () => {
        finishAnswer.current = null;
        resolve();
      };
    });
    setLive("thinking");
    try {
      return await listener.current!.stop();
    } catch {
      return "";
    }
  }, []);

  const examinerReply = useCallback(
    async (t: Transcript, demoIdx: number): Promise<string> => {
      const res = await fetch("/api/eo/turn", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(t),
      }).catch(() => null);
      if (res?.ok) return ((await res.json()) as { text: string }).text;
      // Offline or server down in demo mode: fall back to the canned questions.
      if (!config?.ai) return DEMO[t.task][demoIdx % DEMO[t.task].length];
      throw new Error(`turn ${res?.status ?? "network"}`);
    },
    [config],
  );

  const runTask = useCallback(
    async (task: TaskId): Promise<Transcript> => {
      const spec = TASKS[task - 1];
      const { t2, t3 } = session.current;
      const situation = t2?.situation ?? "";
      const topic = t3?.topic ?? "";
      const ref = task === 2 ? (t2?.id ?? "") : task === 3 ? (t3?.id ?? "") : "";
      const context = task === 1 ? "Entretien dirigé." : task === 2 ? situation : topic;
      const t: Transcript = { task, ref, context, lines: [] };
      deadline.current = Date.now() + spec.talkSec * 1000;
      setTimeLeft(spec.talkSec);
      setPhase("live");

      await say(openingLine(task, situation, topic), t.lines);
      let turn = 0;
      while (alive.current && !timeUp()) {
        const answer = await captureAnswer();
        if (!alive.current) break;
        t.lines.push({ speaker: "candidat", text: answer });
        setTranscripts((prev) => [...prev.filter((p) => p.task !== task), { ...t, lines: [...t.lines] }]);
        if (timeUp()) break;
        setLive("thinking");
        const reply = await examinerReply(t, turn++);
        if (!alive.current || timeUp()) break;
        await say(reply, t.lines);
      }
      if (alive.current) await say(closingLine(task), t.lines);
      return t;
    },
    [say, captureAnswer, examinerReply],
  );

  async function start() {
    unlockAudio();
    setError("");
    if (config?.ai && !mock) {
      if (!user) {
        window.location.href = signInHref("/expression-orale");
        return;
      }
      const r = await fetch("/api/eo/start", { method: "POST" }).catch(() => null);
      if (!r?.ok) {
        if (r?.status === 401) window.location.href = signInHref("/expression-orale");
        else if (r?.status === 402) setError("Vous avez utilisé toutes vos simulations. Choisissez un forfait pour continuer.");
        else setError("Impossible de démarrer la simulation. Réessayez dans un instant.");
        void refreshUser();
        return;
      }
      void refreshUser();
    }
    try {
      speaker.current = new Speaker(level, config?.voice ? "cloud" : "browser");
      listener.current = new Listener(listenMode, micLevel, setInterim);
      if (listenMode !== "typed") {
        // Ask for the microphone up front so the first answer isn't interrupted by the prompt.
        const s = await navigator.mediaDevices.getUserMedia({ audio: true });
        s.getTracks().forEach((tr) => tr.stop());
      }
    } catch {
      setError("Impossible d'accéder au micro. Autorisez le micro dans votre navigateur, ou choisissez la saisie au clavier.");
      return;
    }
    const t2s = topics?.task2 ?? [];
    const t3s = topics?.task3 ?? [];
    session.current = {
      t2: t2s.find((t) => t.id === choice2) ?? (t2s.length ? pick(t2s) : null),
      t3: t3s.find((t) => t.id === choice3) ?? (t3s.length ? pick(t3s) : null),
    };
    startedAt.current = Date.now();
    setTranscripts([]);
    const done: Transcript[] = [];
    try {
      for (let i = 0; i < TASKS.length && alive.current; i++) {
        setTaskIdx(i);
        await brief(i);
        if (!alive.current) return;
        done.push(await runTask(TASKS[i].id));
      }
      if (!alive.current) return;
      setTranscripts(done);
      await finish(done);
    } catch (err) {
      console.error(err);
      speaker.current?.cancel();
      listener.current?.abort();
      setError("La connexion avec l'examinatrice a été interrompue. Réessayez dans un instant.");
      setPhase("error");
    }
  }

  /** Task briefing screen; task 2 includes the official 2-minute preparation. */
  function brief(i: number): Promise<void> {
    setPhase("brief");
    setCaption("");
    const prep = TASKS[i].prepSec;
    setPrepLeft(prep);
    return new Promise((resolve) => {
      let id: ReturnType<typeof setInterval> | undefined;
      prepDone.current = () => {
        clearInterval(id);
        prepDone.current = null;
        resolve();
      };
      if (prep > 0) {
        const end = Date.now() + prep * 1000;
        id = setInterval(() => {
          const left = (end - Date.now()) / 1000;
          setPrepLeft(left);
          if (left <= 0) prepDone.current?.();
        }, 250);
      }
    });
  }

  async function finish(done: Transcript[]) {
    if (!config?.ai) {
      setEvaluation(null);
      if (mock) return mock.onDone(null);
      setPhase("result");
      return;
    }
    setPhase("evaluating");
    const res = await fetch("/api/eo/evaluate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ transcripts: done, durationSec: Math.round((Date.now() - startedAt.current) / 1000) }),
    });
    if (!res.ok) throw new Error(`evaluate ${res.status}`);
    const ev = (await res.json()) as Evaluation;
    setEvaluation(ev);
    if ((ev as Evaluation & { saved?: boolean }).saved) attemptSaved();
    if (mock) return mock.onDone(ev);
    setPhase("result");
  }

  const avatarState: AvatarState =
    phase === "live" ? (live === "typing" ? "listening" : live) : phase === "evaluating" ? "thinking" : "idle";
  const spec = TASKS[taskIdx];

  // ── Setup ──
  if (phase === "setup" || phase === "error") {
    const blocked = !mock && !!config?.ai && remainingSessions <= 0;
    return (
      <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-14 sm:px-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="mx-auto aspect-[4/5] w-full max-w-[440px] shadow-2xl shadow-black/40">
          <Avatar state="idle" level={level} />
        </div>
        <div>
          <p className="eyebrow">{mock ? "Épreuve 4 / 4 · Expression orale · 12 min" : "Expression orale · Simulation"}</p>
          <h1 className="mt-3 text-[40px] font-semibold leading-[1.05] sm:text-[54px]">
            {mock ? `${EXAMINER_NAME} vous attend en salle d'oral` : `Passez l'oral avec ${EXAMINER_NAME}`}
          </h1>
          <p className="mt-5 text-lg text-cream/90">
            Votre examinatrice virtuelle vous fait passer les 3 tâches du TCF Canada en conditions réelles, à voix haute, puis
            vous donne une note sur 20, votre niveau NCLC et des corrections personnalisées.
          </p>
          <ul className="mt-6 space-y-2 text-muted">
            {TASKS.map((t) => (
              <li key={t.id}>
                <span className="font-semibold text-cream">
                  {t.title} · {t.subtitle}
                </span>{" "}
                — {Math.round(t.talkSec / 60 * 10) / 10} min{t.prepSec ? ` + ${t.prepSec / 60} min de préparation` : ""}
              </li>
            ))}
          </ul>

          {config && !config.ai && (
            <p className="mt-6 rounded-[14px] bg-deep/60 p-4 text-sm">
              <strong>Mode démo :</strong> l&apos;examinatrice IA n&apos;est pas encore activée sur ce serveur. Vous pouvez tester
              le déroulé : l&apos;examinatrice réagit à vos réponses et répond à vos questions à partir de la fiche de la situation, mais sans note finale.
            </p>
          )}

          <div className={`mt-6 grid gap-4 ${mock ? "hidden" : ""}`}>
            <label className="block">
              <span className="text-sm font-bold uppercase tracking-wide text-muted">Tâche 2 · situation ({topics?.task2.length ?? "…"})</span>
              <select value={choice2} onChange={(e) => setChoice2(e.target.value)} className="mt-2 w-full rounded-[14px] border border-white/15 bg-raised-2 px-4 py-3 text-cream">
                <option value="">Au hasard</option>
                {topics?.task2.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.origin.replace(/^Sujet rapporté par des candidats — /, "")} · {t.situation.slice(0, 90)}
                    {t.situation.length > 90 ? "…" : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-bold uppercase tracking-wide text-muted">Tâche 3 · sujet ({topics?.task3.length ?? "…"})</span>
              <select value={choice3} onChange={(e) => setChoice3(e.target.value)} className="mt-2 w-full rounded-[14px] border border-white/15 bg-raised-2 px-4 py-3 text-cream">
                <option value="">Au hasard</option>
                {topics?.task3.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.origin.replace(/^Sujet rapporté par des candidats — /, "")} · {t.topic}
                  </option>
                ))}
              </select>
            </label>
            <p className="text-xs text-dim">
              Sujets rapportés par des candidats après de vraies sessions (la formulation peut différer légèrement) : ce ne sont pas des sujets officiels. Seuls les
              exemples marqués « Exemple officiel » sont publiés par France Éducation international.
            </p>
          </div>

          <div className="mt-6 space-y-3">
            <p className="text-sm font-bold uppercase tracking-wide text-muted">Vos réponses</p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["cloud", "Micro (reconnaissance IA)", !!config?.voice],
                  ["browser", "Micro (navigateur)", browserSttAvailable()],
                  ["typed", "Clavier", true],
                ] as [ListenMode, string, boolean][]
              )
                .filter(([, , ok]) => ok)
                .map(([m, label]) => (
                  <button
                    key={m}
                    onClick={() => setListenMode(m)}
                    className={`rounded-full border px-4 py-2 text-sm font-semibold ${listenMode === m ? "border-coral bg-coral/15 text-cream" : "border-white/15 text-muted hover:border-white/40"}`}
                  >
                    {label}
                  </button>
                ))}
            </div>
            {!browserSttAvailable() && !config?.voice && (
              <p className="text-sm text-muted">Votre navigateur ne reconnaît pas la voix : utilisez Chrome, Edge ou Safari pour répondre à l&apos;oral.</p>
            )}
          </div>

          {error && <p className="mt-6 rounded-[14px] bg-coral/15 p-4 text-sm text-cream">{error}</p>}

          <div className="mt-8 flex flex-wrap items-center gap-5">
            {mock && phase === "error" ? (
              <button className="btn btn-coral !px-10 !py-5" onClick={() => mock.onDone(null)}>
                Voir mes résultats sans l&apos;oral
              </button>
            ) : config?.ai && !user ? (
              <a href={signInHref("/expression-orale")} className="btn btn-coral !px-10 !py-5">
                Se connecter pour commencer
              </a>
            ) : (
              <button className="btn btn-coral !px-10 !py-5" onClick={start} disabled={!config || blocked}>
                {phase === "error" ? "Recommencer" : mock ? "Entrer et commencer l'oral" : "Commencer l'épreuve"}
              </button>
            )}
            {config?.ai && !mock && (
              <span className="text-sm text-muted">
                {user ? `${remainingSessions} simulation(s) restante(s)` : "1 simulation offerte à l'inscription"}
                {blocked && (
                  <>
                    {" · "}
                    <Link to="/tarifs" className="text-coral underline">
                      Recharger
                    </Link>
                  </>
                )}
              </span>
            )}
          </div>
          <p className="mt-4 text-xs text-dim">Prévoyez un endroit calme et un casque. L&apos;audio n&apos;est pas conservé.</p>
        </div>
      </div>
    );
  }

  // ── Results ──
  if (phase === "result") {
    const level20 = evaluation?.note_globale ?? null;
    return (
      <div className="mx-auto max-w-[1100px] px-4 py-14 sm:px-10">
        <p className="eyebrow">Résultat · Expression orale</p>
        {evaluation && level20 !== null ? (
          <>
            <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.3fr]">
              <div className="card-cream p-8 sm:p-10">
                <p className="font-head text-[80px] font-semibold leading-none">
                  {level20}
                  <span className="text-3xl text-dim">/20</span>
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <span className="rounded-full bg-ink px-4 py-2 text-sm font-bold text-cream">{evaluation.niveau_cecr}</span>
                  <span className="rounded-full bg-coral px-4 py-2 text-sm font-bold text-white">{nclcLabel(nclc("eo", level20))}</span>
                </div>
                <div className="mt-8 space-y-3">
                  {evaluation.taches.map((t) => (
                    <div key={t.tache}>
                      <div className="flex justify-between text-sm font-semibold">
                        <span>Tâche {t.tache}</span>
                        <span>{t.note}/20</span>
                      </div>
                      <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-ink/10">
                        <div className="h-full rounded-full bg-ink" style={{ width: `${(t.note / 20) * 100}%` }} />
                      </div>
                      <p className="mt-1 text-sm text-dim">{t.commentaire}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-6">
                <div className="card p-7">
                  <h2 className="text-xl font-semibold">Points forts</h2>
                  <ul className="mt-3 space-y-2 text-cream/90">
                    {evaluation.points_forts.map((p) => (
                      <li key={p} className="flex gap-3">
                        <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-ok" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="card p-7">
                  <h2 className="text-xl font-semibold">À travailler</h2>
                  <ul className="mt-3 space-y-2 text-cream/90">
                    {evaluation.axes_progres.map((p) => (
                      <li key={p} className="flex gap-3">
                        <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-coral" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {evaluation.criteres.map((c) => (
                <div key={c.critere} className="card p-6">
                  <p className="text-sm font-bold uppercase tracking-wide text-muted">{c.critere}</p>
                  <p className="mt-2">{c.appreciation}</p>
                </div>
              ))}
            </div>

            {evaluation.corrections.length > 0 && (
              <>
                <h2 className="mt-14 text-3xl font-semibold">Corrections</h2>
                <div className="mt-6 space-y-4">
                  {evaluation.corrections.map((c, i) => (
                    <div key={i} className="card p-6">
                      <p className="text-muted line-through decoration-coral/70">{c.original}</p>
                      <p className="mt-1 font-semibold text-cream">{c.correction}</p>
                      <p className="mt-2 text-sm text-muted">{c.explication}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="card mt-6 p-8">
            <h1 className="text-3xl font-semibold">Simulation terminée</h1>
            <p className="mt-3 text-muted">
              Mode démo : la notation sur 20 sera disponible quand l&apos;examinatrice IA sera activée. Relisez votre transcription
              ci-dessous.
            </p>
          </div>
        )}

        <h2 className="mt-14 text-3xl font-semibold">Transcription</h2>
        <div className="mt-6 space-y-4">
          {transcripts.map((t) => (
            <details key={t.task} className="card p-6" open={!evaluation}>
              <summary className="cursor-pointer font-semibold">
                {TASKS[t.task - 1].title} · {TASKS[t.task - 1].subtitle}
              </summary>
              <div className="mt-4 space-y-3">
                {t.lines.map((l, i) => (
                  <p key={i} className={l.speaker === "examinateur" ? "text-muted" : "text-cream"}>
                    <span className="mr-2 text-xs font-bold uppercase tracking-wide text-coral">
                      {l.speaker === "examinateur" ? EXAMINER_NAME : "Vous"}
                    </span>
                    {l.text || <em className="text-dim">(silence)</em>}
                  </p>
                ))}
              </div>
            </details>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <button className="btn btn-coral" onClick={() => window.location.reload()}>
            Nouvelle simulation
          </button>
          <Link to="/tableau-de-bord" className="btn btn-ghost">
            Tableau de bord
          </Link>
        </div>
      </div>
    );
  }

  // ── Brief / Live / Evaluating ──
  const { t2: task2, t3: task3 } = session.current;
  return (
    <div className="mx-auto max-w-[1300px] px-4 py-8 sm:px-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">
            {spec.title} / 3 · {spec.subtitle}
          </p>
          <div className="mt-2 flex gap-2">
            {TASKS.map((t, i) => (
              <span key={t.id} className={`h-1.5 w-14 rounded-full ${i < taskIdx ? "bg-cream" : i === taskIdx ? "bg-coral" : "bg-white/15"}`} />
            ))}
          </div>
        </div>
        {phase === "live" && (
          <div className={`rounded-full px-5 py-2 font-head text-xl font-semibold tabular-nums ${timeLeft <= 20 ? "bg-coral text-white" : "bg-raised-2"}`}>
            {fmt(timeLeft)}
          </div>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,460px)_1fr]">
        <div>
          <div className="relative mx-auto aspect-[4/5] w-full max-w-[460px] shadow-2xl shadow-black/40">
            <Avatar state={avatarState} level={level} micLevel={micLevel} />
          </div>
          {phase === "live" && showCaptions && caption && (
            <p className="mx-auto mt-4 max-w-[460px] rounded-[14px] bg-raised-2 p-4 text-center text-cream/90" aria-live="polite">
              {caption}
            </p>
          )}
          {phase === "live" && (
            <button className="mx-auto mt-3 block text-sm text-muted underline" onClick={() => setShowCaptions((s) => !s)}>
              {showCaptions ? "Masquer les sous-titres" : "Afficher les sous-titres"}
            </button>
          )}
        </div>

        <div className="flex flex-col gap-5">
          <div className="card p-7">
            <p className="text-sm font-bold uppercase tracking-wide text-muted">Consigne</p>
            <p className="mt-2 text-lg">{spec.goal}</p>
            {spec.id === 2 && (
              <div className="mt-5 rounded-[14px] bg-cream p-5 text-ink">
                <p className="text-sm font-bold uppercase tracking-wide text-dim">Situation</p>
                <p className="mt-2 text-lg font-semibold">{task2?.situation}</p>
                <p className="mt-3 text-sm text-dim">
                  {task2?.candidateRole} {task2?.examinerRole}
                </p>
                <p className="mt-2 text-xs text-dim">{task2?.origin}</p>
              </div>
            )}
            {spec.id === 3 && phase === "live" && (
              <div className="mt-5 rounded-[14px] bg-cream p-5 text-ink">
                <p className="text-sm font-bold uppercase tracking-wide text-dim">Sujet</p>
                <p className="mt-2 text-xl font-semibold">{task3?.topic}</p>
                <p className="mt-2 text-xs text-dim">{task3?.origin}</p>
              </div>
            )}
          </div>

          {phase === "brief" && (
            <div className="card flex flex-wrap items-center justify-between gap-4 p-7">
              {spec.prepSec > 0 ? (
                <p className="text-lg">
                  Temps de préparation : <span className="font-head text-2xl font-semibold tabular-nums">{fmt(prepLeft)}</span>
                </p>
              ) : (
                <p className="text-lg text-muted">Pas de préparation pour cette tâche.</p>
              )}
              <button className="btn btn-coral" onClick={() => prepDone.current?.()}>
                {spec.prepSec > 0 ? "Je suis prêt" : "Commencer la tâche"}
              </button>
            </div>
          )}

          {phase === "live" && live === "listening" && (
            <div className="card p-7">
              <div className="flex items-center gap-3">
                <span className="relative flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-coral opacity-75" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-coral" />
                </span>
                <p className="font-semibold">À vous de parler…</p>
              </div>
              <p className="mt-4 min-h-[3rem] text-cream/80">{interim || <span className="text-dim">Votre réponse s&apos;affiche ici.</span>}</p>
              <button className="btn btn-coral mt-5" onClick={() => finishAnswer.current?.()}>
                J&apos;ai terminé
              </button>
              <p className="mt-3 text-xs text-dim">Votre tour se termine aussi après un court silence.</p>
            </div>
          )}

          {phase === "live" && live === "typing" && (
            <form
              className="card p-7"
              onSubmit={(e) => {
                e.preventDefault();
                finishAnswer.current?.(typed.trim());
              }}
            >
              <label className="font-semibold" htmlFor="answer">
                Votre réponse
              </label>
              <textarea
                id="answer"
                autoFocus
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                rows={4}
                className="mt-3 w-full rounded-[14px] border border-white/15 bg-raised p-4 outline-none focus:border-coral"
              />
              <button className="btn btn-coral mt-4">Envoyer</button>
            </form>
          )}

          {phase === "live" && (live === "speaking" || live === "thinking") && (
            <div className="card p-7 text-muted">
              {live === "speaking" ? `${EXAMINER_NAME} vous parle. Écoutez attentivement.` : `${EXAMINER_NAME} réfléchit…`}
            </div>
          )}

          {phase === "evaluating" && (
            <div className="card p-7">
              <p className="text-lg font-semibold">Évaluation en cours…</p>
              <p className="mt-2 text-muted">{EXAMINER_NAME} analyse vos trois tâches selon la grille officielle. Cela prend quelques secondes.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
