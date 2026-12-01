// Salle d'examen TCF Canada — expression orale.
// Turn-taking loop: examiner speaks → candidate speaks (speech recognition +
// voice-activity detection) → end of turn / silence / long monologue →
// examiner reacts. The clock, not the examiner, ends each task.

const $ = (s) => document.querySelector(s);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const now = () => performance.now();

const TIMING = {
  1: { label: "Tâche 1", sub: "Entretien dirigé", total: 120 },
  2: { label: "Tâche 2", sub: "Exercice en interaction", prep: 120, total: 210 },
  3: { label: "Tâche 3", sub: "Expression d'un point de vue", total: 270 },
};
// End of turn after this much quiet; examiner relaunches after SILENCE_MS of nothing;
// examiner cuts in after INTERRUPT_MS of uninterrupted talk.
const ENDPOINT_MS = { 1: 1700, 2: 1600, 3: 2300 };
const SILENCE_MS = { 1: 7000, 2: 8000, 3: 7000 };
const INTERRUPT_MS = { 1: 40000, 2: 45000, 3: 70000 }; // T3: let the argument build before pushing back (docs/beta-status.md §1)
const VOICE_LEVEL = 0.06;

const S = {
  cfg: null, moments: null, status: { live: false, tts: false },
  plan: [], tasks: [], cur: null,
  phase: "idle", // idle | speaking | listening | thinking | prep | done
  token: 0, deadline: 0, timerId: null, loopId: null,
  rec: null, recActive: false, buffer: "", interim: "",
  lastVoiceAt: 0, utterStart: 0, listenStart: 0,
  audioCtx: null, micStream: null, micAnalyser: null, mixDest: null, recorder: null, chunks: [],
  ttsAudio: null, ttsAnalyser: null, typedMode: false, level: 0,
};

// ---------- helpers ----------
const show = (id) => {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  $(id).classList.add("active");
  window.scrollTo(0, 0);
};
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};
function pickFresh(list, key) {
  const used = store.get(key, []);
  const fresh = list.filter((x) => !used.includes(x.id));
  const choice = (fresh.length ? fresh : list)[Math.floor(Math.random() * (fresh.length ? fresh : list).length)];
  store.set(key, [...used.filter((id) => id !== choice.id), choice.id].slice(-Math.max(1, list.length - 1)));
  return choice;
}
function setAvatar(state) { $("#avatar-wrap").dataset.state = state; }
function setTurn(text, cls) { const t = $("#turn-indicator"); t.textContent = text; t.className = "turn " + (cls || ""); }
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

// ---------- boot ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
(async function boot() {
  const [m, st] = await Promise.all([fetch("/api/moments").then((r) => r.json()), fetch("/api/status").then((r) => r.json())]);
  S.moments = m; S.status = st;
  const notes = [];
  if (!SR) notes.push("Votre navigateur ne propose pas la reconnaissance vocale : utilisez Chrome ou Edge pour parler à l'examinateur. Sinon, vous pourrez taper vos réponses.");
  if (!st.live) notes.push("Examinateur en mode hors ligne (scripté). Pour l'examinateur IA en direct, configurez la clé API côté serveur.");
  if (notes.length) { $("#compat").hidden = false; $("#compat").innerHTML = notes.map(esc).join("<br>"); }
})();

$("#home-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  S.cfg = { nom: f.get("nom").trim(), centre: f.get("centre"), mode: f.get("mode"), examMode: f.get("examMode") === "on" };
  S.plan = S.cfg.mode === "full" ? [1, 2, 3] : [Number(S.cfg.mode)];
  $("#c-nom").textContent = S.cfg.nom.toUpperCase();
  $("#c-num").textContent = "TCF-" + String(Math.floor(100000 + Math.random() * 899999));
  $("#c-centre").textContent = S.cfg.centre;
  $("#c-date").textContent = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  $("#c-epreuve").textContent = S.cfg.mode === "full" ? "Expression orale complète — 12 min" : `${TIMING[S.plan[0]].label} — ${TIMING[S.plan[0]].sub}`;
  show("#screen-wait");
});

