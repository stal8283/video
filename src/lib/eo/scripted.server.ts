import { SPEAKING_TASK1_QUESTIONS, SPEAKING_TASK2, SPEAKING_TASK3 } from "@/lib/bank/content.server";
import type { Line, TaskId } from "./content";

/**
 * Examiner without an AI model. It still listens: task 1 reacts to what the candidate said
 * (city, job, children…) before the next question; task 2 answers each question from the
 * situation's fact sheet; task 3 challenges the candidate's own stance with the topic brief.
 * Used when no Claude key is configured, and as a fallback if a Claude call fails.
 */
export function scriptedTurn(input: { task: TaskId; ref: string; lines: Line[] }): string {
  const said = input.lines.filter((l) => l.speaker === "examinateur").map((l) => l.text);
  const last = [...input.lines].reverse().find((l) => l.speaker === "candidat")?.text.trim() ?? "";
  const n = norm(last);

  if (!last || n.replace(/[^a-z]/g, "").length < 2) {
    return fresh(said, ["Pardon, je ne vous ai pas bien entendu. Pouvez-vous répéter ?", "Excusez-moi, je n'ai pas compris. Vous pouvez reformuler ?"]);
  }
  if (/\b(repeter|repetez|pas compris|redire|pardon \?|comment \?)\b/.test(n) && said.length) {
    return `Bien sûr. ${said[said.length - 1]}`;
  }
  const heard = norm(input.lines.filter((l) => l.speaker === "candidat").map((l) => l.text).join(" "));
  if (input.task === 1) return task1(said, last, n, heard);
  if (input.task === 2) return task2(input.ref, said, last, n);
  return task3(input.ref, said, last, n, heard);
}

// ── Text helpers ──

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’']/g, " ")
    .replace(/\s+/g, " ");

const STOP = new Set(
  "le la les un une des du de d l a au aux et ou en dans sur pour par avec sans ce cet cette ces se sa son ses mon ma mes ton ta tes votre vos notre nos leur leurs je j tu il elle on nous vous ils elles me m te t lui y ne n pas plus que qu qui quoi est sont etre ai as avez avons ont fait faire c ca cela tres bien aussi mais donc alors comme si oui non bonjour merci est-ce estce quel quelle quels quelles s il vous plait peu tout tous toute toutes".split(
    " ",
  ),
);

const stem = (w: string) => (w.length > 5 ? w.slice(0, 5) : w);
const words = (s: string) =>
  norm(s)
    .split(/[^a-z0-9$]+/)
    .filter((w) => w && !STOP.has(w));

/** Synonym groups: a question about "combien ça coûte" should match a fact with "$" or "prix". */
const GROUPS: [string, RegExp][] = [
  ["prix", /^(prix|cout|coute|couter|coutent|combien|tarif|cher|chere|cheres|payer|paye|budget|argent|\$|frais|loyer|gratuit|euros?|dollars?|dinars?|rembours\w*|caution|depot)$/],
  ["temps", /^(heure|heures|h|horaire|horaires|quand|ouvert|ouverte|ferme|matin|soir|soiree|jour|jours|semaine|semaines|disponible|disponibles|moment|date|dates|week-end|weekend|samedi|dimanche|longtemps|duree|minutes|mois|annee|ans|delai|tot|tard)$/],
  ["lieu", /^(ou|adresse|situe|situee|loin|distance|proche|pres|quartier|transport|transports|bus|metro|train|voiture|aller|venir|stationnement|parking|acces|endroit|situe|situes|loin)$/],
  ["formalite", /^(document|documents|papiers|inscription|inscrire|formalites|formalite|dossier|conditions|condition|reserver|reservation|contrat|permis|assurance|carte|passeport)$/],
  ["conseil", /^(conseil|conseils|conseille|conseilles|conseiller|conseillez|recommandez|recommander|recommande|idee|idees|suggestion|suggerez|proposez|proposer|propose|choisir|mieux|meilleur|meilleure|faut|devrais|dois)$/],
  ["manger", /^(manger|mange|nourriture|repas|restaurant|cuisine|nourrir|croquettes|dejeuner|diner)$/],
  ["personnes", /^(personnes|enfants|places|groupe|membres|participants|eleves|famille)$/],
  ["activite", /^(activite|activites|faire|visiter|visite|visites|loisir|loisirs|sortie|sorties|cours|programme|sport|sports)$/],
  ["probleme", /^(probleme|problemes|urgence|urgences|malade|veterinaire|medecin|accident|annuler|annulation|retard)$/],
];
/** Broad groups count less: "faut" or "propose" alone isn't an answer. */
const WEAK = new Set(["conseil", "activite", "personnes"]);
const groupsOf = (ws: string[]) => new Set(ws.flatMap((w) => GROUPS.filter(([, re]) => re.test(w)).map(([g]) => g)));

