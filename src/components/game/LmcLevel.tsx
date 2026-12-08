"use client";

// Assembly Anchorage level: write a Little Man Computer program, step through it to watch
// the fetch–decode–execute cycle, and pass every test. The pure engine
// (src/lib/game/lmcLevels.ts) assembles and runs programs; the verifier uses the same engine.

import { KeyboardEvent, RefObject, useEffect, useRef, useState } from "react";
import {
  type LmcCheck,
  type LmcLevelData,
  type LmcProgram,
  type LmcState,
  DEFAULT_CYCLE_LIMIT,
  MEMORY_SIZE,
  MNEMONICS,
  assemble,
  checkProgram,
  disassemble,
  initialState,
  isLmcOptimal,
  lmcTestPasses,
  stepLmc,
} from "@/lib/game/lmcLevels";
import type { Line } from "@/lib/game/robotLevels";
import { unlockAudio } from "@/lib/game/sfx";
import { GameHeader, HintButton, IntroOverlay, LevelShellProps, SpeechBubble, WinOverlay, starsFor, useGameVoice } from "./GameChrome";
import { LearnOverlay } from "./LearnCard";

const MNEMONIC_HELP: Record<string, Line> = {
  INP: { en: "input → ACC", th: "รับข้อมูลเข้า ACC" },
  OUT: { en: "ACC → output", th: "ส่ง ACC ออก" },
  LDA: { en: "load mailbox → ACC", th: "โหลดช่อง → ACC" },
  STA: { en: "store ACC → mailbox", th: "เก็บ ACC → ช่อง" },
  ADD: { en: "ACC + mailbox", th: "ACC + ช่อง" },
  SUB: { en: "ACC − mailbox", th: "ACC − ช่อง" },
  BRA: { en: "always jump", th: "กระโดดเสมอ" },
  BRZ: { en: "jump if ACC = 0", th: "กระโดดถ้า ACC = 0" },
  BRP: { en: "jump if ACC ≥ 0", th: "กระโดดถ้า ACC ≥ 0" },
  HLT: { en: "stop", th: "หยุด" },
  DAT: { en: "a data mailbox", th: "ช่องเก็บข้อมูล" },
};

function LmcEditor({
  value,
  onChange,
  textRef,
  errorLine,
  activeLine,
}: {
  value: string;
  onChange: (v: string) => void;
  textRef: RefObject<HTMLTextAreaElement | null>;
  errorLine: number | null;
  activeLine: number | null;
}) {
  const gutter = useRef<HTMLDivElement>(null);
  const lineCount = Math.max(value.split("\n").length, 10);

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Tab" || e.shiftKey) return;
    e.preventDefault();
    const el = e.currentTarget;
    const { selectionStart: s, selectionEnd: end } = el;
    onChange(value.slice(0, s) + "    " + value.slice(end));
    requestAnimationFrame(() => {
      el.selectionStart = el.selectionEnd = s + 4;
    });
  };

  return (
    <div className="flex overflow-hidden rounded-2xl bg-[#1E2761] shadow-inner">
      <div
        ref={gutter}
        aria-hidden
        className="select-none overflow-hidden bg-[#161D4A] py-3 pl-3 pr-2 text-right font-mono text-[14px] leading-7 text-[#7C86C2]"
      >
        {Array.from({ length: lineCount }, (_, i) => (
          <div
            key={i}
            className={
              errorLine === i + 1 ? "rounded bg-[#E11D48] px-1 text-white" : activeLine === i + 1 ? "rounded bg-[#F59E0B] px-1 text-navy" : ""
            }
          >
            {i + 1}
          </div>
        ))}
      </div>
      <textarea
        ref={textRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        onScroll={(e) => {
          if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop;
        }}
        aria-label="Assembly code editor"
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        wrap="off"
        rows={lineCount}
        className="min-h-[280px] w-full resize-y bg-transparent px-3 py-3 font-mono text-[14px] leading-7 text-[#E8ECFF] caret-[#FFD166] outline-none"
      />
    </div>
  );
}

interface Sim {
  test: number | null;
  inputs: number[];
  state: LmcState;
}