// ---------- audio plumbing ----------
async function initAudio() {
  if (S.micStream) return true;
  try {
    S.micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  } catch {
    $("#mic-state").textContent = "accès refusé";
    return false;
  }
  S.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const src = S.audioCtx.createMediaStreamSource(S.micStream);
  S.micAnalyser = S.audioCtx.createAnalyser();
  S.micAnalyser.fftSize = 512;
  src.connect(S.micAnalyser);
  S.mixDest = S.audioCtx.createMediaStreamDestination();
  src.connect(S.mixDest);
  const buf = new Float32Array(S.micAnalyser.fftSize);
  const meter = () => {
    S.micAnalyser.getFloatTimeDomainData(buf);
    let sum = 0; for (const v of buf) sum += v * v;
    S.level = Math.min(1, Math.sqrt(sum / buf.length) * 6);
    $("#wait-meter").style.width = $("#room-meter").style.width = `${S.level * 100}%`;
    if (S.phase === "listening" && S.level > VOICE_LEVEL) {
      S.lastVoiceAt = now();
      if (!S.utterStart) S.utterStart = now();
    }
    requestAnimationFrame(meter);
  };
  meter();
  return true;
}

$("#btn-mic").addEventListener("click", async () => {
  if (await initAudio()) {
    $("#mic-state").textContent = "parlez pour tester…";
    setTimeout(() => { $("#mic-state").textContent = "OK"; $("#btn-enter").disabled = false; }, 1500);
  }
});
$("#btn-enter").addEventListener("click", startExam);

// ---------- examiner voice ----------
let frVoice = null;
function loadVoice() {
  const vs = speechSynthesis.getVoices().filter((v) => v.lang?.toLowerCase().startsWith("fr"));
  frVoice = vs.find((v) => /fr-FR/i.test(v.lang) && /google|natural|neural|online/i.test(v.name)) || vs.find((v) => /fr-FR/i.test(v.lang)) || vs[0] || null;
}
if ("speechSynthesis" in window) { loadVoice(); speechSynthesis.onvoiceschanged = loadVoice; }

let mouthTimer = null;
function mouth(open) { $("#mouth").setAttribute("ry", (2.5 + open * 11).toFixed(1)); }

function showCaption(text) {
  if (S.cfg.examMode) return;
  const c = $("#caption"); c.textContent = text; c.hidden = !text;
}

async function speak(text, token) {
  if (!text || token !== S.token) return;
  S.phase = "speaking";
  setAvatar("speaking"); setTurn("L'examinateur parle", "them");
  showCaption(text);
  logLine("examiner", text);
  try {
    if (S.status.tts) await speakEleven(text, token);
    else await speakBrowser(text, token);
  } catch {
    await speakBrowser(text, token).catch(() => sleep(1500));
  }
  mouth(0); showCaption("");
}

