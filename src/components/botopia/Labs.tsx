"use client";

// The four AI labs. Each one calls onWin(bonus, score) when the child reaches the level's goal.
//   SortLab   (Data Farm)      data table + ordered rules
//   TrainLab  (Training Hall)  teach k-nearest neighbours with examples
//   RewardLab (Reward Maze)    Q-learning: set rewards, train, test run
//   ChatLab   (Chatty Harbor)  keywords -> intents

import { useMemo, useState } from "react";
import type { ChatLevelDef, Pt, RewardLevelDef, Rewards, SortLevelDef, SortRule, TrainLevelDef } from "@/lib/botopia/levels";
import {
  chatScore,
  classify,
  freshQ,
  knnPredict,
  knnScore,
  parseMaze,
  qArrow,
  qValue,
  sortItem,
  sortScore,
  testQ,
  tokens,
  trainQ,
  wordCount,
} from "@/lib/botopia/labs";

export interface LabProps<L> {
  level: L;
  onWin: (bonus: boolean, score: number) => void;
  say: (t: string) => void;
}

const btn = "min-h-11 rounded-2xl px-3 text-sm font-extrabold shadow disabled:opacity-40";
const goBtn = "min-h-12 flex-1 rounded-2xl bg-[#43c463] px-4 text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45] active:translate-y-0.5 disabled:opacity-50";

function Goal({ children, ok }: { children: React.ReactNode; ok?: boolean }) {
  return <span className={`rounded-xl px-2.5 py-1 text-xs font-extrabold ${ok ? "bg-[#fff1c7] text-[#9a6b00]" : "bg-white text-[#1d2a36]"}`}>{children}</span>;
}

