"use client";

// Mini-games menu and the five games. Short rounds, no punishing timers: running out or finishing early both
// end in a friendly result, and "Play again" starts a new game at once. Sounds go through sfx() (mute toggle respected).
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { sfx } from "@/lib/botopia/sound";
import { tx, useGameLang, type Lang } from "@/lib/botopia/lang";
import {
  MINI_GAMES,
  ROUNDS,
  type BinaryRound,
  type Dir,
  type Level,
  type MiniId,
  type MiniResult,
  type OrderRound,
  type PatternRound,
  type RouteRound,
  applyMiniResult,
  binaryValue,
  bugParams,
  genBinary,
  genOrder,
  genPattern,
  genRoute,
  levelFromGrade,
  makeRng,
  miniById,
  orderCorrect,
  percentOf,
  roundPoints,
  runRoute,
  starsOf,
} from "@/lib/botopia/minigames";
import { StarRow, useBotopiaSave } from "./ui";

const seedNow = () => (Math.random() * 4294967296) >>> 0;

const BTN = "inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl px-5 text-lg font-extrabold shadow active:scale-95";

/** A small "play a mini-game" link for other screens. */
export function MiniGameButton({ className = "" }: { className?: string }) {
  const lang = useGameLang();
  return (
    <Link href="/botopia/minigames" className={`inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[#7c5cff] px-4 font-extrabold text-white shadow active:scale-95 ${className}`}>
      <span aria-hidden>🎮</span>
      {tx(lang, "เล่นมินิเกม", "Play a mini-game")}
    </Link>
  );
}

/** Round bookkeeping shared by the round-based games: finish(tries) after each solved round. */
function useRounds(total: number, onDone: (percent: number) => void) {
  const [r, setR] = useState(0);
  const points = useRef<number[]>([]);
  const done = useRef(false);
  const finish = (tries: number) => {
    points.current.push(roundPoints(tries));
    if (r + 1 >= total) {
      if (!done.current) {
        done.current = true;
        onDone(percentOf(points.current, total));
      }
    } else setR(r + 1);
  };
  return { r, finish };
}

const Banner = ({ text, good }: { text: string; good?: boolean }) => (
  <p aria-live="polite" className={`min-h-8 text-center text-xl font-extrabold ${good ? "text-[#1f9d55]" : "text-[#c2410c]"}`}>
    {text}
  </p>
);

// ---------- 1. Bug Catch

function BugCatch({ level, lang, onDone }: GameProps) {
  const { bugs, stayMs } = bugParams(level);
  const [i, setI] = useState(0);
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [hit, setHit] = useState(false);
  const caught = useRef(0);
  const [shown, setShown] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  const done = useRef(false);

  useEffect(() => {
    if (i >= bugs) {
      if (!done.current) {
        done.current = true;
        onDone(percentOf([caught.current], bugs));
      }
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPos({ x: 10 + Math.random() * 80, y: 12 + Math.random() * 72 });
    setHit(false);
    timer.current = window.setTimeout(() => setI(i + 1), stayMs);
    return () => window.clearTimeout(timer.current);
  }, [i, bugs, stayMs, onDone]);

  const tap = () => {
    if (hit || i >= bugs) return;
    setHit(true);
    caught.current += 1;
    setShown(caught.current);
    sfx("correct");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setI(i + 1), 350);
  };

  return (
    <div>
      <p className="mb-2 text-center text-lg font-extrabold text-[#1d2a36]">
        {tx(lang, `จับได้ ${shown} ตัว`, `Caught ${shown}`)} · {Math.min(i + 1, bugs)}/{bugs}
      </p>
      <div className="relative h-[55vh] min-h-72 overflow-hidden rounded-3xl bg-[#bfe8a8] shadow-inner">
        {i < bugs && (
          <button
            key={i}
            type="button"
            onClick={tap}
            aria-label={tx(lang, "แมลง", "Bug")}
            className="absolute flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-5xl transition-transform active:scale-90"
            style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: `translate(-50%,-50%) scale(${hit ? 1.4 : 1})`, opacity: hit ? 0.4 : 1 }}
          >
            {hit ? "✨" : "🐞"}
          </button>
        )}
      </div>
    </div>
  );
}

// ---------- 2. Order Up

