// Salle d'examen TCF Canada — version claude.ai (artifact).
// Ears: claude.ai dictation (push-to-talk, auto end of turn on a pause).
// Voice: claude.ai tts. Brain: Claude via `sample`, scripted examiner as fallback.
// MOMENTS, scriptedTurn and heuristicEvaluation are inlined by the build.

const $ = (s) => document.querySelector(s);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const now = () => performance.now();
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const TIMING = {
  1: { label: "Tâche 1", sub: "Entretien dirigé", total: 120 },
  2: { label: "Tâche 2", sub: "Exercice en interaction", prep: 120, total: 210 },
  3: { label: "Tâche 3", sub: "Expression d'un point de vue", total: 270 },
};
const ENDPOINT_MS = { 1: 1800, 2: 1700, 3: 2400 }; // pause that ends a turn
const SILENCE_MS = { 1: 8000, 2: 9000, 3: 8000 };  // nothing said → relaunch
const INTERRUPT_MS = { 1: 40000, 2: 45000, 3: 70000 }; // non-stop talk → cut in; T3 later so the argument can build (docs/beta-status.md §1)
const SPEED = Math.max(1, Number(new URLSearchParams(location.search).get("vitesse")) || 1);

const S = {
  cfg: null, plan: [], tasks: [], cur: null,
  phase: "idle", token: 0, deadline: 0, timerId: null,
  buffer: "", partial: "", lastWordAt: 0, utterStart: 0, listenStart: 0,
  cap: { sample: null, tts: null, dictation: null, db: null },
  live: true, dictating: false,
};

// ---------- capabilities ----------
const ready = (async () => {
  const c = window.claude;
  if (!c?.use) return;
  const [sample, tts, dictation, db] = await Promise.all(["sample", "tts", "dictation", "db"].map((n) => c.use(n).catch(() => null)));
  Object.assign(S.cap, { sample, tts, dictation, db });
  if (dictation) {
    dictation.onFinal(({ text }) => {
      if (S.phase !== "listening" && S.phase !== "closing") return;
      S.buffer = (S.buffer + text).replace(/^\s+/, "");
      S.lastWordAt = now();
      if (!S.utterStart) S.utterStart = now();
      renderLive();
    });
    dictation.onPartial(({ text }) => {
      if (S.phase !== "listening" && S.phase !== "closing") return;
      S.partial = text;
      if (text) { S.lastWordAt = now(); if (!S.utterStart) S.utterStart = now(); }
      renderLive();
    });
    dictation.onState(({ state, reason }) => {
      S.dictating = state !== "idle";
      drawMic();
      if (state === "idle" && (reason === "not_granted" || reason === "unavailable")) enableTyped(reason);
    });
  }
})();

ready.then(() => {
  const notes = [];
  if (!S.cap.dictation) notes.push("La dictée vocale n'est pas disponible ici (elle marche dans Chrome ou Edge, ou dans l'application Claude sur ordinateur). Vous taperez vos réponses.");
  if (!S.cap.tts) notes.push("La voix de l'examinateur n'est pas disponible ici : ses phrases s'afficheront à l'écran.");
  if (!S.cap.sample) notes.push("Examinateur IA indisponible : l'examinateur hors ligne (scripté) prendra le relais.");
  if (notes.length) { $("#compat").hidden = false; $("#compat").textContent = notes.join(" "); }
});

// ---------- screens ----------
const show = (id) => {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  $(id).classList.add("active");
  window.scrollTo(0, 0);
};
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* blocked */ } },
};
function pickFresh(list, key) {
  const used = store.get(key, []);
  const fresh = list.filter((x) => !used.includes(x.id));
  const pool = fresh.length ? fresh : list;
  const choice = pool[Math.floor(Math.random() * pool.length)];
  store.set(key, [...used.filter((id) => id !== choice.id), choice.id].slice(-Math.max(1, list.length - 1)));
  return choice;
}
function setAvatar(state) { $("#avatar-wrap").dataset.state = state; }
function setTurn(text, cls) { const t = $("#turn"); t.textContent = text; t.className = "turn " + (cls || ""); }

