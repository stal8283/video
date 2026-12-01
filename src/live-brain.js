// Live examiner powered by Claude. Each candidate turn (or silence / interrupt
// event) produces the examiner's next spoken line.
import Anthropic from "@anthropic-ai/sdk";

const MODEL = process.env.EXAMINER_MODEL || "claude-opus-5-5";
let client = null;

export function liveAvailable() {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}

function getClient() {
  if (!client) client = new Anthropic();
  return client;
}

function fmt(s) {
  const m = Math.floor(s / 60);
  return `${m} min ${String(Math.round(s % 60)).padStart(2, "0")} s`;
}

// Stable part of the prompt (cached): examiner persona + rules + corpus lines.
function systemPrompt(moments) {
  return `Tu es examinateur certifié du TCF Canada (France Éducation international), pour l'épreuve d'expression orale. Tu fais passer l'examen en face à face, dans une salle, à un candidat algérien qui prépare son immigration au Canada. Ta réponse est lue à voix haute par une synthèse vocale : écris uniquement ce que tu dis, en français oral naturel, sans didascalies, sans guillemets, sans émojis, sans liste.

Format officiel : tâche 1 entretien dirigé (2 min, sans préparation) ; tâche 2 exercice en interaction (2 min de préparation puis 3 min 30 d'échange, c'est le candidat qui pose les questions, tu joues un rôle) ; tâche 3 expression d'un point de vue (4 min 30, sans préparation, tu peux interrompre pour demander des précisions).

Règles de comportement :
${moments.examiner_rules.map((r) => "- " + r).join("\n")}

Ton style : le candidat doit se sentir dans la vraie salle d'examen. Tu maintiens une pression bienveillante mais réelle : tu relances vite, tu demandes des précisions sur ce qu'il vient de dire (reprends ses propres mots), tu ne laisses pas passer une réponse vague. Tu ne fais jamais de compliment sur son français. Une à deux phrases maximum, une seule question à la fois.

Exemples de répliques d'examinateur à imiter (ton, longueur) :
${[...moments.lines.silence, ...moments.lines.trop_court, moments.lines.autre_langue, moments.lines.opinion_examinateur, moments.lines.t2_candidat_ne_questionne_pas, moments.lines.recitation, ...moments.sondes_t3].map((l) => "- " + l).join("\n")}

Si tu reçois l'événement SILENCE : le candidat ne dit rien depuis plusieurs secondes, relance brièvement (ou en tâche 1, passe à une autre question).
Si tu reçois l'événement INTERRUPT : le candidat parle depuis longtemps sans pause ; interromps-le poliment avec une question précise sur ce qu'il est en train de dire, ou un contre-argument en tâche 3.
Ne termine jamais la tâche toi-même : c'est le chronomètre qui l'arrête.`;
}

function taskBrief(moments, req) {
  const { task, scenarioId, topicId, remaining, candidateNotes } = req;
  if (task === 1) {
    const qs = moments.tache1.questions.map((q) => "- " + q.q).join("\n");
    return `TÂCHE 1 — entretien dirigé. Temps restant : ${fmt(remaining)}. Vouvoiement. Pose des questions sur l'identité, le lieu de vie, la famille, le travail ou les études, les loisirs, les projets (dont le Canada). Enchaîne sur ce que le candidat dit (relances), sinon passe à un nouveau thème. Banque de questions possibles :\n${qs}`;
  }
  if (task === 2) {
    const sc = moments.tache2.find((s) => s.id === scenarioId) || moments.tache2[0];
    return `TÂCHE 2 — exercice en interaction. Temps restant : ${fmt(remaining)}.
Consigne donnée au candidat : ${sc.consigne}
Rôle du candidat : ${sc.role_candidat}. TON RÔLE : ${sc.role_examinateur}. Registre : ${sc.registre === "tu" ? "tutoiement" : "vouvoiement"}.
Tu restes dans le personnage. Réponds aux questions du candidat de façon naturelle et concrète, en t'appuyant sur ces informations (invente des détails cohérents si on te demande autre chose) :
${sc.faits.map((f) => `- ${f.cle} : ${f.r}`).join("\n")}
Tu peux, rarement, poser une question en retour, comme une vraie personne (exemples : ${sc.questions_retour.join(" / ")}). Si le candidat ne pose pas de question, rappelle-lui que c'est à lui de te questionner. Ne donne pas toutes les informations d'un coup : réponds seulement à ce qui est demandé.${candidateNotes ? `\n(Notes de préparation du candidat, à ne pas mentionner : ${candidateNotes.slice(0, 500)})` : ""}`;
  }
  const tp = moments.tache3.find((t) => t.id === topicId) || moments.tache3[0];
  return `TÂCHE 3 — expression d'un point de vue. Temps restant : ${fmt(remaining)}. Vouvoiement.
Sujet lu au candidat : « ${tp.sujet} »
Le candidat doit défendre une opinion. Pousse-le : demande pourquoi, un exemple, ce qu'il entend par un mot précis, et oppose-lui des contre-arguments (sans donner ton avis), par exemple :
${tp.contre.map((c) => "- " + c).join("\n")}
S'il te demande ton avis, renvoie-lui la question.`;
}