function OrderUp({ level, lang, onDone }: GameProps) {
  const [rounds] = useState<OrderRound[]>(() => {
    const rng = makeRng(seedNow());
    const out: OrderRound[] = [];
    for (let i = 0; i < ROUNDS.order; i++) out.push(genOrder(level, rng, out[i - 1]?.story.id));
    return out;
  });
  const { r, finish } = useRounds(ROUNDS.order, onDone);
  const round = rounds[r];
  const [placed, setPlaced] = useState<number[]>([]);
  const [tries, setTries] = useState(1);
  const [msg, setMsg] = useState<{ t: string; good: boolean } | null>(null);

  const full = placed.length === round.steps.length;
  const check = () => {
    if (orderCorrect(round, placed)) {
      sfx("correct");
      setMsg({ t: tx(lang, "เก่งมาก!", "Great job!"), good: true });
      window.setTimeout(() => {
        setPlaced([]);
        setMsg(null);
        const t = tries;
        setTries(1);
        finish(t);
      }, 900);
    } else {
      sfx("oops");
      setTries(tries + 1);
      setMsg({ t: tx(lang, "เกือบแล้ว ลองสลับดูนะ", "Almost! Try moving some steps."), good: false });
    }
  };

  const card = (idx: number, onClick: () => void, big?: boolean) => (
    <button key={idx} type="button" onClick={onClick} className={`flex min-h-16 items-center gap-3 rounded-2xl bg-white px-4 text-left font-bold text-[#1d2a36] shadow active:scale-95 ${big ? "text-lg" : ""}`}>
      <span className="text-4xl" aria-hidden>
        {round.steps[idx].emoji}
      </span>
      {tx(lang, round.steps[idx].th, round.steps[idx].en)}
    </button>
  );

  return (
    <div className="mx-auto max-w-xl">
      <h2 className="text-center text-xl font-extrabold text-[#1d2a36]">
        {round.story.title[lang]} · {r + 1}/{ROUNDS.order}
      </h2>
      <p className="mt-1 text-center font-bold text-[#6b7a88]">{tx(lang, "แตะรูปตามลำดับ ก่อน → หลัง", "Tap the steps in order, first to last")}</p>
      <ol className="mt-3 grid gap-2">
        {round.steps.map((_, slot) => (
          <li key={slot} className="flex items-center gap-2">
            <span className="w-8 text-center text-xl font-extrabold text-[#7c5cff]">{slot + 1}</span>
            {placed[slot] !== undefined ? (
              <div className="flex-1">{card(placed[slot], () => setPlaced(placed.filter((_, k) => k !== slot)))}</div>
            ) : (
              <div className="min-h-16 flex-1 rounded-2xl border-4 border-dashed border-[#c9d3dd]" />
            )}
          </li>
        ))}
      </ol>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">{round.shown.filter((i) => !placed.includes(i)).map((i) => card(i, () => { sfx("tap"); setMsg(null); setPlaced([...placed, i]); }, true))}</div>
      <div className="mt-3">{msg && <Banner text={msg.t} good={msg.good} />}</div>
      {full && !msg?.good && (
        <div className="mt-2 flex justify-center">
          <button type="button" onClick={check} className={`${BTN} bg-[#1f9d55] text-white`}>
            ✅ {tx(lang, "ตรวจดู", "Check")}
          </button>
        </div>
      )}
    </div>
  );
}

// ---------- 3. Pattern Parade