$("#home-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  S.cfg = { nom: String(f.get("nom")).trim(), centre: f.get("centre"), mode: f.get("mode"), examMode: f.get("examMode") === "on" };
  S.live = f.get("brain") !== "scripted";
  S.plan = S.cfg.mode === "full" ? [1, 2, 3] : [Number(S.cfg.mode)];
  $("#c-nom").textContent = S.cfg.nom.toUpperCase();
  $("#c-num").textContent = "TCF-" + String(Math.floor(100000 + Math.random() * 899999));
  $("#c-centre").textContent = S.cfg.centre;
  $("#c-date").textContent = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  $("#c-epreuve").textContent = S.cfg.mode === "full" ? "Expression orale complète, 12 min" : `${TIMING[S.plan[0]].label}, ${TIMING[S.plan[0]].sub}`;
  show("#screen-wait");
});
$("#btn-enter").addEventListener("click", startExam);

// ---------- examiner voice ----------
let mouthTimer = null;
const mouth = (o) => $("#mouth").setAttribute("ry", (2.5 + o * 11).toFixed(1));

async function speak(text, token) {
  if (!text || token !== S.token) return;
  S.phase = "speaking";
  if (S.dictating) await S.cap.dictation.stop().catch(() => {});
  setAvatar("speaking"); setTurn("L'examinateur parle", "them");
  drawMic();
  $("#said").textContent = text;
  $("#said").hidden = S.cfg.examMode && !!S.cap.tts;
  logLine("examiner", text);
  mouthTimer = setInterval(() => mouth(0.15 + Math.random() * 0.85), 90);
  try {
    if (S.cap.tts) await S.cap.tts.speak(text, { language: "fr", voice: "rounded" });
    else await sleep(1200 + text.length * 55); // reading time when there is no voice
  } catch (e) {
    if (e?.code === "not_granted" || e?.code === "unavailable") { S.cap.tts = null; $("#said").hidden = false; }
    await sleep(800);
  }
  clearInterval(mouthTimer); mouth(0);
}
function stopSpeaking() {
  try { S.cap.tts?.stop(); } catch { /* */ }
  clearInterval(mouthTimer); mouth(0);
}

// ---------- candidate ears ----------
function enableTyped(reason) {
  $("#typed").hidden = false;
  $("#btn-talk").hidden = true;
  if (reason) $("#mic-note").textContent = "Micro indisponible : tapez vos réponses.";
}

function startListening(token) {
  if (token !== S.token) return;
  S.phase = "listening"; S.buffer = ""; S.partial = ""; S.utterStart = 0;
  S.listenStart = S.lastWordAt = now();
  setAvatar("listening"); setTurn("À vous", "you");
  $("#said").hidden = S.cfg.examMode;
  drawMic();
  renderLive();
}

// Must run synchronously inside the click / key press (dictation needs the gesture).
function talk() {
  if (!S.cap.dictation || S.phase !== "listening") return;
  if (S.dictating) { finishTurn(); return; }
  S.listenStart = S.lastWordAt = now();
  S.cap.dictation.start({ language: "fr" }).catch((e) => {
    if (e.code === "not_granted" || e.code === "unavailable") enableTyped(e.code);
  });
}
function finishTurn() { if (S.phase === "listening") submit((S.buffer + S.partial).trim() ? "utterance" : "silence"); }

$("#btn-talk").addEventListener("click", talk);
document.addEventListener("keydown", (e) => {
  if (e.code !== "Space" || !$("#screen-room").classList.contains("active")) return;
  if (["TEXTAREA", "INPUT"].includes(document.activeElement?.tagName)) return;
  e.preventDefault();
  talk();
});
$("#btn-done").addEventListener("click", finishTurn);
$("#typed").addEventListener("submit", (e) => {
  e.preventDefault();
  const v = $("#typed-input").value.trim();
  if (!v || S.phase !== "listening") return;
  S.buffer = v; $("#typed-input").value = "";
  submit("utterance");
});

