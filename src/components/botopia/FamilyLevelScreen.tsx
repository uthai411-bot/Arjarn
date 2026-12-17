"use client";

// Play a level that someone in the family built in Creator Mode, by the rules its maker set.
//   ★ win by the level's goal (the flag, or every gear and then the flag)
//   ★ use no more blocks (or Python lines) than the level's maker
// Rules can also forbid blocks and give Nano a backpack (a hard limit on blocks). FamilyPlay is
// shared with GameScreen, which plays a maker's levels one after another as a game.

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { BotopiaEngine } from "./engine";
import CodePanel from "./CodePanel";
import Py2Panel from "./Py2Panel";
import { Hud, Modal, Recap, RewardToasts, StopHere, TouchControls, nextClass, playedEnough, useBotopiaSave, usePlayClock, useSoundScene } from "./ui";
import { type Program, countBlocks } from "@/lib/botopia/program";
import type { Py2Program } from "@/lib/botopia/py2";
import { runProgram } from "@/lib/botopia/sim";
import { GOALS, PAL_NAME, checkBackpack, checkRules, customCodeLevel, knownPalette, parseCustom, rulesOf, withPlayerIsland } from "@/lib/botopia/custom";
import { madeStillWins, relaxMade, runCustomPy } from "@/lib/botopia/custom-py";
import { type Member, family } from "@/lib/botopia/family";
import { type BotopiaSave, type CustomLevel, type MadeGame, type Reward, completeFamilyLevel, completeGameLevel, islandsCleared } from "@/lib/botopia/save";
import { reportCoding } from "@/lib/schedule/events";
import { type Lang, tx, useGameLang } from "@/lib/botopia/lang";

const GOAL_TH: Record<string, string> = { flag: "พานาโนไปที่ธง", gears: "เก็บเฟืองให้ครบ แล้วไปที่ธง" };
const PAL_TH: Record<string, string> = {
  F: "เดินหน้า",
  L: "เลี้ยวซ้าย",
  R: "เลี้ยวขวา",
  J: "กระโดดไปข้างหน้า",
  M: "ขุด",
  Z: "รอ",
  rep: "ทำซ้ำ",
  until: "ทำซ้ำจนถึงธง",
  while: "ทำซ้ำขณะที่",
  if: "ถ้า",
  ifelse: "ถ้า / ไม่งั้น",
  fn: "ท่าของฉันและบล็อกของเธอเอง",
  count: "ตัวนับ",
};

export interface FoundLevel {
  member: Member;
  lv: CustomLevel;
  /** the maker's saved program no longer wins (Nano's moves changed since): the level plays without
   *  its backpack, and any win earns both stars */
  stale: boolean;
}

/** Read a family member's level once the player's own save has loaded (both live in localStorage).
 *  undefined while loading, null when it is gone. */
export function useFamilyLevel(owner: string, id: string, loaded: boolean): FoundLevel | null | undefined {
  return useMemo(() => {
    if (!loaded) return undefined;
    const m = family().find((x) => x.profile.id === owner);
    const lv = m?.save?.made?.find((l) => l.id === id);
    if (!m || !lv) return null;
    const stale = !madeStillWins(lv);
    return { member: m, lv: stale ? relaxMade(lv) : lv, stale };
  }, [loaded, owner, id]);
}

/** Where a level sits in a game, and what to do after winning it. */
export interface GameStep {
  game: MadeGame;
  index: number;
  count: number;
  onNext: () => void;
}

export default function FamilyLevelScreen({ owner, id }: { owner: string; id: string }) {
  const { save, update } = useBotopiaSave();
  usePlayClock(update);
  const found = useFamilyLevel(owner, id, save !== null);
  const look = rulesOf(found?.lv ?? {});
  useSoundScene("hub", look.theme, look.night, save);
  return <FamilyPlay save={save} update={update} owner={owner} id={id} found={found} />;
}

