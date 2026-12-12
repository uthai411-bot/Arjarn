"use client";

// Live talk: push-to-talk voice between the children in a Play-together room.
//
// Safeguards (parent-approved design):
//   - OFF by default: a parent switch on /parent (behind the PIN) turns it on for this device. While it
//     is off nothing here runs: no microphone prompt, no peer connections.
//   - push-to-talk: the microphone is opened when the talk button goes down and closed (track stopped)
//     when it comes up. Everyone sees 🔴 while someone talks (the room's `talking` list).
//   - a player's audio only plays while the room says they are talking and the owner hasn't muted
//     them, so a tampered page can't talk silently; anyone can also mute anyone on their own device.
//   - the parent chat log records who talked and when (client.ts); the audio is never recorded.
//   - audio goes straight between the devices (WebRTC); the rooms server only relays the set-up
//     messages. STUN: Cloudflare's public server only, no TURN, so the same home Wi-Fi always works
//     and some far-apart networks may not: then the child is told to use 🎤 typing.
//   - everything is released when the child leaves the room or the game pages, closes the tab, or the
//     switch is turned off.

import { useSyncExternalStore } from "react";
import type { Signal } from "./protocol";
import { beaconVoiceOff, getTogether, onSignal, sendSignal, sendTalk, sendVoice, subscribeTogether } from "./client";

/** Parent switch on /parent: live talk is off unless a parent turned it on for this device. */
export const LIVE_VOICE_KEY = "ajarn.liveVoice";
const ICE: RTCIceServer[] = [{ urls: "stun:stun.cloudflare.com:3478" }];
const CONNECT_MS = 15_000;
const COULD_NOT = "Voice couldn't connect. Use 🎤 typing in the chat instead.";

export function liveVoiceAllowed(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(LIVE_VOICE_KEY) === "on";
}

export function setLiveVoiceAllowed(on: boolean) {
  if (on) window.localStorage.setItem(LIVE_VOICE_KEY, "on");
  else {
    window.localStorage.removeItem(LIVE_VOICE_KEY);
    void leaveVoice();
  }
}

export type PeerState = "connecting" | "connected" | "failed";

interface VoiceState {
  joined: boolean;
  /** the talk button is down */
  holding: boolean;
  /** the microphone is open (after the browser said yes) */
  live: boolean;
  error: string | null;
  peers: Record<string, PeerState>;
  /** players muted on this device only */
  localMuted: string[];
}

const OFF: VoiceState = { joined: false, holding: false, live: false, error: null, peers: {}, localMuted: [] };
let vs: VoiceState = OFF;
const listeners = new Set<() => void>();
function set(p: Partial<VoiceState>) {
  vs = { ...vs, ...p };
  listeners.forEach((l) => l());
}

export function useLiveVoice(): VoiceState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => vs,
    () => OFF,
  );
}

interface Peer {
  pc: RTCPeerConnection;
  sender: RTCRtpSender | null;
  audio: HTMLAudioElement;
  /** ICE candidates that arrived before the other side's description */
  pending: RTCIceCandidateInit[];
  timer: ReturnType<typeof setTimeout> | null;
}
const peers = new Map<string, Peer>();
let mic: MediaStreamTrack | null = null;
let unsubs: Array<() => void> = [];
let pressId = 0;
// talk on / off go to the room one after the other, so a quick tap can't leave 🔴 stuck on
let talkChain: Promise<string | null> = Promise.resolve(null);
const postTalk = (on: boolean) => (talkChain = talkChain.then(() => sendTalk(on)));

function peerState(id: string, st: PeerState | null) {
  const next = { ...vs.peers };
  if (st) next[id] = st;
  else delete next[id];
  set({ peers: next });
}

/** Which players' audio may play right now: talking, not muted by the owner, not muted here. */
function gateAudio() {
  const room = getTogether().room;
  for (const [id, p] of peers) {
    const may = !!room && id in (room.talking ?? {}) && !(room.muted ?? []).includes(id) && !vs.localMuted.includes(id);
    p.audio.muted = !may;
    if (may) void p.audio.play().catch(() => {});
  }
}

