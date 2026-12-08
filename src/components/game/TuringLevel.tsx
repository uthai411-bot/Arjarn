"use client";

// Turing Tower level: write a Turing machine's transition table, watch it run on a tape,
// and pass every test. The pure engine (src/lib/game/turingLevels.ts) runs the machine;
// the verifier uses the same engine.

import { useEffect, useState } from "react";
import {
  BLANK,
  DEFAULT_STEP_LIMIT,
  TmCheck,
  TmConfig,
  TmRule,
  TuringLevelData,
  checkMachine,
  cloneConfig,
  haltStates,
  initialConfig,
  readCell,
  ruleTable,
  rulesProblems,
  statusOf,
  stepTm,
} from "@/lib/game/turingLevels";
import type { Line } from "@/lib/game/robotLevels";
import { unlockAudio } from "@/lib/game/sfx";
import { GameHeader, HintButton, IntroOverlay, LevelShellProps, SpeechBubble, WinOverlay, starsFor, useGameVoice } from "./GameChrome";
import { LearnOverlay } from "./LearnCard";

const SELECT = "h-11 rounded-xl border-2 border-[#D9DEEC] bg-white px-1.5 font-mono font-bold text-navy";

interface Sim {
  input: string;
  cfg: TmConfig;
  /** Rule used for the last step, for highlighting. */
  last: TmRule | null;
  stuck: boolean;
}

const freshSim = (input: string, start: string): Sim => ({ input, cfg: initialConfig(input, start), last: null, stuck: false });

/** One machine step, unless it has already stopped. */
function advance(s: Sim, rules: TmRule[], limit: number): Sim {
  if (statusOf(s.cfg) !== "running" || s.stuck || s.cfg.steps >= limit) return s;
  const cfg = cloneConfig(s.cfg);
  const used = stepTm(cfg, ruleTable(rules));
  return used ? { ...s, cfg, last: used } : { ...s, stuck: true, last: null };
}

function testLine(level: TuringLevelData, i: number): Line {
  const t = level.tests[i];
  if (t.hidden) return { en: `Hidden test ${i + 1}`, th: `การทดสอบลับ ${i + 1}` };
  const input = t.input === "" ? "(empty)" : t.input;
  if (level.goal === "transform") {
    const out = t.output === "" ? "(empty)" : t.output;
    return { en: `${input} → ${out}`, th: `${input === "(empty)" ? "(ว่าง)" : input} → ${out === "(empty)" ? "(ว่าง)" : out}` };
  }
  return t.accept
    ? { en: `${input}: accept`, th: `${input === "(empty)" ? "(ว่าง)" : input}: ยอมรับ` }
    : { en: `${input}: reject`, th: `${input === "(empty)" ? "(ว่าง)" : input}: ปฏิเสธ` };
}

function statusLine(level: TuringLevelData, sim: Sim): Line {
  const st = statusOf(sim.cfg);
  if (st === "halt") return { en: "HALT: the machine stopped.", th: "HALT: เครื่องหยุดแล้ว" };
  if (st === "yes") return { en: "YES: accepted ✅", th: "YES: ยอมรับ ✅" };
  if (st === "no") return { en: "NO: rejected ❌", th: "NO: ปฏิเสธ ❌" };
  const read = readCell(sim.cfg);
  if (sim.stuck)
    return level.goal === "decide"
      ? { en: `No rule for (${sim.cfg.state}, ${read}): stuck, so rejected ❌`, th: `ไม่มีกฎสำหรับ (${sim.cfg.state}, ${read}): ติด จึงปฏิเสธ ❌` }
      : { en: `No rule for (${sim.cfg.state}, ${read}): stuck before HALT.`, th: `ไม่มีกฎสำหรับ (${sim.cfg.state}, ${read}): ติดก่อนถึง HALT` };
  if (sim.cfg.steps >= (level.stepLimit ?? DEFAULT_STEP_LIMIT))
    return { en: "Too many steps: does it ever stop?", th: "ทำงานหลายก้าวเกินไป เครื่องจะหยุดไหมนะ?" };
  return { en: `State ${sim.cfg.state}, reading ${read}.`, th: `สถานะ ${sim.cfg.state} กำลังอ่าน ${read}` };
}