/** The rules of a made level, as short lines for the player. */
export function RuleList({ lv, mine, who, stale = false, lang: langProp }: { lv: CustomLevel; mine: boolean; who: string; stale?: boolean; lang?: Lang }) {
  const hookLang = useGameLang();
  const lang = langProp ?? hookLang;
  const r = rulesOf(lv);
  const unit = r.python ? tx(lang, "บรรทัด", "lines") : tx(lang, "บล็อก", "blocks");
  const goal = GOALS.find((g) => g.id === r.goal)!;
  const gears = lv.objects.join("").includes("G");
  return (
    <ul className="mt-3 space-y-1.5 font-bold text-[#1d2a36]">
      <li>
        ★ {r.goal === "gears" && !gears ? tx(lang, "พานาโนไปที่ธง", "Get Nano to the flag") : tx(lang, GOAL_TH[goal.id], goal.short)} <span aria-hidden>{gears || r.goal === "flag" ? goal.icon : "🚩"}</span>
      </li>
      {!mine && !stale && (
        <li>
          {tx(lang, `★ ใช้ ${lv.par} ${unit} หรือน้อยกว่า (คะแนนของ ${who})`, `★ Use ${lv.par} ${unit} or fewer (${who}'s score)`)}
        </li>
      )}
      {stale && (
        <li className="rounded-xl bg-[#fff6e5] px-2 py-1 text-sm text-[#9a6b00]">
          {mine
            ? tx(lang, "ท่าเคลื่อนที่ของนาโนเปลี่ยนไปตั้งแต่เธอสร้างด่านนี้: กระโดดขึ้นหรือลงได้แค่หนึ่งขั้น และขุดต้องมีหิน โปรแกรมเก่าของเธอต้องมีแผนใหม่ หาเจอไหม?", "Nano's moves changed since you made this level: Jump only climbs or drops a step, and Mine needs a rock. Your old program needs a new plan. Can you find one?")
            : tx(lang, "ท่าเคลื่อนที่ของนาโนเปลี่ยนไปตั้งแต่สร้างด่านนี้: กระโดดขึ้นหรือลงได้แค่หนึ่งขั้น และขุดต้องมีหิน ชนะแบบไหนก็ได้สองดาวเลย!", "Nano's moves changed since this level was made: Jump only climbs or drops a step, and Mine needs a rock. Any win earns both stars!")}
        </li>
      )}
      {r.goal === "flag" && gears && <li className="text-sm text-[#6b7a88]">{tx(lang, "เฟืองเป็นโบนัสในด่านนี้ ไม่ต้องเก็บก็ได้", "Gears are a bonus here: you don't have to collect them.")}</li>}
      {r.backpack !== null && (
        <li className="rounded-xl bg-[#e6fafa] px-2 py-1 text-[#007a7a]">
          {tx(lang, `🎒 กติกา: กระเป๋าของนาโนใส่ได้ ${r.backpack} ${unit} โปรแกรมที่ยาวกว่านี้ชนะไม่ได้`, `🎒 Rule: Nano's backpack holds ${r.backpack} ${unit}. A longer program can't win.`)}
        </li>
      )}
      {r.python && <li className="rounded-xl bg-[#e8f1fb] px-2 py-1 text-[#22507a]">{tx(lang, "🐍 กติกา: เขียนโปรแกรมด้วยไพทอน", "🐍 Rule: write your program in Python.")}</li>}
      {!r.python && r.blocks && <li className="text-sm text-[#6b7a88]">{tx(lang, "บล็อกที่ใช้ได้:", "Blocks you may use:")} {r.blocks.map((p) => (lang === "th" ? (PAL_TH[p] ?? PAL_NAME[p]) : PAL_NAME[p])).join(lang === "th" ? ", " : ", ")}.</li>}
    </ul>
  );
}

