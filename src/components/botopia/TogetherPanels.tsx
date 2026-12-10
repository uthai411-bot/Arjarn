"use client";

// Plaza pieces for Team Island and Play together: the level list with the room controls, the
// phrase-and-sticker bar, and the invite banner when someone in the room picks a team level.

import { useState } from "react";
import { TEAM_LEVELS } from "@/lib/botopia/team-levels";
import { type BotopiaSave, teamOpen } from "@/lib/botopia/save";
import { PHRASES, STICKERS, MAX_PLAYERS } from "@/lib/together/protocol";
import { clearError, createRoom, joinRoom, leaveRoom, sendSay, togetherAllowed, useTogether } from "@/lib/together/client";

export function TeamPanel({ save, onPlay }: { save: BotopiaSave; onPlay: (id: number) => void }) {
  const live = useTogether();
  const room = live.room;
  const [code, setCode] = useState("");
  const [joining, setJoining] = useState(false);
  const allowed = togetherAllowed();
  const done = Object.values(save.team ?? {}).filter((r) => r.done).length;

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2 pr-12">
        <h2 className="text-2xl font-extrabold text-[#1d2a36]">🤝 Team Island</h2>
        <span className="rounded-xl bg-[#2f6fe0] px-2.5 py-1 text-sm font-extrabold text-white">
          {done}/{TEAM_LEVELS.length} done
        </span>
      </div>
      <p className="text-sm font-bold text-[#6b7a88]">Two robots, two programs, one goal. Build both programs yourself, or play together with someone at home: one robot each!</p>

      {allowed && (
        <div className="mt-3 rounded-2xl bg-[#e8f0ff] p-3">
          {room ? (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold uppercase text-[#1d3f8a]">Your room code</div>
                  <div className="text-4xl font-extrabold tracking-[0.3em] text-[#1d2a36] tabular-nums">{room.code}</div>
                </div>
                <button type="button" onClick={() => void leaveRoom()} className="min-h-11 rounded-xl bg-white px-4 text-sm font-extrabold text-[#e5383b] shadow">
                  Leave room
                </button>
              </div>
              <p className="mt-1 text-sm font-bold text-[#1d3f8a]">
                Others type this code on their tablet. {room.players.length}/{MAX_PLAYERS} here:
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {room.players.map((p) => (
                  <span key={p.id} className="rounded-xl bg-white px-2.5 py-1 text-sm font-extrabold text-[#1d2a36]">
                    {p.emoji} {p.name}
                    {p.id === live.me && " (you)"}
                  </span>
                ))}
              </div>
              <p className="mt-2 text-xs font-bold text-[#6b7a88]">Pick a level below and everyone in the room gets an invite.</p>
            </div>
          ) : joining ? (
            <div>
              <div className="text-sm font-extrabold text-[#1d3f8a]">Type the 4-number room code</div>
              <div className="mt-1 text-center text-4xl font-extrabold tracking-[0.3em] text-[#1d2a36] tabular-nums" aria-live="polite">
                {code.padEnd(4, "·")}
              </div>
              <div className="mx-auto mt-2 grid max-w-64 grid-cols-3 gap-2">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "✓"].map((k) => (
                  <button
                    key={k}
                    type="button"
                    disabled={k === "✓" && code.length !== 4}
                    onClick={async () => {
                      clearError();
                      if (k === "⌫") setCode((c) => c.slice(0, -1));
                      else if (k === "✓") {
                        if (await joinRoom(code)) {
                          setJoining(false);
                          setCode("");
                        }
                      } else setCode((c) => (c.length < 4 ? c + k : c));
                    }}
                    className={`min-h-12 rounded-xl text-xl font-extrabold shadow disabled:opacity-40 ${k === "✓" ? "bg-[#43c463] text-white" : "bg-white text-[#1d2a36]"}`}
                    aria-label={k === "⌫" ? "Delete" : k === "✓" ? "Join" : k}
                  >
                    {k}
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => setJoining(false)} className="mt-2 w-full text-sm font-extrabold text-[#6b7a88]">
                Cancel
              </button>
            </div>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              <button type="button" onClick={() => void createRoom()} className="min-h-12 rounded-xl bg-[#2f6fe0] px-4 font-extrabold text-white shadow-[0_3px_0_#1d4fb0]">
                🏠 Start a room
              </button>
              <button type="button" onClick={() => setJoining(true)} className="min-h-12 rounded-xl bg-white px-4 font-extrabold text-[#2f6fe0] shadow">
                🔢 Join with a code
              </button>
              <p className="text-xs font-bold text-[#6b7a88] sm:col-span-2">Play together works on your home Wi-Fi. Everyone talks with ready-made phrases and stickers.</p>
            </div>
          )}
          {live.error && (
            <p className="mt-2 rounded-xl bg-[#fff0f0] p-2 text-sm font-bold text-[#8c1d1f]" role="status">
              {live.error}
            </p>
          )}
        </div>
      )}

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {TEAM_LEVELS.map((l) => {
          const rec = save.team?.[l.id];
          const ok = teamOpen(save, l.id) || !!room;
          return (
            <button
              key={l.id}
              type="button"
              disabled={!ok}
              onClick={() => onPlay(l.id)}
              className="flex min-h-16 items-center gap-3 rounded-2xl bg-white p-3 text-left shadow ring-2 ring-[#e3e9ef] disabled:opacity-50"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2f6fe0] text-lg font-extrabold text-white">{ok ? l.id : "🔒"}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-extrabold text-[#1d2a36]">{l.name}</span>
                <span className="block text-xs font-bold text-[#6b7a88]">{l.learn}</span>
              </span>
              <span className="text-lg text-[#ffb020]" aria-label={`${rec?.stars ?? 0} of 2 stars`}>
                {"★".repeat(rec?.stars ?? 0)}
                <span className="text-[#d5dde5]">{"★".repeat(2 - (rec?.stars ?? 0))}</span>
              </span>
            </button>
          );
        })}
      </div>
      {!teamOpen(save, 1) && !room && <p className="mt-2 text-sm font-bold text-[#6b7a88]">Team Island opens after Sprout Isle (levels 1 to 5). In a room you can join any team level.</p>}
    </div>
  );
}

