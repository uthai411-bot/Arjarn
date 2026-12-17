"use client";

// Play a game someone in the family made: their story first, then their levels one after another
// (each by its own rules), a small celebration between levels and a trophy at the end. Progress is
// kept in the player's own save, so a game can be finished over several days. No timers, no lives:
// a level can be tried as often as you like.

import Link from "next/link";
import { useMemo, useState } from "react";
import { FamilyPlay, useFamilyLevel } from "./FamilyLevelScreen";
import { tx, useGameLang } from "@/lib/botopia/lang";
import { Hud, Recap, StopHere, useBotopiaSave, usePlayClock, useSoundScene } from "./ui";
import { GAME_STORIES, nextGameLevel, rulesOf } from "@/lib/botopia/custom";
import { family } from "@/lib/botopia/family";

type Phase = "story" | "level" | "trophy";

// Thai for the family-game stories (same order as GAME_STORIES)
const STORY_TH: Array<{ title: string; text: string }> = [
  { title: "เฟืองที่หายไป", text: "พายุพัดเฟืองของนาโนกระจายไปทั่วเกาะ ช่วยนาโนหาทางกลับบ้านทีละเกาะนะ!" },
  { title: "ปาร์ตี้สนุก", text: "วันนี้วันเกิดนาโน! พานาโนข้ามทุกเกาะไปให้ถึงธงปาร์ตี้ทันกินเค้กนะ" },
  { title: "มังกรใจดี", text: "มังกรใจดีอยากพานาโนไปดูที่โปรดของมัน เธอตามรอยข้ามทุกเกาะได้ไหม?" },
  { title: "หุ่นยนต์อวกาศ", text: "นาโนลงจอดบนเกาะแปลกใหม่ไกลจากบ้าน สำรวจทีละเกาะแล้วปักธงกันเลย!" },
  { title: "แผนที่ขุมทรัพย์", text: "นาโนเจอแผนที่ขุมทรัพย์เก่า แต่ละเกาะคือชิ้นส่วนของแผนที่ ตามหาให้ครบนะ!" },
  { title: "หุบเขาภูเขาไฟ", text: "พื้นสั่นไหวและทางก็ยากมาก วางแผนให้ดี นาโนจะข้ามไปได้แน่" },
  { title: "ประตูปราสาท", text: "ประตูปราสาทจะเปิดให้หุ่นยนต์ที่ข้ามครบทุกเกาะเท่านั้น เธอเป็นนักเขียนโค้ดคนเก่งคนนั้นไหม?" },
  { title: "สะพานสายรุ้ง", text: "ทุกเกาะที่เธอเล่นจบจะเพิ่มสีให้สะพานสายรุ้ง เล่นให้จบทุกเกาะเพื่อให้สะพานสว่างขึ้นนะ!" },
];