async function speakEleven(text, token) {
  const r = await fetch("/api/tts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }) });
  if (!r.ok) throw new Error("tts");
  const url = URL.createObjectURL(await r.blob());
  if (token !== S.token) return;
  const a = new Audio(url);
  S.ttsAudio = a;
  if (S.audioCtx) {
    const src = S.audioCtx.createMediaElementSource(a);
    const an = S.audioCtx.createAnalyser(); an.fftSize = 256;
    src.connect(an); an.connect(S.audioCtx.destination); src.connect(S.mixDest);
    const b = new Uint8Array(an.fftSize);
    mouthTimer = setInterval(() => {
      an.getByteTimeDomainData(b);
      let peak = 0; for (const v of b) peak = Math.max(peak, Math.abs(v - 128));
      mouth(Math.min(1, peak / 50));
    }, 50);
  }
  await new Promise((res) => { a.onended = res; a.onerror = res; a.play().catch(res); });
  clearInterval(mouthTimer);
  URL.revokeObjectURL(url);
  S.ttsAudio = null;
}

function speakBrowser(text, token) {
  return new Promise((res) => {
    if (!("speechSynthesis" in window) || token !== S.token) return res();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "fr-FR"; if (frVoice) u.voice = frVoice; u.rate = 1.0;
    mouthTimer = setInterval(() => mouth(Math.random() * 0.9), 90);
    const done = () => { clearInterval(mouthTimer); res(); };
    u.onend = done; u.onerror = done;
    // Chrome sometimes never fires onend: safety net based on length.
    setTimeout(done, 2500 + text.length * 90);
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  });
}

function stopSpeaking() {
  try { speechSynthesis.cancel(); } catch { /* none */ }
  if (S.ttsAudio) { S.ttsAudio.pause(); S.ttsAudio.dispatchEvent(new Event("ended")); }
  clearInterval(mouthTimer); mouth(0); showCaption("");
}

// ---------- candidate ears ----------
function makeRecognizer() {
  if (!SR) return null;
  const r = new SR();
  r.lang = "fr-FR"; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
  r.onresult = (e) => {
    if (S.phase !== "listening") return;
    let interim = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const t = e.results[i][0].transcript;
      if (e.results[i].isFinal) S.buffer += (S.buffer ? " " : "") + t.trim();
      else interim += t;
    }
    S.interim = interim.trim();
    S.lastVoiceAt = now();
    if (!S.utterStart) S.utterStart = now();
    $("#interim").textContent = S.interim;
  };
  r.onend = () => {
    S.recActive = false;
    if (S.phase === "listening") { try { r.start(); S.recActive = true; } catch { /* already */ } }
  };
  r.onerror = (e) => {
    if (e.error === "not-allowed" || e.error === "service-not-allowed") enableTyped();
  };
  return r;
}

function enableTyped() {
  S.typedMode = true;
  $("#typed").hidden = false;
  $("#typed-input").focus();
}

function startListening(token) {
  if (token !== S.token) return;
  S.phase = "listening"; S.buffer = ""; S.interim = ""; S.utterStart = 0;
  S.listenStart = S.lastVoiceAt = now();
  setAvatar("listening"); setTurn("À vous", "you");
  if (S.rec && !S.recActive) { try { S.rec.start(); S.recActive = true; } catch { /* already started */ } }
}

function stopListening() {
  if (S.rec && S.recActive) { try { S.rec.stop(); } catch { /* */ } }
  $("#interim").textContent = "";
}

// The turn-taking brain on the client side: decide when the candidate is done.
function tick() {
  if (S.phase !== "listening") return;
  const t = now(), task = S.cur.task;
  const said = (S.buffer + " " + S.interim).trim();
  const quietFor = t - S.lastVoiceAt;
  if (S.typedMode) {
    if (!said && t - S.listenStart > 25000) submit("silence");
    return;
  }
  if (said && quietFor > ENDPOINT_MS[task]) return submit("utterance");
  if (!said && !S.utterStart && quietFor > SILENCE_MS[task]) return submit("silence");
  if (!said && S.utterStart && quietFor > SILENCE_MS[task]) return submit("silence"); // noise, no words
  if (S.utterStart && t - S.utterStart > INTERRUPT_MS[task] && said.split(/\s+/).length > 25) return submit("interrupt");
  // small nods while the candidate talks
  if (S.level > VOICE_LEVEL && Math.random() < 0.01) {
    const w = $("#avatar-wrap"); w.classList.add("nod"); setTimeout(() => w.classList.remove("nod"), 350);
  }
}

$("#btn-done").addEventListener("click", () => { if (S.phase === "listening") submit((S.buffer + S.interim).trim() ? "utterance" : "silence"); });
$("#typed").addEventListener("submit", (e) => {
  e.preventDefault();
  const v = $("#typed-input").value.trim();
  if (!v || S.phase !== "listening") return;
  S.buffer = v; $("#typed-input").value = "";
  submit("utterance");
});

