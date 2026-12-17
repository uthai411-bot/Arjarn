"use client";

// Live talk in a Play-together room (see lib/together/voice.ts for the safeguards): the 🔴 "is
// talking" strip everyone sees, and a panel with Join, a big hold-to-talk button, mute on this
// device, and for the room owner: mute for everyone and remove from the room.

import { useEffect, useState, useSyncExternalStore } from "react";
import { tx, useGameLang } from "@/lib/botopia/lang";
import { sendKick, sendMute, useTogether } from "@/lib/together/client";
import { clearVoiceError, joinVoice, leaveVoice, liveVoiceAllowed, startTalk, stopTalk, toggleLocalMute, useLiveVoice } from "@/lib/together/voice";

const noSubscribe = () => () => {};
const useAllowed = () => useSyncExternalStore(noSubscribe, liveVoiceAllowed, () => false);

// live talk ends when no game page shows it any more (a short gap lets the child change page)
let mounted = 0;
let leaveTimer: ReturnType<typeof setTimeout> | null = null;

export default function LiveTalk({ up = true }: { up?: boolean }) {
  const lang = useGameLang();
  const { room, me } = useTogether();
  const v = useLiveVoice();
  const allowed = useAllowed();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    mounted++;
    if (leaveTimer) clearTimeout(leaveTimer);
    leaveTimer = null;
    return () => {
      if (--mounted === 0) leaveTimer = setTimeout(() => void leaveVoice(), 3000);
    };
  }, []);

  // the page hidden or the window left while holding: let go
  useEffect(() => {
    const off = () => stopTalk();
    const vis = () => document.hidden && stopTalk();
    window.addEventListener("blur", off);
    document.addEventListener("visibilitychange", vis);
    return () => {
      window.removeEventListener("blur", off);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  if (!room || !me) return null;
  const host = room.host === me;
  const talking = room.players.filter((p) => p.id in (room.talking ?? {}));
  const mutedByHost = (room.muted ?? []).includes(me);
  const others = room.players.filter((p) => p.id !== me);

  const strip = talking.length > 0 && (
    <div className="botopia-pop flex flex-wrap justify-center gap-1.5" aria-live="polite">
      {talking.map((p) => (
        <span key={p.id} className="rounded-full bg-[#e5383b] px-3 py-1 text-sm font-extrabold text-white shadow-lg">
          🔴 {p.emoji} {p.id === me ? tx(lang, "เธอกำลังพูด", "You are talking") : tx(lang, `${p.name} กำลังพูด`, `${p.name} is talking`)}
        </span>
      ))}
    </div>
  );

  const panel = open && (
    <div className="botopia-pop flex w-[min(94vw,440px)] flex-col gap-2 rounded-2xl bg-white/97 p-3 shadow-xl" role="dialog" aria-label={tx(lang, "คุยสด", "Live talk")}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-extrabold text-[#1d2a36]">🎙️ {tx(lang, "คุยสด", "Live talk")}</span>
        <button type="button" onClick={() => setOpen(false)} className="h-9 w-9 rounded-xl bg-[#eef2f6] text-lg font-extrabold text-[#1d2a36]" aria-label={tx(lang, "ปิดคุยสด", "Close live talk")}>
          ×
        </button>
      </div>

      {!allowed ? (
        <p className="rounded-xl bg-[#f4f7fb] p-2 text-sm font-bold text-[#6b7a88]">{tx(lang, "เครื่องนี้ปิดคุยสดอยู่ ผู้ปกครองเปิดได้ที่หน้าผู้ปกครอง", "Live talk is off on this device. A grown-up can turn it on in the parent page.")}</p>
      ) : !v.joined ? (
        <>
          <button type="button" onClick={() => void joinVoice()} className="min-h-16 rounded-2xl bg-[#43c463] px-4 text-lg font-extrabold text-white shadow-[0_3px_0_#2e9a4a]">
            🎙️ {tx(lang, "เข้าร่วมคุยสด", "Join live talk")}
          </button>
          <p className="text-xs font-bold text-[#6b7a88]">{tx(lang, "กดปุ่มใหญ่ค้างไว้เพื่อพูด ทุกคนจะเห็น 🔴 ตอนเธอพูด ผู้ใหญ่ดูได้ว่าใครพูดและตอนไหน", "Hold the big button to talk. Everyone sees 🔴 while you talk. Grown-ups can see who talked and when.")}</p>
        </>
      ) : (
        <>
          <button
            type="button"
            disabled={mutedByHost}
            onPointerDown={(e) => {
              e.preventDefault();
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // capture can be refused (e.g. the finger already lifted): the control still works without it
              }
              void startTalk();
            }}
            onPointerUp={() => stopTalk()}
            onPointerCancel={() => stopTalk()}
            onLostPointerCapture={() => stopTalk()}
            onContextMenu={(e) => e.preventDefault()}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === " ") && !e.repeat) {
                e.preventDefault();
                e.stopPropagation();
                void startTalk();
              }
            }}
            onKeyUp={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.stopPropagation();
                stopTalk();
              }
            }}
            aria-pressed={v.holding}
            className={`min-h-24 touch-none select-none rounded-3xl text-xl font-extrabold text-white shadow-lg disabled:opacity-40 ${
              v.live ? "bg-[#e5383b] ring-8 ring-[#ffb3b3]" : v.holding ? "bg-[#f08080]" : "bg-[#2f6fe0]"
            }`}
            style={{ WebkitTouchCallout: "none", WebkitUserSelect: "none" }}
          >
            {mutedByHost ? tx(lang, "🔇 เจ้าของห้องปิดเสียงเธอไว้", "🔇 The room owner muted you") : v.live ? tx(lang, "🔴 กำลังพูด… ปล่อยเพื่อหยุด", "🔴 Talking… let go to stop") : v.holding ? tx(lang, "กำลังเปิดไมโครโฟน…", "Opening the microphone…") : tx(lang, "🎙️ กดค้างเพื่อพูด", "🎙️ Hold to talk")}
          </button>
          <button type="button" onClick={() => void leaveVoice()} className="min-h-10 rounded-xl bg-[#eef2f6] text-sm font-extrabold text-[#1d2a36]">
            {tx(lang, "ออกจากคุยสด", "Leave live talk")}
          </button>
        </>
      )}

      {v.error && (
        <p className="rounded-xl bg-[#fff6e5] px-2.5 py-1.5 text-sm font-bold text-[#8a5300]" role="status" onClick={clearVoiceError}>
          {v.error}
        </p>
      )}

      {others.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {others.map((p) => {
            const inVoice = (room.voice ?? []).includes(p.id);
            const isTalking = p.id in (room.talking ?? {});
            const hostMuted = (room.muted ?? []).includes(p.id);
            const localMuted = v.localMuted.includes(p.id);
            const link = v.peers[p.id];
            const status = isTalking
              ? tx(lang, "🔴 กำลังพูด", "🔴 talking")
              : !inVoice
                ? tx(lang, "ไม่ได้อยู่ในคุยสด", "not in live talk")
                : !v.joined
                  ? tx(lang, "อยู่ในคุยสด", "in live talk")
                  : link === "connected"
                    ? tx(lang, "เชื่อมต่อแล้ว", "connected")
                    : link === "failed"
                      ? tx(lang, "เชื่อมต่อไม่ได้", "couldn't connect")
                      : tx(lang, "กำลังเชื่อมต่อ…", "connecting…");
            return (
              <li key={p.id} className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#f4f7fb] p-2">
                <span className="min-w-0 flex-1 text-sm font-extrabold text-[#1d2a36]">
                  {p.emoji} {p.name}
                  <span className="ml-1 text-xs font-bold text-[#6b7a88]">
                    {status}
                    {hostMuted && tx(lang, " · เจ้าของห้องปิดเสียง", " · muted by owner")}
                  </span>
                </span>
                {allowed && v.joined && (
                  <button
                    type="button"
                    onClick={() => toggleLocalMute(p.id)}
                    aria-pressed={localMuted}
                    className="min-h-10 rounded-xl bg-white px-2.5 text-xs font-extrabold text-[#1d2a36] shadow"
                  >
                    {localMuted ? tx(lang, "🔇 ปิดเสียงไว้", "🔇 Muted for me") : tx(lang, "🔊 ปิดเสียงเขา", "🔊 Mute for me")}
                  </button>
                )}
                {host && (
                  <>
                    <button
                      type="button"
                      onClick={() => void sendMute(p.id, !hostMuted)}
                      className="min-h-10 rounded-xl bg-white px-2.5 text-xs font-extrabold text-[#8a5300] shadow"
                    >
                      {hostMuted ? tx(lang, "ให้พูดได้", "Let them talk") : tx(lang, "ปิดเสียงทุกคน", "Mute for all")}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(tx(lang, `ให้ ${p.name} ออกจากห้องนี้ไหม? เขาจะกลับเข้ามาไม่ได้อีก`, `Remove ${p.name} from this room? They can't come back into it.`))) void sendKick(p.id);
                      }}
                      className="min-h-10 rounded-xl bg-white px-2.5 text-xs font-extrabold text-[#e5383b] shadow"
                    >
                      {tx(lang, "ให้ออก", "Remove")}
                    </button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );

  return (
    <div className={`pointer-events-auto flex flex-col items-center gap-1.5 ${up ? "" : "flex-col-reverse"}`}>
      {strip}
      {panel}
      {(allowed || host) && (
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className={`min-h-11 rounded-2xl px-4 text-sm font-extrabold text-white shadow-lg ${v.joined ? "bg-[#43c463]" : "bg-[#7a5af8]"}`}
        >
          🎙️ {v.joined ? tx(lang, "คุยสด · เปิด", "Live talk · on") : host && !allowed ? tx(lang, "คนในห้อง", "Room players") : tx(lang, "คุยสด", "Live talk")}
        </button>
      )}
    </div>
  );
}