/** The first option not already said (said lines may carry a short acknowledgement before it). */
function fresh(said: string[], options: string[]): string {
  const s = said.map(norm);
  return options.find((o) => !s.some((x) => x.includes(norm(o)))) ?? options[said.length % options.length]!;
}

function ack(said: string[]): string {
  const opts = ["D'accord.", "Je vois.", "Très bien.", "Entendu.", "Bien."];
  const used = said.map((s) => s.split(" ")[0]);
  return opts.find((o) => !used.includes(o.split(" ")[0])) ?? opts[said.length % opts.length]!;
}

const isQuestion = (raw: string, n: string) =>
  raw.includes("?") ||
  /^(est ce|est-ce|estce|combien|quand|ou |comment|pourquoi|quel|quelle|quels|quelles|qu est|que |qui |pouvez|peut|puis|avez|y a|il y a|c est combien|ca coute|vous)/.test(n) ||
  /\b(est ce que|est-ce que|j aimerais savoir|je voudrais savoir|je veux savoir|dites moi|pourriez vous|pouvez vous)\b/.test(n);

// ── Task 1: guided interview that reacts to the answer ──

const JOBS =
  "ingenieur|ingenieure|enseignant|enseignante|professeur|professeure|medecin|infirmier|infirmiere|etudiant|etudiante|comptable|developpeur|developpeuse|informaticien|informaticienne|commercant|commercante|pharmacien|pharmacienne|avocat|avocate|architecte|technicien|technicienne|chauffeur|vendeur|vendeuse|cuisinier|cuisiniere|dentiste|journaliste|fonctionnaire|chercheur|chercheuse|secretaire|banquier|banquiere|electricien|mecanicien|policier|militaire|entrepreneur|gestionnaire|traducteur|traductrice|chef|employe|employee|ouvrier|agriculteur|retraite|retraitee";
/** Interview questions are skipped when the candidate has already covered the topic. */
const COVERED: [RegExp, RegExp][] = [
  [/travail|metier/, new RegExp(`\\b(je travaille|mon travail|mon metier|sans emploi|au chomage|je suis (un |une )?(${JOBS}))\\b`)],
  [/etudie|filiere/, /\b(j ai etudie|mes etudes|diplome|licence|master|universite|doctorat)\b/],
  [/famille/, /\b(enfants?|marie|mariee|mon mari|ma femme|mes parents|freres?|soeurs?)\b/],
  [/temps libre/, /\b(temps libre|week-end|weekend|loisirs?|j aime (lire|faire|jouer|cuisiner|voyager|regarder|ecouter|nager|courir|marcher))\b/],
  [/ville/, /\b(ma ville|quartier|la ville est)\b/],
];

const HOBBIES: [RegExp, string][] = [
  [/\b(lis|lire|lecture|livres?|romans?)\b/, "la lecture"],
  [/\b(football|foot|basket|tennis|natation|nage|courir|course|sport|salle de sport|gym)\b/, "le sport"],
  [/\b(cuisine|cuisiner|patisserie)\b/, "la cuisine"],
  [/\b(voyage|voyager|voyages)\b/, "les voyages"],
  [/\b(musique|chanter|guitare|piano)\b/, "la musique"],
  [/\b(films?|cinema|series?)\b/, "le cinéma"],
  [/\b(marche|randonnee|nature|promenade)\b/, "la marche et la nature"],
];

function task1(said: string[], raw: string, n: string, heard: string): string {
  const asked = said.map(norm).join(" | ");
  const next = SPEAKING_TASK1_QUESTIONS.slice(1).find(
    (q) => !asked.includes(norm(q)) && !COVERED.some(([topic, told]) => topic.test(norm(q)) && told.test(heard)),
  );
  const lastQ = said[said.length - 1] ?? "";
  const wordCount = raw.split(/\s+/).filter(Boolean).length;

  if (/\b(et vous|vous meme|vous-meme)\b/.test(n) && raw.includes("?")) {
    return `C'est gentil, mais aujourd'hui c'est vous qui parlez ! ${next ?? "Dites-m'en un peu plus sur vos projets."}`;
  }
  // A very short answer gets one follow-up before moving on.
  const followUp = "Pouvez-vous m'en dire un peu plus ?";
  if (wordCount < 7 && !lastQ.endsWith(followUp)) return `${ack(said)} ${followUp}`;

  const react = reaction(raw, n) ?? ack(said);
  if (!next) return fresh(said, [`${react} Et pour finir, qu'est-ce qui vous attire le plus au Canada ?`, `${react} Merci, c'est très clair.`]);
  return `${react} ${next}`;
}

