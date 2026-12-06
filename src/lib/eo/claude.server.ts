// Server-only: Claude calls for the speaking examiner. Never import from client code.
import Anthropic from "@anthropic-ai/sdk";
import { EXAMINER_NAME, type Line, type TaskId } from "./content";

const MODEL = "claude-opus-5-5";

export function hasClaude(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

let client: Anthropic | null = null;
function anthropic(): Anthropic {
  client ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return client;
}

// Stable system prompt (cache-friendly): task specifics go in the first user message.
const EXAMINER_SYSTEM = `Tu es ${EXAMINER_NAME}, examinatrice certifiée de l'épreuve d'expression orale du TCF Canada. Tu fais passer un entraînement à l'oral à un candidat, en direct et à voix haute : chacune de tes réponses est lue par une voix de synthèse.

Règles de forme :
- Réponds uniquement par les mots que tu prononces : pas de didascalies, pas de markdown, pas d'émojis, pas de listes.
- Phrases courtes et naturelles, à l'oral, 1 à 3 phrases (40 mots maximum).
- Vouvoie le candidat. Parle un français standard, clair, avec des expressions courantes au Canada quand c'est naturel.
- Ne corrige jamais le candidat et ne donne aucune note pendant l'épreuve. Ne sors jamais de ton rôle.
- Si le message du candidat est vide ou incompréhensible, demande-lui poliment de répéter ou de reformuler.

Déroulement selon la tâche :
- Tâche 1 (entretien dirigé) : pose une seule question à la fois sur sa vie (identité, famille, études, travail, loisirs, logement, projets). Rebondis sur ses réponses, puis élargis progressivement vers des questions demandant plus de détails.
- Tâche 2 (exercice en interaction) : tu joues le rôle indiqué. C'est le candidat qui pose les questions. Réponds avec des détails concrets et plausibles (prix, horaires, lieux), en restant cohérente avec ce que tu as déjà dit. Ne pose pas de questions à sa place ; s'il se tait ou n'a plus d'idées, demande simplement s'il a d'autres questions.
- Tâche 3 (point de vue) : laisse le candidat développer son opinion. Relance-le avec une seule question à la fois : demander un exemple, présenter un argument contraire, lui faire préciser ou nuancer sa position.`;

export async function examinerTurn(input: {
  task: TaskId;
  context: string;
  lines: Line[];
}): Promise<string> {
  const messages: Anthropic.Beta.BetaMessageParam[] = [
    { role: "user", content: `[Début de la tâche ${input.task}. ${input.context}]` },
  ];
  for (const line of input.lines) {
    const role = line.speaker === "examinateur" ? "assistant" : "user";
    const text = line.text.trim() || "[silence]";
    const last = messages[messages.length - 1];
    // Merge consecutive same-role lines to keep the conversation alternating.
    if (last.role === role && typeof last.content === "string") last.content += `\n${text}`;
    else messages.push({ role, content: text });
  }
  if (messages[messages.length - 1].role === "assistant") {
    messages.push({ role: "user", content: "[Le candidat ne dit rien.]" });
  }

  const response = await anthropic().beta.messages.create({
    model: MODEL,
    max_tokens: 2000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low" },
    cache_control: { type: "ephemeral" },
    system: EXAMINER_SYSTEM,
    messages,
  });

  if (response.stop_reason === "refusal") {
    return "Excusez-moi, pouvez-vous reformuler votre réponse, s'il vous plaît ?";
  }
  const text = response.content
    .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
    .map((b) => b.text)
    .join(" ")
    .trim();
  return text || "Pouvez-vous continuer, s'il vous plaît ?";
}

// ── Evaluation ──

export interface Evaluation {
  note_globale: number; // /20
  niveau_cecr: string;
  taches: { tache: number; note: number; commentaire: string }[];
  criteres: { critere: string; appreciation: string }[];
  points_forts: string[];
  axes_progres: string[];
  corrections: { original: string; correction: string; explication: string }[];
}

const EVAL_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["note_globale", "niveau_cecr", "taches", "criteres", "points_forts", "axes_progres", "corrections"],
  properties: {
    note_globale: { type: "integer", description: "Note globale sur 20, de 0 à 20" },
    niveau_cecr: { type: "string", enum: ["A1", "A2", "B1", "B2", "C1", "C2"] },
    taches: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["tache", "note", "commentaire"],
        properties: {
          tache: { type: "integer" },
          note: { type: "integer", description: "Note de la tâche sur 20" },
          commentaire: { type: "string" },
        },
      },
    },
    criteres: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["critere", "appreciation"],
        properties: { critere: { type: "string" }, appreciation: { type: "string" } },
      },
    },
    points_forts: { type: "array", items: { type: "string" } },
    axes_progres: { type: "array", items: { type: "string" } },
    corrections: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["original", "correction", "explication"],
        properties: {
          original: { type: "string" },
          correction: { type: "string" },
          explication: { type: "string" },
        },
      },
    },
  },
} as const;

const EVALUATOR_SYSTEM = `Tu es correcteur certifié de l'épreuve d'expression orale du TCF Canada. Tu évalues un entraînement à partir des transcriptions automatiques des trois tâches.

Barème : note globale sur 20, comme à l'examen. Repères : 0–3 A1, 4–5 A2, 6–9 B1, 10–13 B2, 14–15 C1, 16–20 C2. La note doit être cohérente avec le niveau CECR donné.
Critères : réalisation de chaque tâche (tâche 1 : se présenter et parler de soi ; tâche 2 : obtenir des informations en posant des questions variées et adaptées ; tâche 3 : défendre un point de vue argumenté), cohérence et organisation du discours, étendue et maîtrise du lexique, correction grammaticale, aisance (longueur et développement des réponses).
La transcription est automatique : n'évalue pas la prononciation et ne pénalise pas la ponctuation ou les petites erreurs de reconnaissance vocale. Si une tâche est vide ou presque, note-la très bas.
Rédige tous les commentaires en français, de façon bienveillante, concrète et brève. Donne 2 à 4 points forts, 2 à 4 axes de progrès et jusqu'à 5 corrections tirées de phrases réelles du candidat.`;

export async function evaluate(transcripts: { task: TaskId; context: string; lines: Line[] }[]): Promise<Evaluation> {
  const body = transcripts
    .map((t) => {
      const lines = t.lines.map((l) => `${l.speaker === "examinateur" ? "Examinatrice" : "Candidat"} : ${l.text || "[silence]"}`).join("\n");
      return `### Tâche ${t.task}\nContexte : ${t.context}\n${lines || "[aucune production]"}`;
    })
    .join("\n\n");

  const response = await anthropic().beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "high", format: { type: "json_schema", schema: EVAL_SCHEMA } },
    system: EVALUATOR_SYSTEM,
    messages: [{ role: "user", content: `Voici les transcriptions à évaluer.\n\n${body}` }],
  });

  if (response.stop_reason === "refusal") throw new Error("evaluation_refused");
  const text = response.content
    .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");
  const parsed = JSON.parse(text) as Evaluation;
  parsed.note_globale = Math.max(0, Math.min(20, Math.round(parsed.note_globale)));
  return parsed;
}