function drawMic() {
  const b = $("#btn-talk");
  b.classList.toggle("on", S.dictating);
  b.disabled = S.phase !== "listening";
  b.querySelector("span").textContent = S.dictating ? "Je vous écoute… (Espace pour finir)" : "Parler (Espace)";
}
function renderLive() {
  $("#interim").textContent = S.cfg.examMode ? "" : (S.buffer + " " + S.partial).trim();
}

// Decide when the candidate is done, stuck, or reciting.
setInterval(() => {
  if (S.phase !== "listening") return;
  const t = now(), task = S.cur.task;
  const said = (S.buffer + " " + S.partial).trim();
  if (said && S.dictating && t - S.lastWordAt > ENDPOINT_MS[task]) return submit("utterance");
  if (said && !S.dictating && t - S.lastWordAt > 600) return submit("utterance");
  if (!said && t - S.listenStart > SILENCE_MS[task] * (S.cap.dictation && !S.dictating ? 1.4 : 1) && $("#typed-input").value.trim() === "") return submit("silence");
  if (S.utterStart && t - S.utterStart > INTERRUPT_MS[task] && said.split(/\s+/).length > 25) return submit("interrupt");
  if (S.partial && Math.random() < 0.02) { const w = $("#avatar-wrap"); w.classList.add("nod"); setTimeout(() => w.classList.remove("nod"), 350); }
}, 150);

// ---------- the examiner's brain ----------
function brief(req) {
  const M = MOMENTS;
  const rules = `Tu es examinateur certifié du TCF Canada (France Éducation international), épreuve d'expression orale, en face à face avec un candidat algérien qui prépare son immigration au Canada. Ta réponse sera lue à voix haute : écris UNIQUEMENT ce que tu dis, en français oral naturel, une ou deux phrases maximum, une seule question à la fois, sans guillemets, sans didascalies, sans liste.
Règles :
${M.examiner_rules.map((r) => "- " + r).join("\n")}
- Maintiens une pression bienveillante mais réelle : relance vite, reprends les mots exacts du candidat pour demander une précision, ne laisse pas passer une réponse vague. Jamais de compliment sur son français.
- [SILENCE] = le candidat se tait depuis plusieurs secondes : relance brièvement (en tâche 1, passe à une autre question).
- [INTERRUPT] = le candidat parle sans s'arrêter depuis longtemps : coupe-le poliment avec une question précise sur ce qu'il dit (ou un contre-argument en tâche 3).
- Ne termine jamais la tâche toi-même : c'est le chronomètre qui l'arrête.
Exemples de répliques (ton, longueur) : ${[...M.lines.silence, ...M.lines.trop_court, M.lines.autre_langue, M.lines.opinion_examinateur, M.lines.recitation].join(" / ")}`;
  const left = `Temps restant : ${Math.round(req.remaining)} secondes.`;
  if (req.task === 1) return `${rules}\n\nTÂCHE 1, entretien dirigé, vouvoiement. ${left} Thèmes : identité, lieu de vie, famille, travail ou études, loisirs, projets (dont le Canada). Enchaîne sur ce que dit le candidat ; sinon change de thème. Ne repose jamais une question à laquelle il a déjà répondu.`;
  if (req.task === 2) {
    const sc = M.tache2.find((s) => s.id === req.scenarioId);
    return `${rules}\n\nTÂCHE 2, exercice en interaction. ${left}\nConsigne du candidat : ${sc.consigne}\nRôle du candidat : ${sc.role_candidat}. TON RÔLE : ${sc.role_examinateur}. ${sc.registre === "tu" ? "Tutoiement." : "Vouvoiement."}\nReste dans le personnage. Réponds seulement à ce qui est demandé, concrètement, à partir de ces informations (invente des détails cohérents pour le reste) :\n${sc.faits.map((f) => `- ${f.cle} : ${f.r}`).join("\n")}\nRarement, pose une question en retour comme une vraie personne (ex. : ${sc.questions_retour.join(" / ")}). Si le candidat ne pose pas de question, rappelle-lui que c'est à lui de te questionner.`;
  }
  const tp = M.tache3.find((t) => t.id === req.topicId);
  return `${rules}\n\nTÂCHE 3, expression d'un point de vue, vouvoiement. ${left}\nSujet : « ${tp.sujet} »\nPousse le candidat : pourquoi, un exemple, ce qu'il entend par un mot précis qu'il a employé, et oppose-lui des contre-arguments sans donner ton avis, par exemple : ${tp.contre.join(" / ")}. S'il te demande ton avis, renvoie-lui la question.`;
}

