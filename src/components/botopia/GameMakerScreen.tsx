"use client";

// Game Maker: put 2 to 5 of your own levels together, in the order you choose, into a game with a
// name and a story. The name is built from word lists and the story is picked from a list, so
// there is no free typing anywhere (nothing personal can end up in a game).

import Link from "next/link";
import { useState } from "react";
import { Hud, Modal, RewardToasts, useBotopiaSave, usePlayClock, useSoundScene } from "./ui";
import {
  GAME_A,
  GAME_A_TH,
  GAME_B,
  GAME_B_TH,
  GAME_C,
  GAME_C_TH,
  GAME_ICON,
  GAME_MAX,
  GAME_MIN,
  GAME_STORIES,
  GAME_STORIES_TH,
  MAX_GAMES,
  checkGame,
  gameName,
  rulesOf,
} from "@/lib/botopia/custom";
import { tx, useGameLang } from "@/lib/botopia/lang";
import { type Reward, activeProfile, deleteGame, publishGame } from "@/lib/botopia/save";

const pick = (on: boolean) =>
  `min-h-11 rounded-xl px-3 text-sm font-extrabold ${on ? "bg-[#ff5d8f] text-white shadow-[0_3px_0_#c2185b]" : "bg-[#eef2f6] text-[#1d2a36]"}`;