function PatternParade({ level, lang, onDone }: GameProps) {
  const [rounds] = useState<PatternRound[]>(() => {
    const rng = makeRng(seedNow());
    return Array.from({ length: ROUNDS.pattern }, () => genPattern(level, rng));
  });
  const { r, finish } = useRounds(ROUNDS.pattern, onDone);
  const round = rounds[r];
  const [wrong, setWrong] = useState<string[]>([]);
  const [ok, setOk] = useState(false);

  const pick = (o: string) => {
    if (ok || wrong.includes(o)) return;
    if (o === round.answer) {
      sfx("correct");
      setOk(true);
      window.setTimeout(() => {
        const t = wrong.length + 1;
        setWrong([]);
        setOk(false);
        finish(t);
      }, 800);
    } else {
      sfx("oops");
      setWrong([...wrong, o]);
    }
  };

  return (
    <div className="mx-auto max-w-2xl text-center">
      <h2 className="text-xl font-extrabold text-[#1d2a36]">
        {tx(lang, "อะไรมาต่อ?", "What comes next?")} · {r + 1}/{ROUNDS.pattern}
      </h2>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 rounded-3xl bg-white p-4 shadow">
        {round.seq.map((e, i) => (
          <span key={i} className="text-5xl" aria-hidden>
            {e}
          </span>
        ))}
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl border-4 border-dashed border-[#7c5cff] text-4xl" aria-label={tx(lang, "ช่องว่าง", "blank")}>
          {ok ? round.answer : "?"}
        </span>
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        {round.options.map((o) => (
          <button key={o} type="button" disabled={wrong.includes(o)} onClick={() => pick(o)} className={`h-20 w-20 rounded-2xl bg-white text-5xl shadow active:scale-90 ${wrong.includes(o) ? "opacity-30" : ""}`}>
            {o}
          </button>
        ))}
      </div>
      <Banner good={ok} text={ok ? tx(lang, "ถูกต้อง!", "Yes!") : wrong.length ? tx(lang, "ลองดูลายอีกที", "Look at the pattern again") : ""} />
    </div>
  );
}

// ---------- 4. Binary Lamps

function BinaryLamps({ level, lang, onDone }: GameProps) {
  const [rounds] = useState<BinaryRound[]>(() => {
    const rng = makeRng(seedNow());
    const out: BinaryRound[] = [];
    for (let i = 0; i < ROUNDS.binary; i++) out.push(genBinary(level, rng, out[i - 1]?.target));
    return out;
  });
  const { r, finish } = useRounds(ROUNDS.binary, onDone);
  const round = rounds[r];
  const [on, setOn] = useState<boolean[]>(() => Array(round.lamps).fill(false));
  const [tries, setTries] = useState(1);
  const [msg, setMsg] = useState<{ t: string; good: boolean } | null>(null);
  const sum = binaryValue(round.values, on);

  const check = () => {
    if (sum === round.target) {
      sfx("correct");
      setMsg({ t: tx(lang, "สว่างไสว!", "Bright!"), good: true });
      window.setTimeout(() => {
        const t = tries;
        setTries(1);
        setMsg(null);
        const next = rounds[r + 1];
        setOn(Array(next ? next.lamps : round.lamps).fill(false));
        finish(t);
      }, 900);
    } else {
      sfx("oops");
      setTries(tries + 1);
      setMsg({ t: tx(lang, "ยังไม่ใช่ ลองเปิด-ปิดโคมอื่นดู", "Not yet. Try other lamps."), good: false });
    }
  };

  return (
    <div className="mx-auto max-w-xl text-center">
      <h2 className="text-xl font-extrabold text-[#1d2a36]">
        {tx(lang, "ทำเลขนี้ให้ได้", "Make this number")} · {r + 1}/{ROUNDS.binary}
      </h2>
      <div className="mx-auto mt-2 w-40 rounded-3xl bg-white py-3 text-6xl font-extrabold text-[#7c5cff] shadow">{round.target}</div>
      <p className="mt-2 font-bold text-[#6b7a88]">{tx(lang, "โคมไฟแต่ละดวงมีค่า แตะเพื่อเปิด/ปิด แล้วรวมค่าที่สว่าง", "Each lamp has a value. Tap to switch it, then add up the lit ones.")}</p>
      <div className="mt-4 flex justify-center gap-2">
        {round.values.map((v, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={on[i]}
            onClick={() => {
              sfx("tap");
              setMsg(null);
              setOn(on.map((x, k) => (k === i ? !x : x)));
            }}
            className={`flex min-h-32 w-16 flex-col items-center justify-center gap-1 rounded-2xl shadow active:scale-95 sm:w-20 ${on[i] ? "bg-[#ffe27a]" : "bg-[#dfe6ee]"}`}
          >
            <span className={`text-4xl ${on[i] ? "" : "opacity-40 grayscale"}`} aria-hidden>
              💡
            </span>
            <span className="text-2xl font-extrabold text-[#1d2a36]">{v}</span>
            <span className="text-sm font-bold text-[#6b7a88]">{on[i] ? tx(lang, "เปิด", "ON") : tx(lang, "ปิด", "OFF")}</span>
          </button>
        ))}
      </div>
      {level < 2 && <p className="mt-3 text-xl font-extrabold text-[#1d2a36]">= {sum}</p>}
      <div className="mt-2">{msg && <Banner text={msg.t} good={msg.good} />}</div>
      <button type="button" onClick={check} className={`${BTN} mt-2 bg-[#1f9d55] text-white`}>
        ✅ {tx(lang, "ตรวจดู", "Check")}
      </button>
    </div>
  );
}

// ---------- 5. Robot Route

const ARROW: Record<Dir, string> = { U: "⬆️", D: "⬇️", L: "⬅️", R: "➡️" };
const ARROW_NAME: Record<Dir, [string, string]> = { U: ["ขึ้น", "Up"], D: ["ลง", "Down"], L: ["ซ้าย", "Left"], R: ["ขวา", "Right"] };

function RobotRoute({ level, lang, onDone }: GameProps) {
  const [rounds] = useState<RouteRound[]>(() => {
    const rng = makeRng(seedNow());
    return Array.from({ length: ROUNDS.route }, () => genRoute(level, rng));
  });
  const { r, finish } = useRounds(ROUNDS.route, onDone);
  const round = rounds[r];
  const [moves, setMoves] = useState<Dir[]>([]);
  const [tries, setTries] = useState(1);
  const [run, setRun] = useState<ReturnType<typeof runRoute> | null>(null);
  const [step, setStep] = useState(0);
  const [msg, setMsg] = useState<{ t: string; good: boolean } | null>(null);

  // walk the robot along the path one cell at a time, then say how it went
  useEffect(() => {
    if (!run) return;
    const t = window.setTimeout(() => {
      if (step < run.path.length - 1) {
        sfx("nanoStep");
        setStep(step + 1);
        return;
      }
      if (run.status === "flag") {
        sfx("flag");
        setMsg({ t: tx(lang, "ถึงธงแล้ว!", "You reached the flag!"), good: true });
        window.setTimeout(() => {
          const tr = tries;
          setTries(1);
          setMoves([]);
          setRun(null);
          setStep(0);
          setMsg(null);
          finish(tr);
        }, 1000);
      } else {
        sfx("nanoBump");
        setTries(tries + 1);
        setMsg({ t: run.status === "bump" ? tx(lang, "ชนแล้ว! ลองเปลี่ยนลูกศรดู", "Bump! Try different arrows.") : tx(lang, "ยังไม่ถึงธง ต่อลูกศรเพิ่มได้นะ", "Not at the flag yet. Add more arrows."), good: false });
        window.setTimeout(() => {
          setRun(null);
          setStep(0);
        }, 700);
      }
    }, 380);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, step]);

  const robot = run ? run.path[Math.min(step, run.path.length - 1)] : round.start;
  const busy = run !== null;
  const cells = [];
  for (let y = 0; y < round.size; y++)
    for (let x = 0; x < round.size; x++) {
      const rock = round.rocks.some((c) => c.x === x && c.y === y);
      const isFlag = round.flag.x === x && round.flag.y === y;
      const isBot = robot.x === x && robot.y === y;
      cells.push(
        <div key={`${x},${y}`} className="flex aspect-square items-center justify-center rounded-xl bg-[#e8f6dc] text-4xl">
          {isBot ? "🤖" : rock ? "🪨" : isFlag ? "🚩" : ""}
        </div>,
      );
    }

  return (
    <div className="mx-auto max-w-md text-center">
      <h2 className="text-xl font-extrabold text-[#1d2a36]">
        {tx(lang, "พาหุ่นยนต์ไปที่ธง", "Take the robot to the flag")} · {r + 1}/{ROUNDS.route}
      </h2>
      <div className="mx-auto mt-3 grid max-w-sm gap-1.5 rounded-3xl bg-white p-3 shadow" style={{ gridTemplateColumns: `repeat(${round.size}, minmax(0, 1fr))` }}>
        {cells}
      </div>
      <div className="mt-3 flex min-h-14 flex-wrap items-center justify-center gap-1 rounded-2xl bg-[#eef1f6] p-2" aria-label={tx(lang, "ลูกศรที่วางไว้", "Your arrows")}>
        {moves.length === 0 && <span className="font-bold text-[#6b7a88]">{tx(lang, "แตะลูกศรด้านล่าง", "Tap the arrows below")}</span>}
        {moves.map((m, i) => (
          <span key={i} className="text-3xl" aria-hidden>
            {ARROW[m]}
          </span>
        ))}
      </div>
      <div className="mt-3 flex justify-center gap-2">
        {(Object.keys(ARROW) as Dir[]).map((d) => (
          <button
            key={d}
            type="button"
            disabled={busy || moves.length >= round.maxMoves}
            aria-label={tx(lang, ARROW_NAME[d][0], ARROW_NAME[d][1])}
            onClick={() => {
              sfx("tap");
              setMsg(null);
              setMoves([...moves, d]);
            }}
            className="h-16 w-16 rounded-2xl bg-white text-3xl shadow active:scale-90 disabled:opacity-40"
          >
            {ARROW[d]}
          </button>
        ))}
      </div>
      <div className="mt-3 flex justify-center gap-2">
        <button type="button" disabled={busy || !moves.length} onClick={() => setMoves(moves.slice(0, -1))} className={`${BTN} bg-[#e3e8ef] text-[#1d2a36] disabled:opacity-40`}>
          ↩️ {tx(lang, "ลบ", "Undo")}
        </button>
        <button type="button" disabled={busy || !moves.length} onClick={() => { setMsg(null); setStep(0); setRun(runRoute(round, moves)); }} className={`${BTN} bg-[#1f9d55] text-white disabled:opacity-40`}>
          ▶️ {tx(lang, "ไป!", "Go!")}
        </button>
      </div>
      <p className="mt-1 text-sm font-bold text-[#6b7a88]">{tx(lang, `ใช้ได้สูงสุด ${round.maxMoves} ลูกศร`, `Up to ${round.maxMoves} arrows`)}</p>
      <div className="mt-1">{msg && <Banner text={msg.t} good={msg.good} />}</div>
    </div>
  );
}

// ---------- menu, result and shell

interface GameProps {
  level: Level;
  lang: Lang;
  onDone: (percent: number) => void;
}

const GAMES: Record<MiniId, (p: GameProps) => React.ReactElement> = { bug: BugCatch, order: OrderUp, pattern: PatternParade, binary: BinaryLamps, route: RobotRoute };

const LEVELS: Array<{ lv: Level; emoji: string; th: string; en: string }> = [
  { lv: 0, emoji: "🌱", th: "ง่าย", en: "Easy" },
  { lv: 1, emoji: "🌿", th: "กลาง", en: "Medium" },
  { lv: 2, emoji: "🌳", th: "ท้าทาย", en: "Tricky" },
];

export function MiniGames() {
  const { save, update } = useBotopiaSave();
  const lang = useGameLang();
  const [picked, setPicked] = useState<Level | null>(null);
  const [game, setGame] = useState<MiniId | null>(null);
  const [round, setRound] = useState(0);
  const [result, setResult] = useState<(MiniResult & { percent: number; stars: number }) | null>(null);

  const level: Level = picked ?? levelFromGrade(save?.startGrade);

  const finish = (percent: number) => {
    if (!game) return;
    const stars = starsOf(percent);
    const res = update((s) => applyMiniResult(s, game, percent, stars));
    sfx(stars >= 2 ? "win" : "star");
    setResult({ ...(res ?? { bits: 0, newBest: false, best: percent, plays: 1, capped: false }), percent, stars });
  };

  const start = (id: MiniId) => {
    sfx("tap");
    setGame(id);
    setResult(null);
    setRound((n) => n + 1);
  };

  const Game = game ? GAMES[game] : null;
  const info = game ? miniById(game) : undefined;

  return (
    <div className="min-h-screen bg-[#dff1ff] p-4 pb-10" lang={lang}>
      <div className="mx-auto max-w-3xl">
        <div className="mb-4 flex items-center justify-between gap-2">
          {game ? (
            <button type="button" onClick={() => { setGame(null); setResult(null); }} className={`${BTN} bg-white text-[#1d2a36]`}>
              ← {tx(lang, "เมนูเกม", "Games")}
            </button>
          ) : (
            <Link href="/botopia" className={`${BTN} bg-white text-[#1d2a36]`}>
              ← {tx(lang, "กลับ", "Back")}
            </Link>
          )}
          <h1 className="text-2xl font-extrabold text-[#1d2a36]">🎮 {info ? info.title[lang] : tx(lang, "มินิเกม", "Mini-games")}</h1>
          <span className="w-16" />
        </div>

        {!game && (
          <>
            <p className="mb-2 text-center font-bold text-[#4a5a69]">{tx(lang, "เกมสั้น ๆ 1-2 นาที ใช้สิ่งที่เพิ่งเรียนมา", "Quick 1-2 minute games using what you just learned")}</p>
            <div className="mb-4 flex justify-center gap-2" role="group" aria-label={tx(lang, "ความยาก", "Difficulty")}>
              {LEVELS.map((l) => (
                <button key={l.lv} type="button" aria-pressed={level === l.lv} onClick={() => setPicked(l.lv)} className={`min-h-12 rounded-2xl px-4 font-extrabold shadow ${level === l.lv ? "bg-[#7c5cff] text-white" : "bg-white text-[#1d2a36]"}`}>
                  {l.emoji} {tx(lang, l.th, l.en)}
                </button>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {MINI_GAMES.map((g) => {
                const b = save?.minis?.best?.[g.id];
                return (
                  <button key={g.id} type="button" onClick={() => start(g.id)} className="flex min-h-28 items-center gap-4 rounded-3xl bg-white p-4 text-left shadow active:scale-95">
                    <span className="text-6xl" aria-hidden>
                      {g.emoji}
                    </span>
                    <span className="flex-1">
                      <span className="block text-xl font-extrabold text-[#1d2a36]">{g.title[lang]}</span>
                      <span className="block font-bold text-[#6b7a88]">{g.blurb[lang]}</span>
                      <span className="mt-1 block text-sm font-bold text-[#7c5cff]">
                        {g.skill[lang]} · {tx(lang, `ป.${g.fromGrade}+`, `Grade ${g.fromGrade}+`)}
                        {b ? ` · ${tx(lang, "ดีที่สุด", "Best")} ${b.best}%` : ""}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {game && Game && !result && <Game key={round} level={level} lang={lang} onDone={finish} />}

        {game && result && (
          <div className="mx-auto max-w-md rounded-3xl bg-white p-6 text-center shadow-xl">
            <div className="text-6xl" aria-hidden>
              {result.stars === 3 ? "🏆" : result.stars === 2 ? "🎉" : "👍"}
            </div>
            <h2 className="mt-2 text-2xl font-extrabold text-[#1d2a36]">{result.stars === 3 ? tx(lang, "สุดยอด!", "Amazing!") : result.stars === 2 ? tx(lang, "เก่งมาก!", "Great job!") : tx(lang, "ทำได้ดี! เล่นอีกรอบนะ", "Nice try! Play again?")}</h2>
            <div className="mt-2">
              <StarRow n={result.stars} size={44} />
            </div>
            <p className="mt-2 text-lg font-bold text-[#1d2a36]">
              {tx(lang, "คะแนน", "Score")} {result.percent}% · {tx(lang, "ดีที่สุด", "Best")} {result.best}%{result.newBest ? ` 🎊 ${tx(lang, "สถิติใหม่!", "New best!")}` : ""}
            </p>
            <p className="mt-1 font-bold text-[#6b7a88]">
              {result.bits > 0 ? `+${result.bits} Bits` : result.capped ? tx(lang, "วันนี้ได้ Bits ครบแล้ว เล่นเพื่อความสนุกต่อได้เลย", "You have all of today's Bits. Keep playing for fun!") : ""}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button type="button" onClick={() => start(game)} className={`${BTN} bg-[#1f9d55] text-white`}>
                🔁 {tx(lang, "เล่นอีก", "Play again")}
              </button>
              <button type="button" onClick={() => { setGame(null); setResult(null); }} className={`${BTN} bg-[#e3e8ef] text-[#1d2a36]`}>
                🎮 {tx(lang, "เกมอื่น", "More games")}
              </button>
              <Link href="/botopia" className={`${BTN} bg-[#e3e8ef] text-[#1d2a36]`}>
                🏠 {tx(lang, "กลับ", "Back")}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
