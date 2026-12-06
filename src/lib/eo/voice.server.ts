// Server-only: ElevenLabs text-to-speech and speech-to-text. Optional — the client falls back
// to the browser's own speech engines when ELEVENLABS_API_KEY is not set.

const API = process.env.ELEVENLABS_BASE_URL || "https://api.elevenlabs.io/v1";
// A premade multilingual voice; override with ELEVENLABS_VOICE_ID.
const DEFAULT_VOICE = "EXAVITQu4vr4xnSDxMaL";

export function hasElevenLabs(): boolean {
  return Boolean(process.env.ELEVENLABS_API_KEY);
}

function headers(): Record<string, string> {
  return { "xi-api-key": process.env.ELEVENLABS_API_KEY ?? "" };
}

export async function synthesize(text: string): Promise<Response> {
  const voice = process.env.ELEVENLABS_VOICE_ID || DEFAULT_VOICE;
  return fetch(`${API}/text-to-speech/${voice}?output_format=mp3_44100_64`, {
    method: "POST",
    headers: { ...headers(), "content-type": "application/json", accept: "audio/mpeg" },
    body: JSON.stringify({
      text,
      model_id: "eleven_multilingual_v2",
      language_code: "fr",
      voice_settings: { stability: 0.5, similarity_boost: 0.75 },
    }),
  });
}

export async function transcribe(audio: Blob): Promise<string> {
  const form = new FormData();
  form.append("model_id", "scribe_v1");
  form.append("language_code", "fra");
  form.append("file", audio, "answer.webm");
  const res = await fetch(`${API}/speech-to-text`, { method: "POST", headers: headers(), body: form });
  if (!res.ok) throw new Error(`stt_${res.status}`);
  const data = (await res.json()) as { text?: string };
  return (data.text ?? "").trim();
}
