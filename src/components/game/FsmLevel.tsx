"use client";

// Automata Atoll level: build a finite-state machine (states, accepting states, transitions)
// that accepts exactly the described language. The pure engine (src/lib/game/fsmLevels.ts)
// runs test strings and judges the machine by exact equivalence with the reference machine,
// showing the shortest string where they differ.

import { useEffect, useState } from "react";
import {
  FsmLevelData,
  FsmMachine,
  distinguishingString,
  fsmAccepts,
  runFsm,
  showWord,
  stateName,
} from "@/lib/game/fsmLevels";
import type { Line } from "@/lib/game/robotLevels";
import { unlockAudio } from "@/lib/game/sfx";
import { GameHeader, HintButton, IntroOverlay, LevelShellProps, SpeechBubble, WinOverlay, starsFor, useGameVoice } from "./GameChrome";
import { LearnOverlay } from "./LearnCard";

const cloneMachine = (m: FsmMachine): FsmMachine => ({
  states: [...m.states],
  accepting: [...m.accepting],
  delta: Object.fromEntries(m.states.map((s) => [s, { ...(m.delta[s] ?? {}) }])),
});

/** State diagram: states on a circle, double ring = accepting, arrow into the start state. */
function FsmDiagram({ machine, alphabet, current }: { machine: FsmMachine; alphabet: string[]; current: string | null | undefined }) {
  const W = 420;
  const H = 280;
  const R = 26;
  const n = machine.states.length;
  const cx = W / 2;
  const cy = H / 2 + 14;
  const ring = n <= 1 ? 0 : n === 2 ? 110 : 100;
  const pos = new Map(
    machine.states.map((s, i) => {
      const a = Math.PI + (2 * Math.PI * i) / Math.max(n, 1);
      return [s, { x: cx + ring * Math.cos(a), y: cy + ring * Math.sin(a) * 0.85 }];
    }),
  );
  // Group transitions with the same source and target: "0,1".
  const edges = new Map<string, { from: string; to: string; syms: string[] }>();
  for (const s of machine.states) {
    for (const ch of alphabet) {
      const t = machine.delta[s]?.[ch];
      if (!t || !pos.has(t)) continue;
      const k = `${s}>${t}`;
      if (!edges.has(k)) edges.set(k, { from: s, to: t, syms: [] });
      edges.get(k)!.syms.push(ch);
    }
  }
  const start = pos.get(machine.states[0]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="State diagram of your machine">
      <defs>
        <marker id="fsm-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill="#6C5CE7" />
        </marker>
      </defs>
      {start && (
        <line x1={start.x - R - 34} y1={start.y} x2={start.x - R - 3} y2={start.y} stroke="#6C5CE7" strokeWidth={2.5} markerEnd="url(#fsm-arrow)" />
      )}
      {[...edges.values()].map(({ from, to, syms }) => {
        const a = pos.get(from)!;
        const b = pos.get(to)!;
        const label = syms.join(",");
        if (from === to) {
          const top = a.y - R;
          return (
            <g key={`${from}>${to}`}>
              <path
                d={`M ${a.x - 12} ${top + 3} C ${a.x - 40} ${top - 46}, ${a.x + 40} ${top - 46}, ${a.x + 12} ${top + 3}`}
                fill="none"
                stroke="#6C5CE7"
                strokeWidth={2}
                markerEnd="url(#fsm-arrow)"
              />
              <text x={a.x} y={top - 38} textAnchor="middle" className="fill-navy text-[15px] font-extrabold">
                {label}
              </text>
            </g>
          );
        }
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len;
        const uy = dy / len;
        const px = -uy;
        const py = ux;
        const bend = 26;
        const sx = a.x + ux * R + px * 8;
        const sy = a.y + uy * R + py * 8;
        const ex = b.x - ux * (R + 2) + px * 8;
        const ey = b.y - uy * (R + 2) + py * 8;
        const mx = (a.x + b.x) / 2 + px * bend;
        const my = (a.y + b.y) / 2 + py * bend;
        return (
          <g key={`${from}>${to}`}>
            <path d={`M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`} fill="none" stroke="#6C5CE7" strokeWidth={2} markerEnd="url(#fsm-arrow)" />
            <rect x={mx + px * 6 - 14} y={my + py * 6 - 11} width={28} height={20} rx={6} fill="white" opacity={0.9} />
            <text x={mx + px * 6} y={my + py * 6 + 5} textAnchor="middle" className="fill-navy text-[15px] font-extrabold">
              {label}
            </text>
          </g>
        );
      })}
      {machine.states.map((s) => {
        const p = pos.get(s)!;
        const acc = machine.accepting.includes(s);
        const here = current === s;
        return (
          <g key={s}>
            <circle cx={p.x} cy={p.y} r={R} fill={here ? "#FFD166" : "white"} stroke="#1E2761" strokeWidth={2.5} />
            {acc && <circle cx={p.x} cy={p.y} r={R - 5} fill="none" stroke="#1E2761" strokeWidth={2} />}
            <text x={p.x} y={p.y + 5} textAnchor="middle" className="fill-navy text-[15px] font-extrabold">
              {s}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function FsmLevel({
  entry,
  levelNumber,
  totalLevels,
  islandTitle,
  skillLabel,
  levelMap,
  hasNext,
  nextIsland,
  worldHref,
  onWin,
  onNext,
}: LevelShellProps & { entry: FsmLevelData }) {
  const voice = useGameVoice(entry.intro);
  const { say, sfx } = voice;
  const [started, setStarted] = useState(false);
  const [showLearn, setShowLearn] = useState(false);
  const [machine, setMachine] = useState<FsmMachine>(() => cloneMachine(entry.starter));
  const [word, setWord] = useState("");
  const [pos, setPos] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState<{ line: Line; bad: boolean } | null>(null);
  const [hintsShown, setHintsShown] = useState(0);
  const [won, setWon] = useState<{ stars: number; states: number } | null>(null);
  const [celebrationKey, setCelebrationKey] = useState(0);

  const run = runFsm(machine, word);
  const atEnd = pos >= word.length;
  const current = run.trace[Math.min(pos, word.length)];

  useEffect(() => {
    if (!playing) return;
    if (pos >= word.length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setPos((p) => p + 1), 450);
    return () => clearTimeout(t);
  }, [playing, pos, word.length]);

  const start = () => {
    unlockAudio();
    setStarted(true);
    setShowLearn(true);
    say(entry.intro);
  };

  const edit = (f: (m: FsmMachine) => void) => {
    const m = cloneMachine(machine);
    f(m);
    setMachine(m);
    setMessage(null);
    setPos(0);
    setPlaying(false);
  };

  const addState = () => {
    if (machine.states.length >= entry.maxStates) return;
    sfx("tap");
    edit((m) => {
      let i = 0;
      while (m.states.includes(stateName(i))) i++;
      m.states.push(stateName(i));
      m.delta[stateName(i)] = {};
    });
  };

  const removeState = (s: string) => {
    sfx("tap");
    edit((m) => {
      m.states = m.states.filter((x) => x !== s);
      m.accepting = m.accepting.filter((x) => x !== s);
      delete m.delta[s];
      for (const row of Object.values(m.delta)) for (const ch of Object.keys(row)) if (row[ch] === s) delete row[ch];
    });
  };

  const toggleAccept = (s: string) => {
    sfx("tap");
    edit((m) => {
      m.accepting = m.accepting.includes(s) ? m.accepting.filter((x) => x !== s) : [...m.accepting, s];
    });
  };

  const setArrow = (s: string, ch: string, t: string) =>
    edit((m) => {
      if (t) m.delta[s][ch] = t;
      else delete m.delta[s][ch];
    });

  const loadWord = (w: string) => {
    sfx("tap");
    setWord(w);
    setPos(0);
    setPlaying(false);
  };

  const check = () => {
    sfx("tap");
    const d = distinguishingString(machine, entry.reference, entry.alphabet);
    if (d === null) {
      const stars = starsFor(hintsShown >= 3, machine.states.length <= entry.minStates);
      setMessage({ line: { en: "Your machine accepts exactly the right language! 🎉", th: "เครื่องของเรายอมรับภาษาที่ถูกต้องพอดี! 🎉" }, bad: false });
      sfx("win");
      say(entry.win);
      setWon({ stars, states: machine.states.length });
      setCelebrationKey((k) => k + 1);
      onWin(stars);
      return;
    }
    const accepts = fsmAccepts(machine, d);
    const w = showWord(d);
    const line: Line = accepts
      ? { en: `Not yet. Try "${w}": your machine accepts it, but it should be rejected.`, th: `ยังไม่ใช่ ลอง "${w}" เครื่องของเรายอมรับ แต่ควรปฏิเสธ` }
      : { en: `Not yet. Try "${w}": your machine rejects it, but it should be accepted.`, th: `ยังไม่ใช่ ลอง "${w}" เครื่องของเราปฏิเสธ แต่ควรยอมรับ` };
    setMessage({ line, bad: true });
    say(line);
    sfx("bump");
    setWord(d);
    setPos(0);
    setPlaying(false);
  };

  const showHint = () => {
    if (hintsShown >= entry.hints.length) return;
    sfx("tap");
    say(entry.hints[hintsShown]);
    setHintsShown((n) => n + 1);
  };

  const reset = () => {
    sfx("tap");
    setMachine(cloneMachine(entry.starter));
    setMessage(null);
    setPos(0);
    setPlaying(false);
  };

  const playAgain = () => {
    setWon(null);
    setMachine(cloneMachine(entry.starter));
    setHintsShown(0);
    setMessage(null);
    setWord("");
    setPos(0);
    say(entry.intro);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#BDE7FF] via-[#E6F6FF] to-[#FFF7E6] pb-10">
      <GameHeader
        islandTitle={islandTitle}
        title={entry.title}
        skillLabel={skillLabel}
        difficulty={entry.difficulty}
        muted={voice.muted}
        onToggleMute={voice.toggleMute}
        worldHref={worldHref}
      />

      <div className="mx-auto max-w-6xl px-4 pb-3 sm:px-6">{levelMap}</div>

      <main className="mx-auto grid max-w-6xl gap-5 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section className="flex min-w-0 flex-col gap-3">
          <div className="rounded-2xl bg-white px-4 py-3 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-extrabold uppercase tracking-wide text-purple">📋 Task · ภารกิจ</p>
              <button type="button" onClick={() => setShowLearn(true)} className="shrink-0 rounded-full bg-soft px-3 py-1 text-xs font-bold text-purple">
                📘 Lesson · บทเรียน
              </button>
            </div>
            <p className="mt-1 whitespace-pre-line text-base font-extrabold text-navy">{entry.task.en}</p>
            <p className="whitespace-pre-line text-sm text-muted">{entry.task.th}</p>
            <div className="mt-2 flex flex-wrap gap-1.5 text-xs font-bold">
              <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-purple">Alphabet · ตัวอักษร: {entry.alphabet.join(", ")}</span>
              {entry.regex && <span className="rounded-full bg-[#E0F2FE] px-2.5 py-0.5 font-mono text-[#0369A1]">regex: {entry.regex}</span>}
              <span className="rounded-full bg-[#FFF4D6] px-2.5 py-0.5 text-[#8a6d1f]">
                Up to {entry.maxStates} states · สูงสุด {entry.maxStates} สถานะ
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-3 shadow-sm">
            <p className="text-xs font-extrabold uppercase tracking-wide text-purple">🔁 Your machine · เครื่องของเรา</p>
            <FsmDiagram machine={machine} alphabet={entry.alphabet} current={started && word ? current : undefined} />
            <p className="text-center text-[11px] text-muted">
              ⭕⭕ double ring = accepting · วงกลมสองชั้น = สถานะยอมรับ · no arrow = reject · ไม่มีลูกศร = ปฏิเสธ
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl bg-white p-3 shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-purple">
                <tr>
                  <th className="px-2 py-1">State · สถานะ</th>
                  <th className="px-2 py-1">Accept? · ยอมรับ?</th>
                  {entry.alphabet.map((ch) => (
                    <th key={ch} className="px-2 py-1">
                      on {ch} → · อ่าน {ch} →
                    </th>
                  ))}
                  <th className="px-2 py-1" />
                </tr>
              </thead>
              <tbody>
                {machine.states.map((s, i) => (
                  <tr key={s} className="border-t border-[#E3E7F1]">
                    <td className="px-2 py-2 font-mono font-extrabold text-navy">
                      {s}
                      {i === 0 && <span className="ml-1 rounded-full bg-[#EDE9FE] px-2 py-0.5 font-sans text-[10px] text-purple">start</span>}
                    </td>
                    <td className="px-2 py-2">
                      <button
                        type="button"
                        onClick={() => toggleAccept(s)}
                        aria-pressed={machine.accepting.includes(s)}
                        className={`h-11 min-w-[88px] rounded-xl px-3 text-sm font-extrabold ${
                          machine.accepting.includes(s) ? "bg-[#22C55E] text-white" : "bg-[#F1F3F9] text-muted"
                        }`}
                      >
                        {machine.accepting.includes(s) ? "✓ accept" : "✗ reject"}
                      </button>
                    </td>
                    {entry.alphabet.map((ch) => (
                      <td key={ch} className="px-2 py-2">
                        <select
                          value={machine.delta[s]?.[ch] ?? ""}
                          onChange={(e) => setArrow(s, ch, e.target.value)}
                          aria-label={`${s} on ${ch} goes to`}
                          className="h-11 min-w-[84px] rounded-xl border-2 border-[#D9DEEC] bg-white px-2 font-mono font-bold text-navy"
                        >
                          <option value="">✗</option>
                          {machine.states.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </td>
                    ))}
                    <td className="px-2 py-2 text-right">
                      {i > 0 && (
                        <button
                          type="button"
                          onClick={() => removeState(s)}
                          aria-label={`Remove state ${s}`}
                          className="h-11 w-11 rounded-xl bg-[#FFE4EC] text-lg text-[#BE123C]"
                        >
                          🗑
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={addState}
                disabled={machine.states.length >= entry.maxStates}
                className="k-btn k-blue px-4 py-2 font-extrabold disabled:opacity-50"
              >
                ＋ State · เพิ่มสถานะ
              </button>
              <button type="button" onClick={check} disabled={!started} className="k-btn k-green px-5 py-2 font-extrabold disabled:opacity-50">
                ✅ Check · ตรวจคำตอบ
              </button>
              <button type="button" onClick={reset} className="k-btn k-grey px-4 py-2 font-extrabold">
                ↺ Reset
              </button>
            </div>
            {message && (
              <p className={`mt-2 text-sm font-bold ${message.bad ? "text-[#BE123C]" : "text-[#15803D]"}`} aria-live="polite">
                {message.line.en} <span className="font-semibold text-muted">· {message.line.th}</span>
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-white p-3 shadow-sm">
            <p className="text-xs font-extrabold uppercase tracking-wide text-purple">▶ Try a string · ลองสตริง</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {entry.alphabet.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => loadWord(word + ch)}
                  className="h-12 w-12 rounded-xl bg-[#EDE9FE] font-mono text-xl font-extrabold text-purple"
                >
                  {ch}
                </button>
              ))}
              <button type="button" onClick={() => loadWord(word.slice(0, -1))} aria-label="Delete last symbol" className="h-12 rounded-xl bg-[#F1F3F9] px-3 font-bold text-navy">
                ⌫
              </button>
              <button type="button" onClick={() => loadWord("")} className="h-12 rounded-xl bg-[#F1F3F9] px-3 text-sm font-bold text-navy">
                Clear · ล้าง
              </button>
            </div>
            <div className="mt-3 flex min-h-[48px] flex-wrap items-center gap-1 font-mono text-lg">
              {word === "" && <span className="text-sm text-muted">ε (empty string · สตริงว่าง)</span>}
              {[...word].map((ch, i) => (
                <span
                  key={i}
                  className={`flex h-10 w-9 items-center justify-center rounded-lg border-2 font-extrabold ${
                    i < pos ? "border-[#C9C3F5] bg-[#F5F3FF] text-muted" : i === pos ? "border-[#F59E0B] bg-[#FFF4D6] text-navy" : "border-[#E3E7F1] text-navy"
                  }`}
                >
                  {ch}
                </span>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  sfx("tap");
                  setPos((p) => Math.min(p + 1, word.length));
                }}
                disabled={atEnd}
                className="k-btn k-blue px-4 py-1.5 font-extrabold disabled:opacity-50"
              >
                Step ▶ · ทีละก้าว
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx("tap");
                  if (atEnd) setPos(0);
                  setPlaying(true);
                }}
                disabled={playing || word === ""}
                className="k-btn k-purple px-4 py-1.5 font-extrabold disabled:opacity-50"
              >
                ⏩ Run · รัน
              </button>
              <button type="button" onClick={() => setPos(0)} className="k-btn k-grey px-4 py-1.5 font-extrabold">
                ⏮
              </button>
            </div>
            <p className="mt-2 text-sm font-bold text-navy" aria-live="polite">
              {current === null
                ? "Fell into the trap (no arrow): rejected ❌ · ตกกับดัก (ไม่มีลูกศร): ปฏิเสธ ❌"
                : atEnd
                  ? run.accepted
                    ? `Ends in ${current}: accepted ✅ · จบที่ ${current}: ยอมรับ ✅`
                    : `Ends in ${current}: rejected ❌ · จบที่ ${current}: ปฏิเสธ ❌`
                  : `In state ${current}, next symbol "${word[pos]}" · อยู่ที่ ${current} สัญลักษณ์ถัดไป "${word[pos]}"`}
            </p>
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <SpeechBubble caption={voice.caption} onListen={voice.listenAgain} />

          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <p className="text-xs font-extrabold uppercase tracking-wide text-purple">🧪 Examples · ตัวอย่าง</p>
            <p className="mt-1 text-[11px] text-muted">Tap one to try it · แตะเพื่อลอง</p>
            {(
              [
                ["accept", entry.examples.accept, "Should accept · ควรยอมรับ"],
                ["reject", entry.examples.reject, "Should reject · ควรปฏิเสธ"],
              ] as const
            ).map(([kind, words, label]) => (
              <div key={kind} className="mt-2">
                <p className="text-xs font-bold text-navy">{label}</p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {words.map((w) => {
                    const ok = fsmAccepts(machine, w) === (kind === "accept");
                    return (
                      <button
                        key={w}
                        type="button"
                        onClick={() => loadWord(w)}
                        className={`min-h-[40px] rounded-xl px-3 font-mono text-sm font-bold ${ok ? "bg-[#E3F9E5] text-[#15803D]" : "bg-[#FFE4EC] text-[#BE123C]"}`}
                      >
                        {ok ? "✓" : "✗"} {showWord(w)}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            <p className="mt-2 text-[11px] text-muted">
              ✅ Check tests every string, not just these. · ✅ ตรวจคำตอบจะทดสอบทุกสตริง ไม่ใช่แค่ตัวอย่างนี้
            </p>
          </div>

          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <HintButton shown={hintsShown} total={entry.hints.length} disabled={hintsShown >= entry.hints.length} onClick={showHint} />
            {hintsShown > 0 && (
              <ol className="mt-3 space-y-2">
                {entry.hints.slice(0, hintsShown).map((h, i) => (
                  <li key={i} className="rounded-xl bg-[#FFF8E1] px-3 py-2 text-xs">
                    <p className="whitespace-pre-wrap font-bold text-navy">{h.en}</p>
                    <p className="whitespace-pre-wrap text-muted">{h.th}</p>
                  </li>
                ))}
              </ol>
            )}
            {hintsShown === 2 && (
              <p className="mt-2 text-[11px] text-muted">The last hint shows the answer (costs a star). · คำใบ้สุดท้ายเฉลยเลย (เสียดาว 1 ดวง)</p>
            )}
          </div>
        </section>
      </main>

      {!started && (
        <IntroOverlay
          islandTitle={islandTitle}
          levelNumber={levelNumber}
          totalLevels={totalLevels}
          title={entry.title}
          boss={entry.boss}
          difficulty={entry.difficulty}
          detail={{
            en: `Build a machine with up to ${entry.maxStates} states.`,
            th: `สร้างเครื่องที่มีได้ไม่เกิน ${entry.maxStates} สถานะ`,
          }}
          onStart={start}
        />
      )}

      {showLearn && started && <LearnOverlay card={entry.learn} onClose={() => setShowLearn(false)} />}

      {won && (
        <WinOverlay
          celebrationKey={celebrationKey}
          earnedStars={won.stars}
          hasNext={hasNext}
          islandTitle={islandTitle}
          lesson={entry.lesson}
          stat={{
            en: `Your machine: ${won.states} states · Fewest possible: ${entry.minStates}`,
            th: `เครื่องของเรา ${won.states} สถานะ · น้อยที่สุดที่เป็นไปได้ ${entry.minStates}`,
          }}
          tip={
            hintsShown >= 3
              ? { en: "try again without the last hint for 3 stars.", th: "ลองใหม่โดยไม่ใช้คำใบ้สุดท้ายเพื่อรับ 3 ดาว" }
              : { en: `try it with only ${entry.minStates} states.`, th: `ลองทำด้วยแค่ ${entry.minStates} สถานะ` }
          }
          nextIsland={nextIsland}
          worldHref={worldHref}
          onPlayAgain={playAgain}
          onNext={onNext}
        />
      )}
    </div>
  );
}