function closePeer(id: string) {
  const p = peers.get(id);
  if (!p) return;
  if (p.timer) clearTimeout(p.timer);
  p.pc.onicecandidate = p.pc.ontrack = p.pc.onconnectionstatechange = null;
  p.pc.close();
  p.audio.pause();
  p.audio.srcObject = null;
  peers.delete(id);
  peerState(id, null);
}

function makePeer(id: string, offerer: boolean): Peer {
  const pc = new RTCPeerConnection({ iceServers: ICE });
  const audio = new Audio();
  audio.autoplay = true;
  audio.muted = true;
  const p: Peer = { pc, sender: null, audio, pending: [], timer: null };
  if (offerer) {
    p.sender = pc.addTransceiver("audio", { direction: "sendrecv" }).sender;
    if (mic) void p.sender.replaceTrack(mic);
  }
  pc.onicecandidate = (e) => {
    if (e.candidate) sendSignal(id, { kind: "ice", candidate: e.candidate.candidate, sdpMid: e.candidate.sdpMid, sdpMLineIndex: e.candidate.sdpMLineIndex });
  };
  pc.ontrack = (e) => {
    audio.srcObject = e.streams[0] ?? new MediaStream([e.track]);
    gateAudio();
  };
  pc.onconnectionstatechange = () => {
    const s = pc.connectionState;
    if (s === "connected") {
      if (p.timer) clearTimeout(p.timer);
      peerState(id, "connected");
      if (vs.error === COULD_NOT) set({ error: null });
    } else if (s === "failed") {
      peerState(id, "failed");
      set({ error: COULD_NOT });
    }
  };
  p.timer = setTimeout(() => {
    if (pc.connectionState !== "connected") {
      peerState(id, "failed");
      set({ error: COULD_NOT });
    }
  }, CONNECT_MS);
  peers.set(id, p);
  peerState(id, "connecting");
  return p;
}

async function offerTo(id: string) {
  const p = makePeer(id, true);
  try {
    await p.pc.setLocalDescription(await p.pc.createOffer());
    if (p.pc.localDescription) sendSignal(id, { kind: "offer", sdp: p.pc.localDescription.sdp });
  } catch {
    peerState(id, "failed");
    set({ error: COULD_NOT });
  }
}

async function onSig(from: string, data: Signal) {
  const room = getTogether().room;
  if (!vs.joined || !room || !(room.voice ?? []).includes(from)) return;
  try {
    if (data.kind === "offer") {
      // the other side offers (it has the lower id): start over with its offer
      closePeer(from);
      const p = makePeer(from, false);
      await p.pc.setRemoteDescription({ type: "offer", sdp: data.sdp });
      const tr = p.pc.getTransceivers()[0];
      if (tr) {
        tr.direction = "sendrecv";
        p.sender = tr.sender;
        if (mic) await p.sender.replaceTrack(mic);
      }
      await p.pc.setLocalDescription(await p.pc.createAnswer());
      if (p.pc.localDescription) sendSignal(from, { kind: "answer", sdp: p.pc.localDescription.sdp });
      for (const c of p.pending.splice(0)) await p.pc.addIceCandidate(c);
    } else if (data.kind === "answer") {
      const p = peers.get(from);
      if (!p || p.pc.signalingState !== "have-local-offer") return;
      await p.pc.setRemoteDescription({ type: "answer", sdp: data.sdp });
      for (const c of p.pending.splice(0)) await p.pc.addIceCandidate(c);
    } else if (data.kind === "ice") {
      const p = peers.get(from);
      if (!p) return;
      const c: RTCIceCandidateInit = { candidate: data.candidate, sdpMid: data.sdpMid, sdpMLineIndex: data.sdpMLineIndex };
      if (p.pc.remoteDescription) await p.pc.addIceCandidate(c);
      else p.pending.push(c);
    }
  } catch {
    /* a broken set-up message: the connect timer reports it */
  }
}

