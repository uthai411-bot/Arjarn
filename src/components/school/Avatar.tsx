"use client";

import type { Mood } from "@/lib/school/types";

// Original chibi cartoon avatars for Botopia School (our own drawings in the popular big-eyes chibi style).
// Each character's look comes from its emoji and name, so every course's cast gets one with no art files.

export type Face = Mood | "happy";

type Extra =
  | "mouse"
  | "cat"
  | "fox"
  | "crest"
  | "tentacles"
  | "robot"
  | "elephant"
  | "shell"
  | "owl"
  | "snail"
  | "none";
export interface Look {
  skin: string;
  hair: {
    style: "short" | "spiky" | "long" | "bun" | "hood" | "none";
    color: string;
  };
  eye: string;
  shirt: string;
  pants: string;
  extra: Extra;
  extraColor: string;
  glasses: boolean;
  adult: boolean;
}

const SKINS = ["#ffe0c7", "#f6cfae", "#e7b48b", "#fcd9bd"];
const SHIRTS = [
  "#4f8df5",
  "#f25f8b",
  "#2fb383",
  "#f59f2f",
  "#8b5cf6",
  "#ef4444",
  "#14b8c6",
];
const KID_HAIR = [
  "#3b2a20",
  "#e0679a",
  "#7c4dff",
  "#3b82f6",
  "#6b3e1f",
  "#f59e0b",
  "#1f2340",
];
const ADULT_HAIR = ["#3b2a20", "#5b3a29", "#1f2340", "#7a4b2a"];
const EYES = ["#3b82f6", "#16a34a", "#8b5cf6", "#b45309", "#db2777", "#0e7490"];

