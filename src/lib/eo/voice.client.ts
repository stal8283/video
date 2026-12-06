// Client voice engine: examiner speech (TTS) + candidate capture (STT).
// "cloud" = ElevenLabs through our API routes; "browser" = Web Speech API (free, Chrome/Edge/Safari).

type Rec = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
};

function recognitionCtor(): (new () => Rec) | null {
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function browserSttAvailable(): boolean {
  return typeof window !== "undefined" && recognitionCtor() !== null;
}

let ctx: AudioContext | null = null;
function audioContext(): AudioContext {
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Call from a user gesture so later playback is allowed. */
export function unlockAudio() {
  audioContext();
  window.speechSynthesis?.getVoices();
}

function rms(analyser: AnalyserNode, buf: Uint8Array<ArrayBuffer>): number {
  analyser.getByteTimeDomainData(buf);
  let sum = 0;
  for (let i = 0; i < buf.length; i++) {
    const v = (buf[i] - 128) / 128;
    sum += v * v;
  }
  return Math.sqrt(sum / buf.length);
}

// ── Speaking ──

export class Speaker {
  private stopFn: (() => void) | null = null;
  constructor(
    private level: React.RefObject<number>,
    public mode: "cloud" | "browser",
  ) {}

  cancel() {
    this.stopFn?.();
    this.stopFn = null;
    window.speechSynthesis?.cancel();
    this.level.current = 0;
  }

  async speak(text: string): Promise<void> {
    this.cancel();
    if (this.mode === "cloud") {
      try {
        await this.speakCloud(text);
        return;
      } catch {
        this.mode = "browser"; // credits exhausted, network, etc.
      }
    }
    await this.speakBrowser(text);
  }

  private async speakCloud(text: string) {
    const res = await fetch("/api/eo/tts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) throw new Error(`tts ${res.status}`);
    const url = URL.createObjectURL(await res.blob());
    const ac = audioContext();
    const audio = new Audio(url);
    const src = ac.createMediaElementSource(audio);
    const analyser = ac.createAnalyser();
    analyser.fftSize = 1024;
    src.connect(analyser);
    analyser.connect(ac.destination);
    const buf = new Uint8Array(analyser.fftSize);

    await new Promise<void>((resolve, reject) => {
      let raf = 0;
      const done = () => {
        cancelAnimationFrame(raf);
        this.level.current = 0;
        src.disconnect();
        URL.revokeObjectURL(url);
        resolve();
      };
      const tick = () => {
        this.level.current = Math.min(1, rms(analyser, buf) * 4.5);
        raf = requestAnimationFrame(tick);
      };
      audio.onended = done;
      audio.onerror = () => {
        done();
        reject(new Error("playback"));
      };
      this.stopFn = () => {
        audio.pause();
        done();
      };
      audio.play().then(() => (raf = requestAnimationFrame(tick)), reject);
    });
  }

  private speakBrowser(text: string): Promise<void> {
    const synth = window.speechSynthesis;
    if (!synth) return Promise.resolve();
    return new Promise((resolve) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "fr-CA";
      const voices = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith("fr"));
      u.voice =
        voices.find((v) => /CA/i.test(v.lang) && /female|amélie|chantal|google/i.test(v.name)) ??
        voices.find((v) => /CA/i.test(v.lang)) ??
        voices[0] ??
        null;
      u.rate = 1;
      // The browser engine exposes no audio, so synthesize mouth movement:
      // syllable-rate oscillation plus a pulse on each word boundary.
      let raf = 0;
      let pulse = 0;
      let speaking = false;
      const start = performance.now();
      const tick = (now: number) => {
        const t = (now - start) / 1000;
        pulse *= 0.86;
        const osc = 0.5 + 0.5 * Math.sin(t * 15) * Math.sin(t * 4.3 + 1);
        this.level.current = speaking ? Math.min(1, 0.15 + osc * 0.5 + pulse) : 0;
        raf = requestAnimationFrame(tick);
      };
      // Some engines (no installed voice, background tab) never fire onend: cap by text length.
      const safety = setTimeout(() => finish(), 2500 + text.split(/\s+/).length * 450);
      const finish = () => {
        clearTimeout(safety);
        cancelAnimationFrame(raf);
        this.level.current = 0;
        resolve();
      };
      u.onstart = () => (speaking = true);
      u.onboundary = () => (pulse = 0.45);
      u.onend = finish;
      u.onerror = finish;
      this.stopFn = finish;
      raf = requestAnimationFrame(tick);
      synth.speak(u);
      // Chrome sometimes never fires onstart for cached voices.
      setTimeout(() => (speaking = true), 250);
    });
  }
}

// ── Listening ──

export type ListenMode = "cloud" | "browser" | "typed";

export class Listener {
  private stream: MediaStream | null = null;
  private recorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private rec: Rec | null = null;
  private finalText = "";
  private meterRaf = 0;

  constructor(
    public mode: ListenMode,
    private micLevel: React.RefObject<number>,
    private onInterim: (text: string) => void,
  ) {}

  async start() {
    this.finalText = "";
    this.chunks = [];
    if (this.mode === "typed") return;
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    this.startMeter(this.stream);

    if (this.mode === "cloud") {
      this.recorder = new MediaRecorder(this.stream);
      this.recorder.ondataavailable = (e) => e.data.size && this.chunks.push(e.data);
      this.recorder.start(250);
    } else {
      const Ctor = recognitionCtor();
      if (!Ctor) throw new Error("no_speech_recognition");
      const rec = new Ctor();
      rec.lang = "fr-CA";
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = (e) => {
        let interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) this.finalText += `${r[0].transcript.trim()} `;
          else interim += r[0].transcript;
        }
        this.onInterim(`${this.finalText}${interim}`.trim());
      };
      // Chrome ends continuous recognition after silences; restart while still listening.
      rec.onend = () => {
        if (this.rec === rec) {
          try {
            rec.start();
          } catch {
            /* already started */
          }
        }
      };
      rec.onerror = (e) => {
        if (e.error === "not-allowed") this.rec = null;
      };
      this.rec = rec;
      rec.start();
    }
  }

  /** Stops capture and returns the transcript. */
  async stop(): Promise<string> {
    this.stopMeter();
    if (this.mode === "cloud" && this.recorder) {
      const recorder = this.recorder;
      this.recorder = null;
      const blob = await new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(this.chunks, { type: recorder.mimeType }));
        recorder.stop();
      });
      this.releaseMic();
      if (blob.size === 0) return "";
      const res = await fetch("/api/eo/stt", { method: "POST", body: blob });
      if (!res.ok) throw new Error(`stt ${res.status}`);
      return ((await res.json()) as { text: string }).text;
    }
    if (this.rec) {
      const rec = this.rec;
      this.rec = null;
      // Let the engine flush its last final result.
      await new Promise<void>((resolve) => {
        rec.onend = () => resolve();
        rec.stop();
        setTimeout(resolve, 1200);
      });
    }
    this.releaseMic();
    return this.finalText.trim();
  }

  abort() {
    this.stopMeter();
    this.recorder?.stop();
    this.recorder = null;
    if (this.rec) {
      const rec = this.rec;
      this.rec = null;
      rec.onend = null;
      rec.stop();
    }
    this.releaseMic();
  }

  private releaseMic() {
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
  }

  private startMeter(stream: MediaStream) {
    const ac = audioContext();
    const src = ac.createMediaStreamSource(stream);
    const analyser = ac.createAnalyser();
    analyser.fftSize = 1024;
    src.connect(analyser);
    const buf = new Uint8Array(analyser.fftSize);
    const tick = () => {
      this.micLevel.current = Math.min(1, rms(analyser, buf) * 6);
      this.meterRaf = requestAnimationFrame(tick);
    };
    tick();
  }

  private stopMeter() {
    cancelAnimationFrame(this.meterRaf);
    this.micLevel.current = 0;
  }
}