let lastRejoin = 0;
/** Keeps the peer connections in step with the room: one to every other player in live talk. */
function sync() {
  const { room, me } = getTogether();
  if (!vs.joined) return;
  if (!room || !me || !liveVoiceAllowed()) {
    void leaveVoice();
    return;
  }
  const voice = room.voice ?? [];
  // the room forgot us (a page change took longer than the grace time): join again
  if (!voice.includes(me) && Date.now() - lastRejoin > 3000) {
    lastRejoin = Date.now();
    void sendVoice(true);
  }
  const want = new Set(voice.filter((id) => id !== me));
  for (const id of [...peers.keys()]) if (!want.has(id)) closePeer(id);
  // the player with the lower id makes the offer, so two players never both offer
  for (const id of want) if (!peers.has(id) && me < id) void offerTo(id);
  // muted by the owner while talking: let go
  if (vs.holding && (room.muted ?? []).includes(me)) stopTalk();
  gateAudio();
}

function onPageHide() {
  stopMic();
  beaconVoiceOff();
  for (const id of [...peers.keys()]) closePeer(id);
  set({ ...OFF, localMuted: vs.localMuted });
}

/** Join live talk in this room (no microphone yet: that waits for the talk button). */
export async function joinVoice() {
  const { room } = getTogether();
  if (vs.joined || !room || !liveVoiceAllowed() || typeof RTCPeerConnection === "undefined") return;
  set({ joined: true, error: null });
  unsubs = [subscribeTogether(sync), onSignal((f, d) => void onSig(f, d))];
  window.addEventListener("pagehide", onPageHide);
  const err = await sendVoice(true);
  if (err) set({ error: err });
  sync();
}

/** Leave live talk: microphone off, every connection closed. */
export async function leaveVoice() {
  if (!vs.joined) return;
  stopMic();
  unsubs.forEach((u) => u());
  unsubs = [];
  window.removeEventListener("pagehide", onPageHide);
  for (const id of [...peers.keys()]) closePeer(id);
  const wasTalking = vs.live || vs.holding;
  set({ ...OFF, localMuted: vs.localMuted });
  if (getTogether().room) {
    if (wasTalking) await postTalk(false);
    await sendVoice(false);
  }
}

function stopMic() {
  pressId++;
  for (const p of peers.values()) void p.sender?.replaceTrack(null).catch(() => {});
  mic?.stop();
  mic = null;
}

/** The talk button went down: open the microphone and tell the room (🔴). */
export async function startTalk() {
  const { room, me } = getTogether();
  if (!vs.joined || vs.holding || !room || !me) return;
  if ((room.muted ?? []).includes(me)) return set({ error: "The room owner muted you. You can still listen." });
  const press = ++pressId;
  set({ holding: true, error: vs.error === COULD_NOT ? COULD_NOT : null });
  let track: MediaStreamTrack;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    track = stream.getAudioTracks()[0];
  } catch (e) {
    if (press === pressId) set({ holding: false });
    const name = e instanceof DOMException ? e.name : "";
    set({ error: name === "NotAllowedError" ? "The microphone is blocked. Ask a grown-up to allow it. 🎤" : "No microphone found on this device." });
    return;
  }
  // let go before the browser answered: close it again straight away
  if (press !== pressId || !vs.holding) {
    track.stop();
    return;
  }
  mic = track;
  for (const p of peers.values()) void p.sender?.replaceTrack(track).catch(() => {});
  set({ live: true });
  const err = await postTalk(true);
  if (err && vs.live) {
    set({ error: err });
    stopTalk();
  }
}

/** The talk button came up (or the page lost focus): microphone closed, 🔴 off. */
export function stopTalk() {
  if (!vs.holding && !vs.live) return;
  const wasLive = vs.live;
  stopMic();
  set({ holding: false, live: false });
  if (wasLive) void postTalk(false);
}

/** Mute or unmute a player on this device only. */
export function toggleLocalMute(id: string) {
  set({ localMuted: vs.localMuted.includes(id) ? vs.localMuted.filter((x) => x !== id) : [...vs.localMuted, id] });
  gateAudio();
}

export const clearVoiceError = () => set({ error: null });