function turnsFor(req) {
  const msgs = [];
  const push = (role, content) => {
    const last = msgs.at(-1);
    if (last && last.role === role) last.content += "\n" + content;
    else msgs.push({ role, content });
  };
  push("user", brief(req) + "\n\n[Début de la tâche. Tu es l'examinateur ; les messages suivants sont ceux du candidat.]");
  for (const h of req.history) push(h.role === "examiner" ? "assistant" : "user", h.text);
  if (req.event === "silence") push("user", "[SILENCE]");
  if (req.event === "interrupt") push("user", "[INTERRUPT]");
  if (msgs.at(-1).role !== "user") push("user", "[Le candidat attend]");
  return msgs;
}

async function examinerReply(req) {
  if (S.live && S.cap.sample) {
    try {
      const { text } = await S.cap.sample(turnsFor(req), { modelTier: "quick", cache: false });
      const say = text.replace(/^[\s"«]+|[\s"»]+$/g, "").replace(/\s+/g, " ").trim();
      if (say) return { say, kind: "live" };
    } catch (e) {
      if (e?.code === "not_granted") { S.live = false; $("#brain-note").textContent = "Examinateur IA refusé : mode hors ligne."; }
    }
  }
  return scriptedTurn(MOMENTS, req);
}

async function submit(event) {
  const token = S.token;
  // let dictation deliver its last words before reading the answer
  S.phase = "closing";
  if (S.dictating) await Promise.race([S.cap.dictation.stop().catch(() => {}), sleep(1500)]);
  if (token !== S.token) return;
  const text = (S.buffer + " " + S.partial).trim();
  S.phase = "thinking";
  setAvatar(event === "utterance" ? "writing" : "thinking"); setTurn("…", "");
  drawMic(); $("#interim").textContent = "";
  if (text) { S.cur.history.push({ role: "candidate", text }); logLine("candidate", text); }
  const remaining = Math.max(0, (S.deadline - now()) / 1000);
  const reply = await examinerReply({
    task: S.cur.task, event, history: S.cur.history, remaining,
    scenarioId: S.cur.scenarioId, topicId: S.cur.topicId,
  });
  if (token !== S.token) return; // the clock ran out meanwhile
  if (reply.say) S.cur.history.push({ role: "examiner", text: reply.say, kind: reply.kind });
  await speak(reply.say, token);
  startListening(token);
}

// ---------- clock ----------
function startClock(seconds, label, onEnd) {
  clearInterval(S.timerId);
  S.deadline = now() + (seconds / SPEED) * 1000;
  $("#phase").textContent = label || "";
  const tok = S.token;
  const draw = () => {
    const left = Math.max(0, (S.deadline - now()) / 1000);
    $("#timer").textContent = fmt(Math.ceil(left * SPEED));
    $("#timer").classList.toggle("low", left * SPEED <= 20);
    if (left <= 0 && tok === S.token) { clearInterval(S.timerId); onEnd(); }
  };
  draw();
  S.timerId = setInterval(draw, 200);
}

// ---------- exam flow ----------
async function startExam() {
  show("#screen-room");
  $("#log-card").hidden = S.cfg.examMode;
  if (!S.cap.dictation) enableTyped();
  S.tasks = [];
  const tok = ++S.token;
  if (S.cfg.mode === "full") {
    $("#task-label").textContent = "Accueil"; $("#timer").textContent = "12:00";
    for (const l of MOMENTS.lines.accueil) { await speak(l, tok); await sleep(400); }
  }
  runTask(0);
}