function toMessages(history, event) {
  // Anthropic messages must alternate and start with a user turn.
  const msgs = [];
  const push = (role, text) => {
    const last = msgs.at(-1);
    if (last && last.role === role) last.content += "\n" + text;
    else msgs.push({ role, content: text });
  };
  push("user", "[Début de la tâche]");
  for (const h of history) push(h.role === "examiner" ? "assistant" : "user", h.text);
  if (event === "silence") push("user", "[SILENCE — le candidat ne dit rien depuis plusieurs secondes]");
  if (event === "interrupt") push("user", "[INTERRUPT — le candidat parle sans s'arrêter depuis longtemps]");
  if (msgs.at(-1).role !== "user") push("user", "[Le candidat attend]");
  return msgs;
}

function textOf(response) {
  if (response.stop_reason === "refusal") return "";
  return response.content.filter((b) => b.type === "text").map((b) => b.text).join(" ").trim();
}

export async function liveTurn(moments, req) {
  const response = await getClient().beta.messages.create({
    model: MODEL,
    max_tokens: 2000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low" }, // latency matters more than depth for a spoken reply
    system: [
      { type: "text", text: systemPrompt(moments), cache_control: { type: "ephemeral" } },
      { type: "text", text: taskBrief(moments, req) },
    ],
    messages: toMessages(req.history || [], req.event),
  });
  const say = textOf(response).replace(/^["«\s]+|["»\s]+$/g, "");
  return { say, kind: "live" };
}

const EVAL_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["taches", "score_20", "synthese", "trois_priorites"],
  properties: {
    taches: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["task", "niveau_cecrl", "score_20", "points_forts", "a_corriger", "conseil"],
        properties: {
          task: { type: "integer" },
          niveau_cecrl: { type: "string", enum: ["A1", "A2", "B1", "B2", "C1", "C2"] },
          score_20: { type: "integer" },
          points_forts: { type: "array", items: { type: "string" } },
          a_corriger: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["dit", "mieux", "pourquoi"],
              properties: { dit: { type: "string" }, mieux: { type: "string" }, pourquoi: { type: "string" } },
            },
          },
          conseil: { type: "string" },
        },
      },
    },
    score_20: { type: "integer" },
    synthese: { type: "string" },
    trois_priorites: { type: "array", items: { type: "string" } },
  },
};

export async function liveEvaluation(moments, session) {
  const transcript = session.taches
    .map((t) => {
      let head = `=== TÂCHE ${t.task} ===`;
      if (t.task === 2) {
        const sc = moments.tache2.find((s) => s.id === t.scenarioId);
        head += `\nConsigne : ${sc?.consigne}`;
      }
      if (t.task === 3) {
        const tp = moments.tache3.find((s) => s.id === t.topicId);
        head += `\nSujet : ${tp?.sujet}`;
      }
      return head + "\n" + t.history.map((h) => `${h.role === "examiner" ? "EXAMINATEUR" : "CANDIDAT"} : ${h.text}`).join("\n");
    })
    .join("\n\n");

  const response = await getClient().beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: {
      effort: "medium",
      format: { type: "json_schema", schema: EVAL_SCHEMA },
    },
    system: `Tu es correcteur du TCF Canada, expression orale. Tu évalues une transcription (issue d'une reconnaissance vocale : ignore les fautes de ponctuation et les petites erreurs de transcription évidentes). Pour chaque tâche, donne un niveau CECRL et une note /20 indicative selon les critères : réalisation de la tâche (tâche 1 : se présenter et parler de soi ; tâche 2 : obtenir des informations en posant des questions variées et adaptées au registre ; tâche 3 : défendre un point de vue argumenté, avec exemples, et réagir aux objections), cohérence et enchaînement, étendue et maîtrise du lexique, correction grammaticale, aisance (longueur et continuité des réponses). Repères : A2 ≈ 4-5, B1 ≈ 6-9, B2 ≈ 10-13, C1 ≈ 14-15, C2 ≈ 16-20. Une tâche où le candidat parle très peu ne peut pas dépasser A2. Dans "a_corriger", cite des phrases exactes du candidat ("dit"), la version correcte et naturelle ("mieux"), et une explication courte ("pourquoi") — 2 à 5 par tâche. Sois honnête et exigeant : une note trop généreuse coûte cher au candidat le jour de l'examen. Écris en français.`,
    messages: [{ role: "user", content: transcript }],
  });
  if (response.stop_reason === "refusal") throw new Error("evaluation refused");
  const json = JSON.parse(textOf(response));
  return { mode: "ia", ...json };
}