function Score({ acc, target, label = "right" }: { acc: number; target: number; label?: string }) {
  const ok = acc >= target;
  return (
    <div className={`rounded-2xl p-3 text-center font-extrabold ${ok ? "bg-[#e7f7ea] text-[#2c8c45]" : "bg-[#fff0f0] text-[#b04345]"}`} role="status">
      <div className="text-3xl">{Math.round(acc * 100)}%</div>
      <div className="text-sm">
        {label} · goal {Math.round(target * 100)}% {ok ? "✓" : ""}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Data Farm

export function SortLab({ level, onWin, say }: LabProps<SortLevelDef>) {
  const init = level.starter ?? { rules: [], otherwise: level.baskets[0].id };
  const [rules, setRules] = useState<SortRule[]>(init.rules.map((r) => ({ ...r })));
  const [otherwise, setOtherwise] = useState(init.otherwise);
  const [sortBy, setSortBy] = useState<{ col: string; asc: boolean } | null>(null);
  const [result, setResult] = useState<ReturnType<typeof sortScore> | null>(null);
  const basket = (id: string) => level.baskets.find((b) => b.id === id);
  const feat = (id: string) => level.features.find((f) => f.id === id)!;

  const rows = useMemo(() => {
    const list = level.items.map((it, i) => ({ it, i }));
    if (sortBy) list.sort((a, b) => (a.it.f[sortBy.col] - b.it.f[sortBy.col]) * (sortBy.asc ? 1 : -1));
    return list;
  }, [level.items, sortBy]);

  const edit = (fn: (r: SortRule[]) => SortRule[]) => {
    setRules((r) => fn(r.map((x) => ({ ...x }))));
    setResult(null);
  };

  const run = () => {
    const sol = { rules, otherwise };
    const s = sortScore(level.items, sol);
    setResult(s);
    if (s.acc >= level.target) onWin(rules.length <= level.maxRules, Math.round(s.acc * 100));
    else say(`${s.right} of ${level.items.length} in the right basket. Look at the red rows!`);
  };

  const got = (i: number) => (result ? sortItem(level.items[i], { rules, otherwise }) : null);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-[#1d2a36]">Sorting rules</h2>
        <Goal ok={rules.length <= level.maxRules && !!result && result.acc >= level.target}>
          Goal {Math.round(level.target * 100)}% · ★ with ≤ {level.maxRules} rule{level.maxRules > 1 ? "s" : ""}
        </Goal>
      </div>

      <div className="space-y-2">
        {rules.map((r, i) => {
          const f = feat(r.feat);
          return (
            <div key={i} className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-white p-2 text-sm font-extrabold text-[#1d2a36] shadow-sm">
              <span className="rounded-lg bg-[#16a2b8] px-2 py-1 text-white">If</span>
              <select
                value={r.feat}
                onChange={(e) => edit((rs) => ((rs[i].feat = e.target.value), (rs[i].val = feat(e.target.value).min), rs))}
                className="rounded-lg bg-[#eef2f6] px-1 py-1"
                aria-label="Column"
              >
                {level.features.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.label}
                  </option>
                ))}
              </select>
              <button type="button" onClick={() => edit((rs) => ((rs[i].op = rs[i].op === ">" ? "<" : ">"), rs))} className="h-8 w-8 rounded-lg bg-[#1d2a36] text-white" aria-label="Switch more than / less than">
                {r.op}
              </button>
              <button type="button" onClick={() => edit((rs) => ((rs[i].val = Math.max(f.min, +(rs[i].val - f.step).toFixed(2))), rs))} className="h-8 w-8 rounded-lg bg-[#eef2f6]" aria-label="Smaller">
                −
              </button>
              <span className="min-w-12 text-center tabular-nums">
                {r.val}
                <span className="text-xs text-[#6b7a88]"> {f.unit}</span>
              </span>
              <button type="button" onClick={() => edit((rs) => ((rs[i].val = Math.min(f.max, +(rs[i].val + f.step).toFixed(2))), rs))} className="h-8 w-8 rounded-lg bg-[#eef2f6]" aria-label="Bigger">
                +
              </button>
              <span>→</span>
              <select value={r.basket} onChange={(e) => edit((rs) => ((rs[i].basket = e.target.value), rs))} className="rounded-lg bg-[#eef2f6] px-1 py-1" aria-label="Basket">
                {level.baskets.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.emoji} {b.label}
                  </option>
                ))}
              </select>
              <button type="button" onClick={() => edit((rs) => rs.filter((_, j) => j !== i))} className="ml-auto h-8 w-8 rounded-lg bg-[#eef2f6] text-[#6b7a88]" aria-label="Remove rule">
                ×
              </button>
            </div>
          );
        })}
        {rules.length < 5 && (
          <button
            type="button"
            onClick={() => edit((rs) => [...rs, { feat: level.features[0].id, op: ">", val: level.features[0].min, basket: level.baskets[0].id }])}
            className="w-full rounded-2xl border-2 border-dashed border-[#16a2b8] p-2 text-sm font-extrabold text-[#0b7285]"
          >
            + Add a rule
          </button>
        )}
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-white p-2 text-sm font-extrabold text-[#1d2a36] shadow-sm">
          <span className="rounded-lg bg-[#6b7a88] px-2 py-1 text-white">Otherwise</span>→
          <select
            value={otherwise}
            onChange={(e) => {
              setOtherwise(e.target.value);
              setResult(null);
            }}
            className="rounded-lg bg-[#eef2f6] px-1 py-1"
            aria-label="Otherwise basket"
          >
            {level.baskets.map((b) => (
              <option key={b.id} value={b.id}>
                {b.emoji} {b.label}
              </option>
            ))}
          </select>
        </div>
        <p className="text-xs font-bold text-[#6b7a88]">Nano checks the rules from the top. The first rule that fits wins.</p>
      </div>

      <button type="button" onClick={run} className={goBtn}>
        ▶ Sort the harvest
      </button>
      {result && <Score acc={result.acc} target={level.target} label={`${result.right} of ${level.items.length} right`} />}

      <div className="overflow-x-auto rounded-2xl bg-white shadow-inner">
        <table className="w-full text-left text-sm">
          <caption className="p-2 text-left text-xs font-extrabold uppercase text-[#6b7a88]">Data table · tap a column to sort</caption>
          <thead>
            <tr className="bg-[#eef2f6] text-[#1d2a36]">
              <th className="p-2">Item</th>
              {level.features.map((f) => (
                <th key={f.id} className="p-0">
                  <button
                    type="button"
                    onClick={() => setSortBy((s) => ({ col: f.id, asc: s?.col === f.id ? !s.asc : true }))}
                    className="w-full p-2 text-left font-extrabold"
                    aria-label={`Sort by ${f.label}`}
                  >
                    {f.label}
                    {sortBy?.col === f.id ? (sortBy.asc ? " ▲" : " ▼") : " ↕"}
                  </button>
                </th>
              ))}
              <th className="p-2">Basket</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ it, i }) => {
              const g = got(i);
              const right = g === it.truth;
              return (
                <tr key={i} className={`border-t border-[#eef2f6] ${g === null ? "" : right ? "bg-[#f1fbf3]" : "bg-[#fff0f0]"}`}>
                  <td className="p-2 font-bold">
                    {it.emoji} {it.name}
                  </td>
                  {level.features.map((f) => (
                    <td key={f.id} className="p-2 tabular-nums">
                      {it.f[f.id]}
                    </td>
                  ))}
                  <td className="p-2 font-bold">
                    {g === null ? (
                      <span className="text-[#8a97a4]">should be {basket(it.truth)?.emoji}</span>
                    ) : (
                      <span>
                        {basket(g)?.emoji} {right ? "✓" : `✗ (${basket(it.truth)?.emoji})`}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Training Hall

export function TrainLab({ level, onWin, say }: LabProps<TrainLevelDef>) {
  const [cls, setCls] = useState(level.classes[0].id);
  const [base, setBase] = useState<Pt[]>(level.start.map((p) => ({ ...p })));
  const [added, setAdded] = useState<Pt[]>([]);
  const [tested, setTested] = useState<{ test: ReturnType<typeof knnScore>; exam?: number } | null>(null);
  const all = useMemo(() => [...base, ...added], [base, added]);
  const color = (c: string) => level.classes.find((x) => x.id === c)?.color ?? "#999";
  const S = 300;
  const px = (v: number) => (v / 10) * S;

  const shade = useMemo(() => {
    const cells: Array<{ x: number; y: number; c: string | null }> = [];
    for (let gx = 0; gx < 20; gx++) for (let gy = 0; gy < 20; gy++) cells.push({ x: gx, y: gy, c: knnPredict({ x: gx * 0.5 + 0.25, y: gy * 0.5 + 0.25 }, all, level.k) });
    return cells;
  }, [all, level.k]);

  const tap = (e: React.MouseEvent<SVGGElement>) => {
    const svg = e.currentTarget.ownerSVGElement;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const x = Math.round((pt.x / S) * 10 * 2) / 2;
    const y = Math.round((1 - pt.y / S) * 10 * 2) / 2;
    const near = (p: Pt) => Math.hypot(p.x - x, p.y - y) < 0.4;
    setTested(null);
    const own = added.findIndex(near);
    if (own >= 0) return setAdded((a) => a.filter((_, i) => i !== own));
    const b = base.findIndex(near);
    if (b >= 0) {
      if (!level.canRelabel) return say("That's one of Nano's examples. Add yours somewhere else!");
      const ids = level.classes.map((c) => c.id);
      return setBase((bs) => bs.map((p, i) => (i === b ? { ...p, c: ids[(ids.indexOf(p.c) + 1) % ids.length] } : p)));
    }
    if (x < 0 || x > 10 || y < 0 || y > 10) return;
    setAdded((a) => [...a, { x, y, c: cls }]);
  };

  const test = () => {
    const t = knnScore(level.test, all, level.k);
    const exam = level.exam ? knnScore(level.exam, all, level.k).acc : undefined;
    setTested({ test: t, exam });
    const pass = t.acc >= level.target && (exam === undefined || exam >= level.target);
    if (pass) onWin(added.length <= level.maxAdd, Math.round((exam ?? t.acc) * 100));
    else if (t.acc >= level.target && exam !== undefined) say("Great on the test set, but the secret exam is lower. Cover more of the chart!");
    else say(`Nano got ${t.right} of ${level.test.length} right. Look at the red rings!`);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-[#1d2a36]">Teach Nano</h2>
        <Goal ok={added.length <= level.maxAdd}>
          Added {added.length} · ★ with ≤ {level.maxAdd}
        </Goal>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Example type">
        {level.classes.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCls(c.id)}
            aria-pressed={cls === c.id}
            className={`flex min-h-11 items-center gap-2 rounded-2xl px-3 text-sm font-extrabold shadow ${cls === c.id ? "bg-[#1d2a36] text-white" : "bg-white text-[#1d2a36]"}`}
          >
            <span className="h-4 w-4 rounded-full" style={{ background: c.color }} />
            Add {c.label}
          </button>
        ))}
      </div>
      <div className="rounded-2xl bg-white p-2 shadow-inner">
        <svg viewBox={`-28 -8 ${S + 36} ${S + 36}`} className="w-full touch-manipulation" role="img" aria-label={`Chart: ${level.axes.x} across, ${level.axes.y} up`}>
          <g onClick={tap} style={{ cursor: "crosshair" }}>
            <rect x={0} y={0} width={S} height={S} fill="#f7f9fb" />
            {shade.map((c, i) =>
              c.c ? <rect key={i} x={px(c.x * 0.5)} y={S - px(c.y * 0.5 + 0.5)} width={px(0.5)} height={px(0.5)} fill={color(c.c)} opacity={0.16} /> : null,
            )}
            {[0, 2, 4, 6, 8, 10].map((v) => (
              <g key={v}>
                <line x1={px(v)} y1={0} x2={px(v)} y2={S} stroke="#dde4ea" />
                <line x1={0} y1={S - px(v)} x2={S} y2={S - px(v)} stroke="#dde4ea" />
                <text x={px(v)} y={S + 14} fontSize={10} textAnchor="middle" fill="#6b7a88">
                  {v}
                </text>
                <text x={-6} y={S - px(v) + 3} fontSize={10} textAnchor="end" fill="#6b7a88">
                  {v}
                </text>
              </g>
            ))}
            {tested?.test.results.map((r, i) => (
              <g key={`t${i}`}>
                <circle cx={px(r.p.x)} cy={S - px(r.p.y)} r={5} fill="white" stroke={color(r.p.c)} strokeWidth={2.5} />
                {r.got !== r.p.c && <circle cx={px(r.p.x)} cy={S - px(r.p.y)} r={9} fill="none" stroke="#e5383b" strokeWidth={2} />}
              </g>
            ))}
            {base.map((p, i) => (
              <circle key={`b${i}`} cx={px(p.x)} cy={S - px(p.y)} r={7} fill={color(p.c)} stroke="#1d2a36" strokeWidth={1.5} />
            ))}
            {added.map((p, i) => (
              <rect key={`a${i}`} x={px(p.x) - 7} y={S - px(p.y) - 7} width={14} height={14} rx={3} fill={color(p.c)} stroke="#ffffff" strokeWidth={2} />
            ))}
          </g>
          <text x={S / 2} y={S + 27} fontSize={11} fontWeight={800} textAnchor="middle" fill="#1d2a36">
            {level.axes.x} →
          </text>
          <text x={-20} y={S / 2} fontSize={11} fontWeight={800} textAnchor="middle" fill="#1d2a36" transform={`rotate(-90 -20 ${S / 2})`}>
            {level.axes.y} →
          </text>
        </svg>
        <p className="px-1 text-xs font-bold text-[#6b7a88]">
          Circles = Nano&apos;s examples{level.canRelabel ? " (tap one to change its label)" : ""}. Squares = yours (tap to remove). The shading shows what Nano would guess.
          {tested && " White dots = test fruit, red ring = Nano was wrong."}
        </p>
      </div>
      <button type="button" onClick={test} className={goBtn}>
        ▶ Test Nano
      </button>
      {tested && <Score acc={tested.test.acc} target={level.target} label={`test set: ${tested.test.right} of ${level.test.length}`} />}
      {tested?.exam !== undefined && <Score acc={tested.exam} target={level.target} label="secret exam (never seen before)" />}
      <button
        type="button"
        onClick={() => {
          setAdded([]);
          setBase(level.start.map((p) => ({ ...p })));
          setTested(null);
        }}
        className={`${btn} bg-white text-[#6b7a88]`}
      >
        Start again
      </button>
    </div>
  );
}

// ---------------------------------------------------------------- Reward Maze

export function RewardLab({
  level,
  onWin,
  say,
  playPath,
}: LabProps<RewardLevelDef> & { playPath: (path: Array<[number, number]>, end: string) => Promise<void> }) {
  const maze = useMemo(() => parseMaze(level.maze), [level.maze]);
  const [rw, setRw] = useState<Rewards>({ ...level.start });
  const [brain, setBrain] = useState(() => freshQ(maze));
  const [path, setPath] = useState<Array<[number, number]> | null>(null);
  const [busy, setBusy] = useState(false);

  const train = (n: number) => {
    setBrain((b) => trainQ(maze, b, rw, n).st);
    setPath(null);
  };
  const setReward = (k: keyof Rewards, v: number) => {
    setRw((r) => ({ ...r, [k]: v }));
    setBrain(freshQ(maze));
    setPath(null);
  };
  const testRun = async () => {
    if (busy) return;
    if (brain.episodes === 0) return say("Nano hasn't practised yet. Press Train first!");
    const t = testQ(maze, brain, rw, level.maxSteps);
    setPath(t.path);
    setBusy(true);
    await playPath(t.path, t.end);
    setBusy(false);
    if (t.end === "flag") onWin(brain.episodes <= level.maxEpisodes, 100);
    else say(t.end === "lava" ? "Ouch, lava! Nano needs more practice or better rewards." : "Nano got lost and ran out of steps. Train more, or change the rewards.");
  };

  let vmax = 0.001;
  let vmin = 0;
  for (let y = 0; y < maze.h; y++)
    for (let x = 0; x < maze.w; x++) {
      const v = qValue(brain, x, y);
      vmax = Math.max(vmax, v);
      vmin = Math.min(vmin, v);
    }
  const onPath = (x: number, y: number) => path?.some(([px, py]) => px === x && py === y);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-[#1d2a36]">Train Nano with rewards</h2>
        <Goal ok={brain.episodes > 0 && brain.episodes <= level.maxEpisodes}>
          Tries {brain.episodes} · ★ in ≤ {level.maxEpisodes}
        </Goal>
      </div>
      <div className="space-y-2 rounded-2xl bg-white p-3 shadow-sm">
        {level.sliders.map((s) => (
          <label key={s.id} className="flex items-center gap-2 text-sm font-extrabold text-[#1d2a36]">
            <span className="w-28 shrink-0">{s.label}</span>
            <input
              type="range"
              min={s.min}
              max={s.max}
              step={1}
              value={rw[s.id]}
              disabled={busy}
              onChange={(e) => setReward(s.id, Number(e.target.value))}
              className="flex-1 accent-[#7c4dff]"
            />
            <span className={`w-10 text-right tabular-nums ${rw[s.id] > 0 ? "text-[#2c8c45]" : rw[s.id] < 0 ? "text-[#b04345]" : ""}`}>
              {rw[s.id] > 0 ? `+${rw[s.id]}` : rw[s.id]}
            </span>
          </label>
        ))}
        <p className="text-xs font-bold text-[#6b7a88]">Changing a reward wipes Nano&apos;s memory, so it learns again from zero.</p>
      </div>

      <div className="mx-auto grid gap-0.5 rounded-xl bg-[#1d2a36] p-1" style={{ gridTemplateColumns: `repeat(${maze.w}, minmax(0, 2.2rem))` }} aria-label="Maze heatmap">
        {level.maze.map((row, y) =>
          [...row].map((c, x) => {
            const v = qValue(brain, x, y);
            const heat = c === "#" ? "#3a4452" : v >= 0 ? `rgba(67,196,99,${Math.min(1, v / vmax) * 0.85 + 0.1})` : `rgba(229,56,59,${Math.min(1, v / vmin) * 0.7 + 0.1})`;
            const icon = c === "S" ? "🤖" : c === "F" ? "🚩" : c === "X" ? "🔥" : c === "c" ? "🪙" : c === "#" ? "" : brain.episodes ? qArrow(brain, x, y) : "";
            return (
              <div
                key={`${x},${y}`}
                className={`flex aspect-square items-center justify-center rounded text-sm font-extrabold text-[#1d2a36] ${onPath(x, y) && c !== "#" ? "ring-2 ring-[#ffd23f]" : ""}`}
                style={{ background: c === "X" ? "#ff7a1f" : heat }}
              >
                {icon}
              </div>
            );
          }),
        )}
      </div>
      <p className="text-center text-xs font-bold text-[#6b7a88]">Green = Nano expects good rewards there · arrows = Nano&apos;s best move</p>

      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => train(10)} className={`${btn} flex-1 bg-[#7c4dff] text-white`}>
          Train +10 tries
        </button>
        <button type="button" disabled={busy} onClick={() => train(50)} className={`${btn} flex-1 bg-[#5530c4] text-white`}>
          Train +50 tries
        </button>
      </div>
      <button type="button" disabled={busy} onClick={testRun} className={goBtn}>
        ▶ Test run
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          setBrain(freshQ(maze));
          setPath(null);
        }}
        className={`${btn} bg-white text-[#6b7a88]`}
      >
        Reset Nano&apos;s memory
      </button>
    </div>
  );
}

