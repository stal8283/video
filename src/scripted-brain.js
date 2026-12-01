// Offline examiner: rule-based, built on data/exam-moments.json.
// Used when no Claude API credentials are configured, and as a fallback
// when a live call fails mid-exam (the exam must never stall).

const pick = (arr, used = []) => {
  const fresh = arr.filter((x) => !used.includes(x));
  const pool = fresh.length ? fresh : arr;
  return pool[Math.floor(Math.random() * pool.length)];
};

const norm = (s) =>
  (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

// Word-start matching ("enfant" matches "enfants", but "ou" never matches "bonjour").
const has = (text, words) => {
  const t = ` ${norm(text).replace(/[^a-z0-9?'-]+/g, " ").replace(/\?/g, " ? ")} `;
  return words.some((w) => {
    const n = norm(w).replace(/[^a-z0-9?'-]+/g, " ").trim();
    return n === "?" ? t.includes("?") : t.includes(" " + n) || t.includes("'" + n);
  });
};

const wordCount = (s) => (s || "").trim().split(/\s+/).filter(Boolean).length;

const FOREIGN = ["yes", "okay", "because", "actually", "wallah", "khlas", "khlass", "safi", "yaani", "ya3ni", "inchallah"];
const IDK = ["je ne sais pas", "je sais pas", "aucune idee", "j'en sais rien"];
const REPEAT = ["repeter", "repetez", "pardon ?", "comment ?", "je n'ai pas compris", "j'ai pas compris", "vous pouvez repeter"];
const ASK_OPINION = ["et vous", "votre avis", "vous en pensez quoi", "qu'en pensez-vous"];
const GENERIC = ["combien", "combien de", "quand", "ou", "qui", "comment", "aller", "faire", "voir", "date", "libre", "disponible", "venir"];
const QUESTION_MARKERS = ["?", "est-ce que", "combien", "quand", "comment", "pourquoi", "quel", "quelle", "quels", "quelles", "ou se", "ou est", "c'est ou", "y a-t-il", "il y a", "vous avez", "tu as", "je peux", "on peut", "c'est possible", "est-il", "pouvez-vous", "peux-tu", "savoir"];

function examinerLines(history) {
  return history.filter((h) => h.role === "examiner").map((h) => h.text);
}

export function scriptedTurn(moments, req) {
  const { task, event, history = [], scenarioId, topicId, remaining } = req;
  const L = moments.lines;
  const said = examinerLines(history);
  const last = history.filter((h) => h.role === "candidate").at(-1)?.text || "";
  const lastExaminer = said.at(-1) || "";

  // --- events common to every task
  if (event === "silence") {
    const pool = task === 2 ? L.silence_t2 : L.silence;
    const silences = history.filter((h) => h.role === "examiner" && h.kind === "silence").length;
    if (task === 1 && silences >= 1) return nextT1Question(moments, said, "", history.filter((h) => h.role === "candidate").map((h) => h.text).join(" "));
    return { say: pool[Math.min(silences, pool.length - 1)], kind: "silence" };
  }

  if (event === "utterance") {
    if (has(last, REPEAT) && wordCount(last) < 10) {
      return { say: pick(L.repeter) + lastExaminer, kind: "repeat" };
    }
    if (has(last, FOREIGN)) return { say: L.autre_langue, kind: "language" };
    if (has(last, IDK) && wordCount(last) < 8) return { say: pick(L.je_ne_sais_pas), kind: "push" };
  }

  if (task === 1) return t1(moments, req, said, last);
  if (task === 2) return t2(moments, req, said, last, scenarioId);
  if (task === 3) return t3(moments, req, said, last, topicId, remaining);
  return { say: "" };
}

function nextT1Question(moments, said, last, allCandidate = last) {
  // 1) a follow-up triggered by what the candidate just said
  for (const r of moments.tache1.relances) {
    if (has(last, r.si)) {
      // don't ask "depuis combien de temps" when they just told us
      const fresh = r.q.filter((q) => !said.includes(q) && !(/depuis combien/i.test(q) && has(last, ["depuis"])));
      if (fresh.length) return { say: fresh[0], kind: "followup" };
    }
  }
  // 2) next unasked core question
  // skip questions the candidate has already answered on their own
  const q = moments.tache1.questions.find((x) => !said.includes(x.q) && !(x.deja_si && has(allCandidate, x.deja_si)));
  return { say: q ? q.q : "Et qu'est-ce que vous aimez le plus dans la vie ?", kind: "question" };
}

function t1(moments, req, said, last) {
  const all = (req.history || []).filter((h) => h.role === "candidate").map((h) => h.text).join(" ");
  if (req.event === "interrupt") return nextT1Question(moments, said, last, all);
  if (req.event === "utterance" && wordCount(last) < 6) {
    const askedShort = said.filter((s) => moments.lines.trop_court.includes(s)).length;
    if (askedShort < 2) return { say: pick(moments.lines.trop_court, said), kind: "push" };
  }
  return nextT1Question(moments, said, last, all);
}

function t2(moments, req, said, last, scenarioId) {
  const sc = moments.tache2.find((s) => s.id === scenarioId) || moments.tache2[0];
  if (req.event === "interrupt") return { say: pick(moments.lines.silence_t2), kind: "silence" };

  const isQuestion = has(last, QUESTION_MARKERS);
  // rank facts by how many of their keywords the question hits; answer the best one only
  // Interrogatives like "combien" or "quand" are weak evidence: "Il y a combien de
  // chambres ?" must not be answered with the price.
  const hits = (f) => f.mots.reduce((n, w) => n + (has(last, [w]) ? (GENERIC.includes(norm(w)) ? 0.3 : 1) : 0), 0);
  const shortQ = wordCount(last) <= 4;
  const matched = sc.faits.filter((f) => hits(f) >= 1 || (shortQ && hits(f) > 0)).sort((a, b) => hits(b) - hits(a));
  const fresh = matched.filter((f) => !said.some((x) => x.includes(f.r)));

  if (fresh.length && isQuestion) {
    let say = fresh[0].r;
    // every so often the role-player asks one back, like a real person would
    const asked = said.filter((s) => sc.questions_retour.includes(s));
    const answers = said.filter((s) => sc.faits.some((f) => f.r === s || s.includes(f.r))).length;
    if (answers >= 2 && asked.length < sc.questions_retour.length && Math.random() < 0.3) {
      say += " " + sc.questions_retour[asked.length];
    }
    return { say, kind: "answer" };
  }
  if (matched.length && isQuestion) return { say: (sc.registre === "tu" ? "Comme je te disais : " : "Comme je vous disais : ") + matched[0].r, kind: "answer" };
  if (!isQuestion) {
    const already = said.includes(moments.lines.t2_candidat_ne_questionne_pas);
    return {
      say: already ? (sc.registre === "tu" ? "D'accord. Et sinon, tu voulais savoir quoi ?" : "D'accord. Autre chose ?") : moments.lines.t2_candidat_ne_questionne_pas,
      kind: "redirect",
    };
  }
  const unknown = sc.registre === "tu"
    ? ["Hmm, bonne question, je ne sais pas trop. Je te redis ça.", "Ça, honnêtement, je ne sais pas. Autre chose ?"]
    : ["Je ne pourrais pas vous dire exactement, je dois vérifier.", "Ça, je ne sais pas, désolé. Vous avez d'autres questions ?"];
  return { say: pick(unknown, said), kind: "answer" };
}

function t3(moments, req, said, last, topicId, remaining) {
  const tp = moments.tache3.find((t) => t.id === topicId) || moments.tache3[0];
  if (req.event === "utterance" && has(last, ASK_OPINION) && wordCount(last) < 12) {
    return { say: moments.lines.opinion_examinateur, kind: "deflect" };
  }
  if (req.event === "utterance" && wordCount(last) < 6) {
    return { say: pick(moments.lines.trop_court, said), kind: "push" };
  }
  // alternate: probe what they said, then push back with a counter-argument
  const counters = tp.contre.filter((c) => !said.includes(c));
  const probesUsed = said.filter((s) => moments.sondes_t3.some((p) => s.startsWith(p.split("{")[0].slice(0, 18)))).length;
  const countersUsed = tp.contre.length - counters.length;
  const wantCounter = counters.length && (countersUsed <= probesUsed - 1 || req.event === "interrupt" || (remaining ?? 999) < 120);
  if (wantCounter) return { say: counters[0], kind: "counter" };

  const longWords = (last.match(/[A-Za-zÀ-ÿ'-]{9,}/g) || []).filter((w) => !w.includes("'"));
  let probes = moments.sondes_t3.filter((p) => !said.includes(p));
  if (!longWords.length) probes = probes.filter((p) => !p.includes("{mot}"));
  let p = pick(probes.length ? probes : moments.sondes_t3);
  if (p.includes("{mot}")) p = p.replace("{mot}", longWords[longWords.length - 1].toLowerCase());
  const prefix = req.event === "interrupt" ? "Pardon, je vous interromps. " : "";
  return { say: prefix + p, kind: "probe" };
}

// Rough, transparent indicators when no AI evaluator is configured.
export function heuristicEvaluation(moments, session) {
  const out = { mode: "indicatif", taches: [] };
  for (const t of session.taches) {
    const cand = t.history.filter((h) => h.role === "candidate").map((h) => h.text);
    const words = cand.join(" ").split(/\s+/).filter(Boolean);
    const uniq = new Set(words.map((w) => norm(w).replace(/[^a-z]/g, ""))).size;
    const connectors = ["parce que", "donc", "cependant", "pourtant", "d'abord", "ensuite", "enfin", "par exemple", "en revanche", "d'un cote", "de l'autre", "a mon avis", "je pense que", "selon moi", "bien que", "alors que", "c'est pourquoi"];
    const usedConn = connectors.filter((c) => norm(cand.join(" ")).includes(c));
    const notes = [];
    let score = 4;
    score += Math.min(6, words.length / 40);
    score += Math.min(4, uniq / 40);
    score += Math.min(4, usedConn.length);
    const distinct = new Set(cand.map((c) => norm(c).trim())).size;
    const repetition = cand.length ? distinct / cand.length : 1;
    score = Math.min(13, score) * repetition;
    if (repetition < 0.8) notes.push("Plusieurs réponses répétées : l'examinateur attend des réponses adaptées à chaque question.");
    if (t.task === 2) {
      const sc = moments.tache2.find((s) => s.id === t.scenarioId);
      const covered = sc ? sc.faits.filter((f) => cand.some((c) => has(c, f.mots))).map((f) => f.cle) : [];
      const questions = cand.filter((c) => has(c, QUESTION_MARKERS)).length;
      notes.push(`${questions} question(s) posée(s) ; sujets couverts : ${covered.join(", ") || "aucun"}.`);
      if (questions < 6) notes.push("Visez 8 à 12 questions variées en 3 min 30.");
      score = Math.min(score, 6 + questions);
    }
    if (words.length < 60) notes.push("Vous avez peu parlé : l'examinateur ne peut pas évaluer un niveau élevé sans matière.");
    if (usedConn.length < 3 && t.task === 3) notes.push("Utilisez plus de connecteurs logiques (cependant, par exemple, c'est pourquoi...).");
    out.taches.push({
      task: t.task,
      score_20: Math.max(0, Math.min(20, Math.round(score))),
      mots: words.length,
      vocabulaire_distinct: uniq,
      connecteurs: usedConn,
      notes,
    });
  }
  out.score_20 = Math.round(out.taches.reduce((a, t) => a + t.score_20, 0) / Math.max(1, out.taches.length));
  return out;
}