/** Ready-made phrases and stickers (the only way to talk in a room). */
export function PhraseBar() {
  const [open, setOpen] = useState(false);
  return (
    <div className="pointer-events-auto flex max-w-[min(92vw,560px)] flex-col items-center gap-1.5">
      {open && (
        <div className="botopia-pop rounded-2xl bg-white/95 p-2 shadow-xl">
          <div className="flex flex-wrap justify-center gap-1.5">
            {PHRASES.map((p, i) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  sendSay(i);
                  setOpen(false);
                }}
                className="min-h-10 rounded-xl bg-[#e8f0ff] px-3 text-sm font-extrabold text-[#1d3f8a]"
              >
                {p}
              </button>
            ))}
          </div>
          <div className="mt-1.5 flex flex-wrap justify-center gap-1.5">
            {STICKERS.map((s, i) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  sendSay(PHRASES.length + i);
                  setOpen(false);
                }}
                className="h-11 w-11 rounded-xl bg-[#fff6e5] text-2xl"
                aria-label={`Sticker ${s}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
      <button type="button" onClick={() => setOpen(!open)} className="min-h-11 rounded-2xl bg-[#2f6fe0] px-4 text-sm font-extrabold text-white shadow-lg" aria-expanded={open}>
        💬 Say something
      </button>
    </div>
  );
}

/** Someone in the room picked a Team Island level. */
export function InviteBanner({ onJoin }: { onJoin: (id: number) => void }) {
  const { room, me } = useTogether();
  const lv = room?.team.level ? TEAM_LEVELS.find((l) => l.id === room.team.level) : null;
  if (!room || !lv || room.team.by === me) return null;
  const who = room.players.find((p) => p.id === room.team.by);
  return (
    <div className="pointer-events-auto botopia-pop flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-white/95 px-4 py-2 shadow-xl ring-4 ring-[#2f6fe0]">
      <span className="font-extrabold text-[#1d2a36]">
        🤝 {who ? `${who.emoji} ${who.name}` : "Someone"} picked Team {lv.id}: {lv.name}
      </span>
      <button type="button" onClick={() => onJoin(lv.id)} className="min-h-10 rounded-xl bg-[#2f6fe0] px-4 font-extrabold text-white">
        Join
      </button>
    </div>
  );
}
