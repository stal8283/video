import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import crypto from "node:crypto";
import { scriptedTurn, heuristicEvaluation } from "./src/scripted-brain.js";
import { liveAvailable, liveTurn, liveEvaluation } from "./src/live-brain.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const MOMENTS_PATH = path.join(here, "data", "exam-moments.json");
const COLLECTED_PATH = path.join(here, "data", "collected-moments.jsonl");
const TTS_CACHE = path.join(here, "data", "tts-cache");
fs.mkdirSync(TTS_CACHE, { recursive: true });
const loadMoments = () => JSON.parse(fs.readFileSync(MOMENTS_PATH, "utf8"));
let moments = loadMoments();
fs.watchFile(MOMENTS_PATH, { interval: 2000 }, () => {
  try { moments = loadMoments(); console.log("exam-moments.json rechargé"); } catch (e) { console.error("exam-moments.json invalide :", e.message); }
});

const ttsAvailable = () => Boolean(process.env.ELEVENLABS_API_KEY || process.env.ELEVENLABS_VIA_PROXY);

const app = express();
app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(here, "public")));

app.get("/api/status", (_req, res) => {
  res.json({ live: liveAvailable() && process.env.EXAMINER_MODE !== "scripted", tts: ttsAvailable() });
});

app.get("/api/moments", (_req, res) => res.json(moments));

app.post("/api/examiner", async (req, res) => {
  const body = req.body || {};
  if (liveAvailable() && process.env.EXAMINER_MODE !== "scripted") {
    try {
      const out = await liveTurn(moments, body);
      if (out.say) return res.json(out);
    } catch (e) {
      console.error("live examiner failed, falling back to scripted:", e.message);
    }
  }
  res.json(scriptedTurn(moments, body));
});

app.post("/api/evaluate", async (req, res) => {
  const session = req.body;
  if (liveAvailable()) {
    try { return res.json(await liveEvaluation(moments, session)); }
    catch (e) { console.error("live evaluation failed:", e.message); }
  }
  res.json(heuristicEvaluation(moments, session));
});

// Optional natural voice (ElevenLabs). The browser falls back to speechSynthesis.
app.post("/api/tts", async (req, res) => {
  if (!ttsAvailable()) return res.status(404).end();
  const voice = process.env.ELEVENLABS_VOICE_ID || "onwK4e9ZLuTAKqWW03F9";
  const text = String(req.body?.text || "").slice(0, 600);
  // Fixed lines (instructions, transitions) repeat every session: cache them on disk to save credits.
  const key = crypto.createHash("sha1").update(voice + "|" + text).digest("hex");
  const cached = path.join(TTS_CACHE, key + ".mp3");
  if (fs.existsSync(cached)) return res.type("audio/mpeg").sendFile(cached);
  try {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_64`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "audio/mpeg",
        "xi-api-key": process.env.ELEVENLABS_API_KEY || "proxy-injected",
      },
      body: JSON.stringify({
        text,
        model_id: process.env.ELEVENLABS_MODEL || "eleven_multilingual_v2",
        language_code: "fr",
        voice_settings: { stability: 0.55, similarity_boost: 0.75 },
      }),
    });
    if (!r.ok) {
      const detail = await r.text();
      console.error("TTS", r.status, detail.slice(0, 200));
      return res.status(502).send(detail);
    }
    const audio = Buffer.from(await r.arrayBuffer());
    fs.writeFile(cached, audio, () => {});
    res.type("audio/mpeg").send(audio);
  } catch (e) {
    res.status(502).send(e.message);
  }
});

// "Moments" reported by candidates after their real exam — the collection loop.
app.post("/api/collect", (req, res) => {
  const b = req.body || {};
  const entry = {
    at: new Date().toISOString(),
    centre: String(b.centre || "").slice(0, 40),
    date_examen: String(b.date_examen || "").slice(0, 20),
    tache: Number(b.tache) || null,
    type: String(b.type || "").slice(0, 40),
    moment: String(b.moment || "").slice(0, 2000),
    statut: "a_verifier",
  };
  if (!entry.moment.trim()) return res.status(400).json({ error: "moment vide" });
  fs.appendFileSync(COLLECTED_PATH, JSON.stringify(entry) + "\n");
  res.json({ ok: true });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log(`Simulateur TCF Canada — http://localhost:${port}`);
  console.log(`Examinateur : ${liveAvailable() && process.env.EXAMINER_MODE !== "scripted" ? "IA en direct (" + (process.env.EXAMINER_MODEL || "claude-opus-5-5") + ")" : "scripté (hors ligne)"} · Voix : ${ttsAvailable() ? "ElevenLabs" : "navigateur"}`);
});