async function runTask(i) {
  const n = S.plan[i];
  if (n === undefined) return finishExam();
  const tok = ++S.token;
  const L = MOMENTS.lines;
  const t = { task: n, history: [] };
  if (n === 2) t.scenarioId = pickFresh(MOMENTS.tache2, "t2-used").id;
  if (n === 3) t.topicId = pickFresh(MOMENTS.tache3, "t3-used").id;
  S.cur = t; S.tasks.push(t);
  $("#task-label").textContent = TIMING[n].label;
  $("#task-sub").textContent = TIMING[n].sub;
  $("#timer").textContent = fmt(TIMING[n].prep || TIMING[n].total);
  $("#subject").hidden = true; $("#notes-card").hidden = true; $("#btn-skip-prep").hidden = true;
  const next = () => endTask(i);

  if (n === 1) {
    await speak(L.consigne_t1, tok);
    t.history.push({ role: "examiner", text: MOMENTS.tache1.ouverture });
    if (tok !== S.token) return;
    startClock(TIMING[1].total, "", next);
    startListening(tok);
  }
  if (n === 2) {
    const sc = MOMENTS.tache2.find((s) => s.id === t.scenarioId);
    $("#subject").innerHTML = `<p class="label">Sujet${sc.source === "officiel_fei" ? " · exemple officiel FEI" : " · type examen"}</p><h3>${esc(sc.titre)}</h3><p>${esc(sc.consigne)}</p><p class="roles">Votre rôle : ${esc(sc.role_candidat)}<br>L'examinateur joue : ${esc(sc.role_examinateur)}</p>`;
    $("#subject").hidden = false;
    $("#notes-card").hidden = false; $("#notes").value = "";
    await speak(L.consigne_t2_lecture, tok);
    if (tok !== S.token) return;
    S.phase = "prep"; setAvatar("idle"); setTurn("Préparation", ""); drawMic();
    if (S.cfg.mode !== "full") $("#btn-skip-prep").hidden = false;
    await new Promise((res) => { startClock(TIMING[2].prep, "préparation", res); $("#btn-skip-prep").onclick = res; });
    if (tok !== S.token) return;
    $("#btn-skip-prep").hidden = true;
    await speak(L.debut_t2, tok);
    t.history.push({ role: "examiner", text: L.debut_t2 });
    if (tok !== S.token) return;
    startClock(TIMING[2].total, "échange", next);
    startListening(tok);
  }
  if (n === 3) {
    const tp = MOMENTS.tache3.find((s) => s.id === t.topicId);
    await speak(L.consigne_t3, tok);
    $("#subject").innerHTML = `<p class="label">Sujet${tp.source === "officiel_fei" ? " · exemple officiel FEI" : " · type examen"}</p><h3>${esc(tp.sujet)}</h3>`;
    $("#subject").hidden = false;
    await speak("Voici le sujet. " + tp.sujet, tok);
    t.history.push({ role: "examiner", text: tp.sujet });
    if (tok !== S.token) return;
    startClock(TIMING[3].total, "", next);
    startListening(tok);
  }
}

async function endTask(i) {
  const text = (S.buffer + " " + S.partial).trim();
  if ((S.phase === "listening" || S.phase === "closing") && text) { S.cur.history.push({ role: "candidate", text }); logLine("candidate", text); }
  const tok = ++S.token;
  if (S.dictating) S.cap.dictation.stop().catch(() => {});
  stopSpeaking();
  const n = S.plan[i];
  const L = MOMENTS.lines;
  const isLast = i === S.plan.length - 1;
  const line = isLast ? (S.cfg.mode === "full" ? L.fin : "Merci, c'est terminé.") : n === 1 ? L.transition_t1_t2 : L.transition_t2_t3;
  await speak(line, tok);
  await sleep(300);
  if (isLast) finishExam(); else runTask(i + 1);
}

// Abandon is confirmed in the page itself (confirm() is blocked in artifacts).
$("#btn-stop").addEventListener("click", () => { $("#confirm-stop").hidden = false; });
$("#btn-stop-no").addEventListener("click", () => { $("#confirm-stop").hidden = true; });
$("#btn-stop-yes").addEventListener("click", () => {
  $("#confirm-stop").hidden = true;
  const text = (S.buffer + " " + S.partial).trim();
  if (S.phase === "listening" && text) S.cur.history.push({ role: "candidate", text });
  finishExam();
});

