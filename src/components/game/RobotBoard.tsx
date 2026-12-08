"use client";

// The robot island board (sea, sand, grass, rocks, flowers, flag, coins, robot) and the
// map tabs above it. Shared by the block levels (RobotLevel) and the typed-code levels
// (TextRobotLevel), which each run their own program and feed in the robot's state.

import type { Dir, RobotLevel as Board } from "@/lib/game/robotEngine";
import { BitRobot, Coin, CoinIcon, FlowerPad, GrassTile, PalmTree, Rock, WaterTile } from "./GameArt";

export const CELL = 80;
const PAD = 48;

export type MapState = "pending" | "ok" | "fail";

/** One tab per map; the same program must solve them all. */
export function MapTabs({
  boards,
  index,
  states,
  disabled,
  onSelect,
}: {
  boards: Board[];
  index: number;
  states: MapState[];
  disabled: boolean;
  onSelect: (index: number) => void;
}) {
  if (boards.length < 2) return null;
  return (
    <div className="flex w-full max-w-[600px] gap-2" role="tablist" aria-label="Maps">
      {boards.map((b, i) => (
        <button
          key={b.id}
          type="button"
          role="tab"
          aria-selected={i === index}
          onClick={() => onSelect(i)}
          disabled={disabled}
          className={`flex-1 rounded-2xl px-3 py-2 text-sm font-extrabold shadow-sm transition ${
            i === index ? "bg-purple text-white" : "bg-white text-navy"
          }`}
        >
          🗺️ Map {i + 1} · แผนที่ {i + 1} {states[i] === "ok" ? "✅" : states[i] === "fail" ? "❌" : ""}
        </button>
      ))}
    </div>
  );
}

/** Coins collected so far, plus any extra chips (e.g. the variable x). */
export function CoinStatus({ collected, total, children }: { collected: number; total: number; children?: React.ReactNode }) {
  const left = total - collected;
  return (
    <div className="flex w-full max-w-[600px] flex-wrap items-center justify-between gap-2 text-sm font-bold text-navy">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 shadow-sm">
        <CoinIcon size={18} /> {collected}/{total}
      </span>
      {children}
      <span className="rounded-full bg-white px-3 py-1 shadow-sm">
        {left === 0 ? "All coins collected! 🎉" : `${left} coins left · เหลือ ${left} เหรียญ`}
      </span>
    </div>
  );
}

export function RobotBoardView({
  board,
  wallStyle,
  robot,
  collected,
  trail,
  hop,
  bumping,
}: {
  board: Board;
  wallStyle: "rock" | "water";
  robot: { x: number; y: number; dir: Dir };
  /** "x,y" keys of coins already picked up. */
  collected: string[];
  /** "x,y" keys of cells walked this run. */
  trail: string[];
  /** Bumped on every step so the hop animation replays. */
  hop: number;
  bumping: boolean;
}) {
  const boardW = board.cols * CELL + PAD * 2;
  const boardH = board.rows * CELL + PAD * 2;
  return (
    <div className="w-full max-w-[600px] overflow-hidden rounded-[28px] shadow-[0_10px_30px_rgba(30,39,97,0.18)]">
      <svg viewBox={`0 0 ${boardW} ${boardH}`} className="block h-auto w-full" role="img" aria-label="Island board">
        <defs>
          <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5CC8F2" />
            <stop offset="100%" stopColor="#2EA6DD" />
          </linearGradient>
        </defs>
        <rect width={boardW} height={boardH} fill="url(#sea)" />
        <g className="wave-drift" opacity="0.5">
          {[30, 110, 190, 270, 350, 430, 510, 590]
            .filter((yy) => yy < boardH)
            .map((yy, i) => (
              <path
                key={yy}
                d={`M${10 + (i % 2) * 20} ${yy} q8 -6 16 0 t16 0`}
                stroke="#FFFFFF"
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
              />
            ))}
        </g>
        <rect
          x={PAD - 22}
          y={PAD - 22}
          width={board.cols * CELL + 44}
          height={board.rows * CELL + 44}
          rx="34"
          fill="#F6DC9A"
          stroke="#E8C673"
          strokeWidth="4"
        />
        <PalmTree x={PAD - 8} y={boardH - 14} scale={0.75} />
        <PalmTree x={boardW - 18} y={PAD + 26} scale={0.7} />

        <g transform={`translate(${PAD} ${PAD})`}>
          <clipPath id={`grid-clip-${board.id}`}>
            <rect width={board.cols * CELL} height={board.rows * CELL} rx="22" />
          </clipPath>
          <g clipPath={`url(#grid-clip-${board.id})`}>
            {Array.from({ length: board.rows }, (_, y) =>
              Array.from({ length: board.cols }, (_, x) => <GrassTile key={`${x}-${y}`} x={x} y={y} />),
            )}
            {wallStyle === "water" && board.walls.map((w) => <WaterTile key={`${w.x},${w.y}`} x={w.x} y={w.y} />)}
          </g>
          {(board.pads ?? []).map((p) => (
            <FlowerPad key={`${p.x},${p.y}`} x={p.x} y={p.y} color={p.color} />
          ))}
          {board.goal && (
            <g transform={`translate(${board.goal.x * CELL + CELL / 2} ${board.goal.y * CELL + CELL / 2})`} aria-label="Flag">
              <circle r="30" fill="#FFFFFF" opacity="0.45" />
              <text textAnchor="middle" dominantBaseline="central" fontSize="40" y="-4">
                🏁
              </text>
            </g>
          )}
          {wallStyle === "rock" && board.walls.map((w) => <Rock key={`${w.x},${w.y}`} x={w.x} y={w.y} />)}

          {trail.map((key, i) => {
            const [tx, ty] = key.split(",").map(Number);
            return (
              <circle
                key={`${key}-${i}`}
                cx={tx * CELL + CELL / 2}
                cy={ty * CELL + CELL / 2 + 22}
                r="5"
                fill="#FFFFFF"
                opacity="0.55"
              />
            );
          })}

          {board.coins.map((c) => {
            const key = `${c.x},${c.y}`;
            return (
              <g key={key} transform={`translate(${c.x * CELL + CELL / 2} ${c.y * CELL + CELL / 2})`}>
                <g className={collected.includes(key) ? "coin-collected" : undefined}>
                  <g className="coin-spin">
                    <Coin />
                  </g>
                </g>
              </g>
            );
          })}

          <g
            style={{
              transform: `translate(${robot.x * CELL}px, ${robot.y * CELL}px)`,
              transition: "transform 0.38s cubic-bezier(0.3, 1.3, 0.6, 1)",
            }}
          >
            <g key={hop} className="robot-hop">
              <g className={bumping ? "robot-bump" : undefined}>
                <BitRobot dir={robot.dir} />
              </g>
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
