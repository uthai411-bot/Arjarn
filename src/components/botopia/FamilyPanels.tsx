"use client";

// Plaza panels: Family Island (team stars and levels the family built) and the Skill Map.

import Link from "next/link";
import { useMemo, useState } from "react";
import { type BotopiaSave, SHOP, deleteLevel, itemLock } from "@/lib/botopia/save";
import { family, familyGames, familyLevels, memberStars, playersOf, teamStars, winnersOf } from "@/lib/botopia/family";
import { GAME_MIN, MAX_GAMES, MAX_MADE, gamesLostWith, nextGameLevel, rulesOf, type MadeLevel } from "@/lib/botopia/custom";
import { growth, skillScores } from "@/lib/botopia/skills";
import { islandOf } from "@/lib/botopia/world";
import { tx, useGameLang } from "@/lib/botopia/lang";
import type { useBotopiaSave } from "./ui";
import { FamilyStoryPanel } from "./FamilyStory";

const MEMBER_COLORS = ["#ff8a1f", "#7c4dff", "#00a6a6", "#e5383b", "#3d6fe0", "#d4a017"];

/** Small tags for a level's rules: Python, backpack, night. */
function RuleTags({ lv }: { lv: MadeLevel }) {
  const lang = useGameLang();
  const r = rulesOf(lv);
  const tags = [
    r.python && "🐍 Python",
    r.backpack !== null && `🎒 ${r.backpack}`,
    r.goal === "gears" && lv.objects.join("").includes("G") && tx(lang, "⚙️ เฟือง", "⚙️ gears"),
    r.night && "🌙",
  ].filter(Boolean);
  if (!tags.length) return null;
  return <span className="mt-0.5 block text-xs font-extrabold text-[#5b6b7a]">{tags.join(" · ")}</span>;
}

