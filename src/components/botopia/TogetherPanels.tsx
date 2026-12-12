"use client";

// Plaza pieces for Team Island and Play together: the level list with the room controls, the
// phrase-and-sticker bar, and the invite banner when someone in the room picks a team level.

import { useEffect, useRef, useState } from "react";
import { TEAM_LEVELS } from "@/lib/botopia/team-levels";
import { type BotopiaSave, teamOpen } from "@/lib/botopia/save";
import { CODE_LEN, MAX_CHAT, MAX_PLAYERS, PHRASES, STICKERS, normCode } from "@/lib/together/protocol";
import { clearError, createRoom, joinRoom, leaveRoom, sendChat, sendSay, togetherAllowed, useTogether } from "@/lib/together/client";
import { VoiceTyping } from "./VoiceTyping";
import { useAccess } from "@/lib/account/access";
import { can } from "@/lib/account/membership";
import MembersLock from "@/components/account/MembersLock";

export function TeamPanel({ save, onPlay }: { save: BotopiaSave; onPlay: (id: number) => void }) {
  const live = useTogether();
  const room = live.room;
  const [code, setCode] = useState("");
  const [joining, setJoining] = useState(false);
  const allowed = togetherAllowed();
  // membership on and the plan has no play-together rooms: a gentle card instead (off: no change)
  const rooms = can(useAccess(), { kind: "live_rooms" });
  const entering = live.status === "joining" && !room;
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

      {allowed && !rooms && (
        <div className="mt-3">
          <MembersLock what="Playing together in a room" compact />
        </div>
      )}
      {allowed && rooms && (
        <div className="mt-3 rounded-2xl bg-[#e8f0ff] p-3">
          {room ? (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold uppercase text-[#1d3f8a]">Your room code</div>
                  <div className="font-mono text-4xl font-extrabold tracking-[0.25em] text-[#1d2a36]">{room.code}</div>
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
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                clearError();
                if (code.length === CODE_LEN && (await joinRoom(code))) {
                  setJoining(false);
                  setCode("");
                }
              }}
            >
              <label htmlFor="room-code" className="text-sm font-extrabold text-[#1d3f8a]">
                Type the room code ({CODE_LEN} letters and numbers)
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  id="room-code"
                  value={code}
                  onChange={(e) => {
                    clearError();
                    setCode(normCode(e.target.value));
                  }}
                  autoFocus
                  autoComplete="off"
                  autoCapitalize="characters"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="go"
                  placeholder={"·".repeat(CODE_LEN)}
                  className="min-h-14 min-w-0 flex-1 rounded-xl border-2 border-[#c7d6f5] bg-white px-3 text-center font-mono text-3xl font-extrabold tracking-[0.3em] text-[#1d2a36] uppercase outline-none focus:border-[#2f6fe0]"
                />
                <button type="submit" disabled={code.length !== CODE_LEN || entering} aria-busy={entering} className="min-h-14 rounded-xl bg-[#43c463] px-5 text-lg font-extrabold text-white shadow disabled:opacity-40">
                  {entering ? <Spinner label="Joining…" /> : "Join"}
                </button>
              </div>
            </form>
              <button type="button" onClick={() => setJoining(false)} className="mt-2 w-full text-sm font-extrabold text-[#6b7a88]">
                Cancel
              </button>
            </div>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              <button type="button" disabled={entering} aria-busy={entering} onClick={() => void createRoom()} className="min-h-12 rounded-xl bg-[#2f6fe0] px-4 font-extrabold text-white shadow-[0_3px_0_#1d4fb0] disabled:opacity-70">
                {entering ? <Spinner label="Starting…" /> : "🏠 Start a room"}
              </button>
              <button type="button" onClick={() => setJoining(true)} className="min-h-12 rounded-xl bg-white px-4 font-extrabold text-[#2f6fe0] shadow">
                🔢 Join with a code
              </button>
              <p className="text-xs font-bold text-[#6b7a88] sm:col-span-2">Play together with your family. Chat with typed messages, phrases and stickers.</p>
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

/** Room chat: typed messages (checked for private details and rude words), ready-made phrases and
 *  stickers. Collapsed to a button with an unread count. */
export function ChatBox({ up = true }: { up?: boolean }) {
  const { chat, me } = useTogether();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [seen, setSeen] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const last = chat.length ? chat[chat.length - 1].mid : 0;
  const unread = open ? 0 : chat.filter((m) => m.mid > seen && m.id !== me).length;

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSeen(last);
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [open, last]);

  // typed and spoken messages go the same way: sendChat checks them and the parent log keeps them
  const send = async (msg: string = text) => {
    if (sending || !msg.trim()) return;
    setSending(true);
    const e = await sendChat(msg);
    setSending(false);
    setErr(e);
    if (!e) setText("");
  };

  const panel = open && (
    <div className="botopia-pop flex w-[min(94vw,440px)] flex-col gap-2 rounded-2xl bg-white/97 p-2.5 shadow-xl" role="dialog" aria-label="Room chat">
      <div className="flex items-center justify-between">
        <span className="text-sm font-extrabold text-[#1d2a36]">💬 Room chat</span>
        <button type="button" onClick={() => setOpen(false)} className="h-9 w-9 rounded-xl bg-[#eef2f6] text-lg font-extrabold text-[#1d2a36]" aria-label="Close chat">
          ×
        </button>
      </div>
      <div ref={listRef} className="flex max-h-[34vh] min-h-16 flex-col gap-1 overflow-y-auto rounded-xl bg-[#f4f7fb] p-2" aria-live="polite">
        {chat.length === 0 && <p className="m-auto text-center text-xs font-bold text-[#8a97a4]">No messages yet. Say hi! 👋</p>}
        {chat.map((m) => (
          <div key={m.mid} className={`max-w-[85%] rounded-xl px-2.5 py-1 text-sm ${m.id === me ? "self-end bg-[#2f6fe0] text-white" : "self-start bg-white text-[#1d2a36] shadow-sm"}`}>
            {m.id !== me && (
              <span className="mr-1 font-extrabold">
                {m.emoji} {m.name}:
              </span>
            )}
            <span className="font-semibold break-words">{m.text}</span>
          </div>
        ))}
      </div>
      <form
        className="flex gap-1.5"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <input
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setErr(null);
          }}
          maxLength={MAX_CHAT}
          placeholder="Type a message…"
          aria-label="Chat message"
          autoComplete="off"
          enterKeyHint="send"
          className="min-h-11 min-w-0 flex-1 rounded-xl border-2 border-[#d5dde5] bg-white px-3 text-base font-semibold text-[#1d2a36] outline-none focus:border-[#2f6fe0]"
        />
        <button type="submit" disabled={sending || !text.trim()} className="min-h-11 rounded-xl bg-[#2f6fe0] px-4 font-extrabold text-white disabled:opacity-40">
          Send
        </button>
      </form>
      <VoiceTyping
        disabled={sending}
        onText={(t, final) => {
          setText([...t].slice(0, MAX_CHAT).join(""));
          setErr(null);
          if (final) void send(t);
        }}
        onError={setErr}
      />
      {err && (
        <p className="rounded-xl bg-[#fff6e5] px-2.5 py-1.5 text-sm font-bold text-[#8a5300]" role="status">
          {err}
        </p>
      )}
      <div className="flex gap-1.5 overflow-x-auto pb-0.5">
        {PHRASES.map((p, i) => (
          <button key={p} type="button" onClick={() => sendSay(i)} className="min-h-9 shrink-0 rounded-xl bg-[#e8f0ff] px-2.5 text-xs font-extrabold text-[#1d3f8a]">
            {p}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-1.5">
        {STICKERS.map((s, i) => (
          <button key={s} type="button" onClick={() => sendSay(PHRASES.length + i)} className="h-10 w-10 rounded-xl bg-[#fff6e5] text-xl" aria-label={`Sticker ${s}`}>
            {s}
          </button>
        ))}
      </div>
      <p className="text-center text-[11px] font-bold text-[#8a97a4]">Be kind! Grown-ups can read the chat. Never share your address or phone number.</p>
    </div>
  );

  return (
    <div className={`pointer-events-auto flex flex-col items-center gap-1.5 ${up ? "" : "flex-col-reverse"}`}>
      {panel}
      <button type="button" onClick={() => setOpen(!open)} className="relative min-h-11 rounded-2xl bg-[#2f6fe0] px-4 text-sm font-extrabold text-white shadow-lg" aria-expanded={open}>
        💬 Chat
        {unread > 0 && (
          <span className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-[#e5383b] px-1.5 text-xs font-extrabold text-white" aria-label={`${unread} new messages`}>
            {unread}
          </span>
        )}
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

/** Shown inside a button while its request is on the way, so a press never looks dead. */
export function Spinner({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2" role="status">
      <span aria-hidden className="inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      {label}
    </span>
  );
}