// ---------------------------------------------------------------- Chatty Harbor

export function ChatLab({ level, onWin, say }: LabProps<ChatLevelDef>) {
  const [kw, setKw] = useState<Record<string, string[]>>(() => Object.fromEntries(level.intents.map((i) => [i.id, [...(level.start[i.id] ?? [])]])));
  const [pick, setPick] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [result, setResult] = useState<ReturnType<typeof chatScore> | null>(null);
  const ids = level.intents.map((i) => i.id);
  const fallback = level.intents[level.intents.length - 1];
  const bank = useMemo(() => [...new Set(level.train.flatMap((m) => tokens(m.text)))].sort(), [level.train]);
  const label = (id: string) => level.intents.find((i) => i.id === id)?.label ?? id;
  const total = wordCount(kw);

  const addWord = (intent: string, w: string) => {
    const word = tokens(w).join(" ");
    if (!word) return;
    setKw((k) => (k[intent].includes(word) ? k : { ...k, [intent]: [...k[intent], word] }));
    setPick(null);
    setTyped("");
    setResult(null);
  };
  const removeWord = (intent: string, w: string) => {
    setKw((k) => ({ ...k, [intent]: k[intent].filter((x) => x !== w) }));
    setResult(null);
  };
  const test = () => {
    const s = chatScore(level.test, ids, kw);
    setResult(s);
    if (s.acc >= level.target) onWin(total <= level.maxWords, Math.round(s.acc * 100));
    else say(`Nano understood ${s.right} of ${level.test.length} customers. Check the red ones!`);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-[#1d2a36]">Nano&apos;s chat rules</h2>
        <Goal ok={total <= level.maxWords}>
          {total} keywords · ★ with ≤ {level.maxWords}
        </Goal>
      </div>

      <div className="rounded-2xl bg-white p-2 shadow-sm">
        <div className="px-1 text-xs font-extrabold uppercase text-[#6b7a88]">Word bank · tap a word, then tap where it goes</div>
        <div className="mt-1 flex max-h-28 flex-wrap gap-1 overflow-y-auto">
          {bank.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setPick(pick === w ? null : w)}
              aria-pressed={pick === w}
              className={`rounded-lg px-2 py-1 text-sm font-bold ${pick === w ? "bg-[#7c4dff] text-white" : "bg-[#eef2f6] text-[#1d2a36]"}`}
            >
              {w}
            </button>
          ))}
        </div>
        <div className="mt-2 flex gap-1">
          <input
            value={typed}
            onChange={(e) => {
              setTyped(e.target.value);
              setPick(e.target.value.trim() ? e.target.value.trim().toLowerCase() : null);
            }}
            placeholder="or type a word"
            className="min-h-10 flex-1 rounded-xl bg-[#eef2f6] px-3 text-sm font-bold"
            aria-label="Type a keyword"
            maxLength={24}
          />
        </div>
      </div>

      <div className="space-y-2">
        {level.intents.slice(0, -1).map((it) => (
          <div key={it.id} className="rounded-2xl bg-white p-2 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-extrabold text-[#5530c4]">{it.label}</span>
              {pick && (
                <button type="button" onClick={() => addWord(it.id, pick)} className="rounded-lg bg-[#7c4dff] px-2 py-1 text-xs font-extrabold text-white">
                  + add “{pick}”
                </button>
              )}
            </div>
            <div className="mt-1 flex flex-wrap gap-1">
              {kw[it.id].length === 0 && <span className="text-xs font-bold text-[#8a97a4]">No keywords yet</span>}
              {kw[it.id].map((w) => (
                <button key={w} type="button" onClick={() => removeWord(it.id, w)} className="rounded-lg bg-[#f0ebff] px-2 py-0.5 text-sm font-bold text-[#5530c4]" aria-label={`Remove ${w}`}>
                  {w} ×
                </button>
              ))}
            </div>
            <div className="mt-1 text-xs font-bold text-[#6b7a88]">Nano says: “{it.reply}”</div>
          </div>
        ))}
        <div className="rounded-2xl bg-[#eef2f6] p-2 text-xs font-bold text-[#6b7a88]">
          No keyword matches → <b>{fallback.label}</b>: “{fallback.reply}”
        </div>
      </div>

      <details className="rounded-2xl bg-white p-2 shadow-sm">
        <summary className="cursor-pointer text-sm font-extrabold text-[#1d2a36]">Practice messages ({level.train.length})</summary>
        <ul className="mt-1 space-y-1 text-sm">
          {level.train.map((m, i) => {
            const c = classify(m.text, ids, kw).intent;
            return (
              <li key={i} className={`rounded-lg px-2 py-1 font-bold ${c === m.intent ? "bg-[#f1fbf3]" : "bg-[#fff0f0]"}`}>
                “{m.text}” <span className="text-xs text-[#6b7a88]">→ {label(c)} {c === m.intent ? "✓" : `✗ (should be ${label(m.intent)})`}</span>
              </li>
            );
          })}
        </ul>
      </details>

      <button type="button" onClick={test} className={goBtn}>
        ▶ Open the stall (test)
      </button>
      {result && (
        <>
          <Score acc={result.acc} target={level.target} label={`${result.right} of ${level.test.length} customers`} />
          <ul className="space-y-1 text-sm">
            {result.results.map((r, i) => (
              <li key={i} className={`rounded-lg px-2 py-1 font-bold ${r.intent === r.m.intent ? "bg-[#f1fbf3]" : "bg-[#fff0f0]"}`}>
                🧑 “{r.m.text}”
                <br />
                🤖 <span className="text-[#5530c4]">{level.intents.find((x) => x.id === r.intent)?.reply}</span> {r.intent === r.m.intent ? "✓" : `✗ (wanted ${label(r.m.intent)})`}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