async function submit(event) {
  const token = S.token;
  const text = (S.buffer + " " + S.interim).trim();
  stopListening();
  S.phase = "thinking";
  setAvatar(event === "utterance" ? "writing" : "thinking"); setTurn("…", "");
  if (text) { S.cur.history.push({ role: "candidate", text }); logLine("candidate", text); }
  const remaining = Math.max(0, (S.deadline - now()) / 1000);
  let reply = { say: "" };
  try {
    const r = await fetch("/api/examiner", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({
        task: S.cur.task, event, history: S.cur.history, remaining,
        scenarioId: S.cur.scenarioId, topicId: S.cur.topicId,
        candidateNotes: S.cur.task === 2 ? $("#notes").value : undefined,
      }),
    });
    reply = await r.json();
  } catch { reply = { say: "Je vous écoute." }; }
  if (token !== S.token) return; // clock ran out meanwhile
  if (reply.say) S.cur.history.push({ role: "examiner", text: reply.say, kind: reply.kind });
  await speak(reply.say, token);
  startListening(token);
}

// ---------- the clock ----------
// ?vitesse=10 runs the clock 10x faster (testing only).
const SPEED = Math.max(1, Number(new URLSearchParams(location.search).get("vitesse")) || 1);
function startClock(seconds, label, onEnd) {
  clearInterval(S.timerId);
  seconds /= SPEED;
  S.deadline = now() + seconds * 1000;
  $("#phase-label").textContent = label || "";
  const tok = S.token;
  const draw = () => {
    const left = Math.max(0, (S.deadline - now()) / 1000);
    $("#timer").textContent = fmt(Math.ceil(left));
    $("#timer").classList.toggle("low", left <= 20);
    if (left <= 0 && tok === S.token) { clearInterval(S.timerId); onEnd(); }
  };
  draw();
  S.timerId = setInterval(draw, 200);
}

// ---------- exam flow ----------
async function startExam() {
  if (!(await initAudio())) return;
  if (S.audioCtx.state === "suspended") await S.audioCtx.resume();
  S.rec = makeRecognizer();
  if (!S.rec) enableTyped();
  $("#live-transcript").hidden = S.cfg.examMode;
  // record the whole session (candidate mic + examiner voice when available)
  try {
    S.chunks = [];
    S.recorder = new MediaRecorder(S.mixDest.stream);
    S.recorder.ondataavailable = (e) => e.data.size && S.chunks.push(e.data);
    S.recorder.start(1000);
  } catch { S.recorder = null; }
  show("#screen-room");
  S.loopId = setInterval(tick, 150);
  S.tasks = [];
  const tok = ++S.token;
  if (S.cfg.mode === "full") {
    $("#task-label").textContent = "Accueil"; $("#timer").textContent = "12:00";
    for (const l of S.moments.lines.accueil) { await speak(l, tok); await sleep(500); }
  }
  runTask(0);
}