export default function GameMakerScreen() {
  const lang = useGameLang();
  const { save, update } = useBotopiaSave();
  usePlayClock(update);
  useSoundScene("hub", "meadow", false, save);

  const [levels, setLevels] = useState<string[]>([]);
  const [name, setName] = useState({ icon: 0, a: 0, b: 0, c: 0 });
  const [story, setStory] = useState(0);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [saved, setSaved] = useState<{ id: string; name: string } | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);

  if (!save) return <div className="fixed inset-0 bg-[#8fd3ff]" />;

  const made = save.made ?? [];
  const games = save.games ?? [];
  const title = gameName(name, lang);
  const problem = checkGame({ levels, story }, made, games, lang);
  const me = activeProfile();

  const toggle = (id: string) => setLevels((ls) => (ls.includes(id) ? ls.filter((x) => x !== id) : ls.length >= GAME_MAX ? ls : [...ls, id]));
  const move = (i: number, by: number) =>
    setLevels((ls) => {
      const j = i + by;
      if (j < 0 || j >= ls.length) return ls;
      const next = [...ls];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  const save_ = () => {
    if (problem) return;
    const r = update((s) => {
      const out = publishGame(s, { name: title, story, levels });
      return out ? { out, id: s.games![s.games!.length - 1].id } : null;
    });
    if (!r) return;
    setRewards((x) => [...x, ...r.out]);
    setSaved({ id: r.id, name: title });
  };

  return (
    <div className="fixed inset-0 overflow-y-auto bg-gradient-to-b from-[#ffd6e5] to-[#fff4f8] select-none" lang={lang}>
      <Hud save={save}>
        <div className="pointer-events-auto order-last flex w-full justify-center gap-2 sm:order-none sm:w-auto">
          <Link href="/botopia#family" className="rounded-2xl bg-white/92 px-4 py-2 text-sm font-extrabold text-[#1d2a36] shadow-lg">
            ← {tx(lang, "เกาะครอบครัว", "Family Island")}
          </Link>
          <Link href="/botopia/create" className="rounded-2xl bg-[#ff7a45]/95 px-4 py-2 text-sm font-extrabold text-white shadow-lg">
            🛠 {tx(lang, "สร้างด่าน", "Build a level")}
          </Link>
        </div>
      </Hud>
      <main className="mx-auto max-w-2xl space-y-4 px-4 pt-28 pb-12 sm:pt-24">
        <div className="rounded-3xl bg-white p-5 shadow-xl">
          <h1 className="text-3xl font-extrabold text-[#1d2a36]">🎮 {tx(lang, "สร้างเกม", "Game Maker")}</h1>
          <p className="mt-1 font-bold text-[#6b7a88]">
            {tx(lang, `เอาด่านของเธอ ${GAME_MIN} ถึง ${GAME_MAX} ด่านมารวมเป็นเกมของเธอเอง ครอบครัวจะเล่นตามลำดับและเรื่องราวที่เธอเลือก!`, `Put ${GAME_MIN} to ${GAME_MAX} of your levels together into your own game. Your family plays them in your order, with your story!`)}
          </p>
          {made.length < GAME_MIN && (
            <p className="mt-3 rounded-2xl bg-[#fff6e5] p-3 font-bold text-[#9a6b00]">
              {tx(lang, `เธอมี ${made.length} ด่าน สร้างอย่างน้อย ${GAME_MIN} ด่านก่อน แล้วกลับมาสร้างเกมนะ`, `You have ${made.length} level${made.length === 1 ? "" : "s"}. Build at least ${GAME_MIN} levels first, then come back to make a game.`)}
            </p>
          )}
          {games.length >= MAX_GAMES && (
            <p className="mt-3 rounded-2xl bg-[#fff6e5] p-3 font-bold text-[#9a6b00]">{tx(lang, `เธอมีเกมครบ ${MAX_GAMES} เกมแล้ว ลบสักเกมข้างล่างเพื่อสร้างเกมใหม่นะ`, `You have ${MAX_GAMES} games. Delete one below to make a new one.`)}</p>
          )}
        </div>

        {made.length >= GAME_MIN && games.length < MAX_GAMES && (
          <>
            <section className="rounded-3xl bg-white p-5 shadow" aria-label={tx(lang, "เลือกด่าน", "Pick levels")}>
              <h2 className="text-xl font-extrabold text-[#1d2a36]">{tx(lang, "1. เลือกด่านของเธอ", "1. Pick your levels")}</h2>
              <p className="text-sm font-bold text-[#6b7a88]">{tx(lang, "แตะด่านตามลำดับที่อยากให้เล่น", "Tap levels in the order you want them played.")}</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {made.map((l) => {
                  const at = levels.indexOf(l.id);
                  const r = rulesOf(l);
                  return (
                    <button
                      key={l.id}
                      type="button"
                      aria-pressed={at >= 0}
                      onClick={() => toggle(l.id)}
                      disabled={at < 0 && levels.length >= GAME_MAX}
                      className={`flex min-h-12 items-center gap-2 rounded-2xl border-2 px-3 py-2 text-left font-extrabold disabled:opacity-40 ${at >= 0 ? "border-[#ff5d8f] bg-[#fff0f5]" : "border-[#e3e9ef] bg-white"}`}
                    >
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm ${at >= 0 ? "bg-[#ff5d8f] text-white" : "bg-[#eef2f6] text-[#6b7a88]"}`}>
                        {at >= 0 ? at + 1 : "＋"}
                      </span>
                      <span className="flex-1 text-[#1d2a36]">{l.name}</span>
                      {r.python && <span className="text-xs text-[#22507a]">🐍</span>}
                    </button>
                  );
                })}
              </div>
              {levels.length > 0 && (
                <ol className="mt-3 space-y-1.5" aria-label={tx(lang, "ลำดับการเล่น", "Play order")}>
                  {levels.map((id, i) => (
                    <li key={id} className="flex items-center gap-2 rounded-2xl bg-[#f4f7fb] px-3 py-1.5 font-extrabold text-[#1d2a36]">
                      <span className="w-6 text-center">{i + 1}.</span>
                      <span className="flex-1">{made.find((l) => l.id === id)?.name}</span>
                      <button type="button" aria-label={tx(lang, "เล่นก่อน", "Play earlier")} disabled={i === 0} onClick={() => move(i, -1)} className="h-11 w-11 rounded-xl bg-white text-lg shadow disabled:opacity-30">
                        ↑
                      </button>
                      <button
                        type="button"
                        aria-label={tx(lang, "เล่นทีหลัง", "Play later")}
                        disabled={i === levels.length - 1}
                        onClick={() => move(i, 1)}
                        className="h-11 w-11 rounded-xl bg-white text-lg shadow disabled:opacity-30"
                      >
                        ↓
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <section className="rounded-3xl bg-white p-5 shadow" aria-label={tx(lang, "ตั้งชื่อเกม", "Name your game")}>
              <h2 className="text-xl font-extrabold text-[#1d2a36]">{tx(lang, "2. ตั้งชื่อเกมของเธอ", "2. Name your game")}</h2>
              <div className="mt-2 rounded-2xl bg-[#fff0f5] p-3 text-center text-2xl font-extrabold text-[#1d2a36]">{title}</div>
              {(
                [
                  ["icon", GAME_ICON, GAME_ICON],
                  ["a", GAME_A, GAME_A_TH],
                  ["b", GAME_B, GAME_B_TH],
                  ["c", GAME_C, GAME_C_TH],
                ] as const
              ).map(([k, list, listTh]) => (
                <div key={k} className="mt-2 flex flex-wrap gap-1.5">
                  {list.map((w, i) => (
                    <button key={w} type="button" aria-pressed={name[k] === i} onClick={() => setName((n) => ({ ...n, [k]: i }))} className={pick(name[k] === i)}>
                      {tx(lang, listTh[i], w)}
                    </button>
                  ))}
                </div>
              ))}
            </section>

            <section className="rounded-3xl bg-white p-5 shadow" aria-label={tx(lang, "เลือกเรื่องราว", "Pick a story")}>
              <h2 className="text-xl font-extrabold text-[#1d2a36]">{tx(lang, "3. เลือกเรื่องราว", "3. Pick a story")}</h2>
              <p className="text-sm font-bold text-[#6b7a88]">{tx(lang, "ผู้เล่นจะได้อ่านก่อนเริ่มด่านแรก", "Players read it before the first level.")}</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={tx(lang, "เรื่องราว", "Story")}>
                {GAME_STORIES.map((st, i) => (
                  <button
                    key={st.title}
                    type="button"
                    role="radio"
                    aria-checked={story === i}
                    onClick={() => setStory(i)}
                    className={`rounded-2xl border-2 p-3 text-left ${story === i ? "border-[#ff5d8f] bg-[#fff0f5]" : "border-[#e3e9ef] bg-white"}`}
                  >
                    <span className="block font-extrabold text-[#1d2a36]">
                      <span aria-hidden>{st.icon}</span> {tx(lang, GAME_STORIES_TH[i].title, st.title)}
                    </span>
                    <span className="mt-1 block text-sm font-bold text-[#6b7a88]">{tx(lang, GAME_STORIES_TH[i].text, st.text)}</span>
                  </button>
                ))}
              </div>
            </section>

            <div className="rounded-3xl bg-white p-5 shadow">
              {problem && <p className="mb-2 text-center font-bold text-[#9a6b00]">{problem}</p>}
              <button
                type="button"
                disabled={!!problem}
                onClick={save_}
                className="w-full rounded-2xl bg-[#43c463] py-3 text-xl font-extrabold text-white shadow-[0_4px_0_#2c8c45] disabled:opacity-40"
              >
                {tx(lang, "บันทึกเกมของฉัน 🎮", "Save my game 🎮")}
              </button>
            </div>
          </>
        )}

        <section className="rounded-3xl bg-white p-5 shadow" aria-label={tx(lang, "เกมของเธอ", "Your games")}>
          <h2 className="text-xl font-extrabold text-[#1d2a36]">
            {tx(lang, "เกมของเธอ", "Your games")} {games.length}/{MAX_GAMES}
          </h2>
          {games.length === 0 ? (
            <p className="mt-1 text-sm font-bold text-[#6b7a88]">{tx(lang, "ยังไม่มีเกม เกมแรกของเธอจะได้เหรียญตรา Game Maker!", "No games yet. Your first game earns the Game Maker badge!")}</p>
          ) : (
            <div className="mt-2 grid gap-2">
              {games.map((g) => (
                <div key={g.id} className="flex flex-wrap items-center gap-2 rounded-2xl bg-[#f4f7fb] p-3">
                  <span className="flex-1 font-extrabold text-[#1d2a36]">
                    {g.name}
                    <span className="block text-xs text-[#6b7a88]">{tx(lang, `${g.levels.length} ด่าน`, `${g.levels.length} levels`)}</span>
                  </span>
                  <Link href={`/botopia/game/${me}/${g.id}`} className="flex min-h-11 items-center rounded-xl bg-white px-3 text-sm font-extrabold text-[#1d2a36] shadow">
                    {tx(lang, "เล่น", "Play")}
                  </Link>
                  {confirm === g.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          update((s) => deleteGame(s, g.id));
                          setConfirm(null);
                        }}
                        className="min-h-11 rounded-xl bg-[#e5383b] px-3 text-sm font-extrabold text-white"
                      >
                        {tx(lang, "ใช่ ลบเลย", "Yes, delete it")}
                      </button>
                      <button type="button" onClick={() => setConfirm(null)} className="min-h-11 rounded-xl px-2 text-sm font-extrabold text-[#6b7a88]">
                        {tx(lang, "เก็บไว้", "Keep it")}
                      </button>
                    </>
                  ) : (
                    <button type="button" onClick={() => setConfirm(g.id)} className="min-h-11 rounded-xl px-3 text-sm font-extrabold text-[#b04345]">
                      {tx(lang, "ลบ", "Delete")}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
          <p className="mt-2 text-xs font-bold text-[#6b7a88]">{tx(lang, "ลบเกมแล้วด่านยังอยู่ เกมจะแสดงให้เฉพาะโปรไฟล์บนเครื่องนี้", "Deleting a game keeps its levels. Games only show to profiles on this device.")}</p>
        </section>
      </main>

      <RewardToasts rewards={rewards} />
      {saved && (
        <Modal label={tx(lang, "บันทึกเกมแล้ว", "Game saved")}>
          <div className="text-center">
            <div className="text-6xl" aria-hidden>
              🎉
            </div>
            <h2 className="mt-1 text-3xl font-extrabold text-[#1d2a36]">{saved.name}</h2>
            <p className="mt-1 font-bold text-[#6b7a88]">{tx(lang, "พร้อมแล้ว! ครอบครัวเล่นได้จากเกาะครอบครัว", "is ready! Your family can play it from Family Island.")}</p>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Link href={`/botopia/game/${me}/${saved.id}`} className="rounded-2xl bg-[#43c463] py-3 text-center text-lg font-extrabold text-white shadow-[0_4px_0_#2c8c45]">
              {tx(lang, "ลองเล่น ▶", "Try it ▶")}
            </Link>
            <button
              type="button"
              onClick={() => {
                setSaved(null);
                setLevels([]);
              }}
              className="rounded-2xl bg-white py-3 text-lg font-extrabold text-[#1d2a36] shadow ring-2 ring-[#e3e9ef]"
            >
              {tx(lang, "เสร็จแล้ว", "Done")}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
