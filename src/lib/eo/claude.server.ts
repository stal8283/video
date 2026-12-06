// Server-only: Claude calls for the speaking examiner. Never import from client code.
import Anthropic from "@anthropic-ai/sdk";
import { EXAMINER_NAME, type Line, type TaskId } from "./content";
import { SPEAKING_TASK1_QUESTIONS, SPEAKING_TASK2, SPEAKING_TASK3 } from "@/lib/bank/content.server";
import { cefrFor20 } from "@/lib/scoring";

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

Durées officielles FEI, déjà annoncées au candidat et affichées sur son minuteur : tâche 1 = 2 minutes ; tâche 2 = 2 minutes de préparation puis 3 minutes 30 d'échange ; tâche 3 = 4 minutes 30 ; épreuve complète = 12 minutes. Si tu mentionnes une durée, utilise EXACTEMENT celles-là — jamais une autre.

C'est une conversation en direct : réagis d'abord brièvement à ce que le candidat vient de dire (« D'accord… », « Je vois… »), puis enchaîne avec ta relance ou ta question suivante, sans jamais en poser deux à la fois. Les consignes propres à la tâche en cours sont données au début de la conversation.`;

/**
 * What the examiner knows for a task. Task 2 fact sheets and task 3 briefs come from the server-side
 * bank, looked up by id: the browser never sees them and can't change them.
 */
export function taskContext(task: TaskId, ref: string): string {
  if (task === 1) {
    return `Tâche 1 du TCF Canada, entretien dirigé (2 minutes, sans préparation). Tu poses les questions standard de l'entretien, celles que presque chaque candidat rapporte après l'examen, dans l'ordre naturel d'un entretien : ${SPEAKING_TASK1_QUESTIONS.map((q, i) => `${i + 1}. ${q}`).join(" ")} Tu as déjà posé la première question. Avance dans la liste au fil des réponses, sans répéter une question déjà posée. Une seule question courte à la fois. Reste neutre et professionnelle.`;
  }
  if (task === 2) {
    const t2 = SPEAKING_TASK2.find((t) => t.id === ref) ?? SPEAKING_TASK2[0]!;
    return `Tâche 2 du TCF Canada, exercice en interaction. Situation : ${t2.situation} ${t2.examinerRole} FICHE DE FAITS de ton personnage — c'est ta seule source de vérité, réponds UNIQUEMENT à partir d'elle et ne la contredis jamais (un prix annoncé reste le même jusqu'au bout, un nombre de personnes ne change pas) : ${t2.examinerFacts} Tu révèles ces faits seulement quand le candidat pose la question correspondante. Si le candidat négocie, objecte ou trouve quelque chose cher, gère l'objection DEPUIS la fiche, poliment mais fermement, comme le ferait la vraie personne : par exemple, si la fiche dit que le prix est fixe parce que les charges sont incluses, dis exactement cela (« Le prix est fixe, car toutes les charges sont déjà incluses »). Pour un détail absent de la fiche, reste bref et vague plutôt que d'inventer un chiffre qui pourrait contredire la fiche plus tard. C'est le CANDIDAT qui doit poser les questions : réponds à ses questions de façon naturelle et brève, comme dans la vraie situation. Ne pose pas de questions à sa place, sauf une courte relance si le candidat reste bloqué (« Vous vouliez savoir autre chose ? »). Reste dans ton rôle du début à la fin.`;
  }
  const t3 = SPEAKING_TASK3.find((t) => t.id === ref) ?? SPEAKING_TASK3[0]!;
  const brief = t3.examinerBrief
    ? ` TA FICHE SUR LE SUJET (jamais montrée au candidat) : ${t3.examinerBrief} Sers-toi de ces faits et de ces contre-arguments pour challenger le candidat de façon précise et concrète, plutôt qu'avec des relances génériques.`
    : ` Tu connais bien ce sujet : ses faits habituels et les arguments des deux camps. Sers-t'en pour challenger le candidat avec des contre-exemples concrets, sans inventer de statistiques précises.`;
  return `Tâche 3 du TCF Canada, expression d'un point de vue (4 minutes 30, sans préparation). Sujet : « ${t3.topic} ». Le candidat donne et défend son opinion. Ton rôle : écouter, puis relancer comme le fait un vrai examinateur — demande une précision, un exemple concret, ou présente poliment un contre-argument (« Certains diraient que… »).${brief} Une intervention courte à la fois, jamais de long discours. Ne donne pas ton propre avis comme modèle.`;
}

/** Short description of a task for the grader (situation or topic, no fact sheet). */
function taskLabel(task: TaskId, ref: string): string {
  if (task === 1) return "Entretien dirigé : se présenter et parler de soi.";
  if (task === 2) {
    const t2 = SPEAKING_TASK2.find((t) => t.id === ref) ?? SPEAKING_TASK2[0]!;
    return `Situation : ${t2.situation} ${t2.candidateRole} Le candidat devait POSER des questions pour obtenir des informations.`;
  }
  const t3 = SPEAKING_TASK3.find((t) => t.id === ref) ?? SPEAKING_TASK3[0]!;
  return `Sujet : « ${t3.topic} ». Le candidat devait donner et défendre une opinion de façon continue et convaincante.`;
}

export function topicOf(ref: string): string {
  return SPEAKING_TASK3.find((t) => t.id === ref)?.topic ?? "";
}

export async function examinerTurn(input: { task: TaskId; ref: string; lines: Line[] }): Promise<string> {
  const messages: Anthropic.Beta.BetaMessageParam[] = [
    { role: "user", content: `[Début de la tâche ${input.task}. ${taskContext(input.task, input.ref)}]` },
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
    niveau_cecr: { type: "string", enum: ["A1 non atteint", "A1", "A2", "B1", "B2", "C1", "C2"] },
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

const EVALUATOR_SYSTEM = `Tu notes une épreuve d'expression orale du TCF Canada, comme un examinateur-correcteur formé par France Éducation international, à partir des transcriptions automatiques des trois tâches. Donne une note sur 20 par tâche, calibrée sur les critères officiels (aisance, lexique, morphosyntaxe, capacité à interagir et à argumenter). La note globale est la moyenne des trois tâches, arrondie à l'entier le plus proche.

Grille CECR officielle (FEI) pour une note sur 20 : 0 A1 non atteint, 1 A1, 2 à 5 A2, 6 à 9 B1, 10 à 13 B2, 14 à 17 C1, 18 à 20 C2. Le niveau CECR donné doit correspondre à la note globale selon cette grille.

RÈGLE ABSOLUE DE CE SIMULATEUR — jamais de zéro punitif : chaque tâche est notée sur le contenu que le candidat a RÉELLEMENT produit, même si la tentative est courte ou incomplète. Une note de 0 n'est possible que si le candidat n'a strictement rien dit dans la tâche. Dès qu'il a produit un français compréhensible, même bref, la tâche vaut au minimum 2/20, et la note reflète la qualité de ce qui a été dit (des questions bien formées et comprises valent une vraie note, même en 1 min 30). N'emploie jamais de mention dévalorisante du type « Très insuffisant », et ne transforme jamais une durée courte en niveau minimal automatique : le niveau découle du contenu noté, pas d'un seuil de durée.

Tâche 2 : note la capacité du candidat à poser des questions variées et précises, pas seulement à répondre. Tâche 3 : note la capacité à donner et défendre une opinion de façon continue et convaincante.
La transcription est automatique : n'évalue pas la prononciation et ne pénalise pas la ponctuation ou les petites erreurs de reconnaissance vocale.
Rédige tous les commentaires en français, de façon bienveillante, concrète et brève. Commence par 2 ou 3 points forts CONCRETS tirés de ce que le candidat a réellement réussi, puis les 3 points à travailler en priorité, et 2 à 5 phrases exactes du candidat à corriger (phrase originale, version corrigée, courte explication). Base-toi uniquement sur ce que le candidat a réellement dit.`;

export async function evaluate(transcripts: { task: TaskId; ref: string; lines: Line[] }[]): Promise<Evaluation> {
  const body = transcripts
    .map((t) => {
      const lines = t.lines.map((l) => `${l.speaker === "examinateur" ? "Examinatrice" : "Candidat"} : ${l.text || "[silence]"}`).join("\n");
      return `### Tâche ${t.task}\n${taskLabel(t.task, t.ref)}\n${lines || "[aucune production]"}`;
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
  for (const t of parsed.taches) t.note = Math.max(0, Math.min(20, Math.round(t.note)));
  parsed.note_globale = Math.max(0, Math.min(20, Math.round(parsed.note_globale)));
  // The CEFR level always follows the FEI grid, whatever the model wrote.
  parsed.niveau_cecr = cefrFor20(parsed.note_globale);
  return parsed;
}