async function runTask(i) {
  const n = S.plan[i];
  if (n === undefined) return finishExam();
  const tok = ++S.token;
  const L = S.moments.lines;
  const t = { task: n, history: [] };
  if (n === 2) t.scenarioId = pickFresh(S.moments.tache2, "t2-used").id;
  if (n === 3) t.topicId = pickFresh(S.moments.tache3, "t3-used").id;
  S.cur = t; S.tasks.push(t);
  $("#task-label").textContent = TIMING[n].label;
  $("#task-sub").textContent = TIMING[n].sub;
  $("#timer").textContent = fmt(TIMING[n].prep || TIMING[n].total);
  $("#subject").hidden = true; $("#notes-card").hidden = true;
  $("#btn-skip-prep").hidden = true;
  const next = () => endTask(i);

  if (n === 1) {
    await speak(L.consigne_t1, tok);
    t.history.push({ role: "examiner", text: S.moments.tache1.ouverture });
    if (tok !== S.token) return;
    startClock(TIMING[1].total, "", next);
    startListening(tok);
  }

  if (n === 2) {
    const sc = S.moments.tache2.find((s) => s.id === t.scenarioId);
    $("#subject").innerHTML = `<h3>Sujet — ${esc(sc.titre)}${sc.source === "officiel_fei" ? " <small>(exemple officiel FEI)</small>" : ""}</h3><p>${esc(sc.consigne)}</p><p class="roles">Votre rôle : ${esc(sc.role_candidat)}<br>L'examinateur joue : ${esc(sc.role_examinateur)}</p>`;
    $("#subject").hidden = false;
    $("#notes-card").hidden = false; $("#notes").value = "";
    await speak(L.consigne_t2_lecture, tok);
    if (tok !== S.token) return;
    S.phase = "prep"; setAvatar("idle"); setTurn("Préparation — 2 min", "");
    $("#notes").focus();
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
    const tp = S.moments.tache3.find((s) => s.id === t.topicId);
    await speak(L.consigne_t3, tok);
    $("#subject").innerHTML = `<h3>Sujet${tp.source === "officiel_fei" ? " <small>(exemple officiel FEI)</small>" : ""}</h3><p>${esc(tp.sujet)}</p>`;
    $("#subject").hidden = false;
    await speak("Voici le sujet. " + tp.sujet, tok);
    t.history.push({ role: "examiner", text: tp.sujet });
    if (tok !== S.token) return;
    startClock(TIMING[3].total, "", next);
    startListening(tok);
  }
}

async function endTask(i) {
  // The clock wins: cut whatever is happening, keep what the candidate said.
  const text = (S.buffer + " " + S.interim).trim();
  if (S.phase === "listening" && text) { S.cur.history.push({ role: "candidate", text }); logLine("candidate", text); }
  const tok = ++S.token;
  stopListening(); stopSpeaking();
  S.phase = "speaking";
  const n = S.plan[i];
  const L = S.moments.lines;
  const isLast = i === S.plan.length - 1;
  const line = isLast ? (S.cfg.mode === "full" ? L.fin : "Merci, c'est terminé.") : n === 1 ? L.transition_t1_t2 : L.transition_t2_t3;
  await speak(line, tok);
  await sleep(400);
  if (isLast) finishExam(); else runTask(i + 1);
}

$("#btn-stop").addEventListener("click", () => {
  if (!confirm("Abandonner l'épreuve ? Vous verrez le résultat de ce qui a été fait.")) return;
  const text = (S.buffer + " " + S.interim).trim();
  if (S.phase === "listening" && text) S.cur.history.push({ role: "candidate", text });
  finishExam();
});

function logLine(role, text) {
  const d = document.createElement("p");
  d.className = role === "examiner" ? "ex" : "ca";
  d.innerHTML = `<b>${role === "examiner" ? "Examinateur" : "Vous"} :</b> ${esc(text)}`;
  $("#transcript-log").appendChild(d);
  $("#live-transcript").scrollTop = 1e9;
}

// ---------- results ----------
const NCLC = [[16, "10+"], [14, "9"], [12, "8"], [10, "7"], [7, "6"], [6, "5"], [4, "4"]];
const toNclc = (s) => (NCLC.find(([min]) => s >= min) || [0, "< 4"])[1];

