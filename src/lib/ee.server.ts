// Server-only: written-production correction (Claude), with the same rubric as the exam.
import Anthropic from "@anthropic-ai/sdk";
import { ALL_WRITING_TASKS, type WritingTask } from "@/lib/bank/content.server";
import type { WritingCorrection } from "@/lib/content";
import { cefrFor20, countWords, nclc } from "@/lib/scoring";

const MODEL = "claude-opus-5-5";

export function findWritingTask(id: string): WritingTask | undefined {
  return ALL_WRITING_TASKS.find((t) => t.id === id);
}

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["criteria", "correctedVersion", "strengths", "fixes"],
  properties: {
    criteria: {
      type: "array",
      description: "Exactement 4 critères, dans l'ordre du barème.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "score", "max", "comment"],
        properties: {
          name: { type: "string" },
          score: { type: "number" },
          max: { type: "integer" },
          comment: { type: "string" },
        },
      },
    },
    correctedVersion: { type: "string" },
    strengths: { type: "array", items: { type: "string" } },
    fixes: { type: "array", items: { type: "string" } },
  },
} as const;

const RUBRIC: [string, number][] = [
  ["Respect de la consigne et longueur", 4],
  ["Capacité à informer et/ou décrire / argumenter selon la tâche", 6],
  ["Lexique et orthographe", 5],
  ["Morphosyntaxe et cohérence", 5],
];

export async function correctWriting(task: WritingTask, text: string): Promise<WritingCorrection> {
  const wordCount = countWords(text);
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const prompt = [
    `Tu corriges une copie d'expression écrite du TCF Canada, comme un correcteur formé par France Éducation international. Sois exigeant mais juste, et calibré sur les critères officiels.`,
    `Tâche : ${task.title}. Consigne : ${task.consigne}`,
    `Longueur attendue : ${task.minWords} à ${task.maxWords} mots. La copie en compte ${wordCount}. Hors limites, la note doit en tenir compte (une tâche 3 doit contenir un résumé des deux points de vue de 40 à 60 mots puis une opinion défendue).`,
    `Critères à noter séparément (barème total 20) : ${RUBRIC.map(([n, m]) => `« ${n} » (sur ${m})`).join(", ")}. La somme des critères donne la note totale sur 20.`,
    `Donne aussi : une version corrigée complète de la copie (même longueur approximative, en gardant les idées du candidat), 2 ou 3 points forts concrets, et les 3 points précis à travailler en priorité, avec des exemples tirés de la copie. Rédige tout en français.`,
    `Copie du candidat :\n${text}`,
  ].join("\n\n");

  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium", format: { type: "json_schema", schema: SCHEMA } },
    messages: [{ role: "user", content: prompt }],
  });
  if (response.stop_reason === "refusal") throw new Error("correction_refused");
  const raw = response.content
    .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");
  const parsed = JSON.parse(raw) as Omit<WritingCorrection, "score" | "cecr" | "nclc" | "wordCount">;

  // Keep the official rubric: 4 criteria with fixed maxima, scores clamped, total = sum.
  const criteria = RUBRIC.map(([name, max], i) => {
    const c = parsed.criteria[i];
    const score = Math.max(0, Math.min(max, Math.round((c?.score ?? 0) * 2) / 2));
    return { name, max, score, comment: c?.comment ?? "" };
  });
  const score = Math.round(criteria.reduce((s, c) => s + c.score, 0));
  return { ...parsed, criteria, score, cecr: cefrFor20(score), nclc: nclc("ee", score), wordCount };
}
