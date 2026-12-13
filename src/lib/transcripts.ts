import { storageKey } from "@/lib/mode";

export interface TranscriptMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  /** Working-board check: id of the board thumbnail sent with this message (src/lib/board/thumbs.ts). */
  board?: string;
}

export interface TranscriptSession {
  id: string;
  startedAt: string;
  topic: string;
  messages: TranscriptMessage[];
}

const STORAGE_KEY = "ajarn.transcripts";

type TranscriptStore = Record<string, TranscriptSession[]>;

function loadStore(): TranscriptStore {
  if (typeof window === "undefined") return {};
  const raw = window.localStorage.getItem(storageKey(STORAGE_KEY));
  if (!raw) return {};
  try {
    return JSON.parse(raw) as TranscriptStore;
  } catch {
    return {};
  }
}

function saveStore(store: TranscriptStore): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(storageKey(STORAGE_KEY), JSON.stringify(store));
}

export function saveAllTranscripts(store: TranscriptStore): void {
  saveStore(store);
}

export function getProfileSessions(profileId: string): TranscriptSession[] {
  return loadStore()[profileId] ?? [];
}

export function createTranscriptSession(profileId: string, topic: string): TranscriptSession {
  const store = loadStore();
  const session: TranscriptSession = {
    id: `chat-${Date.now()}`,
    startedAt: new Date().toISOString(),
    topic,
    messages: [],
  };
  const sessions = store[profileId] ?? [];
  store[profileId] = [...sessions, session];
  saveStore(store);
  return session;
}

export function appendTranscriptMessage(
  profileId: string,
  sessionId: string,
  message: TranscriptMessage
): void {
  const store = loadStore();
  const sessions = store[profileId] ?? [];
  store[profileId] = sessions.map((s) =>
    s.id === sessionId ? { ...s, messages: [...s.messages, message] } : s
  );
  saveStore(store);
}