export function FamilyPlay({
  save,
  update,
  owner,
  id,
  found,
  game,
}: {
  save: BotopiaSave | null;
  update: ReturnType<typeof useBotopiaSave>["update"];
  owner: string;
  id: string;
  found: FoundLevel | null | undefined;
  game?: GameStep;
}) {
  const lang = useGameLang();
  const hostRef = useRef<HTMLDivElement>(null);
  const engRef = useRef<BotopiaEngine | null>(null);
  const loaded = save !== null;

  const mine = !!found?.member.me;
  const rules = useMemo(() => rulesOf(found?.lv ?? {}), [found]);
  const parsed = useMemo(() => (found ? parseCustom(found.lv) : null), [found]);
  const level = useMemo(
    () => (found && save ? customCodeLevel(found.lv, knownPalette(save.levels)) : null),
    // the palette only depends on finished levels, which can't change while playing here
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [found, loaded],
  );
  const pyMaps = useMemo(() => (found ? [withPlayerIsland(found.lv)] : []), [found]);

  const [running, setRunning] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [fail, setFail] = useState<{ msg: string; path: string | null } | null>(null);
  const [fast, setFast] = useState(false);
  const [intro, setIntro] = useState(true);
  const [won, setWon] = useState<{ blocks: number; rewards: Reward[] } | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [recap, setRecap] = useState(false);
  const [output, setOutput] = useState<string[][] | null>(null);

  useEffect(() => {
    if (!save || !parsed || !hostRef.current) return;
    const low = (navigator.hardwareConcurrency ?? 8) <= 4;
    const e = new BotopiaEngine(hostRef.current, {}, low);
    engRef.current = e;
    e.setParts(islandsCleared(save));
    e.loadLevel(parsed, save.look, { placed: new Set(), mined: new Set(), lostTaken: true, theme: rules.theme, night: rules.night });
    return () => {
      e.dispose();
      engRef.current = null;
    };
    // built once the save and the level are ready
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, parsed]);

  useEffect(() => {
    if (engRef.current) engRef.current.paused = intro || won !== null;
  }, [intro, won]);

  if (found === null)
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#8fd3ff] p-4" lang={lang}>
        <div className="max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl">
          <h1 className="text-2xl font-extrabold text-[#1d2a36]">{tx(lang, "ไม่พบด่านนี้", "Level not found")}</h1>
          <p className="mt-2 font-bold text-[#6b7a88]">{tx(lang, "คนสร้างอาจลบไปแล้ว", "Its builder may have deleted it.")}</p>
          <Link href="/botopia#family" className="mt-4 inline-block rounded-2xl bg-[#00a6a6] px-5 py-3 font-extrabold text-white">
            {tx(lang, "กลับไปเกาะครอบครัว", "Back to Family Island")}
          </Link>
        </div>
      </div>
    );

  const who = found?.member.profile;
  const rec = save?.played?.[`${owner}/${id}`];
  const unit = rules.python ? tx(lang, "บรรทัด", "lines") : tx(lang, "บล็อก", "blocks");

  /** Record the win (and the game step) in this child's save, then celebrate. */
  const winWith = (blocks: number) => {
    if (!found) return;
    const out =
      update((s) => [...completeFamilyLevel(s, owner, id, blocks, found.stale ? blocks : found.lv.par), ...(game ? completeGameLevel(s, owner, game.game, id) : [])]) ?? [];
    reportCoding(`family:${owner}:${id}`);
    setRewards((x) => [...x, ...out]);
    window.setTimeout(() => setWon({ blocks, rewards: out }), 600);
  };

  const runCode = async (prog: Program) => {
    const e = engRef.current;
    if (!e || running || !parsed || !found) return;
    setFail(null);
    const why = checkRules(found.lv, prog);
    if (why) return setFail({ msg: why, path: null });
    const r = runProgram(parsed, prog);
    if (!r.steps.length) return setFail({ msg: r.message, path: null });
    setRunning(true);
    e.resetNano();
    const finished = await e.play([r.reason === "loop" ? r.steps.slice(0, 40) : r.steps], fast ? 240 : 480, setActive);
    setActive(null);
    setRunning(false);
    if (!finished) return;
    if (!r.win) return setFail({ msg: r.message, path: r.failPath ?? null });
    winWith(countBlocks(prog));
  };

  const runPy = async (prog: Py2Program) => {
    const e = engRef.current;
    if (!e || running || !found) return;
    setFail(null);
    const why = checkBackpack(found.lv, prog.lines);
    if (why) return setFail({ msg: why, path: null });
    const r = runCustomPy(found.lv, prog);
    if (r.reason === "empty") return setFail({ msg: r.message, path: null });
    setOutput(null);
    setRunning(true);
    e.resetNano();
    const finished = r.steps.length ? await e.play([r.reason === "loop" ? r.steps.slice(0, 60) : r.steps], fast ? 240 : 480, setActive) : true;
    setActive(null);
    setRunning(false);
    setOutput([r.output]);
    if (!finished) return;
    if (!r.win) return setFail({ msg: r.message, path: r.failPath ?? null });
    winWith(prog.lines);
  };

  const stop = () => {
    engRef.current?.resetNano();
    setRunning(false);
    setActive(null);
  };
  const onEdit = () => {
    setFail(null);
    if (!running) engRef.current?.resetNano();
  };
  const last = game ? game.index + 1 >= game.count : false;
  const goal = GOALS.find((g) => g.id === rules.goal)!;

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-[#8fd3ff] select-none lg:flex-row" lang={lang}>
      <div className="relative min-h-0 flex-1">
        <div ref={hostRef} className="absolute inset-0" />
        {save && found && (
          <>
            <Hud save={save}>
              <div className="pointer-events-auto order-last flex w-full justify-center gap-2 sm:order-none sm:w-auto">
                <Link href="/botopia#family" className="rounded-2xl bg-white/92 px-4 py-2 text-sm font-extrabold text-[#1d2a36] shadow-lg">
                  {tx(lang, "← เกาะครอบครัว", "← Family Island")}
                </Link>
                <button type="button" onClick={() => setIntro(true)} className="rounded-2xl bg-[#00a6a6]/95 px-4 py-2 text-sm font-extrabold text-white shadow-lg">
                  {game ? `${game.index + 1}/${game.count} · ` : ""}
                  {found.lv.name}
                </button>
              </div>
            </Hud>
            <TouchControls
              onMove={(x, y) => {
                if (engRef.current) Object.assign(engRef.current.input, { x, y });
              }}
              onJump={(d) => {
                if (engRef.current) engRef.current.input.jump = d;
              }}
              onDash={(d) => {
                if (engRef.current) engRef.current.input.dash = d;
              }}
            />
            <RewardToasts rewards={rewards} />
          </>
        )}
      </div>

      <section
        aria-label={tx(lang, "โปรแกรมของนาโน", "Nano's program")}
        className="flex h-[52%] w-full shrink-0 flex-col gap-3 overflow-y-auto border-t-4 border-[#1d2a36] bg-[#f4f7fb] p-3 lg:h-full lg:w-[420px] lg:border-l-4 lg:border-t-0 lg:p-4"
      >
        {found && (
          <p className="rounded-2xl bg-[#e6fafa] px-3 py-2 text-sm font-extrabold text-[#007a7a]">
            <span aria-hidden>{goal.icon}</span> {tx(lang, "เป้าหมาย:", "Goal:")} {rules.goal === "gears" && !found.lv.objects.join("").includes("G") ? tx(lang, "พานาโนไปที่ธง", "Get Nano to the flag") : tx(lang, GOAL_TH[goal.id], goal.short)}
            {rules.backpack !== null && tx(lang, ` · 🎒 สูงสุด ${rules.backpack} ${unit}`, ` · 🎒 ${rules.backpack} ${unit} max`)}
          </p>
        )}
        {level &&
          (rules.python ? (
            <Py2Panel
              key={id}
              level={level}
              maps={pyMaps}
              running={running}
              active={active}
              failPath={fail?.path ?? null}
              output={output}
              onRun={runPy}
              onStop={stop}
              onEdit={onEdit}
              fast={fast}
              setFast={setFast}
              backpack={rules.backpack}
            />
          ) : (
            <CodePanel
              key={id}
              level={level}
              running={running}
              active={active}
              failPath={fail?.path ?? null}
              onRun={runCode}
              onStop={stop}
              onEdit={onEdit}
              fast={fast}
              setFast={setFast}
              myBlocks={save?.myBlocks}
              backpack={rules.backpack}
            />
          ))}
        {fail && (
          <div className="rounded-2xl border-2 border-[#e5383b] bg-[#fff0f0] p-3 text-sm font-bold text-[#8c1d1f]" role="status">
            {fail.msg}
          </div>
        )}
        {rec?.done && (
          <p className="text-xs font-bold text-[#6b7a88]">
            {tx(lang, "ดีที่สุดของเธอ:", "Your best:")} {"★".repeat(rec.stars)}
            {"☆".repeat(2 - rec.stars)} · {rec.best} {unit}
          </p>
        )}
      </section>

      {save && found && intro && (
        <Modal label={tx(lang, "ด่านของครอบครัว", "Family level")} onClose={() => setIntro(false)}>
          <span className="inline-block rounded-lg bg-[#00a6a6] px-2 py-0.5 text-xs font-extrabold uppercase text-white">
            {game ? tx(lang, `${game.game.name} · ด่าน ${game.index + 1} จาก ${game.count}`, `${game.game.name} · Level ${game.index + 1} of ${game.count}`) : tx(lang, "เกาะครอบครัว", "Family Island")}
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-[#1d2a36]">{found.lv.name}</h1>
          <p className="mt-1 font-bold text-[#6b7a88]">
            {tx(lang, "สร้างโดย", "Built by")} {who?.avatarEmoji} {mine ? tx(lang, "เธอ", "you") : who?.name}
          </p>
          {mine && (
            <p className="mt-3 rounded-2xl bg-[#fff6e5] p-3 font-bold text-[#9a6b00]">
              {tx(lang, "นี่คือด่านของเธอเอง! ทดสอบกี่รอบก็ได้ ครอบครัวของเธอเล่นได้จากเกาะครอบครัว", "This is your level! Test it as much as you like. Your family plays it from Family Island.")}
            </p>
          )}
          <RuleList lv={found.lv} mine={mine} who={who?.name ?? ""} stale={found.stale} lang={lang} />
          <button type="button" onClick={() => setIntro(false)} className="mt-4 w-full rounded-2xl bg-[#00a6a6] py-3 text-xl font-extrabold text-white shadow-[0_4px_0_#007a7a]">
            {tx(lang, "ไปกันเลย!", "Let's go!")}
          </button>
        </Modal>
      )}

      {save && found && won && (
        <Modal label={tx(lang, "จบด่านแล้ว", "Level finished")}>
          <div className="text-center">
            {game && (
              <div className="text-5xl" aria-hidden>
                {last ? "🏆" : "🎉"}
              </div>
            )}
            <h2 className="text-3xl font-extrabold text-[#1d2a36]">
              {game ? (last ? tx(lang, "จบด่านสุดท้ายแล้ว!", "Last level done!") : tx(lang, `ผ่านด่าน ${game.index + 1} จาก ${game.count} แล้ว!`, `Level ${game.index + 1} of ${game.count} done!`)) : mine ? tx(lang, "ด่านของเธอใช้ได้จริง!", "Your level works!") : tx(lang, "เธอทำได้แล้ว!", "You did it!")}
            </h2>
            {!mine && (
              <div className="mt-2 flex justify-center gap-2 text-6xl">
                {[true, found.stale || won.blocks <= found.lv.par].map((ok, i) => (
                  <span key={i} className="botopia-star" style={{ color: ok ? "#ffb020" : "#d5dde5", animationDelay: `${i * 0.25}s` }} aria-hidden>
                    ★
                  </span>
                ))}
              </div>
            )}
            <p className="mt-2 font-bold text-[#1d2a36]">
              {tx(lang, `เธอใช้ ${won.blocks} ${unit}`, `You used ${won.blocks} ${unit}.`)}{" "}
              {!mine &&
                !found.stale &&
                (won.blocks < found.lv.par
                  ? tx(lang, `น้อยกว่า ${found.lv.par} ของ${who?.name}! ไปบอกเขาเลย!`, `That's fewer than ${who?.name}'s ${found.lv.par}! Tell them!`)
                  : won.blocks === found.lv.par
                    ? tx(lang, `เท่ากับ${who?.name}เลย!`, `Same as ${who?.name}!`)
                    : tx(lang, `${who?.name} ใช้ ${found.lv.par} หาทางที่สั้นกว่านี้ได้ไหม?`, `${who?.name} used ${found.lv.par}. Can you find a shorter way?`))}
            </p>
          </div>
          {won.rewards.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {won.rewards.map((r, i) => (
                <span key={i} className="rounded-xl bg-[#f0ebff] px-3 py-1 text-sm font-extrabold text-[#5530c4]">
                  {r.kind === "badge" ? `${tx(lang, "เหรียญตรา", "Badge")}: ${r.text}` : r.text}
                </span>
              ))}
            </div>
          )}
          <StopHere save={save} onStop={() => setRecap(true)} />
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {game ? (
              <button type="button" onClick={game.onNext} className={nextClass(playedEnough(save))}>
                {last ? tx(lang, "จบเกม 🏆", "Finish the game 🏆") : tx(lang, "ด่านต่อไป ▶", "Next level ▶")}
              </button>
            ) : (
              <Link href="/botopia#family" className={nextClass(playedEnough(save))}>
                {tx(lang, "เกาะครอบครัว", "Family Island")}
              </Link>
            )}
            <button
              type="button"
              onClick={() => {
                setWon(null);
                stop();
              }}
              className="rounded-2xl bg-white py-3 text-lg font-extrabold text-[#1d2a36] shadow ring-2 ring-[#e3e9ef]"
            >
              {tx(lang, `ลองใช้ ${unit} ให้น้อยลง`, `Try fewer ${unit}`)}
            </button>
          </div>
        </Modal>
      )}
      {recap && save && <Recap save={save} onClose={() => setRecap(false)} />}
    </div>
  );
}