function Tape({ cfg }: { cfg: TmConfig }) {
  const keys = [...cfg.tape.keys(), cfg.head];
  const lo = Math.min(...keys) - 2;
  const hi = Math.max(Math.max(...keys) + 2, lo + 10);
  const cells = [];
  for (let i = lo; i <= hi; i++) cells.push(i);
  return (
    <div className="overflow-x-auto pb-1">
      <div className="flex w-max gap-1 px-1 pt-6">
        {cells.map((i) => {
          const v = cfg.tape.get(i) ?? BLANK;
          const here = i === cfg.head;
          return (
            <div key={i} className="relative">
              {here && (
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 rounded-md bg-purple px-1.5 text-[11px] font-extrabold text-white">
                  {cfg.state}
                </div>
              )}
              <div
                className={`flex h-11 w-10 items-center justify-center rounded-lg border-2 font-mono text-lg font-extrabold ${
                  here ? "border-[#F59E0B] bg-[#FFF4D6] text-navy" : v === BLANK ? "border-[#E3E7F1] text-[#C3C9DA]" : "border-[#C9C3F5] bg-white text-navy"
                }`}
              >
                {v}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function TuringLevel({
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
}: LevelShellProps & { entry: TuringLevelData }) {
  const voice = useGameVoice(entry.intro);
  const { say, sfx } = voice;
  const startState = entry.states[0];
  const firstVisible = entry.tests.find((t) => !t.hidden)?.input ?? "";
  const [started, setStarted] = useState(false);
  const [showLearn, setShowLearn] = useState(false);
  const [rules, setRules] = useState<TmRule[]>(() => entry.starter.map((r) => ({ ...r })));
  const [sim, setSim] = useState<Sim>(() => freshSim(firstVisible, startState));
  const [playing, setPlaying] = useState(false);
  const [checked, setChecked] = useState<TmCheck | null>(null);
  const [message, setMessage] = useState<{ line: Line; bad: boolean } | null>(null);
  const [custom, setCustom] = useState("");
  const [hintsShown, setHintsShown] = useState(0);
  const [won, setWon] = useState<{ stars: number; rules: number } | null>(null);
  const [celebrationKey, setCelebrationKey] = useState(0);

  const symbols = [...entry.symbols, BLANK];
  const targets = [...entry.states, ...haltStates(entry.goal)];
  const problems = rulesProblems(entry, rules);
  const limit = entry.stepLimit ?? DEFAULT_STEP_LIMIT;
  const finished = statusOf(sim.cfg) !== "running" || sim.stuck || sim.cfg.steps >= limit;

  const doStep = (s: Sim): Sim => advance(s, rules, limit);

  useEffect(() => {
    if (!playing) return;
    if (finished) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setSim((s) => advance(s, rules, limit)), 300);
    return () => clearTimeout(t);
  }, [playing, finished, sim, rules, limit]);

  const start = () => {
    unlockAudio();
    setStarted(true);
    setShowLearn(true);
    say(entry.intro);
  };

  const edit = (next: TmRule[]) => {
    setRules(next);
    setChecked(null);
    setMessage(null);
    setPlaying(false);
    setSim((s) => freshSim(s.input, startState));
  };

  const updateRule = (i: number, patch: Partial<TmRule>) => edit(rules.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  const addRule = () => {
    sfx("tap");
    const used = new Set(rules.filter((r) => r.state === startState).map((r) => r.read));
    const read = symbols.find((s) => !used.has(s)) ?? symbols[0];
    edit([...rules, { state: startState, read, write: read, move: "R", next: startState }]);
  };

  const loadInput = (input: string) => {
    sfx("tap");
    setPlaying(false);
    setSim(freshSim(input, startState));
  };

  const check = () => {
    sfx("tap");
    setPlaying(false);
    if (problems.length) {
      setMessage({ line: problems[0], bad: true });
      say(problems[0]);
      sfx("bump");
      return;
    }
    const c = checkMachine(entry, rules);
    setChecked(c);
    const passed = c.results.filter((r) => r.pass).length;
    if (passed === c.results.length) {
      const stars = starsFor(hintsShown >= 3, rules.length <= entry.optimalRules);
      setMessage({ line: { en: "All tests passed! 🎉", th: "ผ่านทุกการทดสอบ! 🎉" }, bad: false });
      sfx("win");
      say(entry.win);
      setWon({ stars, rules: rules.length });
      setCelebrationKey((k) => k + 1);
      onWin(stars);
      return;
    }
    const first = c.results.findIndex((r) => !r.pass);
    const line = {
      en: `${passed} of ${c.results.length} tests passed. Look at test ${first + 1}.`,
      th: `ผ่าน ${passed} จาก ${c.results.length} การทดสอบ ลองดูการทดสอบที่ ${first + 1}`,
    };
    setMessage({ line, bad: true });
    say(line);
    sfx("bump");
    if (!entry.tests[first].hidden) setSim(freshSim(entry.tests[first].input, startState));
  };

  const showHint = () => {
    if (hintsShown >= entry.hints.length) return;
    sfx("tap");
    say(entry.hints[hintsShown]);
    setHintsShown((n) => n + 1);
  };

  const reset = () => {
    sfx("tap");
    edit(entry.starter.map((r) => ({ ...r })));
  };

  const playAgain = () => {
    setWon(null);
    setHintsShown(0);
    edit(entry.starter.map((r) => ({ ...r })));
    say(entry.intro);
  };

  const status = statusLine(entry, sim);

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
            <p className="mt-2 text-xs font-bold text-purple">
              {entry.goal === "transform"
                ? "Finish in HALT. _ is a blank cell. · จบที่ HALT และ _ คือช่องว่าง"
                : "Accept by reaching YES. NO or no matching rule = reject. · ยอมรับเมื่อถึง YES ส่วน NO หรือไม่มีกฎที่ใช้ได้ = ปฏิเสธ"}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-3 shadow-sm">
            <p className="text-xs font-extrabold uppercase tracking-wide text-purple">📜 Rules · ตารางกฎ ({rules.length})</p>
            <div className="mt-2 space-y-2">
              {rules.map((r, i) => {
                const active = sim.last === null ? false : sim.last.state === r.state && sim.last.read === r.read;
                return (
                  <div
                    key={i}
                    className={`flex flex-wrap items-center gap-1.5 rounded-xl px-2 py-1.5 ${active ? "bg-[#FFF4D6] ring-2 ring-[#F59E0B]" : "bg-[#F7F8FC]"}`}
                  >
                    <span className="w-5 text-right text-xs font-bold text-muted">{i + 1}</span>
                    <select value={r.state} onChange={(e) => updateRule(i, { state: e.target.value })} aria-label={`Rule ${i + 1} state`} className={SELECT}>
                      {entry.states.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                    <select value={r.read} onChange={(e) => updateRule(i, { read: e.target.value })} aria-label={`Rule ${i + 1} reads`} className={SELECT}>
                      {symbols.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                    <span className="font-extrabold text-purple">→</span>
                    <select value={r.write} onChange={(e) => updateRule(i, { write: e.target.value })} aria-label={`Rule ${i + 1} writes`} className={SELECT}>
                      {symbols.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                    <div className="flex overflow-hidden rounded-xl border-2 border-[#D9DEEC]" role="group" aria-label={`Rule ${i + 1} move`}>
                      {(["L", "R"] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => updateRule(i, { move: m })}
                          aria-pressed={r.move === m}
                          className={`h-10 w-10 font-mono font-extrabold ${r.move === m ? "bg-purple text-white" : "bg-white text-navy"}`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                    <select value={r.next} onChange={(e) => updateRule(i, { next: e.target.value })} aria-label={`Rule ${i + 1} next state`} className={SELECT}>
                      {targets.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        sfx("tap");
                        edit(rules.filter((_, j) => j !== i));
                      }}
                      aria-label={`Delete rule ${i + 1}`}
                      className="ml-auto h-10 w-10 rounded-xl bg-[#FFE4EC] text-[#BE123C]"
                    >
                      🗑
                    </button>
                  </div>
                );
              })}
              {rules.length === 0 && <p className="text-sm text-muted">No rules yet. · ยังไม่มีกฎ</p>}
            </div>
            <p className="mt-1 text-[11px] text-muted">state, read → write, move, next · สถานะ, อ่าน → เขียน, เลื่อน, ถัดไป</p>
            {problems.length > 0 && (
              <p className="mt-1 text-xs font-bold text-[#BE123C]">
                {problems[0].en} · {problems[0].th}
              </p>
            )}
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" onClick={addRule} className="k-btn k-blue px-4 py-2 font-extrabold">
                ＋ Rule · เพิ่มกฎ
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
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold uppercase tracking-wide text-purple">🎞️ Tape · เทป</p>
              <span className="text-xs font-bold text-muted">
                input · ข้อมูล: <span className="font-mono text-navy">{sim.input === "" ? "(empty · ว่าง)" : sim.input}</span> · steps · ก้าว {sim.cfg.steps}
              </span>
            </div>
            <Tape cfg={sim.cfg} />
            <p className="mt-1 text-sm font-bold text-navy" aria-live="polite">
              {status.en} <span className="font-semibold text-muted">· {status.th}</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  sfx("tap");
                  setSim((s) => doStep(s));
                }}
                disabled={finished || problems.length > 0}
                className="k-btn k-blue px-4 py-1.5 font-extrabold disabled:opacity-50"
              >
                Step ▶ · ทีละก้าว
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx("tap");
                  setPlaying((p) => !p);
                }}
                disabled={finished || problems.length > 0}
                className="k-btn k-purple px-4 py-1.5 font-extrabold disabled:opacity-50"
              >
                {playing ? "⏸ Pause · หยุด" : "⏩ Run · รัน"}
              </button>
              <button type="button" onClick={() => loadInput(sim.input)} className="k-btn k-grey px-4 py-1.5 font-extrabold">
                ⏮ Restart
              </button>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-muted">Try · ลอง:</span>
              {entry.tests
                .filter((t) => !t.hidden)
                .map((t) => (
                  <button key={t.input} type="button" onClick={() => loadInput(t.input)} className="min-h-[40px] rounded-xl bg-[#EDE9FE] px-3 font-mono text-sm font-bold text-purple">
                    {t.input === "" ? "(empty)" : t.input}
                  </button>
                ))}
              <input
                value={custom}
                onChange={(e) => setCustom([...e.target.value].filter((c) => entry.symbols.includes(c)).join(""))}
                placeholder="your own · ของเราเอง"
                aria-label="Your own input"
                className="h-10 w-36 rounded-xl border-2 border-[#D9DEEC] px-2 font-mono text-sm"
              />
              <button type="button" onClick={() => loadInput(custom)} className="min-h-[40px] rounded-xl bg-[#F1F3F9] px-3 text-sm font-bold text-navy">
                Load · โหลด
              </button>
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <SpeechBubble caption={voice.caption} onListen={voice.listenAgain} />

          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <p className="text-xs font-extrabold uppercase tracking-wide text-purple">🧪 Tests · การทดสอบ</p>
            <ul className="mt-2 space-y-1.5">
              {entry.tests.map((t, i) => {
                const r = checked?.results[i];
                const label = testLine(entry, i);
                return (
                  <li key={i} className="rounded-xl bg-[#F7F8FC] px-3 py-2 text-xs">
                    <div className="flex items-start gap-2">
                      <span aria-hidden>{r ? (r.pass ? "✅" : "❌") : "⚪"}</span>
                      <span className="font-mono font-bold text-navy">
                        {label.en}
                        {t.hidden && <span className="font-sans font-semibold text-muted"> · {label.th}</span>}
                      </span>
                    </div>
                    {r && !r.pass && !t.hidden && (
                      <p className="mt-1 pl-6 font-mono text-[11px] text-[#BE123C]">
                        got · ได้: {r.result.status}
                        {entry.goal === "transform" ? `, tape "${r.result.tape}"` : ""}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="mt-2 text-[11px] text-muted">
              3-star target: {entry.optimalRules} rules · เป้า 3 ดาว: {entry.optimalRules} กฎ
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
            en: `Write rules that pass ${entry.tests.length} tests.`,
            th: `เขียนกฎให้ผ่านการทดสอบ ${entry.tests.length} ข้อ`,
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
            en: `Your machine: ${won.rules} rules · 3-star target: ${entry.optimalRules}`,
            th: `เครื่องของเรา ${won.rules} กฎ · เป้า 3 ดาว ${entry.optimalRules} กฎ`,
          }}
          tip={
            hintsShown >= 3
              ? { en: "try again without the last hint for 3 stars.", th: "ลองใหม่โดยไม่ใช้คำใบ้สุดท้ายเพื่อรับ 3 ดาว" }
              : { en: `try it with only ${entry.optimalRules} rules.`, th: `ลองทำด้วยแค่ ${entry.optimalRules} กฎ` }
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