export function FamilyIsland({ save, update }: { save: BotopiaSave; update: ReturnType<typeof useBotopiaSave>["update"] }) {
  const lang = useGameLang();
  const members = useMemo(() => family(save), [save]);
  const team = teamStars(members);
  const goals = SHOP.filter((i) => i.team).sort((a, b) => a.team! - b.team!);
  const next = goals.find((g) => g.team! > team);
  const max = Math.max(goals[goals.length - 1].team!, team);
  const levels = familyLevels(members);
  const mine = levels.filter((l) => l.owner.me);
  const others = levels.filter((l) => !l.owner.me);
  const [confirm, setConfirm] = useState<string | null>(null);
  const games = familyGames(members);
  const myGames = games.filter((g) => g.owner.me);
  const otherGames = games.filter((g) => !g.owner.me);
  const [storyOpen, setStoryOpen] = useState(false);

  if (storyOpen) return <FamilyStoryPanel save={save} update={update} onClose={() => setStoryOpen(false)} />;

  return (
    <>
      <h2 className="pr-12 text-2xl font-extrabold text-[#1d2a36]">{tx(lang, "🏝️ เกาะครอบครัว", "🏝️ Family Island")}</h2>
      <p className="text-sm font-bold text-[#6b7a88]">{tx(lang, "เล่นด่านที่ครอบครัวสร้าง แล้วสะสมดาวด้วยกันเป็นทีมเดียว", "Play levels your family built, and earn stars together as one team.")}</p>

      <button type="button" onClick={() => setStoryOpen(true)} className="mt-3 flex min-h-12 w-full items-center justify-between rounded-2xl bg-[#fff4d6] px-4 font-extrabold text-[#1d2a36] shadow">
        <span>{tx(lang, "📖 เรื่องราวของครอบครัว", "📖 Family Story")}</span>
        <span className="text-sm text-[#8a5a00]">{tx(lang, "ถ้วยรางวัล + วิ่งผลัด ▶", "trophies + Relay ▶")}</span>
      </button>

      <div className="mt-3 rounded-2xl bg-[#e6fafa] p-3">
        <div className="flex items-baseline justify-between">
          <span className="font-extrabold text-[#007a7a]">{tx(lang, "ดาวของทีม", "Team stars")}</span>
          <span className="text-2xl font-extrabold text-[#1d2a36]">★ {team}</span>
        </div>
        <div className="relative mt-2 flex h-5 overflow-hidden rounded-full bg-white" aria-hidden>
          {members.map((m, i) => (
            <div key={m.profile.id} style={{ width: `${(memberStars(m.save) / max) * 100}%`, background: MEMBER_COLORS[i % MEMBER_COLORS.length] }} />
          ))}
          {goals.map((g) => (
            <div key={g.id} className="absolute top-0 h-full w-0.5 bg-[#1d2a36]/40" style={{ left: `${(g.team! / max) * 100}%` }} />
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs font-bold text-[#1d2a36]">
          {members.map((m, i) => (
            <span key={m.profile.id} className="flex items-center gap-1">
              <span className="inline-block h-3 w-3 rounded-full" style={{ background: MEMBER_COLORS[i % MEMBER_COLORS.length] }} />
              {m.profile.avatarEmoji} {m.me ? tx(lang, "เธอ", "You") : m.profile.name} +{memberStars(m.save)}
            </span>
          ))}
        </div>
        <p className="mt-2 text-sm font-bold text-[#007a7a]">
          {next ? tx(lang, `อีก ${next.team! - team} ดาวของทีมจะปลดล็อก ${next.name} ให้ทุกคน!`, `${next.team! - team} more team stars unlock the ${next.name} for everyone!`) : tx(lang, "ทีมของเธอปลดล็อกรางวัลทีมครบทุกอย่างแล้ว!", "Your team unlocked every team reward!")}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {goals.map((g) => {
            const ok = team >= g.team!;
            return (
              <span key={g.id} className={`flex items-center gap-1 rounded-xl px-2 py-1 text-xs font-extrabold ${ok ? "bg-white text-[#1d2a36] shadow" : "bg-white/50 text-[#8a97a4]"}`}>
                <span className="inline-block h-3 w-3 rounded-full border border-black/10" style={{ background: g.value }} />
                {ok ? "✓" : `★${g.team}`} {g.name}
              </span>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-extrabold text-[#1d2a36]">{tx(lang, "ด่านโดยครอบครัวของเธอ", "Levels by your family")}</h3>
        <Link href="/botopia/create" className="flex min-h-11 items-center rounded-2xl bg-[#ff7a45] px-4 font-extrabold text-white shadow-[0_3px_0_#c0501f]">
          {tx(lang, "🛠 สร้างด่าน", "🛠 Build a level")}
        </Link>
      </div>
      {others.length === 0 ? (
        <p className="mt-2 rounded-2xl bg-[#f4f6f8] p-3 text-sm font-bold text-[#6b7a88]">{tx(lang, "ยังไม่มีด่านของครอบครัว สร้างสักด่านแล้วชวนคนที่บ้านมาลองเล่นสิ!", "No family levels yet. Build one and ask someone at home to try it!")}</p>
      ) : (
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {others.map(({ owner, level }) => {
            const r = save.played?.[`${owner.profile.id}/${level.id}`];
            return (
              <Link
                key={`${owner.profile.id}/${level.id}`}
                href={`/botopia/play/${owner.profile.id}/${level.id}`}
                className="rounded-2xl border-2 border-[#e3e9ef] bg-white p-3 transition hover:-translate-y-0.5 hover:border-[#00a6a6]"
              >
                <span className="block font-extrabold text-[#1d2a36]">{level.name}</span>
                <span className="block text-xs font-bold text-[#6b7a88]">
                  {tx(lang, "โดย", "by")} {owner.profile.avatarEmoji} {owner.profile.name} · {tx(lang, `ทำให้ได้ ${level.par} ${rulesOf(level).python ? "บรรทัด" : "บล็อก"} หรือน้อยกว่า`, `beat ${level.par} ${rulesOf(level).python ? "lines" : "blocks"}`)}
                </span>
                <RuleTags lv={level} />
                <span className="mt-1 block text-sm font-extrabold text-[#ffb020]">
                  {r?.done ? `${"★".repeat(r.stars)}${"☆".repeat(2 - r.stars)} · ${tx(lang, "ดีที่สุดของเธอ", "your best")} ${r.best}` : <span className="text-[#00a6a6]">{tx(lang, "ใหม่! เล่นเลย ▶", "New! Play ▶")}</span>}
                </span>
              </Link>
            );
          })}
        </div>
      )}

      <h3 className="mt-4 font-extrabold text-[#1d2a36]">
        {tx(lang, "ด่านของเธอ", "Your levels")} {mine.length}/{MAX_MADE}
      </h3>
      {mine.length === 0 ? (
        <p className="mt-2 text-sm font-bold text-[#6b7a88]">{tx(lang, "เธอยังไม่ได้สร้างด่านเลย", "You haven't built a level yet.")}</p>
      ) : (
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {mine.map(({ level }) => {
            const players = playersOf(members, mine[0].owner.profile.id, level.id);
            const inGames = myGames.filter((g) => g.game.levels.includes(level.id));
            const lost = gamesLostWith(save.games ?? [], level.id);
            return (
              <div key={level.id} className="rounded-2xl bg-white p-3 shadow">
                <span className="block font-extrabold text-[#1d2a36]">{level.name}</span>
                <span className="block text-xs font-bold text-[#6b7a88]">
                  {tx(lang, `คะแนนของเธอ: ${level.par} ${rulesOf(level).python ? "บรรทัด" : "บล็อก"}`, `Your score: ${level.par} ${rulesOf(level).python ? "lines" : "blocks"}`)}
                </span>
                <RuleTags lv={level} />
                <span className="mt-1 block text-xs font-bold text-[#00a6a6]">
                  {players.length
                    ? tx(lang, "ผ่านแล้วโดย ", "Finished by ") + players.map((p) => `${p.member.profile.avatarEmoji} ${p.member.profile.name} (${p.best})`).join(", ")
                    : tx(lang, "ยังไม่มีใครผ่านเลย", "Nobody has finished it yet")}
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Link href={`/botopia/play/${mine[0].owner.profile.id}/${level.id}`} className="flex min-h-10 items-center rounded-xl bg-[#eef2f6] px-3 text-sm font-extrabold text-[#1d2a36]">
                    {tx(lang, "เล่น", "Play")}
                  </Link>
                  {confirm === level.id ? (
                    <>
                      {inGames.length > 0 && (
                        <span className="w-full text-xs font-bold text-[#b04345]">
                          {lost.length
                            ? tx(lang, `${lost.map((g) => g.name).join(", ")} จะถูกลบไปด้วย: เกมต้องมี ${GAME_MIN} ด่าน`, `${lost.map((g) => g.name).join(", ")} will be removed too: a game needs ${GAME_MIN} levels.`)
                            : tx(lang, `ด่านนี้จะออกจาก ${inGames.map((g) => g.game.name).join(", ")} ด้วย`, `It also leaves ${inGames.map((g) => g.game.name).join(", ")}.`)}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          update((s) => deleteLevel(s, level.id));
                          setConfirm(null);
                        }}
                        className="min-h-10 rounded-xl bg-[#e5383b] px-3 text-sm font-extrabold text-white"
                      >
                        {tx(lang, "ใช่ ลบเลย", "Yes, delete it")}
                      </button>
                      <button type="button" onClick={() => setConfirm(null)} className="min-h-10 rounded-xl px-2 text-sm font-extrabold text-[#6b7a88]">
                        {tx(lang, "เก็บไว้", "Keep it")}
                      </button>
                    </>
                  ) : (
                    <button type="button" onClick={() => setConfirm(level.id)} className="min-h-10 rounded-xl px-3 text-sm font-extrabold text-[#b04345]">
                      {tx(lang, "ลบ", "Delete")}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-extrabold text-[#1d2a36]">{tx(lang, "🎮 เกมของครอบครัว", "🎮 Family games")}</h3>
        <Link href="/botopia/create/game" className="flex min-h-11 items-center rounded-2xl bg-[#ff5d8f] px-4 font-extrabold text-white shadow-[0_3px_0_#c2185b]">
          {tx(lang, "🎮 สร้างเกม", "🎮 Make a game")}
        </Link>
      </div>
      {otherGames.length === 0 ? (
        <p className="mt-2 rounded-2xl bg-[#f4f6f8] p-3 text-sm font-bold text-[#6b7a88]">
          {tx(lang, `ยังไม่มีเกมของครอบครัว สร้าง ${GAME_MIN} ด่าน แล้วรวมเป็นเกมที่มีเรื่องราวของตัวเองสิ!`, `No family games yet. Build ${GAME_MIN} levels, then put them together into a game with its own story!`)}
        </p>
      ) : (
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {otherGames.map(({ owner, game }) => {
            const p = save.gamePlays?.[`${owner.profile.id}/${game.id}`];
            const cleared = p ? game.levels.filter((id) => p.cleared.includes(id)).length : 0;
            const next = nextGameLevel(game, p);
            return (
              <Link
                key={`${owner.profile.id}/${game.id}`}
                href={`/botopia/game/${owner.profile.id}/${game.id}`}
                className="rounded-2xl border-2 border-[#ffd0e0] bg-white p-3 transition hover:-translate-y-0.5 hover:border-[#ff5d8f]"
              >
                <span className="block font-extrabold text-[#1d2a36]">{game.name}</span>
                <span className="block text-xs font-bold text-[#6b7a88]">
                  {tx(lang, "โดย", "by")} {owner.profile.avatarEmoji} {owner.profile.name} · {tx(lang, `${game.levels.length} ด่าน`, `${game.levels.length} levels`)}
                </span>
                <span className="mt-1 block text-sm font-extrabold text-[#c2185b]">
                  {p?.done
                    ? tx(lang, "🏆 เธอชนะแล้ว!", "🏆 You won it!")
                    : !next
                      ? tx(lang, "เล่นอีกครั้งเพื่อรับถ้วยรางวัล ▶", "Play once more for the trophy ▶")
                      : cleared
                        ? tx(lang, `ต่อไปด่าน ${game.levels.indexOf(next) + 1} จาก ${game.levels.length} ▶`, `Level ${game.levels.indexOf(next) + 1} of ${game.levels.length} next ▶`)
                        : tx(lang, "ใหม่! เล่นเลย ▶", "New! Play ▶")}
                </span>
              </Link>
            );
          })}
        </div>
      )}
      {myGames.length > 0 && (
        <>
          <h3 className="mt-4 font-extrabold text-[#1d2a36]">
            {tx(lang, "เกมของเธอ", "Your games")} {myGames.length}/{MAX_GAMES}
          </h3>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {myGames.map(({ owner, game }) => {
              const won = winnersOf(members, owner.profile.id, game.id);
              return (
                <Link key={game.id} href={`/botopia/game/${owner.profile.id}/${game.id}`} className="rounded-2xl bg-white p-3 shadow">
                  <span className="block font-extrabold text-[#1d2a36]">{game.name}</span>
                  <span className="mt-1 block text-xs font-bold text-[#c2185b]">
                    {won.length ? `🏆 ${tx(lang, "ชนะโดย", "Won by")} ${won.map((m) => `${m.profile.avatarEmoji} ${m.profile.name}`).join(", ")}` : tx(lang, "ยังไม่มีใครชนะเลย", "Nobody has won it yet")}
                  </span>
                </Link>
              );
            })}
          </div>
        </>
      )}
      <p className="mt-3 text-xs font-bold text-[#6b7a88]">{tx(lang, "เกาะครอบครัวแสดงเฉพาะด่านและเกมจากโปรไฟล์ในเครื่องนี้ ไม่มีอะไรถูกแชร์ออนไลน์", "Family Island only shows levels and games from profiles on this device. Nothing is shared online.")}</p>
    </>
  );
}

export function SkillMap({ save }: { save: BotopiaSave }) {
  const lang = useGameLang();
  // skills with no ready levels yet ("Coming soon") go last
  const scores = skillScores(save.levels).sort((a, b) => Number(a.skill.soon) - Number(b.skill.soon));
  const grew = growth(save.levels).slice(-5).reverse();
  const items = SHOP.filter((i) => i.skill);
  return (
    <>
      <h2 className="pr-12 text-2xl font-extrabold text-[#1d2a36]">{tx(lang, "📈 ทักษะของฉัน", "📈 My skills")}</h2>
      <p className="text-sm font-bold text-[#6b7a88]">{tx(lang, "ดาวบอกว่าเธอเล่นไปมากแค่ไหน ส่วนทักษะบอกว่าเธอเก่งเรื่องอะไร", "Stars show how much you played. Skills show what you got good at.")}</p>
      <div className="mt-3 space-y-2">
        {scores.map(({ skill, done, total, pct, tier }) => (
          <div key={skill.id} className="rounded-2xl bg-white p-3 shadow">
            <div className="flex items-center justify-between gap-2">
              <span className="font-extrabold text-[#1d2a36]">
                <span aria-hidden>{skill.icon}</span> {skill.name}
              </span>
              <span className="rounded-lg px-2 py-0.5 text-xs font-extrabold text-white" style={{ background: pct ? skill.color : "#c9d3dc" }}>
                {tier}
              </span>
            </div>
            <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-[#eef2f6]" role="progressbar" aria-label={`${skill.name} ${pct}%`} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full" style={{ width: `${pct}%`, background: skill.color }} />
            </div>
            <div className="mt-1 flex justify-between text-xs font-bold text-[#6b7a88]">
              <span>{skill.what}</span>
              <span>{skill.soon ? tx(lang, "เร็วๆ นี้", "coming soon") : `${done}/${total}`}</span>
            </div>
          </div>
        ))}
      </div>

      <h3 className="mt-4 font-extrabold text-[#1d2a36]">{tx(lang, "ตอนแรกกับตอนนี้", "Then vs now")}</h3>
      {grew.length === 0 ? (
        <p className="mt-1 text-sm font-bold text-[#6b7a88]">{tx(lang, "ลองเล่นด่านเดิมซ้ำ แล้วแก้ด้วยบล็อกให้น้อยกว่าครั้งแรก ความก้าวหน้าของเธอจะโชว์ที่นี่!", "Replay a level and solve it with fewer blocks than your first try. Your growth shows up here!")}</p>
      ) : (
        <ul className="mt-1 space-y-1">
          {grew.map(({ level, first, now }) => (
            <li key={level.n} className="flex items-center justify-between rounded-xl bg-[#e7f7ea] px-3 py-2 text-sm font-bold text-[#1d2a36]">
              <span>
                {islandOf(level.n).name} {level.idx}: {level.title}
              </span>
              <span className="font-extrabold text-[#2c8c45]">
                {first} → {now} {tx(lang, "บล็อก", "blocks")}
              </span>
            </li>
          ))}
        </ul>
      )}

      <h3 className="mt-4 font-extrabold text-[#1d2a36]">{tx(lang, "ของรางวัลจากทักษะ", "Skill gear")}</h3>
      <p className="text-xs font-bold text-[#6b7a88]">{tx(lang, "ได้มาจากฝีมือเท่านั้น ใช้บิตซื้อไม่ได้ ไปสวมได้ที่สตูดิโออวตาร", "Earned by skill only: Bits can't buy these. Wear them from the Avatar Studio.")}</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {items.map((i) => {
          const lock = itemLock(save, i);
          return (
            <span key={i.id} className={`flex items-center gap-1 rounded-xl px-2 py-1 text-xs font-extrabold ${lock ? "bg-[#f4f6f8] text-[#8a97a4]" : "bg-white text-[#1d2a36] shadow"}`}>
              <span className="inline-block h-3 w-3 rounded-full border border-black/10" style={{ background: i.value }} />
              {i.name} {lock ? `· ${lock}` : "✓"}
            </span>
          );
        })}
      </div>
    </>
  );
}
