import { useEffect, useRef } from "react";

export type AvatarState = "idle" | "speaking" | "listening" | "thinking";

const LABELS: Record<AvatarState, string> = {
  idle: "en attente",
  speaking: "parle",
  listening: "vous écoute",
  thinking: "réfléchit…",
};

// Mouth geometry, morphed every frame from the voice loudness (o = 0 closed … 1 wide open).
function mouthPaths(o: number) {
  const u = -o * 1.6; // upper lip lifts a little
  const l = o * 11; // lower lip and jaw drop
  const f = (n: number) => n.toFixed(2);
  const upper = `M182 262 C188 256.6 193.5 255.4 197.4 257.4 Q200 258.6 202.6 257.4 C206.5 255.4 212 256.6 218 262 C211 ${f(263.4 + u)} 205.5 ${f(264 + u)} 200 ${f(264 + u)} C194.5 ${f(264 + u)} 189 ${f(263.4 + u)} 182 262 Z`;
  const inner = `M184 262 C190 ${f(263.4 + u)} 195 ${f(264 + u)} 200 ${f(264 + u)} C205 ${f(264 + u)} 210 ${f(263.4 + u)} 216 262 C210 ${f(264 + l)} 205 ${f(265.5 + l)} 200 ${f(265.5 + l)} C195 ${f(265.5 + l)} 190 ${f(264 + l)} 184 262 Z`;
  const lower = `M184 262 C190 ${f(264 + l)} 195 ${f(265.5 + l)} 200 ${f(265.5 + l)} C205 ${f(265.5 + l)} 210 ${f(264 + l)} 216 262 C212 ${f(268.5 + l)} 206 ${f(271.5 + l)} 200 ${f(271.5 + l)} C194 ${f(271.5 + l)} 188 ${f(268.5 + l)} 184 262 Z`;
  return { upper, inner, lower, teethY: 264 + u - 0.5 };
}

/**
 * The examiner, Élise, as a live video-call tile. `level` holds the current voice loudness (0–1)
 * and drives her lips every animation frame without React renders; `micLevel` drives the
 * candidate's audio meter while she listens.
 */
