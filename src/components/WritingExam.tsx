import { useEffect, useRef, useState } from "react";
import type { WritingCombination, WritingTask } from "@/lib/content";
import { countWords } from "@/lib/scoring";

const TOTAL_SEC = 60 * 60;

function fmt(sec: number) {
  const s = Math.max(0, sec);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function lengthState(t: WritingTask, words: number): "short" | "ok" | "long" {
  return words < t.minWords ? "short" : words > t.maxWords ? "long" : "ok";
}

/**
 * Writing test inside the full mock: the 3 tasks of one combination, a single 60-minute clock,
 * free movement between tasks. The copies are handed in when the candidate finishes or time is up.
 */
export default function WritingExam({ combo, onDone }: { combo: WritingCombination; onDone: (texts: Record<string, string>) => void }) {
  const [tab, setTab] = useState(0);
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [left, setLeft] = useState(TOTAL_SEC);
  const done = useRef(false);
  const textsRef = useRef(texts);
  textsRef.current = texts;

  const handIn = () => {
    if (done.current) return;
    done.current = true;
    onDone(textsRef.current);
  };

  useEffect(() => {
    const id = setInterval(() => setLeft((l) => (l > 0 ? l - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (left === 0) handIn();
  });

  const task = combo.tasks[tab];
  const text = texts[task.id] ?? "";
  const words = countWords(text);
  const state = lengthState(task, words);
  const pct = Math.min(100, (words / task.maxWords) * 100);

  return (
    <div className="mx-auto max-w-[1300px] px-4 py-8 sm:px-10">
      <div className="exam-sticky sticky top-[84px] z-30 -mx-4 mb-6 border-b border-white/10 bg-page/95 px-4 py-4 backdrop-blur sm:-mx-10 sm:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm text-muted">Épreuve 3 / 4 · Expression écrite · 3 tâches</p>
            <div className="mt-2 flex flex-wrap gap-2" role="tablist">
              {combo.tasks.map((t, i) => {
                const w = countWords(texts[t.id] ?? "");
                return (
                  <button
                    key={t.id}
                    role="tab"
                    aria-selected={tab === i}
                    onClick={() => setTab(i)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === i ? "bg-coral text-white" : "bg-white/10 text-cream"}`}
                  >
                    Tâche {i + 1} · {w} mots{lengthState(t, w) === "ok" ? " ✓" : ""}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className={`rounded-full px-5 py-2 font-head text-xl font-semibold tabular-nums ${left <= 300 ? "bg-coral text-white" : "bg-raised-2"}`} aria-live="polite">
              {fmt(left)}
            </div>
            <button
              className="btn btn-ghost"
              onClick={() => {
                const empty = combo.tasks.filter((t) => !(texts[t.id] ?? "").trim()).length;
                if (confirm(empty ? `Rendre la copie ? ${empty} tâche(s) vide(s).` : "Rendre la copie et passer à l'oral ?")) handIn();
              }}
            >
              Rendre la copie
            </button>
          </div>
        </div>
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
            rows={16}
            maxLength={6000}
            spellCheck={false}
            autoCorrect="off"
            lang="fr"
            aria-label={`Votre texte pour la ${task.title}`}
            placeholder="Écrivez votre texte ici… (le correcteur orthographique est désactivé, comme le jour J)"
            className="w-full rounded-[16px] border border-white/15 bg-raised-2 p-5 text-lg leading-relaxed text-cream outline-none focus:border-coral"
          />
          <div className="mt-3 flex items-center gap-3">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
              <div className={`h-full rounded-full ${state === "ok" ? "bg-ok" : "bg-coral"}`} style={{ width: `${pct}%` }} />
            </div>
            <span className="shrink-0 text-right text-sm text-muted">
              {words} mots · {state === "short" ? `minimum ${task.minWords}` : state === "long" ? `maximum ${task.maxWords}` : "longueur correcte"}
            </span>
          </div>
          <div className="mt-5 flex justify-between gap-3">
            <button className="btn btn-ghost" disabled={tab === 0} onClick={() => setTab(tab - 1)}>
              ← Tâche précédente
            </button>
            {tab < combo.tasks.length - 1 && (
              <button className="btn btn-coral" onClick={() => setTab(tab + 1)}>
                Tâche suivante →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
