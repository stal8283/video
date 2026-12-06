import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import Examiner from "@/components/eo/Examiner";
import ExamRoom from "@/components/ExamRoom";
import TestRunner from "@/components/TestRunner";
import WritingExam from "@/components/WritingExam";
import type { ExaminerResult } from "@/components/eo/Examiner";
import type { GradeResult, PublicSeries, SeriesSummary, WritingCombination, WritingCorrection } from "@/lib/content";
import { levelFor, nclc, nclcLabel, SKILL_LABELS, type Skill } from "@/lib/scoring";
import { refreshUser, signInHref, useAttempts, useSession, attemptSaved } from "@/lib/store";

type Step = "convocation" | "preparation" | "salle" | "co" | "pause-ce" | "ce" | "pause-ee" | "ee" | "pause-eo" | "eo" | "resultats";

const CENTRES = ["Alger", "Oran", "Constantine", "Annaba", "Tlemcen"];
const SKILLS: Skill[] = ["co", "ce", "ee", "eo"];
const CECR_ORDER = ["A1 non atteint", "A1", "A2", "B1", "B2", "C1", "C2"];

const PLAN = [
  { skill: "co" as const, name: "Compréhension orale", meta: "39 questions · une seule écoute", min: 35 },
  { skill: "ce" as const, name: "Compréhension écrite", meta: "39 questions · retour possible", min: 60 },
  { skill: "ee" as const, name: "Expression écrite", meta: "3 tâches · temps libre entre elles", min: 60 },
  { skill: "eo" as const, name: "Expression orale", meta: "3 tâches · face à face avec l'examinatrice", min: 12 },
];

const ANNOUNCE: Record<"co" | "ce" | "ee", string[]> = {
  co: [
    "Bonjour et bienvenue au TCF Canada.",
    "Vérifiez que votre téléphone est éteint et rangé. Aucun document n'est autorisé.",
    "L'épreuve de compréhension orale va commencer : 39 questions en 35 minutes.",
    "Chaque document n'est diffusé qu'une seule fois. Mettez votre casque. Bonne chance.",
  ],
  ce: ["L'épreuve de compréhension écrite commence : 39 questions, 60 minutes. Vous pouvez revenir sur vos réponses."],
  ee: ["L'épreuve d'expression écrite commence : 3 tâches en 60 minutes. Gérez votre temps entre les tâches."],
};

function speak(lines: string[]) {
  const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
  if (!synth) return;
  synth.cancel();
  const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith("fr"));
  for (const l of lines) {
    const u = new SpeechSynthesisUtterance(l);
    u.lang = "fr-FR";
    u.rate = 0.97;
    if (voice) u.voice = voice;
    synth.speak(u);
  }
}

/** Unlocked series, preferring one the student hasn't taken last. */
function pickSeries(list: SeriesSummary[], last?: string) {
  const open = list.filter((s) => !s.locked);
  return open.find((s) => s.id !== last) ?? open[0];
}

function useExamMode(on: boolean) {
  useEffect(() => {
    if (!on) return;
    document.body.dataset.exam = "1";
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => {
      delete document.body.dataset.exam;
      window.removeEventListener("beforeunload", h);
    };
  }, [on]);
}