export default function Avatar({
  state,
  level,
  micLevel,
  compact = false,
}: {
  state: AvatarState;
  level: React.RefObject<number>;
  micLevel?: React.RefObject<number>;
  compact?: boolean;
}) {
  const head = useRef<SVGGElement>(null);
  const eyes = useRef<SVGGElement>(null);
  const irises = useRef<SVGGElement>(null);
  const brows = useRef<SVGGElement>(null);
  const upper = useRef<SVGPathElement>(null);
  const inner = useRef<SVGPathElement>(null);
  const lower = useRef<SVGPathElement>(null);
  const clip = useRef<SVGPathElement>(null);
  const teeth = useRef<SVGRectElement>(null);
  const body = useRef<SVGGElement>(null);
  const bars = useRef<HTMLSpanElement[]>([]);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    let raf = 0;
    let open = 0;
    let gaze = 0;
    let blinkAt = performance.now() + 2500;
    const meter = [0, 0, 0, 0, 0];
    const start = performance.now();
    const frame = (now: number) => {
      const t = (now - start) / 1000;
      const s = stateRef.current;
      const voice = s === "speaking" ? Math.min(1, level.current ?? 0) : 0;
      open += (voice - open) * (voice > open ? 0.5 : 0.22);
      const m = mouthPaths(open);
      upper.current?.setAttribute("d", m.upper);
      inner.current?.setAttribute("d", m.inner);
      clip.current?.setAttribute("d", m.inner);
      lower.current?.setAttribute("d", m.lower);
      inner.current?.setAttribute("opacity", open > 0.04 ? "1" : "0");
      teeth.current?.setAttribute("y", m.teethY.toFixed(2));

      // Head: slow idle sway; nods while listening; tilt while thinking; small accents while speaking.
      let rot = Math.sin(t * 0.7) * 0.8;
      let dy = Math.sin(t * 1.3) * 0.8;
      if (s === "listening") {
        rot += Math.sin(t * 0.9) * 1.2;
        dy += Math.max(0, Math.sin(t * 2.4)) * 2.2;
      } else if (s === "thinking") {
        rot = -3.5 + Math.sin(t * 1.1) * 0.6;
      } else if (s === "speaking") {
        rot += open * 1.6 * Math.sin(t * 3);
        dy -= open * 1.2;
      }
      head.current?.setAttribute("transform", `translate(0 ${dy.toFixed(2)}) rotate(${rot.toFixed(2)} 200 300)`);
      body.current?.setAttribute("transform", `translate(0 ${(Math.sin(t * 1.3) * 0.6).toFixed(2)})`);
      brows.current?.setAttribute("transform", `translate(0 ${(-open * 2.2 - (s === "thinking" ? 1.5 : 0)).toFixed(2)})`);

      // Gaze: up-left while thinking, at the candidate otherwise.
      const target = s === "thinking" ? 1 : 0;
      gaze += (target - gaze) * 0.08;
      irises.current?.setAttribute("transform", `translate(${(-2.6 * gaze).toFixed(2)} ${(-2 * gaze).toFixed(2)})`);

      // Blink every 3–6 s (150 ms).
      let lid = 1;
      if (now > blinkAt) {
        const p = (now - blinkAt) / 150;
        lid = p < 1 ? Math.abs(1 - 2 * p) : 1;
        if (p >= 1) blinkAt = now + 3000 + Math.random() * 3000;
      }
      eyes.current?.setAttribute("transform", `translate(0 ${(213 * (1 - lid)).toFixed(2)}) scale(1 ${Math.max(0.06, lid).toFixed(3)})`);

      // Audio meter: her voice while she speaks, the candidate's microphone while she listens.
      const src = s === "speaking" ? open : s === "listening" ? Math.min(1, micLevel?.current ?? 0) : 0;
      for (let i = 0; i < meter.length; i++) {
        const wobble = 0.55 + 0.45 * Math.abs(Math.sin(t * (5 + i * 1.7) + i));
        meter[i] += (src * wobble - meter[i]) * 0.35;
        const el = bars.current[i];
        if (el) el.style.transform = `scaleY(${Math.max(0.15, meter[i]).toFixed(3)})`;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [level, micLevel]);

  const dot = state === "speaking" ? "bg-coral" : state === "listening" ? "bg-ok" : state === "thinking" ? "bg-amber-300" : "bg-white/50";

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[22px] bg-[#d9d1c5]">
      <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" role="img" aria-label={`Élise, examinatrice — ${LABELS[state]}`}>
        <defs>
          <linearGradient id="av-wall" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#efe9e1" />
            <stop offset="1" stopColor="#cfc5b7" />
          </linearGradient>
          <linearGradient id="av-skin" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#e3b090" />
            <stop offset="0.6" stopColor="#d59d7a" />
            <stop offset="1" stopColor="#bf8462" />
          </linearGradient>
          <linearGradient id="av-hair" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4a3226" />
            <stop offset="0.55" stopColor="#2c1d16" />
            <stop offset="1" stopColor="#1d130e" />
          </linearGradient>
          <linearGradient id="av-blazer" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#2b3a5c" />
            <stop offset="1" stopColor="#1c2742" />
          </linearGradient>
          <radialGradient id="av-light" cx="0.15" cy="0.25" r="0.7">
            <stop offset="0" stopColor="#fff8ec" stopOpacity="0.9" />
            <stop offset="1" stopColor="#fff8ec" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="av-vignette" cx="0.5" cy="0.45" r="0.75">
            <stop offset="0.6" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.35" />
          </radialGradient>
          <filter id="av-blur" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <filter id="av-soft">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
          <clipPath id="av-mouth">
            <path ref={clip} d={mouthPaths(0).inner} />
          </clipPath>
          <clipPath id="av-eye-l">
            <path d="M162 213 Q176 202.5 190 212.5 Q176 220.5 162 213 Z" />
          </clipPath>
          <clipPath id="av-eye-r">
            <path d="M210 212.5 Q224 202.5 238 213 Q224 220.5 210 212.5 Z" />
          </clipPath>
        </defs>

        {/* Room behind her, out of focus: window light, whiteboard, shelf, plant */}
        <rect width="400" height="400" fill="url(#av-wall)" />
        <g filter="url(#av-blur)">
          <rect x="-10" y="30" width="110" height="200" rx="6" fill="#fbf6ee" />
          <rect x="-10" y="128" width="110" height="5" fill="#d8cfc2" />
          <rect x="268" y="60" width="150" height="92" rx="4" fill="#f7f5f2" stroke="#b9b2a8" strokeWidth="3" />
          <path d="M285 90 h70 M285 108 h95 M285 126 h55" stroke="#8aa0c8" strokeWidth="4" strokeLinecap="round" />
          <rect x="290" y="208" width="130" height="8" fill="#9b8166" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <rect key={i} x={296 + i * 15} y={172 - (i % 3) * 6} width="11" height={36 + (i % 3) * 6} rx="2" fill={["#c46a4a", "#5d7a6b", "#d8b26a", "#40506e", "#a3563f", "#7d8f74", "#c9a27a"][i]} />
          ))}
          <path d="M40 300 C30 250 50 220 62 200 C70 230 78 260 70 300 Z" fill="#6f8f6a" />
          <path d="M70 300 C80 250 100 230 118 222 C108 255 96 280 86 300 Z" fill="#5c7c58" />
        </g>
        <rect width="400" height="400" fill="url(#av-light)" />

        <g ref={body}>
          {/* Shoulders: navy blazer, cream blouse */}
          <path d="M48 410 C58 352 108 330 160 322 L200 368 L240 322 C292 330 342 352 352 410 Z" fill="url(#av-blazer)" />
          <path d="M168 320 L200 376 L232 320 C222 314 211 312 200 312 C189 312 178 314 168 320 Z" fill="#f2ece2" />
          <path d="M160 322 L184 352 L174 360 L200 404 L148 330 Z" fill="#33446a" />
          <path d="M240 322 L216 352 L226 360 L200 404 L252 330 Z" fill="#26345a" />
          <circle cx="200" cy="384" r="3" fill="#c9a45c" />
          {/* Neck */}
          <path d="M178 278 L178 318 C186 330 214 330 222 318 L222 278 Z" fill="#c88d6a" />
          <path d="M178 292 C190 306 210 306 222 292 L222 300 C210 312 190 312 178 300 Z" fill="#a8704f" opacity="0.55" />
          <path d="M186 326 Q200 336 214 326" stroke="#c9a45c" strokeWidth="1.6" fill="none" />
        </g>

        <g ref={head}>
          {/* Hair, back layer: a soft shoulder-length bob */}
          <path
            d="M132 300 C116 252 114 172 138 136 C158 106 184 98 206 98 C248 98 280 126 285 180 C289 232 284 272 270 302 C258 312 244 302 246 286 L250 206 L150 206 L154 286 C156 302 144 312 132 300 Z"
            fill="url(#av-hair)"
          />
          {/* Face */}
          <path d="M200 134 C238 134 262 162 262 206 C262 250 241 288 213 301 C205 305 195 305 187 301 C159 288 138 250 138 206 C138 162 162 134 200 134 Z" fill="url(#av-skin)" />
          {/* Soft shading: jaw, cheek, temple */}
          <path d="M150 250 C160 280 180 298 200 302 C186 296 168 280 158 252 Z" fill="#a86d4e" opacity="0.25" filter="url(#av-soft)" />
          <path d="M252 190 C258 222 254 252 240 274 C248 250 250 222 246 196 Z" fill="#a86d4e" opacity="0.18" filter="url(#av-soft)" />
          <ellipse cx="170" cy="240" rx="13" ry="7" fill="#e0866d" opacity="0.22" filter="url(#av-soft)" />
          <ellipse cx="230" cy="240" rx="13" ry="7" fill="#e0866d" opacity="0.18" filter="url(#av-soft)" />
          {/* Earrings peeking under the hair */}
          <circle cx="142" cy="246" r="2.6" fill="#d6b16a" />
          <circle cx="258" cy="246" r="2.6" fill="#c49e58" />

          {/* Brows */}
          <g ref={brows}>
            <path d="M159 199 C166 191 178 189 190 193 C178 192.5 168 194 159 199 Z" fill="#2c1d16" stroke="#2c1d16" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M241 199 C234 191 222 189 210 193 C222 192.5 232 194 241 199 Z" fill="#2c1d16" stroke="#2c1d16" strokeWidth="2.2" strokeLinejoin="round" />
          </g>

          {/* Eyes (blink scales this group around y = 213) */}
          <g ref={eyes}>
            <path d="M162 213 Q176 202.5 190 212.5 Q176 220.5 162 213 Z" fill="#f4eee8" />
            <path d="M210 212.5 Q224 202.5 238 213 Q224 220.5 210 212.5 Z" fill="#f4eee8" />
            <g ref={irises}>
              <g clipPath="url(#av-eye-l)">
                <circle cx="176.5" cy="212" r="5.6" fill="#5a3b26" />
                <circle cx="176.5" cy="212" r="2.6" fill="#1c120c" />
                <circle cx="178.3" cy="210.2" r="1.3" fill="#fff" />
              </g>
              <g clipPath="url(#av-eye-r)">
                <circle cx="223.5" cy="212" r="5.6" fill="#5a3b26" />
                <circle cx="223.5" cy="212" r="2.6" fill="#1c120c" />
                <circle cx="225.3" cy="210.2" r="1.3" fill="#fff" />
              </g>
            </g>
            <path d="M161 213.5 Q176 201.5 191 212" stroke="#24170f" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            <path d="M209 212 Q224 201.5 239 213.5" stroke="#24170f" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            <path d="M165 216.5 Q176 221 187 215.5" stroke="#a86d4e" strokeWidth="1" fill="none" opacity="0.6" />
            <path d="M213 215.5 Q224 221 235 216.5" stroke="#a86d4e" strokeWidth="1" fill="none" opacity="0.6" />
          </g>

          {/* Thin gold glasses */}
          <g fill="none" stroke="#b48a4c" strokeWidth="1.9">
            <rect x="156" y="198" width="40" height="29" rx="12" fill="#ffffff" fillOpacity="0.06" />
            <rect x="204" y="198" width="40" height="29" rx="12" fill="#ffffff" fillOpacity="0.06" />
            <path d="M196 208 Q200 204.5 204 208" />
            <path d="M156 207 L142 203 M244 207 L258 203" />
          </g>

          {/* Nose */}
          <path d="M203 220 C205 232 209 240 205 245" stroke="#a86d4e" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.75" />
          <path d="M193 245 Q199 249 207 245" stroke="#9c6346" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.7" />

          {/* Mouth: inner shape and teeth appear as the lips part */}
          <path ref={inner} d={mouthPaths(0).inner} fill="#4a1d1a" opacity="0" />
          <g clipPath="url(#av-mouth)">
            <rect ref={teeth} x="190" y="263.5" width="20" height="4.2" rx="1.6" fill="#f6f1ea" />
          </g>
          <path ref={upper} d={mouthPaths(0).upper} fill="#b4564a" />
          <path ref={lower} d={mouthPaths(0).lower} fill="#c4665a" />
          <path d="M193 268.5 Q200 270.5 207 268.5" stroke="#e59a8a" strokeWidth="1.2" fill="none" opacity="0.5" />
          <path d="M180 260.5 Q182 263 184.5 263" stroke="#9c5a48" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.6" />
          <path d="M220 260.5 Q218 263 215.5 263" stroke="#9c5a48" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.6" />

          {/* Hair, front layer: side-swept fringe with a highlight */}
          <path d="M146 178 C152 146 174 130 200 130 C228 130 250 146 256 176 C242 160 222 152 200 152 C178 152 158 160 146 178 Z" fill="#2c1d16" />
          <path d="M178 119 C214 112 258 128 268 176 C270 192 266 204 261 210 C256 186 244 167 224 158 C206 151 190 150 176 152 C184 142 185 130 178 119 Z" fill="url(#av-hair)" />
          <path d="M178 119 C158 122 140 146 138 196 C138 205 145 207 149 201 C151 176 159 157 170 147 C177 140 180 130 178 119 Z" fill="url(#av-hair)" />
          <path d="M178 120 C182 131 181 142 176 151" stroke="#5e4232" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.8" />
          <path d="M186 128 C214 124 246 138 258 170" stroke="#6e4c38" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.55" />
          <path d="M192 140 C216 138 238 148 250 166" stroke="#5a3d2d" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.5" />
          <path d="M139 200 C135 230 138 262 146 288" stroke="#2c1d16" strokeWidth="9" fill="none" strokeLinecap="round" />
          <path d="M262 182 C268 220 266 258 256 290" stroke="#24170f" strokeWidth="9" fill="none" strokeLinecap="round" />
        </g>
        <rect width="400" height="400" fill="url(#av-vignette)" />
      </svg>

      {/* Video-call overlay */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-3 sm:p-4">
        <span className="flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white backdrop-blur">
          <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" /> En direct
        </span>
        {!compact && (
          <span className="rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-semibold text-white/90 backdrop-blur">Salle d&apos;examen · TCF Canada</span>
        )}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/60 to-transparent p-3 pt-10 sm:p-4 sm:pt-12">
        <div className="min-w-0">
          <p className="truncate font-head text-base font-semibold text-white sm:text-lg">Élise Martin</p>
          <p className="flex items-center gap-1.5 text-xs text-white/85 sm:text-sm">
            <span className={`h-2 w-2 rounded-full ${dot}`} />
            Examinatrice · {LABELS[state]}
          </p>
        </div>
        <div className="flex h-7 items-center gap-[3px] rounded-full bg-black/45 px-2.5 backdrop-blur" aria-hidden>
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              ref={(el) => {
                if (el) bars.current[i] = el;
              }}
              className={`block h-4 w-[3px] origin-center rounded-full ${state === "listening" ? "bg-ok" : "bg-white"}`}
              style={{ transform: "scaleY(0.15)" }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
