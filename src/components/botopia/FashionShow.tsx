"use client";

// The Fashion Show (play together, rooms only): everyone walks the runway in turn in their Style Studio
// look, then gives the others 1-3 stars. Everyone who walks gets a small Bits prize; the winner gets
// the Runway Star badge. Theme cards spark ideas. Every show is written to the parent log.

import { useEffect, useMemo, useRef, useState } from "react";
import { Modal, type useBotopiaSave } from "./ui";
import { RunwayStage } from "./stylestage";
import { sfx } from "@/lib/botopia/sound";
import { tx, useGameLang } from "@/lib/botopia/lang";
import { SHOW_BITS, showPrize, type BotopiaSave, type Reward } from "@/lib/botopia/save";
import { sendShow, useTogether } from "@/lib/together/client";
import { roomLooks } from "@/lib/together/protocol";
import { MAX_STARS, SHOW_THEMES } from "@/lib/together/show";

type Update = ReturnType<typeof useBotopiaSave>["update"];

/**
 * Hands out Fashion Show prizes when a show this child walked in ends, even if the show panel is closed.
 * Each show pays once (the save remembers it).
 */
export function useShowPrize(save: BotopiaSave | null, update: Update, onReward: (r: Reward[]) => void) {
  const { room, me } = useTogether();
  const show = room?.show;
  const key = show && show.phase === "done" && me && show.order.includes(me) ? `${room.code}:${show.at}` : null;
  const won = !!(key && me && show?.winners.includes(me));
  const done = useRef<string | null>(null);
  useEffect(() => {
    if (!key || !save || done.current === key) return;
    done.current = key;
    const r = update((s) => showPrize(s, key, won));
    if (r?.length) onReward(r);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, !!save]);
}