async function finishExam() {
  ++S.token;
  S.phase = "done";
  clearInterval(S.timerId); clearInterval(S.loopId);
  stopListening(); stopSpeaking();
  if (S.rec) { S.rec.onend = null; try { S.rec.abort(); } catch { /* */ } }
  if (S.recorder && S.recorder.state !== "inactive") {
    await new Promise((r) => { S.recorder.onstop = r; S.recorder.stop(); });
    $("#replay").src = URL.createObjectURL(new Blob(S.chunks, { type: S.recorder.mimeType }));
  }
  show("#screen-results");
  $("#res-title").textContent = "Correction en cours…";
  $("#res-summary").innerHTML = '<p class="muted">L\'examinateur relit votre transcription…</p>';
  $("#res-tasks").innerHTML = "";
  $("#res-transcript").innerHTML = S.tasks.map((t) => `<h3>${TIMING[t.task].label}</h3>` + t.history.map((h) => `<p class="tline"><b>${h.role === "examiner" ? "Examinateur" : "Vous"}</b> ${esc(h.text)}</p>`).join("")).join("");

  const payload = { taches: S.tasks.map(({ task, history, scenarioId, topicId }) => ({ task, history, scenarioId, topicId })) };
  let ev;
  try { ev = await (await fetch("/api/evaluate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) })).json(); }
  catch { ev = null; }
  renderResults(ev);
}

function renderResults(ev) {
  if (!ev) { $("#res-title").textContent = "Correction indisponible"; $("#res-summary").innerHTML = "<p>Le serveur n'a pas répondu. Votre enregistrement et la transcription sont disponibles ci-dessous.</p>"; return; }
  const score = ev.score_20 ?? 0;
  const full = S.cfg.mode === "full";
  $("#res-title").textContent = full ? "Expression orale — votre estimation" : `${TIMING[S.plan[0]].label} — votre estimation`;
  $("#res-summary").innerHTML = `
    <div class="scorebig">${score}/20 ${full ? `<span class="nclc">${ev.mode === "ia" ? "" : "≈ "}NCLC ${toNclc(score)}</span>` : ""}</div>
    <p>${full ? (score >= 10 ? "Vous atteignez le seuil NCLC 7 (10/20) à l'oral." : `Il vous manque ${10 - score} point(s) pour atteindre NCLC 7 (10/20) à l'oral.`) : "Note de la tâche seule — l'épreuve complète donne l'estimation NCLC."}
    L'IRCC ne fait pas de moyenne : votre compétence la plus faible décide.</p>
    ${ev.synthese ? `<p>${esc(ev.synthese)}</p>` : ""}
    ${ev.trois_priorites?.length ? `<h3>Vos 3 priorités avant l'examen</h3><ol>${ev.trois_priorites.map((p) => `<li>${esc(p)}</li>`).join("")}</ol>` : ""}
    <p class="fine">${ev.mode === "ia" ? "Évaluation IA selon les critères du TCF — indicative, non officielle." : "Mode hors ligne : indicateurs simples (volume de parole, vocabulaire, connecteurs). Configurez l'évaluateur IA pour une correction détaillée."}</p>`;
  $("#res-tasks").innerHTML = (ev.taches || []).map((t) => `
    <div class="card">
      <h3>${TIMING[t.task]?.label || "Tâche " + t.task} — ${t.score_20}/20 ${t.niveau_cecrl ? `· ${t.niveau_cecrl}` : ""}</h3>
      ${t.points_forts?.length ? `<p><b>Points forts :</b> ${t.points_forts.map(esc).join(" · ")}</p>` : ""}
      ${(t.a_corriger || []).map((f) => `<div class="fix"><div class="dit">${esc(f.dit)}</div><div class="mieux">→ ${esc(f.mieux)}</div><div class="muted">${esc(f.pourquoi)}</div></div>`).join("")}
      ${t.conseil ? `<p><b>Conseil :</b> ${esc(t.conseil)}</p>` : ""}
      ${t.mots !== undefined ? `<p class="muted">${t.mots} mots · ${t.vocabulaire_distinct} mots différents · connecteurs : ${t.connecteurs.join(", ") || "aucun"}</p>` : ""}
      ${(t.notes || []).map((n) => `<p>${esc(n)}</p>`).join("")}
    </div>`).join("");
}

$("#btn-again").addEventListener("click", () => { $("#transcript-log").innerHTML = ""; show("#screen-home"); });

$("#collect").addEventListener("submit", async (e) => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  const r = await fetch("/api/collect", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  $("#collect-ok").textContent = r.ok ? "Merci — votre moment sera vérifié puis ajouté aux simulations." : "Envoi impossible.";
  if (r.ok) e.target.reset();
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
