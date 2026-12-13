// Dream Jobs City: patients and customers, drawn as simple original SVG critters from data
// (body shape + two colours). Their face changes with the mood: poorly, okay or happy.

import type { CritterLook } from "@/lib/botopia/jobs/types";

export type Mood = "sick" | "ok" | "happy";

function Face({ eyes = 2, mood, y = 58 }: { eyes?: 1 | 2 | 3; mood: Mood; y?: number }) {
  const xs = eyes === 1 ? [60] : eyes === 2 ? [48, 72] : [42, 60, 78];
  return (
    <g>
      {xs.map((x) =>
        mood === "sick" ? (
          <path key={x} d={`M${x - 6} ${y} q6 4 12 0`} stroke="#1d2a36" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        ) : (
          <g key={x}>
            <circle cx={x} cy={y} r="7" fill="#ffffff" />
            <circle cx={x + 1} cy={y + 1} r="4" fill="#1d2a36" />
            <circle cx={x + 2.5} cy={y - 1} r="1.4" fill="#ffffff" />
          </g>
        ),
      )}
      {mood === "happy" && <path d={`M48 ${y + 14} q12 14 24 0`} stroke="#1d2a36" strokeWidth="3.5" fill="#ff7a8a" strokeLinecap="round" />}
      {mood === "ok" && <path d={`M52 ${y + 15} q8 6 16 0`} stroke="#1d2a36" strokeWidth="3.5" fill="none" strokeLinecap="round" />}
      {mood === "sick" && <path d={`M50 ${y + 18} q5 -5 10 0 t10 0`} stroke="#1d2a36" strokeWidth="3.5" fill="none" strokeLinecap="round" />}
      {mood !== "sick" && (
        <>
          <ellipse cx={xs[0] - 8} cy={y + 12} rx="5" ry="3" fill="#ff8fb1" opacity=".6" />
          <ellipse cx={xs[xs.length - 1] + 8} cy={y + 12} rx="5" ry="3" fill="#ff8fb1" opacity=".6" />
        </>
      )}
      {mood === "sick" && <path d="M88 40 q4 7 0 10 q-4 -3 0 -10z" fill="#7fd0ff" />}
    </g>
  );
}

export default function Critter({ look, mood = "ok", size = 120, bounce = false }: { look: CritterLook; mood?: Mood; size?: number; bounce?: boolean }) {
  const { body, color, accent, eyes } = look;
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden className={bounce ? "robot-hop" : undefined}>
      <ellipse cx="60" cy="112" rx="34" ry="5" fill="#000" opacity=".12" />
      {body === "blob" && (
        <>
          <path d="M20 104 C14 60 34 22 60 22 C86 22 106 60 100 104 Z" fill={color} />
          <ellipse cx="44" cy="40" rx="9" ry="6" fill="#fff" opacity=".35" />
          <path d="M30 104 q6 -8 12 0 M78 104 q6 -8 12 0" stroke={accent} strokeWidth="5" fill="none" strokeLinecap="round" />
          <Face eyes={eyes} mood={mood} y={62} />
        </>
      )}
      {body === "bot" && (
        <>
          <line x1="60" y1="10" x2="60" y2="24" stroke="#5d6b7a" strokeWidth="4" />
          <circle cx="60" cy="9" r="5" fill={accent} />
          <rect x="24" y="24" width="72" height="60" rx="16" fill={color} />
          <rect x="34" y="40" width="52" height="34" rx="10" fill="#e8f4ff" />
          <rect x="38" y="86" width="44" height="18" rx="6" fill={color} />
          <rect x="14" y="48" width="10" height="22" rx="5" fill={accent} />
          <rect x="96" y="48" width="10" height="22" rx="5" fill={accent} />
          <Face eyes={eyes} mood={mood} y={54} />
        </>
      )}
      {body === "fluff" && (
        <>
          {Array.from({ length: 14 }, (_, i) => {
            const a = (i / 14) * Math.PI * 2;
            return <circle key={i} cx={60 + Math.cos(a) * 38} cy={64 + Math.sin(a) * 36} r="12" fill={color} />;
          })}
          <circle cx="60" cy="64" r="38" fill={color} />
          <path d="M40 30 l-6 -14 l14 8z M80 30 l6 -14 l-14 8z" fill={accent} />
          <Face eyes={eyes} mood={mood} y={60} />
        </>
      )}
      {body === "kid" && (
        <>
          <rect x="34" y="72" width="52" height="36" rx="14" fill={accent} />
          <circle cx="60" cy="52" r="30" fill={color} />
          <path d="M30 48 C30 22 90 22 90 48 C80 34 40 34 30 48 Z" fill="#3b2a1e" />
          <Face eyes={eyes} mood={mood} y={56} />
        </>
      )}
      {body === "dragon" && (
        <>
          <path d="M18 60 l-12 -18 l22 6z M102 60 l12 -18 l-22 6z" fill={accent} />
          <ellipse cx="60" cy="72" rx="40" ry="34" fill={color} />
          <path d="M42 34 l4 -16 l8 14z M78 34 l-4 -16 l-8 14z" fill={accent} />
          <ellipse cx="60" cy="86" rx="22" ry="14" fill="#fff" opacity=".3" />
          <Face eyes={eyes} mood={mood} y={64} />
        </>
      )}
      {body === "potion" && (
        <>
          <rect x="48" y="12" width="24" height="18" rx="4" fill="#c9a37a" />
          <path d="M50 30 h20 v14 C92 52 100 70 96 88 C92 106 28 106 24 88 C20 70 28 52 50 44 Z" fill="#e8f4ff" />
          <path d="M26 76 C40 70 80 82 94 74 C96 94 86 102 60 102 C34 102 24 94 26 76 Z" fill={color} />
          <circle cx="44" cy="88" r="4" fill="#fff" opacity=".6" />
          <circle cx="76" cy="84" r="3" fill={accent} />
          <Face eyes={eyes} mood={mood} y={64} />
        </>
      )}
      {body === "bug" && (
        <>
          <path d="M46 30 q-8 -16 -18 -18 M74 30 q8 -16 18 -18" stroke="#3b2a1e" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <circle cx="28" cy="12" r="5" fill={accent} />
          <circle cx="92" cy="12" r="5" fill={accent} />
          <path d="M26 92 l-12 8 M94 92 l12 8 M24 76 l-14 0 M96 76 l14 0" stroke="#3b2a1e" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="60" cy="74" rx="38" ry="32" fill={color} />
          <path d="M60 44 v62" stroke="#00000022" strokeWidth="3" />
          <circle cx="40" cy="86" r="6" fill={accent} opacity=".8" />
          <circle cx="80" cy="86" r="6" fill={accent} opacity=".8" />
          <circle cx="60" cy="54" r="26" fill={color} />
          <Face eyes={eyes} mood={mood} y={54} />
        </>
      )}
      {body === "sprout" && (
        <>
          <path d="M60 30 C40 8 18 16 22 30 C34 34 48 34 60 30 Z" fill={color} />
          <path d="M60 30 C80 8 102 16 98 30 C86 34 72 34 60 30 Z" fill={color} />
          <path d="M60 30 v16" stroke={color} strokeWidth="6" strokeLinecap="round" />
          <circle cx="60" cy="62" r="28" fill={color} />
          <path d="M30 84 h60 l-8 24 h-44 z" fill={accent} />
          <rect x="26" y="78" width="68" height="10" rx="4" fill={accent} />
          <Face eyes={eyes} mood={mood} y={60} />
        </>
      )}
    </svg>
  );
}
