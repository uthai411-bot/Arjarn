// Original art for Data & Network Island, drawn in code: dot cards, light bulbs,
// network cables, routers and packets. Faces fill their parent (absolutely
// positioned), so the parent button decides the size and labels sit on top as HTML.
// All coordinates are integers or simple halves: no trig, so server and client agree.

import { NETWORK_VIEW, Network, isBroken, nodeById } from "@/lib/game/dataLevels";

/** Dot grid for a card value: columns × rows and spacing, all integers. */
const DOT_GRID: Record<number, { cols: number; rows: number; gap: number; r: number }> = {
  1: { cols: 1, rows: 1, gap: 0, r: 13 },
  2: { cols: 1, rows: 2, gap: 40, r: 12 },
  4: { cols: 2, rows: 2, gap: 36, r: 11 },
  8: { cols: 2, rows: 4, gap: 26, r: 9 },
  16: { cols: 4, rows: 4, gap: 20, r: 7 },
};

function dotsFor(value: number): { x: number; y: number; r: number }[] {
  const g = DOT_GRID[value] ?? DOT_GRID[1];
  const dots: { x: number; y: number; r: number }[] = [];
  for (let row = 0; row < g.rows; row++) {
    for (let col = 0; col < g.cols; col++) {
      dots.push({
        x: 50 + ((2 * col - (g.cols - 1)) * g.gap) / 2,
        y: 66 + ((2 * row - (g.rows - 1)) * g.gap) / 2,
        r: g.r,
      });
    }
  }
  return dots;
}

/** Pre-computed at module load: same numbers on server and client. */
const DOTS: Record<number, { x: number; y: number; r: number }[]> = {
  1: dotsFor(1),
  2: dotsFor(2),
  4: dotsFor(4),
  8: dotsFor(8),
  16: dotsFor(16),
};

/** A binary dot card. Face up shows its dots; face down shows a plain purple back. */
export function DotCard({ value, up }: { value: number; up: boolean }) {
  return (
    <svg viewBox="0 0 100 140" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      {up ? (
        <>
          <rect x="4" y="4" width="92" height="132" rx="14" fill="#FFFFFF" stroke="#534AB7" strokeWidth="5" />
          {(DOTS[value] ?? []).map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="#1E2761" />
          ))}
        </>
      ) : (
        <>
          <rect x="4" y="4" width="92" height="132" rx="14" fill="#8B7CF0" stroke="#534AB7" strokeWidth="5" />
          <rect x="16" y="16" width="68" height="108" rx="8" fill="none" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="4" strokeDasharray="8 7" />
          <circle cx="50" cy="70" r="12" fill="#FFFFFF" opacity="0.35" />
        </>
      )}
    </svg>
  );
}

/** A light bulb: yellow and glowing when on, grey when off. */
export function Bulb({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 100 120" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      {on && <circle cx="50" cy="44" r="44" fill="#FFE066" opacity="0.45" />}
      <circle cx="50" cy="44" r="30" fill={on ? "#FFD43B" : "#DDE2EC"} stroke={on ? "#E8A400" : "#AEB6C8"} strokeWidth="5" />
      {on && <ellipse cx="40" cy="34" rx="8" ry="11" fill="#FFFFFF" opacity="0.7" />}
      <path d="M40 72 L40 62 Q50 54 60 62 L60 72" fill="none" stroke={on ? "#E8A400" : "#AEB6C8"} strokeWidth="4" />
      <rect x="36" y="72" width="28" height="10" rx="3" fill="#8D96AB" />
      <rect x="38" y="84" width="24" height="8" rx="3" fill="#6F7891" />
      <rect x="43" y="94" width="14" height="6" rx="3" fill="#59627A" />
    </svg>
  );
}

function sameLink(a: string, b: string, x: string, y: string): boolean {
  return (a === x && b === y) || (a === y && b === x);
}

/** Cables of a network. The packet's route so far is drawn thick and yellow; cut cables red and dashed. */
export function NetworkCables({ network, route }: { network: Network; route: string[] }) {
  const onRoute = (a: string, b: string) => route.some((id, i) => i > 0 && sameLink(a, b, route[i - 1], id));
  return (
    <svg
      viewBox={`0 0 ${NETWORK_VIEW.width} ${NETWORK_VIEW.height}`}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden
    >
      {network.links.map(([a, b]) => {
        const na = nodeById(network, a);
        const nb = nodeById(network, b);
        const broken = isBroken(network, a, b);
        const used = onRoute(a, b);
        const mx = (na.x + nb.x) / 2;
        const my = (na.y + nb.y) / 2;
        return (
          <g key={`${a}-${b}`}>
            <line x1={na.x} y1={na.y} x2={nb.x} y2={nb.y} stroke="#1E2761" strokeOpacity="0.12" strokeWidth="16" strokeLinecap="round" />
            <line
              x1={na.x}
              y1={na.y}
              x2={nb.x}
              y2={nb.y}
              stroke={broken ? "#E0457B" : used ? "#F5A524" : "#7C86A8"}
              strokeWidth={used ? 10 : 6}
              strokeLinecap="round"
              strokeDasharray={broken ? "14 12" : undefined}
            />
            {broken && (
              <g transform={`translate(${mx} ${my})`}>
                <circle r="20" fill="#FFFFFF" stroke="#E0457B" strokeWidth="4" />
                <path d="M-9 -9 L9 9 M9 -9 L-9 9" stroke="#E0457B" strokeWidth="5" strokeLinecap="round" />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** A small router box with two antennas, drawn to fill its parent. */
export function RouterIcon() {
  return (
    <svg viewBox="0 0 100 100" className="pointer-events-none h-full w-full" aria-hidden>
      <line x1="34" y1="42" x2="26" y2="16" stroke="#1E2761" strokeWidth="6" strokeLinecap="round" />
      <line x1="66" y1="42" x2="74" y2="16" stroke="#1E2761" strokeWidth="6" strokeLinecap="round" />
      <circle cx="26" cy="14" r="6" fill="#1E2761" />
      <circle cx="74" cy="14" r="6" fill="#1E2761" />
      <rect x="12" y="42" width="76" height="34" rx="10" fill="#2D9CDB" stroke="#1E2761" strokeWidth="5" />
      <circle cx="30" cy="59" r="5" fill="#B8F0C8" />
      <circle cx="46" cy="59" r="5" fill="#B8F0C8" />
      <circle cx="62" cy="59" r="5" fill="#FFE066" />
    </svg>
  );
}

export type PacketTone = "waiting" | "placed" | "wrong";

/** An envelope-shaped packet filling its parent. */
export function PacketFace({ tone }: { tone: PacketTone }) {
  const fill = tone === "placed" ? "#D9F8E2" : tone === "wrong" ? "#FFE1EA" : "#FFF7E6";
  const edge = tone === "placed" ? "#22A05A" : tone === "wrong" ? "#E0457B" : "#E0A458";
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden
    >
      <rect x="3" y="3" width="94" height="94" rx="12" fill={fill} stroke={edge} strokeWidth="5" vectorEffect="non-scaling-stroke" />
      <path d="M5 8 L50 46 L95 8" fill="none" stroke={edge} strokeOpacity="0.6" strokeWidth="4" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