const hash = (s: string) =>
  [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

const EXTRA: Record<string, [Extra, string]> = {
  "🦊": ["fox", "#f08a2c"],
  "🐭": ["mouse", "#b8b8c8"],
  "🐈": ["cat", "#f4a742"],
  "🐱": ["cat", "#f4a742"],
  "🐦": ["crest", "#3b82f6"],
  "🦜": ["crest", "#22c55e"],
  "🐙": ["tentacles", "#a855f7"],
  "🤖": ["robot", "#94a3b8"],
  "🐘": ["elephant", "#9ca3af"],
  "🐢": ["shell", "#3f9d4f"],
  "🦉": ["owl", "#a16207"],
  "🐌": ["snail", "#c08457"],
};

/** Look for a teacher or cast member, from emoji + name (+ subject colour for teachers). */
export function lookFor(
  name: string,
  emoji: string,
  opts: { teacher?: boolean; color?: string; girl?: boolean } = {},
): Look {
  const h = hash(name);
  const [extra, extraColor] = EXTRA[emoji] ?? ["none", "#000"];
  const girl = opts.girl ?? (emoji === "👧" || emoji === "👩");
  const robot = extra === "robot";
  // Animal friends are kids in an animal hoodie; teachers keep their hair and wear animal ears.
  const hoodie = extra !== "none" && !opts.teacher && !robot;
  return {
    skin: robot ? "#dbe4ee" : SKINS[h % SKINS.length],
    hair: {
      style: robot
        ? "none"
        : hoodie
          ? "hood"
          : opts.teacher
            ? h % 2
              ? "bun"
              : "short"
            : girl
              ? h % 2
                ? "long"
                : "bun"
              : h % 2
                ? "spiky"
                : "short",
      color: hoodie
        ? extraColor
        : opts.teacher
          ? ADULT_HAIR[h % ADULT_HAIR.length]
          : KID_HAIR[h % KID_HAIR.length],
    },
    eye: robot ? "#06b6d4" : EYES[(h >> 3) % EYES.length],
    shirt:
      opts.teacher && opts.color
        ? opts.color
        : hoodie
          ? extraColor
          : SHIRTS[h % SHIRTS.length],
    pants: opts.teacher ? "#334155" : ["#1e3a8a", "#374151", "#7c2d12"][h % 3],
    extra,
    extraColor,
    glasses: !!opts.teacher,
    adult: !!opts.teacher,
  };
}

const INK = "#2a2340";

function Star({
  cx,
  cy,
  r,
  fill,
}: {
  cx: number;
  cy: number;
  r: number;
  fill: string;
}) {
  const p = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  return <polygon points={p} fill={fill} />;
}

/** One big sparkly anime eye. */
function Eye({
  x,
  face,
  color,
  left,
}: {
  x: number;
  face: Face;
  color: string;
  left: boolean;
}) {
  const y = 59;
  const lash = left
    ? `M${x - 8} ${y - 5} Q${x} ${y - 13} ${x + 8} ${y - 6}`
    : `M${x - 8} ${y - 6} Q${x} ${y - 13} ${x + 8} ${y - 5}`;
  if (face === "calm")
    return (
      <path
        d={`M${x - 7} ${y + 1} Q${x} ${y - 7} ${x + 7} ${y + 1}`}
        fill="none"
        stroke={INK}
        strokeWidth={2.8}
        strokeLinecap="round"
      />
    );
  if (face === "hype")
    return (
      <g>
        <Star cx={x} cy={y} r={9.5} fill="#ffcf33" />
        <Star cx={x} cy={y} r={4.5} fill="#fff6c7" />
      </g>
    );
  const small = face === "suspense";
  return (
    <g>
      <ellipse cx={x} cy={y} rx={7.5} ry={9} fill="white" />
      <ellipse
        cx={x}
        cy={y + 1}
        rx={small ? 4 : 6.2}
        ry={small ? 5 : 8}
        fill={color}
      />
      <ellipse
        cx={x}
        cy={y + 3}
        rx={small ? 4 : 6.2}
        ry={small ? 2.5 : 4}
        fill="black"
        opacity={0.18}
      />
      <ellipse
        cx={x}
        cy={y + 1}
        rx={small ? 1.8 : 3}
        ry={small ? 2.4 : 4}
        fill={INK}
      />
      <circle
        cx={x - 2.6}
        cy={y - 3}
        r={face === "excited" ? 3.2 : 2.5}
        fill="white"
      />
      <circle cx={x + 2.4} cy={y + 4} r={1.3} fill="white" />
      {face === "excited" && (
        <Star cx={x + 3} cy={y - 4} r={2.2} fill="white" />
      )}
      <path
        d={lash}
        fill="none"
        stroke={INK}
        strokeWidth={2.8}
        strokeLinecap="round"
      />
    </g>
  );
}

function Brows({ face }: { face: Face }) {
  const s = {
    stroke: INK,
    strokeWidth: 2.2,
    strokeLinecap: "round" as const,
    fill: "none",
  };
  if (face === "curious")
    return (
      <g {...s}>
        <path d="M31 46 q6 -2 12 0" />
        <path d="M57 42 q6 -3 12 1" />
      </g>
    );
  if (face === "sad" || face === "suspense")
    return (
      <g {...s}>
        <path d="M32 45 l11 3" />
        <path d="M68 45 l-11 3" />
      </g>
    );
  return null;
}

function Mouth({ face, talking }: { face: Face; talking: boolean }) {
  if (talking)
    return (
      <ellipse
        className="avatar-talk"
        cx={50}
        cy={72}
        rx={face === "hype" || face === "excited" ? 5 : 3.8}
        ry={3.6}
        fill="#c2414f"
        stroke={INK}
        strokeWidth={1}
      />
    );
  switch (face) {
    case "hype":
    case "excited":
      return (
        <g>
          <path
            d="M43.5 69 h13 q-0.5 9 -6.5 9 q-6 0 -6.5 -9z"
            fill="#c2414f"
            stroke={INK}
            strokeWidth={1.2}
            strokeLinejoin="round"
          />
          <path
            d="M46 75.5 q4 -3 8 0 q-1 2.5 -4 2.5 q-3 0 -4 -2.5z"
            fill="#ff8fa3"
          />
        </g>
      );
    case "curious":
      return (
        <ellipse
          cx={51}
          cy={72}
          rx={2.4}
          ry={2.8}
          fill="#c2414f"
          stroke={INK}
          strokeWidth={1}
        />
      );
    case "suspense":
      return (
        <path
          d="M44 72 q1.5 -2.5 3 0 t3 0 t3 0 t3 0"
          fill="none"
          stroke={INK}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      );
    case "sad":
      return (
        <path
          d="M45 74 q5 -5 10 0"
          fill="none"
          stroke={INK}
          strokeWidth={2}
          strokeLinecap="round"
        />
      );
    default:
      return (
        <path
          d="M45 70 q5 5 10 0"
          fill="none"
          stroke={INK}
          strokeWidth={2}
          strokeLinecap="round"
        />
      );
  }
}

/** Hair (or hood) behind the head. */
function HairBack({ look }: { look: Look }) {
  const c = look.hair.color;
  switch (look.hair.style) {
    case "long":
      return (
        <g fill={c}>
          <circle cx={50} cy={47} r={34} />
          <path d="M17 50 h66 v40 q0 8 -8 8 h-50 q-8 0 -8 -8z" />
        </g>
      );
    case "bun":
      return (
        <g fill={c}>
          {look.adult ? (
            <circle cx={50} cy={12} r={10} />
          ) : (
            <>
              <circle cx={19} cy={25} r={11} />
              <circle cx={81} cy={25} r={11} />
            </>
          )}
          <circle cx={50} cy={47} r={33} />
        </g>
      );
    case "hood":
      return (
        <g>
          <circle cx={50} cy={50} r={37} fill={c} />
          <circle cx={50} cy={50} r={37} fill="black" opacity={0.08} />
        </g>
      );
    case "none":
      return null;
    default:
      return <circle cx={50} cy={47} r={33} fill={c} />;
  }
}

/** Bangs and fringe over the forehead. */
function HairFront({ look }: { look: Look }) {
  const c = look.hair.color;
  const bangs =
    "M18 58 Q15 16 50 15 Q85 16 82 58 Q81 42 70 36 Q66 44 58 46 Q62 40 60 34 Q48 46 30 45 Q22 47 18 58 Z";
  const shine = (
    <path
      d="M36 22 q8 -5 16 -3"
      stroke="white"
      strokeWidth={2.5}
      opacity={0.35}
      fill="none"
      strokeLinecap="round"
    />
  );
  switch (look.hair.style) {
    case "spiky":
      return (
        <g fill={c}>
          <path d="M22 30 L14 12 L32 20 L36 2 L50 16 L64 2 L68 20 L86 12 L78 30 Z" />
          <path d={bangs} />
          {shine}
        </g>
      );
    case "long":
      return (
        <g fill={c}>
          <path d={bangs} />
          <rect x={15} y={44} width={10} height={40} rx={5} />
          <rect x={75} y={44} width={10} height={40} rx={5} />
          {shine}
        </g>
      );
    case "short":
    case "bun":
      return (
        <g fill={c}>
          <path d={bangs} />
          {shine}
        </g>
      );
    case "hood":
      // Hood rim around the face, plus a little fringe peeking out.
      return (
        <g>
          <path
            d="M14 56 Q12 12 50 12 Q88 12 86 56 Q84 30 50 28 Q16 30 14 56 Z"
            fill={c}
          />
          <path
            d="M14 56 Q12 12 50 12 Q88 12 86 56"
            fill="none"
            stroke="white"
            strokeWidth={2}
            opacity={0.35}
          />
          <path
            d="M30 40 Q40 30 50 36 Q60 30 70 40 L64 44 L57 38 L50 45 L43 38 L36 44 Z"
            fill="#5b3a29"
          />
        </g>
      );
    default:
      return null;
  }
}

function ExtraTop({ look }: { look: Look }) {
  const c = look.extraColor;
  switch (look.extra) {
    case "fox":
      return (
        <g>
          <path d="M22 26 L26 2 L42 18 Z" fill={c} />
          <path d="M78 26 L74 2 L58 18 Z" fill={c} />
          <path d="M26 20 L28 9 L36 17 Z" fill="#fff1e2" />
          <path d="M74 20 L72 9 L64 17 Z" fill="#fff1e2" />
        </g>
      );
    case "mouse":
      return (
        <g>
          <circle cx={22} cy={18} r={12} fill={c} />
          <circle cx={78} cy={18} r={12} fill={c} />
          <circle cx={22} cy={18} r={7} fill="#f9c5d1" />
          <circle cx={78} cy={18} r={7} fill="#f9c5d1" />
        </g>
      );
    case "cat":
      return (
        <g>
          <path d="M20 28 L22 4 L40 18 Z" fill={c} />
          <path d="M80 28 L78 4 L60 18 Z" fill={c} />
          <path d="M25 21 L26 11 L34 18 Z" fill="#f9c5d1" />
          <path d="M75 21 L74 11 L66 18 Z" fill="#f9c5d1" />
        </g>
      );
    case "crest":
      return <path d="M44 16 q2 -16 10 -13 q-3 7 5 3 q-1 9 -9 11z" fill={c} />;
    case "owl":
      return (
        <g fill={c}>
          <path d="M22 26 l2 -16 l12 10z" />
          <path d="M78 26 l-2 -16 l-12 10z" />
        </g>
      );
    case "shell":
      return (
        <g fill="#2f7d3c">
          <circle cx={30} cy={20} r={4} />
          <circle cx={70} cy={20} r={4} />
        </g>
      );
    case "robot":
      return (
        <g>
          <line
            x1={50}
            y1={20}
            x2={50}
            y2={6}
            stroke="#64748b"
            strokeWidth={2.5}
          />
          <circle cx={50} cy={5} r={4} fill="#f43f5e" />
          <rect x={20} y={20} width={60} height={14} rx={6} fill="#94a3b8" />
        </g>
      );
    case "tentacles":
      return (
        <g fill={c}>
          <circle cx={30} cy={18} r={6} />
          <circle cx={70} cy={18} r={6} />
        </g>
      );
    case "elephant":
      return (
        <path
          d="M44 14 q6 -8 12 0"
          fill="none"
          stroke={c}
          strokeWidth={4}
          strokeLinecap="round"
        />
      );
    case "snail":
      return (
        <g stroke="#7c4a24" strokeWidth={2} strokeLinecap="round">
          <line x1={40} y1={16} x2={36} y2={4} />
          <line x1={60} y1={16} x2={64} y2={4} />
          <circle cx={36} cy={4} r={2.5} fill="#7c4a24" />
          <circle cx={64} cy={4} r={2.5} fill="#7c4a24" />
        </g>
      );
    default:
      return null;
  }
}

function ExtraSide({ look }: { look: Look }) {
  if (look.extra === "elephant")
    return (
      <g fill={look.extraColor}>
        <ellipse cx={12} cy={56} rx={11} ry={17} />
        <ellipse cx={88} cy={56} rx={11} ry={17} />
        <ellipse cx={12} cy={56} rx={6} ry={11} fill="#f4b6c2" />
        <ellipse cx={88} cy={56} rx={6} ry={11} fill="#f4b6c2" />
      </g>
    );
  return null;
}

function ExtraBack({ look }: { look: Look }) {
  switch (look.extra) {
    case "shell":
      return (
        <g>
          <ellipse
            cx={50}
            cy={104}
            rx={30}
            ry={24}
            fill={look.extraColor}
            stroke="#2a6b36"
            strokeWidth={2}
          />
          <path
            d="M50 84 l9 7 v11 l-9 7 l-9 -7 v-11z"
            fill="#64b56f"
            stroke="#2a6b36"
            strokeWidth={1.5}
          />
        </g>
      );
    case "snail":
      return (
        <g>
          <circle cx={74} cy={100} r={17} fill={look.extraColor} />
          <path
            d="M74 100 m-9 0 a9 9 0 1 0 9 -9 a5 5 0 1 0 5 5"
            fill="none"
            stroke="#7c4a24"
            strokeWidth={2.5}
          />
        </g>
      );
    case "fox":
      return (
        <g>
          <path
            d="M64 118 q26 -4 24 -32 q-8 12 -20 16z"
            fill={look.extraColor}
          />
          <path d="M86 92 q-2 -4 2 -8 q2 6 -2 8z" fill="#fff1e2" />
        </g>
      );
    case "tentacles":
      return (
        <g fill={look.extraColor}>
          <path d="M30 120 q-10 6 -16 0 q8 0 10 -8z" />
          <path d="M70 120 q10 6 16 0 q-8 0 -10 -8z" />
        </g>
      );
    default:
      return null;
  }
}

/**
 * A chibi cartoon character. `face` follows the line's mood; `talking` moves the mouth and bobs the body.
 * `head` draws only the head (for small chat bubbles).
 */
export default function Avatar({
  look,
  face = "happy",
  talking = false,
  head = false,
  flip = false,
  className = "",
}: {
  look: Look;
  face?: Face;
  talking?: boolean;
  head?: boolean;
  flip?: boolean;
  className?: string;
}) {
  const robot = look.extra === "robot";
  return (
    <svg
      viewBox={head ? "10 0 80 86" : "0 0 100 140"}
      className={`${talking && !head ? "avatar-bob" : ""} ${className}`}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden
    >
      <ExtraBack look={look} />
      {!head && (
        <g>
          {/* legs + shoes */}
          <rect x={39} y={108} width={9} height={20} rx={4} fill={look.pants} />
          <rect x={52} y={108} width={9} height={20} rx={4} fill={look.pants} />
          <ellipse cx={42.5} cy={130} rx={8} ry={4.5} fill={INK} />
          <ellipse cx={57.5} cy={130} rx={8} ry={4.5} fill={INK} />
          <ellipse
            cx={40}
            cy={128.5}
            rx={3}
            ry={1.3}
            fill="white"
            opacity={0.4}
          />
          <ellipse
            cx={55}
            cy={128.5}
            rx={3}
            ry={1.3}
            fill="white"
            opacity={0.4}
          />
          {/* arms */}
          <path
            d="M36 86 q-12 6 -11 20"
            stroke={look.shirt}
            strokeWidth={9}
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M64 86 q12 6 11 20"
            stroke={look.shirt}
            strokeWidth={9}
            strokeLinecap="round"
            fill="none"
          />
          <circle cx={25} cy={107} r={4.8} fill={look.skin} />
          <circle cx={75} cy={107} r={4.8} fill={look.skin} />
          {/* body */}
          <path d="M35 86 q15 -6 30 0 l3 22 q-18 5 -36 0z" fill={look.shirt} />
          <path
            d="M35 86 q15 -6 30 0 l0.6 4 q-15.6 -5 -31.2 0z"
            fill="black"
            opacity={0.1}
          />
          {look.adult ? (
            <path
              d="M44 83 l6 9 l6 -9"
              fill="white"
              stroke="white"
              strokeWidth={1}
            />
          ) : (
            <path
              d="M43 84 q7 5 14 0"
              fill="none"
              stroke="white"
              strokeWidth={2.2}
              opacity={0.8}
            />
          )}
          {look.hair.style === "hood" && (
            <path d="M42 95 h16 v8 q-8 3 -16 0z" fill="black" opacity={0.12} />
          )}
        </g>
      )}
      <HairBack look={look} />
      <ExtraSide look={look} />
      {/* face */}
      {robot ? (
        <rect
          x={22}
          y={28}
          width={56}
          height={52}
          rx={14}
          fill={look.skin}
          stroke="#64748b"
          strokeWidth={2}
        />
      ) : (
        <ellipse cx={50} cy={55} rx={29} ry={27} fill={look.skin} />
      )}
      <g fill="#ff8fa3" opacity={0.45}>
        <ellipse cx={30} cy={68} rx={5} ry={3} />
        <ellipse cx={70} cy={68} rx={5} ry={3} />
      </g>
      <HairFront look={look} />
      <ExtraTop look={look} />
      <Brows face={face} />
      <Eye x={38} face={face} color={look.eye} left />
      <Eye x={62} face={face} color={look.eye} left={false} />
      {look.glasses && (
        <g fill="none" stroke={INK} strokeWidth={1.6}>
          <circle cx={38} cy={59} r={10.5} />
          <circle cx={62} cy={59} r={10.5} />
          <path d="M48.5 58 q1.5 -2 3 0" />
        </g>
      )}
      {face === "suspense" && (
        <path d="M78 40 q4 6 0 9 q-4 -3 0 -9z" fill="#7dd3fc" />
      )}
      {face === "sad" && (
        <path d="M33 70 q3 5 0 7 q-3 -2 0 -7z" fill="#7dd3fc" />
      )}
      {face === "hype" && (
        <g>
          <Star cx={14} cy={30} r={4} fill="#ffcf33" />
          <Star cx={88} cy={22} r={3} fill="#ffcf33" />
        </g>
      )}
      <Mouth face={face} talking={talking} />
    </svg>
  );
}
