import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { scriptedTurn, heuristicEvaluation } from "../src/scripted-brain.js";

const M = JSON.parse(fs.readFileSync(new URL("../data/exam-moments.json", import.meta.url)));
const H = (...pairs) => pairs.map(([role, text]) => ({ role, text }));

test("timings match the official FEI format (12 min: 2:00 / 5:30 / 4:30)", () => {
  const t = M._meta.timings_fei;
  assert.equal(t.tache1.total_s, 120);
  assert.equal(t.tache2.total_s, 330);
  assert.equal(t.tache2.prep_s + t.tache2.echange_s, 330);
  assert.equal(t.tache3.total_s, 270);
  assert.equal(t.tache1.total_s + t.tache2.total_s + t.tache3.total_s, t.total_s);
});

test("T1 follows up on what the candidate said", () => {
  const r = scriptedTurn(M, { task: 1, event: "utterance", history: H(["examiner", "Présentez-vous."], ["candidate", "Je m'appelle Karim, je suis ingénieur dans une entreprise de BTP à Oran."]) });
  assert.equal(r.kind, "followup");
  assert.ok(r.say.length > 5);
});

test("T1 pushes for more after a very short answer", () => {
  const r = scriptedTurn(M, { task: 1, event: "utterance", history: H(["examiner", "Vous aimez voyager ?"], ["candidate", "Oui."]) });
  assert.equal(r.kind, "push");
});

test("silence gets a relaunch", () => {
  const r = scriptedTurn(M, { task: 3, event: "silence", history: H(["examiner", "Sujet"]) });
  assert.ok(M.lines.silence.includes(r.say));
});

test("T2 examiner answers in role from the fact sheet, only what is asked", () => {
  const r = scriptedTurn(M, { task: 2, scenarioId: "colocation", event: "utterance", history: H(["candidate", "C'est combien le loyer par mois ?"]) });
  assert.equal(r.kind, "answer");
  assert.match(r.say, /six cent cinquante/);
  assert.doesNotMatch(r.say, /Plateau/);
});

test("T2 redirects a candidate who is not asking questions", () => {
  const r = scriptedTurn(M, { task: 2, scenarioId: "animal", event: "utterance", history: H(["candidate", "Bonjour madame, j'ai un chat très gentil."]) });
  assert.equal(r.say, M.lines.t2_candidat_ne_questionne_pas);
});

test("T3 eventually pushes back with a counter-argument", () => {
  const history = H(["examiner", "Sujet"]);
  const kinds = [];
  for (let i = 0; i < 4; i++) {
    history.push({ role: "candidate", text: "Je pense que internet améliore notre vie quotidienne parce que tout est plus rapide et accessible." });
    const r = scriptedTurn(M, { task: 3, topicId: "internet", event: "utterance", history, remaining: 200 });
    kinds.push(r.kind);
    history.push({ role: "examiner", text: r.say });
  }
  assert.ok(kinds.includes("counter"), kinds.join(","));
  assert.ok(kinds.includes("probe"), kinds.join(","));
});

test("T3 deflects when asked for the examiner's opinion", () => {
  const r = scriptedTurn(M, { task: 3, topicId: "argent", event: "utterance", history: H(["candidate", "Et vous, qu'en pensez-vous ?"]) });
  assert.equal(r.say, M.lines.opinion_examinateur);
});

test("foreign words get 'en français, s'il vous plaît'", () => {
  const r = scriptedTurn(M, { task: 1, event: "utterance", history: H(["candidate", "Okay so je travaille wallah beaucoup"]) });
  assert.equal(r.say, M.lines.autre_langue);
});

test("every T2 scenario and T3 topic is well-formed", () => {
  for (const s of M.tache2) {
    assert.ok(s.consigne && s.role_candidat && s.role_examinateur && ["tu", "vous"].includes(s.registre), s.id);
    assert.ok(s.faits.length >= 5, s.id);
  }
  for (const t of M.tache3) assert.ok(t.sujet && t.contre.length >= 2, t.id);
  const official = [...M.tache2, ...M.tache3].filter((x) => x.source === "officiel_fei").map((x) => x.id);
  assert.deepEqual(official.sort(), ["animal", "humanitaire"]);
});

test("heuristic evaluation returns a bounded score per task", () => {
  const ev = heuristicEvaluation(M, { taches: [{ task: 2, scenarioId: "chalet", history: H(["candidate", "Combien coûte la semaine ?"], ["candidate", "Il y a combien de chambres ?"]) }] });
  assert.equal(ev.taches.length, 1);
  assert.ok(ev.score_20 >= 0 && ev.score_20 <= 20);
});

test("T2 does not answer the price when asked about something else with 'combien'", () => {
  const r = scriptedTurn(M, { task: 2, scenarioId: "meuble", event: "utterance", history: H(["candidate", "Il y a combien de chambres chez vous ?"]) });
  assert.doesNotMatch(r.say, /trois cents/);
  const r2 = scriptedTurn(M, { task: 2, scenarioId: "chalet", event: "utterance", history: H(["candidate", "Il y a combien de chambres ?"]) });
  assert.match(r2.say, /trois chambres/);
  const r3 = scriptedTurn(M, { task: 2, scenarioId: "chalet", event: "utterance", history: H(["candidate", "C'est combien ?"]) });
  assert.match(r3.say, /dollars/);
});

test("T1 does not re-ask what the candidate already told", () => {
  const history = H(["examiner", "Présentez-vous."], ["candidate", "Je m'appelle Karim, je suis ingénieur à Oran depuis six ans, j'habite à Oran."]);
  const r = scriptedTurn(M, { task: 1, event: "utterance", history });
  assert.doesNotMatch(r.say, /Depuis combien de temps faites-vous/);
  history.push({ role: "examiner", text: r.say }, { role: "candidate", text: "J'aime beaucoup mon travail, surtout le contact avec les clients et les projets." });
  for (let i = 0; i < 3; i++) {
    const n = scriptedTurn(M, { task: 1, event: "utterance", history });
    assert.notEqual(n.say, "Comment vous appelez-vous ?");
    assert.notEqual(n.say, "Qu'est-ce que vous faites dans la vie ?");
    history.push({ role: "examiner", text: n.say }, { role: "candidate", text: "Oui, c'est vrai, je suis assez content de ma situation actuelle en général." });
  }
});

test("offline score punishes repeated answers", () => {
  const same = Array.from({ length: 8 }, () => ["candidate", "Je pense que c'est une bonne idée parce que cela permet de découvrir d'autres cultures."]);
  const ev = heuristicEvaluation(M, { taches: [{ task: 3, topicId: "humanitaire", history: H(...same) }] });
  assert.ok(ev.score_20 <= 6, String(ev.score_20));
});
