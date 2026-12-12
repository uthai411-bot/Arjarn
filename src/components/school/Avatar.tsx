"use client";

import type { Mood } from "@/lib/school/types";

// Original blocky cartoon avatars for AJARN School (our own drawings in a popular blocky-avatar style).
// Each character's look comes from its emoji and name, so every course's cast gets one with no art files.

export type Face = Mood | "happy";

type Extra =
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
  hair: { style: "short" | "spiky" | "long" | "bun" | "none"; color: string };
  shirt: string;
  pants: string;
  extra: Extra;
  extraColor: string;
  glasses: boolean;
  adult: boolean;
}

const SKINS = ["#f6d2b0", "#e9b98e", "#d39a6a", "#f3c9a0"];
const SHIRTS = [
  "#4f8df5",
  "#f25f8b",
  "#2fb383",
  "#f59f2f",
  "#8b5cf6",
  "#ef4444",
  "#14b8c6",
];
const HAIRS = ["#2b1d14", "#4a2c1a", "#1f1f2e", "#6b3e1f"];

const hash = (s: string) =>
  [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

const EXTRA: Record<string, [Extra, string]> = {
  "🦊": ["fox", "#f08a2c"],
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
  opts: { teacher?: boolean; color?: string } = {},
): Look {
  const h = hash(name);
  const [extra, extraColor] = EXTRA[emoji] ?? ["none", "#000"];
  const girl = emoji === "👧" || emoji === "👩";
  const mascot = extra !== "none" && !opts.teacher;
  return {
    skin: extra === "robot" ? "#cbd5e1" : SKINS[h % SKINS.length],
    hair: {
      style:
        mascot || extra === "robot"
          ? "none"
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
      color: HAIRS[h % HAIRS.length],
    },
    shirt:
      opts.teacher && opts.color
        ? opts.color
        : mascot
          ? extraColor
          : SHIRTS[h % SHIRTS.length],
    pants: opts.teacher ? "#334155" : ["#1e3a8a", "#374151", "#7c2d12"][h % 3],
    extra,
    extraColor,
    glasses: !!opts.teacher,
    adult: !!opts.teacher,
  };
}

function Eyes({ face }: { face: Face }) {
  const k = "#1f2433";
  switch (face) {
    case "calm":
      return (
        <g stroke={k} strokeWidth={2.6} fill="none" strokeLinecap="round">
          <path d="M36 43 q4 -4 8 0" />
          <path d="M56 43 q4 -4 8 0" />
        </g>
      );
    case "hype":
      return (
        <g fill="#fbbf24" stroke={k} strokeWidth={1}>
          <path d="M40 36 l2 4.5 5 .6 -3.7 3.3 1 4.8 -4.3 -2.5 -4.3 2.5 1 -4.8 -3.7 -3.3 5 -.6z" />
          <path d="M60 36 l2 4.5 5 .6 -3.7 3.3 1 4.8 -4.3 -2.5 -4.3 2.5 1 -4.8 -3.7 -3.3 5 -.6z" />
        </g>
      );
    default: {
      const big =
        face === "excited" || face === "curious" || face === "suspense";
      return (
        <g>
          <rect
            x={36}
            y={big ? 38 : 39}
            width={7}
            height={big ? 10 : 8}
            rx={3}
            fill={k}
          />
          <rect
            x={57}
            y={big ? 38 : 39}
            width={7}
            height={big ? 10 : 8}
            rx={3}
            fill={k}
          />
          <circle cx={41} cy={40.5} r={1.4} fill="white" />
          <circle cx={62} cy={40.5} r={1.4} fill="white" />
        </g>
      );
    }
  }
}

function Brows({ face }: { face: Face }) {
  const k = "#1f2433";
  if (face === "curious")
    return (
      <g stroke={k} strokeWidth={2.4} strokeLinecap="round">
        <path d="M35 33 l9 -1" />
        <path d="M56 29 l9 2" />
      </g>
    );
  if (face === "suspense" || face === "sad")
    return (
      <g stroke={k} strokeWidth={2.4} strokeLinecap="round">
        <path d="M35 32 l9 3" />
        <path d="M65 32 l-9 3" />
      </g>
    );
  return null;
}

function Mouth({ face, talking }: { face: Face; talking: boolean }) {
  const k = "#1f2433";
  if (talking)
    return (
      <ellipse
        className="avatar-talk"
        cx={50}
        cy={56}
        rx={face === "hype" || face === "excited" ? 6 : 4.5}
        ry={4}
        fill="#7a1d2b"
        stroke={k}
        strokeWidth={1.2}
      />
    );
  switch (face) {
    case "hype":
    case "excited":
      return (
        <path
          d="M42 53 h16 q0 9 -8 9 q-8 0 -8 -9z"
          fill="#7a1d2b"
          stroke={k}
          strokeWidth={1.2}
        />
      );
    case "curious":
      return <ellipse cx={51} cy={56} rx={2.6} ry={3} fill="#7a1d2b" />;
    case "suspense":
      return (
        <path
          d="M42 57 q2 -3 4 0 t4 0 t4 0 t4 0"
          fill="none"
          stroke={k}
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      );
    case "sad":
      return (
        <path
          d="M43 59 q7 -6 14 0"
          fill="none"
          stroke={k}
          strokeWidth={2.4}
          strokeLinecap="round"
        />
      );
    default:
      return (
        <path
          d="M42 54 q8 7 16 0"
          fill="none"
          stroke={k}
          strokeWidth={2.4}
          strokeLinecap="round"
        />
      );
  }
}

function HairBack({ look }: { look: Look }) {
  if (look.hair.style !== "long") return null;
  return (
    <rect x={22} y={24} width={56} height={52} rx={10} fill={look.hair.color} />
  );
}

function HairFront({ look }: { look: Look }) {
  const c = look.hair.color;
  switch (look.hair.style) {
    case "short":
      return (
        <path
          d="M24 34 v-8 q0 -10 12 -10 h28 q12 0 12 10 v8 q-6 -9 -16 -10 h-20 q-10 1 -16 10z"
          fill={c}
        />
      );
    case "spiky":
      return (
        <path
          d="M24 32 l2 -14 l8 6 l6 -10 l7 8 l7 -9 l6 9 l8 -7 l4 10 l3 7 q-8 -6 -18 -6 h-16 q-10 1 -17 6z"
          fill={c}
        />
      );
    case "long":
      return (
        <path
          d="M24 36 v-10 q0 -10 12 -10 h28 q12 0 12 10 v10 q-4 -10 -14 -12 q-6 6 -24 6 q-8 0 -14 6z"
          fill={c}
        />
      );
    case "bun":
      return (
        <g fill={c}>
          <circle cx={50} cy={13} r={8} />
          <path d="M24 33 v-7 q0 -10 12 -10 h28 q12 0 12 10 v7 q-8 -10 -26 -10 q-18 0 -26 10z" />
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
          <path d="M26 24 l4 -16 l12 10z" fill={c} />
          <path d="M74 24 l-4 -16 l-12 10z" fill={c} />
          <path d="M29 20 l2 -7 l6 5z" fill="#fff4e6" />
          <path d="M71 20 l-2 -7 l-6 5z" fill="#fff4e6" />
        </g>
      );
    case "crest":
      return <path d="M44 18 q2 -14 8 -12 q-2 6 4 2 q0 8 -6 10z" fill={c} />;
    case "owl":
      return (
        <g fill={c}>
          <path d="M27 22 l2 -12 l9 8z" />
          <path d="M73 22 l-2 -12 l-9 8z" />
        </g>
      );
    case "robot":
      return (
        <g>
          <line
            x1={50}
            y1={18}
            x2={50}
            y2={6}
            stroke="#64748b"
            strokeWidth={2.5}
          />
          <circle cx={50} cy={5} r={3.5} fill="#f43f5e" />
        </g>
      );
    case "tentacles":
      return (
        <g fill={c}>
          <path d="M24 30 q2 -18 26 -18 q24 0 26 18 q-6 -6 -10 0 q-4 -6 -8 0 q-4 -6 -8 0 q-4 -6 -8 0 q-4 -6 -8 0 q-4 -6 -10 0z" />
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
        <ellipse cx={20} cy={44} rx={9} ry={14} />
        <ellipse cx={80} cy={44} rx={9} ry={14} />
      </g>
    );
  return null;
}

function ExtraBack({ look }: { look: Look }) {
  if (look.extra === "shell" || look.extra === "snail")
    return look.extra === "shell" ? (
      <g>
        <ellipse cx={50} cy={92} rx={30} ry={22} fill={look.extraColor} />
        <path
          d="M30 92 h40 M50 72 v40 M36 80 l28 24 M64 80 l-28 24"
          stroke="#2a6b36"
          strokeWidth={2}
        />
      </g>
    ) : (
      <g>
        <circle cx={70} cy={90} r={18} fill={look.extraColor} />
        <path
          d="M70 90 m-10 0 a10 10 0 1 0 10 -10 a6 6 0 1 0 6 6"
          fill="none"
          stroke="#7c4a24"
          strokeWidth={2.5}
        />
      </g>
    );
  if (look.extra === "fox")
    return (
      <path d="M66 112 q22 -6 20 -30 q-6 10 -18 14z" fill={look.extraColor} />
    );
  return null;
}

/**
 * A blocky cartoon character. `face` follows the line's mood; `talking` moves the mouth and bobs the body.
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
      viewBox={head ? "12 0 76 72" : "0 0 100 140"}
      className={`${talking && !head ? "avatar-bob" : ""} ${className}`}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden
    >
      <ExtraBack look={look} />
      <HairBack look={look} />
      {!head && (
        <g>
          {/* legs */}
          <rect
            x={33}
            y={104}
            width={15}
            height={30}
            rx={3}
            fill={look.pants}
          />
          <rect
            x={52}
            y={104}
            width={15}
            height={30}
            rx={3}
            fill={look.pants}
          />
          <rect x={31} y={128} width={18} height={8} rx={3} fill="#1f2433" />
          <rect x={51} y={128} width={18} height={8} rx={3} fill="#1f2433" />
          {/* arms */}
          <rect x={17} y={72} width={13} height={32} rx={5} fill={look.shirt} />
          <rect x={70} y={72} width={13} height={32} rx={5} fill={look.shirt} />
          <rect x={18} y={100} width={11} height={9} rx={4} fill={look.skin} />
          <rect x={71} y={100} width={11} height={9} rx={4} fill={look.skin} />
          {/* body */}
          <rect x={29} y={70} width={42} height={38} rx={6} fill={look.shirt} />
          <rect
            x={29}
            y={70}
            width={42}
            height={8}
            rx={4}
            fill="black"
            opacity={0.08}
          />
          {look.adult && (
            <path
              d="M44 70 l6 10 l6 -10"
              fill="none"
              stroke="white"
              strokeWidth={2.5}
            />
          )}
        </g>
      )}
      <ExtraSide look={look} />
      {/* head */}
      <rect
        x={24}
        y={16}
        width={52}
        height={52}
        rx={robot ? 6 : 14}
        fill={look.skin}
        stroke={robot ? "#64748b" : "none"}
        strokeWidth={2}
      />
      {!robot && (
        <g fill="#f59e9e" opacity={0.45}>
          <ellipse cx={33} cy={52} rx={4.5} ry={3} />
          <ellipse cx={67} cy={52} rx={4.5} ry={3} />
        </g>
      )}
      <HairFront look={look} />
      <ExtraTop look={look} />
      <Brows face={face} />
      <Eyes face={face} />
      {look.glasses && (
        <g fill="none" stroke="#1f2433" strokeWidth={1.8}>
          <rect x={32} y={36} width={15} height={13} rx={4} />
          <rect x={53} y={36} width={15} height={13} rx={4} />
          <path d="M47 42 h6" />
        </g>
      )}
      <Mouth face={face} talking={talking} />
    </svg>
  );
}