export default function LmcLevel({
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
}: LevelShellProps & { entry: LmcLevelData }) {
  const voice = useGameVoice(entry.intro);
  const { say, sfx } = voice;
  const textRef = useRef<HTMLTextAreaElement>(null);
  const firstTest = entry.tests.findIndex((t) => !t.hidden);
  const [started, setStarted] = useState(false);
  const [showLearn, setShowLearn] = useState(false);
  const [code, setCode] = useState(entry.starter);
  const [program, setProgram] = useState<LmcProgram | null>(null);
  const [asmError, setAsmError] = useState<{ line: number; error: Line } | null>(null);
  const [sim, setSim] = useState<Sim | null>(null);
  const [playing, setPlaying] = useState(false);
  const [checked, setChecked] = useState<LmcCheck | null>(null);
  const [message, setMessage] = useState<{ line: Line; bad: boolean } | null>(null);
  const [hintsShown, setHintsShown] = useState(0);
  const [won, setWon] = useState<{ stars: number; count: number } | null>(null);
  const [celebrationKey, setCelebrationKey] = useState(0);

  const limit = entry.cycleLimit ?? DEFAULT_CYCLE_LIMIT;
  const simDone = !sim || sim.state.status !== "running" || sim.state.cycles >= limit;

  useEffect(() => {
    if (!playing) return;
    if (simDone) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setSim((s) => (s ? { ...s, state: stepLmc(s.state, s.inputs) } : s)), 350);
    return () => clearTimeout(t);
  }, [playing, simDone, sim]);

  const start = () => {
    unlockAudio();
    setStarted(true);
    setShowLearn(true);
    say(entry.intro);
  };

  const changeCode = (next: string) => {
    setCode(next);
    setProgram(null);
    setAsmError(null);
    setSim(null);
    setPlaying(false);
    setChecked(null);
    setMessage(null);
  };

  const insert = (word: string) => {
    sfx("tap");
    const el = textRef.current;
    if (!el) return changeCode(code + word + " ");
    const s = el.selectionStart;
    const end = el.selectionEnd;
    const text = word + (word === "INP" || word === "OUT" || word === "HLT" ? "" : " ");
    changeCode(code.slice(0, s) + text + code.slice(end));
    requestAnimationFrame(() => {
      el.focus();
      el.selectionStart = el.selectionEnd = s + text.length;
    });
  };

  /** Assemble the current code; report an error, or return the program. */
  const build = (): LmcProgram | null => {
    const a = assemble(code);
    if (!a.ok) {
      setProgram(null);
      setAsmError({ line: a.line, error: a.error });
      const line = { en: `Line ${a.line}: ${a.error.en}`, th: `บรรทัด ${a.line}: ${a.error.th}` };
      setMessage({ line, bad: true });
      say(line);
      sfx("bump");
      return null;
    }
    setAsmError(null);
    setProgram(a.program);
    return a.program;
  };

  const load = (testIndex: number | null, p: LmcProgram | null = program ?? build()) => {
    if (!p) return;
    const inputs = testIndex === null ? [] : entry.tests[testIndex].inputs;
    setPlaying(false);
    setSim({ test: testIndex, inputs, state: initialState(p) });
  };

  const ensureSim = (): boolean => {
    if (sim) return true;
    const p = build();
    if (!p) return false;
    load(firstTest >= 0 ? firstTest : null, p);
    return false;
  };

  const step = () => {
    sfx("tap");
    if (!ensureSim()) return;
    setSim((s) => (s ? { ...s, state: stepLmc(s.state, s.inputs) } : s));
  };

  const run = () => {
    sfx("tap");
    if (!sim) {
      const p = build();
      if (!p) return;
      load(firstTest >= 0 ? firstTest : null, p);
      setPlaying(true);
      return;
    }
    setPlaying((v) => !v);
  };

  const check = () => {
    sfx("tap");
    setPlaying(false);
    const c = checkProgram(entry, code);
    if (!c.assembled.ok) {
      build();
      return;
    }
    setAsmError(null);
    setProgram(c.assembled.program);
    setChecked(c);
    if (c.passed === entry.tests.length) {
      const count = c.assembled.program.count;
      const stars = starsFor(hintsShown >= 3, isLmcOptimal(entry, count));
      setMessage({ line: { en: "All tests passed! 🎉", th: "ผ่านทุกการทดสอบ! 🎉" }, bad: false });
      sfx("win");
      say(entry.win);
      setWon({ stars, count });
      setCelebrationKey((k) => k + 1);
      onWin(stars);
      return;
    }
    const first = c.runs.findIndex((r, i) => !lmcTestPasses(entry.tests[i], r));
    const line = {
      en: `${c.passed} of ${entry.tests.length} tests passed. Look at test ${first + 1}.`,
      th: `ผ่าน ${c.passed} จาก ${entry.tests.length} การทดสอบ ลองดูการทดสอบที่ ${first + 1}`,
    };
    setMessage({ line, bad: true });
    say(line);
    sfx("bump");
    if (!entry.tests[first].hidden) load(first, c.assembled.program);
  };

  const showHint = () => {
    if (hintsShown >= entry.hints.length) return;
    sfx("tap");
    say(entry.hints[hintsShown]);
    setHintsShown((n) => n + 1);
  };

  const reset = () => {
    sfx("tap");
    changeCode(entry.starter);
  };

  const playAgain = () => {
    setWon(null);
    setHintsShown(0);
    changeCode(entry.starter);
    say(entry.intro);
  };

  const st = sim?.state;
  const activeLine = st && program && st.status === "running" ? program.lineOf[st.pc] ?? null : null;
  let simStatus: Line | null = null;
  if (st) {
    if (st.status === "halted") simStatus = { en: "HLT: the program stopped.", th: "HLT: โปรแกรมหยุดแล้ว" };
    else if (st.status === "error" && st.error) simStatus = st.error;
    else if (st.cycles >= limit) simStatus = { en: "Too many cycles: is there an endless loop?", th: "ทำงานหลายรอบเกินไป มีลูปไม่รู้จบหรือเปล่า?" };
    else simStatus = { en: `Next: mailbox ${st.pc} (${disassemble(st.memory[st.pc] ?? 0) || st.memory[st.pc]})`, th: `ต่อไป: ช่อง ${st.pc}` };
  }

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

      <main className="mx-auto grid max-w-6xl gap-5 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_400px]">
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
          </div>

          <div className="flex flex-wrap gap-1.5" aria-label="Instruction palette">
            {MNEMONICS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => insert(m)}
                title={`${MNEMONIC_HELP[m].en} · ${MNEMONIC_HELP[m].th}`}
                className="flex min-h-[44px] flex-col items-center justify-center rounded-xl bg-white px-2.5 py-1 shadow-sm"
              >
                <span className="font-mono text-sm font-extrabold text-purple">{m}</span>
                <span className="text-[10px] leading-tight text-muted">{MNEMONIC_HELP[m].en}</span>
              </button>
            ))}
          </div>

          <LmcEditor value={code} onChange={changeCode} textRef={textRef} errorLine={asmError?.line ?? null} activeLine={activeLine} />
          <p className="text-[11px] text-muted">
            One instruction per line: <span className="font-mono">[label] MNEMONIC [operand]</span>. Comments start with //. · บรรทัดละหนึ่งคำสั่ง คอมเมนต์เริ่มด้วย //
          </p>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={check} disabled={!started} className="k-btn k-green px-5 py-2 font-extrabold disabled:opacity-50">
              ✅ Check · ตรวจคำตอบ
            </button>
            <button type="button" onClick={reset} className="k-btn k-grey px-4 py-2 font-extrabold">
              ↺ Reset
            </button>
          </div>
          {message && (
            <p className={`text-sm font-bold ${message.bad ? "text-[#BE123C]" : "text-[#15803D]"}`} aria-live="polite">
              {message.line.en} <span className="font-semibold text-muted">· {message.line.th}</span>
            </p>
          )}
        </section>

        <section className="flex flex-col gap-4">
          <SpeechBubble caption={voice.caption} onListen={voice.listenAgain} />

          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <p className="text-xs font-extrabold uppercase tracking-wide text-purple">🖥️ Little Man Computer</p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-muted">Inputs · ข้อมูลเข้า:</span>
              {entry.tests.map((t, i) =>
                t.hidden ? null : (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      sfx("tap");
                      load(i);
                    }}
                    className={`min-h-[40px] rounded-xl px-3 font-mono text-sm font-bold ${sim?.test === i ? "bg-purple text-white" : "bg-[#EDE9FE] text-purple"}`}
                  >
                    {t.inputs.length ? t.inputs.join(", ") : "(none)"}
                  </button>
                ),
              )}
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-[#F7F8FC] px-2 py-1.5">
                <p className="text-[10px] font-bold text-muted">PC</p>
                <p className="font-mono text-lg font-extrabold text-navy">{st ? st.pc : "–"}</p>
              </div>
              <div className="rounded-xl bg-[#FFF4D6] px-2 py-1.5">
                <p className="text-[10px] font-bold text-muted">ACC</p>
                <p className="font-mono text-lg font-extrabold text-navy">{st ? st.acc : "–"}</p>
              </div>
              <div className="rounded-xl bg-[#F7F8FC] px-2 py-1.5">
                <p className="text-[10px] font-bold text-muted">cycles · รอบ</p>
                <p className="font-mono text-lg font-extrabold text-navy">{st ? st.cycles : "–"}</p>
              </div>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-[#F7F8FC] px-2 py-1.5">
                <p className="font-bold text-muted">📥 In · เข้า</p>
                <p className="font-mono font-bold text-navy">
                  {sim
                    ? sim.inputs.map((v, i) => (
                        <span key={i} className={i < (st?.inputPos ?? 0) ? "text-[#C3C9DA] line-through" : ""}>
                          {v}{" "}
                        </span>
                      ))
                    : "–"}
                </p>
              </div>
              <div className="rounded-xl bg-[#E8FBEF] px-2 py-1.5">
                <p className="font-bold text-muted">📤 Out · ออก</p>
                <p className="font-mono font-bold text-navy">{st && st.outputs.length ? st.outputs.join(", ") : "–"}</p>
              </div>
            </div>

            {simStatus && (
              <p className={`mt-2 text-xs font-bold ${st?.status === "error" ? "text-[#BE123C]" : "text-navy"}`} aria-live="polite">
                {simStatus.en} <span className="font-semibold text-muted">· {simStatus.th}</span>
              </p>
            )}

            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" onClick={step} disabled={!!sim && simDone} className="k-btn k-blue px-3 py-1.5 text-sm font-extrabold disabled:opacity-50">
                Step ▶ · ทีละคำสั่ง
              </button>
              <button type="button" onClick={run} disabled={!!sim && simDone} className="k-btn k-purple px-3 py-1.5 text-sm font-extrabold disabled:opacity-50">
                {playing ? "⏸ Pause" : "⏩ Run · รัน"}
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx("tap");
                  load(sim?.test ?? (firstTest >= 0 ? firstTest : null), build());
                }}
                className="k-btn k-grey px-3 py-1.5 text-sm font-extrabold"
              >
                ⏮ Restart
              </button>
            </div>

            <p className="mt-3 text-[11px] font-bold text-muted">Mailboxes · ช่องหน่วยความจำ</p>
            <div className="mt-1 grid grid-cols-10 gap-0.5 font-mono text-[9px]">
              {Array.from({ length: MEMORY_SIZE }, (_, i) => {
                const v = st ? st.memory[i] : program ? program.memory[i] : 0;
                const used = program ? i < program.count : false;
                const here = st && st.status === "running" && st.pc === i;
                return (
                  <div
                    key={i}
                    title={`${i}: ${v} ${disassemble(v)}`}
                    className={`rounded px-0.5 py-0.5 text-center ${
                      here ? "bg-[#F59E0B] text-navy" : used ? "bg-[#EDE9FE] text-navy" : "bg-[#F7F8FC] text-[#C3C9DA]"
                    }`}
                  >
                    <div className="text-[8px] opacity-60">{i}</div>
                    <div className="font-bold">{v}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <p className="text-xs font-extrabold uppercase tracking-wide text-purple">🧪 Tests · การทดสอบ</p>
            <ul className="mt-2 space-y-1.5">
              {entry.tests.map((t, i) => {
                const r = checked?.runs[i];
                const pass = r ? lmcTestPasses(t, r) : null;
                return (
                  <li key={i} className="rounded-xl bg-[#F7F8FC] px-3 py-2 text-xs">
                    <div className="flex items-start gap-2">
                      <span aria-hidden>{pass === null ? "⚪" : pass ? "✅" : "❌"}</span>
                      {t.hidden ? (
                        <span className="font-bold text-navy">
                          Hidden test {i + 1} · การทดสอบลับ {i + 1}
                        </span>
                      ) : (
                        <span className="font-mono font-bold text-navy">
                          in [{t.inputs.join(", ")}] → out [{t.outputs.join(", ")}]
                        </span>
                      )}
                    </div>
                    {r && !pass && !t.hidden && (
                      <p className="mt-1 pl-6 font-mono text-[11px] text-[#BE123C]">
                        got · ได้: [{r.outputs.join(", ")}] {r.status === "halted" ? "" : `(${r.status}${r.error ? `: ${r.error.en}` : ""})`}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="mt-2 text-[11px] text-muted">
              Shortest: {entry.optimalLines} instructions · สั้นที่สุด: {entry.optimalLines} คำสั่ง
            </p>
          </div>

          <div className="rounded-3xl bg-white p-4 shadow-sm">
            <HintButton shown={hintsShown} total={entry.hints.length} disabled={hintsShown >= entry.hints.length} onClick={showHint} />
            {hintsShown > 0 && (
              <ol className="mt-3 space-y-2">
                {entry.hints.slice(0, hintsShown).map((h, i) => (
                  <li key={i} className="rounded-xl bg-[#FFF8E1] px-3 py-2 text-xs">
                    <p className="whitespace-pre-wrap font-mono font-bold text-navy">{h.en}</p>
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
            en: `Write a program that passes ${entry.tests.length} tests.`,
            th: `เขียนโปรแกรมให้ผ่านการทดสอบ ${entry.tests.length} ข้อ`,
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
            en: `Your program: ${won.count} instructions · Shortest: ${entry.optimalLines}`,
            th: `โปรแกรมของเรา ${won.count} คำสั่ง · สั้นที่สุด ${entry.optimalLines} คำสั่ง`,
          }}
          tip={
            hintsShown >= 3
              ? { en: "try again without the last hint for 3 stars.", th: "ลองใหม่โดยไม่ใช้คำใบ้สุดท้ายเพื่อรับ 3 ดาว" }
              : { en: `try it in about ${entry.optimalLines} instructions.`, th: `ลองเขียนให้เหลือราว ${entry.optimalLines} คำสั่ง` }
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