/** A short echo showing the examiner understood the answer. */
function reaction(raw: string, n: string): string | null {
  const city = raw.match(/\b(?:j'habite|j’habite|je vis|je réside|je suis né|je suis née|je viens)\s+(à|a|au|en|de|d')\s*([A-ZÀ-Ü][\p{L}-]+(?:\s[A-ZÀ-Ü][\p{L}-]+)?)/u);
  if (city) {
    const prep = city[1] === "a" ? "à" : city[1] === "de" || city[1] === "d'" ? "à" : city[1];
    return `Ah, ${prep} ${city[2]}, d'accord.`;
  }
  const job = n.match(new RegExp(`\\b(?:je suis|je travaille comme|je travaille en tant que|je suis devenu|je suis devenue)\\s+(?:un |une )?(${JOBS})\\b`));
  if (job) return `Vous êtes donc ${rawWord(raw, job[1]!)}, c'est intéressant.`;
  const study = n.match(/\b(?:j ai etudie|j etudie|je fais des etudes|diplome en|licence en|master en)\s+(?:de |d |en |la |le |l )?([a-z]+)/);
  if (study && !STOP.has(study[1]!)) return "Ah, c'est une belle filière.";
  const kids = n.match(/\bj ai (\d+|un|une|deux|trois|quatre|cinq) (enfants?|fils|filles?)\b/);
  if (kids) return `Vous avez ${kids[1]} ${kids[2]}, d'accord.`;
  if (/\b(marie|mariee|epouse|mari|femme)\b/.test(n)) return "D'accord, vous êtes en famille.";
  for (const [re, label] of HOBBIES) if (re.test(n)) return `Ah, ${label}, c'est bien.`;
  if (/\b(canada|quebec|immigr|immigration|s installer)\b/.test(n)) return "Je comprends, c'est un beau projet.";
  if (/\b(travail|emploi|carriere|metier)\b/.test(n)) return "Je vois, le travail compte beaucoup pour vous.";
  return null;
}

// ── Task 2: answers the candidate's questions from the fact sheet ──

/** The fact sheet as short spoken sentences, in the examiner's voice ("Le voisin peut…" → "Je peux…"). */
interface Fact {
  text: string;
  whole: boolean;
  parts: number;
  pieces: string[];
}

