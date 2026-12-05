"use client";
import { useState } from "react";
import { cefrLevel, nclc, nclcLabel, SKILL_LABELS, SKILL_MAX, type Skill } from "@/lib/scoring";

const SKILLS: Skill[] = ["ce", "co", "ee", "eo"];

export default function NclcCalculator() {
  const [scores, setScores] = useState<Record<Skill, string>>({ ce: "", co: "", ee: "", eo: "" });
  const levels = SKILLS.map((s) => (scores[s] === "" ? null : nclc(s, Math.min(Number(scores[s]), SKILL_MAX[s]))));
  const filled = levels.filter((l): l is number => l !== null);
  const overall = filled.length === 4 ? Math.min(...filled) : null;

  return (
    <div className="card-cream p-6 sm:p-10">
      <div className="grid gap-5 sm:grid-cols-2">
        {SKILLS.map((s, i) => (
          <label key={s} className="block">
            <span className="mb-2 block text-sm font-bold uppercase tracking-wide text-dim">
              {SKILL_LABELS[s]} <span className="font-normal normal-case">/ {SKILL_MAX[s]}</span>
            </span>
            <div className="flex items-center gap-3">
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={SKILL_MAX[s]}
                value={scores[s]}
                onChange={(e) => setScores({ ...scores, [s]: e.target.value })}
                placeholder="Score"
                className="w-full rounded-full border border-ink/15 bg-white px-5 py-3 text-lg font-semibold outline-none focus:border-coral"
              />
              <span className="min-w-[96px] rounded-full bg-ink px-3 py-2 text-center text-sm font-bold text-cream">
                {levels[i] === null ? "—" : nclcLabel(levels[i]!)}
              </span>
            </div>
            {(s === "ce" || s === "co") && scores[s] !== "" && (
              <span className="mt-1 block pl-5 text-sm text-dim">Niveau {cefrLevel(Number(scores[s]))}</span>
            )}
          </label>
        ))}
      </div>
      <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-[16px] bg-ink p-6 text-cream sm:flex-row sm:items-center">
        <div>
          <p className="text-sm uppercase tracking-wide text-muted">Votre niveau global (compétence la plus faible)</p>
          <p className="font-head text-3xl font-semibold">{overall === null ? "Complétez les 4 scores" : nclcLabel(overall)}</p>
        </div>
        {overall !== null && (
          <p className="max-w-xs text-sm text-muted">
            {overall >= 7
              ? "Ce niveau atteint le NCLC 7 souvent demandé pour Entrée express."
              : "Visez le NCLC 7 dans chaque compétence pour maximiser vos points Entrée express."}
          </p>
        )}
      </div>
    </div>
  );
}
