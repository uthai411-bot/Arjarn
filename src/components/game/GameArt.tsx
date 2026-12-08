import Image from "next/image";
import { Dir } from "@/lib/game/robotEngine";

// 2D art for the prototype. Bit, tiles and icons are original, drawn in code;
// the coin and stars are Kenney CC0 assets (see public/game/kenney-*/NOTICE.txt).
// Everything is drawn in an 80×80 cell coordinate space.

const EYE_OFFSET: Record<Dir, { dx: number; dy: number }> = {
  N: { dx: 0, dy: -2 },
  E: { dx: 2.5, dy: 0 },
  S: { dx: 0, dy: 2 },
  W: { dx: -2.5, dy: 0 },
};

const ARROW_ROTATION: Record<Dir, number> = { E: 0, S: 90, W: 180, N: -90 };

/** Bit the robot, drawn inside an 80×80 box. Eyes and chest arrow show which way it faces. */
export function BitRobot({ dir }: { dir: Dir }) {
  const eye = EYE_OFFSET[dir];
  return (
    <g>
      <ellipse cx="40" cy="72" rx="20" ry="4.5" fill="rgba(0,0,0,0.2)" />
      {/* wheels */}
      <rect x="22" y="60" width="12" height="11" rx="4" fill="#2B3A67" />
      <rect x="46" y="60" width="12" height="11" rx="4" fill="#2B3A67" />
      {/* body */}
      <rect x="17" y="38" width="46" height="26" rx="9" fill="#4F8DF5" stroke="#2D5FB8" strokeWidth="3" />
      <rect x="29" y="43" width="22" height="15" rx="4" fill="#CFE8FF" />
      <g transform={`rotate(${ARROW_ROTATION[dir]} 40 50.5)`}>
        <path d="M33 50.5 H46 M42 46.5 L46 50.5 L42 54.5" stroke="#2D5FB8" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* antenna */}
      <line x1="40" y1="13" x2="40" y2="5" stroke="#2D5FB8" strokeWidth="3" strokeLinecap="round" />
      <circle cx="40" cy="5" r="4.2" fill="#FFC94D" stroke="#E09A00" strokeWidth="1.5" />
      {/* head */}
      <rect x="13" y="12" width="54" height="32" rx="11" fill="#6FA8FF" stroke="#2D5FB8" strokeWidth="3" />
      <circle cx="12.5" cy="28" r="4" fill="#FFC94D" stroke="#E09A00" strokeWidth="1.5" />
      <circle cx="67.5" cy="28" r="4" fill="#FFC94D" stroke="#E09A00" strokeWidth="1.5" />
      <rect x="19" y="17" width="42" height="22" rx="8" fill="#1E2761" />
      <ellipse cx={31 + eye.dx} cy={26 + eye.dy} rx="4" ry="5" fill="#7CF5FF" />
      <ellipse cx={49 + eye.dx} cy={26 + eye.dy} rx="4" ry="5" fill="#7CF5FF" />
      <path d={`M${34 + eye.dx} 33.5 Q40 37 ${46 + eye.dx} 33.5`} stroke="#7CF5FF" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="21.5" cy="35" r="2.4" fill="#FF8FB8" opacity="0.8" />
      <circle cx="58.5" cy="35" r="2.4" fill="#FF8FB8" opacity="0.8" />
    </g>
  );
}

/** Standalone avatar of Bit for speech bubbles and overlays. */
export function BitAvatar({ size = 64, dir = "S" }: { size?: number; dir?: Dir }) {
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" aria-hidden>
      <BitRobot dir={dir} />
    </svg>
  );
}

const COIN_SRC = "/game/kenney-coins/coin.png";

/** Kenney Puzzle Pack II coin (CC0), centered at (0, 0) inside an SVG board. */
export function Coin() {
  return <image href={COIN_SRC} x={-20} y={-20} width={40} height={40} />;
}

/** The same coin as a small inline icon for HUD text. */
export function CoinIcon({ size = 20 }: { size?: number }) {
  return <Image src={COIN_SRC} alt="" aria-hidden width={size} height={size} unoptimized className="inline-block" />;
}

// Petal offsets are pre-rounded constants: computing them with Math.cos/sin at render
// time gives last-digit differences between server and browser (hydration mismatch).
const FIVE_PETALS = [
  [4, 0],
  [1.24, 3.8],
  [-3.24, 2.35],
  [-3.24, -2.35],
  [1.24, -3.8],
];
const FOUR_PETALS = [
  [3.5, 0],
  [0, 3.5],
  [-3.5, 0],
  [0, -3.5],
];

/** A grass tile at grid position (x, y) with a deterministic decoration. */
export function GrassTile({ x, y }: { x: number; y: number }) {
  const px = x * 80;
  const py = y * 80;
  const shade = (x + y) % 2 === 0 ? "#86D85F" : "#78CC52";
  const deco = (x * 7 + y * 13) % 6;
  return (
    <g transform={`translate(${px} ${py})`}>
      <rect width="80" height="80" fill={shade} />
      {deco === 1 && (
        <path d="M18 62 q2 -8 4 0 M23 62 q2 -10 4 0 M28 62 q2 -7 4 0" stroke="#4E9E35" strokeWidth="2" fill="none" strokeLinecap="round" />
      )}
      {deco === 2 && (
        <g transform="translate(60 20)">
          {FIVE_PETALS.map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="3" fill="#FFFFFF" />
          ))}
          <circle r="2.4" fill="#FFD23F" />
        </g>
      )}
      {deco === 3 && <ellipse cx="58" cy="60" rx="6" ry="4" fill="#B9C2CF" />}
      {deco === 4 && (
        <g transform="translate(16 18)">
          {FOUR_PETALS.map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="2.6" fill="#FF9ECD" />
          ))}
          <circle r="2" fill="#FFF3B0" />
        </g>
      )}
    </g>
  );
}