function factClauses(examinerRole: string, facts: string): Fact[] {
  const role = norm(examinerRole).match(/joue (?:votre |le |la |l |un |une )?([a-z-]+)/)?.[1] ?? "";
  const out: Fact[] = [];
  const speak = (p: string) => {
    let s = p.trim().replace(/\.$/, "");
    if (role) s = s.replace(new RegExp(`^(Le|La|L'|L’)\\s?${role}\\w*\\s`, "i"), "il ");
    s = firstPerson(s).replace(/(\bmais|\bet|,) (il|elle) (\S+)/gi, (_m, c: string, _p, v: string) => `${c} ${firstPerson(`il ${v} `).trim()}`.replace(/^, /, ", "));
    if (role) s = s.replace(/\b(où|qu'|qu’)\s?il a /g, (_m, w: string) => (w === "où" ? "où j'ai " : "que j'ai "));
    s = s.replace(/\s*\(([^)]*)\)/g, ", $1"); // spoken: no parentheses
    return s.charAt(0).toUpperCase() + s.slice(1) + ".";
  };
  for (const sentence of facts.split(/(?<=\.)\s+(?=[A-ZÀ-Ü])/)) {
    // Top-level comma pieces (not inside parentheses).
    let depth = 0;
    let cur = "";
    const parts: string[] = [];
    for (const c of sentence) {
      if (c === "(") depth++;
      if (c === ")") depth--;
      if (depth === 0 && (c === "," || c === ";")) {
        parts.push(cur);
        cur = "";
        continue;
      }
      cur += c;
    }
    parts.push(cur);
    // Glue fragments that can't stand alone ("et quoi faire…", "s'il peut sortir") to the previous piece.
    const pieces: string[] = [];
    for (const p of parts.map((x) => x.trim()).filter(Boolean)) {
      // …and enumeration items ("basketball", "natation") that aren't a statement of their own.
      const fragment = /^(et |ou |s'|s’|si |mais |puis |sauf |donc |car |de |d'|d’|à |en |pour |avec |sans |dans |par |où )/i.test(p) || p.split(" ").length < 3;
      if (pieces.length && fragment) pieces[pieces.length - 1] += `, ${p}`;
      else pieces.push(p);
    }
    // A short "Formalités : a, b, c" list is one answer; only long sentences are cut into details.
    const shortList = /\s:\s/.test(sentence) && sentence.split(" ").length <= 25;
    const spoken = pieces.length > 1 && !shortList ? pieces.map(speak) : [];
    out.push({ text: speak(sentence), whole: true, parts: pieces.length, pieces: spoken });
    for (const p of spoken) out.push({ text: p, whole: false, parts: 1, pieces: [] });
  }
  return out;
}

function firstPerson(s: string): string {
  const verbs: [RegExp, string][] = [
    [/^(il|elle) demande /i, "j'aimerais savoir "],
    [/^(il|elle) s'est /i, "je me suis "],
    [/^(il|elle) y va /i, "j'y vais "],
    [/^(il|elle) va /i, "je vais "],
    [/^(il|elle) prend /i, "je prends "],
    [/^(il|elle) vient /i, "je viens "],
    [/^(il|elle) n'a /i, "je n'ai "],
    [/^(il|elle) n'est /i, "je ne suis "],
    [/^(il|elle) est /i, "je suis "],
    [/^(il|elle) a /i, "j'ai "],
    [/^(il|elle) peut /i, "je peux "],
    [/^(il|elle) connaît /i, "je connais "],
    [/^(il|elle) connait /i, "je connais "],
    [/^(il|elle) sait /i, "je sais "],
    [/^(il|elle) fait /i, "je fais "],
    [/^(il|elle) veut /i, "je veux "],
    [/^(il|elle) doit /i, "je dois "],
    [/^(il|elle) vit /i, "je vis "],
    [/^(il|elle) ([a-zéèêàç]+)e /i, "je $2e "],
    [/^(il|elle) ([a-zéèêàç]+)t /i, "je $2s "],
  ];
  for (const [re, to] of verbs) {
    if (re.test(s)) {
      const out = s.replace(re, to);
      return out.replace(/^je ([aeiouéèêh])/i, "j'$1");
    }
  }
  return s;
}

function task2(ref: string, said: string[], raw: string, n: string): string {
  const t2 = SPEAKING_TASK2.find((t) => t.id === ref) ?? SPEAKING_TASK2[0]!;
  const facts = factClauses(t2.examinerRole, t2.examinerFacts);
  const saidN = said.map(norm).join(" ");
  const already = (f: string) => saidN.includes(norm(f).slice(0, 40));
  // Speak like the candidate: "tu" if they say "tu".
  const tu = /\b(tu|te|toi|ton|ta|tes)\b/.test(n);
  const voice = (s: string) => (tu ? tutoie(s) : s);

  const q = words(raw);
  const qGroups = groupsOf(q);
  if (/\b(trop cher|c est cher|reduction|rabais|negoci\w*|moins cher|baisser|remise|prix d ami)\b/.test(n)) {
    const firm = facts.find((f) => !f.whole && /\b(fixe|inclu\w*|compris|negoc\w*|reduction|rabais|gratuit\w*|raisonnable)\b/.test(norm(f.text)));
    return voice(firm ? `Je comprends. ${firm.text}` : "Je comprends. Malheureusement, c'est le prix normal, je ne peux pas faire mieux. Vous avez d'autres questions ?");
  }
  const question = isQuestion(raw, n);
  if (/\b(au revoir|bonne journee|bonne soiree|a bientot)\b/.test(n) && !question) return voice("Au revoir, et à bientôt !");
  if (/\b(merci|c est parfait|parfait|ca me va|super|genial)\b/.test(n) && !question) {
    return voice(fresh(said, ["Je vous en prie ! Vous vouliez savoir autre chose ?", "Avec plaisir. N'hésitez pas si vous avez d'autres questions."]));
  }
  if (!question) {
    if (/^(bonjour|salut|bonsoir)\b/.test(n) && n.split(" ").length < 8) return voice("Bonjour ! Oui, je vous écoute, qu'est-ce que vous voulez savoir ?");
    return voice(fresh(said, ["D'accord, c'est noté. Qu'est-ce que vous voulez savoir d'autre ?", "Très bien. Vous avez une autre question ?", "Hm hm, je vois. Et qu'est-ce que vous aimeriez savoir d'autre ?"]));
  }

  // Score every fact against the question: shared words, plus shared topics (price, time, place…).
  const qStems = new Set(q.map(stem));
  const listing = /\b(types?|sortes?|options?|possibilites?|choix|idees|activites|que proposez|qu est ce que vous proposez)\b/.test(n);
  const scored = facts
    .map((f, i) => {
      const fw = [...new Set(words(f.text))];
      let score = fw.filter((w) => qStems.has(stem(w))).length;
      for (const g of groupsOf(fw)) if (qGroups.has(g)) score += WEAK.has(g) ? 1 : 2;
      if (qGroups.has("prix") && /\d/.test(f.text)) score += 1;
      if (f.whole && f.pieces.length) score += listing && f.parts >= 3 && score > 0 ? 2 : -2; // the precise detail beats the whole sentence
      return { ...f, i, score, seen: already(f.text) || f.pieces.some(already) };
    })
    .filter((x) => x.score >= 2)
    .sort((a, b) => Number(a.seen) - Number(b.seen) || b.score - a.score || a.text.length - b.text.length || a.i - b.i);

  if (!scored.length) {
    const byTopic = qGroups.has("prix")
      ? "Pour l'argent, ne vous inquiétez pas, on s'arrangera facilement."
      : qGroups.has("temps")
        ? "Pour les horaires, c'est assez flexible, on peut s'organiser."
        : null;
    return voice(
      byTopic && !said.includes(byTopic)
        ? byTopic
        : fresh(said, [
            "Bonne question… Je n'ai pas tous les détails là-dessus, mais je peux me renseigner. Autre chose ?",
            "Ça, honnêtement, je ne sais pas trop. Vous voulez savoir autre chose ?",
            "Je ne pourrais pas vous dire exactement. Vous avez une autre question ?",
          ]),
    );
  }
  const best = scored[0]!;
  const leads = /^je n|^je ne/i.test(best.text) ? ["Eh bien, ", "Alors, ", "Hmm, "] : ["Oui, alors, ", "Alors, ", "Bien sûr : ", "Eh bien, ", "Oui, "];
  const lead = best.seen ? "Comme je vous disais, " : leads[said.length % leads.length]!;
  return voice(`${lead}${lc(cap(best.text, 35))}`);
}

/** Keep a spoken answer short: cut at a comma after ~N words. */
function cap(text: string, max: number): string {
  if (text.split(" ").length <= max) return text;
  let out = "";
  for (const chunk of text.replace(/\.$/, "").split(/,\s/)) {
    if (out && `${out}, ${chunk}`.split(" ").length > max) break;
    out = out ? `${out}, ${chunk}` : chunk;
  }
  return `${out}…`;
}

function tutoie(s: string): string {
  const map: [RegExp, string][] = [
    [/Je vous en prie/g, "De rien"],
    [/je vous écoute/gi, "je t'écoute"],
    [/je vous disais/g, "je te disais"],
    [/Vous vouliez/g, "Tu voulais"],
    [/[Vv]ous voulez/g, "tu veux"],
    [/Vous avez/g, "Tu as"],
    [/vous aimeriez/g, "tu aimerais"],
    [/ne vous inquiétez pas/g, "ne t'inquiète pas"],
    [/N'hésitez pas si vous avez/g, "N'hésite pas si tu as"],
  ];
  let out = s;
  for (const [re, to] of map) out = out.replace(re, to);
  return out.charAt(0).toUpperCase() + out.slice(1);
}

// ── Task 3: challenges the candidate's own position ──

function task3(ref: string, said: string[], raw: string, n: string, heard: string): string {
  const t3 = SPEAKING_TASK3.find((t) => t.id === ref) ?? SPEAKING_TASK3[0]!;
  const brief = t3.examinerBrief ?? "";
  const quoted = brief.match(/«\s*([^»]+?)\s*»/)?.[1];
  const angles = brief.replace(/^Faits et angles\s*:\s*/i, "").split(/Contre-argument/i)[0] ?? "";
  const [proRaw, conRaw] = angles.split(/;\s*mais\s+/i);
  // First clauses of an angle, at least ~8 words, without parentheses.
  const shorten = (s?: string) => {
    if (!s) return undefined;
    let out = "";
    for (const chunk of s.replace(/\s*\([^)]*\)/g, "").split(/,\s/)) {
      out = out ? `${out}, ${chunk}` : chunk;
      if (out.split(" ").length >= 8) break;
    }
    return out.trim().replace(/\.$/, "");
  };
  const pro = shorten(proRaw);
  const con = shorten(conRaw);

  if (/\b(et vous|votre avis|vous en pensez|qu en pensez vous|vous pensez quoi)\b/.test(n)) {
    return "Ce qui compte ici, c'est votre avis à vous. Alors, selon vous ?";
  }
  const agree = /\b(d accord|je suis pour|je pense que oui|tout a fait|absolument|c est vrai|bien sur|je crois que oui|favorable)\b/.test(n) && !/\bpas d accord\b/.test(n);
  const disagree = /\b(pas d accord|je suis contre|je ne pense pas|je ne crois pas|pas vraiment|pas forcement|je doute|defavorable)\b/.test(n);
  const hasExample = /\b(par exemple|exemple|comme moi|dans mon cas|chez nous|dans mon pays|en algerie|mon frere|ma soeur|un ami|une amie|mon pere|ma mere)\b/.test(n);

  // The candidate's own words, to show the examiner listened.
  const key = words(raw)
    .filter((w) => w.length >= 6 && !/^(pense|penser|crois|important|vraiment|toujours|beaucoup|parce|plusieurs|aujourd|personnes|exemple)/.test(w))
    .sort((a, b) => b.length - a.length)[0];
  const keyRaw = key ? raw.match(new RegExp(`\\b${key.slice(0, 4)}[\\p{L}-]*`, "iu"))?.[0] : undefined;

  // Ask for an example once, and not if one was already given.
  const examplesGiven = hasExample || /\b(par exemple|dans mon cas|chez nous|en algerie)\b/.test(heard) || said.some((x) => /exemple concret/.test(x));
  const options: string[] = [];
  if (agree && con) options.push(`Vous êtes plutôt d'accord. Pourtant, certains diraient que ${lc(con)}. Que leur répondriez-vous ?`);
  if (disagree && pro) options.push(`Vous n'êtes pas de cet avis. Mais d'autres font remarquer que ${lc(pro)}. Qu'en dites-vous ?`);
  if (!examplesGiven) options.push(keyRaw ? `Vous parlez ${ofWord(raw, keyRaw)}. Pouvez-vous me donner un exemple concret ?` : "Pouvez-vous me donner un exemple concret ?");
  if (quoted) options.push(quoted);
  if (keyRaw) options.push(`Vous parlez ${ofWord(raw, keyRaw)} : pourquoi est-ce si important, selon vous ?`);
  if (!agree && !disagree) options.push("Donc, au final, vous êtes plutôt pour ou plutôt contre ?");
  options.push(
    "Certaines personnes pensent le contraire. Que leur répondriez-vous ?",
    "Et est-ce que ce serait la même chose en Algérie, selon vous ?",
    "Selon vous, quelle serait la solution ?",
    "Qu'est-ce qui pourrait vous faire changer d'avis ?",
  );
  const next = fresh(said, options);
  const a = ack(said);
  return /d'accord/i.test(next) && a === "D'accord." ? `Bien. ${next}` : `${a} ${next}`;
}

/** "de l'expérience", "du diplôme", "des enfants"… from the article the candidate used. */
function ofWord(raw: string, word: string): string {
  const art = raw.match(new RegExp(`(l'|l’|la |le |les |des |du |de la |une |un |sa |son |ses |mon |ma |mes )?${word}`, "iu"))?.[1]?.toLowerCase();
  const map: Record<string, string> = { "l'": "de l'", "l’": "de l'", "la ": "de la ", "le ": "du ", "les ": "des ", "des ": "des ", "du ": "du ", "de la ": "de la " };
  return art && map[art] ? `${map[art]}${word}` : `de « ${word} »`;
}

/** The candidate's own spelling of a normalized word (keeps accents). */
function rawWord(raw: string, normalized: string): string {
  return raw.split(/[^\p{L}'-]+/u).find((w) => norm(w) === normalized) ?? normalized;
}

const lc = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