export default function FashionShow({ onClose, onStudio }: { onClose: () => void; onStudio: () => void }) {
  const lang = useGameLang();
  const { room, me } = useTogether();
  const show = room?.show ?? null;
  const [theme, setTheme] = useState(0);
  const [err, setErr] = useState("");
  // the stars this child picked, for the current show only
  const [picked, setPicked] = useState<{ at: number; stars: Record<string, number> }>({ at: 0, stars: {} });
  const looks = useMemo(() => roomLooks(room?.players ?? []), [room]);
  const players = room?.players ?? [];
  const name = (id: string) => {
    const p = players.find((x) => x.id === id);
    return p ? `${p.emoji} ${p.name}` : tx(lang, "ใครสักคน", "Someone");
  };
  const isHost = !!me && room?.host === me;
  const walker = show && show.phase === "walk" ? (show.order[show.turn] ?? null) : null;

  // ---- the runway (its own renderer; the Plaza stops drawing behind it)
  const hostRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<RunwayStage | null>(null);
  const hasShow = !!show;
  useEffect(() => {
    if (!hasShow || !hostRef.current) return;
    let st: RunwayStage;
    try {
      st = new RunwayStage(hostRef.current);
    } catch {
      return; // no WebGL left: the show still works with the buttons
    }
    stageRef.current = st;
    return () => {
      st.dispose();
      stageRef.current = null;
    };
  }, [hasShow]);
  const castKey = JSON.stringify(show?.order.map((id) => [id, looks[id]]) ?? []);
  useEffect(() => {
    if (!show) return;
    stageRef.current?.setPlayers(show.order.filter((id) => looks[id]).map((id) => ({ id, look: looks[id] })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [castKey, hasShow]);
  useEffect(() => {
    stageRef.current?.setWalker(walker);
    if (walker) sfx("runway");
  }, [walker]);
  const doneKey = show?.phase === "done" ? show.at : null;
  useEffect(() => {
    if (!doneKey || !show) return;
    stageRef.current?.celebrate(show.winners);
    sfx("win");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doneKey]);
  const given = show && picked.at === show.at ? picked.stars : {};

  const act = async (a: Parameters<typeof sendShow>[0], extra?: Parameters<typeof sendShow>[1]) => {
    sfx("tap");
    const e = await sendShow(a, extra);
    setErr(e ?? "");
  };

  if (!room || !me) {
    return (
      <Modal label={tx(lang, "แฟชั่นโชว์", "Fashion Show")} onClose={onClose}>
        <h2 className="text-2xl font-extrabold text-[#1d2a36]">👗 {tx(lang, "แฟชั่นโชว์", "Fashion Show")}</h2>
        <p className="mt-2 font-bold text-[#6b7a88]">{tx(lang, "สร้างหรือเข้าห้องกับครอบครัวก่อนนะ แล้วจะจัดแฟชั่นโชว์ด้วยกันได้!", "Make or join a room with your family first. Then you can have a Fashion Show together!")}</p>
      </Modal>
    );
  }

  return (
    <Modal label={tx(lang, "แฟชั่นโชว์", "Fashion Show")} onClose={onClose} wide>
      <h2 className="pr-12 text-2xl font-extrabold text-[#1d2a36]">👗 {tx(lang, "แฟชั่นโชว์", "Fashion Show")}</h2>
      {show && (
        <p className="text-sm font-extrabold text-[#c13fe0]">
          {tx(lang, "ธีม", "Theme")}: {SHOW_THEMES[show.theme]?.icon} {SHOW_THEMES[show.theme]?.name}
        </p>
      )}
      {err && <p className="mt-2 rounded-xl bg-[#fff0f0] px-3 py-2 text-sm font-extrabold text-[#c0392b]">{err}</p>}

      {!show && (
        <div className="mt-2">
          <p className="font-bold text-[#6b7a88]">
            {tx(lang, `ทุกคนเดินแบบในลุคที่ดีที่สุด แล้วให้ดาวเพื่อนๆ! ใครได้เดินจะได้ ◆ ${SHOW_BITS} บิต คนที่ได้ดาวมากสุดจะได้เหรียญตรา Runway Star`, `Everyone walks the runway in their best look. Then you give the others stars! Everyone who walks gets ◆ ${SHOW_BITS} Bits. The most stars wins the Runway Star badge.`)}
          </p>
          <h3 className="mt-3 text-sm font-extrabold text-[#6b7a88]">{tx(lang, "เลือกธีม (หรือแต่งอะไรก็ได้)", "Pick a theme (or anything goes)")}</h3>
          <div className="mt-1 grid grid-cols-2 gap-2 min-[480px]:grid-cols-3 sm:grid-cols-5">
            {SHOW_THEMES.map((t, i) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={theme === i}
                onClick={() => setTheme(i)}
                className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl border-4 p-1 text-xs font-extrabold ${theme === i ? "border-[#ff5ca8] bg-[#fff0f7]" : "border-[#eef2f6] bg-white"}`}
              >
                <span className="text-3xl leading-none" aria-hidden>
                  {t.icon}
                </span>
                {t.name}
              </button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" onClick={onStudio} className="min-h-14 rounded-2xl bg-[#eef2f6] font-extrabold text-[#1d2a36] active:scale-95">
              🪞 {tx(lang, "ไปแต่งตัวก่อน", "Get dressed first")}
            </button>
            <button
              type="button"
              disabled={players.length < 2}
              onClick={() => act("start", { theme })}
              className="min-h-14 rounded-2xl bg-[#ff5ca8] font-extrabold text-white shadow disabled:opacity-50 active:scale-95"
            >
              {players.length < 2 ? tx(lang, "ต้องมี 2 คน", "Needs 2 players") : tx(lang, "✨ เริ่มโชว์!", "✨ Start the show!")}
            </button>
          </div>
        </div>
      )}

      {show && (
        <>
          <div className="relative mt-2 h-64 overflow-hidden rounded-2xl bg-[#2a1f4a] sm:h-80">
            <div ref={hostRef} className="absolute inset-0" role="img" aria-label={tx(lang, "รันเวย์แฟชั่นโชว์", "The Fashion Show runway")} />
            {walker && <span className="pointer-events-none absolute left-2 top-2 rounded-lg bg-white/90 px-3 py-1 text-base font-extrabold text-[#1d2a36]">{tx(lang, "กำลังเดิน", "Now walking")}: {name(walker)}</span>}
          </div>

          {show.phase === "walk" && walker && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <p className="flex-1 font-extrabold text-[#1d2a36]">{walker === me ? tx(lang, "ถึงตาเธอแล้ว! เดินให้สุดเลย! 💃", "It's your turn! Strut your stuff! 💃") : tx(lang, `เชียร์ ${name(walker)} กัน!`, `Cheer for ${name(walker)}!`)}</p>
              {(walker === me || isHost) && (
                <button type="button" onClick={() => act("next")} className="min-h-14 rounded-2xl bg-[#7c4dff] px-5 font-extrabold text-white shadow active:scale-95">
                  {show.turn + 1 >= show.order.length ? tx(lang, "ถึงเวลาให้ดาว ➜", "Time for stars ➜") : tx(lang, "คนต่อไป ➜", "Next walker ➜")}
                </button>
              )}
            </div>
          )}

          {show.phase === "vote" && (
            <div className="mt-3">
              {show.order.includes(me) ? (
                <>
                  <p className="font-extrabold text-[#1d2a36]">{tx(lang, "ให้ดาวเพื่อนๆ (โหวตให้ตัวเองไม่ได้นะ):", "Give stars to the others (you can't vote for yourself):")}</p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {show.order
                      .filter((id) => id !== me && players.some((p) => p.id === id))
                      .map((id) => (
                        <div key={id} className="flex items-center gap-2 rounded-2xl bg-[#fdf4f8] p-2">
                          <span className="flex-1 font-extrabold text-[#1d2a36]">{name(id)}</span>
                          {Array.from({ length: MAX_STARS }, (_, i) => i + 1).map((n) => (
                            <button
                              key={n}
                              type="button"
                              aria-label={tx(lang, `${n} ดาวให้ ${name(id)}`, `${n} ${n === 1 ? "star" : "stars"} for ${name(id)}`)}
                              aria-pressed={given[id] === n}
                              onClick={() => {
                                setPicked({ at: show.at, stars: { ...given, [id]: n } });
                                void act("vote", { target: id, stars: n });
                              }}
                              className={`flex h-12 min-w-12 items-center justify-center rounded-xl px-1 text-sm font-extrabold ${given[id] === n ? "bg-[#ffb020] text-white" : "bg-white text-[#c99a00]"}`}
                            >
                              {"★".repeat(n)}
                            </button>
                          ))}
                        </div>
                      ))}
                  </div>
                </>
              ) : (
                <p className="font-bold text-[#6b7a88]">{tx(lang, "คนที่เดินแบบกำลังให้ดาวอยู่…", "The walkers are giving stars…")}</p>
              )}
              <p className="mt-2 text-sm font-bold text-[#6b7a88]">
                {tx(lang, "ยังเลือกอยู่", "Still choosing")}: {show.order.filter((id) => !show.voted.includes(id) && players.some((p) => p.id === id)).map(name).join(", ") || tx(lang, "ไม่มีใคร", "nobody")}
              </p>
              {isHost && (
                <button type="button" onClick={() => act("end")} className="mt-2 min-h-12 rounded-2xl bg-[#eef2f6] px-4 font-extrabold text-[#1d2a36] active:scale-95">
                  {tx(lang, "จบการให้ดาวตอนนี้", "End the stars now")}
                </button>
              )}
            </div>
          )}

          {show.phase === "done" && (
            <div className="mt-3">
              <p className="text-lg font-extrabold text-[#1d2a36]">
                {show.winners.length ? tx(lang, `👑 ${show.winners.map(name).join(andTh)} ชนะ!`, `👑 ${show.winners.map(name).join(" and ")} ${show.winners.length > 1 ? "win" : "wins"}!`) : tx(lang, "โชว์สุดยอดเลย!", "What a show!")}
              </p>
              <ul className="mt-2 grid gap-1.5">
                {[...show.order]
                  .sort((a, b) => (show.stars[b] ?? 0) - (show.stars[a] ?? 0))
                  .map((id) => (
                    <li key={id} className="flex items-center gap-2 rounded-xl bg-[#fdf4f8] px-3 py-2 font-extrabold text-[#1d2a36]">
                      <span className="flex-1">
                        {show.winners.includes(id) ? "👑 " : ""}
                        {name(id)}
                      </span>
                      <span className="text-[#c99a00]">★ {show.stars[id] ?? 0}</span>
                    </li>
                  ))}
              </ul>
              {show.order.includes(me) && <p className="mt-2 text-sm font-extrabold text-[#12866c]">{tx(lang, "ขอบคุณที่เดินแบบนะ! รางวัลกำลังมาแล้ว 🎉", "Thanks for walking! Your prize is on its way. 🎉")}</p>}
              <button type="button" onClick={() => act("close")} className="mt-3 min-h-14 w-full rounded-2xl bg-[#7c4dff] font-extrabold text-white shadow active:scale-95">
                {tx(lang, "จบโชว์", "Finish the show")}
              </button>
            </div>
          )}
          {show.phase !== "done" && isHost && (
            <button type="button" onClick={() => act("close")} className="mt-3 min-h-11 rounded-xl bg-white px-3 text-xs font-extrabold text-[#8a97a4] underline">
              {tx(lang, "หยุดโชว์", "Stop the show")}
            </button>
          )}
        </>
      )}
    </Modal>
  );
}

const andTh = " และ ";
