import { useEffect, useRef } from "react";

export type AvatarState = "idle" | "speaking" | "listening" | "thinking";

/**
 * Original TCFreussi examiner avatar. `level` is a ref holding the current voice
 * loudness (0–1) which drives the mouth every animation frame, without React renders.
 */
export default function Avatar({
  state,
  level,
  micLevel,
}: {
  state: AvatarState;
  level: React.RefObject<number>;
  micLevel?: React.RefObject<number>;
}) {
  const mouth = useRef<SVGEllipseElement>(null);
  const lip = useRef<SVGPathElement>(null);
  const teeth = useRef<SVGRectElement>(null);
  const head = useRef<SVGGElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    let raf = 0;
    let open = 0;
    let ringLevel = 0;
    const start = performance.now();
    const frame = (now: number) => {
      const t = (now - start) / 1000;
      const target = stateRef.current === "speaking" ? Math.min(1, level.current ?? 0) : 0;
      // Fast attack, slower release reads as natural speech.
      open += (target - open) * (target > open ? 0.55 : 0.25);
      const ry = 1.6 + open * 10;
      mouth.current?.setAttribute("ry", ry.toFixed(2));
      mouth.current?.setAttribute("rx", (13 - open * 2.5).toFixed(2));
      teeth.current?.setAttribute("opacity", open > 0.25 ? "0.9" : "0");
      teeth.current?.setAttribute("y", (189 - ry + 1).toFixed(2));
      // Smile line visible when the mouth is closed.
      lip.current?.setAttribute("opacity", open < 0.12 ? "1" : "0");

      const s = stateRef.current;
      let rot = Math.sin(t * 0.8) * 1.2;
      let dy = Math.sin(t * 1.6) * 1.2;
      if (s === "listening") {
        rot += Math.sin(t * 2.2) * 1.5;
        dy += Math.max(0, Math.sin(t * 2.2)) * 2.5; // gentle nods
      } else if (s === "thinking") {
        rot = 5 + Math.sin(t * 1.2);
      } else if (s === "speaking") {
        rot += (level.current ?? 0) * 2;
      }
      head.current?.setAttribute("transform", `translate(0 ${dy.toFixed(2)}) rotate(${rot.toFixed(2)} 160 200)`);

      const mic = s === "listening" ? Math.min(1, micLevel?.current ?? 0) : 0;
      ringLevel += (mic - ringLevel) * 0.3;
      ring.current?.setAttribute("r", (148 + ringLevel * 14).toFixed(2));
      ring.current?.setAttribute("opacity", s === "listening" ? (0.35 + ringLevel * 0.65).toFixed(2) : "0");
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [level, micLevel]);

  return (
    <svg viewBox="0 0 320 320" className="h-full w-full" role="img" aria-label={`Examinatrice — ${LABELS[state]}`}>
      <defs>
        <radialGradient id="bg" cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#4a1a0d" />
          <stop offset="100%" stopColor="#1b1d22" />
        </radialGradient>
        <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e8b896" />
          <stop offset="100%" stopColor="#d49b78" />
        </linearGradient>
        <clipPath id="frame">
          <circle cx="160" cy="160" r="140" />
        </clipPath>
      </defs>

      <circle ref={ring} cx="160" cy="160" r="148" fill="none" stroke="#ff5b2e" strokeWidth="4" opacity="0" />
      <circle cx="160" cy="160" r="140" fill="url(#bg)" />

      <g clipPath="url(#frame)">
        {/* Shoulders: cream blouse, coral blazer */}
        <path d="M40 330 C50 262 100 238 160 238 C220 238 270 262 280 330 Z" fill="#ff5b2e" />
        <path d="M128 240 L160 286 L192 240 C182 236 172 234 160 234 C148 234 138 236 128 240 Z" fill="#f4f1ec" />
        <path d="M146 232 h28 v14 c0 8 -28 8 -28 0 Z" fill="#cf9473" />

        <g ref={head}>
          {/* Hair back */}
          <path d="M92 150 C88 92 120 64 162 64 C206 64 236 96 230 152 C228 186 226 212 214 226 L104 226 C94 212 92 186 92 150 Z" fill="#2a1b16" />
          {/* Face */}
          <ellipse cx="160" cy="160" rx="56" ry="66" fill="url(#skin)" />
          {/* Ears */}
          <ellipse cx="104" cy="164" rx="8" ry="13" fill="#d9a281" />
          <ellipse cx="216" cy="164" rx="8" ry="13" fill="#d9a281" />
          <circle cx="104" cy="178" r="3" fill="#ff5b2e" />
          <circle cx="216" cy="178" r="3" fill="#ff5b2e" />
          {/* Fringe */}
          <path d="M100 140 C104 98 132 82 164 84 C196 86 220 104 222 142 C204 124 184 112 160 110 C140 112 118 122 100 140 Z" fill="#2a1b16" />
          {/* Brows */}
          <path d="M126 136 q12 -7 24 -1" stroke="#2a1b16" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M170 135 q12 -6 24 1" stroke="#2a1b16" strokeWidth="4" fill="none" strokeLinecap="round" />
          {/* Eyes with blink */}
          <g className="avatar-eyes">
            <ellipse cx="138" cy="154" rx="7" ry="8" fill="#fff" />
            <ellipse cx="182" cy="154" rx="7" ry="8" fill="#fff" />
            <circle cx="139" cy="155" r="4.5" fill="#3b2a22" />
            <circle cx="183" cy="155" r="4.5" fill="#3b2a22" />
            <circle cx="140.5" cy="153.5" r="1.4" fill="#fff" />
            <circle cx="184.5" cy="153.5" r="1.4" fill="#fff" />
          </g>
          {/* Nose */}
          <path d="M155 176 q5 4 10 0" stroke="#b77d5e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          {/* Cheeks */}
          <ellipse cx="128" cy="180" rx="10" ry="6" fill="#ff5b2e" opacity="0.15" />
          <ellipse cx="192" cy="180" rx="10" ry="6" fill="#ff5b2e" opacity="0.15" />
          {/* Mouth */}
          <ellipse ref={mouth} cx="160" cy="196" rx="13" ry="1.6" fill="#5a1d14" stroke="#b5483a" strokeWidth="2.5" />
          <rect ref={teeth} x="151" y="188" width="18" height="4" rx="1.5" fill="#fff" opacity="0" />
          <path ref={lip} d="M146 194 q14 9 28 0" stroke="#b5483a" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

const LABELS: Record<AvatarState, string> = {
  idle: "en attente",
  speaking: "parle",
  listening: "vous écoute",
  thinking: "réfléchit",
};
