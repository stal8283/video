import { useEffect, useState } from "react";

/**
 * Illustrated exam room seen from the back: rows of computer stations, the candidate's seat
 * highlighted, a supervisor's desk, a whiteboard with the current test and a live wall clock.
 */
export default function ExamRoom({ seat, board, centre }: { seat: number; board: string[]; centre: string }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const h = now ? (now.getHours() % 12) + now.getMinutes() / 60 : 10;
  const m = now ? now.getMinutes() + now.getSeconds() / 60 : 10;
  const s = now ? now.getSeconds() : 0;
  const hand = (deg: number, len: number) => ({ x2: 330 + Math.sin((deg * Math.PI) / 180) * len, y2: 62 - Math.cos((deg * Math.PI) / 180) * len });

  // 3 rows × 4 stations; the candidate sits in the middle row.
  const rows = [
    { y: 236, scale: 0.78, xs: [196, 286, 376, 466] },
    { y: 304, scale: 0.9, xs: [172, 272, 372, 472] },
    { y: 378, scale: 1.04, xs: [146, 258, 370, 482] },
  ];
  // Number the stations, then draw the candidate's last so its label sits on top.
  let k = 0;
  const stations = rows.flatMap((row, ri) => row.xs.map((x) => ({ ri, x, y: row.y, sc: row.scale, n: ++k })));
  stations.sort((a, b) => Number(a.n === seat) - Number(b.n === seat));

  return (
    <svg viewBox="0 0 640 420" className="h-full w-full" role="img" aria-label={`Salle d'examen, ${centre}. Votre poste : ${seat}.`}>
      <defs>
        <linearGradient id="er-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#efe9df" />
          <stop offset="1" stopColor="#e2d9cc" />
        </linearGradient>
        <linearGradient id="er-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9b79e" />
          <stop offset="1" stopColor="#a8916f" />
        </linearGradient>
        <linearGradient id="er-window" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#cfe3f2" />
          <stop offset="1" stopColor="#f6efe0" />
        </linearGradient>
        <radialGradient id="er-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ff5b2e" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ff5b2e" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Walls, floor, windows */}
      <rect width="640" height="420" fill="url(#er-wall)" />
      <path d="M0 200 L640 200 L640 420 L0 420 Z" fill="url(#er-floor)" />
      <path d="M0 200 L640 200" stroke="#9c8665" strokeWidth="2" />
      {[0, 1].map((i) => (
        <g key={i}>
          <rect x={20 + i * 62} y="40" width="52" height="120" rx="3" fill="url(#er-window)" stroke="#bfb3a2" strokeWidth="3" />
          <path d={`M${46 + i * 62} 40 V160 M${20 + i * 62} 100 H${72 + i * 62}`} stroke="#bfb3a2" strokeWidth="2" />
        </g>
      ))}
      <path d="M20 200 L150 420 L0 420 L0 200 Z" fill="#fff6e4" opacity="0.25" />

      {/* Whiteboard */}
      <rect x="170" y="36" width="250" height="118" rx="6" fill="#fbfaf7" stroke="#b9b0a3" strokeWidth="3" />
      <rect x="170" y="150" width="250" height="6" fill="#b9b0a3" />
      {board.map((line, i) => (
        <text key={i} x="185" y={64 + i * 24} fontFamily="Manrope, sans-serif" fontSize={i === 0 ? 15 : 13} fontWeight={i === 0 ? 700 : 600} fill={i === 0 ? "#2547d0" : "#3b3f4a"}>
          {line}
        </text>
      ))}

      {/* Wall clock (live) */}
      <g transform="translate(150 0)">
        <circle cx="330" cy="62" r="26" fill="#fff" stroke="#2c2f36" strokeWidth="3" />
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1="330" y1="40" x2="330" y2="44" stroke="#2c2f36" strokeWidth="2" transform={`rotate(${i * 30} 330 62)`} />
        ))}
        <line x1="330" y1="62" {...hand(h * 30, 13)} stroke="#2c2f36" strokeWidth="3.4" strokeLinecap="round" />
        <line x1="330" y1="62" {...hand(m * 6, 19)} stroke="#2c2f36" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="330" y1="62" {...hand(s * 6, 20)} stroke="#ff5b2e" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="330" cy="62" r="2.4" fill="#ff5b2e" />
      </g>
      <text x="295" y="182" textAnchor="middle" fontFamily="Manrope, sans-serif" fontSize="11" fontWeight="700" fill="#6f747c">
        {centre.toUpperCase()}
      </text>

      {/* Supervisor's desk and supervisor */}
      <rect x="520" y="150" width="96" height="40" rx="4" fill="#8a6e4d" />
      <rect x="520" y="146" width="96" height="8" rx="3" fill="#a3876a" />
      <circle cx="566" cy="122" r="12" fill="#c88d6a" />
      <path d="M554 116 C556 104 576 104 578 116 C574 110 560 110 554 116 Z" fill="#2c1d16" />
      <path d="M546 150 C548 134 584 134 586 150 Z" fill="#3f5b46" />
      <rect x="586" y="138" width="20" height="12" rx="2" fill="#2c2f36" />
      <text x="568" y="206" textAnchor="middle" fontFamily="Manrope, sans-serif" fontSize="10" fontWeight="700" fill="#4d443a">
        Surveillant
      </text>

      {/* Stations */}
      {stations.map(({ ri, x, y, sc, n }) => {
        const mine = n === seat;
        return (
          <g key={`${ri}-${x}`} transform={`translate(${x} ${y}) scale(${sc})`}>
            {mine && <ellipse cx="0" cy="8" rx="66" ry="36" fill="url(#er-glow)" />}
            {/* desk */}
            <path d="M-46 0 L46 0 L52 10 L-52 10 Z" fill={mine ? "#b7836a" : "#9d7f5f"} />
            <rect x="-50" y="10" width="4" height="28" fill="#6f5a42" />
            <rect x="46" y="10" width="4" height="28" fill="#6f5a42" />
            {/* monitor (back) */}
            <rect x="-22" y="-27" width="44" height="24" rx="3" fill="#2c2f36" />
            <rect x="-4" y="-4" width="8" height="5" fill="#2c2f36" />
            {/* headset on the desk */}
            <path d="M24 -2 a8 8 0 0 1 16 0" stroke="#1d1f24" strokeWidth="2.4" fill="none" />
            {/* chair back */}
            <rect x="-18" y="12" width="36" height="28" rx="7" fill={mine ? "#ff5b2e" : "#3a4253"} />
            <text x="0" y="31" textAnchor="middle" fontFamily="Manrope, sans-serif" fontSize="12" fontWeight="800" fill="#fff">
              {n}
            </text>
            {mine && (
              <g>
                <rect x="-40" y="-52" width="80" height="20" rx="10" fill="#ff5b2e" stroke="#fff" strokeWidth="1.5" />
                <text x="0" y="-38" textAnchor="middle" fontFamily="Manrope, sans-serif" fontSize="10.5" fontWeight="800" fill="#fff">
                  VOTRE POSTE
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