/** A boulder blocking cell (x, y). Drawn on top of a grass tile. */
export function Rock({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x * 80} ${y * 80})`}>
      <ellipse cx="40" cy="64" rx="27" ry="6" fill="rgba(0,0,0,0.18)" />
      <path d="M14 58 C 12 40, 22 22, 40 20 C 58 20, 70 36, 66 58 Z" fill="#9AA5B8" stroke="#6E7A90" strokeWidth="3" strokeLinejoin="round" />
      <path d="M24 34 C 28 28, 36 25, 42 26" stroke="#C7D0DE" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M46 44 L 54 50 M 30 48 L 36 44" stroke="#7D889D" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  );
}

/** A pond tile filling cell (x, y). */
export function WaterTile({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x * 80} ${y * 80})`}>
      <rect width="80" height="80" fill="#4FB8E8" />
      <g className="wave-drift">
        <path d="M14 28 q6 -5 12 0 t12 0" stroke="#BDEBFF" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M38 56 q6 -5 12 0 t12 0" stroke="#BDEBFF" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </g>
      {(x + y) % 2 === 0 && (
        <g transform="translate(58 26)">
          <ellipse rx="9" ry="6" fill="#5FC46A" />
          <path d="M0 0 L9 -2 L9 2 Z" fill="#4FB8E8" />
        </g>
      )}
    </g>
  );
}

const PAD_COLORS = {
  red: { petal: "#FF6B7A", edge: "#D9405A", center: "#FFE28A" },
  blue: { petal: "#5AA8FF", edge: "#2F74D0", center: "#FFF3B0" },
} as const;

/** A big coloured flower pad on cell (x, y) that an If block can check for. */
export function FlowerPad({ x, y, color }: { x: number; y: number; color: "red" | "blue" }) {
  const c = PAD_COLORS[color];
  return (
    <g transform={`translate(${x * 80 + 40} ${y * 80 + 40})`}>
      <circle r="31" fill={c.petal} opacity="0.28" />
      {FIVE_PETALS.map(([px, py], i) => (
        <circle key={i} cx={px * 4.2} cy={py * 4.2} r="11" fill={c.petal} stroke={c.edge} strokeWidth="2.5" />
      ))}
      <circle r="9" fill={c.center} stroke={c.edge} strokeWidth="2.5" />
    </g>
  );
}

/** Small palm tree for island decoration, anchored at its base. */
export function PalmTree({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M0 0 C 2 -14, -2 -26, 4 -40" stroke="#9A6B3A" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M4 -40 C 16 -46, 26 -40, 30 -32 C 20 -36, 12 -36, 4 -40 Z" fill="#3FAE4A" />
      <path d="M4 -40 C -8 -48, -20 -42, -24 -34 C -14 -38, -6 -38, 4 -40 Z" fill="#4CC157" />
      <path d="M4 -40 C 8 -54, 18 -58, 24 -56 C 16 -52, 10 -48, 4 -40 Z" fill="#4CC157" />
      <path d="M4 -40 C -2 -54, -12 -58, -18 -56 C -10 -52, -4 -48, 4 -40 Z" fill="#3FAE4A" />
      <circle cx="6" cy="-38" r="3" fill="#7A4B22" />
      <circle cx="1" cy="-37" r="3" fill="#8B5A2B" />
    </g>
  );
}

/** Kenney UI Pack star (CC0): yellow when earned, grey when not. */
export function StarIcon({ filled, size = 48 }: { filled: boolean; size?: number }) {
  return (
    <Image
      src={filled ? "/game/kenney-ui/star.svg" : "/game/kenney-ui/star-empty.svg"}
      alt=""
      aria-hidden
      width={size}
      height={Math.round((size * 60) / 64)}
      unoptimized
      className={filled ? "drop-shadow-[0_3px_0_rgba(180,128,0,0.35)]" : ""}
    />
  );
}

const ICON_PROPS = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 3,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function IconForward() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M12 20V4M5 11l7-7 7 7" />
    </svg>
  );
}

export function IconLeft() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M19 20v-6a5 5 0 0 0-5-5H5M9 4L4 9l5 5" />
    </svg>
  );
}

export function IconRight() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M5 20v-6a5 5 0 0 1 5-5h9M15 4l5 5-5 5" />
    </svg>
  );
}

/** If block: a diamond decision shape. */
export function IconIf() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M12 3l8 9-8 9-8-9z" />
      <path d="M12 9.5v3M12 16h.01" />
    </svg>
  );
}

/** Variable blocks: a little backpack. */
export function IconBackpack() {
  return (
    <svg {...ICON_PROPS} strokeWidth={2.6}>
      <path d="M7 9a5 5 0 0 1 10 0v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z" />
      <path d="M10 5V3.5h4V5M9.5 14h5" />
    </svg>
  );
}

export function IconRepeat() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M17 2l4 4-4 4" />
      <path d="M3 11V9a3 3 0 0 1 3-3h15" />
      <path d="M7 22l-4-4 4-4" />
      <path d="M21 13v2a3 3 0 0 1-3 3H3" />
    </svg>
  );
}