function logLine(role, text) {
  const p = document.createElement("p");
  p.className = role === "examiner" ? "ex" : "ca";
  const b = document.createElement("b");
  b.textContent = role === "examiner" ? "Examinateur : " : "Vous : ";
  p.append(b, document.createTextNode(text));
  $("#log").appendChild(p);
  $("#log").scrollTop = 1e9;
}

// ---------- results ----------
const NCLC = [[16, "10+"], [14, "9"], [12, "8"], [10, "7"], [7, "6"], [6, "5"], [4, "4"]];
const toNclc = (s) => (NCLC.find(([min]) => s >= min) || [0, "< 4"])[1];

async function finishExam() {
  ++S.token;
  S.phase = "done";
  clearInterval(S.timerId);
  if (S.dictating) S.cap.dictation.stop().catch(() => {});
  stopSpeaking();
  show("#screen-results");
  $("#res-title").textContent = "Correction en cours";
  $("#res-summary").innerHTML = '<p class="muted">L\'examinateur relit votre transcription. Avec l\'IA, comptez 20 à 60 secondes.</p>';
  $("#res-tasks").innerHTML = "";
  $("#res-transcript").innerHTML = S.tasks.map((t) => `<h3>${TIMING[t.task].label}</h3>` + t.history.map((h) => `<p class="tline"><b>${h.role === "examiner" ? "Examinateur" : "Vous"}</b> ${esc(h.text)}</p>`).join("")).join("");
  renderResults(await evaluate());
}

async function evaluate() {
  const session = { taches: S.tasks.map(({ task, history, scenarioId, topicId }) => ({ task, history, scenarioId, topicId })) };
  const spoke = session.taches.some((t) => t.history.some((h) => h.role === "candidate"));
  if (S.live && S.cap.sample && spoke) {
    const transcript = session.taches.map((t) => {
      let head = `=== TÂCHE ${t.task} ===`;
      if (t.task === 2) head += `\nConsigne : ${MOMENTS.tache2.find((s) => s.id === t.scenarioId)?.consigne}`;
      if (t.task === 3) head += `\nSujet : ${MOMENTS.tache3.find((s) => s.id === t.topicId)?.sujet}`;
      return head + "\n" + t.history.map((h) => `${h.role === "examiner" ? "EXAMINATEUR" : "CANDIDAT"} : ${h.text}`).join("\n");
    }).join("\n\n");
    const prompt = `Tu es correcteur du TCF Canada, expression orale. Évalue cette transcription (issue d'une dictée vocale : ignore la ponctuation et les petites erreurs de transcription évidentes).
Pour chaque tâche : niveau CECRL et note /20 indicative selon : réalisation de la tâche (T1 parler de soi ; T2 obtenir des informations par des questions variées, registre adapté ; T3 défendre un point de vue argumenté avec exemples et réagir aux objections), cohérence, lexique, grammaire, aisance. Repères : A2 ≈ 4-5, B1 ≈ 6-9, B2 ≈ 10-13, C1 ≈ 14-15, C2 ≈ 16-20. Une tâche où le candidat parle très peu ne dépasse pas A2. Dans a_corriger, cite 2 à 5 phrases exactes du candidat (dit), leur version correcte et naturelle (mieux) et une explication courte (pourquoi). Sois exigeant et honnête. Écris en français.
Réponds UNIQUEMENT avec ce JSON :
{"taches":[{"task":1,"niveau_cecrl":"B1","score_20":8,"points_forts":["..."],"a_corriger":[{"dit":"...","mieux":"...","pourquoi":"..."}],"conseil":"..."}],"score_20":8,"synthese":"...","trois_priorites":["...","...","..."]}

TRANSCRIPTION :
${transcript}`;
    try {
      const ev = await S.cap.sample.json(prompt, { modelTier: "default" });
      if (ev && Array.isArray(ev.taches)) return { mode: "ia", ...ev };
    } catch { /* fall through to the offline indicators */ }
  }
  return heuristicEvaluation(MOMENTS, session);
}