export default function GameScreen({ owner, gameId }: { owner: string; gameId: string }) {
  const lang = useGameLang();
  const { save, update } = useBotopiaSave();
  usePlayClock(update);
  const loaded = save !== null;

  const found = useMemo(() => {
    if (!loaded) return undefined;
    const m = family().find((x) => x.profile.id === owner);
    const g = m?.save?.games?.find((x) => x.id === gameId);
    return m && g ? { member: m, game: g } : null;
  }, [loaded, owner, gameId]);

  const [phase, setPhase] = useState<Phase>("story");
  const [cur, setCur] = useState(0);
  const [recap, setRecap] = useState(false);
  const levelId = found?.game.levels[cur] ?? "";
  const level = useFamilyLevel(owner, levelId, loaded);
  const look = rulesOf(phase === "level" && level ? level.lv : {});
  useSoundScene("hub", look.theme, look.night, save);

  if (found === null)
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#8fd3ff] p-4" lang={lang}>
        <div className="max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl">
          <h1 className="text-2xl font-extrabold text-[#1d2a36]">{tx(lang, "ไม่เจอเกมนี้", "Game not found")}</h1>
          <p className="mt-2 font-bold text-[#6b7a88]">{tx(lang, "คนทำเกมอาจแก้ไขหรือลบไปแล้วนะ", "Its maker may have changed or deleted it.")}</p>
          <Link href="/botopia#family" className="mt-4 inline-block rounded-2xl bg-[#00a6a6] px-5 py-3 font-extrabold text-white">
            {tx(lang, "กลับไปเกาะครอบครัว", "Back to Family Island")}
          </Link>
        </div>
      </div>
    );
  if (!save || !found) return <div className="fixed inset-0 bg-[#8fd3ff]" />;

  const { game, member } = found;
  const mine = member.me;
  const play = save.gamePlays?.[`${owner}/${gameId}`];
  const story = GAME_STORIES[game.story] ?? GAME_STORIES[0];
  const made = member.save?.made ?? [];
  const nextId = mine ? null : nextGameLevel(game, play);
  const startAt = nextId ? game.levels.indexOf(nextId) : 0;
  const started = !!play?.cleared.some((id) => game.levels.includes(id));

  const start = (i: number) => {
    setCur(i);
    setPhase("level");
  };

  if (phase === "level")
    return (
      <FamilyPlay
        key={levelId}
        save={save}
        update={update}
        owner={owner}
        id={levelId}
        found={level}
        game={{
          game,
          index: cur,
          count: game.levels.length,
          onNext: () => (cur + 1 < game.levels.length ? setCur(cur + 1) : setPhase("trophy")),
        }}
      />
    );

  return (
    <div className="fixed inset-0 overflow-y-auto bg-gradient-to-b from-[#8fd3ff] to-[#d9f2ff] select-none" lang={lang}>
      <Hud save={save}>
        <div className="pointer-events-auto order-last flex w-full justify-center gap-2 sm:order-none sm:w-auto">
          <Link href="/botopia#family" className="rounded-2xl bg-white/92 px-4 py-2 text-sm font-extrabold text-[#1d2a36] shadow-lg">
            {tx(lang, "← เกาะครอบครัว", "← Family Island")}
          </Link>
        </div>
      </Hud>
      <main className="mx-auto max-w-xl px-4 pt-28 pb-10 sm:pt-24">
        {phase === "story" ? (
          <div className="rounded-3xl bg-white p-5 shadow-xl">
            <span className="inline-block rounded-lg bg-[#ff5d8f] px-2 py-0.5 text-xs font-extrabold uppercase text-white">{tx(lang, "เกมของครอบครัว", "A family game")}</span>
            <h1 className="mt-2 text-3xl font-extrabold text-[#1d2a36]">{game.name}</h1>
            <p className="mt-1 font-bold text-[#6b7a88]">
              {tx(lang, "สร้างโดย", "Made by")} {member.profile.avatarEmoji} {mine ? tx(lang, "เธอเอง", "you") : member.profile.name}
            </p>
            <div className="mt-4 rounded-2xl bg-[#fff6e5] p-4">
              <div className="text-4xl" aria-hidden>
                {story.icon}
              </div>
              <h2 className="mt-1 text-xl font-extrabold text-[#9a6b00]">{tx(lang, (STORY_TH[game.story] ?? STORY_TH[0]).title, story.title)}</h2>
              <p className="mt-1 text-lg font-bold text-[#1d2a36]">{tx(lang, (STORY_TH[game.story] ?? STORY_TH[0]).text, story.text)}</p>
            </div>
            <h3 className="mt-4 font-extrabold text-[#1d2a36]">
              {tx(lang, `${game.levels.length} ด่าน`, `${game.levels.length} levels`)} {play?.done && tx(lang, "· 🏆 เธอชนะเกมนี้แล้ว!", "· 🏆 You won this game!")}
            </h3>
            <ol className="mt-2 grid gap-2">
              {game.levels.map((id, i) => {
                const lv = made.find((l) => l.id === id);
                const done = play?.cleared.includes(id);
                const r = lv ? rulesOf(lv) : null;
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => start(i)}
                      className="flex min-h-12 w-full items-center gap-2 rounded-2xl border-2 border-[#e3e9ef] bg-white px-3 py-2 text-left font-extrabold text-[#1d2a36] hover:border-[#00a6a6]"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#eef2f6] text-sm">{done ? "✓" : i + 1}</span>
                      <span className="flex-1">{lv?.name ?? tx(lang, "ด่าน", "Level")}</span>
                      {r?.python && <span className="text-xs text-[#22507a]">🐍 Python</span>}
                      {r && r.backpack !== null && <span className="text-xs text-[#007a7a]">🎒 {r.backpack}</span>}
                    </button>
                  </li>
                );
              })}
            </ol>
            <button
              type="button"
              onClick={() => start(startAt)}
              className="mt-4 w-full rounded-2xl bg-[#43c463] py-3 text-xl font-extrabold text-white shadow-[0_4px_0_#2c8c45]"
            >
              {play?.done ? tx(lang, "เล่นอีกครั้ง ▶", "Play again ▶") : started && !mine && nextId ? tx(lang, `เล่นต่อ: ด่าน ${startAt + 1} ▶`, `Continue: level ${startAt + 1} ▶`) : tx(lang, "เริ่มเกม ▶", "Start the game ▶")}
            </button>
            {mine && <p className="mt-2 text-center text-xs font-bold text-[#6b7a88]">{tx(lang, "นี่คือเกมของเธอ ลองเล่นได้เต็มที่เลย!", "This is your game. Test it as much as you like!")}</p>}
          </div>
        ) : !mine && !play?.done && nextId ? (
          <div className="rounded-3xl bg-white p-6 text-center shadow-xl">
            <div className="text-6xl" aria-hidden>
              🗺️
            </div>
            <h1 className="mt-2 text-3xl font-extrabold text-[#1d2a36]">{tx(lang, "ใกล้ถึงแล้ว!", "Almost there!")}</h1>
            <p className="mt-2 font-bold text-[#1d2a36]">{tx(lang, "เธอมาถึงตอนท้ายแล้ว แต่ยังมีด่านที่รออยู่ เล่นให้ครบทุกด่านเพื่อรับถ้วยรางวัลนะ", "You reached the end, but a level is still waiting. Finish every level to win the trophy.")}</p>
            <button
              type="button"
              onClick={() => start(startAt)}
              className="mt-4 w-full rounded-2xl bg-[#43c463] py-3 text-xl font-extrabold text-white shadow-[0_4px_0_#2c8c45]"
            >
              {tx(lang, `เล่นด่าน ${startAt + 1} ▶`, `Play level ${startAt + 1} ▶`)}
            </button>
          </div>
        ) : (
          <div className="rounded-3xl bg-white p-6 text-center shadow-xl">
            <div className="botopia-star text-8xl" aria-hidden>
              🏆
            </div>
            <h1 className="mt-2 text-3xl font-extrabold text-[#1d2a36]">{tx(lang, "เธอเล่นเกมจบแล้ว!", "You finished the game!")}</h1>
            <p className="mt-1 text-xl font-extrabold text-[#9a6b00]">{game.name}</p>
            <p className="mt-2 font-bold text-[#1d2a36]">
              {mine
                ? tx(lang, "ทุกด่านในเกมของเธอเล่นได้แล้ว ครอบครัวเล่นได้เลย!", "Every level of your game works. Your family can play it now!")
                : tx(lang, `เธอผ่านครบทั้ง ${game.levels.length} ด่าน ไปบอก ${member.profile.name} ว่าเธอชนะเกมของเขานะ!`, `You beat all ${game.levels.length} levels. Tell ${member.profile.name} you won their game!`)}
            </p>
            <StopHere save={save} onStop={() => setRecap(true)} />
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <Link href="/botopia#family" className="rounded-2xl bg-[#00a6a6] py-3 text-center text-lg font-extrabold text-white shadow-[0_4px_0_#007a7a]">
                {tx(lang, "เกาะครอบครัว", "Family Island")}
              </Link>
              <button type="button" onClick={() => setPhase("story")} className="rounded-2xl bg-white py-3 text-lg font-extrabold text-[#1d2a36] shadow ring-2 ring-[#e3e9ef]">
                {tx(lang, "ดูด่านทั้งหมด", "See the levels")}
              </button>
            </div>
          </div>
        )}
      </main>
      {recap && <Recap save={save} onClose={() => setRecap(false)} />}
    </div>
  );
}