export default function MockExam() {
  const { status, user } = useSession();
  const attempts = useAttempts();
  const [step, setStep] = useState<Step>("convocation");
  const [centre, setCentre] = useState("Alger");
  const [candidateNo] = useState(() => String(100000 + Math.floor(Math.random() * 900000)));
  const [seat] = useState(() => 5 + Math.floor(Math.random() * 4));
  const [lists, setLists] = useState<{ co: SeriesSummary[]; ce: SeriesSummary[]; combos: WritingCombination[] } | null>(null);
  const [series, setSeries] = useState<{ co: PublicSeries; ce: PublicSeries } | null>(null);
  const [demo, setDemo] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [co, setCo] = useState<GradeResult | null>(null);
  const [ce, setCe] = useState<GradeResult | null>(null);
  const [ee, setEe] = useState<{ texts: Record<string, string>; results: Record<string, WritingCorrection | "error" | "pending" | "empty"> } | null>(null);
  const [eo, setEo] = useState<ExaminerResult | null | undefined>(undefined);
  const [fullscreen, setFullscreen] = useState(true);

  useExamMode(!["convocation", "preparation", "resultats"].includes(step));
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  useEffect(() => {
    Promise.all([
      fetch("/api/series?skill=co").then((r) => r.json()),
      fetch("/api/series?skill=ce").then((r) => r.json()),
      fetch("/api/ee/combinations").then((r) => r.json()),
    ])
      .then(([a, b, c]: [{ series: SeriesSummary[] }, { series: SeriesSummary[] }, { combinations: WritingCombination[] }]) =>
        setLists({ co: a.series, ce: b.series, combos: c.combinations }),
      )
      .catch(() => setError("Le contenu de l'examen n'a pas pu être chargé. Rechargez la page."));
  }, [user?.id]);

  const picks = useMemo(() => {
    if (!lists) return null;
    const lastOf = (skill: Skill) => attempts.find((a) => a.skill === skill)?.series;
    const doneCombos = new Set(attempts.filter((a) => a.skill === "ee").map((a) => a.series));
    return {
      co: pickSeries(lists.co, lastOf("co")),
      ce: pickSeries(lists.ce, lastOf("ce")),
      combo: lists.combos.find((c) => !doneCombos.has(c.id)) ?? lists.combos[0],
    };
  }, [lists, attempts]);

  async function enterRoom() {
    if (!picks?.co || !picks.ce || !picks.combo) return;
    setBusy(true);
    setError("");
    const r = await fetch("/api/mock/start", { method: "POST" }).catch(() => null);
    if (!r?.ok) {
      setBusy(false);
      if (r?.status === 401) window.location.href = signInHref("/examen-blanc");
      else if (r?.status === 402) setError("no_sessions");
      else setError("L'examen n'a pas pu démarrer. Réessayez dans un instant.");
      return;
    }
    setDemo(Boolean(((await r.json()) as { demo?: boolean }).demo));
    void refreshUser();
    const [a, b] = await Promise.all([
      fetch(`/api/series?skill=co&id=${picks.co.id}`).then((x) => x.json()),
      fetch(`/api/series?skill=ce&id=${picks.ce.id}`).then((x) => x.json()),
    ]).catch(() => [null, null]);
    setBusy(false);
    if (!a?.series || !b?.series) return setError("Les séries n'ont pas pu être chargées. Réessayez.");
    setSeries({ co: a.series, ce: b.series });
    if (fullscreen) document.documentElement.requestFullscreen?.().catch(() => {});
    setStep("salle");
  }

  function correctWriting(texts: Record<string, string>) {
    const combo = picks!.combo;
    const results: Record<string, WritingCorrection | "error" | "pending" | "empty"> = {};
    for (const t of combo.tasks) results[t.id] = (texts[t.id] ?? "").trim() ? (demo ? "error" : "pending") : "empty";
    setEe({ texts, results });
    if (demo) return;
    for (const t of combo.tasks) {
      if (results[t.id] !== "pending") continue;
      fetch("/api/ee/correct", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ taskId: t.id, text: texts[t.id], combination: combo.id, mock: true }),
      })
        .then(async (r) => (r.ok ? ((await r.json()) as WritingCorrection) : ("error" as const)))
        .catch(() => "error" as const)
        .then((res) => {
          if (res !== "error") attemptSaved();
          setEe((cur) => (cur ? { ...cur, results: { ...cur.results, [t.id]: res } } : cur));
        });
    }
  }

  // ── Not signed in ──
  if (status !== "loading" && !user && step === "convocation") {
    return (
      <section className="hero-glow grid min-h-[70vh] place-items-center px-4 py-16 text-center">
        <div className="max-w-xl">
          <p className="eyebrow">Examen blanc complet · 2 h 47</p>
          <h1 className="mt-4 text-[40px] font-semibold leading-[1.05] sm:text-[54px]">Le TCF Canada, du début à la fin</h1>
          <p className="mt-5 text-lg text-cream/90">Connectez-vous pour recevoir votre convocation et passer les 4 épreuves enchaînées. Vos résultats sont enregistrés dans votre tableau de bord.</p>
          <a href={signInHref("/examen-blanc")} className="btn btn-coral mt-8 !px-10 !py-5">
            Se connecter pour commencer
          </a>
          <TrainingLinks />
        </div>
      </section>
    );
  }

  // ── Convocation ──
  if (step === "convocation") {
    const today = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    return (
      <div className="hero-glow">
        <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-14 sm:px-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="eyebrow">Examen blanc complet</p>
            <h1 className="mt-4 text-[40px] font-semibold leading-[1.05] sm:text-[56px]">Votre convocation au TCF Canada</h1>
            <p className="mt-5 text-lg text-cream/90">
              Les 4 épreuves enchaînées aux durées officielles, comme le jour J : vous entrez dans la salle, le surveillant donne les consignes, et le chronomètre
              ne s&apos;arrête plus. Prévoyez environ 3 heures.
            </p>
            <ol className="mt-8 space-y-3">
              {PLAN.map((p, i) => (
                <li key={p.skill} className="card flex items-center gap-4 px-5 py-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-coral font-head font-semibold text-white">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{p.name}</p>
                    <p className="text-sm text-muted">
                      {p.skill === "co" && picks?.co ? picks.co.label : p.skill === "ce" && picks?.ce ? picks.ce.label : p.skill === "ee" && picks?.combo ? `${picks.combo.monthLabel} · ${picks.combo.label}` : p.meta}
                    </p>
                  </div>
                  <span className="font-head text-lg font-semibold tabular-nums">{p.min} min</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-muted">Total : 2 h 47 d&apos;épreuves. Vous pouvez faire une courte pause entre deux épreuves.</p>
          </div>

          <div className="card-cream h-fit p-7 sm:p-9">
            <div className="flex items-start justify-between gap-4 border-b border-ink/10 pb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-dim">Convocation d&apos;entraînement</p>
                <p className="mt-1 font-head text-2xl font-semibold">TCF Canada</p>
              </div>
              <span className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-cream">2 h 47</span>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
              <div className="col-span-2">
                <dt className="text-dim">Candidat</dt>
                <dd className="text-lg font-semibold">{user?.name ?? "…"}</dd>
              </div>
              <div>
                <dt className="text-dim">N° de candidat</dt>
                <dd className="font-head text-lg font-semibold tabular-nums">{candidateNo}</dd>
              </div>
              <div>
                <dt className="text-dim">Poste</dt>
                <dd className="font-head text-lg font-semibold">n° {seat}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-dim">Date</dt>
                <dd className="font-semibold first-letter:uppercase">{today}</dd>
              </div>
              <label className="col-span-2 block">
                <span className="text-dim">Centre (Institut français d&apos;Algérie)</span>
                <select value={centre} onChange={(e) => setCentre(e.target.value)} className="mt-1 w-full rounded-full border border-ink/15 bg-white px-4 py-2.5 font-semibold">
                  {CENTRES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
            </dl>
            <p className="mt-5 rounded-[14px] bg-ink/5 p-3 text-xs text-dim">
              Document d&apos;entraînement TCFreussi, sans valeur officielle. La vraie convocation est délivrée par l&apos;Institut français après inscription sur
              IFAL.
            </p>
            <button className="btn btn-coral mt-6 w-full !py-4" disabled={!picks} onClick={() => setStep("preparation")}>
              Je me prépare →
            </button>
          </div>
        </div>
        <div className="mx-auto max-w-[1200px] px-4 pb-16 sm:px-10">
          <TrainingLinks />
        </div>
      </div>
    );
  }

  // ── Preparation ──
  if (step === "preparation") {
    return (
      <Preparation
        busy={busy}
        error={error}
        fullscreen={fullscreen}
        setFullscreen={setFullscreen}
        onBack={() => setStep("convocation")}
        onEnter={enterRoom}
      />
    );
  }

  // ── Exam room entry ──
  if (step === "salle" || step === "pause-ce" || step === "pause-ee") {
    const next = step === "salle" ? "co" : step === "pause-ce" ? "ce" : "ee";
    const prev = step === "pause-ce" ? "Compréhension orale" : step === "pause-ee" ? "Compréhension écrite" : null;
    return (
      <RoomScreen
        key={step}
        seat={seat}
        centre={centre}
        candidateNo={candidateNo}
        previous={prev}
        next={PLAN.find((p) => p.skill === next)!}
        index={SKILLS.indexOf(next) + 1}
        announce={ANNOUNCE[next]}
        onStart={() => setStep(next)}
      />
    );
  }

  if (step === "co" && series) {
    return (
      <TestRunner
        series={series.co}
        epreuve="comprehension-orale"
        mock={{
          onDone: (r) => {
            setCo(r);
            setStep("pause-ce");
          },
        }}
      />
    );
  }
  if (step === "ce" && series) {
    return (
      <TestRunner
        series={series.ce}
        epreuve="comprehension-ecrite"
        mock={{
          onDone: (r) => {
            setCe(r);
            setStep("pause-ee");
          },
        }}
      />
    );
  }
  if (step === "ee" && picks?.combo) {
    return (
      <WritingExam
        combo={picks.combo}
        onDone={(texts) => {
          correctWriting(texts);
          setStep("pause-eo");
        }}
      />
    );
  }
  if (step === "pause-eo") {
    return (
      <section className="grid min-h-[80vh] place-items-center px-4 py-12">
        <div className="max-w-xl text-center">
          <Medallion />
          <p className="eyebrow mt-6">Épreuves écrites terminées</p>
          <h1 className="mt-3 text-[34px] font-semibold leading-tight sm:text-[44px]">Copie rendue. Direction la salle d&apos;oral.</h1>
          <p className="mt-4 text-lg text-cream/90">
            Vos textes sont en cours de correction. L&apos;expression orale dure 12 minutes en face à face avec l&apos;examinatrice : tâche 1 (2 min), tâche 2 (2 min de
            préparation puis 3 min 30), tâche 3 (4 min 30).
          </p>
          <p className="mt-3 text-sm text-muted">Installez-vous au calme, micro prêt. Le jour J, l&apos;oral est enregistré.</p>
          <button className="btn btn-coral mt-8 !px-10 !py-5" onClick={() => setStep("eo")}>
            Entrer en salle d&apos;oral
          </button>
        </div>
      </section>
    );
  }
  if (step === "eo") {
    return (
      <>
        <Examiner
          mock={{
            onDone: (ev) => {
              setEo(ev);
              if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
              setStep("resultats");
            },
          }}
        />
      </>
    );
  }

  // ── Results ──
  return <Results co={co} ce={ce} ee={ee} combo={picks?.combo ?? null} eo={eo} candidateNo={candidateNo} centre={centre} />;
}

function TrainingLinks() {
  const items = [
    { to: "/entrainement/comprehension-orale", label: "Compréhension orale", meta: "35 min" },
    { to: "/entrainement/comprehension-ecrite", label: "Compréhension écrite", meta: "60 min" },
    { to: "/expression-ecrite", label: "Expression écrite", meta: "60 min" },
    { to: "/expression-orale", label: "Expression orale", meta: "12 min" },
  ];
  return (
    <div className="mt-12 text-left">
      <p className="eyebrow">Ou entraînez-vous épreuve par épreuve</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((i) => (
          <a key={i.to} href={i.to} className="card flex items-center justify-between gap-3 px-5 py-4 hover:ring-2 hover:ring-coral">
            <span className="font-semibold">{i.label}</span>
            <span className="text-sm text-muted">{i.meta} ↗</span>
          </a>
        ))}
      </div>
    </div>
  );
}

function Medallion() {
  return (
    <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-ok/20 text-4xl text-ok ring-8 ring-ok/10" aria-hidden>
      ✓
    </span>
  );
}

// ── Preparation: checklist, sound and microphone checks ──

const CHECKLIST = [
  "Je suis dans un endroit calme, pour environ 3 heures",
  "Mon téléphone est en silencieux et rangé hors de portée",
  "J'ai de l'eau, et je n'ai ni dictionnaire ni notes à côté de moi",
  "Je sais qu'en compréhension orale chaque document ne passe qu'une fois",
];

function Preparation({
  busy,
  error,
  fullscreen,
  setFullscreen,
  onBack,
  onEnter,
}: {
  busy: boolean;
  error: string;
  fullscreen: boolean;
  setFullscreen: (v: boolean) => void;
  onBack: () => void;
  onEnter: () => void;
}) {
  const [checked, setChecked] = useState<boolean[]>(() => CHECKLIST.map(() => false));
  const [sound, setSound] = useState<"idle" | "playing" | "ok">("idle");
  const [mic, setMic] = useState<"idle" | "on" | "ok" | "denied">("idle");
  const bar = useRef<HTMLDivElement>(null);
  const stop = useRef<(() => void) | null>(null);

  useEffect(() => () => stop.current?.(), []);

  function testSound() {
    const synth = window.speechSynthesis;
    if (!synth) return setSound("ok");
    setSound("playing");
    const u = new SpeechSynthesisUtterance("Bonjour. Ceci est un test du son. Si vous m'entendez clairement, votre casque est prêt pour l'examen.");
    u.lang = "fr-FR";
    const v = synth.getVoices().find((x) => x.lang.toLowerCase().startsWith("fr"));
    if (v) u.voice = v;
    u.onend = () => setSound("ok");
    u.onerror = () => setSound("ok");
    synth.cancel();
    synth.speak(u);
  }

  async function testMic() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new AudioContext();
      const an = ctx.createAnalyser();
      an.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(an);
      const data = new Uint8Array(an.fftSize);
      let raf = 0;
      let heard = 0;
      setMic("on");
      const tick = () => {
        an.getByteTimeDomainData(data);
        let sum = 0;
        for (const v of data) sum += ((v - 128) / 128) ** 2;
        const lvl = Math.min(1, Math.sqrt(sum / data.length) * 5);
        if (bar.current) bar.current.style.width = `${Math.round(lvl * 100)}%`;
        if (lvl > 0.25 && ++heard > 8) setMic("ok");
        raf = requestAnimationFrame(tick);
      };
      tick();
      stop.current = () => {
        cancelAnimationFrame(raf);
        stream.getTracks().forEach((t) => t.stop());
        void ctx.close();
      };
    } catch {
      setMic("denied");
    }
  }

  const ready = checked.every(Boolean);

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-14 sm:px-10">
      <button className="text-sm text-muted underline" onClick={onBack}>
        ← Convocation
      </button>
      <p className="eyebrow mt-6">Avant d&apos;entrer dans la salle</p>
      <h1 className="mt-3 text-[36px] font-semibold leading-[1.05] sm:text-[50px]">Préparez-vous comme le jour J</h1>
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="card p-7">
          <h2 className="text-xl font-semibold">1. Votre installation</h2>
          <ul className="mt-5 space-y-3">
            {CHECKLIST.map((item, i) => (
              <li key={item}>
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={checked[i]}
                    onChange={(e) => setChecked((c) => c.map((v, j) => (j === i ? e.target.checked : v)))}
                    className="mt-1 h-5 w-5 shrink-0 accent-[#ff5b2e]"
                  />
                  <span className={checked[i] ? "text-cream" : "text-muted"}>{item}</span>
                </label>
              </li>
            ))}
          </ul>
          <label className="mt-6 flex cursor-pointer items-start gap-3 border-t border-white/10 pt-5">
            <input type="checkbox" checked={fullscreen} onChange={(e) => setFullscreen(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[#ff5b2e]" />
            <span className="text-muted">Passer en plein écran pendant l&apos;examen (recommandé)</span>
          </label>
        </div>

        <div className="space-y-6">
          <div className="card p-7">
            <h2 className="text-xl font-semibold">2. Le son</h2>
            <p className="mt-2 text-muted">Mettez votre casque et réglez le volume : les documents de l&apos;écoute ne passent qu&apos;une fois.</p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <button className="btn btn-ghost" onClick={testSound} disabled={sound === "playing"}>
                {sound === "playing" ? "Lecture…" : "▶ Tester le son"}
              </button>
              {sound === "ok" && <span className="font-semibold text-ok">✓ Son testé</span>}
            </div>
          </div>
          <div className="card p-7">
            <h2 className="text-xl font-semibold">3. Le micro</h2>
            <p className="mt-2 text-muted">Pour l&apos;expression orale. Dites quelques mots : la barre doit bouger.</p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <button className="btn btn-ghost" onClick={testMic} disabled={mic === "on" || mic === "ok"}>
                🎙 Tester le micro
              </button>
              {mic === "ok" && <span className="font-semibold text-ok">✓ Micro fonctionnel</span>}
              {mic === "denied" && <span className="text-sm text-coral">Micro refusé : autorisez-le dans le navigateur, ou répondez au clavier à l&apos;oral.</span>}
            </div>
            {(mic === "on" || mic === "ok") && (
              <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10">
                <div ref={bar} className="h-full w-0 rounded-full bg-ok transition-[width] duration-75" />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8 rounded-[20px] border border-white/10 bg-raised-2 p-6 text-sm text-muted">
        <p className="font-semibold text-cream">Règles de la salle</p>
        <p className="mt-2">
          Une fois une épreuve terminée, vous ne pouvez plus y revenir. Le chronomètre officiel tourne en continu et l&apos;épreuve se termine automatiquement à la fin
          du temps. Lancer l&apos;examen blanc utilise une de vos simulations d&apos;expression orale.
        </p>
      </div>

      {error && (
        <p role="alert" className="mt-6 rounded-[14px] bg-coral/15 p-4">
          {error === "no_sessions" ? (
            <>
              Vous n&apos;avez plus de simulation orale disponible pour un examen blanc.{" "}
              <Link to="/tarifs" className="font-semibold text-coral underline">
                Voir les forfaits
              </Link>
            </>
          ) : (
            error
          )}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-5">
        <button className="btn btn-coral !px-10 !py-5" disabled={!ready || busy} onClick={onEnter}>
          {busy ? "Ouverture de la salle…" : "Entrer dans la salle d'examen"}
        </button>
        {!ready && <span className="text-sm text-muted">Cochez les 4 points de la liste pour entrer.</span>}
      </div>
    </div>
  );
}

// ── Exam room: the supervisor's instructions, then the test starts ──

function RoomScreen({
  seat,
  centre,
  candidateNo,
  previous,
  next,
  index,
  announce,
  onStart,
}: {
  seat: number;
  centre: string;
  candidateNo: string;
  previous: string | null;
  next: (typeof PLAN)[number];
  index: number;
  announce: string[];
  onStart: () => void;
}) {
  const COUNT = previous ? 0 : 20;
  const [left, setLeft] = useState(COUNT);
  const [shown, setShown] = useState(previous ? announce.length : 1);

  useEffect(() => {
    if (previous) return;
    speak(announce);
    const id = setInterval(() => setShown((n) => Math.min(announce.length, n + 1)), 3500);
    return () => {
      clearInterval(id);
      window.speechSynthesis?.cancel();
    };
  }, [announce, previous]);

  useEffect(() => {
    if (!COUNT) return;
    const id = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(id);
  }, [COUNT]);
  useEffect(() => {
    if (COUNT && left === 0) {
      window.speechSynthesis?.cancel();
      onStart();
    }
  }, [left, COUNT, onStart]);

  return (
    <section className="min-h-screen bg-page">
      <div className="mx-auto grid max-w-[1300px] gap-8 px-4 py-8 sm:px-10 lg:grid-cols-[1.4fr_1fr] lg:items-center lg:py-14">
        <div className="overflow-hidden rounded-[24px] shadow-2xl shadow-black/40">
          <ExamRoom seat={seat} centre={`Institut français · ${centre}`} board={[`TCF Canada · Épreuve ${index}/4`, next.name, `Durée : ${next.min} minutes`, `Candidat n° ${candidateNo}`]} />
        </div>
        <div>
          {previous ? (
            <div className="flex items-center gap-4">
              <Medallion />
              <div>
                <p className="eyebrow">Épreuve terminée</p>
                <p className="text-xl font-semibold">{previous}</p>
              </div>
            </div>
          ) : (
            <p className="eyebrow">Salle d&apos;examen · poste n° {seat}</p>
          )}
          <h1 className="mt-5 text-[32px] font-semibold leading-tight sm:text-[42px]">
            {previous ? "Prochaine épreuve" : "Le surveillant prend la parole"}
          </h1>
          <div className="mt-5 space-y-3" aria-live="polite">
            {announce.slice(0, shown).map((l) => (
              <p key={l} className="rounded-[16px] bg-raised-2 px-5 py-3 text-lg text-cream/90">
                « {l} »
              </p>
            ))}
          </div>
          <div className="card mt-6 flex items-center justify-between gap-4 px-5 py-4">
            <div>
              <p className="font-semibold">
                Épreuve {index}/4 · {next.name}
              </p>
              <p className="text-sm text-muted">{next.meta}</p>
            </div>
            <span className="shrink-0 whitespace-nowrap font-head text-2xl font-semibold tabular-nums">{next.min} min</span>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              className="btn btn-coral !px-8 !py-4"
              onClick={() => {
                window.speechSynthesis?.cancel();
                onStart();
              }}
            >
              {previous ? "Commencer l'épreuve" : "Je suis prêt(e)"}
            </button>
            {COUNT > 0 && <span className="text-muted">Début automatique dans {left} s</span>}
            {previous && <span className="text-sm text-muted">Prenez une courte pause si besoin : le chronomètre démarre quand vous cliquez.</span>}
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Results: CEFR per skill first, overall level = weakest skill, NCLC 7 check ──

export function Results({
  co,
  ce,
  ee,
  combo,
  eo,
  candidateNo,
  centre,
}: {
  co: GradeResult | null;
  ce: GradeResult | null;
  ee: { texts: Record<string, string>; results: Record<string, WritingCorrection | "error" | "pending" | "empty"> } | null;
  combo: WritingCombination | null;
  eo: ExaminerResult | null | undefined;
  candidateNo: string;
  centre: string;
}) {
  const eeList = ee ? Object.values(ee.results) : [];
  const eePending = eeList.includes("pending");
  const eeScores = eeList.map((r) => (typeof r === "object" ? r.score : r === "empty" ? 0 : null));
  const eeScore = !ee || eePending || eeScores.some((s) => s === null) ? null : Math.round(eeScores.reduce<number>((a, b) => a + (b ?? 0), 0) / eeScores.length);

  const scores: Record<Skill, number | null> = { co: co?.score ?? null, ce: ce?.score ?? null, ee: eeScore, eo: eo ? eo.note_globale : null };
  const known = SKILLS.filter((s) => scores[s] !== null);
  const weakest = known.reduce<Skill | null>((w, s) => {
    if (!w) return s;
    const a = CECR_ORDER.indexOf(levelFor(s, scores[s]!));
    const b = CECR_ORDER.indexOf(levelFor(w, scores[w]!));
    return a < b || (a === b && nclc(s, scores[s]!) < nclc(w, scores[w]!)) ? s : w;
  }, null);
  const complete = known.length === 4;
  const nclc7 = SKILLS.map((s) => scores[s] !== null && nclc(s, scores[s]!) >= 7);
  const max: Record<Skill, number> = { co: 699, ce: 699, ee: 20, eo: 20 };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-10">
      <p className="eyebrow">Résultats · examen blanc · candidat n° {candidateNo} · {centre}</p>
      <div className="mt-6 rounded-[24px] bg-[#16171b] p-8 ring-1 ring-white/10 sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-muted">Niveau global (compétence la plus faible)</p>
            <p className="mt-2 font-head text-[64px] font-semibold leading-none sm:text-[84px]">{weakest ? levelFor(weakest, scores[weakest]!) : "—"}</p>
            {weakest && <p className="mt-3 text-muted">À travailler en priorité : {SKILL_LABELS[weakest]}</p>}
          </div>
          <div className="w-full max-w-sm">
            <p className="text-sm font-semibold">Objectif NCLC 7 (Entrée express)</p>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {SKILLS.map((s, i) => (
                <div key={s}>
                  <div className={`h-3 rounded-full ${scores[s] === null ? "bg-white/10" : nclc7[i] ? "bg-ok" : "bg-coral"}`} />
                  <p className="mt-1 text-center text-[11px] uppercase text-muted">{s}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-sm text-muted">
              {!complete
                ? eePending
                  ? "Correction de l'expression écrite en cours…"
                  : "Résultats partiels."
                : nclc7.every(Boolean)
                  ? "NCLC 7 atteint dans les 4 compétences. Continuez comme ça."
                  : `NCLC 7 pas encore atteint en ${SKILLS.filter((_, i) => !nclc7[i]).map((s) => SKILL_LABELS[s].toLowerCase()).join(", ")}.`}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {SKILLS.map((s) => {
          const v = scores[s];
          return (
            <div key={s} className="card p-6">
              <p className="text-sm text-muted">{SKILL_LABELS[s]}</p>
              {v === null ? (
                <p className="mt-3 text-muted">
                  {s === "ee" && eePending ? "Correction en cours…" : s === "eo" ? "Non évaluée (examinatrice IA non activée)" : "Non évaluée"}
                </p>
              ) : (
                <>
                  <p className="mt-2 font-head text-4xl font-semibold">{levelFor(s, v)}</p>
                  <p className="mt-1 font-semibold">
                    {v}
                    <span className="text-muted">/{max[s]}</span>
                    {(s === "co" || s === "ce") && <span className="text-xs text-muted"> estimation</span>}
                  </p>
                  <p className="mt-2 text-xs text-muted">Équivalent immigration : {nclcLabel(nclc(s, v))}</p>
                </>
              )}
            </div>
          );
        })}
      </div>

      {ee && combo && (
        <div className="mt-10">
          <h2 className="text-2xl font-semibold">Expression écrite · vos 3 copies</h2>
          <div className="mt-4 space-y-3">
            {combo.tasks.map((t) => {
              const r = ee.results[t.id];
              return (
                <details key={t.id} className="card p-5">
                  <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3">
                    <span className="font-semibold">{t.title}</span>
                    <span className="text-sm text-muted">
                      {r === "pending" ? "correction en cours…" : r === "empty" ? "copie vide · 0/20" : r === "error" ? "correction indisponible" : `${r.score}/20 · ${r.cecr}`}
                    </span>
                  </summary>
                  <p className="mt-4 whitespace-pre-line text-sm text-cream/80">{ee.texts[t.id] || "—"}</p>
                  {typeof r === "object" && (
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <div>
                        {r.criteria.map((c) => (
                          <p key={c.name} className="text-sm">
                            <span className="font-semibold">
                              {c.name} : {c.score}/{c.max}
                            </span>{" "}
                            <span className="text-muted">{c.comment}</span>
                          </p>
                        ))}
                        <p className="mt-3 text-sm font-semibold">À travailler</p>
                        <ul className="list-disc pl-5 text-sm text-muted">
                          {r.fixes.map((f) => (
                            <li key={f}>{f}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-sm font-semibold">Version corrigée</p>
                        <p className="mt-1 whitespace-pre-line text-sm text-cream/80">{r.correctedVersion}</p>
                      </div>
                    </div>
                  )}
                </details>
              );
            })}
          </div>
        </div>
      )}

      {eo && (
        <div className="mt-10 card p-6">
          <h2 className="text-2xl font-semibold">Expression orale</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {eo.taches.map((t) => (
              <div key={t.tache} className="rounded-[14px] bg-white/5 p-4">
                <p className="font-semibold">
                  Tâche {t.tache} · {t.note}/20
                </p>
                <p className="mt-1 text-sm text-muted">{t.commentaire}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm font-semibold">Points forts</p>
          <ul className="list-disc pl-5 text-sm text-muted">
            {eo.points_forts.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <p className="mt-3 text-sm font-semibold">À travailler</p>
          <ul className="list-disc pl-5 text-sm text-muted">
            {eo.axes_progres.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      )}

      {[co, ce].map((g, k) =>
        g ? (
          <details key={k} className="card mt-6 p-5">
            <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3">
              <span className="text-lg font-semibold">
                {k === 0 ? "Compréhension orale" : "Compréhension écrite"} · correction détaillée
              </span>
              <span className="text-sm text-muted">
                {g.correct}/{g.total} · {g.seriesLabel}
              </span>
            </summary>
            <ol className="mt-4 space-y-3">
              {g.review.map((q, i) => (
                <li key={q.id} className="rounded-[14px] bg-white/5 p-4 text-sm">
                  <p className="font-semibold">
                    {i + 1}. {q.question}{" "}
                    <span className={q.correct ? "text-ok" : "text-coral"}>{q.correct ? "✓" : q.chosen === null ? "· sans réponse" : "✗"}</span>
                  </p>
                  {!q.correct && (
                    <>
                      <p className="mt-1 text-muted">
                        Bonne réponse : <span className="text-cream">{q.options[q.answer]}</span>
                      </p>
                      <p className="mt-1 italic text-cream/80">{q.justification}</p>
                      <p className="mt-1 text-muted">{q.explanation}</p>
                    </>
                  )}
                </li>
              ))}
            </ol>
          </details>
        ) : null,
      )}
      <p className="mt-3 text-xs text-dim">
        Scores d&apos;entraînement : le vrai score TCF des compréhensions est pondéré par la difficulté des questions. B2 ne garantit pas le NCLC 7 : seul le score exact le
        prouve.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/tableau-de-bord" className="btn btn-coral">
          Tableau de bord
        </Link>
        {weakest && (
          <a
            href={{ co: "/entrainement/comprehension-orale", ce: "/entrainement/comprehension-ecrite", ee: "/expression-ecrite", eo: "/expression-orale" }[weakest]}
            className="btn btn-ghost"
          >
            S&apos;entraîner en {SKILL_LABELS[weakest].toLowerCase()}
          </a>
        )}
      </div>
    </div>
  );
}