function renderResults(ev) {
  const score = Math.round(Number(ev.score_20) || 0);
  const full = S.cfg.mode === "full";
  $("#res-title").textContent = full ? "Expression orale, votre estimation" : `${TIMING[S.plan[0]].label}, votre estimation`;
  $("#res-summary").innerHTML = `
    <div class="score"><span class="big">${score}<small>/20</small></span>${full ? `<span class="nclc">${ev.mode === "ia" ? "" : "≈ "}NCLC ${esc(toNclc(score))}</span>` : ""}</div>
    <p>${full ? (score >= 10 ? "Vous atteignez le seuil NCLC 7 (10/20) à l'oral." : `Il vous manque ${10 - score} point(s) pour le seuil NCLC 7 (10/20) à l'oral.`) : "Note de la tâche seule. L'épreuve complète donne l'estimation NCLC."} L'IRCC ne fait pas de moyenne : votre compétence la plus faible décide.</p>
    ${ev.synthese ? `<p>${esc(ev.synthese)}</p>` : ""}
    ${ev.trois_priorites?.length ? `<h3>Vos 3 priorités avant l'examen</h3><ol>${ev.trois_priorites.map((p) => `<li>${esc(p)}</li>`).join("")}</ol>` : ""}
    <p class="fine">${ev.mode === "ia" ? "Évaluation IA selon les critères du TCF. Indicative, non officielle." : "Indicateurs simples (volume de parole, vocabulaire, connecteurs, répétitions). Estimation grossière, non officielle."}</p>`;
  $("#res-tasks").innerHTML = (ev.taches || []).map((t) => `
    <article class="task-card">
      <h3>${esc(TIMING[t.task]?.label || "Tâche " + t.task)} <span class="pill">${esc(t.score_20)}/20${t.niveau_cecrl ? " · " + esc(t.niveau_cecrl) : ""}</span></h3>
      ${t.points_forts?.length ? `<p><b>Points forts :</b> ${t.points_forts.map(esc).join(" · ")}</p>` : ""}
      ${(t.a_corriger || []).map((f) => `<div class="fix"><div class="dit">${esc(f.dit)}</div><div class="mieux">${esc(f.mieux)}</div><div class="why">${esc(f.pourquoi)}</div></div>`).join("")}
      ${t.conseil ? `<p><b>Conseil :</b> ${esc(t.conseil)}</p>` : ""}
      ${t.mots !== undefined ? `<p class="muted">${t.mots} mots · ${t.vocabulaire_distinct} mots différents · connecteurs : ${esc(t.connecteurs.join(", ") || "aucun")}</p>` : ""}
      ${(t.notes || []).map((n) => `<p>${esc(n)}</p>`).join("")}
    </article>`).join("");
  $("#collect").hidden = !S.cap.db;
}

$("#btn-again").addEventListener("click", () => { $("#log").innerHTML = ""; show("#screen-home"); });

// Real-exam moments reported by candidates → shared store the team reviews.
$("#collect").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  if (!String(f.moment || "").trim() || !S.cap.db) return;
  try {
    await S.cap.db.collection("moments").add({
      at: new Date().toISOString(), centre: String(f.centre || "").slice(0, 40), date_examen: String(f.date_examen || "").slice(0, 20),
      tache: Number(f.tache) || null, type: String(f.type || ""), moment: String(f.moment).slice(0, 2000), statut: "a_verifier",
    });
    $("#collect-ok").textContent = "Merci. Votre moment sera vérifié puis ajouté aux simulations.";
    e.target.reset();
  } catch {
    $("#collect-ok").textContent = "Envoi impossible pour ce compte.";
  }
});

// ---------- avatar idle life ----------
(function blink() {
  const lids = $("#lids");
  lids.setAttribute("height", "22");
  setTimeout(() => lids.setAttribute("height", "0"), 120);
  setTimeout(blink, 2200 + Math.random() * 3500);
})();
setInterval(() => {
  const dx = S.phase === "thinking" ? 3 : (Math.random() - 0.5) * 2.5;
  const dy = S.phase === "thinking" ? -2 : (Math.random() - 0.5) * 1.5;
  document.querySelectorAll(".pupil").forEach((p) => (p.style.transform = `translate(${dx}px, ${dy}px)`));
}, 1400);
